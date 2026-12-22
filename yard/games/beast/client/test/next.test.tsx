// The order the game's pictures are fetched in behind the page (next.ts), on this tree's own finals: what the page
// draws next before what it draws later, the act the run stands in before another, and every final in the end.

import { describe, expect, it } from "vitest";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { FINAL_URLS, art, look } from "../art.tsx";
import { INTRO } from "../intro.ts";
import { nextPictures } from "../next.ts";
import type { BeastObs } from "../shape.tsx";
import { ART } from "../shape.tsx";

const runOn = (act: number, deck: readonly string[]) => ({ run: { act, deck: deck.map((card) => ({ card })) } }) as unknown as BeastObs;
const at = (list: readonly (string | null)[], url: string | null): number => {
  expect(url).not.toBeNull();
  const i = list.indexOf(url);
  expect(i, String(url)).toBeGreaterThanOrEqual(0);
  return i;
};
const idle = (enemy: string) => art.figure(look.figureArt(enemy), "idle");

describe("the pictures that come next", () => {
  it("before a run: the introduction, then the first room, him and the first day's things, then the act's others and its close", () => {
    const list = nextPictures(null, true);
    const intro = INTRO.screens!.flatMap((s) => filesOf(art, s.picture));
    expect(intro).toContain(art.picture(ART.intro(1)));
    expect(list.slice(0, intro.length)).toEqual(intro);
    const opens = [art.picture(ART.hall), art.figure("hero", "idle"), idle("beast_moth"), idle("beast_guard")].map((u) => at(list, u));
    const card = at(list, art.picture("card/last_to_leave"));
    expect(Math.max(...opens)).toBeLessThan(card);
    expect(card).toBeLessThan(at(list, art.picture("scene/a1-close")));
    expect(card).toBeLessThan(at(list, art.picture("bg/cells/laundry")));
  });

  it("where the 3D stage draws the room and its things: the cards and the story before the stage's pictures", () => {
    const list = nextPictures(runOn(1, []), false);
    const close = at(list, art.picture("scene/a1-close"));
    expect(at(list, art.picture("card/last_to_leave"))).toBeLessThan(close);
    expect(close).toBeLessThan(at(list, art.figure("hero", "attack")));
    expect(close).toBeLessThan(at(list, art.picture("bg/cells/laundry")));
  });

  it("in a later act: that act's place first, and no introduction before it", () => {
    const list = nextPictures(runOn(2, ["beast_last_to_leave"]), true);
    expect(list[0]).toBe(art.picture("bg/offices/filing"));
    const deck = at(list, art.picture("card/last_to_leave"));
    expect(deck).toBeLessThan(at(list, art.picture("card/hundred_days")));
    expect(deck).toBeLessThan(at(list, art.picture("bg/cells/laundry")));
  });

  it("names every final in the end", () => {
    for (const painted of [true, false]) {
      const all = new Set(nextPictures(null, painted));
      expect(FINAL_URLS.filter((u) => !all.has(u))).toEqual([]);
    }
  });
});
