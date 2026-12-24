// Guard meets every hit of a foe, wherever it stands (rule light.fell; 2026-12-24, as asked). Regression: on the meadow a hit
// from a foe in the dark passed Guard, against what the word Guard is explained with, so a turn blocked in full still cost
// health. Read in the real pack, lit and unlit, with the Hard Hat and without; what is shown before Work is what is played.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CourseKeepsake } from "../mechanics/course/keepsakes.ts";
import { KEEP, keepsakeId } from "../mechanics/course/keepsakes.ts";
import { COURSE } from "../mechanics/types.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { flat, work } from "./helpers/course-fixture.ts";
import type { Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press } from "./helpers/foe-fight.ts";

/** Two Diggers' Strike on Hard. */
const STRIKE = 11;
const DIGGERS = [{ key: "noonman", move: "Strike" }, { key: "noonman", move: "Strike" }] as const;

/** The Diggers' turn on the meadow against `guard`: each hit as it lands and what of it Guard took, and the health she loses. */
function turn(o: { readonly lit: boolean; readonly hat: boolean; readonly guard: number; readonly row?: Row }) {
  const f = foeFight(DIGGERS, o.row ?? [], {
    hard: true,
    meadow: true,
    lit: o.lit,
    before: (es) => {
      if (o.hat) es.run.relics.push(keepsakeId("hardhat" satisfies CourseKeepsake) as never);
      es.enc.player.block = o.guard;
    },
  });
  const seen = (observe(game, f.s).screen as unknown as { readonly mech: Readonly<Record<string, CourseView>> }).mech[COURSE]!.foes.map((x) => x.lit);
  const hits = flat(work(f.s, f.payload, game).events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [[e.amount, e.absorbed]] : []));
  // From the dark a hit has no number on the page, so what gets past Guard of it is held to the fight only where it is lit.
  return { seen, hits, lost: (o.lit || o.guard >= 2 * STRIKE ? asShown(f) : press(f)).lost };
}

describe("Guard meets a hit from the dark on the meadow", () => {
  for (const lit of [false, true])
    for (const hat of [false, true])
      it(`${lit ? "lit" : "unlit"}, ${hat ? "with" : "without"} the Hard Hat`, () => {
        // The hat takes more off a hit from the dark than off any other.
        const back = STRIKE - (!hat ? 0 : lit ? KEEP.hardhat.every : KEEP.hardhat.less), front = STRIKE - (hat ? KEEP.hardhat.every : 0);
        expect(turn({ lit, hat, guard: 2 * STRIKE })).toEqual({ seen: [true, lit], hits: [[front, front], [back, back]], lost: 0 });
        expect(turn({ lit, hat, guard: front + 4 })).toMatchObject({ hits: [[front, front], [back, 4]], lost: back - 4 });
      });

  it("and a wall takes what Guard leaves of it", () => {
    expect(turn({ lit: false, hat: false, guard: STRIKE + 4, row: [{ stands: { kind: "wall", health: 20 } }] }).lost).toBe(0);
  });
});
