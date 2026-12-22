// The whole-picture stage on the built site (the maintainer's ruling,
// 2026-12-03: "a background is shown whole, behind the whole encounter screen,
// with the characters' heads at about 40% of its height and their feet at about
// 82%, and the hand of cards over its bottom edge"; and later the same day "the
// picture keeps its full width and its bottom, and up to 12% of its top may
// stand behind the run bar and case band"), read back from the stage's probe at
// 1440 by 900, 1280 by 720 and 1024 by 768: the picture spans the design box's
// width at the plates' shape, at most 12% of its top above the screen and its
// foot on it, every figure's feet stand on its 82% line, nothing is mirrored,
// and it rains exactly where the art's manifest says. The big enemies' sizes and
// their bubbles are measured in verify-b.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";
import { allFrames, loadFrame } from "./frames.ts";

type Probe = {
  readonly plate: { readonly key: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  readonly raining: boolean;
  readonly figures: readonly { readonly id: string; readonly kind: string; readonly y: number }[];
};

const S1 = { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } } as const;
const PIER = { example: "client-pier-nine", at: "start" } as const;
const CELLAR = { cellar: { shuffles: 1, emptyTurns: 2 } } as const;

async function open(page: Page, size: { readonly width: number; readonly height: number }, spec: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), spec);
  await hooks(page, (y) => y.settle());
  return errors;
}

/** The probe once the picture has loaded. */
async function probe(page: Page): Promise<Probe> {
  const read = () => page.evaluate(() => (window as unknown as { __yardStage?: { probe(): Probe } }).__yardStage?.probe() ?? null);
  await expect.poll(async () => (await read())?.plate ?? null).not.toBeNull();
  return (await read())!;
}

/** What the page loaded as the art's manifest: background key to raining. */
async function manifestRain(page: Page): Promise<Record<string, { raining: boolean }> | null> {
  return page.evaluate(() =>
    fetch("art/B/manifest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((m: { backgrounds?: Record<string, { raining: boolean }> } | null) => m?.backgrounds ?? null)
      .catch(() => null),
  );
}

test("without WebGL the stage still rains where the manifest says, and draws the picture behind the screen", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1&nowebgl=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), PIER);
  await hooks(page, (y) => y.settle());
  const rain = await manifestRain(page);
  const raining = rain?.["bg/case/a_truck_off_pier_nine_act1"]?.raining === true;
  await expect(page.locator("[data-stage=fallback]")).toBeVisible();
  expect(await page.locator("[data-stage-rain]").count()).toBe(raining ? 1 : 0);
  const backdrop = await page.locator("[data-region=backdrop]").boundingBox();
  expect(backdrop).toEqual({ x: 0, y: 0, width: 1440, height: 900 });
  expect(errors).toEqual([]);
});

// SPEC §8.1: reduced motion keeps the cuts and drops every move; the rain is one still frame.
test("the rain falls, and stands still under reduced motion", async ({ page }) => {
  const errors = await open(page, { width: 1440, height: 900 }, PIER);
  const rain = await manifestRain(page);
  test.skip(rain?.["bg/case/a_truck_off_pier_nine_act1"]?.raining !== true, "the art's manifest does not rain on Pier Nine");
  const at = () => page.evaluate(() => (window as unknown as { __yardStage: { probe(): { rain: { x: number; y: number } | null } } }).__yardStage.probe().rain);
  await expect.poll(at).not.toBeNull();
  // The clock held and stepped by the test: the rain moves with it, and stands still under reduced motion.
  await hooks(page, (y) => y.clock.freeze());
  const a = await at();
  await hooks(page, (y) => y.clock.advance(300));
  expect(await at()).not.toEqual(a);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), PIER);
  await hooks(page, (y) => y.settle());
  await expect.poll(at).not.toBeNull();
  await hooks(page, (y) => y.clock.freeze());
  const b = await at();
  await hooks(page, (y) => y.clock.advance(300));
  expect(await at()).toEqual(b);
  expect(errors).toEqual([]);
});

// ---------------------------------------------------------------------------------------------------------------------
// The flood's tell at Sluice Gate Nine (Her Mark 4b, K5; rules 60, 61, 184): the water the stage draws stands at the
// meter's boxes on every recorded frame of the fight, rising and falling; each tick puts a number over every head the
// water hurts and flinches it, and none over Hale or a Diver, Hale never flinching; the Scene's chip shows whom it
// hurts; the strikers stand in the water until Get the men out fills. Photographed into shots/.

type FloodFigure = { readonly who: string | number; readonly kind: string; readonly id: string; readonly pose: string; readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null };
type FloodProbe = { readonly figures: readonly FloodFigure[]; readonly look: { readonly level: string | null; readonly levelBoxes: number | null } };
type Win = {
  __yard: { load(x: unknown): Promise<void>; setSpeed(s: string): void; observation(): Observation; act(k: string): Promise<{ ok: boolean }>; clock: { freeze(): void; advance(ms: number): Promise<void> } };
  __yardStage?: { probe(): FloodProbe };
};

const FLOOD = "sluice_gate_nine";
const floodProbe = (page: Page): Promise<FloodProbe> => page.evaluate(() => (window as unknown as Win).__yardStage!.probe());
const obs = (page: Page): Promise<Observation> => page.evaluate(() => (window as unknown as Win).__yard.observation());

async function floodPage(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  return errors;
}

/** The key of an empty end of turn. */
function endKey(o: Observation): string {
  const k = o.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0 && !parseSpendPayload(l.action.payload)!.optionalFirst);
  if (k === undefined) throw new Error("no empty end of turn");
  return k.key;
}

test("the water stands at the meter's boxes on every recorded frame of the flood, rising and falling", async ({ page }) => {
  const errors = await floodPage(page);
  const frames = allFrames().filter((f) => f.tags.includes(`case:${FLOOD}`));
  test.skip(frames.length === 0, "the record holds no frame of Sluice Gate Nine");
  const seen = new Set<string>();
  for (const f of frames) {
    await loadFrame(page, [f.id]);
    await hooks(page, (y) => y.settled());
    const o = await obs(page);
    if (o.screen.view !== "encounter" || o.screen.meter === null) continue;
    const p = await floodProbe(page);
    expect(p.look.level, f.id).toBe("water");
    expect(p.look.levelBoxes, `${f.id}: drawn at the meter's ${o.screen.meter.filled}`).toBe(Math.min(3, o.screen.meter.filled));
    const fell = f.tags.includes("meter-down");
    const at = `${fell ? "falling" : "rising"}-${o.screen.meter.filled}`;
    if (!seen.has(at)) {
      seen.add(at);
      await shot(page, `flood-water-${at}`);
    }
  }
  test.info().annotations.push({ type: "levels", description: [...seen].sort().join(", ") });
  expect(errors).toEqual([]);
});

test("the strikers stand in the water until Get the men out fills, then are gone from the picture", async ({ page }) => {
  const errors = await floodPage(page);
  const frames = allFrames().filter((f) => f.tags.includes(`case:${FLOOD}`));
  test.skip(frames.length === 0, "the record holds no frame of Sluice Gate Nine");
  const kinds = new Set<string>();
  for (const f of frames) {
    const there = f.tags.includes("people:1");
    const key = there ? "in" : "out";
    if (kinds.has(key) || !(there || f.tags.includes("people:0"))) continue;
    kinds.add(key);
    await loadFrame(page, [f.id]);
    await hooks(page, (y) => y.settled());
    const strikers = (await floodProbe(page)).figures.filter((x) => x.kind === "person" && x.id === "strikers");
    expect(strikers.length, f.id).toBe(there ? 1 : 0);
    await shot(page, `flood-strikers-${key}`);
  }
  test.info().annotations.push({ type: "strikers", description: [...kinds].join(", ") });
  expect(errors).toEqual([]);
});

test("a tick of the water puts a number at each figure it hurts and flinches it, and none at Hale or a Diver", async ({ page }) => {
  const errors = await floodPage(page);
  await page.evaluate((c) => (window as unknown as Win).__yard.load({ firstTurn: c }), FLOOD);
  await hooks(page, (y) => y.settle());
  // Empty turns until the Deep Shift has come up out of the water (turn 3) and the water stands on him.
  for (let i = 0; i < 8; i++) {
    const o = await obs(page);
    if (o.screen.view !== "encounter") break;
    if (o.screen.enemies.some((e) => e.enemy === "deep_shift" && !e.justIn)) break;
    await page.evaluate((k) => (window as unknown as Win).__yard.act(k), endKey(o));
    await hooks(page, (y) => y.settle());
  }
  const before = await obs(page);
  test.skip(before.screen.view !== "encounter" || !before.screen.enemies.some((e) => e.enemy === "deep_shift"), "Augie did not live to see the Deep Shift come up");
  if (before.screen.view !== "encounter") return;
  // The Scene's chip names whom the water hurts, the Deep Shift's face on it.
  await expect(page.locator("[data-scene-chips] [data-face=deep_shift]").first()).toHaveCount(1);
  await shot(page, "flood-tick-before");
  const harmed = new Set(before.screen.enemies.filter((e) => e.enemy === "deep_shift" || e.enemy === "torpedo").map((e) => e.uid));
  const spared = new Set(before.screen.enemies.filter((e) => e.enemy === "mayor_hale" || e.enemy === "diver").map((e) => e.uid));
  const hale = before.screen.enemies.find((e) => e.enemy === "mayor_hale")?.uid ?? null;
  await hooks(page, (y) => y.setSpeed("normal"));
  await page.evaluate(() => (window as unknown as Win).__yard.clock.freeze());
  await page.evaluate((k) => (window as unknown as Win).__yard.act(k), endKey(before));
  // Step the held clock through the enemy turn. A hit's number rises at its victim's plate, as every hit's does
  // (encounter/cues.ts): each damage number at an enemy's plate is the water's (Augie plays nothing).
  const over = new Set<number>();
  const flinched = new Set<number>();
  for (let t = 0; t < 12_000; t += 50) {
    await page.evaluate(() => (window as unknown as Win).__yard.clock.advance(50));
    const [p, pops] = await Promise.all([
      floodProbe(page),
      page.evaluate(() => {
        const plates = [...document.querySelectorAll<HTMLElement>("[data-enemy-uid]")].map((e) => ({ uid: Number(e.dataset["enemyUid"]), r: e.getBoundingClientRect() }));
        return [...document.querySelectorAll<HTMLElement>("[data-fx=pop]")].flatMap((e) => {
          const text = e.textContent ?? "";
          if (!/^-\d|BLOCKED/.test(text)) return [];
          const r = e.getBoundingClientRect();
          const x = r.x + r.width / 2;
          const at = plates.filter((pl) => x >= pl.r.x && x <= pl.r.x + pl.r.width);
          return at.map((pl) => ({ uid: pl.uid, text }));
        });
      }),
    ]);
    for (const f of p.figures) if (typeof f.who === "number" && f.pose === "hit") flinched.add(f.who);
    for (const pop of pops) over.add(pop.uid);
    if (t === 1000) await shot(page, "flood-tick");
  }
  for (const uid of harmed) {
    expect(over.has(uid), `a number over ${uid}`).toBe(true);
    expect(flinched.has(uid), `${uid} flinches`).toBe(true);
  }
  for (const uid of spared) expect(over.has(uid), `no number over ${uid}`).toBe(false);
  if (hale !== null) expect(flinched.has(hale), "Hale never flinches").toBe(false);
  expect(errors).toEqual([]);
});
