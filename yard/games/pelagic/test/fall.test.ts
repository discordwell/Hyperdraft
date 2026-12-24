// The rules under every card: in what order things happen, who makes room, what is counted when, what a card costs and
// what the deck deals. The cards here are made for the test; a hunter alone strikes for 4 on turn 2.

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../packages/core/src/index.ts";
import { FIGHTS, STARTER } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { costNow, manaNow } from "../mechanics/fall/mana.ts";
import { fallOf } from "../mechanics/state.ts";
import { act, endTurn, fallIn, fightOf, flat, packWith, read } from "./helpers/fight.ts";
import type { Given } from "./helpers/water.ts";
import { Water, saidAs } from "./helpers/water.ts";

const mine = { of: "mine", least: 1, most: 1 } as const;
const pack = packWith(
  {
    wee: { body: [1, 1], cost: { generic: 1, pips: {} } },
    big: { body: [5, 5], cost: { generic: 5, pips: {} } },
    shoaler: { body: [4, 4], rule: ["joins: fry(2)"] },
    drown: { rule: ["cast: sink(aim)"], ask: mine },
    pull: { rule: ["cast: lift(aim)"], ask: mine },
    spill: { rule: ["cast: drop(2)"] },
    shoal: { rule: ["cast: fry(6)"] },
    still: {},
    // hearers
    toll: { body: [1, 9], rule: ["sinks yours: drop(1)"] },
    counter: { body: [1, 9], rule: ["joins yours: hit(hunter,1)"] },
    adder: { body: [1, 9], rule: ["trick: grow(me,1)"] },
    doubler: { body: [1, 9], rule: ["trick: double(me)"] },
    // loops
    spring: { body: [1, 9], rule: ["drops: drop(1)"] },
    echo: { body: [1, 9], rule: ["drops: hit(hunter,1); drop(1)"] },
    loud: { body: [1, 9], rule: Array(40).fill("drops: drop(1)") as string[] },
    hydra: { body: [1, 9], rule: ["sinks yours: copyjoin(me,0)"] },
    frantic: { body: [1, 9], rule: Array(20).fill("strikes: strike(me,clear=1)") as string[] },
    goad: { rule: ["cast: strike(aim)"], ask: mine },
    // moves itself
    bouncer: { body: [1, 1], rule: ["joins: lift(me)"] },
    mayfly: { body: [1, 1], rule: ["joins: sink(me)"] },
    phoenix: { body: [1, 1], rule: ["sinks oncefight: rejoin(me)"] },
    boomerang: { rule: ["cast: hit(hunter,1); comeback(1)"] },
    caller: { body: [4, 4], rule: ["joins once: rejoin_all()"] },
    // counts
    tide: { rule: ["cast: drop(yours); fry(1); drop(yours)"] },
    burst: { rule: ["cast: drop(3); hit(hunter,food)"] },
    // foes
    spiny: { body: [1, 9], rule: ["struck: hit(it,2)"] },
    // looks
    scry: { rule: ["cast: look(3)"] },
    seer: { body: [1, 1], rule: ["joins: look(2); drop(1)", "ends: look(3)"] },
    reader: { body: [1, 9], rule: ["draws: hit(hunter,1)"] },
    glow: { cost: { generic: 1, pips: { glow: 1 } } },
    gold: { cost: { generic: 1, pips: { glow: 1, drift: 1 } } },
    two: { cost: { generic: 2, pips: {} } },
  },
  { kelp: "fight: fry(1); hit(hunter,3)" },
);
const at = (given: Given): Water => new Water(given, pack);
const FULL = Array(6).fill("big") as string[];

describe("one thing after another", () => {
  it("those who hear a thing answer in the order they joined, each once", () => {
    expect(at({ floor: ["adder", "doubler", "wee"], hand: ["still"] }).cast("still").floor).toEqual(["adder 2/10", "doubler 2/9", "wee 1/1"]);
    const a = at({ floor: ["toll", "wee", "toll"], hand: ["drown"] }).cast("drown", { name: ["wee"] });
    expect(a.food).toBe(1 + 2);
  });
  it("one that sinks before its turn to answer says nothing; its own sinking it always hears", () => {
    const w = at({ floor: ["toll", "toll"], hand: ["drown"] }).cast("drown", { name: ["toll"] });
    expect(w.food).toBe(3 + 1 + 1);
  });
  it("what a trick does is done whole before anything answers it", () => {
    const w = at({ floor: ["big^1"], hand: ["burst"], keepsakes: ["cork"] }).cast("burst");
    expect([w.dealt, w.food]).toEqual([3, 3]);
  });
  it("a count is taken as its line starts: a follower that joins in the middle of it is not in it", () => {
    expect(at({ floor: ["big", "big"], hand: ["tide"] }).cast("tide").food).toBe(4);
  });
  it("a thing that sets itself off goes on ninety-nine times in a turn and no more", () => {
    const w = at({ floor: ["echo"], hand: ["spill"] }).cast("spill");
    expect([w.dealt, w.food]).toEqual([99, 2 + 99]);
    const both = at({ floor: ["spring", "echo"], hand: ["spill"] }).cast("spill");
    expect([both.dealt, both.food]).toEqual([99, 2 + 99 + 99]);
  });
  it("those that set each other off do it ninety-nine times together, copies too, and the log says that it has ended", () => {
    // Each makes a copy of itself as another joins, and room for it by sinking one, which joins again.
    const three = at({ floor: ["hydra", "hydra", "hydra", ...FULL.slice(3)], hand: ["krill+"], turn: { joined: 1 } });
    const said = saidAs(three, () => three.cast("krill+", { on: "big" }));
    expect([three.floor.length, three.s.ledger.turn.joined < 200]).toEqual([6, true]);
    expect(said.filter((x) => x.includes("the most in one turn"))).toHaveLength(1);
  });
  it("a Beaked Whale and its twin have the others join again once each, and no more", () => {
    const twins = at({ hand: ["beaked-whale"], keepsakes: ["twin-pearl"] });
    const said = saidAs(twins, () => twins.cast("beaked-whale"));
    expect([twins.floor, twins.s.ledger.turn.joined]).toEqual([["beaked-whale 5/5", "beaked-whale 5/5"], 2 + 2]);
    expect(said.filter((x) => x.includes("the most in one turn"))).toEqual([]);
  });
  it("a chain too long, or too deep, is answered no more: what she played stands, and the log says so", () => {
    const wide = at({ floor: ["loud"], hand: ["spill"] });
    expect(saidAs(wide, () => wide.cast("spill")).filter((x) => x.includes("nothing more answers it"))).toHaveLength(1);
    expect([wide.spent, wide.food > 99, wide.floor]).toEqual([["spill"], true, ["loud 1/9"]]);
    const deep = at({ floor: ["frantic"], hand: ["goad"], health: 100_000 }).cast("goad", { name: ["frantic"] });
    expect([deep.spent, deep.floor]).toEqual([["goad"], ["frantic 1/9"]]);
  });
  it("a foe that hits one is who it answers, and a kin sinks of the answer", () => {
    expect(at({ floor: ["spiny"], kin: ["kin-squid-1"] }).end([["spiny", "g>kin-squid-1"]]).kin).toEqual([]);
    expect(at({ floor: ["spiny"] }).end([["spiny", "g>h"]]).dealt).toBe(2);
  });
});

describe("the floor", () => {
  it("six fry on to a full floor are six that join and six that sink", () => {
    const w = at({ floor: [...FULL.slice(1), "counter"], hand: ["shoal"] }).cast("shoal");
    expect([w.dealt, w.food, w.floor.length]).toEqual([6, 6, 6]);
    expect(w.floor.filter((f) => f.startsWith("big")).length).toBe(5);
  });
  it("a card from her hand takes the place of the one she says, and is refused where she says none", () => {
    // Regression (a stranger's whole run, 2026-12-23): "a newcomer pushes one out, and the game chooses WHICH: my Wreckfish that would become a 6/6 this turn."
    const full = { floor: ["big^2", "fry", ...FULL.slice(2)], hand: ["krill"] };
    expect(() => at(full).cast("krill")).toThrow(/refused/);
    const w = at(full).cast("krill", { on: "big" });
    expect([w.floor, w.spent]).toEqual([["fry 1/1", ...(Array(4).fill("big 5/5") as string[]), "krill 1/1"], ["big"]]);
    // With a place free there is nobody to take it from, and a trick takes none.
    expect(() => at({ floor: ["big"], hand: ["krill"] }).cast("krill", { on: "big" })).toThrow(/refused/);
    expect(() => at({ floor: FULL, hand: ["pull"] }).cast("pull", { on: "big", name: ["big"] })).toThrow(/refused/);
  });
  it("what a card does as it joins is done before the one whose place it takes sinks", () => {
    const said = at({ floor: ["grenadier", ...FULL.slice(1)], hand: ["wreckfish"] }).cast("wreckfish", { on: "grenadier" });
    expect([said.floor.includes("grenadier 2/1"), said.floor.at(-1), said.food]).toEqual([false, "wreckfish 4/4", 2 + 1]);
  });
  it("one that comes by itself takes the place of a ghost or a fry that has not grown, else of the smallest, and it may be itself", () => {
    // Regression (a stranger's run, 2026-12-24): "I inked a second ghost and my young Wreckfish was gone."
    const brought = (...floor: readonly string[]) => at({ floor, hand: ["shoal"] }).cast("shoal").floor;
    expect(brought("wee", "ghost", ...FULL.slice(2))).toEqual(["wee 1/1", "ghost 0/3", ...(Array(4).fill("big 5/5") as string[])]);
    expect(brought("fry^3", ...FULL.slice(1))).toEqual(["fry 4/4", ...(Array(5).fill("big 5/5") as string[])]);
    // What a card brings with it, too, whoever's place the card itself was given.
    const more = at({ floor: ["big^2", ...FULL.slice(1)], hand: ["shoaler"] }).cast("shoaler", { on: "big" });
    expect([more.floor.length, more.floor.includes("big 7/7"), more.floor.at(-1)]).toEqual([6, false, "shoaler 4/4"]);
  });
  it("a ghost of the ink takes the place of the one she says, and an ink that says none is refused", () => {
    // Regression (a stranger's run, 2026-12-24): "Two cards into the ink for two ghosts. One came."
    const full = { floor: ["wee", ...FULL.slice(1)], hand: ["nip"] };
    expect(() => at(full).ink("nip:d")).toThrow(/refused/);
    expect(at(full).ink("nip:d@wee").floor).toEqual([...(Array(5).fill("big 5/5") as string[]), "ghost 0/3"]);
    // Of two ghosts with one place free, the second alone takes one.
    const two = { floor: ["wee", ...FULL.slice(2)], hand: ["nip", "wee"], fight: { inks: 1 } };
    expect(() => at(two).ink("nip:d", "wee:d")).toThrow(/refused/);
    expect(() => at(two).ink("nip:d@big", "wee:d@wee")).toThrow(/refused/);
    expect(at(two).ink("nip:d", "wee:d@wee").floor).toEqual([...(Array(4).fill("big 5/5") as string[]), "ghost 0/3", "ghost 0/3"]);
    // Another colour takes no place.
    expect(at({ floor: FULL, hand: ["nip"] }).ink("nip:h").floor.length).toBe(6);
  });
  it("the bots are given each place that differs, once", () => {
    const w = at({ floor: ["wee", "ghost", ...FULL.slice(2)], hand: ["wee"] });
    const ids = (k: string) => w.follower(k).id;
    const does = legalActions(w.game, w.state).flatMap(({ action: a }) => (a.t === "play" ? [a.how ?? ""] : a.t === "mech" && a.payload.startsWith("ink:") ? [a.payload] : []));
    const inPlaces = does.map((x) => Number(/in=f(\d+)/.exec(x)?.[1]));
    // The four that carry a card are each themselves; the first is whom a bot would miss least.
    expect(inPlaces.slice(0, 2)).toEqual([ids("ghost"), ids("wee")]);
    expect(does.filter((x) => x.startsWith("in=")).length).toBe(6);
    expect(does.filter((x) => /^ink:.*d;in=/.test(x)).length).toBe(6);
  });
  it("the bots are given a Cuttlefish alone in each colour, and practised in each mix of them", () => {
    const inks = (hand: readonly string[]): readonly string[] => {
      const w = new Water({ hand, fight: { inks: 1 } });
      return legalActions(w.game, w.state).flatMap(({ action: a }) => (a.t === "mech" && a.payload.startsWith("ink:") ? [a.payload.replace(/c\d+/g, "c")] : []));
    };
    expect(inks(["cuttlefish"])).toEqual(["ink:cg", "ink:cd", "ink:ch"]);
    expect(inks(["cuttlefish+"])).toEqual(["ink:cg", "ink:cgd", "ink:cgh", "ink:cd", "ink:cdh", "ink:ch"]);
    expect(inks(["krill", "cuttlefish"])).toEqual(["ink:cg", "ink:c.cg", "ink:cd", "ink:c.cd", "ink:ch", "ink:c.ch"]);
  });
  it("the one a card was let go on makes room for it though all of them leave and join again before that", () => {
    // Regression (a stranger's whole run, 2026-12-24): "the Moray I dropped on the little Wreckfish is dead and the Wreckfish lives."
    const w = at({ floor: ["big^2", "wee", ...FULL.slice(2)], hand: ["caller"] }).cast("caller", { on: "big" });
    expect([w.spent, w.floor.includes("wee 1/1"), w.floor.includes("big 7/7"), w.floor.length]).toEqual([["big"], true, false, 6]);
  });
  it("a card that leaves or sinks as it joins lies where it went, once", () => {
    const up = at({ hand: ["bouncer"] }).cast("bouncer");
    expect([up.floor, up.hand, up.spent]).toEqual([[], ["bouncer"], []]);
    const down = at({ hand: ["mayfly"] }).cast("mayfly");
    expect([down.floor, down.hand, down.spent, down.food]).toEqual([[], [], ["mayfly"], 1]);
    const back = at({ hand: ["phoenix", "drown", "drown"] }).cast("phoenix").cast("drown", { name: ["phoenix"] });
    expect([back.floor, back.spent]).toEqual([["phoenix 1/1"], ["drown"]]);
    expect(back.cast("drown", { name: ["phoenix"] }).spent).toEqual(["drown", "drown", "phoenix"]);
  });
  it("a trick that comes back to the hand is played again, and pays again", () => {
    const w = at({ hand: ["boomerang"] }).cast("boomerang").cast("boomerang");
    expect([w.dealt, w.hand, w.spent]).toEqual([2, ["boomerang"], []]);
  });
  it("one that goes back to the hand loses its growth, its damage and its place", () => {
    expect(at({ floor: ["big^3"], hand: ["pull"] }).cast("pull", { name: ["big"] }).cast("big").floor).toEqual(["big 5/5"]);
  });
  it("a Young one that has stood since an earlier turn is not new as it grows up, and strikes that turn", () => {
    const at = (w: Water): Water => w.cast("wreckfish", { young: true });
    expect(at(new Water({ hand: ["wreckfish", "gobble"], food: 3 })).end().cast("gobble", { name: ["wreckfish"] }).end([["wreckfish", "s"]]).dealt).toBe(4);
    expect(() => at(new Water({ hand: ["wreckfish", "gobble"], food: 3 })).cast("gobble", { name: ["wreckfish"] }).end([["wreckfish", "s"]])).toThrow("was refused");
  });
  it("a new follower strikes from her next turn, and guards at once", () => {
    const w = at({ hand: ["big"] }).cast("big");
    expect(() => w.end([["big", "s"]])).toThrow();
    expect(w.end([["big", "g>h"]]).hurt).toBe(0);
    expect(w.end([["big", "s"]]).dealt).toBe(5);
  });
});

describe("looks", () => {
  const deck = ["nip", "big", "wee", "scraps"];
  it("she takes one of the cards shown, and the others go under the deck in their order", () => {
    const w = at({ hand: ["scry"], deck }).cast("scry");
    expect(legalActions(pack, w.state).map((l) => l.action.t)).toEqual(["scryPlace", "scryPlace", "scryPlace"]);
    w.pick("big");
    expect([w.hand, w.deck, w.spent]).toEqual([["big"], ["scraps", "nip", "wee"], ["scry"]]);
  });
  it("a look waits until all the rest of the play is done, and the follower stands meanwhile", () => {
    const w = at({ hand: ["seer"], deck }).cast("seer");
    expect([w.food, w.floor, w.es.enc.pending === null]).toEqual([1, ["seer 1/1"], false]);
    expect(w.pick("nip").hand).toEqual(["nip"]);
  });
  it("nothing is asked after END TURN: the dearest card is taken", () => {
    const w = at({ floor: ["seer"], deck: ["nip", "big", "wee", "scraps", "still", "still"] }).end();
    expect([w.es.enc.pending, w.hand]).toEqual([null, ["big", "scraps", "still"]]);
  });
  it("a look that finds only what she played this turn asks nothing, and is told", () => {
    // By hand, 2026-12-24: Whisk's gave nothing with two cards spent, and nothing on the page said why.
    const w = at({ hand: ["still", "scry"], deck: [] }).cast("still");
    expect(saidAs(w, () => w.cast("scry")).join()).toContain("your deck is empty: there is nothing to look at");
    expect([w.es.enc.pending, w.spent]).toEqual([null, ["scry", "still"]]);
    expect(at({ hand: ["scry"], deck: [], spent: ["nip"] }).cast("scry").es.enc.pending).not.toBeNull();
  });
  it("a card taken is no card drawn", () => {
    expect(at({ floor: ["reader"], hand: ["scry"], deck }).cast("scry").pick("big").dealt).toBe(0);
  });
});

describe("mana", () => {
  /** As a turn starts with these laid: only what they give. */
  const refilled = (sources: string[], hand: string[]): Water => {
    const w = at({ sources, hand });
    w.take({ t: "endTurn", payload: "" });
    return w;
  };
  it("a colour is paid by that colour alone, and what is short is said", () => {
    const w = refilled(["source-heat", "source-heat"], ["glow"]);
    expect(manaNow(w.s)).toBe(2);
    expect(() => w.cast("glow")).toThrow();
    expect(refilled(["source-heat", "source-glow"], ["glow"]).cast("glow").s.mana).toEqual({ glow: 0, drift: 0, heat: 0, any: 0 });
  });
  it("a source of two colours pays either, as the cost needs it", () => {
    const w = refilled(["dim-water", "source-glow", "source-heat"], ["gold"]);
    w.cast("gold");
    expect(manaNow(w.s)).toBe(0);
    // Glow is wanted by the card, so the plain Glow must not pay the generic part before the two-coloured one has chosen.
    const odd = refilled(["dim-water", "dim-water", "source-heat"], ["gold"]);
    odd.cast("gold");
    expect(manaNow(odd.s)).toBe(0);
  });
  it("any mana pays the rest of a cost, first what the other cards in her hand can spare", () => {
    expect(refilled(["source-glow", "source-drift", "source-drift"], ["two", "glow"]).cast("two").s.mana).toEqual({ glow: 1, drift: 0, heat: 0, any: 0 });
  });
  it("any mana pays the rest of a cost so that the most of her hand stays within reach", () => {
    // By hand, 2026-12-22: the young Wreckfish took the one Drift, which her hand asks for least, and the Barrel Shrimp was out of reach.
    const w = refilled(["source-heat", "source-heat", "source-drift"], ["wreckfish", "barrel-shrimp", "boil-up", "eelpout"]);
    expect(w.cast("wreckfish", { young: true }).s.mana).toEqual({ glow: 0, drift: 1, heat: 1, any: 0 });
  });
  it("any mana pays the rest of a cost so that a mana of each colour is left, where her hand is as well off", () => {
    // A stranger, 2026-12-23: the Moray took all three Glow for the Bosun's sake, and the Moray that rose next could not be paid.
    const w = refilled(["source-glow", "source-glow", "source-glow", "source-drift", "source-drift"], ["moray", "whiptail-gulper", "goatfish", "giant-oarfish"]);
    expect(w.cast("moray").s.mana).toEqual({ glow: 1, drift: 1, heat: 0, any: 0 });
  });
  it("mana comes anew each turn, and what is left is gone", () => {
    const w = refilled(["source-heat", "source-heat"], ["two"]);
    w.take({ t: "endTurn", payload: "" });
    expect(manaNow(w.s)).toBe(2);
  });
  it("one source a turn", () => {
    const w = refilled([], ["source-glow", "source-heat"]).cast("source-glow");
    expect([w.sources, w.s.mana.glow]).toEqual([1, 1]);
    expect(() => w.cast("source-heat")).toThrow();
    expect(w.end().cast("source-heat").sources).toBe(2);
  });
  it("two sources on turn 1, each with its mana at once, and one more for whatever lets her lay more", () => {
    const first = (keepsakes: readonly string[]): Water => new Water({ first: "set", hand: ["source-glow", "source-heat", "source-drift", "source-drift"], keepsakes });
    const w = first([]).cast("source-glow").cast("source-heat");
    expect([w.sources, w.s.mana.glow, w.s.mana.heat]).toEqual([2, 1, 1]);
    expect(() => w.cast("source-drift")).toThrow();
    // One from the next turn on.
    expect(() => w.end().cast("source-drift").cast("source-drift")).toThrow();
    const three = first(["cairn"]).cast("source-glow").cast("source-heat").cast("source-drift");
    expect(three.sources).toBe(3);
    expect(() => three.cast("source-drift")).toThrow();
  });
  it("a Young one costs 1, and the whole card its price", () => {
    const w = at({ hand: ["wreckfish"] });
    const uid = w.es.enc.piles.hand[0]!.uid;
    expect(costNow(w.es, w.s, uid)).toEqual({ generic: 4, pips: {} });
    expect(w.cast("wreckfish", { young: true }).paid).toBe(1);
  });
  it("a cost of two colours that has lost one of them is paid with any mana", () => {
    // By hand, 2026-12-22: a Glass Shrimp that rose asked for the one Drift she had spent, with Glow to spare.
    const w = at({ floor: ["glass-shrimp", "nautilus"] });
    const uids = ["glass-shrimp", "nautilus"].map((k) => w.follower(k).card!);
    const costs = () => uids.map((uid) => costNow(w.es, w.s, uid));
    expect(costs()).toEqual([{ generic: 0, pips: { glow: 1, drift: 1 } }, { generic: 1, pips: { glow: 1, drift: 1 } }]);
    w.rise("glass-shrimp").rise("nautilus");
    expect(costs()).toEqual([{ generic: 1, pips: {} }, { generic: 0, pips: { glow: 1, drift: 1 } }]);
  });
});

describe("the ink", () => {
  it("each colour does its own; the next ink takes a card more, once a turn", () => {
    const w = at({ hand: ["krill", "big", "wee", "still"], kin: ["kin-thread-1"] }).ink("big:h");
    expect([w.dealt, w.kin]).toEqual([1, []]);
    expect(() => w.ink("wee:g", "still:d")).toThrow();
    w.end();
    expect(() => w.ink("wee:g")).toThrow();
    w.ink("wee:g", "still:d");
    expect([w.mark("hunter", "dazzled"), w.floor]).toEqual([1, ["ghost 0/3"]]);
  });
  it("a ghost eats nothing, whatever feeds it, and leaves nothing", () => {
    const w = at({ floor: ["ghost", "wee"], hand: ["what-falls", "drown"], food: 2 }).cast("what-falls");
    expect(w.floor).toEqual(["ghost 0/3", "wee 3/3"]);
    expect(w.cast("drown", { name: ["ghost"] }).food).toBe(0);
  });
});

describe("her turn starts", () => {
  it("with a source, where the cards that fill the draw are known ones that lie on top of her deck: the last of them waits", () => {
    const w = at({ deck: ["wee", "big", "still", "source-heat", "two", "two"] });
    const { piles } = w.es.enc;
    [piles.window, piles.unseen] = [piles.unseen.slice(0, 3), piles.unseen.slice(3)];
    w.end();
    expect([w.hand, w.deck.slice(0, 2)]).toEqual([["source-heat", "wee"], ["big", "still"]]);
  });
});

describe("a fight opens", () => {
  const deck = STARTER.map(idOf);
  it("on six cards, two or three of them sources, and never a turn after without a source or a card to play while the deck holds one", () => {
    for (let seed = 1; seed <= 60; seed++) {
      let s = fightOf(pack, "a1_long", deck, { seed, hp: 80 });
      const kinds = (): [number, number] => {
        const es = read(pack, s);
        const n = es.enc.piles.hand.filter((h) => es.run.deck[h.uid]!.card.startsWith("source_")).length;
        return [n, es.enc.piles.hand.length - n];
      };
      const [sources, others] = kinds();
      expect([seed, sources === 2 || sources === 3, sources + others]).toEqual([seed, true, 6]);
      for (let turn = 2; turn <= 4 && s.screen.screen === "encounter"; turn++) {
        const lay = legalActions(pack, s).find((l) => l.action.t === "play" && read(pack, s).run.deck[l.action.card]!.card.startsWith("source_"));
        if (lay !== undefined) s = act(pack, s, lay.key).state;
        s = endTurn(pack, s).state;
        const [a, b] = kinds();
        const left = read(pack, s).enc.piles.unseen.map((u) => read(pack, s).run.deck[u]!.card.startsWith("source_"));
        expect([seed, turn, a > 0 || !left.includes(true), b > 0 || !left.includes(false)]).toEqual([seed, turn, true, true]);
      }
    }
  });
  it("and Hard's Silt is no card to play: one that can be played comes up in its stead", () => {
    // Regression (played on the Mac, 2026-12-24): a turn began on two sources and a Silt with Nip still in the deck.
    const given = { hunt: "a1-first-fangs", hard: true, hand: [], sources: ["source-glow", "source-glow"] } as const;
    const sources = ["source-glow", "source-glow", "source-glow"];
    expect(new Water({ ...given, deck: [...sources, "silt", "nip", "scraps"] }).end().hand).toContain("nip");
    expect(new Water({ ...given, deck: ["silt", ...sources, "nip", "scraps"] }).end().hand).toContain("nip");
  });
  it("with a stone for Act 2 and two for Act 3: she picks their colours before anything else, and they pay each turn", () => {
    let s = fightOf(pack, "a2_red", [...deck, "still"], { act: 2 });
    expect(legalActions(pack, s).every((l) => l.action.t === "mech")).toBe(true);
    s = act(pack, s, legalActions(pack, s)[0]!.key).state;
    expect(manaNow(fallIn(pack, s))).toBe(1);
    s = endTurn(pack, s).state;
    expect(manaNow(fallIn(pack, s))).toBe(1);
    expect(fallIn(pack, fightOf(pack, "a3_unfed", deck, { act: 3 })).stones.n).toBe(2);
  });
  it("with the kit beside her at the whale, able to act, and what waits for room comes when there is some", () => {
    const boss = FIGHTS.find((f) => f.act === 3 && f.tier === "boss")!.key;
    const s = fightOf(pack, idOf(boss), deck, { act: 3, kit: ["kit-first", "kit-freed", "kit-sparks", "kit-unfed", "kit-pigs"] });
    const f = fallIn(pack, s);
    expect([f.followers.length, f.kitWaiting.length, f.followers.every((x) => !x.isNew)]).toEqual([6, 1, true]);
    expect(f.ledger.turn.joined).toBe(0);
  });
  // Regression (who played a run by hand, 2026-12-23): the Cork's mana came as the fight opened, and was gone before her first turn.
  it("with the mana her keepsakes give as it opens there to spend, whether her stones wait for a colour or not", () => {
    for (const stones of [[], ["still", "still"]]) {
      const opened = (keepsakes: string[]): number => {
        let s = fightOf(pack, idOf(FIGHTS.find((f) => f.act === 3 && f.tier === "boss")!.key), [...deck, ...stones], { act: 3, kit: ["kit-first", "kit-freed", "kit-sparks", "kit-unfed"], keepsakes });
        while (legalActions(pack, s).every((l) => l.action.t === "mech")) s = act(pack, s, legalActions(pack, s)[0]!.key).state;
        return manaNow(fallIn(pack, s));
      };
      expect(opened(["cork"]) - opened([])).toBe(2);
    }
  });
  it("with what her keepsakes do as it opens, once", () => {
    const s = fightOf(pack, "a1_first_fangs", deck, { keepsakes: ["kelp"] });
    const es = read(pack, s);
    expect([fallOf(es)!.followers.map((f) => f.key), es.enc.enemies[0]!.maxHp - es.enc.enemies[0]!.hp]).toEqual([["fry"], 3]);
  });
});

describe("what is told", () => {
  it("each thing once, with whose doing it was", () => {
    const w = at({ floor: ["toll", "wee"], hand: ["drown"] });
    const ways = legalActions(w.game, w.state).filter((l) => l.action.t === "play" && l.action.how === `f${w.follower("wee").id}`);
    const r = act(w.game, w.state, ways[0]!.key);
    const told = flat(r.events as never).flatMap((e) => (e.e === "mech" ? [`${e.ev} ${(e.about as { own?: { cause?: { key: string } } } | undefined)?.own?.cause?.key ?? ""}`] : []));
    expect(told).toEqual(["sink drown", "drop wee", "sounds toll", "drop toll"]);
  });
});
