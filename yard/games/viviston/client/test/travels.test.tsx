// How she goes from page to page (`move/travels.ts`).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Travels } from "../move/travels.ts";
import type { Seat } from "../ship.ts";

class El {
  readonly style: Record<string, string> & { setProperty: () => void } = Object.assign({ setProperty: () => undefined }, { translate: "" } as Record<string, string>);
  readonly dataset: Record<string, string> = {};
  readonly children: El[] = [];
  getAnimations() { return [{ effect: { updateTiming: () => undefined, getComputedTiming: () => ({ endTime: 240 }) }, pause: () => undefined, finish: () => undefined }]; }
  matches(): boolean { return false; }
}
const TITLE: Seat = { at: { x: 800, y: 300 }, long: 1500 }, FIGHT: Seat = { at: { x: 700, y: 600 }, long: 1000 };
const page = { dark: true, early: false, root: new El(), left: new El(), frames: [] as (() => void)[], now: 0 };
beforeEach(() => {
  Object.assign(page, { dark: true, early: false, root: new El(), left: new El(), frames: [], now: 0 });
  vi.stubGlobal("HTMLElement", El); vi.stubGlobal("innerWidth", 1728); vi.stubGlobal("innerHeight", 934); vi.stubGlobal("addEventListener", () => undefined); vi.stubGlobal("removeEventListener", () => undefined);
  vi.stubGlobal("requestAnimationFrame", (go: () => void) => page.frames.push(go)); vi.stubGlobal("cancelAnimationFrame", () => { page.frames = []; }); vi.spyOn(performance, "now").mockImplementation(() => page.now);
  vi.stubGlobal("document", { hidden: false, documentElement: page.root, body: new El(), getElementById: () => null, querySelector: (q: string) => ((q.startsWith(".hf-dark") && page.dark) || (q === "[data-early]" && page.early) ? new El() : null), querySelectorAll: (q: string) => (q.startsWith("#hf-leaving") ? [page.left] : []) });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
/** Lets so many ms go by, a picture every 16. */
const goes = (ms: number): void => { for (const end = page.now + ms; page.now < end; page.now += 16) for (const go of page.frames.splice(0)) go(); };

// Regressions (2026-12-24). In the dark: who had pressed on the title before she was there saw her at her place in the fight at once, then back on the title, and only then did she set out. The shell's picture of the page she leaves:
// on a slow line she went under it, and nobody saw it. The title from before the script: two titles were seen, one that faded where it was and one that went with her.
it.each([
  ["it is dark", () => { page.dark = true; }, () => { page.dark = false; }],
  ["the shell's picture of the page she leaves lies over the next", () => { page.root.dataset["waits"] = ""; }, () => { delete page.root.dataset["waits"]; }],
  ["the title from before the script still fades", () => { page.early = true; }, () => { page.early = false; }],
] as const)("she stays where she was while %s, and then sets out", (_, covers, ends) => {
  const layers = { water: new El(), sheet: new El(), hold: new El(), her: new El(), front: new El() }, travels = new Travels(() => layers as never, () => undefined);
  page.dark = false; covers(); travels.stands(TITLE); travels.turns(FIGHT, true); travels.stands(FIGHT); goes(3000);
  expect([travels.goes, travels.drawn]).toEqual([true, TITLE]); ends(); goes(2000); expect([travels.goes, travels.drawn]).toEqual([false, FIGHT]);
});

// Asked for so, 2026-12-24: a page that one goes back to stands finished, and nobody comes in again; Undo pressed once more than there is something to undo changes nothing in that.
it("by a step a page plays as it comes; gone back to it stands, until something other than Undo is pressed there", async () => {
  const presses: ((e: object) => void)[] = []; vi.stubGlobal("window", globalThis); vi.stubGlobal("location", { search: "" }); vi.stubGlobal("localStorage", { getItem: () => null }); vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("Element", El); vi.stubGlobal("addEventListener", (_: string, f: (e: object) => void) => presses.push(f)); vi.resetModules();
  const { cameBy, opening, stands } = await import("../move/pace.ts"), press = (key: string): void => { for (const f of presses) f({ key }); }, plays = (): readonly boolean[] => [opening() > 0, !stands()];
  cameBy({ back: false, jump: 0 }); expect(plays()).toEqual([true, true]);
  cameBy({ back: true, jump: 1 }); press("z"); expect(plays()).toEqual([false, false]);
  press("Enter"); cameBy({ back: true, jump: 1 }); expect(plays(), "the same page drawn again").toEqual([true, true]);
  cameBy({ back: true, jump: 2 }); expect(plays()).toEqual([false, false]);
});
