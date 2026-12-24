// What a player's own hand is heard by, all of it by a real mouse at 1728 by 934: the title, how hard, START, the story's
// pictures, a stop of the slope, a hunt's first turn, END TURN; then the turn that wins a hunt, its reward and the slope
// again; and with --more a fish sent to its places, the shop, a rest, a cache and the rules. It prints each thing touched
// with every sound asked for till the next, in ms from the click, and counts a fault where one press asked for two
// touches or two turns of the page, where a pass of the pointer was heard with a card in the air, or where a sound came
// late. With --tape, what the page itself played is written as a file, its music and its limiter in it.
// On a page served by packages/shell/bin/live.ts, from yard/:
//   node games/pelagic/client/test/heard.browser.ts --url http://127.0.0.1:4840/ [--more | --only-more] [--tape FILE.m4a] [--shots DIR]

import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { perform, seenPoint, still } from "../../../../packages/shell/gfx/drive.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks, SoundLog } from "../../../../packages/shell/src/page.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { gameRefOf, loadGame, makeBot } from "../../../../packages/sim/src/index.ts";
import type { PgState, Shape } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:4840/" }, more: { type: "boolean", default: false }, "only-more": { type: "boolean", default: false }, tape: { type: "string" }, shots: { type: "string" } } });

type Heard = SoundLog & { readonly t: number };
type Rec = { readonly rate: number; readonly from: number; readonly chunks: Float32Array[] };
type Win = { __yard: ShellHooks; __heard: Heard[]; __clicks: number[]; __rec: Rec | null };

const browser = await launch(["--autoplay-policy=document-user-activation-required"]);
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));

// What goes to the page's output is written down beside it: a tap before the speaker, read on the audio thread.
await page.addInitScript(() => {
  const w = window as unknown as Win;
  w.__heard = [];
  w.__clicks = [];
  w.__rec = null;
  const tap = `registerProcessor("tap", class extends AudioWorkletProcessor {
    constructor() { super(); this.b = new Float32Array(8192); this.n = 0; }
    process([x]) { for (let i = 0; i < 128; i++) { this.b[this.n++] = x[0]?.[i] ?? 0; this.b[this.n++] = (x[1] ?? x[0])?.[i] ?? 0; } if (this.n === 8192) { this.port.postMessage(this.b.slice()); this.n = 0; } return true; } });`;
  const taps = new WeakMap<BaseAudioContext, GainNode>();
  const connect = AudioNode.prototype.connect as (this: AudioNode, to: AudioNode, ...rest: number[]) => AudioNode;
  AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode, ...rest: number[]) {
    const ctx = this.context;
    if (to instanceof AudioDestinationNode && ctx instanceof AudioContext && !taps.has(ctx)) {
      const g = ctx.createGain();
      taps.set(ctx, g);
      connect.call(this, g);
      void ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([tap], { type: "text/javascript" }))).then(() => {
        const n = new AudioWorkletNode(ctx, "tap", { channelCount: 2, channelCountMode: "explicit" });
        const rec: Rec = { rate: ctx.sampleRate, from: performance.now(), chunks: [] };
        w.__rec = rec;
        n.port.onmessage = (e) => rec.chunks.push(e.data as Float32Array);
        connect.call(g, n);
        connect.call(n, ctx.destination);
      });
    }
    return connect.call(this, to, ...rest);
  } as typeof AudioNode.prototype.connect;
  const read = (): void => {
    const y = w.__yard as ShellHooks | undefined;
    for (const l of y?.audio?.()?.log ?? []) w.__heard.push({ ...l, t: performance.now() });
  };
  // Read as each sound starts, once the player has written it down, and now and then for what was asked and not played.
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...at: [when?: number, offset?: number, duration?: number]) {
    if (this.context instanceof AudioContext) queueMicrotask(read);
    start.apply(this, at);
  };
  setInterval(read, 100);
  // A click, or where the page takes none, the pointer let go.
  for (const e of ["pointerup", "click"]) window.addEventListener(e, () => w.__clicks.push(performance.now()), { capture: true });
});

type Step = { readonly t: number; readonly what: string; readonly press: boolean };
const steps: Step[] = [];
const now = (): Promise<number> => page.evaluate(() => performance.now());
const mark = async (what: string, press: boolean): Promise<void> => void steps.push({ t: await now(), what, press });
let shot = 0;
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.screenshot({ path: join(o.shots, `${String(shot++).padStart(2, "0")}-${name}.jpg`), type: "jpeg", quality: 80 });
};

type Point = { readonly x: number; readonly y: number };
const pointOf = async (sel: string, nth = 0): Promise<Point> => {
  await page.locator(sel).nth(nth).waitFor({ state: "visible", timeout: 20_000 });
  const p = await seenPoint(page, sel, nth);
  if (p === null) throw new Error(`${sel} is not in sight`);
  return p;
};
/** The mouse goes to a thing, or to a place, as a hand does: in some steps. */
const over = async (name: string, to: string | Point, nth = 0): Promise<void> => {
  const p = typeof to === "string" ? await pointOf(to, nth) : to;
  await mark(`over ${name}`, false);
  await page.mouse.move(p.x, p.y, { steps: 14 });
  await page.waitForTimeout(160);
};
const press = async (name: string, wait = 450): Promise<void> => {
  await mark(`press ${name}`, true);
  await page.mouse.down();
  await page.waitForTimeout(50);
  await page.mouse.up();
  await page.waitForTimeout(wait);
};
const click = async (name: string, sel: string, wait?: number): Promise<void> => {
  await over(name, sel);
  await press(name, wait);
};
const control = (id: string): string => `[data-control="${id}"]`;
const cardAt = (uid: string): string => `[data-card-uid="${uid}"][data-card-zone="hand"]`;
const drag = async (name: string, sel: string, to: Point, wait = 900): Promise<void> => {
  await over(name, sel);
  await mark(`take up ${name}`, true);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 22 });
  await page.waitForTimeout(120);
  await mark(`let go of ${name}`, true);
  await page.mouse.up();
  await page.waitForTimeout(wait);
};

await page.goto(`${o.url}index.html?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
await page.waitForTimeout(1500);

async function run(): Promise<void> {
  // ---- from the title to the first END TURN ----------------------------------------------------------------------------
  await click("NEW RUN", control("new-run"), 700);
  await over("HARD", '[data-setting="difficulty-hard"]');
  await over("REGULAR", '[data-setting="difficulty-regular"]');
  await click("START", control("start"), 1500);
  for (const n of [1, 2, 3]) await click(`CONTINUE, picture ${n}`, control("intro-continue"), 1300);
  await see("slope");
  await click("THE GANG", control("gang"), 700);
  await click("the drawer's cross", control("drawer-close"), 600);
  await over("a stop far off", control("plot-4a"));
  await click("a stop, a hunt", '[data-action-key="travel:1a"]', 1200);
  await still(page);
  await page.waitForTimeout(600);
  await see("hunt");
  const hand = await page.evaluate(() => [...document.querySelectorAll('[data-card-uid][data-card-zone="hand"]')].map((e) => ({ uid: e.getAttribute("data-card-uid")!, what: (e.textContent ?? "").slice(0, 18) })));
  for (const c of hand) await over(`card ${c.what}`, cardAt(c.uid));
  const source = hand.find((c) => c.what.includes("Source"))!;
  await click(`card ${source.what}, taken up`, cardAt(source.uid));
  await over("the water with it in hand", { x: 1150, y: 430 });
  await over("END TURN with it in hand", control("end-turn"));
  await click(`card ${source.what}, put back`, cardAt(source.uid));
  await click("UNDO, with nothing to undo", control("undo"));
  const water: Point = { x: 760, y: 420 };
  await drag(`card ${source.what}`, cardAt(source.uid), { x: 300, y: 900 });
  await drag(`card ${source.what}`, cardAt(source.uid), water, 1400);
  await still(page);
  await click("UNDO", control("undo"), 900);
  await drag(`card ${source.what}`, cardAt(source.uid), water, 1400);
  await still(page);
  await see("laid");
  await click("MATH", control("math"));
  await click("END TURN", control("end-turn"), 3500);
  await still(page);
  await page.waitForTimeout(800);
  await see("turn-2");

  // ---- a hunt won, its reward, the slope --------------------------------------------------------------------------------
  const manifest = readManifest("pelagic");
  const { engine } = (await loadClientWith<Record<string, never>>(manifest, join(import.meta.dirname, "loose.ts"))).client as unknown as GameClient<Shape>;
  const pack = await loadGame(gameRefOf(manifest));
  const player = enginePlayer(engine, pack, makeBot(pack, { bot: "greedy" }));
  let s = (await page.evaluate(() => (window as unknown as Win).__yard.frames().find((f) => f.id === "encounter-a1_first_threads")!.save)) as PgState;
  let last: { readonly s: PgState; readonly key: string } | null = null;
  for (let n = 0; n < 200 && last === null; n++)
    for (const key of player.next(s)) {
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`${key} was refused`);
      if (engine.observe(r.state).screen.view === "reward") {
        last = { s, key };
        break;
      }
      s = r.state;
    }
  if (last === null) fault("the player won no hunt");
  else {
    await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x), last.s as unknown);
    await still(page);
    await page.waitForTimeout(500);
    await mark(`the turn that wins: ${last.key.replace(/:.*/, "")}`, true);
    await perform(page, last.key);
    await still(page, 60_000);
    await page.waitForTimeout(1500);
    await see("reward");
    const cards = await page.locator('[data-action-key^="takeCard"]').count();
    for (let i = 0; i < cards; i++) await over(`card ${i + 1} of the reward`, '[data-action-key^="takeCard"]', i);
    await press("the reward's card", 1500);
    await still(page);
    await page.waitForTimeout(1200);
    await see("after");
    // The card it sent home is put back by a click, another goes home by the mouse, and a third may not.
    await click("THE GANG", control("gang"), 900);
    const middle = async (sel: string): Promise<Point> => {
      const b = (await page.locator(sel).first().boundingBox())!;
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    const homeRow = '[data-zone="deck-home"]';
    const mine = '[data-zone="deck-down"] [data-deck-card]';
    await over("a card at home", await middle(`${homeRow} [data-deck-card]`));
    await press("a card at home, put back", 900);
    const sends = page.locator(mine).nth(1);
    const uid = await sends.getAttribute("data-deck-card");
    await over("a card of the deck", await middle(`[data-deck-card="${uid}"]`));
    await mark("take up a card of the deck", true);
    await page.mouse.down();
    const home = await middle(homeRow);
    await page.mouse.move(home.x, home.y, { steps: 22 });
    await page.waitForTimeout(150);
    await see("deck-drag");
    await mark("let go of a card of the deck, at home", true);
    await page.mouse.up();
    await page.waitForTimeout(900);
    await see("deck");
    await over("one that cannot stay", await middle(mine));
    await press("one that cannot stay", 900);
    await click("the drawer's cross", control("drawer-close"), 700);
  }

}

/** The other things her hand does, each on a page of its own. */
async function others(): Promise<void> {
  const open = async (frame: string): Promise<void> => {
    await mark(`(${frame})`, false);
    await page.mouse.move(8, 500);
    await page.evaluate(async (id) => {
      const y = (window as unknown as Win).__yard;
      const f = y.frames().find((x) => x.id === id)!;
      await y.loadSave(f.save);
      await y.place(f.tags);
    }, frame);
    await still(page);
    await page.waitForTimeout(900);
  };
  await open("fight-followers");
  const fish = '[data-control^="follower:"]';
  await click("a fish, taken up", fish, 600);
  await see("fish");
  const place = (await page.locator('[data-action-key^="order:"]').last().boundingBox())!;
  await over("a place for it, the fish in hand", { x: place.x + place.width / 2, y: place.y + place.height / 2 });
  await press("a place for it", 700);
  await click("UNDO", control("undo"), 700);
  const middle: Point = { x: place.x + place.width / 2, y: place.y + place.height / 2 };
  const here = await pointOf(fish);
  await drag("the fish, where it was", fish, { x: here.x + 40, y: here.y + 24 });
  await drag("the fish, in its place", fish, middle);
  await over("SETTINGS, the hand empty", control("settings"));
  await over("the fish in its place", fish);
  await press("the fish in its place, taken up", 600);
  await press("it is put down where it was", 700);
  await open("fight-stones");
  const pearl = control("stone:glow");
  const hole = await pointOf('[data-hole="0"]');
  await drag("a pearl, nowhere", pearl, { x: hole.x - 300, y: hole.y - 300 });
  await drag("a pearl, into its stone", pearl, hole);
  await open("fight-followers");
  await click("the pile", control("pile-unseen"), 700);
  await click("the drawer's cross", control("drawer-close"), 700);
  await click("RULES", control("rules"), 1200);
  await click("the rules' cross", "[data-wiki-close]", 700);
  await open("shop");
  await click("a card bought", '[data-action-key^="buyCard:"]:not(:disabled)', 1200);
  await open("shop-removal");
  await click("BACK", control("back"), 700);
  await click("the cleaners", control("removal"), 900);
  await click("a card practised", '[data-action-key^="mech:fall:practice:"]', 1500);
  await click("LEAVE", '[data-action-key="leaveFence"]', 1500);
  await open("rest");
  await click("REST", '[data-action-key="offDuty:rest"]', 2200);
  await open("treasure");
  await click("a keepsake", '[data-action-key^="takeRelic:"]', 1800);
  await open("unknown");
  await click("a way", '[data-action-key^="mech:fall:way:"]', 1800);
  await open("scene-2");
  await click("CONTINUE", control("scene-continue"), 1500);
  await open("ending-won");
  await click("TITLE", control("to-title"), 1500);
}
// What was heard before a step that fails is still told.
const walk = async (): Promise<void> => {
  // The first press lets the page sound.
  await page.mouse.move(300, 200);
  await click("SETTINGS", control("settings"), 700);
  await click("the drawer's cross", control("drawer-close"), 700);
  if (!o["only-more"]) await run();
  if (o.more || o["only-more"]) await others();
};
await walk().catch((e: Error) => fault("the walk stops:", e.message));

// ---- what was heard ----------------------------------------------------------------------------------------------------
const { heard, clicks, errors } = await page.evaluate(() => ({ heard: (window as unknown as Win).__heard, clicks: (window as unknown as Win).__clicks, errors: (window as unknown as Win).__yard.audio?.()?.errors ?? [] }));
for (const e of errors) fault("the page's sound", e);
for (const [i, st] of steps.entries()) {
  const till = steps[i + 1]?.t ?? Number.POSITIVE_INFINITY;
  const got = heard.filter((h) => h.t >= st.t && h.t < till);
  const own = got.filter((h) => h.from === "touch" && h.sound !== "ui.over" && h.sound !== "ui.sand");
  const turns = got.filter((h) => h.from === "page");
  // A press is answered from its click; a card taken up, from when the mouse went down on it.
  const from = (/^(press|let go)/.test(st.what) ? clicks.findLast((c) => c >= st.t && c < Math.min(till, st.t + 1200)) : undefined) ?? st.t;
  console.log(`${(st.t / 1000).toFixed(2).padStart(7)}  ${st.what.padEnd(44)} ${got.map((h) => `${h.from === "event" || h.from === "beat" ? "" : `[${h.from}] `}${h.sound}${h.rate === undefined ? "" : `@${h.rate.toFixed(2)}`}${h.outcome === "played" ? "" : ` (${h.outcome})`} +${Math.round(h.t - from)}`).join(", ")}`);
  if (st.press && (own.length > 1 || turns.length > 1)) fault(st.what, "asked twice", [...own, ...turns].map((h) => h.sound));
  // Before the first press a page may not sound.
  const unheard = got.filter((h) => h.outcome !== "played" && h.outcome !== "locked" && (h.from === "touch" || h.from === "page"));
  if (unheard.length > 0) fault(st.what, "not played", unheard.map((h) => `${h.sound} ${h.outcome}`));
  if (/in hand$/.test(st.what) && got.some((h) => h.sound === "ui.over" || h.sound === "ui.sand")) fault(st.what, "the pointer is heard with a card in the air");
}

if (o.tape !== undefined) {
  const rec = await page.evaluate(() => {
    const r = (window as unknown as Win).__rec;
    if (r === null) return null;
    const x = new Int16Array(r.chunks.reduce((n, c) => n + c.length, 0));
    let at = 0;
    for (const c of r.chunks) for (const v of c) x[at++] = Math.max(-1, Math.min(1, v)) * 32767;
    const bytes = new Uint8Array(x.buffer);
    let s = "";
    for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return { rate: r.rate, from: r.from, pcm: btoa(s) };
  });
  if (rec === null) fault("nothing was taped");
  else {
    const r = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-f", "s16le", "-ar", String(rec.rate), "-ac", "2", "-i", "pipe:0", "-c:a", "aac", "-b:a", "192k", o.tape], { input: Buffer.from(rec.pcm, "base64") });
    if (r.status !== 0) fault("ffmpeg", String(r.stderr));
    console.log(`${o.tape}: 0:00 is ${(rec.from / 1000).toFixed(2)} above`);
  }
}
await browser.close();
console.log("faults", faults);
process.exit(faults === 0 ? 0 : 1);
