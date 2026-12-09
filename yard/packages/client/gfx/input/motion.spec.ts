// The fight stage's motion in the built page (notes/motion-design.md 5; the owner, 2026-12-07, BRIEF 5.16: "some light
// idle animations and reaction animations for when they're being hit ... and the same for attacking"). On loaded
// reference states, on a clock the test holds or on the live one: a blow is drawn on the frame its number shows (defect
// 2: the canvas drew every replay a frame behind the page); the moves never hold input, and the time from an action to
// the next accepted press is as before but for the beats named longer; a resize mid-move leaves everything where a
// fresh page at that size puts it; chips and plates never move with a body; a frozen page stands still at every level;
// and the frame time with five enemies stays in budget. Each move's held moments are photographed at each level into
// out/shots/motion/.

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { watchErrors } from "../../e2e/helpers.ts";
import { parseSpendPayload } from "@yard/core";

const OUT = new URL("../out/shots/motion/", import.meta.url).pathname;
const FRAME = 1000 / 60;

type Figure = { readonly who: string | number; readonly kind: string; readonly id: string; readonly pose: string; readonly x: number; readonly y: number; readonly skew: number; readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null; readonly step?: number };
type Probe = { readonly t: number; readonly drawnAt: number; readonly moving: boolean; readonly figures: readonly Figure[]; readonly tickMs: readonly number[]; readonly renders: number; readonly fx: readonly string[] };
type Yard = {
  ready(): Promise<void>;
  load(x: unknown): Promise<void>;
  settle(): Promise<void>;
  settled(): Promise<void>;
  setSpeed(s: string): void;
  observation(): Observation;
  act(k: string): Promise<{ ok: boolean; reason?: string }>;
  idle(): boolean;
  select(uid: number | null): void;
  layout(): Record<string, { x: number; y: number; w: number; h: number }>;
  clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };
};
type Win = { __yard: Yard; __yardStage?: { probe(): Probe } };

async function open(page: Page, reference: string, o: { readonly level?: string; readonly frozen?: boolean; readonly hold?: boolean; readonly size?: { width: number; height: number } } = {}): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(o.size ?? { width: 1440, height: 900 });
  await page.goto(`index.html?hooks=1${o.frozen === true ? "&frozen=1" : ""}${o.level === undefined ? "" : `&motion=${o.level}`}`);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  await page.evaluate((r) => (window as unknown as Win).__yard.load({ reference: r }), reference);
  await page.evaluate(() => (window as unknown as Win).__yard.settle());
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  await expect.poll(async () => (await probe(page)).figures.every((f) => f.box !== null)).toBe(true);
  if (o.hold !== false) {
    await page.evaluate(() => (window as unknown as Win).__yard.clock.freeze());
    // Past the 300 ms after a load in which the page takes no press (SPEC §6.10), on the held clock.
    await step(page, 400);
  }
  return errors;
}

const probe = (page: Page): Promise<Probe> => page.evaluate(() => (window as unknown as Win).__yardStage!.probe());
const step = (page: Page, ms: number): Promise<void> => page.evaluate((m) => (window as unknown as Win).__yard.clock.advance(m), ms);
/**
 * Whether the page takes a press. The store's snapshot is rebuilt only when it changes, and the 300 ms after a replay
 * in which the page takes none ends on a timer of real time: an empty select rebuilds it, so this reads the held clock.
 */
const idle = (page: Page): Promise<boolean> =>
  page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    y.select(null);
    return y.idle();
  });
const pops = (page: Page): Promise<number> => page.evaluate(() => document.querySelectorAll("[data-fx=pop]").length);

/** The key of an empty end of turn, or of the first play of `card` (at an enemy when `aimed`). */
async function keyOf(page: Page, what: { readonly end: true } | { readonly card: string; readonly aimed?: boolean }): Promise<string> {
  const o = await page.evaluate(() => (window as unknown as Win).__yard.observation());
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  const enc = o.screen;
  if ("end" in what) {
    const k = o.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0 && !parseSpendPayload(l.action.payload)!.optionalFirst);
    if (k === undefined) throw new Error("no empty end of turn");
    return k.key;
  }
  const uid = enc.hand.find((h) => h.card === what.card)?.uid;
  const k = o.legal.find((l) => l.action.t === "play" && l.action.card === uid && (what.aimed === true) === ((l.action as { target: number | null }).target !== null));
  if (k === undefined) throw new Error(`no play of ${what.card}`);
  return k.key;
}

/** Presses on the held clock without waiting for the replay (it runs only as the test steps the clock). */
async function press(page: Page, key: string): Promise<void> {
  await page.evaluate((k) => void (window as unknown as Win).__yard.act(k), key);
  await page.waitForTimeout(100);
}

/** Steps the held clock a frame at a time until `until` holds; returns the ms stepped. */
async function stepUntil(page: Page, until: () => Promise<boolean>, max = 12000): Promise<number> {
  let ms = 0;
  while (!(await until())) {
    if (ms > max) throw new Error(`not within ${max} ms`);
    await step(page, FRAME);
    ms += FRAME;
  }
  return ms;
}

const figure = (p: Probe, id: string): Figure => {
  const f = p.figures.find((x) => x.id === id && x.kind === "fighter");
  if (f === undefined) throw new Error(`no ${id} on the stage`);
  return f;
};

test("draws a blow on the frame its number shows, on the live clock (defect 2)", async ({ page }) => {
  const errors = await open(page, "v2-sal", { hold: false });
  // After the clock's own animation frame (and the stage's tick at its end), each frame: is the canvas drawn at the
  // moment the page shows?
  await page.evaluate(() => {
    const w = window as unknown as Win & { rec: { t: number; drawnAt: number; pops: number; goon: string; augie: string }[] };
    w.rec = [];
    const f = () => {
      const p = w.__yardStage!.probe();
      w.rec.push({ t: p.t, drawnAt: p.drawnAt, pops: document.querySelectorAll("[data-fx=pop]").length, goon: p.figures.find((x) => x.id === "goon")?.pose ?? "", augie: p.figures.find((x) => x.who === "augie")?.pose ?? "" });
      if (w.rec.length < 600) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  await page.evaluate((k) => void (window as unknown as Win).__yard.act(k), await keyOf(page, { end: true }));
  await expect.poll(() => page.evaluate(() => (window as unknown as { rec: { pops: number }[] }).rec.some((r) => r.pops > 0)), { timeout: 10000 }).toBe(true);
  const rec = await page.evaluate(() => (window as unknown as { rec: { t: number; drawnAt: number; pops: number; goon: string; augie: string }[] }).rec);
  const first = rec.find((r) => r.pops > 0)!;
  expect(first.drawnAt, "the canvas shows the moment the number shows").toBeCloseTo(first.t, 3);
  expect(first.goon).toBe("attack");
  expect(first.augie).toBe("hurt");
  expect(errors).toEqual([]);
});

/** The held moments of a move, photographed: the contact, the end of the hit pause, mid-recovery and rest. */
async function moments(page: Page, name: string): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const shots: [string, number][] = [
    ["1-contact", 0],
    ["2-pause-end", 90],
    ["3-recovery", 160],
    ["4-rest", 700],
  ];
  for (const [label, ms] of shots) {
    await step(page, ms);
    await page.screenshot({ path: `${OUT}${name}-${label}.png`, clip: { x: 160, y: 150, width: 1120, height: 520 } });
  }
}

for (const level of ["off", "light", "lively"] as const) {
  test(`lands the Goon's punch on its cue, knocks Augie by his class, and photographs it at ${level}`, async ({ page }) => {
    const errors = await open(page, "v2-sal", { level });
    const rest = await probe(page);
    await press(page, await keyOf(page, { end: true }));
    await stepUntil(page, async () => (await pops(page)) > 0);
    const at = await probe(page);
    const goon = figure(at, "goon");
    const augie = at.figures.find((f) => f.who === "augie")!;
    const goon0 = figure(rest, "goon");
    const augie0 = rest.figures.find((f) => f.who === "augie")!;
    expect(goon.pose).toBe("attack");
    expect(augie.pose).toBe("hurt");
    expect(at.drawnAt).toBeCloseTo(at.t, 3);
    if (level === "off") {
      expect(goon.x).toBe(goon0.x);
      expect(augie.x).toBe(augie0.x);
    } else {
      // The full reach on the contact frame, 90 px at 1440; Augie knocked his class's 22 px by a 7 (x 0.83), less a 4 px shake.
      expect(goon0.x - goon.x).toBeGreaterThanOrEqual(88);
      expect(augie0.x - augie.x).toBeGreaterThanOrEqual(level === "lively" ? 18 : 13);
      expect(at.fx).toContain("impact");
    }
    await moments(page, `punch-${level}`);
    expect(errors).toEqual([]);
  });
}

/**
 * The time from an action to the next accepted press on the starting commit's build (notes/motion-tools/latency.ts, on
 * this held clock), and what the beats named longer add (notes/motion-design.md 4.10): a boss's wind-up 120 ms, a heavy
 * blow's pause 40, and each enemy act that strikes Augie from where it cannot reach him its step out of the row (the
 * stage's measure, read off the probe before the press; the enemy turn's cap holds the steps on top of its 3000 ms).
 */
const LATENCY: readonly { readonly ref: string; readonly act: { readonly end: true } | { readonly card: string; readonly aimed: boolean }; readonly before: number; readonly named: number }[] = [
  { ref: "v2-sal", act: { end: true }, before: 2583, named: 0 },
  { ref: "v2-sal", act: { card: "jab", aimed: true }, before: 767, named: 0 },
  { ref: "v2-aim", act: { card: "haymaker", aimed: true }, before: 1700, named: 40 },
  { ref: "v2-elite", act: { end: true }, before: 4517, named: 0 },
  { ref: "v2-boss", act: { end: true }, before: 3200, named: 120 },
  { ref: "v2-cellar", act: { end: true }, before: 4150, named: 0 },
];

for (const l of LATENCY) {
  const what = "end" in l.act ? "an end of turn" : `a ${l.act.card}`;
  test(`takes the next press after ${what} in ${l.ref} no later than before, but for the beats named longer`, async ({ page }) => {
    await open(page, l.ref);
    // The steps out of the row of the enemies whose intent strikes Augie, as the stage measures them now.
    const o = await page.evaluate(() => (window as unknown as Win).__yard.observation());
    const strikers = o.screen.view === "encounter" ? o.screen.enemies.filter((e) => e.intent?.parts.some((p) => p.part === "hit") === true).map((e) => e.uid as number) : [];
    const steps = "end" in l.act ? (await probe(page)).figures.reduce((n, f) => n + (typeof f.who === "number" && strikers.includes(f.who) ? (f.step ?? 0) : 0), 0) : 0;
    await press(page, await keyOf(page, l.act));
    // Frame by frame inside the page, one round trip: the timeline and the store run synchronously as the clock steps.
    const ms = await page.evaluate((frame) => {
      const y = (window as unknown as Win).__yard;
      for (let i = 0; i < 1200; i++) {
        y.select(null);
        if (y.idle()) return i * frame;
        void y.clock.advance(frame);
      }
      return Number.POSITIVE_INFINITY;
    }, FRAME);
    expect(ms).toBeLessThanOrEqual(l.before + l.named + steps + FRAME);
    // And the press goes through then, whatever the stage still draws: the game moves on.
    const legal = async () => (await page.evaluate(() => (window as unknown as Win).__yard.observation())).legal.map((x) => x.key).join(" ");
    const before = await legal();
    await press(page, before.split(" ")[0]!);
    expect(await legal()).not.toBe(before);
  });
}

test("lets a card be played and the turn ended in the middle of Augie's own move, through the keys", async ({ page }) => {
  await open(page, "v2-sal");
  const obs = () => page.evaluate(() => (window as unknown as Win).__yard.observation());
  const turn = async () => {
    const o = await obs();
    return o.screen.view === "encounter" ? o.screen.turn : -1;
  };
  await press(page, await keyOf(page, { card: "jab", aimed: true }));
  // Mid-approach to the Goon: a card played (SPEC §6.10, the move jumps to its end and the card goes).
  await step(page, 100);
  expect((await probe(page)).moving).toBe(true);
  const hand = async () => {
    const o = await obs();
    return o.screen.view === "encounter" ? o.screen.hand.map((h) => h.card) : [];
  };
  const duck = await page.evaluate(() => {
    const o = (window as unknown as Win).__yard.observation();
    return o.screen.view === "encounter" ? (o.screen.hand.find((h) => h.card === "duck")?.uid ?? null) : null;
  });
  expect(duck).not.toBeNull();
  await page.evaluate((u) => (window as unknown as Win).__yard.select(u), duck);
  await page.keyboard.press("p");
  expect(await hand()).not.toContain("duck");
  // Mid-brace: the turn ended (a second E when the first only arms the guard).
  await step(page, 60);
  expect((await probe(page)).moving).toBe(true);
  const t0 = await turn();
  await page.keyboard.press("e");
  if ((await turn()) === t0) await page.keyboard.press("e");
  expect(await turn()).toBeGreaterThan(t0);
});

test("leaves every figure, chip and plate where a fresh page at the new size puts it after a resize mid-blow", async ({ browser }) => {
  const small = { width: 1280, height: 720 };
  const run = async (resizeMidway: boolean) => {
    const page = await browser.newPage();
    await open(page, "v2-sal");
    await press(page, await keyOf(page, { end: true }));
    if (resizeMidway) {
      await stepUntil(page, async () => (await pops(page)) > 0);
      await page.setViewportSize(small);
    } else await page.setViewportSize(small);
    await stepUntil(page, () => idle(page));
    await stepUntil(page, async () => !(await probe(page)).moving);
    const p = await probe(page);
    const layout = await page.evaluate(() => (window as unknown as Win).__yard.layout());
    await page.close();
    return { figures: p.figures.map((f) => ({ who: f.who, x: f.x, y: f.y })), layout };
  };
  const mid = await run(true);
  const fresh = await run(false);
  expect(mid.figures).toEqual(fresh.figures);
  for (const [k, r] of Object.entries(fresh.layout)) if (mid.layout[k] !== undefined) expect(mid.layout[k], k).toEqual(r);
});

test("never moves a chip, a plate or a label with a body", async ({ page }) => {
  await open(page, "v2-elite", { level: "lively" });
  const rest = await page.evaluate(() => (window as unknown as Win).__yard.layout());
  await press(page, await keyOf(page, { end: true }));
  let moved = 0;
  const x0 = new Map((await probe(page)).figures.map((f) => [f.who, f.x]));
  for (let i = 0; i < 90; i++) {
    await step(page, FRAME * 2);
    const p = await probe(page);
    for (const f of p.figures) moved = Math.max(moved, Math.abs(f.x - (x0.get(f.who) ?? f.x)));
    const now = await page.evaluate(() => (window as unknown as Win).__yard.layout());
    for (const k of ["intent-lane", "player-plate", "stage", "backdrop"]) if (rest[k] !== undefined && now[k] !== undefined) expect(now[k], k).toEqual(rest[k]);
  }
  expect(moved, "the bodies moved").toBeGreaterThan(40);
});

for (const level of ["light", "lively"] as const) {
  test(`holds a frozen page still at ${level}: two photographs half a second apart are the same`, async ({ page }) => {
    await open(page, "v2-crowd5", { level, frozen: true, hold: false });
    await page.waitForTimeout(300);
    const a = await page.screenshot();
    await page.waitForTimeout(500);
    const b = await page.screenshot();
    expect(a.equals(b)).toBe(true);
  });
}

for (const level of ["light", "lively"] as const) {
  test(`keeps the frame time with five enemies in budget at ${level}`, async ({ page }) => {
    await open(page, "v2-crowd5", { level, hold: false });
    await page.waitForTimeout(3000);
    await page.evaluate((k) => void (window as unknown as Win).__yard.act(k), await keyOf(page, { end: true }));
    await page.waitForTimeout(3000);
    const p = await probe(page);
    const sorted = [...p.tickMs].sort((x, y) => x - y);
    const p95 = sorted[Math.floor(sorted.length * 0.95)]!;
    console.log(`five enemies at ${level}: tick p95 ${p95.toFixed(2)} ms, median ${sorted[Math.floor(sorted.length / 2)]!.toFixed(2)} ms over ${sorted.length} frames`);
    // The budget (notes/motion-design.md 5): at most 2 ms a frame. A miss under load is run again alone first.
    expect(p95).toBeLessThanOrEqual(2);
  });
}
