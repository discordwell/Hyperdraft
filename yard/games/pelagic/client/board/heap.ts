// The food's working, shown with MATH on as a strike's is (water.tsx `Heap`): who leaves how much there as the turn stands
// planned, and who takes how much away. A stranger's whole run, 2026-12-23: "food 0 -> 8 from one star and one ghost being
// hit. Where do 8 come from? Star says 2. I cannot do this sum." Read off what the engine tells of its own run.

import { cardOf, idOf } from "../../mechanics/fall/data.ts";
import type { Cause, Told, Who } from "../../mechanics/types.ts";
import { FALL_EV } from "../../mechanics/types.ts";
import { game } from "../../content/index.ts";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { figureOf } from "../../skin/roster.ts";
import { ART } from "../shape.tsx";

/** One picture's part of it: what it leaves, or, below nothing, takes. `art` null: what no picture says. */
export type FoodPart = { readonly art: string | null; readonly n: number };

/** The food's way from `now` to `after`, all of one picture together, what comes before what goes. `artOf`: a creature that stands now. */
export function foodParts(told: readonly Told[], now: number, after: number, artOf: (who: Who) => string | null): readonly FoodPart[] {
  const parts = new Map<string, { art: string | null; n: number }>();
  const add = (art: string | null, n: number): void => {
    const key = `${art}${n < 0}`;
    const was = parts.get(key);
    if (was === undefined) parts.set(key, { art, n });
    else was.n += n;
  };
  const by = (c: Cause): string | null => {
    if (c.by === "rule") return null;
    if (c.by === "keepsake") return ART.relic(idOf(c.key));
    if (c.by === "foe") return c.id === undefined ? null : artOf({ e: c.id });
    return c.by === "card" && cardOf(game, idOf(c.key) as CardId)?.kind !== "follower" ? ART.card(idOf(c.key)) : figureOf("follower", c.key);
  };
  told.forEach((t, i) => {
    if (t.ev === FALL_EV.drop) {
      // What a body leaves is told right after it sank, and the picture of it is the body's, whoever sank it.
      const { ev, n, was } = told[i - 1] ?? {};
      add(ev === FALL_EV.sink && n === t.n && was !== undefined ? figureOf(was.side === "mine" ? "follower" : "foe", was.key) : by(t.cause), t.n);
    } else if (t.ev === FALL_EV.eat || t.ev === FALL_EV.gulp || t.ev === FALL_EV.huntEats) add((t.who === undefined ? null : artOf(t.who)) ?? by(t.cause), -t.n);
    else if (t.ev === FALL_EV.vent || t.ev === FALL_EV.paid) add(by(t.cause), -t.n);
  });
  // A feast that all eat of and that is gone once: the sum is the heap's own, and what is over is said without a picture.
  const rest = after - now - [...parts.values()].reduce((sum, p) => sum + p.n, 0);
  if (rest !== 0) add(null, rest);
  return [...parts.values()].filter((p) => p.n !== 0).sort((a, b) => Math.sign(b.n) - Math.sign(a.n));
}
