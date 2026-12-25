// A promise of the game, and a real bug (a reader, 2026-12-25): what a loose thing's sign says it pushes with is what it pushes with once it
// has run in, whatever he holds or has played. 49 stood on the Doorman, who pushed 24, for Velvet Rope halves whoever runs in first.

import { describe, expect, it } from "vitest";
import { legalAction } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS } from "../mechanics/cage/cards.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "./helpers/foe-fight.ts";
import { foeFight, lineOf, plain, playIn, viewOf } from "./helpers/foe-fight.ts";
import { edit } from "./helpers/cage-fixture.ts";

const fight = (row: readonly ThingPut[], hand: readonly KindKey[], opts: FoeFightOpts): FoeFight => ((f) => ({ ...f, s: plain(f.s) }))(foeFight(row, hand, opts));

/** The fight once the thing at a place has run in with the next card played, one that frightens nobody. */
const inWith = (f: FoeFight, place: number, card: number): FoeFight => playIn({ ...f, s: edit(f.s, (es) => void (es.enc.enemies.find((e) => (e.uid as number) === f.things[place])!.hp = 0), game) }, card);

/** Where a thing's sign and its push in the cage part, as it runs in with a card of his hand; none where they are one, or it stays out, or what he holds has that card frighten it past what it breaks at. */
function parts(f: FoeFight, place: number, card: number): readonly string[] {
  if (!viewOf(f).things.some((x) => x.uid === f.things[place] && !x.inCage)) return [];
  const { push } = lineOf(f, place), after = lineOf(inWith(f, place, card), place);
  return !after.inCage || after.panic > 0 || after.push === push ? [] : [`${push} on its sign, ${after.push} in the cage`];
}

describe("a loose thing's sign says what it pushes with once it is in", () => {
  it("with each trophy, for the turn's first to run in and for one after it", () => {
    const wrong = (trophies: readonly TrophyKey[]): readonly string[] => {
      const f = fight(["pole", "pole"], ["put_up_bars", "put_up_bars"], { trophies });
      return [...parts(f, 0, 0), ...parts(inWith(f, 0, 0), 1, 1)].map((x) => `${trophies.join(" and ")}: ${x}`);
    };
    expect([...TROPHY_KEYS.map((k) => [k]), ["velvet_rope", "name_tags"] as const].flatMap(wrong)).toEqual([]);
  });

  it("with each card played, on it or not", () => {
    const wrong = (k: KindKey): readonly string[] => {
      const f = fight([{ key: "pole", in: true }, "pole", "pole"], [k, "put_up_bars"], { trophies: ["velvet_rope"], bars: 40 });
      const on = KINDS[k].aimed ? 1 : null;
      if (legalAction(game, f.s, on === null ? `play:${f.hand[0]}` : `play:${f.hand[0]}:e${f.things[on]}`) === null) return [];
      const next = playIn(f, 0, on);
      return legalAction(game, next.s, `play:${f.hand[1]}`) === null ? [] : [1, 2].flatMap((place) => parts(next, place, 1)).map((x) => `${k}: ${x}`);
    };
    expect(KIND_KEYS.flatMap(wrong)).toEqual([]);
  });
});
