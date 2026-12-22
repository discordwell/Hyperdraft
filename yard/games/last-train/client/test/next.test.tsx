// The order the game's pictures are fetched in behind the page (next.ts), on this tree's own finals: the first fight and
// the starting cards before anything else, the act the run stands in before another, and every final in the end.

import { describe, expect, it } from "vitest";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { game } from "../../content/index.ts";
import { FINAL_NAMES, art, figureUrl, finalUrl } from "../art.tsx";
import { INTRO } from "../intro.ts";
import { nextPictures } from "../next.ts";
import type { LtObs } from "../shape.tsx";
import { ART } from "../shape.tsx";
import { backdropOf } from "../scene.tsx";

/** A run on an act with a deck, as the order reads one. */
const runOn = (act: number, deck: readonly string[]) => ({ inner: { run: { act, deck: deck.map((card) => ({ card })) } } }) as unknown as LtObs;
const at = (list: readonly (string | null)[], url: string | null): number => {
  expect(url).not.toBeNull();
  const i = list.indexOf(url);
  expect(i, String(url)).toBeGreaterThanOrEqual(0);
  return i;
};

describe("the pictures that come next", () => {
  it("before a run: the introduction, the first day's fight, the starting cards, then the offers, then the act's other foes", () => {
    const list = nextPictures(null);
    // The Devil's desk is a drawing that stands four of the game's pictures in it: they come with the introduction too.
    const intro = INTRO.screens!.flatMap((s) => filesOf(art, s.picture));
    expect(intro).toContain(finalUrl("char.villain.idle"));
    expect(list.filter((u) => u !== null).slice(0, intro.length)).toEqual(intro);
    const starter = game.content.starterDeck.map((c) => at(list, art.picture(`card/${String(c)}`)));
    const scene = [art.picture(backdropOf(1)), figureUrl(ART.hero, "idle"), figureUrl(ART.engine, "idle"), figureUrl(ART.foe("heeler"), "idle")].map((u) => at(list, u));
    expect(Math.max(...scene)).toBeLessThan(Math.min(...starter));
    const offer = at(list, art.picture("card/coal_shovel"));
    expect(Math.max(...starter)).toBeLessThan(offer);
    expect(offer).toBeLessThan(at(list, figureUrl(ART.foe("hangman"), "idle")));
    expect(at(list, figureUrl(ART.foe("yard_bull"), "idle"))).toBeLessThan(at(list, figureUrl(ART.foe("hangman"), "idle")));
  });

  it("in a run: its own act's place and foes, and the deck it carries, before any other act's; no introduction first", () => {
    const list = nextPictures(runOn(2, ["ram", "brace"]));
    expect(list[0]).toBe(art.picture(backdropOf(2)));
    const ram = at(list, art.picture("card/ram"));
    expect(ram).toBeLessThan(at(list, art.picture("card/headbutt")));
    expect(at(list, figureUrl(ART.foe("rail_gang"), "idle"))).toBeLessThan(ram);
    expect(at(list, figureUrl(ART.foe("company_town"), "idle"))).toBeLessThan(at(list, art.picture(backdropOf(1))));
  });

  // Regression (2026-12-22, the two lines joined): the land and the wheels were in no list, so on a slow line a fight
  // opened on a train with no wheels in front of an empty night.
  it("counts the land of the act and the train's wheels with its place, before the cards", () => {
    const list = nextPictures(runOn(2, ["ram"]));
    const file = (part: string): number => list.findIndex((u) => u?.includes(part) === true);
    for (const part of ["land/2-near", "land/2-floor", "gear/running", "gear/horses"]) {
      expect(file(part), part).toBeGreaterThanOrEqual(0);
      expect(file(part), part).toBeLessThan(at(list, art.picture("card/ram")));
    }
    expect(file("land/3-near")).toBeGreaterThan(at(list, art.picture("card/ram")));
  });

  it("names every final in the end", () => {
    const all = new Set(nextPictures(null));
    expect(FINAL_NAMES.filter((n) => !all.has(finalUrl(n)))).toEqual([]);
  });
});
