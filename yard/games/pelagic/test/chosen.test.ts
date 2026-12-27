// "It's like the game is choosing for me" (the owner, 2026-12-21): what a fight could settle for itself it asks her, takes as
// she said it, or tells her before; and nothing she held is lost without a word. Each test is a bug that somebody met.

import { describe, expect, it } from "vitest";
import { actionNames, aheadText, renderObservation } from "../../../packages/protocol/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER } from "../content/keys.ts";
import { idOf, wholeCost } from "../mechanics/fall/data.ts";
import { costNow, manaNow } from "../mechanics/fall/mana.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import { act, fallIn, fightOf, packWith } from "./helpers/fight.ts";
import type { Given } from "./helpers/water.ts";
import { Water, saidAs } from "./helpers/water.ts";

const one = { of: "mine", least: 1, most: 1 } as const;
const pack = packWith({
  wee: { body: [1, 1] },
  big: { body: [5, 5] },
  wall: { body: [0, 9] },
  gulper: { body: [1, 9], keywords: [{ kw: "gulp", n: 2 }] },
  other: { body: [1, 9], keywords: [{ kw: "gulp", n: 2 }] },
  shoal: { rule: ["cast: fry(1)"] },
  caller: { body: [2, 9], rule: ["joins: rejoin_all()"] },
  fisher: { body: [1, 9], rule: ["ends: draw(2)"] },
  diver: { body: [1, 9], rule: ["ends: lift(me)"] },
  scry: { rule: ["cast: look(3)"] },
  goad: { rule: ["cast: strike(aim)"], ask: one },
  frantic: { body: [1, 9], rule: ["struck: strike(me)"] },
  spiny: { body: [1, 9], rule: ["hurt: hit(hunter,1)", "dealt: hurt(me,1)"] },
  cheap: { cost: { generic: 1, pips: {} } },
  middling: { cost: { generic: 3, pips: {} } },
  drifts: { cost: { generic: 1, pips: { drift: 1 } } },
  both: { body: [1, 1], cost: { generic: 0, pips: { glow: 1, drift: 1 } }, keywords: [{ kw: "rise" }] },
  dim: { rule: ["cast: dazzle(aim)"], ask: { of: "foe", least: 1, most: 1 } },
});
const at = (given: Given): Water => new Water(given, pack);
const BIG = (n: number): readonly string[] => Array<string>(n).fill("big");
const view = (w: Water) => fallView(w.es, w.s);
const screen = (w: Water): string => renderObservation(observe(w.game, w.state));
const ahead = (w: Water, order: string): string => aheadText(w.game, w.state, order).join("\n");

describe("on a full floor", () => {
  it("she says whose place a card takes (2026-12-23), and a ghost of the ink (2026-12-24)", () => {
    const full = { floor: ["big^2", "wee", ...BIG(4)], hand: ["wall"] };
    expect(() => at(full).cast("wall")).toThrow("refused");
    expect(() => at(full).ink("wall:d")).toThrow("refused");
    for (const w of [at(full).cast("wall", { on: "big" }), at(full).ink("wall:d@big")]) {
      expect([w.floor.length, w.floor.includes("wee 1/1"), w.floor.includes("big 7/7")]).toEqual([6, true, false]);
    }
  });
  it("one that comes by itself takes the place of a ghost or a fry, and never of one she is raising (2026-12-24)", () => {
    const w = at({ floor: [...BIG(4), "ghost"], hand: ["wreckfish", "shoal"] }).cast("wreckfish", { young: true }).cast("shoal");
    expect(w.floor).toContain("wreckfish 1/1");
  });
  it("the one she named makes room, though all of them leave and join again before it does (2026-12-24)", () => {
    const w = at({ floor: ["big^2", "wee", ...BIG(4)], hand: ["caller"] }).cast("caller", { on: "big" });
    expect([w.spent, w.floor.includes("wee 1/1"), w.floor.length]).toEqual([["big"], true, 6]);
  });
  it("who goes is said under the hand and ahead, as the card would do it (2026-12-22, 2026-12-23)", () => {
    // What a trick brings goes itself; what comes with a follower goes too.
    expect(screen(at({ floor: BIG(6), hand: ["shoal"] }))).toMatch(/Fry that it brings would sink to make room/);
    // One the Barnacles grow as it joins does not sink of its print.
    const grown = at({ floor: ["wee", ...BIG(5)], hand: ["krill"], keepsakes: ["barnacles"] });
    expect(ahead(grown, "play Krill replacing Wee 100")).toContain("wee 100 makes room.");
  });
});

describe("the end of a turn", () => {
  it("strikers gulp and strike in the order she sent them (2026-12-23)", () => {
    const grown = (...sent: readonly string[]): number =>
      at({ floor: ["gulper", "other"], food: 2 }).end(sent.map((k) => [k, "s"])).follower("gulper").growth;
    expect(grown("gulper", "other")).toBeGreaterThan(grown("other", "gulper"));
  });
  it("guards meet a strike in the order she put them there (2026-12-23)", () => {
    const left = (first: string, second: string): readonly string[] => at({ floor: ["big", "wee"] }).end([[first, "g>h"], [second, "g>h"]]).floor;
    expect([left("wee", "big"), left("big", "wee")]).toEqual([["big 5/5"], ["big 5/5", "wee 1/1"]]);
  });
  it("one that is gone before the hunt strikes cannot be told to guard (2026-12-23)", () => {
    const w = at({ floor: ["big"] });
    w.s.followers[0]!.until = w.es.enc.turn;
    expect(() => w.end([["big", "g>h"]])).toThrow("refused");
  });
  it("a hand that goes over its limit only as the turn plays out: she names what goes (2026-12-23)", () => {
    const hand = ["nip", "scraps", "krill", "moray", "settle", "goatfish", "grouper", "rockfish", "nautilus", "eelpout", "salp"].slice(0, FALL_TUNING.hand.limit);
    const w = at({ floor: ["fisher", "diver"], hand, deck: ["basket-star", "sea-pigs", "sea-nettle", "nautilus"] });
    const uid = (k: string): number => w.es.enc.piles.hand.find((h) => (w.es.run.deck[h.uid] as { card: string }).card === k)!.uid;
    w.take({ t: "endTurn", payload: `;spend:${uid("nip")}.${uid("scraps")}.${w.follower("diver").card!}` });
    expect(w.spent).toEqual(["diver", "nip", "scraps"]);
  });
  it("a Dazzle halves the strike where it saves her the most, and the one she puts it on (2026-12-24)", () => {
    // Its two strikes are alike: a guard stands before the first, so the second is halved, unless she says the first.
    const hurt = (light?: string): number => {
      const w = at({ hunt: "twice", floor: ["wall"], hand: ["dim"] }).end().cast("dim", { at: "hunter" });
      const before = w.hurt;
      return w.end([["wall", "g>h"]], light === undefined ? [] : [light]).hurt - before;
    };
    expect(hurt()).toBeLessThan(hurt("h"));
  });
  it("no chain of blows and answers is without end (2026-12-23)", () => {
    expect(at({ floor: ["frantic"], hand: ["goad"] }).cast("goad", { name: ["frantic"] }).floor).toEqual(["frantic 1/9"]);
    const moray = new Water({ floor: ["beaked-whale+", "moray"] });
    expect(moray.end([["beaked-whale+", "s"]]).dealt).toBeLessThan(200);
  });
});

describe("mana", () => {
  const colours = (c: Partial<Record<"glow" | "drift" | "heat", number>>, given: Given): Water => {
    const w = at({ ...given, deck: ["wee"] });
    w.s.mana = { glow: 0, drift: 0, heat: 0, any: 0, ...c };
    return w;
  };
  it("pays a cost so that the rest of her hand stays within reach (2026-12-22), and else so that a mana of each colour is left (2026-12-23)", () => {
    const reach = colours({ heat: 2, drift: 1 }, { hand: ["cheap", "drifts"] }).cast("cheap");
    expect(reach.s.mana.drift).toBe(1);
    const { glow, drift } = colours({ glow: 3, drift: 2 }, { hand: ["middling", "drifts"] }).cast("middling").s.mana;
    expect([glow, drift]).toEqual([1, 1]);
  });
  it("pays for a follower so that a card its joining makes cheaper stays within reach (2026-12-27)", () => {
    const w = new Water({ hand: ["wreckfish", "spawning-run", "brittle-star"] });
    w.s.mana = { glow: 1, drift: 1, heat: 0, any: 0 };
    expect(w.cast("wreckfish", { young: true }).cast("spawning-run").floor).toHaveLength(3);
  });
  it("of any colour pays a cost of two colours that has lost one (2026-12-22)", () => {
    expect(colours({ glow: 1 }, { floor: ["both"] }).rise("both").cast("both").floor).toHaveLength(1);
  });
  it("a follower says what it will cost once it has risen, all that changes it counted (2026-12-23)", () => {
    const w = new Water({ floor: ["nautilus"], keepsakes: ["brass-pulley"] });
    const { rise, card } = view(w).followers[0]!;
    w.rise("nautilus");
    expect(wholeCost(costNow(w.es, w.s, card!))).toBe(rise!.costs);
  });
  it("that a keepsake gives as the fight opens is there on her first turn (2026-12-23)", () => {
    const opened = (keepsakes: string[], stones: readonly string[]): number => {
      const deck = [...STARTER.map(idOf), ...stones];
      let s = fightOf(game, idOf(FIGHTS.find((f) => f.act === 3 && f.tier === "boss")!.key), deck, { act: 3, kit: ["kit-first", "kit-freed", "kit-sparks", "kit-unfed"], keepsakes });
      // Her stones wait for a colour.
      while (legalActions(game, s).every((l) => l.action.t === "mech")) s = act(game, s, legalActions(game, s)[0]!.key).state;
      return manaNow(fallIn(game, s));
    };
    for (const stones of [[], ["nip", "nip"]]) expect(opened(["cork"], stones)).toBeGreaterThan(opened([], stones));
  });
});

describe("what she is told", () => {
  it("all that will reach her, also where less of it is the end of her, and what she heals apart (2026-12-22, 2026-12-23)", () => {
    const w = at({ hunt: "twice" }).end();
    const all = view(w).reaches!;
    // The first strike of the two is the end of her.
    w.state.run.hp = 1;
    expect(screen(w)).toContain(`${all} damage will reach you, and you go down.`);
    const heals = new Water({ hunt: "a2-first-teeth", keepsakes: ["sailors-ledger"] });
    heals.s.mana.any = 0;
    heals.end();
    heals.s.mana.any = 3;
    const says = view(heals);
    const before = heals.hurt;
    heals.end();
    expect([says.heals! > 0, heals.hurt - before]).toEqual([true, says.reaches! - says.heals!]);
  });
  it("that a look finds nothing (2026-12-24)", () => {
    const w = at({ hand: ["scry"], deck: [] });
    expect(saidAs(w, () => w.cast("scry")).join()).toContain("your deck is empty");
  });
  it("which of two as big as each other a card means (2026-12-24)", () => {
    const w = new Water({ floor: ["krill", "rockfish^2", "rockfish^2"], hand: ["stir-the-silt"], food: 4 });
    const before = w.floor;
    const meant = view(w).hand[0]!.biggest[0];
    const place = w.s.followers.findIndex((f) => f.id === meant);
    w.cast("stir-the-silt");
    expect(w.floor.flatMap((f, i) => (f === before[i] ? [] : [i]))).toEqual([place]);
  });
  it("the body a card comes as, where what it brings takes a place (2026-12-24)", () => {
    const w = new Water({ floor: ["loneliest-whale+"], hand: ["krill"] });
    const said = view(w).hand[0]!.body!.now;
    w.cast("krill");
    expect(view(w).followers.find((f) => f.name === "Krill")!.now).toEqual(said);
  });
  it("that she keeps one card less, on the first turn of the first hunt it is so (2026-12-24)", () => {
    const told = (closed: readonly string[], first?: "dealt"): boolean => {
      const w = new Water({ hunt: "a3-first-slime", ...(first === undefined ? {} : { first }) });
      Object.assign(w.state.run, { act: 3, closed: closed.map((k) => idOf(k)) });
      const { handLimit, limitWas } = view(w);
      return limitWas !== null && limitWas > handLimit;
    };
    expect([told(["a1-shark"], "dealt"), told(["a1-shark"]), told(["a1-shark", "a3-first-frozen"], "dealt")]).toEqual([true, false, false]);
  });
  it("that a card is practised, wherever its name stands (the owner, 2026-12-24: \"Little + next to the card title!\")", () => {
    const w = new Water({ floor: ["brittle-star+", "krill"], hand: ["bait-ball+", "nip"] });
    expect([...view(w).followers, ...view(w).hand].map((x) => x.name.endsWith("+"))).toEqual([true, false, true, false]);
  });
  it("the Silt first among the inks, for nothing plays it (2026-12-22); and no turn is dealt it for a card to play (2026-12-24)", () => {
    const w = new Water({ hand: ["wreckfish", "wreckfish+", "silt"], deck: [] });
    expect(actionNames(observe(w.game, w.state)).map((n) => n.name).find((n) => n.startsWith("ink with"))).toContain("Silt");
    // The page had no Silt to lift (2026-12-22).
    expect(view(w).hand).toHaveLength(w.hand.length);
    const three = ["source-glow", "source-glow", "source-glow"];
    expect(new Water({ hunt: "a1-first-fangs", hard: true, hand: [], sources: three, deck: ["silt", ...three, "nip", "scraps"] }).end().hand).toContain("nip");
  });
});
