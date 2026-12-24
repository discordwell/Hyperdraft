// How she goes from page to page (`move/travels.ts`).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Travels } from "../move/travels.ts";
import type { Seat } from "../ship.ts";

class El {
  readonly style: Record<string, string> & { setProperty: () => void } = Object.assign({ setProperty: () => undefined }, { translate: "" } as Record<string, string>);
  readonly dataset: Record<string, string> = {};
  readonly children: El[] = [];
  readonly moves: string[] = [];
  getAnimations() { const says = (what: string) => (): void => void this.moves.push(what); return [{ effect: { updateTiming: () => undefined, getComputedTiming: () => ({ endTime: 240 }) }, pause: says("pause"), finish: says("finish") }]; }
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

// Regression (2026-12-24): who had pressed on the title before she was there saw her picture at her place in the fight at once, then back on the title, and only then did she set out.
it("stays where she was, and the page she leaves with her, until the fight comes out of the dark", () => {
  const layers = { water: new El(), sheet: new El(), hold: new El(), her: new El(), front: new El() }, drawn: (Seat | null)[] = [], travels = new Travels(() => layers as never, () => { drawn.push(travels.drawn); });
  travels.stands(TITLE); expect(travels.drawn).toEqual(TITLE);
  travels.turns(FIGHT, true); expect(travels.drawn).toEqual(TITLE);
  travels.stands(FIGHT); goes(5000);
  expect(travels.drawn).toEqual(TITLE); expect(layers.her.style["transform"]).toBe("translate(0.00px, 0.00px) scale(1.00000)"); expect(page.left.moves).toEqual(["pause"]);
  page.dark = false; goes(2000);
  expect(page.left.moves).toEqual(["pause", "finish"]); expect(travels.goes).toBe(false); expect(drawn.at(-1)).toEqual(FIGHT);
});

// On a slow line she would have gone under the picture of the title, and nobody had seen it (2026-12-24).
it("does not set out while the shell's picture of the page she leaves lies over the next", () => {
  const layers = { water: new El(), sheet: new El(), hold: new El(), her: new El(), front: new El() }, travels = new Travels(() => layers as never, () => undefined);
  travels.stands(TITLE); page.root.dataset["waits"] = ""; travels.turns(FIGHT, true); travels.stands(FIGHT); page.dark = false; goes(3000);
  expect([travels.goes, travels.drawn]).toEqual([true, TITLE]); expect(page.left.moves).toEqual(["pause"]);
  delete page.root.dataset["waits"]; goes(2000); expect([travels.goes, travels.drawn]).toEqual([false, FIGHT]);
});

// Regression (2026-12-24): who had pressed before the script was there saw two titles, one that faded where it was and one that went with her.
it("does not set out while the title from before the script still fades", () => {
  const layers = { water: new El(), sheet: new El(), hold: new El(), her: new El(), front: new El() }, travels = new Travels(() => layers as never, () => undefined);
  page.dark = false; page.early = true; travels.stands(TITLE); travels.turns(FIGHT, true); travels.stands(FIGHT); goes(3000);
  expect([travels.goes, travels.drawn]).toEqual([true, TITLE]);
  page.early = false; goes(2000); expect([travels.goes, travels.drawn]).toEqual([false, FIGHT]);
});
