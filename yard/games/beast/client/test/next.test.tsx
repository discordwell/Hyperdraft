// The order the game's pictures are fetched in behind the page (next.ts), on this tree's own finals: what the page
// draws next before what it draws later, the act the run stands in before another, and every final in the end.

import { describe, expect, it } from "vitest";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { FINAL_URLS, PAINTED, art } from "../art.tsx";
import { INTRO } from "../intro.ts";
import { nextPictures } from "../next.ts";
import type { BeastObs } from "../shape.tsx";
import { ART } from "../shape.tsx";

const runOn = (act: number) => ({ run: { act, deck: [] } }) as unknown as BeastObs;
const at = (list: readonly (string | null)[], url: string | null): number => {
  expect(url).not.toBeNull();
  const i = list.indexOf(url);
  expect(i, String(url)).toBeGreaterThanOrEqual(0);
  return i;
};

describe("the pictures that come next", () => {
  it("before a run: the introduction, then the first room, then the act's close and its other rooms", () => {
    const list = nextPictures(null, true);
    const intro = INTRO.screens!.flatMap((s) => filesOf(art, s.picture));
    // The painting each page stands on; the Beast drawn again on one is a picture of its own.
    expect(intro.flatMap((u) => /panel\.intro_\d/.exec(u) ?? [])).toEqual(["panel.intro_1", "panel.intro_2", "panel.intro_3"]);
    expect(INTRO.screens!.map((s) => s.picture)).toEqual(([1, 2, 3] as const).map((n) => ART.intro(n)));
    expect(list.slice(0, intro.length)).toEqual(intro);
    const close = at(list, filesOf(art, ART.close(1))[0]!);
    expect(at(list, art.picture(ART.hall))).toBeLessThan(close);
    expect(close).toBeLessThan(at(list, art.picture("bg/cells/laundry")));
  });

  it("where the 3D stage draws the room: the story before the stage's pictures", () => {
    const list = nextPictures(runOn(1), false);
    const close = at(list, filesOf(art, ART.close(1))[0]!);
    expect(close).toBeLessThan(at(list, art.picture(ART.hall)));
    expect(close).toBeLessThan(at(list, art.picture("bg/cells/laundry")));
  });

  it("in a later act: that act's place first, and no introduction before it", () => {
    const list = nextPictures(runOn(2), true);
    expect(list[0]).toBe(art.picture("bg/offices/filing"));
    expect(at(list, art.picture("bg/cells/laundry"))).toBeGreaterThan(0);
  });

  // As asked for (2026-12-24): the painted figures, 2 MB of them, were fetched by everybody and drawn on no stage any more.
  it("names no painted figure but one a page of the story still draws", () => {
    for (const painted of [true, false]) expect(nextPictures(null, painted).filter((u) => u?.includes("/char.") && !Object.values(PAINTED).includes(u))).toEqual([]);
  });

  it("names every final a page draws in the end", () => {
    for (const painted of [true, false]) {
      const all = new Set(nextPictures(null, painted));
      expect(FINAL_URLS.filter((u) => !all.has(u))).toEqual([]);
    }
  });
});
