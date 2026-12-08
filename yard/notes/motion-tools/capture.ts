// The motion stage's capture (notes/motion-design.md, part 1): opens a loaded fight on the built site at 1440 by 900,
// holds the client's clock and steps it 1000/30 ms a frame, so every frame is the stage at an exact time whatever the
// machine's load. Each frame is photographed (JPEG) and the stage's probe is read: every figure's feet, box, turn and
// pose, the marks, and the damage pops the page shows. Writes <out>/<scene>/NNNN.jpg and <out>/<scene>.jsonl.
//
// Run from yard/ after a client build with the real art (YARD_ART_OUT): node notes/motion-tools/capture.ts <out> [scene...]
// One browser, one page. Port 4877 (YARD_MOTION_PORT moves it). YARD_MOTION_DIST serves another build (the starting
// commit's, for the comparison strips); YARD_MOTION_LEVEL opens the page at ?motion=<level> (off, light, lively).
// A scene may load a save from a JSON file (`savePath`): a fight real play recorded, for a gunman's or a bottle's act.
// YARD_MOTION_SCENES names a JSON file of more scenes (the paintings stage's, notes/motion-tools/anim/scenes.json); a play
// there may name the enemy it is aimed at (`target`, an enemy id). YARD_MOTION_FPS steps the clock that many frames a
// second (30 unless named; 60 is a screen's frame, for the head's moves); YARD_MOTION_PHOTOS=0 records the probe alone.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import type { Observation } from "@yard/core";
import { launch } from "../../packages/client/gfx/browser.ts";
import { serve } from "../../packages/client/gfx/serve.ts";

type Act = { readonly t: "play"; readonly card: string; readonly at?: "first" | string; readonly target?: string } | { readonly t: "end" } | { readonly t: "wait"; readonly ms: number };
type Scene = { readonly name: string; readonly spec?: unknown; readonly savePath?: string; readonly acts: readonly Act[]; readonly restMs?: number };

const FRAME_RATE = Number(process.env["YARD_MOTION_FPS"] ?? 30);
const FRAME = 1000 / FRAME_RATE;
const PHOTOS = process.env["YARD_MOTION_PHOTOS"] !== "0";
/** Whether the page takes a press now, read on the held clock (an empty select rebuilds the store's snapshot). */
const IDLE = "(() => { window.__yard.select(null); return window.__yard.idle(); })()";

/** The fights and moves part 1 measures (each a real engine state from the client's reference states or scenarios). */
const SCENES: readonly Scene[] = [
  // A fight at rest: the Peacoat's case with a bystander and a waiting pair, and five on the board with Big Sal.
  { name: "rest-crowd", spec: { reference: "v2-crowd" }, acts: [{ t: "wait", ms: 6000 }] },
  { name: "rest-crowd5", spec: { reference: "v2-crowd5" }, acts: [{ t: "wait", ms: 6000 }] },
  // The Goon punches Augie, unblocked (and Big Sal walks in from behind his desk); then after a Duck (a skill card) and
  // a Gumshoe (an attack that also blocks), so the punch is blocked whole.
  { name: "sal-hit", spec: { reference: "v2-sal" }, acts: [{ t: "end" }] },
  { name: "sal-blocked", spec: { reference: "v2-sal" }, acts: [{ t: "play", card: "duck" }, { t: "play", card: "gumshoe", at: "first" }, { t: "end" }] },
  // The player's attack card on an enemy: a Jab on the first Goon.
  { name: "sal-jab", spec: { reference: "v2-sal" }, acts: [{ t: "play", card: "jab", at: "first" }] },
  // A heavy blow that kills: Haymaker+ on the Ragpicker.
  { name: "aim-kill", spec: { reference: "v2-aim" }, acts: [{ t: "play", card: "haymaker", at: "first" }] },
  // An enemy turn with a Grab (a debuff on Augie), a Punch and the Peacoat's two swings (a multi-hit).
  { name: "elite-turn", spec: { reference: "v2-elite" }, acts: [{ t: "end" }] },
  // Debuffs on an enemy (Shaken, Exposed, Bleeding), then the end of turn: the Bleed tick, the Goon's act, Sal's arrival.
  { name: "marked", spec: { example: "client-marked-goon", at: "start" }, acts: [{ t: "play", card: "get_under_his_skin", at: "first" }, { t: "play", card: "cheap_shot", at: "first" }, { t: "play", card: "mutual_friend", at: "first" }, { t: "end" }] },
  // A buff (Knuckle Up: Grit on Augie), then the boss's turn: the Debtor and the Ragman.
  { name: "boss", spec: { reference: "v2-boss" }, acts: [{ t: "play", card: "knuckle_up" }, { t: "end" }] },
  // The small class: a Jab that kills a rat in the crowded cellar, then the rats' turn.
  { name: "cellar", spec: { reference: "v2-cellar" }, acts: [{ t: "play", card: "jab", at: "first" }, { t: "end" }] },
  // A gunman's burst and a thrown bottle, from fights real play recorded (motion-tools/saves/, picked by pick-saves.ts).
  { name: "gun", savePath: "notes/motion-tools/saves/gun.json", acts: [{ t: "end" }] },
  { name: "bottle", savePath: "notes/motion-tools/saves/bottle.json", acts: [{ t: "end" }] },
  // A boss's blow, and a regular whose attack painting is a raise (the club up).
  { name: "boss-blow", savePath: "notes/motion-tools/saves/boss-blow.json", acts: [{ t: "end" }] },
  { name: "raise", savePath: "notes/motion-tools/saves/raise.json", acts: [{ t: "end" }] },
  // The fix stage (notes/motion-look.md): the hallway's wave of three walking in across a row of three, and Hale's act
  // opening on a Bleeding tick before his blow (picked by fix/pick-fix.ts).
  { name: "wave", savePath: "notes/motion-tools/saves/wave.json", acts: [{ t: "end" }] },
  { name: "hale", savePath: "notes/motion-tools/saves/hale.json", acts: [{ t: "end" }] },
];

type Probe = {
  t: number;
  lamp: unknown;
  figures: { who: string | number; kind: string; id: string; pose: string; x: number; y: number; rotation: number; ink: boolean; flash: boolean; drain: number; leaving: boolean; alpha: number; box: { x: number; y: number; w: number; h: number } | null; crown?: { x: number; y: number } | null }[];
  fx: string[];
  marks: { x: number; y: number; w: number; h: number }[];
  frameMs: number[];
  tickMs: number[];
  renders: number;
  rowK: number;
  punch: number;
};

const more = process.env["YARD_MOTION_SCENES"];
const ALL: readonly Scene[] = [...SCENES, ...(more === undefined ? [] : (JSON.parse(readFileSync(more, "utf8")) as Scene[]))];

const out = process.argv[2];
if (out === undefined) throw new Error("usage: node notes/motion-tools/capture.ts <out> [scene...]");
const only = process.argv.slice(3);
const port = Number(process.env["YARD_MOTION_PORT"] ?? 4877);
const dist = process.env["YARD_MOTION_DIST"];
const level = process.env["YARD_MOTION_LEVEL"];
const server = await serve(port, "B", dist);
const browser = await launch();
const ev = <T>(page: Page, js: string): Promise<T> => page.evaluate(js) as Promise<T>;

function keyFor(o: Observation, a: Act): string {
  if (o.screen.view !== "encounter") throw new Error(`not in a fight: ${o.screen.view}`);
  const enc = o.screen;
  if (a.t === "end") {
    const k = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
    if (k === undefined) throw new Error("no empty end of turn");
    return k.key;
  }
  if (a.t !== "play") throw new Error("not an action");
  const card = enc.hand.find((h) => h.card === a.card);
  if (card === undefined) throw new Error(`${a.card} is not in hand: ${enc.hand.map((h) => h.card).join(" ")}`);
  const plays = o.legal.filter((l) => l.action.t === "play" && l.action.card === card.uid);
  const aim = a.target === undefined ? undefined : enc.enemies.find((e) => e.enemy === a.target)?.uid;
  const k =
    aim !== undefined
      ? plays.find((l) => (l.action as { target: number | null }).target === aim)
      : a.at === undefined
        ? (plays.find((l) => (l.action as { target: number | null }).target === null) ?? plays[0])
        : plays.find((l) => (l.action as { target: number | null }).target !== null);
  if (k === undefined) throw new Error(`no play of ${a.card}`);
  return k.key;
}

async function run(scene: Scene): Promise<void> {
  const dir = `${out}/${scene.name}`;
  mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${server.url}index.html?hooks=1${level === undefined ? "" : `&motion=${level}`}`);
  await ev(page, "window.__yard.ready()");
  await ev(page, "window.__yard.setSpeed('normal')");
  if (scene.savePath !== undefined) await page.evaluate((s) => (window as unknown as { __yard: { loadSave(x: unknown): Promise<void> } }).__yard.loadSave(s), JSON.parse(readFileSync(scene.savePath, "utf8")) as unknown);
  else await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), scene.spec);
  await ev(page, "window.__yard.settle()");
  await ev(page, "window.__yard.settled()");
  for (let i = 0; i < 200; i++) {
    const ok = await ev<boolean>(page, "(() => { const p = window.__yardStage?.probe(); return p != null && p.figures.every((f) => f.box !== null); })()");
    if (ok) break;
    await page.waitForTimeout(50);
  }
  // Every pose painting loaded and on the GPU before the clock is held (in play a figure's poses load as it first shows,
  // long before its first blow), so a swap is never drawn as the idle while its painting decodes.
  await page.waitForTimeout(1500);
  await ev(page, "window.__yard.clock.freeze()");
  // Past the 300 ms after a load in which the page takes no press (SPEC §6.10), on the held clock.
  await ev(page, "window.__yard.clock.advance(400)");
  const rows: unknown[] = [];
  let n = 0;
  const frame = async (label: string) => {
    await ev(page, `window.__yard.clock.advance(${FRAME})`);
    // The stage ticks before the timeline delivers a cue in the same step, so a cue's first frame is drawn on the next
    // tick: run the loops once more at the same time, so the photograph and the probe show the same moment.
    if (process.env["YARD_MOTION_SAME_TICK"] !== "0") await ev(page, "window.__yard.clock.advance(0)");
    // The canvas drawn for this time before it is photographed: two animation frames.
    await ev(page, "new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");
    const probe = await ev<Probe>(page, "window.__yardStage.probe()");
    const pops = await ev<{ text: string; x: number; y: number }[]>(page, "[...document.querySelectorAll('[data-fx=pop],[data-fx=stamp]')].map((e) => { const r = e.getBoundingClientRect(); return { text: e.textContent, x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })");
    const file = `${String(n).padStart(4, "0")}.jpg`;
    // A busy machine's GPU process now and then refuses a photograph ("Unable to capture screenshot"): try again.
    for (let tries = 1; PHOTOS; tries++) {
      try {
        await page.screenshot({ path: `${dir}/${file}`, type: "jpeg", quality: 72 });
        break;
      } catch (e) {
        if (tries >= 4) throw e;
        await page.waitForTimeout(250);
      }
    }
    rows.push({ n, label, file, t: probe.t, renders: probe.renders, figures: probe.figures, fx: probe.fx, marks: probe.marks, pops, rowK: probe.rowK, punch: probe.punch });
    n++;
  };
  // A beat of rest before the first move, so every figure's rest is in the record.
  for (let i = 0; i < 6; i++) await frame("before");
  for (const a of scene.acts) {
    if (a.t === "wait") {
      for (let i = 0; i < a.ms / FRAME; i++) await frame("wait");
      continue;
    }
    // A press while a replay runs skips it instead of acting: step on until the page takes presses. The store's idle reads
    // a snapshot rebuilt on a change, and the 300 ms after a replay end on a timer of real time: an empty select rebuilds
    // it on the held clock (the motion notes).
    for (let i = 0; i < 600 && !(await ev<boolean>(page, IDLE)); i++) await frame(rows.length === 0 ? "before" : "waiting");
    const o = await ev<Observation>(page, "window.__yard.observation()");
    const key = keyFor(o, a);
    // Pressed, not awaited: the replay runs only as the clock is stepped.
    await page.evaluate((k) => void (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), key);
    await page.waitForTimeout(120);
    const label = a.t === "play" ? `play ${a.card}` : "end turn";
    // Until the page takes presses again, or the stage has stood still (no pose, place, turn, mark or pop changing;
    // the breath aside) for 800 ms.
    let quiet = 0;
    let still = 0;
    let was = "";
    const k = 30 / FRAME_RATE;
    for (let i = 0; i < 600 / k && quiet < 12 / k && still < 24 / k; i++) {
      await frame(label);
      quiet = (await ev<boolean>(page, IDLE)) ? quiet + 1 : 0;
      const r = rows[rows.length - 1] as { figures: Probe["figures"]; fx: string[]; pops: unknown[] };
      const key = JSON.stringify([r.figures.map((f) => [f.who, f.pose, f.x, f.y, Math.round(f.rotation * 100), f.flash, f.ink, f.drain, Math.round(f.alpha * 100)]), r.fx, r.pops]);
      still = key === was && i > 45 / k ? still + 1 : 0;
      was = key;
    }
  }
  // A tail after the last act, so a return to rest that runs past the page's taking presses is in the record.
  for (let i = 0; i < (Number(process.env["YARD_MOTION_TAIL"] ?? 0) * FRAME_RATE) / 1000; i++) await frame("after");
  writeFileSync(`${out}/${scene.name}.jsonl`, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  console.log(`${scene.name}: ${n} frames${errors.length > 0 ? `; page errors: ${errors.join(" | ")}` : ""}`);
  await context.close();
}

try {
  for (const s of ALL) if (only.length === 0 || only.includes(s.name)) await run(s);
} finally {
  await browser.close();
  server.close();
}
