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

describe("the Rattails", () => {
  // Regression (a blind player, 2026-12-22): the food they smell was kept as what they had Grown, and the log gave it so.
  it("strike harder for the food in the fall, and have not Grown by it", () => {
    const w = new Water({ hunt: "a3-rattails", food: 5 });
    const first = comes(w);
    const heard = saidAs(w, () => w.end());
    expect(heard).toContain("The hunter smells 5 food, and strikes 5 harder this turn.");
    expect(heard.filter((x) => x.includes("Grown"))).toEqual([]);
    expect(w.hurt).toBe(first.reduce((a, b) => a + b, 0));
    // None of it is eaten, and what they stir up once they have struck lies beside it.
    expect([w.food, fallView(w.es, w.s).hunter!.growth]).toEqual([8, 1]);
  });
});

describe("the Carrier Crab", () => {
  // Regression (a blind player, 2026-12-22): once its Sponge was gone its plate went on stating a rule that was over.
  it("picks up another Sponge once she has had a whole turn with nothing before it, and says when", () => {
    const w = new Water({ hunt: "a3-carrier", first: "set", floor: ["rockfish"] });
    expect([w.kin, own(w).now]).toEqual([["kin-sponge-3 0/9"], null]);
    alone(w);
    expect(own(w).now).toBe("It has none, and picks up another as turn 3 starts.");
    w.end();
    expect([w.es.enc.turn, w.kin, own(w).now]).toEqual([2, [], "It has none, and picks up another as turn 3 starts."]);
    w.end();
    expect([w.es.enc.turn, w.kin, own(w).now]).toEqual([3, ["kin-sponge-3 0/9"], null]);
  });
});

describe("the Hairy Crab's Wavers", () => {
  it("strike and then grow, every turn, and one that a guard sinks grows no more", () => {
    const w = new Water({ hunt: "a3-wavers", first: "set", floor: ["wreckfish"] });
    expect(w.kin).toEqual(["kin-waver-3 2/4", "kin-waver-3 2/4"]);
    w.end();
    expect(w.kin).toEqual(["kin-waver-3 2/4", "kin-waver-3 2/4"]);
    w.end([["wreckfish", "g>kin-waver-3"]]);
    expect(w.kin.filter((k) => k !== "kin-waver-3 2/4")).toEqual(["kin-waver-3 3/5"]);
  });
});

describe("The One That Hasn't Eaten", () => {
  it("eats 3 food in place of its heavy strike, where her orders leave it so much, and is as much stronger from the next turn", () => {
    const w = new Water({ hunt: "a3-unfed", food: 4, floor: ["grouper"] });
    const [light, heavy] = comes(w, [{ follower: w.follower("grouper").id, kind: "e" }]);
    expect(comes(w)).toEqual([light]);
    expect(heavy).toBeGreaterThan(light!);
    const heard = saidAs(w, () => w.end());
    expect(heard).toContain("The hunter finds 3 food, and eats instead of its heavy strike.");
    expect([w.hurt, w.food, own(w).figure, fallView(w.es, w.s).hunter!.growth]).toEqual([light, 1, 3, 4]);
  });
});

describe("Broadbill", () => {
  /** Turn 3: his sword comes for 7. */
  const sword = (floor: readonly string[]): Water => new Water({ hunt: "boss-1", floor }).end();

  it("leaves his sword in the first guard that lives through it, says so before, and frenzies from the next turn without it", () => {
    const w = sword(["krill", "sperm-whale"]);
    const [small, big] = [w.follower("krill"), w.follower("sperm-whale")];
    const power = big.power;
    expect([own(w).later, own(w).turned, own(w).holder, fallView(w.es, w.s).hunter!.stages.at(-1)]).toEqual(["Then he strikes three times a turn, each turn stronger.", null, null, { stage: 3, from: 7 }]);
    // What it goes Through is no guard that lived.
    expect(endAhead(w.es, `${small.id}:g>h`)!.own!.turned).toBeNull();
    expect(endAhead(w.es, `${small.id}:g>h,${big.id}:g>h`)!.own).toMatchObject({ turned: 4, holder: big.id });
    const heard = saidAs(w, () => w.end([["krill", "g>h"], ["sperm-whale", "g>h"]]));
    expect(heard).toContain(`His sword breaks off in Sperm Whale ${big.id}, who keeps it: +7 power, ${power + 7}/${big.toughness}.`.replace(/\/\d+\./, heard.find((x) => x.startsWith("His sword"))!.slice(-3)));
    expect([own(w).later, own(w).now, own(w).holder, w.follower("sperm-whale").power, comes(w)]).toEqual([null, "His sword is broken.", big.id, power + 7, [2, 2, 2]]);
    expect(fallView(w.es, w.s).hunter).toMatchObject({ stage: 3, sooner: false, stages: [{ stage: 1, from: 1 }, { stage: 2, from: 2 }, { stage: 3, from: 4 }] });
    w.end();
    expect([w.es.enc.turn, comes(w)]).toEqual([5, [3, 3, 3]]);
  });
});

describe("Auntie Glim", () => {
  /** Who is in her mouth, and whether for the whole fight. */
  const inside = (w: Water): readonly unknown[] => fallView(w.es, w.s).mouth.map((m) => [m.name, m.stays]);
  /** Sets her health so that so much is still to go until her light is out. */
  function toGo(w: Water, n: number): Water {
    const e = w.es.enc.enemies[0]! as { hp: number };
    e.hp += n - own(w).count!.n;
    return w;
  }

  it("keeps in her mouth whoever takes health off her, and one that a kin blocks stays at home", () => {
    const w = toGo(new Water({ hunt: "boss-2", floor: ["grouper^2", "krill"] }), 20);
    const [striker, idle] = w.s.followers.map((f) => f.id) as [number, number];
    expect(endAhead(w.es, `${striker}:s`)!.enters).toEqual([striker]);
    const heard = saidAs(w, () => w.end([["grouper", "s"]]));
    expect([heard.includes(`Auntie Glim closes her mouth on Bosun ${striker}.`), w.s.followers.map((f) => f.id), w.food]).toEqual([true, [idle], 0]);
    expect(inside(w)).toEqual([["Whisk", true], ["Bosun", false]]);
  });

  it("lets them all out as her light goes out, as big as they were, and frenzies in the dark", () => {
    const w = alone(toGo(new Water({ hunt: "boss-2", floor: ["grouper^2", "krill", "rockfish^3"] }), 5));
    w.end([["grouper", "s"]]);
    alone(w);
    expect([own(w).count, own(w).turned]).toMatchObject([{ n: 1, what: "health to go" }, null]);
    // The one whose strike puts it out comes home.
    const last = w.follower("rockfish").id;
    expect(endAhead(w.es, `${last}:s`)).toMatchObject({ enters: [], own: { turned: 4, now: "Her light is out." } });
    w.end([["rockfish", "s"]]);
    expect(w.floor).toEqual(["krill 1/1", "rockfish 5/5", "grouper 4/5"]);
    expect([w.kin, inside(w), fallView(w.es, w.s).arrivals, comes(w)]).toEqual([[], [["Whisk", true]], [], [7, 9, 3]]);
    w.end();
    expect(comes(w)).toEqual([13, 6, 4]);
  });

  it("has Whisk from the start until she is beaten", () => {
    const w = new Water({ hunt: "boss-2", first: "dealt" });
    expect([inside(w), [...w.deck, ...w.hand].includes("goatfish")]).toEqual([[["Whisk", true]], false]);
    toGo(w, 1);
    w.s.followers = new Water({ floor: ["grouper"] }).s.followers;
    alone(w).end([["grouper", "s"]]);
    expect([own(w).now, inside(w), w.floor.length]).toEqual(["Her light is out.", [["Whisk", true]], 1]);
  });
});

describe("Carmine", () => {
  const carmine = (floor: readonly string[], health = 200): Water => new Water({ hunt: "boss-3", floor, health });

  it("eats the smallest creature, his own or hers, and strikes with its power that turn alone; the turn shows it as it will be", () => {
    const w = alone(carmine(["krill", "grouper^2"]));
    const small = w.follower("krill").id;
    expect([comes(w), endAhead(w.es, "")!.meals]).toEqual([[6, 4], [{ who: { f: small }, n: 1 }]]);
    const food = w.food;
    const heard = saidAs(w, () => w.end());
    expect([heard.includes(`The hunter: Carmine eats Krill ${small}, 1/1: +1 on each of his strikes this turn.`), w.floor, w.food, w.hurt]).toEqual([true, ["grouper 4/5"], food, 10]);
    // Of two the same his own goes first.
    const pack = carmine(["grouper"]);
    expect([pack.kin, pack.floor]).toEqual([["kin-pack-3 2/3", "kin-pack-3 2/3"], ["grouper 2/3"]]);
    expect(endAhead(pack.es, "")!.meals.map((m) => "e" in m.who)).toEqual([true]);
  });

  it("rises as he falls with his pack in him, and eats two a turn and one more for each; nothing more comes to him", () => {
    const w = carmine(["fry", "fry", "fry", "grouper^3", "moray", "rockfish"], 1);
    // Two of the three are blocked, and the third fells him.
    const strike = w.s.followers.slice(0, 3).map((f) => `${f.id}:s`).join(",");
    expect(endAhead(w.es, strike)).toMatchObject({ own: { turned: 3, now: "He has risen: he eats four a turn, and strikes 1 harder each turn." }, meals: [] });
    w.take({ t: "endTurn", payload: strike });
    const view = fallView(w.es, w.s);
    expect([w.es.enc.enemies.map((e) => e.hp), view.arrivals, view.hunter!.second, view.hunter!.stages.length]).toEqual([[118], [], null, 2]);
    // One fry is left of the three: he eats all four that stand there.
    const { length } = w.s.followers;
    expect([length, endAhead(w.es, "")!.meals.length, comes(w).length]).toEqual([4, 4, 3]);
    w.end();
    expect(w.floor).toEqual([]);
  });
});
