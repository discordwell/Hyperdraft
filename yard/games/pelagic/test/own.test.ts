// The hunters' own rules (mechanics/fall/own.ts), each in its own hunt: what it does, and that the turn says it before it is ended.

import { describe, expect, it } from "vitest";
import { strikesOn } from "../mechanics/fall/block.ts";
import { endAhead, fallView } from "../mechanics/fall/observe.ts";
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
    expect(comes(w, [{ follower: striker, kind: "s" }])).toEqual([12, 5]);
    // One may be set before a strike that only the other's order brings, whichever is said first, and it stands there.
    expect(fallEndTurn.problem(w.es, `${guard}:g>h`)).toBeNull();
    const heard = saidAs(w, () => w.end([["grouper", "s"], ["rockfish", "g>h"]]));
    expect([heard.includes("The hunter wakes."), w.hurt, own(w).now, comes(w)]).toEqual([true, 5, "It is awake.", [7, 5, 3]]);
  });

  it("wakes by itself on turn 5, and never strikes on turn 1", () => {
    const w = asleep();
    while (w.es.enc.turn < 5) alone(w.end());
    expect([w.es.enc.turn, w.hurt, own(w).now, comes(w)]).toEqual([5, 0, "It is awake.", [12, 5]]);
    const first = alone(new Water({ hunt: "a2-seal", first: "set", floor: ["grouper"] }));
    first.end([["grouper", "s"]]);
    expect([first.hurt, first.dealt > 0, comes(first)]).toEqual([0, true, [12, 5]]);
  });
});

describe("the Oarfish", () => {
  it("loses no more than 4 to one hit, however hard: a strike or its Sting", () => {
    const w = alone(new Water({ hunt: "a2-oarfish", floor: ["sperm-whale", "krill"], stung: 7 }));
    const said = comes(w);
    w.end([["sperm-whale", "s"], ["krill", "s"]]);
    expect([said, w.dealt]).toEqual([[6, 4], 4 + 2 + 4]);
  });
});

describe("the Swallower", () => {
  /** Turn 3: it is about to swallow. */
  const hungry = (floor: readonly string[]): Water => new Water({ hunt: "a2-swallower", floor }).end();

  it("swallows her biggest before it strikes, guard or not, leaves no food of it, and says whom first", () => {
    const w = hungry(["grouper", "rockfish^2", "krill"]);
    const big = w.follower("rockfish").id;
    const end = endAhead(w.es, `${big}:g>h`)!;
    expect([end.swallows, end.own!.count]).toEqual([[big], { n: 4, of: 15, what: "toughness" }]);
    const food = w.food;
    const heard = saidAs(w, () => w.end([["rockfish", "g>h"]]));
    expect([heard.filter((x) => x.includes("swallows")).length, w.floor.map((f) => f.split(" ")[0]), w.food, w.spent, own(w).inside]).toEqual([1, ["grouper", "krill"], food, [], ["rockfish"]]);
  });

  it("floats away once it holds enough, and that is a hunt won", () => {
    const w = hungry(["sperm-whale^9"]);
    const { id } = w.follower("sperm-whale");
    expect(endAhead(w.es, "")).toMatchObject({ swallows: [id], ends: "victory", own: null, reaches: 0 });
    w.end();
    expect(w.state.screen.screen).not.toBe("encounter");
  });
});

describe("the Pram Bug", () => {
  it("makes a kin of what it sinks, and of nothing else that sinks, while the hunt has room", () => {
    const w = new Water({ hunt: "a2-phronima", floor: ["krill", "rockfish^2", "grouper"] });
    const small = w.follower("krill").id;
    expect(endAhead(w.es, `${small}:g>h`)!.crosses).toEqual([small]);
    w.end([["krill", "g>h"]]);
    expect([w.kin, w.floor.length]).toEqual([["kin-barrel-2 3/3"], 2]);
    // It blocks in her turn: what sinks of that is no Barrel, and a guard that lives is none.
    w.end([["grouper", "s"], ["rockfish", "g>h2"]]);
    expect([w.kin, w.floor.length]).toEqual([["kin-barrel-2 3/3"], 1]);
  });
});
