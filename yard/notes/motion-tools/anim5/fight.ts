// Plays whole fights in the built client and records them (this stage's look: the owner, 2026-12-07, BRIEF 5.16, judged
// on fights as he plays them). Opens a recorded fight at its first turn, holds the client's clock and steps it 1000/30 ms a
// frame, and plays it with a plain policy until it ends or for `turns` turns: an Attack on the weakest enemy while one is
// playable, else any other playable card, else the end of the turn. Every frame from a press until the page takes
// presses again is photographed with the stage's probe (as capture.ts records them), so a strip shows each move whole.
// Writes <out>/<fight>/NNNN.jpg and <out>/<fight>.jsonl.
//
// Run from yard/ after a client build with the real art: node notes/motion-tools/anim5/fight.ts <out> [fight...]
// YARD_MOTION_LEVEL opens the page at ?motion=<level>; YARD_MOTION_SIZE=1024x768 another size; port 4878
// (YARD_MOTION_PORT). One browser, one page.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import type { Observation } from "@yard/core";
import { launch } from "../../../packages/client/gfx/browser.ts";
import { serve } from "../../../packages/client/gfx/serve.ts";
import { readFrames } from "../../../packages/client/gfx/frames.ts";

/** The fights: a recorded state at a fight's first turn (loops/frames.jsonl), and how many turns to play at most. */
const FIGHTS: readonly { readonly name: string; readonly frame: string; readonly turns: number }[] = [
  // Act 1: the Pickpocket, the Mugger and the Goon, each with a recover painting.
  { name: "shell-game", frame: "run/careless/hard/1056108/121", turns: 5 },
  // Act 2: the Bouncer (a fall), the Bookkeeper (a contact), a Precinct Dick, the Bootlegger (a thrown bottle).
  { name: "rosa", frame: "run/expert/regular/1056017/299", turns: 5 },
  // Act 2's boss: Dunne (a contact) and the Sandhog (a contact and a fall).
  { name: "sluice", frame: "run/expert/regular/1056003/224", turns: 5 },
];

const FRAME = 1000 / 30;
const IDLE = "(() => { window.__yard.select(null); return window.__yard.idle(); })()";

const out = process.argv[2];
if (out === undefined) throw new Error("usage: node notes/motion-tools/anim5/fight.ts <out> [fight...]");
const only = process.argv.slice(3);
const [vw, vh] = (process.env["YARD_MOTION_SIZE"] ?? "1440x900").split("x").map(Number) as [number, number];
const level = process.env["YARD_MOTION_LEVEL"];
const frames = readFrames(["loops/frames.jsonl"]);
const server = await serve(Number(process.env["YARD_MOTION_PORT"] ?? 4878), "B");
const browser = await launch();
const ev = <T>(page: Page, js: string): Promise<T> => page.evaluate(js) as Promise<T>;

/** The next press: an Attack on the weakest enemy standing, else another playable card, else the end of the turn. */
function choose(o: Observation, plays: number): { readonly key: string; readonly label: string } | null {
  if (o.screen.view !== "encounter") return null;
  const enc = o.screen;
  const hp = new Map(enc.enemies.map((e) => [e.uid, e.hp]));
  const plays_ = o.legal.filter((l) => l.action.t === "play");
  const card = (l: (typeof plays_)[number]) => enc.hand.find((h) => h.uid === (l.action as { card: number }).card);
  const target = (l: (typeof plays_)[number]) => (l.action as { target: number | null }).target;
  if (plays < 6) {
    const attacks = plays_.filter((l) => card(l)?.type === "attack" && card(l)?.miss !== "misses").sort((a, b) => (hp.get(target(a) ?? -1) ?? 999) - (hp.get(target(b) ?? -1) ?? 999));
    // No drinks (the Drunk they bring makes Attacks miss).
    const pick = attacks[0] ?? plays_.find((l) => card(l)?.type !== "attack" && !/drunk|drink/i.test(card(l)?.text ?? ""));
    if (pick !== undefined) return { key: pick.key, label: `play ${card(pick)?.card ?? "?"}${target(pick) === null ? "" : ` at ${enc.enemies.find((e) => e.uid === target(pick))?.enemy}`}` };
  }
  const end = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst) ?? o.legal.find((l) => l.action.t === "endTurn");
  if (end !== undefined) return { key: end.key, label: "end turn" };
  // A choice a card asked for (a scry, a card to exhaust): its first answer.
  const any = o.legal[0];
  return any === undefined ? null : { key: any.key, label: `choose ${any.action.t}` };
}

async function run(fight: (typeof FIGHTS)[number]): Promise<void> {
  const f = frames.find((x) => x.id === fight.frame);
  if (f === undefined) throw new Error(`no frame ${fight.frame}`);
  const dir = `${out}/${fight.name}`;
  mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ viewport: { width: vw, height: vh } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${server.url}index.html?hooks=1${level === undefined ? "" : `&motion=${level}`}`);
  await ev(page, "window.__yard.ready()");
  await ev(page, "window.__yard.setSpeed('normal')");
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(x: unknown): Promise<void> } }).__yard.loadSave(s), f.save as unknown);
  await ev(page, "window.__yard.settle()");
  await ev(page, "window.__yard.settled()");
  // Every painting loaded and on the GPU before the clock is held (capture.ts).
  await page.waitForTimeout(2500);
  await ev(page, "window.__yard.clock.freeze()");
  await ev(page, "window.__yard.clock.advance(400)");
  const rows: unknown[] = [];
  let n = 0;
  let over = false;
  const frame = async (label: string, photo: boolean) => {
    await ev(page, `window.__yard.clock.advance(${FRAME})`);
    await ev(page, "window.__yard.clock.advance(0)");
    await ev(page, "new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");
    const probe = await ev<{ t: number; figures: unknown[]; fx: string[]; marks: unknown[]; punch: number; rowK: number } | null>(page, "window.__yardStage?.probe() ?? null");
    // The fight is over and its stage gone (a reward, the case's end): nothing more to record.
    if (probe === null) {
      over = true;
      return;
    }
    const pops = await ev<{ text: string; x: number; y: number }[]>(page, "[...document.querySelectorAll('[data-fx=pop],[data-fx=stamp]')].map((e) => { const r = e.getBoundingClientRect(); return { text: e.textContent, x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })");
    const file = photo ? `${String(n).padStart(4, "0")}.jpg` : null;
    for (let tries = 1; file !== null; tries++) {
      try {
        await page.screenshot({ path: `${dir}/${file}`, type: "jpeg", quality: 72 });
        break;
      } catch (e) {
        if (tries >= 4) throw e;
        await page.waitForTimeout(250);
      }
    }
    rows.push({ n, label, file, t: probe.t, figures: probe.figures, fx: probe.fx, marks: probe.marks, pops, rowK: probe.rowK, punch: probe.punch });
    n++;
  };
  // Three seconds of the room at rest: the idles.
  for (let i = 0; i < 90; i++) await frame("rest", true);
  let turns = 0;
  let plays = 0;
  for (let step = 0; step < 80 && turns < fight.turns && !over; step++) {
    for (let i = 0; i < 600 && !over && !(await ev<boolean>(page, IDLE)); i++) await frame("waiting", true);
    if (over) break;
    const o = await ev<Observation>(page, "window.__yard.observation()");
    const next = choose(o, plays);
    if (next === null) break;
    if (next.label === "end turn") {
      turns++;
      plays = 0;
    } else plays++;
    await page.evaluate((k) => void (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), next.key);
    await page.waitForTimeout(120);
    let quiet = 0;
    for (let i = 0; i < 600 && quiet < 14 && !over; i++) {
      await frame(next.label, true);
      quiet = (await ev<boolean>(page, IDLE)) ? quiet + 1 : 0;
    }
  }
  writeFileSync(`${out}/${fight.name}.jsonl`, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  console.log(`${fight.name}: ${n} frames, ${turns} turns${over ? ", to its end" : ""}${errors.length > 0 ? `; page errors: ${errors.join(" | ")}` : ""}`);
  await context.close();
}

try {
  for (const f of FIGHTS) if (only.length === 0 || only.includes(f.name)) await run(f);
} finally {
  await browser.close();
  server.close();
}
