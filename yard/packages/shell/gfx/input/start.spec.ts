// A fight's start, frame by frame, on the game served at 1440 by 900 (BRIEF 5.13: nothing pops in; 5.16: figures move): from
// the press that opens it until the page is still, with motion off and light, every frame has its backdrop, a figure's plate,
// intent and statuses only where the figure stands, and no 0 that is not one at the end; and the hero walks in.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks, StageProbe } from "../../src/page.ts";
import { pressable } from "./finger.ts";

/** `__acted`: what is recorded has been done, so stillness from here is the end of it (`frames`). */
type Win = { __yard: ShellHooks; __acted?: boolean };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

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
};

async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/**
 * Reads every animation frame in the page from now, while `during` runs, until it has then been still for 400 ms (or 12 s in
 * all). Stillness counts from the end of `during`. Regression (2026-12-22): on a slow machine a click takes longer than that
 * to land, so the record was over before anything had moved.
 */
async function frames(page: Page, during: () => Promise<unknown>): Promise<Frame[]> {
  await pressable(page);
  await page.evaluate(() => void ((window as unknown as Win).__acted = false));
  const taken = page.evaluate(
    () =>
      new Promise<Frame[]>((done) => {
        const out: Frame[] = [];
        const t0 = performance.now();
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
          const under = stage?.querySelector("[data-stage=under]") ?? null;
          const probe = y.stage();
          out.push({
            t: performance.now() - t0,
            kind: document.body.getAttribute("data-page-kind"),
            stage: stage !== null,
            backdrop: stage !== null && (under !== null || stage.querySelector("[data-stage=fallback]") !== null || (probe !== null && probe.renders > 0)),
            probe,
            underFigures: under === null ? [] : [...under.querySelectorAll("[data-figure]")].map((f) => f.getAttribute("data-figure")!),
            parts,
            values,
          });
          const now = performance.now() - t0;
          const quietNow = (window as unknown as Win).__acted === true && y.idle() && (probe === null || !probe.moving) && document.querySelector("[data-fx=card], [data-fx=pop]") === null;
          stillSince = quietNow ? (stillSince ?? now) : null;
          if ((stillSince !== null && now - stillSince > 400) || now > 12_000) done(out);
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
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

for (const level of ["off", "light"] as const)
  test(`a fight begins with nothing popping in, motion ${level}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, `index.html?hooks=1&motion=${level}`);
    const key = await toRunLayer(page);
    const seen = await frames(page, () => click(page, key));
    const fight = seen.filter((f) => f.kind === "fight");
    expect(fight.length, "frames of the fight").toBeGreaterThan(3);
    const last = fight[fight.length - 1]!;
    const end = new Map((last.probe?.figures ?? []).map((f) => [f.id, f]));

    // The backdrop on every frame the stage stands, the first included.
    for (const f of fight) if (f.stage) expect(f.backdrop, `the backdrop at ${Math.round(f.t)} ms`).toBe(true);
    expect(fight[0]!.stage, "the stage from the fight's first frame").toBe(true);

    // Who stands there from the first frame on (she rides a train that grows longer under her): nobody waits for him.
    const [one, two] = fight.filter((f) => (f.probe?.figures.length ?? 0) > 0);
    const there = new Set((one?.probe?.figures ?? []).filter((x) => x.x > 0 && x.x < 1440 && Math.abs((two?.probe?.figures.find((y) => y.id === x.id)?.x ?? Infinity) - x.x) < 2).map((x) => x.id));

    // A figure's parts wait for it: first seen once it stands (or, at off, in the page's own drawing), and not between two frames of one way, however few a slow machine draws. They go with it from there on.
    const seenOf = new Set<string>();
    for (const [i, f] of fight.entries())
      for (const p of f.parts) {
        if (seenOf.has(`${p.what} ${p.of}`)) continue;
        seenOf.add(`${p.what} ${p.of}`);
        const [before, now, next] = [i - 1, i, i + 1].map((n) => fight[n]?.probe?.figures.find((x) => x.id === p.of));
        const goes = !there.has(p.of) && now !== undefined && next !== undefined && Math.abs(next.x - now.x) >= 2 && (before === undefined || (next.x - now.x) * (now.x - before.x) > 0);
        expect((now !== undefined && now.alpha > 0.9 && !goes) || f.underFigures.includes(p.of), `${p.of}'s ${p.what} at ${Math.round(f.t)} ms, its figure ${now === undefined ? "not drawn" : `at x ${before?.x}, ${now.x}, ${next?.x}, alpha ${now.alpha.toFixed(2)}`}`).toBe(true);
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
    } else if (!there.has(heroId)) {
      // The hero walks in from the left.
      const firstDrawn = fight.map(hero).find((x) => x !== undefined);
      expect(firstDrawn, "the hero is drawn").toBeDefined();
      expect(firstDrawn!.x, "the hero comes in from the left").toBeLessThan(end.get(heroId)!.x - 50);
    }
  });
