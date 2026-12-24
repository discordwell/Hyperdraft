// The list of the paintings whose very small copies come first (small.ts; packages/shell/node/small.ts makes the two sheets of
// it): what the first minutes of a run show. Regression (a stranger's first look, 2026-12-23): in the cab after the opening
// two men made of rectangles stood beside the painted cow, and the Powder Car's card was a blue box, and he thought
// something had failed to load. Both stood in for paintings on their way.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { BUCKS_CARDS } from "../../mechanics/train/runstate.ts";
import { stopOpens } from "../arrive.ts";
import { FINAL_NAMES, art, figureUrl, finalUrl } from "../art.tsx";
import { nextPictures } from "../next.ts";
import { ART } from "../shape.tsx";
import list from "../small.ts";

/** The addresses of the paintings on the first sheet. */
const early = new Set([...FINAL_NAMES.filter((n) => list.first.test(n)).map(finalUrl), ...["page/shed", "page/moon", "page/menu_car", "page/menu_car_hard", "page/menu_car_small", "land/1-sky", "land/1-floor"].filter((n) => list.first.test(n) && list.also.includes(`${n}.webp`)).map((n) => art.picture(n))]);

describe("the small copies that come with the page", () => {
  it("are of all that the first minutes show: the title's night, Buck's cab with everyone in it, his cards, the deck and its cars, the first act's foes and stops", () => {
    const cards = [...new Set([...BUCKS_CARDS.flat(), ...game.content.starterDeck].map(String))];
    const foes = Object.values(game.content.cases).filter((c) => c.act === 1).flatMap((c) => c.enemies.map((e) => ART.foe(String(e.enemy))));
    const stops = (["unknown", "pickup", "shop", "find", "water"] as const).flatMap((kind) => stopOpens(1, { kind, row: 99, name: "" }));
    const shown: readonly (readonly [string, string | null])[] = [
      ["panel.home_cab", art.picture("panel/home_cab")],
      ...["stoker", "ox", "trader", ART.hero, ART.engine, ART.empty, ART.caboose].map((k) => [k, figureUrl(k, "idle")] as const),
      ...cards.flatMap((k) => [[`card ${k}`, art.picture(`card/${k}`)], [`car ${k}`, figureUrl(ART.car(k), "idle")]] as const),
      ...foes.map((k) => [k, figureUrl(k, "idle")] as const),
      ...["page/moon", "page/menu_car", "page/menu_car_hard", "page/menu_car_small", "land/1-sky", "land/1-floor", "char/devil/idle"].map((k) => [k, art.picture(k)] as const),
      ...stops.map((u) => [String(u), u] as const),
    ];
    expect(shown.filter(([, url]) => url !== null && !early.has(url)).map(([name]) => name)).toEqual([]);
  });

  it("are fewer than half of all", () => {
    expect(early.size).toBeLessThan(FINAL_NAMES.filter((n) => !/^char\.(?!.*\.idle$)/.test(n)).length / 2);
  });

  it("are asked for before any painting: none of the order behind the page is a small copy", () => {
    expect(nextPictures(null).filter((u) => u?.includes("small"))).toEqual([]);
  });
});
