// A fight's start, frame by frame (BRIEF 5.13: nothing pops in; 5.16: figures move): from the run layer, the action that
// opens a fight is taken by its gesture at Normal speed, and every animation frame from the press until the page is
// still is read in the page, at 1440 by 900 and 1024 by 768, at each motion level. On every frame of the fight:
//   - the stage's backdrop is drawn (in the page under the canvas until the canvas has drawn it);
//   - a figure's plate, intent and statuses are seen only once the figure stands where it ends (the X5 check,
//     2026-12-08: an enemy's plate and intent stood over an empty spot for about 250 ms);
//   - no number reads 0 that is not 0 once the page is still (the energy read 0 until the turn began);
//   - and the hero comes in: at LIGHT and LIVELY it walks in from the left, at OFF everything is there on the first
//     frame (figures, plates and intents).
// Then the fight's first turn ends and the cards flow: a card drawn flies from the pile to its place in the hand and a
// card discarded to its pile, and a blow's number pops; at OFF nothing flies and the number is a mark that stands still.

import { writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks, StageProbe } from "../../src/page.ts";
import { pressable } from "./finger.ts";

/** `__acted`: what is recorded has been done, so stillness from here is the end of it (`frames`). */
type Win = { __yard: ShellHooks; __acted?: boolean };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

const SIZES = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
] as const;
const LEVELS = ["off", "light", "lively"] as const;

/** What one animation frame showed. */
type Frame = {
  readonly t: number;
  readonly kind: string | null;
  readonly stage: boolean;
  /** The backdrop drawn: the page's drawing under the canvas, the fallback, or the canvas once it has drawn. */
  readonly backdrop: boolean;
  /** Figures as the stage draws them, and the page's own drawing of them (motion off, before the canvas). */
  readonly probe: StageProbe | null;
  readonly underFigures: readonly string[];
  /** The figures whose plate, intent or statuses are seen. */
  readonly parts: readonly { readonly of: string; readonly what: "plate" | "intent" | "status" }[];
  /** Every number shown, by the field it shows. */
  readonly values: Readonly<Record<string, string>>;
  /** Cards in flight and numbers over plates. */
  readonly flying: readonly { readonly uid: string; readonly x: number; readonly y: number; readonly w: number }[];
  readonly pops: readonly { readonly top: string; readonly opacity: string; readonly still: boolean }[];
};

async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/**
 * Reads every animation frame in the page from now, while `during` runs, until it has then been still for `quiet` ms (or
 * `max` ms). Stillness counts from the end of `during`. Regression (2026-12-22): on a slow machine a click takes longer
 * than the quiet to land, so the record was over before anything had moved.
 *
 * `held`: the page's clock is held (`frozen=1`), and each frame read is that many ms of it after the last, so what is
 * read is the same however slowly the machine draws. Regression (2026-12-22): a machine with no graphics card drew the 3D
 * stage in 200 to 900 ms a frame, and saw each card's flight once, half way.
 */
async function frames(page: Page, during: () => Promise<unknown>, o: { readonly quiet: number; readonly max: number; readonly held?: number }): Promise<Frame[]> {
  await pressable(page);
  await page.evaluate(() => void ((window as unknown as Win).__acted = false));
  const taken = page.evaluate(
    ({ quiet, max, held }) =>
      new Promise<Frame[]>((done) => {
        const out: Frame[] = [];
        const t0 = performance.now();
        let told = 0;
        const sinceStart = (): number => (held === undefined ? performance.now() - t0 : told);
        let stillSince: number | null = null;
        const seen = (el: Element): boolean => {
          const s = getComputedStyle(el);
          return s.visibility !== "hidden" && Number(s.opacity) > 0.05 && el.getClientRects().length > 0;
        };
        const tick = () => {
          const y = (window as unknown as Win).__yard;
          const stage = document.querySelector("[data-region=stage]");
          const parts: Frame["parts"][number][] = [];
          for (const el of document.querySelectorAll("[data-plate-of]")) if (seen(el)) parts.push({ of: el.getAttribute("data-plate-of")!, what: "plate" });
          for (const el of document.querySelectorAll("[data-intent-of]")) if (seen(el)) parts.push({ of: el.getAttribute("data-intent-of")!, what: "intent" });
          for (const el of document.querySelectorAll("[data-status-of]")) if (seen(el)) parts.push({ of: el.getAttribute("data-status-of")!, what: "status" });
          const values: Record<string, string> = {};
          for (const el of document.querySelectorAll("[data-value-of]")) if (seen(el)) values[el.getAttribute("data-value-of")!] = el.textContent ?? "";
          const app = document.querySelector<HTMLElement>("[data-region=app]");
          const box = app?.getBoundingClientRect();
          const scale = app === null || app === undefined || app.offsetWidth === 0 ? 1 : box!.width / app.offsetWidth;
          const flying = [...document.querySelectorAll<HTMLElement>("[data-fx=card]")].map((el) => {
            const r = el.getBoundingClientRect();
            return { uid: el.getAttribute("data-fx-uid")!, x: (r.left - box!.left) / scale, y: (r.top - box!.top) / scale, w: r.width / scale };
          });
          const pops = [...document.querySelectorAll<HTMLElement>("[data-fx=pop]")].map((el) => ({ top: el.style.top, opacity: el.style.opacity, still: el.hasAttribute("data-fx-still") }));
          const under = stage?.querySelector("[data-stage=under]") ?? null;
          const probe = y.stage();
          out.push({
            t: sinceStart(),
            kind: document.body.getAttribute("data-page-kind"),
            stage: stage !== null,
            backdrop: stage !== null && (under !== null || stage.querySelector("[data-stage=fallback]") !== null || (probe !== null && probe.renders > 0)),
            probe,
            underFigures: under === null ? [] : [...under.querySelectorAll("[data-figure]")].map((f) => f.getAttribute("data-figure")!),
            parts,
            values,
            flying,
            pops,
          });
          const now = sinceStart();
          const quietNow = (window as unknown as Win).__acted === true && y.idle() && (probe === null || !probe.moving) && flying.length === 0 && pops.length === 0;
          stillSince = quietNow ? (stillSince ?? now) : null;
          if ((stillSince !== null && now - stillSince > quiet) || now > max) done(out);
          else if (held === undefined) requestAnimationFrame(tick);
          else {
            told += held;
            void y.clock.advance(held).then(tick);
          }
        };
        requestAnimationFrame(tick);
      }),
    o,
  );
  await during();
  await page.evaluate(() => void ((window as unknown as Win).__acted = true));
  return taken;
}

/** Makes a legal action by its gesture's click. */
async function click(page: Page, key: string): Promise<void> {
  const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
  if (g === null || g.kind !== "click") throw new Error(`${key} is not a click`);
  await pressable(page);
  await page.locator(g.at).first().click();
}

/** Loads the game's scripted frames in turn until one draws a page of `kind` for which `pick` finds something. */
async function frameOf<T>(page: Page, kind: string, pick: () => Promise<T | null>): Promise<T> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.every((t) => !t.startsWith("drawer:"))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    // A page under a panel (a scene the run plays) is not one a player acts on until they go on from it.
    if ((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) !== kind || (await page.evaluate(() => document.body.getAttribute("data-page-over"))) !== null) continue;
    const found = await pick();
    if (found !== null) return found;
  }
  throw new Error(`no scripted frame draws a ${kind} page that has what the test needs`);
}

/** A run-layer frame loaded, and the legal action there that opens a fight. */
const toRunLayer = (page: Page): Promise<string> => frameOf(page, "run", async () => (await page.evaluate(() => (window as unknown as Win).__yard.ahead())).find((a) => a.page === "fight")?.key ?? null);

for (const size of SIZES)
  for (const level of LEVELS)
    test(`a fight's start at ${size.width} by ${size.height}, motion ${level}: nothing pops in`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize(size);
      await open(page, `index.html?hooks=1&motion=${level}`);
      const key = await toRunLayer(page);
      const seen = await frames(page, () => click(page, key), { quiet: 400, max: 12_000 });
      writeFileSync(test.info().outputPath("frames.json"), JSON.stringify(seen, null, 1));
      const fight = seen.filter((f) => f.kind === "fight");
      expect(fight.length, "frames of the fight").toBeGreaterThan(3);
      const last = fight[fight.length - 1]!;
      const end = new Map((last.probe?.figures ?? []).map((f) => [f.id, f]));
      test.info().annotations.push({ type: "frames", description: `${seen.length} frames, ${fight.length} of the fight, ${Math.round(last.t - fight[0]!.t)} ms` });

      // The backdrop on every frame the stage stands, the first included.
      for (const f of fight) if (f.stage) expect(f.backdrop, `the backdrop at ${Math.round(f.t)} ms`).toBe(true);
      expect(fight[0]!.stage, "the stage from the fight's first frame").toBe(true);

      // A figure's parts wait for it: seen only once it stands where it ends (or, at off, in the page's own drawing).
      for (const f of fight)
        for (const p of f.parts) {
          const drawn = f.probe?.figures.find((x) => x.id === p.of);
          const at = end.get(p.of);
          const inPlace = (drawn !== undefined && at !== undefined && drawn.alpha > 0.9 && Math.abs(drawn.x - at.x) < 8) || f.underFigures.includes(p.of);
          expect(inPlace, `${p.of}'s ${p.what} at ${Math.round(f.t)} ms, its figure ${drawn === undefined ? "not drawn" : `at x ${drawn.x}, alpha ${drawn.alpha.toFixed(2)}`}; it ends at ${at?.x}`).toBe(true);
        }

      // No number reads 0 that is not 0 once still.
      for (const f of fight)
        for (const [field, text] of Object.entries(f.values)) if (/^\s*0\b/.test(text)) expect(last.values[field], `${field} read 0 at ${Math.round(f.t)} ms`).toMatch(/^\s*0\b/);

      // The hero by its plate's owner (Plate.tsx `data-plate-owner`): a game names its figures as it likes.
      const heroId = await page.evaluate(() => document.querySelector("[data-plate-owner=hero]")?.getAttribute("data-plate-of") ?? "hero");
      const hero = (f: Frame) => f.probe?.figures.find((x) => x.id === heroId);
      if (level === "off") {
        // Nothing waits: from the first frame, each figure the fight stands then is drawn, and its plate with it, never a
        // frame after (a figure the game brings in later, as its arrival lands, comes with its plate in one frame).
        const drawn = (f: Frame) => new Set([...f.underFigures, ...(f.probe?.figures ?? []).filter((x) => x.alpha > 0.99 && x.box !== null).map((x) => x.id)]);
        const plated = new Set(last.parts.filter((p) => p.what === "plate").map((p) => p.of));
        expect(drawn(fight[0]!).size, "a figure on the first frame").toBeGreaterThan(0);
        for (const f of fight)
          for (const id of drawn(f)) if (plated.has(id)) expect(f.parts.some((p) => p.of === id && p.what === "plate"), `${id}'s plate with its figure at ${Math.round(f.t)} ms`).toBe(true);
      } else {
        // The hero walks in from the left.
        const firstDrawn = fight.map(hero).find((x) => x !== undefined);
        expect(firstDrawn, "the hero is drawn").toBeDefined();
        expect(firstDrawn!.x, "the hero comes in from the left").toBeLessThan(end.get(heroId)!.x - 50);
      }
    });

test("the first turn's cards flow: drawn from the pile to the hand, discarded to the pile, and a blow's number pops", async ({ page }) => {
  test.setTimeout(300_000);
  for (const level of ["light", "off"] as const) {
    await open(page, `index.html?hooks=1&motion=${level}&frozen=1`);
    // A fight's frame, and its action that ends the turn: the one whose control moves the game on.
    const end = await frameOf(page, "fight", () =>
      page.evaluate(() => {
        const y = (window as unknown as Win).__yard;
        return (
          y
            .legal()
            .map((l) => l.key)
            .find((k) => {
              const g = y.gesture(k);
              return g !== null && g.kind === "click" && (document.querySelector(g.at)?.closest("[data-move-on]") ?? null) !== null;
            }) ?? null
        );
      }),
    );
    const zones = await page.evaluate(() => {
      const r = (s: string) => {
        const el = document.querySelector(s);
        const app = document.querySelector<HTMLElement>("[data-region=app]")!;
        const a = app.getBoundingClientRect();
        const k = a.width / app.offsetWidth;
        if (el === null) return null;
        const b = el.getBoundingClientRect();
        return { x: (b.left - a.left) / k, y: (b.top - a.top) / k, w: b.width / k, h: b.height / k };
      };
      return { draw: r('[data-zone="draw"]'), discard: r('[data-zone="discard"]'), hand: r('[data-zone="hand"]') };
    });
    const seen = await frames(page, () => click(page, end), { quiet: 400, max: 15_000, held: 25 });
    writeFileSync(test.info().outputPath(`flow-${level}.json`), JSON.stringify({ zones, seen }, null, 1));
    const flights = new Map<string, Frame["flying"][number][]>();
    for (const f of seen) for (const c of f.flying) flights.set(c.uid, [...(flights.get(c.uid) ?? []), c]);
    const pops = seen.flatMap((f) => f.pops);
    if (level === "off") {
      expect(flights.size, "OFF: no card flies").toBe(0);
      expect(pops.length, "OFF: a blow still shows its number").toBeGreaterThan(0);
      expect(pops.every((p) => p.still), "OFF: the number is a still mark").toBe(true);
      expect(new Set(pops.map((p) => `${p.top}|${p.opacity}`)).size, "OFF: the mark does not move").toBe(1);
      continue;
    }
    type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
    type Pose = { readonly x: number; readonly y: number; readonly w: number };
    const inside = (p: Pose, z: Box | null) => z !== null && p.x + p.w / 2 >= z.x - 4 && p.x + p.w / 2 <= z.x + z.w + 4;
    /** How far a pose's middle stands from a zone's middle. */
    const off = (p: Pose, z: Box) => Math.hypot(p.x + p.w / 2 - (z.x + z.w / 2), p.y - (z.y + z.h / 2));
    const all = [...flights.values()];
    expect(zones.draw !== null && zones.hand !== null && zones.discard !== null, "the fight draws its draw pile, hand and discard pile as zones").toBe(true);
    // A card drawn is first seen at the draw pile (within a card's width of it, the first frame drawn) and lands in the
    // hand; a card discarded starts in the hand and lands in its pile.
    expect(all.some((fl) => off(fl[0]!, zones.draw!) <= fl[0]!.w + zones.draw!.w && off(fl[0]!, zones.draw!) < off(fl[fl.length - 1]!, zones.draw!) && inside(fl[fl.length - 1]!, zones.hand)), "a card flies from the draw pile to the hand").toBe(true);
    expect(all.some((fl) => inside(fl[0]!, zones.hand) && inside(fl[fl.length - 1]!, zones.discard)), "a card flies from the hand to the discard pile").toBe(true);
    expect(pops.length, "a blow's number").toBeGreaterThan(0);
    expect(new Set(pops.map((p) => p.top)).size, "LIGHT: the number pops").toBeGreaterThan(1);
  }
});
