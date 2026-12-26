// A page comes whole (src/app/whole.ts; the Mac, 2026-12-24: "Nothing is shown half"): what a page that is drawn still lacks,
// how long that is waited for, and in which order what a game names is fetched. How a turn waits for it: turn.test.ts. Why
// each of these is kept: KEEP.md.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { Lacks, Staged } from "../src/app/whole.ts";
import { BARE, LACKS_NOTHING, LONGEST_MS, MADE_MS, fetchNeeded, lacking, untilWhole } from "../src/app/whole.ts";
import { askFor, forgetComing, hasLanded } from "../src/art/coming.ts";

afterEach(() => (forgetComing(), vi.unstubAllGlobals()));

const files = (...names: string[]): Lacks => ({ files: names, made: false });
const settled = (): Promise<void> => new Promise((r) => setTimeout(r));

describe("a page that comes", () => {
  /** One that lacks this, and whether it is still waited for so many ms later, of which each picture takes 16. */
  function comes(...lacks: Lacks[]) {
    let [at, next, over] = [0, () => {}, false];
    const page = { lacks: lacks[0]!, after: async (ms: number) => {
      for (const end = at + ms; at < end; ) ((at += 16), next());
      await settled();
      return !over;
    } };
    void untilWhole(() => page.lacks, { now: () => at, next: (f) => void (next = f), makes: () => MADE_MS, until: () => LONGEST_MS })!.then(() => (over = true));
    return page;
  }

  it("is waited for until nothing of it is missing, a picture that the last one had it ask for too", async () => {
    const page = comes(files("a.webp"));
    await page.after(800);
    page.lacks = LACKS_NOTHING;
    await page.after(16);
    page.lacks = files("b.webp");
    expect(await page.after(500)).toBe(true);
    page.lacks = LACKS_NOTHING;
    expect(await page.after(32)).toBe(false);
  });

  // Regressions (HOLD FAST and a first fight on the owner's line, 2026-12-24): the part of the script that draws a fight took longer
  // than five seconds, and the fight came with nothing on it, or with none of its figures.
  it("is waited for five seconds, and where it has nothing to show for as long as that takes and five more", async () => {
    const page = comes(files("a.webp")), bare = comes(files(BARE));
    expect([await page.after(LONGEST_MS - 50), await page.after(100)]).toEqual([true, false]);
    expect(await bare.after(LONGEST_MS * 3)).toBe(true);
    bare.lacks = files("foe.webp");
    expect([await bare.after(LONGEST_MS - 50), await bare.after(100)]).toEqual([true, false]);
  });

  it("has a little time after its last file for what this machine makes itself", async () => {
    const page = comes({ files: ["a.webp"], made: true });
    await page.after(1000);
    page.lacks = { files: [], made: true };
    expect([await page.after(MADE_MS - 50), await page.after(120)]).toEqual([true, false]);
  });
});

describe("what a page still lacks", () => {
  const page = (store: Partial<Staged> = {}, slow = true): Lacks => lacking({ scene: null, stageApi: null, stageSays: false, ...store }, slow)();

  it("is what it shows and asked for, not what only comes ahead of it", () => {
    vi.stubGlobal("Image", class {});
    const here = askFor("foe.webp");
    askFor("later.webp", false);
    expect(page().files).toEqual(["foe.webp"]);
    // Shown as well by now.
    askFor("later.webp");
    here();
    expect(page().files).toEqual(["later.webp"]);
  });

  // Regression (a first fight filmed on a slow line, 2026-12-24): it waited for the pictures of its blows (test/stage/stands.test.ts).
  it("is, on a slow line, its stage until that stands there, and no more of it", async () => {
    const never = new Promise<void>(() => {}), stage = (api: object) => ({ scene: {}, stageApi: api, stageSays: true }) as Partial<Staged>;
    const [draws, blows] = [stage({ ready: () => never }), stage({ ready: () => never, stands: () => Promise.resolve() })].map((s) => lacking(s as Staged, true));
    expect([draws!().made, blows!().made, page(stage({ ready: () => never }), false).made]).toEqual([true, true, false]);
    await settled();
    expect([draws!().made, blows!().made]).toEqual([true, false]);
  });

  // Regression (a first visit filmed on a slow line, 2026-12-24): the page over the chart waited 5 s for the engine that stands on the chart.
  it("is nothing of a stage that nobody sees", () => {
    vi.stubGlobal("Image", class {});
    askFor("engine.webp", "stage");
    const seen = { scene: {}, stageApi: { ready: () => new Promise<void>(() => {}) }, stageSays: true };
    expect([page(seen), page({ ...seen, stageCovered: true })]).toEqual([{ files: ["engine.webp"], made: true }, LACKS_NOTHING]);
  });

  // Regressions (2026-12-24, 25): a fight with nothing on it yet, and a story whose pictures a part of the script draws, which stood for
  // three seconds as bare lines over an empty window.
  it.each([["a page that has nothing to stand there with", "[data-loading-page]", { dataset: { loadingPage: "bare" } }, BARE], ["the opening story's picture", '[data-region="intro"] [data-art-status="coming"]', {}, "the script"]])("is the part of the script that draws %s", (_, on, it, lacks) => {
    let drawn = false;
    vi.stubGlobal("document", { images: [], querySelector: (what: string) => (what.includes(on) && !drawn ? it : null) });
    expect(page().files).toEqual([lacks]);
    drawn = true;
    expect(page()).toEqual(LACKS_NOTHING);
  });
});

it("what a game says a page needs is fetched in its order, a few at a time, and is here once the last of it is", async () => {
  const asked: string[] = [], come = new Map<string, () => void>();
  vi.stubGlobal("Image", class {
    src = "";
    decode = (): Promise<void> => (asked.push(this.src), new Promise((on) => come.set(this.src, on)));
  });
  const urls = Array.from({ length: 20 }, (_, i) => `w-${i + 1}.webp`), lands = (url: string) => (come.get(url)!(), settled());
  hasLanded("w-2.webp");
  let [read, all] = [() => {}, false];
  void fetchNeeded([...urls, new Promise<void>((on) => (read = on)), null])!.here.then(() => (all = true));
  const left = urls.filter((u) => u !== "w-2.webp"), some = asked.length;
  expect([some < left.length, asked]).toEqual([true, left.slice(0, some)]);
  await lands("w-3.webp");
  expect(asked).toEqual(left.slice(0, some + 1));
  for (const url of left.filter((u) => u !== "w-3.webp")) await lands(url);
  expect(all).toBe(false);
  read();
  await settled();
  expect([all, fetchNeeded(urls), fetchNeeded(null)]).toEqual([true, null, null]);
});
