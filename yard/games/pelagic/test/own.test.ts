// The hunters' own rules (mechanics/fall/own.ts), each in its own hunt: what it does, and that the turn says it before it is ended.

import { describe, expect, it } from "vitest";
import { strikesOn } from "../mechanics/fall/block.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import type { Order } from "../mechanics/types.ts";
import { Water, saidAs } from "./helpers/water.ts";

const own = (w: Water) => fallView(w.es, w.s).hunter!.own!;
/** What the hunter's strikes come to with her orders standing so. */
const comes = (w: Water, orders: readonly Order[] = []): readonly number[] => strikesOn(w.es, w.s, orders).flatMap((x) => (typeof x.ref === "string" ? [x.amount] : []));

/** Sends the kin away. */
function alone(w: Water): Water {
  const { enc } = w.es;
  (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
  return w;
}

describe("the Hooded Seal", () => {
  // With no kin beside it, so that nothing blocks a strike at it and all that lands is its own.
  const asleep = (): Water => alone(new Water({ hunt: "a2-seal", floor: ["grouper", "rockfish"] }));

  it("sleeps until a strike lands on it, and shows the strikes that would come of the orders as they stand", () => {
    const w = asleep();
    const [striker, guard] = w.s.followers.map((f) => f.id) as [number, number];
    expect([own(w).now, comes(w)]).toEqual(["It is asleep.", []]);
    expect(comes(w, [{ follower: striker, kind: "s" }])).toEqual([11, 3]);
    // One may be set before a strike that only the other's order brings, whichever is said first, and it stands there.
    expect(fallEndTurn.problem(w.es, `${guard}:g>h`)).toBeNull();
    const heard = saidAs(w, () => w.end([["grouper", "s"], ["rockfish", "g>h"]]));
    expect([heard.includes("The hunter wakes."), w.hurt, own(w).now, comes(w)]).toEqual([true, 3, "It is awake.", [6, 3]]);
  });

  it("wakes by itself on turn 5, and never strikes on turn 1", () => {
    const w = asleep();
    while (w.es.enc.turn < 5) alone(w.end());
    expect([w.es.enc.turn, w.hurt, own(w).now, comes(w)]).toEqual([5, 0, "It is awake.", [11, 3]]);
    const first = alone(new Water({ hunt: "a2-seal", first: "set", floor: ["grouper"] }));
    first.end([["grouper", "s"]]);
    expect([first.hurt, first.dealt > 0, comes(first)]).toEqual([0, true, [11, 3]]);
  });
});
