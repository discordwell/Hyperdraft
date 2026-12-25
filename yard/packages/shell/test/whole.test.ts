// A page comes whole (src/app/whole.ts; the Mac, 2026-12-24: "Nothing is shown half"): what a page that is drawn still
// lacks, how long that is waited for, and in which order what a game names is fetched. How a turn waits for it is turn.test.ts's.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { Lacks, Looks, Staged } from "../src/app/whole.ts";
import { BARE, LACKS_NOTHING, LONGEST_MS, LOOKS, MADE_MS, fetchNeeded, lacking, untilWhole } from "../src/app/whole.ts";
import { askFor, awaited, forgetComing, hasLanded, toCome } from "../src/art/coming.ts";

afterEach(() => {
  forgetComing();
  vi.unstubAllGlobals();
});

/** The page's time and pictures by hand: a look is made with each picture of 16 ms. */
function pictures(makes = MADE_MS) {
  let [at, then] = [0, [] as (() => void)[]];
  const by: Pick<Looks, "now" | "next" | "makes"> = { now: () => at, next: (f) => void then.push(f), makes: () => makes };
  const pass = (ms: number): void => {
    for (const end = at + ms; at < end; ) {
      at += 16;
      const now = then;
      then = [];
      for (const f of now) f();
    }
  };
  return { by, pass, now: () => at };
}
const files = (...names: string[]): Lacks => ({ files: names, made: false });
const settled = (): Promise<void> => new Promise((r) => setTimeout(r));
/** Whether a promise has resolved. */
async function over(p: Promise<unknown>): Promise<boolean> {
  let is = false;
  void p.then(() => (is = true));
  await settled();
  return is;
}

describe("waiting for a page to be whole", () => {
  it("is nothing for one that is", () => {
    expect(untilWhole(() => LACKS_NOTHING, { ...pictures().by, until: () => LONGEST_MS })).toBeNull();
  });

  it("ends once nothing is missing any more, though a picture that lands has the page ask for the next", async () => {
    const { by, pass } = pictures();
    let lacks = files("a.webp");
    const told: number[] = [];
    const whole = untilWhole(() => lacks, { ...by, until: () => LONGEST_MS, told: (l) => told.push(l.files.length) })!;
    pass(800);
    lacks = LACKS_NOTHING;
    pass(16);
    lacks = files("b.webp");
    pass(500);
    expect(await over(whole)).toBe(false);
    lacks = LACKS_NOTHING;
    pass(32);
    expect(await over(whole)).toBe(true);
    expect([told[0], told.at(-1)]).toEqual([1, 0]);
  });

  it("ends when its time is up, whatever is missing", async () => {
    const { by, pass } = pictures();
    const whole = untilWhole(() => files("a.webp"), { ...by, until: () => LONGEST_MS })!;
    pass(LONGEST_MS - 50);
    expect(await over(whole)).toBe(false);
    pass(100);
    expect(await over(whole)).toBe(true);
  });

  // Regression (HOLD FAST, 2026-12-24): on a line of 80 KB a second the part of its script that draws a fight took longer than that, and the fight came with nothing on it.
  it("does not end before a page has anything to show, however long that takes", async () => {
    const { by, pass } = pictures(), page = '[data-region="app"] [data-loading-page]', on: Record<string, object | null> = { [page]: { dataset: { loadingPage: "bare" } } };
    vi.stubGlobal("document", { images: [], querySelector: (q: string) => on[q] ?? null });
    const wait = () => untilWhole(lacking({ scene: null, stageApi: null, stageSays: false }, false), { ...by, until: () => LONGEST_MS })!;
    const whole = wait(), pictured = wait();
    pass(LONGEST_MS * 3);
    expect([await over(whole), await over(pictured)]).toEqual([false, false]);
    on[page] = null;
    pass(32);
    expect(await over(whole)).toBe(true);
  });

  // No picture of it could be asked for before: a first fight on the owner's line came with none of its figures (2026-12-24).
  it("gives a page that had nothing to show its time from then on", async () => {
    const { by, pass } = pictures();
    let lacks = files(BARE);
    const whole = untilWhole(() => lacks, { ...by, until: () => LONGEST_MS })!;
    pass(LONGEST_MS * 3);
    lacks = files("foe.webp");
    pass(LONGEST_MS - 50);
    expect(await over(whole)).toBe(false);
    pass(100);
    expect(await over(whole)).toBe(true);
  });

  it("gives what this machine makes itself a little time after the last file, and no more", async () => {
    const { by, pass, now } = pictures();
    let lacks: Lacks = { files: ["a.webp"], made: true };
    const whole = untilWhole(() => lacks, { ...by, until: () => LONGEST_MS })!;
    pass(1000);
    lacks = { files: [], made: true };
    const from = now();
    pass(MADE_MS - 50);
    expect(await over(whole)).toBe(false);
    pass(120);
    expect([await over(whole), now() - from < MADE_MS + 100]).toEqual([true, true]);
  });
});

describe("what a page still lacks", () => {
  const stage = (store: Partial<Staged>): Staged => ({ scene: null, stageApi: null, stageSays: false, ...store });

  it("is what it shows and asked for, not what only comes ahead of it", () => {
    vi.stubGlobal("Image", class {});
    const here = askFor("assets/foe.webp");
    askFor("assets/later.webp", false);
    expect(toCome()).toEqual(["assets/foe.webp"]);
    // Shown as well by now: it counts until the one that shows it is done.
    const shown = askFor("assets/later.webp");
    expect(toCome()).toEqual(["assets/foe.webp", "assets/later.webp"]);
    shown();
    here();
    expect(toCome()).toEqual([]);
  });

  it("is, of its stage, whether that has drawn, on a slow line alone", async () => {
    let ready = (): void => {};
    const scene = {}, api = { ready: () => new Promise<void>((on) => (ready = on)) };
    const made = (store: Partial<Staged>, slow = true) => lacking(stage(store), slow)().made;
    // None, one that has said nothing yet, one that says it will not draw, and one that does.
    expect([made({}), made({ scene }), made({ scene, stageSays: true }), made({ scene, stageApi: api, stageSays: true })]).toEqual([false, true, false, true]);
    expect(made({ scene }, false)).toBe(false);
    const lacks = lacking(stage({ scene, stageApi: api, stageSays: true }), true);
    expect(lacks().made).toBe(true);
    ready();
    await settled();
    expect(lacks()).toEqual(LACKS_NOTHING);
  });

  // Regression (a first fight filmed on a slow line, 2026-12-24): it waited for the pictures of its blows (test/stage/stands.test.ts).
  it("is of a stage that says so only what that stands there with", async () => {
    const api = { ready: () => new Promise<void>(() => {}), stands: () => Promise.resolve() };
    const lacks = lacking(stage({ scene: {}, stageApi: api, stageSays: true }), true);
    expect(lacks().made).toBe(true);
    await settled();
    expect(lacks()).toEqual(LACKS_NOTHING);
  });

  // Regression (a first visit filmed on a slow line, 2026-12-24): the page over the chart waited 5 s for the engine that stands on the chart.
  it("is nothing of a stage that nobody sees", () => {
    vi.stubGlobal("Image", class {});
    askFor("assets/engine.webp", "stage");
    const api = { ready: () => new Promise<void>(() => {}) }, seen = stage({ scene: {}, stageApi: api, stageSays: true });
    expect(lacking(seen, true)()).toEqual({ files: ["assets/engine.webp"], made: true });
    expect(lacking({ ...seen, stageCovered: true }, true)()).toEqual(LACKS_NOTHING);
    // It has the line all the same: what comes ahead waits for it.
    expect(awaited()).toEqual(["assets/engine.webp"]);
  });

  // Regression (a first visit filmed on a slow line, 2026-12-24): a story whose pictures a part of the script draws stood for three
  // seconds as bare lines over an empty window.
  it("is, of the opening story, the part of the script that draws its picture", () => {
    vi.stubGlobal("Image", class {});
    let draws = false;
    vi.stubGlobal("document", { images: [], querySelector: (what: string) => (what.includes('[data-region="intro"] [data-art-status="coming"]') && !draws ? {} : null) });
    const lacks = lacking(stage({}), false);
    expect(lacks().files).toEqual(["the script"]);
    draws = true;
    expect(lacks()).toEqual(LACKS_NOTHING);
  });

  it("is a picture by its file's name; what has no ending the machine makes itself", () => {
    vi.stubGlobal("Image", class {});
    askFor("assets/foe-1a2b.webp");
    askFor("act/push");
    expect([lacking(stage({}), true)(), lacking(stage({}), false)()]).toEqual([{ files: ["assets/foe-1a2b.webp"], made: true }, { files: ["assets/foe-1a2b.webp"], made: false }]);
  });

  it("has no slow line where the page itself came at once", () => {
    // In Node no page came at all.
    expect([LOOKS.slow(), LOOKS.makes()]).toEqual([false, MADE_MS]);
  });
});

describe("what a game names", () => {
  it("is fetched in its order, eight at a time, and is nothing once it is here", async () => {
    const asked: string[] = [], come = new Map<string, () => void>();
    vi.stubGlobal("Image", class {
      private url = "";
      set src(url: string) {
        asked.push((this.url = url));
      }
      decode = (): Promise<void> => new Promise((on) => come.set(this.url, on));
    });
    const urls = Array.from({ length: 10 }, (_, i) => `w-${i + 1}.webp`), first = urls.filter((u) => u !== "w-2.webp").slice(0, 8);
    hasLanded("w-2.webp");
    let [read, all] = [() => {}, false];
    const { here, parts } = fetchNeeded([...urls, new Promise<void>((on) => (read = on)), null], () => 7)!;
    void here.then(() => (all = true));
    /** Which of the things that were not here have come, by their places in the list. */
    const landed = () => parts.flatMap((p, i) => (p.at === 7 ? [i] : []));
    expect([asked, parts.length, landed()]).toEqual([first, urls.length, []]);
    come.get("w-3.webp")!();
    await settled();
    expect([asked, landed()]).toEqual([[...first, "w-10.webp"], [first.indexOf("w-3.webp")]]);
    for (const url of asked) come.get(url)!();
    await settled();
    expect([all, landed().length]).toEqual([false, urls.length - 1]);
    read();
    await settled();
    expect([all, fetchNeeded(urls), fetchNeeded(null), fetchNeeded([])]).toEqual([true, null, null, null]);
  });
});
