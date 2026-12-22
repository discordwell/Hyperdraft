// The hunters' own rules (mechanics/fall/own.ts), each in its own hunt: what it does, and that the turn says it before it is ended.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { foeMark } from "../mechanics/fall/floor.ts";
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

describe("what a hunter is said to do", () => {
  /** The number of each strike in the sentence of the hunter's intent. */
  const said = (w: Water): readonly number[] | null => {
    const { screen } = observe(w.game, w.state);
    if (screen.view !== "encounter") throw new Error("no fight to read");
    const hunter = screen.enemies.find((e) => e.uid === w.foe("hunter"))!;
    return hunter.intentHidden === true || hunter.intent === null ? null : [...hunter.intent.text.matchAll(/(\d+)(?: damage)? \((?:light|heavy)/g)].map((m) => Number(m[1]));
  };
  const shown = (w: Water): readonly number[] => fallView(w.es, w.s).strikes.flatMap((x) => (x.foe === (w.foe("hunter") as number) && x.n !== null ? [x.n] : []));

  // Three plates said one thing in the hunter's words and another in the lines of its strikes: its Dazzled strike whole, the
  // strikes a Sting was about to take from it gone already, and those of a turn it swims away after as they were printed.
  it.each(FIGHTS.map((f) => f.key))("%s: its words and the lines of its strikes give the same numbers, Dazzled and Stung too", (key) => {
    const w = new Water({ hunt: key, floor: ["grouper", "krill"], food: 4 });
    for (let turn = 2; turn <= 8 && w.state.screen.screen === "encounter"; turn++) {
      const mark = foeMark(w.s, w.foe("hunter"));
      mark.stung = 5;
      if (turn % 2 === 0) mark.dazzled = 1;
      const words = said(w);
      if (words !== null) expect([turn, words]).toEqual([turn, shown(w)]);
      w.end([]);
    }
  });

  it("on the turn it leaves full, the Tiger Shark's strikes are as strong as what it has eaten made them", () => {
    const w = new Water({ hunt: "a1-tiger", food: 20 });
    while (endAhead(w.es, "")!.ends !== "victory") w.end();
    expect([said(w), said(w)!.every((n) => n > 5)]).toEqual([shown(w), true]);
  });
});

describe("the Barracudinas", () => {
  it("strikes as often as its health now says, tells what its Sting will leave, and when its strikes get stronger", () => {
    const w = new Water({ hunt: "a1-barracudinas", health: 23, stung: 1, hand: ["nip"] });
    w.cast("nip", { at: "hunter" });
    expect([comes(w).length, own(w).count!.n, endAhead(w.es, "")!.own!.count!.n]).toEqual([6, 6, 5]);
    const told: (string | null)[] = [];
    const first: number[] = [];
    for (; w.es.enc.turn <= 7; w.end()) {
      told.push(own(w).now);
      first.push(comes(w)[0]!);
    }
    first.forEach((n, i) => expect([i, told[i]]).toEqual([i, (first[i + 1] ?? n) > n ? `Next turn each strike is ${first[i + 1]}.` : null]));
  });
});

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
    expect([heard.filter((x) => x.includes("swallows")).length, w.floor.map((f) => f.split(" ")[0]), w.food, w.spent, own(w).inside]).toEqual([1, ["grouper", "krill"], food, [], 1]);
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
