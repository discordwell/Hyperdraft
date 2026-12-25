// Cards that got a rule of their own on 2026-12-24, played in a fight as the page plays them: Stage Dive, Trending,
// Monster in the Vents, Reaction Shot, Crowd Barrier, Trick or Treat, Fire Drill and Force It Shut. Who
// stands there is taken by the Fright he breaks at and his push, with no rule of his own.

import { describe, expect, it } from "vitest";
import { enemyDef } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, keyBy, lineOf, plain, playIn, foeFight as ruled, thingId } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const SMALL = keyBy((nerve, push) => nerve < 12 && push > 2);
const foeFight = (row: readonly ThingPut[], hand: readonly Entry[] = [], opts: FoeFightOpts = {}): FoeFight => ((f) => ({ ...f, s: plain(f.s) }))(ruled(row, hand, opts));
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });

describe("Force It Shut", () => {
  const push = (key: string): number => lineOf(foeFight([caged(key)]), 0).push;
  const force = (row: readonly ThingPut[], bars: number, tier: 0 | 1 = 0): FoeFight => foeFight(row, [["final_round", tier]], { bars });
  // Played by mouse, 2026-12-24: the rest got out and hit, so holding the door was the better end every time.
  it("takes the move of whoever gets out, as the page says before the turn ends, and two with the better face", () => {
    const row = [caged(SMALL), caged(SMALL)];
    expect(asShown(force(row, push(SMALL))).lost).toBeGreaterThan(0);
    for (const tier of TIERS) {
      const turns: number[] = [];
      for (let f = playIn(force(row, push(SMALL), tier), 0) as FoeFight; turns.length < 3; ) {
        const end = asShown(f);
        turns.push(end.lost);
        f = end.after;
      }
      expect(turns.map((lost) => lost > 0)).toEqual([false, tier === 0, true]);
    }
  });
});
