// The foes' hits and what stands against them (mechanics/train/family/guard.ts, hits.ts, foe-words/{hurt,cars,first}.ts):
// each word on a card of the test's own, with the sides GROW gives the card that has it, and each case where words meet.
// Every turn is ended through `endsAsSaid`, so what the page says of it is held to what it did.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, observe } from "../../../../packages/core/src/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import type { Does, FoeRow, Move } from "../../content/foes/rows.ts";
import { drag, hit, move, onCar, word } from "../../content/foes/rows.ts";
import { foeTraitsSay } from "../../mechanics/train/foe-words/table.ts";
import { layPayload } from "../../mechanics/train/lays.ts";
import { actsWorth } from "../../mechanics/train/worth.ts";
import type { Act, FoeData, Rule } from "../../mechanics/types.ts";
import { movesAfter } from "../../mechanics/train/forecast.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import type { Sides, Stood } from "../helpers/own-cards.ts";
import { fightWith, gameWith, inHand, seen } from "../helpers/own-cards.ts";
import { gameOfFoes } from "../helpers/own-foes.ts";
import { act, edit, endTurn, flat, read, trainIn } from "../helpers/train-fixture.ts";

// ---- a fight of the test's own --------------------------------------------------------------------------------------

/** A foe that makes these moves in turn, each a list of what it does, with nothing else about it. */
const foe = (moves: readonly (readonly Does[])[], more: { readonly hp?: number; readonly data?: Partial<FoeData>; readonly first?: readonly Does[] } = {}): FoeRow => {
  const [one, ...rest] = moves.map((does, i): Move => move(`Move ${i + 1}`, does.some((d) => "hit" in d) ? "fist" : null, does));
  return { name: "Hand", role: "regular", hp: more.hp ?? 60, data: { at: "alongside", ...more.data }, cycle: [one!, ...rest], apart: 0, ...(more.first === undefined ? {} : { first: move("Opening", more.first.some((d) => "hit" in d) ? "fist" : null, more.first) }) };
};
/** A move that comes to nothing. */
const IDLE: readonly Does[] = [drag(0)];

type Fight = { readonly game: Game } & Stood;
/** A fight with these foes, in board order, and these kinds' sides, dealt as the test wants them. */
function fight(o: { readonly foes: readonly FoeRow[]; readonly cards?: Readonly<Partial<Record<CardKey, Sides>>>; readonly rules?: readonly Rule[]; readonly hand?: readonly CardKey[]; readonly cars?: readonly CardKey[]; readonly block?: number }): Fight {
  const bolted: FittingKey = "ash_pan";
  const rows = Object.fromEntries(o.foes.map((f, i) => [`own_${i}`, f]));
  const game = gameOfFoes(rows, Object.keys(rows), gameWith({ ...PLAIN, ...o.cards }, o.rules === undefined ? {} : { [bolted]: o.rules }));
  const stood = fightWith(game, { hand: o.hand ?? [], cars: o.cars ?? [], foes: "second", energy: 9, ...(o.rules === undefined ? {} : { fittings: [bolted] }) });
  return { game, ...stood, s: o.block === undefined ? stood.s : edit(stood.s, (es) => void (es.enc.player.block = o.block!), game) };
}
/** Carriages that do nothing, for a train to stand in. */
const PLAIN: Readonly<Partial<Record<CardKey, Sides>>> = { brace: { coupled: [], played: [] }, headbutt: { coupled: [], played: [] }, cowhand: { coupled: [], played: [] } };

const foesOf = (f: Fight, s: GameState) => read(s, f.game).enc.enemies;
const uidOf = (f: Fight, i = 0): number => foesOf(f, f.s)[i]!.uid as number;
/** The health of the foe that stood in this place as the fight began; 0 once it has fallen. */
const hpOf = (f: Fight, s: GameState, i = 0): number => foesOf(f, s).find((e) => e.uid === foesOf(f, f.s)[i]!.uid)?.hp ?? 0;
const blockOf = (f: Fight, s: GameState): number => read(s, f.game).enc.player.block;
const carsOf = (f: Fight, s: GameState) => trainIn(s, f.game).cars;
const pilesOf = (f: Fight, s: GameState) => read(s, f.game).enc.piles;
/** Ends the turn and holds the page's words of it. */
const ends = (f: Fight, s: GameState = f.s, payload = "") => endsAsSaid(f.game, s, payload);
/** Plays a card at a foe, the first that stands where the test does not say; a kind that takes no target is played at none. */
const plays = (f: Fight, card: number, s: GameState = f.s, at: number = foesOf(f, s)[0]!.uid as number): GameState => playsAsSaid(f.game, s, legalAction(f.game, s, `play:${card}:e${at}`) === null ? `play:${card}` : `play:${card}:e${at}`);
/** The train's own events of the turn's end, by name. */
const told = (f: Fight, s: GameState): string[] => flat(endTurn(s, "", f.game).events).flatMap((e) => (e.e === "mech" && e.by === TRAIN ? [e.ev] : []));
const aboard = (f: Fight, on: number, i = 0, s: GameState = f.s): GameState => edit(s, (es, t) => void (t.boarders[String(on)] = es.enc.enemies[i]!.uid as number), f.game);

/** The fight with the card of its i-th carriage alight for so many of her turns' ends, or with cows aboard it. */
const alight = (f: Fight, i: number, turns: number, s: GameState = f.s): GameState => edit(s, (_es, t) => void (t.alight[String(f.cars[i])] = turns), f.game);
const cowed = (f: Fight, i: number, n: number): GameState => edit(f.s, (_es, t) => void (t.cows[String(f.cars[i])] = n), f.game);

const BACK = (n: number, through?: true): Does => onCar(n, "car:rear", through);
const FRONT = (n: number, through?: true): Does => onCar(n, "car:front", through);

// ---- what a foe is marked with --------------------------------------------------------------------------------------

describe("Rattle: a foe's hits deal a quarter less, for as many turns as it says", () => {
  it("played, for 1 turn: it hits for 6, not 9, this turn, and for 9 the next", () => {
    const f = fight({ foes: [foe([[hit(9)]])], cards: { steam_hammer: { played: [{ do: "block", n: 5 }, { do: "rattle", n: 1 }] } }, hand: ["steam_hammer"] });
    expect(inHand(f.game, f.s, f.hand[0]!).text).toMatch(/^Play: Gain 5 Block and Rattle a foe for 1 turn\./);
    const rattled = plays(f, f.hand[0]!, f.s, uidOf(f));
    const first = ends(f, rattled);
    expect(first.said.daisy).toMatchObject({ hits: 6, blocked: 5 });
    expect(first.state.run.hp).toBe(f.s.run.hp - 1);
    expect(ends(f, first.state).said.daisy.hits).toBe(9);
  });

  it("coupled, it Rattles the foe the train aims at; Rattled for 2 and again for 1 lasts three turns", () => {
    const f = fight({ foes: [foe([[hit(8)]], { hp: 20 }), foe([[hit(8)]])], cards: { steam_hammer: { coupled: [{ do: "rattle", n: 2 }] }, cowhand: { played: [{ do: "rattle", n: 1, to: "all" }] } }, hand: ["steam_hammer", "cowhand"] });
    const s = act(f.s, `mech:${TRAIN}:${layPayload({ card: f.hand[0]!, flatcar: 1 })}`, f.game).state;
    const laid = ends(f, plays(f, f.hand[1]!, s));
    // The weakest is Rattled for 3 turns, the other for this one.
    expect(laid.said.daisy.hits).toBe(6 + 6);
    // Its next pass Rattles it for 2 more: only the hits say it.
    expect(ends(f, laid.state).said.daisy.hits).toBe(6 + 8);
  });

  it("Steam Whistle: 3 Heat Rattles every foe for 2 turns and draws a card; without the Heat, for 1", () => {
    const whistle: Sides = { played: [{ do: "spend", n: 3, then: [{ do: "rattle", n: 2, to: "all" }, { do: "draw", n: 1 }], else: [{ do: "rattle", n: 1, to: "all" }] }] };
    const f = fight({ foes: [foe([[hit(4)]]), foe([[hit(8)]])], cards: { steam_hammer: whistle }, hand: ["steam_hammer"] });
    const cold = ends(f, plays(f, f.hand[0]!));
    expect(cold.said.daisy.hits).toBe(3 + 6);
    expect(ends(f, cold.state).said.daisy.hits).toBe(4 + 8);
    const hot = plays(f, f.hand[0]!, edit(f.s, (_es, t) => void (t.heat = 3), f.game));
    expect(pilesOf(f, hot).hand).toHaveLength(1);
    expect(ends(f, ends(f, hot).state).said.daisy.hits).toBe(3 + 6);
  });

  it("is said after a hit as the foe that was hit", () => {
    const f = fight({ foes: [foe([[hit(8)]])], cards: { steam_hammer: { played: [{ do: "hit", n: 3 }, { do: "rattle", n: 1 }] } }, hand: ["steam_hammer"] });
    expect(inHand(f.game, f.s, f.hand[0]!).text).toMatch(/^Play: Deal 3 damage and Rattle the foe for 1 turn\./);
  });
});

describe("Raise the Steaks: Gain 2 energy. Every foe gains 1 Strength.", () => {
  it("each hit of every foe is 1 more from then on", () => {
    const f = fight({ foes: [foe([[hit(5, 2)]]), foe([[hit(7)]])], cards: { steam_hammer: { cost: 0, played: [{ do: "energy", n: 2 }, { do: "strength", n: 1, to: "all" }] } }, hand: ["steam_hammer"] });
    expect(inHand(f.game, f.s, f.hand[0]!).text).toMatch(/^Play: Gain 2 energy\. Every foe gains 1 Strength\./);
    const s = plays(f, f.hand[0]!);
    expect(read(s, f.game).enc.player.energy).toBe(11);
    const next = ends(f, s);
    expect(next.said.daisy.hits).toBe(6 + 6 + 8);
    expect(ends(f, next.state).said.daisy.hits).toBe(6 + 6 + 8);
  });

  it("costs a deck what it gives the foes", () => {
    expect(actsWorth([{ do: "strength", n: 1, to: "all" }])).toBeLessThan(0);
    expect(actsWorth([{ do: "rattle", n: 1, to: "all" }])).toBeGreaterThan(actsWorth([{ do: "rattle", n: 1 }]));
  });
});

describe("Get Off My Train: Deal 9 damage. If the foe stands on a carriage, throw it off.", () => {
  const OFF: Readonly<Partial<Record<CardKey, Sides>>> = { steam_hammer: { played: [{ do: "hit", n: 9 }, { do: "throwOff" }] }, buckshot: { coupled: [{ do: "hit", n: 4 }] } };

  it("the carriage activates again, the foe hits Daisy and no carriage, and its next boarding climbs again", () => {
    const f = fight({ foes: [foe([[onCar(6, "car:mine")], [word("board:front")]])], cards: OFF, hand: ["steam_hammer"], cars: ["buckshot"] });
    const on = aboard(f, 1);
    expect(inHand(f.game, on, f.hand[0]!).text).toMatch(/^Play: Deal 9 damage\. If the foe stands on a carriage, throw it off\./);
    // Left there, it hits the carriage it stands on.
    expect(carsOf(f, ends(f, on).state)).toEqual({});
    const thrown = plays(f, f.hand[0]!, on, uidOf(f));
    expect(trainIn(thrown, f.game).boarders).toEqual({});
    const next = ends(f, thrown);
    expect([next.state.run.hp, carsOf(f, next.state)["1"]]).toEqual([f.s.run.hp - 6, f.cars[0]]);
    expect(hpOf(f, next.state)).toBe(60 - 9 - 4);
    expect(trainIn(ends(f, next.state).state, f.game).boarders).toEqual({ "1": uidOf(f) });
  });

  it("throws nobody off once its foe has fallen, though the foe the train aims at stands on a carriage", () => {
    const f = fight({ foes: [foe([IDLE], { hp: 9 }), foe([IDLE])], cards: OFF, hand: ["steam_hammer"], cars: ["buckshot"] });
    const s = plays(f, f.hand[0]!, aboard(f, 1, 1), uidOf(f, 0));
    expect(hpOf(f, s, 1)).toBe(60);
    expect(trainIn(s, f.game).boarders).toEqual({ "1": uidOf(f, 1) });
  });

  it("does nothing to a foe that stands on none, and to all of them throws every one off", () => {
    const f = fight({ foes: [foe([IDLE]), foe([IDLE])], cards: { ...OFF, cowhand: { played: [{ do: "throwOff", to: "all" }] } }, hand: ["steam_hammer", "cowhand"], cars: ["buckshot", "brace"] });
    const both = aboard(f, 2, 1, aboard(f, 1, 0));
    expect(trainIn(plays(f, f.hand[1]!, both), f.game).boarders).toEqual({});
    expect(trainIn(plays(f, f.hand[0]!, aboard(f, 2, 1), uidOf(f, 0)), f.game).boarders).toEqual({ "2": uidOf(f, 1) });
  });
});

describe("Turnstile: the first foe to climb aboard each fight takes 12 damage and falls off", () => {
  const TURNSTILE: readonly Rule[] = [{ do: "on", hears: "boarded", first: 1, inFight: true, then: [{ do: "hit", n: 12, to: "heard" }, { do: "throwOff", to: "heard" }] }];

  it("the first is off again before the pass, and the second stays", () => {
    const f = fight({ foes: [foe([[word("board:rear")]]), foe([IDLE, [word("board:rear")]])], rules: TURNSTILE, cars: ["brace", "headbutt"] });
    const first = ends(f);
    expect([hpOf(f, first.state), trainIn(first.state, f.game).boarders]).toEqual([48, {}]);
    const second = ends(f, first.state);
    expect(hpOf(f, second.state)).toBe(48);
    expect(Object.values(trainIn(second.state, f.game).boarders).sort()).toEqual([uidOf(f, 0), uidOf(f, 1)].sort());
  });

  it("a foe that stays on the carriage it stands on has climbed onto nothing", () => {
    const f = fight({ foes: [foe([[word("board:rear")]])], rules: TURNSTILE, cars: ["brace"] });
    const s = ends(f, aboard(f, 1)).state;
    expect([hpOf(f, s), trainIn(s, f.game).boarders]).toEqual([60, { "1": uidOf(f) }]);
  });

  it("one that falls as it climbs aboard is on no carriage, and the carriage activates", () => {
    const f = fight({ foes: [foe([[word("board:rear")]], { hp: 12 }), foe([IDLE])], cards: { buckshot: { coupled: [{ do: "hit", n: 4 }] } }, rules: TURNSTILE, cars: ["buckshot"] });
    const s = ends(f).state;
    expect(trainIn(s, f.game).boarders).toEqual({});
    expect(foesOf(f, s).filter((x) => x.hp > 0).map((x) => x.hp)).toEqual([56]);
  });
});

// ---- counts ---------------------------------------------------------------------------------------------------------

describe("Bull Bar: Gain 2 Block. Deal 2 damage for each carriage that has gained you Block this pass.", () => {
  const cards: Readonly<Partial<Record<CardKey, Sides>>> = { buckshot: { coupled: [{ do: "block", n: 2 }, { do: "hit", n: 2, per: "blockCars" }] }, cowhand: { coupled: [{ do: "block", n: 3 }] }, steam_hammer: { played: [{ do: "hit", n: 2, per: "blockCars" }] } };

  it("counts the carriages before it, itself, and each once however often it activates", () => {
    const f = fight({ foes: [foe([IDLE])], cards, cars: ["cowhand", "headbutt", "cowhand", "buckshot"], hand: ["steam_hammer"] });
    // Its next pass: two that make Block, then itself. An alight one makes Block twice and counts once.
    const s = ends(f, alight(f, 0, 3)).state;
    expect(hpOf(f, s)).toBe(60 - 2 * 3);
    // Played, between passes, it reads the last one.
    expect(hpOf(f, plays(f, f.hand[0]!, edit(s, (es) => void (es.enc.piles.hand = [{ uid: f.hand[0]!, paired: false }]), f.game), uidOf(f)))).toBe(60 - 6 - 6);
  });
});

describe("Circle the Wagons: Gain 1 Block for each carriage that can gain you Block.", () => {
  it("counts a carriage by its Couple side, whatever it asks before it makes any, and this one", () => {
    const f = fight({
      foes: [foe([IDLE])],
      cards: { buckshot: { coupled: [{ do: "block", n: 1, per: "wallCars" }] }, cowhand: { coupled: [{ do: "if", when: { count: "named" }, then: [{ do: "block", n: 9 }] }] } },
      cars: ["cowhand", "headbutt", "buckshot"],
    });
    expect(blockOf(f, ends(f).state)).toBe(2);
  });
});

describe("a card that asks something of its foe", () => {
  it("Cattle Prod: Deal 2 damage; 6 to a Flagged foe, which half again as much makes 9", () => {
    const f = fight({ foes: [foe([IDLE]), foe([IDLE])], cards: { steam_hammer: { played: [{ do: "if", when: { count: "flagged" }, then: [{ do: "hit", n: 6 }], else: [{ do: "hit", n: 2 }] }] }, cowhand: { played: [{ do: "flag", n: 1 }] } }, hand: ["steam_hammer", "steam_hammer", "cowhand"] });
    const s = plays(f, f.hand[2]!, f.s, uidOf(f, 0));
    expect(hpOf(f, plays(f, f.hand[0]!, s, uidOf(f, 0)), 0)).toBe(60 - 9);
    expect(hpOf(f, plays(f, f.hand[1]!, s, uidOf(f, 1)), 1)).toBe(60 - 2);
  });

  it("Moving Violation: Deal 7 damage; 13 to a foe that is going for a carriage", () => {
    const f = fight({ foes: [foe([[BACK(5)]]), foe([[hit(5)]])], cards: { steam_hammer: { played: [{ do: "if", when: { count: "goesForTrain" }, then: [{ do: "hit", n: 13 }], else: [{ do: "hit", n: 7 }] }] } }, hand: ["steam_hammer", "steam_hammer"], cars: ["brace"] });
    expect(hpOf(f, plays(f, f.hand[0]!, f.s, uidOf(f, 0)), 0)).toBe(60 - 13);
    expect(hpOf(f, plays(f, f.hand[1]!, f.s, uidOf(f, 1)), 1)).toBe(60 - 7);
    // With no carriage there, it goes for none.
    const empty = fight({ foes: [foe([[BACK(5)]])], cards: { steam_hammer: { played: [{ do: "if", when: { count: "goesForTrain" }, then: [{ do: "hit", n: 13 }], else: [{ do: "hit", n: 7 }] }] } }, hand: ["steam_hammer"] });
    expect(hpOf(empty, plays(empty, empty.hand[0]!, empty.s, uidOf(empty)))).toBe(60 - 7);
  });

  it("Mad Cow: Deal 4 damage for each time a foe has hit this fight, blocked or not, a carriage or Daisy", () => {
    const f = fight({ foes: [foe([[hit(3, 2), BACK(2)]])], cards: { steam_hammer: { played: [{ do: "hit", n: 4, per: "foeHits" }] } }, hand: ["steam_hammer"], cars: ["brace"], block: 30 });
    const s = edit(ends(f).state, (es) => void (es.enc.piles.hand = [{ uid: f.hand[0]!, paired: false }]), f.game);
    expect(hpOf(f, plays(f, f.hand[0]!, s, uidOf(f)))).toBe(60 - 4 * 3);
  });
});

// ---- heard ----------------------------------------------------------------------------------------------------------

describe("Barbed Wire", () => {
  const played: Sides = { played: [{ do: "block", n: 7 }, { do: "on", hears: "foeHits", till: "nextTurn", then: [{ do: "hit", n: 4, to: "heard" }] }] };
  const coupled: Sides = { coupled: [{ do: "on", hears: ["boarded", "struck"], then: [{ do: "hit", n: 7, to: "heard" }] }] };

  it("played: until your next turn a foe takes 4 each time it hits, blocked or not, and no longer", () => {
    const f = fight({ foes: [foe([[hit(3, 2)]]), foe([[hit(9)]])], cards: { steam_hammer: played }, hand: ["steam_hammer"] });
    const next = ends(f, plays(f, f.hand[0]!));
    expect([hpOf(f, next.state, 0), hpOf(f, next.state, 1)]).toEqual([60 - 8, 60 - 4]);
    const after = ends(f, next.state).state;
    expect([hpOf(f, after, 0), hpOf(f, after, 1)]).toEqual([60 - 8, 60 - 4]);
  });

  it("played: a foe that falls to it after its first hit lands no second", () => {
    const f = fight({ foes: [foe([[hit(15, 2)]], { hp: 4 }), foe([IDLE])], cards: { steam_hammer: played }, hand: ["steam_hammer"] });
    const next = ends(f, plays(f, f.hand[0]!));
    expect(next.said.daisy.hits).toBe(15);
    expect(next.state.run.hp).toBe(f.s.run.hp - 8);
  });

  it("coupled: a foe that climbs aboard any carriage, or hits one, takes 7; one that hits Daisy takes none", () => {
    const foes = [foe([[word("board:front")]]), foe([[BACK(3)]]), foe([[hit(3)]])];
    const f = fight({ foes, cards: { steam_hammer: coupled }, cars: ["brace", "steam_hammer"], block: 6 });
    const s = ends(f).state;
    expect([0, 1, 2].map((i) => hpOf(f, s, i))).toEqual([53, 53, 60]);
    // The foe that climbs onto its own carriage is the last thing it hears.
    const own = fight({ foes, cards: { steam_hammer: coupled }, cars: ["steam_hammer", "brace"], block: 6 });
    const t = ends(own).state;
    expect([0, 1, 2].map((i) => hpOf(own, t, i))).toEqual([53, 60, 60]);
  });

  it("coupled: the hit that destroys it is heard by it all the same, and one with a foe aboard hears none", () => {
    const f = fight({ foes: [foe([[BACK(9)]])], cards: { steam_hammer: coupled }, cars: ["steam_hammer"] });
    const s = ends(f).state;
    expect([hpOf(f, s), carsOf(f, s), s.run.hp]).toEqual([53, {}, f.s.run.hp]);
    expect(hpOf(f, ends(f, aboard(f, 1)).state)).toBe(60);
  });

  it("two of them answer one hit each, front to back, and the second finds nobody once the first has felled it", () => {
    const f = fight({ foes: [foe([[BACK(3)]], { hp: 7 }), foe([IDLE])], cards: { steam_hammer: coupled }, cars: ["steam_hammer", "steam_hammer", "brace"], block: 3 });
    const s = ends(f).state;
    expect([hpOf(f, s, 0), hpOf(f, s, 1)]).toEqual([0, 60]);
  });
});

describe("Mad Cow, coupled: whenever a foe hits, blocked or not, it deals 5 damage back and a cow climbs aboard it", () => {
  const mad: Sides = { coupled: [{ do: "on", hears: "foeHits", then: [{ do: "hit", n: 5, to: "heard" }, { do: "cows", who: "self", n: 1 }] }] };

  it("each cow makes the next answer 1 more, and an alight one answers a hit once", () => {
    const f = fight({ foes: [foe([[hit(3, 3)]])], cards: { steam_hammer: mad }, cars: ["steam_hammer"], block: 30 });
    const s = ends(f).state;
    expect([hpOf(f, s), trainIn(s, f.game).cows]).toEqual([60 - 5 - 6 - 7, { "1": 3 }]);
    const lit = ends(f, alight(f, 0, 3)).state;
    expect(hpOf(f, lit)).toBe(60 - 18);
  });

  it("destroyed by the hit, it still deals its 5 back, its cows gone on to the next carriage", () => {
    const f = fight({ foes: [foe([[FRONT(9)]])], cards: { steam_hammer: mad }, cars: ["steam_hammer", "brace"] });
    const s = ends(f, cowed(f, 0, 2)).state;
    expect(hpOf(f, s)).toBe(55);
    expect(trainIn(s, f.game).cows).toEqual({ "2": 2 });
  });
});

describe("Buffalo Wings: Deal 2 damage to every foe. Whenever a foe falls, deal 12 damage to every other.", () => {
  const wings: Sides = { coupled: [{ do: "hit", n: 2, to: "all" }, { do: "on", hears: "felled", then: [{ do: "hit", n: 12, to: "all" }] }] };

  it("a foe a card fells is heard; its own answer that fells another is not heard by it again, but is by a second one", () => {
    const shoot: Sides = { cost: 0, played: [{ do: "hit", n: 5 }] };
    const three = [foe([IDLE], { hp: 5 }), foe([IDLE], { hp: 10 }), foe([IDLE], { hp: 60 })];
    const one = fight({ foes: three, cards: { steam_hammer: wings, buckshot: shoot }, cars: ["steam_hammer"], hand: ["buckshot"] });
    const s = plays(one, one.hand[0]!, one.s, uidOf(one, 0));
    expect([0, 1, 2].map((i) => hpOf(one, s, i))).toEqual([0, 0, 48]);
    const two = fight({ foes: three, cards: { steam_hammer: wings, buckshot: shoot }, cars: ["steam_hammer", "steam_hammer"], hand: ["buckshot"] });
    // The second hears the first's kill, and then the one it heard first of all.
    expect(hpOf(two, plays(two, two.hand[0]!, two.s, uidOf(two, 0)), 2)).toBe(60 - 12 * 3);
  });

  it("the last foe to fall ends the fight, and nothing answers", () => {
    const f = fight({ foes: [foe([[hit(9)]], { hp: 2 }), foe([[hit(9)]], { hp: 14 })], cards: { steam_hammer: wings, buckshot: { played: [{ do: "hit", n: 5 }] } }, cars: ["steam_hammer"], hand: ["buckshot"] });
    const { events, state } = act(f.s, `play:${f.hand[0]!}:e${uidOf(f, 0)}`, f.game);
    expect(state.screen.screen).toBe("encounter");
    expect(hpOf(f, state, 1)).toBe(2);
    const won = endTurn(act(f.s, `mech:${TRAIN}:${layPayload({ card: f.hand[0]!, flatcar: 2 })}`, f.game).state, ":hb", f.game);
    expect(won.state.run.hp).toBe(f.s.run.hp);
    expect(flat(events).filter((e) => e.e === "defeated")).toHaveLength(1);
  });
});

// ---- Block that holds -----------------------------------------------------------------------------------------------

describe("Beef Up: whenever you gain Block, gain 2 more", () => {
  it("each gain is 2 more, a card's, a carriage's and each of two; played, 1 more for the rest of the fight", () => {
    const cards: Readonly<Partial<Record<CardKey, Sides>>> = { steam_hammer: { played: [{ do: "while", what: "moreBlock", n: 1, till: "fight" }], coupled: [{ do: "while", what: "moreBlock", n: 2 }] }, buckshot: { cost: 0, played: [{ do: "block", n: 5 }], coupled: [{ do: "block", n: 3 }] } };
    const f = fight({ foes: [foe([IDLE])], cards, cars: ["steam_hammer", "buckshot"], hand: ["steam_hammer", "buckshot"] });
    expect(inHand(f.game, f.s, f.hand[0]!).text).toBe("Play: For the rest of this fight, whenever you gain Block, gain 1 more. Couple: Whenever you gain Block, gain 2 more.");
    expect(blockOf(f, plays(f, f.hand[1]!))).toBe(5 + 2);
    const s = plays(f, f.hand[0]!);
    expect(blockOf(f, plays(f, f.hand[1]!, s))).toBe(5 + 2 + 1);
    expect(blockOf(f, ends(f, ends(f, s).state).state)).toBe(3 + 2 + 1);
  });
});

describe("Block kept between turns", () => {
  it("Iron Hide, coupled: you keep it all; Shock Absorber: up to 8 of it, and both together keep it all", () => {
    const hide: Pick<Parameters<typeof fight>[0], "cards" | "cars"> = { cards: { steam_hammer: { coupled: [{ do: "while", what: "keepBlock" }] } }, cars: ["steam_hammer"] };
    const absorber: readonly Rule[] = [{ do: "while", what: "keepBlock", n: 8 }];
    const foes = [foe([[hit(6)]])];
    const kept = (f: Fight): number => blockOf(f, ends(f).state);
    expect(kept(fight({ foes, block: 20 }))).toBe(0);
    expect(kept(fight({ foes, block: 20, ...hide }))).toBe(14);
    expect(kept(fight({ foes, block: 20, rules: absorber }))).toBe(8);
    expect(kept(fight({ foes, block: 11, rules: absorber }))).toBe(5);
    expect(kept(fight({ foes, block: 20, rules: absorber, ...hide }))).toBe(14);
  });

  it("Iron Hide, played: doubled, and kept next turn, and no longer", () => {
    const f = fight({ foes: [foe([[hit(6)]])], cards: { steam_hammer: { played: [{ do: "multiply", what: "block", by: 2 }, { do: "while", what: "keepBlock", till: "nextTurn" }] } }, hand: ["steam_hammer"], block: 10 });
    const s = plays(f, f.hand[0]!);
    expect(blockOf(f, s)).toBe(20);
    const next = ends(f, s).state;
    expect(blockOf(f, next)).toBe(14);
    expect(blockOf(f, ends(f, next).state)).toBe(0);
  });

  it("Pressure Cooker: Block you still have as your turn starts becomes 2 Heat for each, before any is kept", () => {
    const f = fight({ foes: [foe([[hit(6)]])], cards: { steam_hammer: { coupled: [{ do: "while", what: "blockToHeat", n: 2 }] }, buckshot: { coupled: [{ do: "while", what: "keepBlock" }] } }, cars: ["steam_hammer", "buckshot"], block: 10 });
    const next = ends(f);
    expect([blockOf(f, next.state), trainIn(next.state, f.game).heat]).toEqual([0, 8]);
    expect(trainIn(ends(f, edit(f.s, (es) => void (es.enc.player.block = 6), f.game)).state, f.game).heat).toBe(0);
  });
});

// ---- the order of a foe's hit ---------------------------------------------------------------------------------------

describe("Holy Cow, played: until your next turn, foes' hits deal nothing to you or your train", () => {
  const cards: Readonly<Partial<Record<CardKey, Sides>>> = { steam_hammer: { played: [{ do: "while", what: "noHits", till: "nextTurn" }] }, buckshot: { coupled: [{ do: "on", hears: "foeHits", then: [{ do: "hit", n: 5, to: "heard" }] }] } };

  it("no health, no Block and no carriage goes, and they are hits all the same; the next turn's land", () => {
    const f = fight({ foes: [foe([[BACK(26), hit(4)]])], cards, hand: ["steam_hammer"], cars: ["buckshot", "brace"], block: 3 });
    const next = ends(f, edit(plays(f, f.hand[0]!), (es) => void (es.enc.player.block = 3), f.game));
    expect(next.said.daisy).toMatchObject({ n: f.s.run.hp, hits: 30, none: 30, blocked: 0, byCars: 0 });
    expect(next.said.acts[0]!.hits.map((h) => [h.none, h.cars, h.reached])).toEqual([[26, [], 0], [4, [], 0]]);
    expect([Object.keys(carsOf(f, next.state)), hpOf(f, next.state)]).toEqual([["1", "2"], 50]);
    expect(ends(f, next.state).state.run.hp).toBeLessThan(f.s.run.hp);
  });

  it("once a fight, by the card: played again it stops no hit and does the rest it does, and another of its kind stops them once more", () => {
    const once: Sides = { played: [{ do: "while", what: "noHits", first: 1, inFight: true, till: "nextTurn" }, { do: "heat", n: 2 }] };
    const f = fight({ foes: [foe([[hit(9)]])], cards: { steam_hammer: once }, hand: ["steam_hammer", "steam_hammer"] });
    const [one, two] = [f.hand[0]!, f.hand[1]!] as const;
    /** The turn ended with a card played, the card in the hand again wherever it went. */
    const turn = (s: GameState, uid: number): GameState => {
      const held = edit(s, (es) => {
        const { piles, player } = es.enc;
        for (const pile of [piles.discard, piles.unseen, piles.window]) if (pile.includes(uid as never)) pile.splice(pile.indexOf(uid as never), 1);
        if (!piles.hand.some((h) => h.uid === uid)) piles.hand.push({ uid: uid as never, paired: false });
        player.energy = 9;
      }, f.game);
      return ends(f, plays(f, uid, held)).state;
    };
    const [first, again] = [turn(f.s, one), turn(turn(f.s, one), one)];
    const other = turn(again, two);
    expect([first, again, other].map((s) => f.s.run.hp - s.run.hp)).toEqual([0, 9, 9]);
    expect(trainIn(again, f.game).heat).toBe(4);
  });
});

describe("Cow Pie, coupled: the first hit each turn lands 4 softer", () => {
  const cards: Readonly<Partial<Record<CardKey, Sides>>> = { steam_hammer: { coupled: [{ do: "while", what: "softer", n: 4 }] }, buckshot: { coupled: [{ do: "on", hears: "stopped", then: [{ do: "hit", n: 5 }] }] } };

  it("only the first of the turn, and the first of the next turn again", () => {
    const f = fight({ foes: [foe([[hit(6, 2)]])], cards, cars: ["steam_hammer"] });
    const next = ends(f);
    expect(next.said.daisy).toMatchObject({ n: f.s.run.hp - 2 - 6, hits: 12, none: 4 });
    expect(ends(f, next.state).state.run.hp).toBe(f.s.run.hp - 16);
  });

  it("two of them soften the same hit; softened to nothing it is a hit that no Block has stopped", () => {
    const f = fight({ foes: [foe([[hit(8, 2)]])], cards, cars: ["steam_hammer", "steam_hammer", "buckshot"], block: 8 });
    const next = ends(f);
    expect(next.said.daisy).toMatchObject({ n: f.s.run.hp, none: 8, blocked: 8 });
    // The second hit alone was stopped.
    expect(hpOf(f, next.state)).toBe(55);
  });

  it("a carriage takes what is left: softened below 1, it stands", () => {
    const f = fight({ foes: [foe([[BACK(4)], [BACK(5)]])], cards, cars: ["steam_hammer", "brace"] });
    const next = ends(f).state;
    expect(Object.keys(carsOf(f, next))).toEqual(["1", "2"]);
    expect(Object.keys(carsOf(f, ends(f, next).state))).toEqual(["1"]);
  });
});

describe("Holy Cow, coupled: when a hit would get past your Block, this carriage is destroyed and the hit deals nothing", () => {
  const saves = (rest?: true): Readonly<Partial<Record<CardKey, Sides>>> => ({ steam_hammer: { coupled: [{ do: "while", what: "saves", ...(rest === undefined ? {} : { rest }) }] } });

  it("whatever the hit was aimed at; her Block is kept, and a hit her Block meets costs it nothing", () => {
    const f = fight({ foes: [foe([[hit(9)], [BACK(12)]])], cards: saves(), cars: ["steam_hammer", "brace"], block: 9 });
    const met = ends(f);
    expect([met.state.run.hp, Object.keys(carsOf(f, met.state))]).toEqual([f.s.run.hp, ["1", "2"]]);
    const past = ends(f, edit(met.state, (es) => void (es.enc.player.block = 5), f.game));
    expect(past.said.acts[0]!.hits).toEqual([{ struck: f.cars[1], amount: 12, none: 0, blocked: 0, cars: [{ card: f.cars[0], flatcar: 1, n: 12 }], reached: 0 }]);
    expect([past.state.run.hp, Object.keys(carsOf(f, past.state)), pilesOf(f, past.state).discard.includes(f.cars[0]!)]).toEqual([f.s.run.hp, ["2"], true]);
    expect(told(f, edit(met.state, (es) => void (es.enc.player.block = 5), f.game))).toContain("saved");
  });

  it("two of them meet a hit each, and the third lands; one that saves for the `rest` of the turn meets every hit until your next turn", () => {
    const f = fight({ foes: [foe([[hit(9, 3)]])], cards: saves(), cars: ["steam_hammer", "steam_hammer"] });
    const s = ends(f).state;
    expect([carsOf(f, s), s.run.hp]).toEqual([{}, f.s.run.hp - 9]);
    const plus = fight({ foes: [foe([[hit(9, 3)]])], cards: saves(true), cars: ["steam_hammer", "steam_hammer"] });
    const next = ends(plus);
    expect([Object.keys(carsOf(plus, next.state)), next.state.run.hp]).toEqual([["2"], plus.s.run.hp]);
    // Its word is good for that turn alone: the other goes in the next.
    expect(carsOf(plus, ends(plus, next.state).state)).toEqual({});
  });

  it("one that can't be destroyed saves nobody: the hit goes on as if it were not there", () => {
    const f = fight({ foes: [foe([[hit(9)]])], cards: { ...saves(), buckshot: { coupled: [{ do: "while", what: "safe", who: "ahead" }] } }, cars: ["steam_hammer", "buckshot"] });
    const s = ends(f).state;
    expect([Object.keys(carsOf(f, s)), s.run.hp]).toEqual([["1", "2"], f.s.run.hp - 9]);
  });
});

describe("Straw Cow, coupled: however hard it's hit, this carriage takes all of it", () => {
  const straw = (to?: "hand"): Sides => ({ coupled: [{ do: "while", what: "takesAll", ...(to === undefined ? {} : { to }) }] });

  it("a 26 stops there, past the Block; upgraded, its card is back in the hand as the next turn starts", () => {
    const f = fight({ foes: [foe([[BACK(26)]])], cards: { steam_hammer: straw() }, cars: ["brace", "steam_hammer"], block: 4 });
    const next = ends(f);
    expect(next.said.daisy).toMatchObject({ n: f.s.run.hp, blocked: 4, byCars: 22 });
    expect([Object.keys(carsOf(f, next.state)), pilesOf(f, next.state).discard.includes(f.cars[1]!)]).toEqual([["1"], true]);
    const plus = fight({ foes: [foe([[BACK(26)]])], cards: { steam_hammer: straw("hand") }, cars: ["brace", "steam_hammer"] });
    const back = ends(plus).state;
    expect([back.run.hp, pilesOf(plus, back).hand.map((h) => h.uid).includes(plus.cars[1]!)]).toEqual([plus.s.run.hp, true]);
  });

  it("alone, a second hit on your back carriage finds nobody and lands on Daisy", () => {
    const f = fight({ foes: [foe([[BACK(26), BACK(6)]])], cards: { steam_hammer: straw() }, cars: ["brace", "steam_hammer"] });
    const s = ends(f).state;
    expect([Object.keys(carsOf(f, s)), s.run.hp]).toEqual([["1"], f.s.run.hp - 6]);
  });

  it("kept safe, it takes all of every hit and stays", () => {
    const f = fight({ foes: [foe([[BACK(26), BACK(6)]])], cards: { steam_hammer: straw() }, rules: [{ do: "while", what: "safe", who: "all" }], cars: ["steam_hammer"] });
    const s = ends(f).state;
    expect([Object.keys(carsOf(f, s)), s.run.hp]).toEqual([["1"], f.s.run.hp]);
  });
});

describe("Cowlossus: foes that name a carriage name this one. It isn't destroyed until it has taken 30.", () => {
  const colossus: Sides = { coupled: [{ do: "while", what: "decoy" }, { do: "while", what: "holds", n: 30 }] };
  const moves = [[FRONT(12), BACK(12)], [FRONT(12)]] as const;

  it("every hit on a carriage is its own, and the one that reaches 30 destroys it, the rest going on to Daisy", () => {
    const f = fight({ foes: [foe(moves)], cards: { steam_hammer: colossus }, cars: ["brace", "steam_hammer", "headbutt"] });
    const first = ends(f);
    expect(first.said.acts[0]!.hits.map((h) => h.cars.map((c) => [c.flatcar, c.n]))).toEqual([[[2, 12]], [[2, 12]]]);
    expect([Object.keys(carsOf(f, first.state)), first.state.run.hp]).toEqual([["1", "2", "3"], f.s.run.hp]);
    const second = ends(f, first.state).state;
    expect([Object.keys(carsOf(f, second)), second.run.hp]).toEqual([["1", "3"], f.s.run.hp - 6]);
    // The name means what it meant once it is gone.
    expect(Object.keys(carsOf(f, ends(f, second).state))).toEqual([]);
  });

  it("a boarding and a fire are its own too, and what names it is bracketed on the page; a foe's own carriage is not", () => {
    const f = fight({ foes: [foe([[word("board:rear")]]), foe([[word("light:front")]]), foe([[onCar(5, "car:mine")]])], cards: { steam_hammer: colossus }, cars: ["brace", "steam_hammer", "headbutt"] });
    const on = aboard(f, 1, 2);
    expect((seen(f.game, on).mech?.[TRAIN] as unknown as { readonly named: readonly number[] }).named).toEqual([1, 2]);
    const after = trainIn(ends(f, on).state, f.game);
    expect(after.boarders["2"]).toBe(uidOf(f, 0));
    expect(Object.keys(after.alight)).toEqual([String(f.cars[1])]);
  });

  it("laid this turn, it is named as the turn ends", () => {
    const f = fight({ foes: [foe([[BACK(12)]])], cards: { steam_hammer: colossus }, cars: ["brace"], hand: ["steam_hammer"] });
    const s = act(f.s, `mech:${TRAIN}:${layPayload({ card: f.hand[0]!, flatcar: 3 })}`, f.game).state;
    expect(Object.keys(carsOf(f, ends(f, s).state))).toEqual(["1", "3"]);
  });
});

describe("Iron Couplings: a carriage takes up to 20 of a hit, not 10", () => {
  it("a 26 leaves 6 for Daisy, and without them 16", () => {
    const foes = [foe([[BACK(26)]])];
    const f = fight({ foes, rules: [{ do: "while", what: "carHolds", n: 20 }], cars: ["brace"] });
    expect(ends(f).state.run.hp).toBe(f.s.run.hp - 6);
    const bare = fight({ foes, cars: ["brace"] });
    expect(ends(bare).state.run.hp).toBe(bare.s.run.hp - 16);
  });
});

describe("Sacred Cow", () => {
  it("coupled: the carriage ahead can't be boarded or destroyed; it takes its part of a hit and stays", () => {
    const sacred: Sides = { coupled: [{ do: "while", what: "safe", who: "ahead" }] };
    const f = fight({ foes: [foe([[FRONT(14)], [word("board:front")]])], cards: { steam_hammer: sacred }, cars: ["brace", "steam_hammer"] });
    const hitOnce = ends(f);
    expect(hitOnce.said.acts[0]!.hits[0]).toMatchObject({ cars: [{ flatcar: 1, n: 10 }], reached: 4 });
    expect([Object.keys(carsOf(f, hitOnce.state)), hitOnce.state.run.hp]).toEqual([["1", "2"], f.s.run.hp - 4]);
    // The nearest carriage that can be boarded is the cow's own.
    expect(trainIn(ends(f, hitOnce.state).state, f.game).boarders).toEqual({ "2": uidOf(f) });
  });

  it("played: until your next turn no carriage can be destroyed, and no foe can climb aboard, and with none to board nobody climbs", () => {
    const f = fight({ foes: [foe([[word("board:rear")]]), foe([[BACK(10)]])], cards: { steam_hammer: { played: [{ do: "while", what: "safe", who: "all", till: "nextTurn" }] } }, hand: ["steam_hammer"], cars: ["brace", "headbutt"] });
    const next = ends(f, plays(f, f.hand[0]!)).state;
    expect([Object.keys(carsOf(f, next)), trainIn(next, f.game).boarders]).toEqual([["1", "2"], {}]);
    const after = ends(f, next).state;
    expect(Object.keys(carsOf(f, after))).toEqual(["1"]);
  });
});

describe("The Lookout: you see each foe's next two moves", () => {
  it("the page shows two of them", () => {
    const f = fight({ foes: [foe([[hit(5)], [hit(7)]])], rules: [{ do: "while", what: "seeTwo" }] });
    expect((seen(f.game, f.s).mech?.[TRAIN] as unknown as { readonly seesTwo: boolean }).seesTwo).toBe(true);
  });

  // Regression (found as the page was joined, 2026-12-22): the train said two were seen and no page showed the second.
  it("the second is the move it makes once the turn is ended", () => {
    const f = fight({ foes: [foe([[hit(5)], [hit(7)]])], rules: [{ do: "while", what: "seeTwo" }] });
    expect(movesAfter(f.game, f.s)[String(uidOf(f, 0))]?.parts).toMatchObject([{ part: "hit", perHit: 7 }]);
    const next = observe(f.game, ends(f, f.s).state).screen;
    expect(next.view === "encounter" ? next.enemies[0]!.intent!.parts : null).toMatchObject([{ part: "hit", perHit: 7 }]);
  });
});

// ---- the foes' own --------------------------------------------------------------------------------------------------

describe("a Vulture is in the air: a card you play deals it half, rounded down, and your carriages all of theirs", () => {
  const cards: Readonly<Partial<Record<CardKey, Sides>>> = {
    steam_hammer: { cost: 0, played: [{ do: "hit", n: 9 }], coupled: [{ do: "hit", n: 9 }] },
    buckshot: { cost: 0, played: [{ do: "hit", n: 5, to: "all" }] },
    cowhand: { cost: 0, played: [{ do: "flag", n: 1 }] },
    whistle_stop: { cost: 0, played: [{ do: "on", hears: "foeHits", till: "nextTurn", then: [{ do: "hit", n: 9, to: "heard" }] }] },
  };
  const vulture = { data: { air: true } } as const;

  it("on its plate; the card's number is halved first, and a Flag makes that half again as much", () => {
    const f = fight({ foes: [foe([IDLE], vulture), foe([IDLE])], cards, hand: ["steam_hammer", "buckshot", "cowhand"], cars: ["steam_hammer"] });
    const up = uidOf(f, 0);
    expect(hpOf(f, plays(f, f.hand[0]!, f.s, up))).toBe(60 - 4);
    const wide = plays(f, f.hand[1]!);
    expect([hpOf(f, wide, 0), hpOf(f, wide, 1)]).toEqual([58, 55]);
    expect(hpOf(f, plays(f, f.hand[0]!, plays(f, f.hand[2]!, f.s, up), up))).toBe(60 - 6);
    expect(foeTraitsSay({ at: "ahead", air: true }, String)).toEqual(["It is in the air: a card you play deals it half its damage, rounded down. Your carriages hit it in full."]);
  });

  it("a carriage, what a card left behind, and a carriage that burns up hit it in full", () => {
    const f = fight({ foes: [foe([[hit(3)]], vulture)], cards, hand: ["whistle_stop"], cars: ["steam_hammer"] });
    // The answer to its hit, then the pass.
    expect(hpOf(f, ends(f, plays(f, f.hand[0]!)).state)).toBe(60 - 9 - 9);
    const burns = ends(f, alight(f, 0, 1));
    expect(burns.said.fire?.gone).toHaveLength(1);
    expect(hpOf(f, burns.state)).toBe(60 - 3);
  });
});

describe("the Fence pricks: each hit it takes costs Daisy 2 health, her Block no help", () => {
  const cards: Readonly<Partial<Record<CardKey, Sides>>> = { steam_hammer: { cost: 0, played: [{ do: "hit", n: 3, times: 3 }], coupled: [{ do: "hit", n: 4, times: 2 }] } };

  it("for each of a card's hits and a carriage's, the one that fells it too", () => {
    const f = fight({ foes: [foe([IDLE], { hp: 6, data: { pricks: 2 } }), foe([IDLE])], cards, hand: ["steam_hammer"], cars: ["steam_hammer"], block: 9 });
    const s = plays(f, f.hand[0]!, f.s, uidOf(f, 0));
    // Two hits fell it; the third lands on the other, which pricks nobody.
    expect([s.run.hp, hpOf(f, s, 1), blockOf(f, s)]).toEqual([f.s.run.hp - 4, 57, 9]);
    const pass = ends(f);
    expect(pass.said.daisy.own).toBe(4);
    expect(pass.state.run.hp).toBe(f.s.run.hp - 4);
    expect(foeTraitsSay({ at: "ahead", pricks: 2 }, String)).toEqual(["It pricks: each time you hit it, with a card or a carriage, you lose 2 health. Your Block doesn't stop it."]);
  });

  it("can fell her in the middle of a card, and the last foe's own prick costs nothing: the fight is won", () => {
    const f = fight({ foes: [foe([IDLE], { hp: 40, data: { pricks: 2 } })], cards, hand: ["steam_hammer"] });
    const weak = edit(f.s, (es) => void (es.run.hp = 4), f.game);
    const over = act(weak, `play:${f.hand[0]!}:e${uidOf(f)}`, f.game).state;
    expect([over.screen.screen, over.run.hp]).toEqual(["over", 0]);
    const last = fight({ foes: [foe([IDLE], { hp: 3, data: { pricks: 2 } })], cards, hand: ["steam_hammer"] });
    const won = act(last.s, `play:${last.hand[0]!}:e${uidOf(last)}`, last.game).state;
    expect([won.screen.screen === "encounter", won.run.hp]).toEqual([false, last.s.run.hp]);
  });
});

describe("Model Two: your front carriage for 32, and what it can't hold goes on into the next", () => {
  it("each carriage takes 10 in turn and is destroyed, and Daisy takes what is left; Block is met first", () => {
    const f = fight({ foes: [foe([[FRONT(32, true)]])], cars: ["brace", "headbutt", "brace"], block: 1 });
    const next = ends(f);
    expect(next.said.acts[0]!.hits).toEqual([{ struck: f.cars[0], amount: 32, none: 0, blocked: 1, cars: f.cars.map((card, i) => ({ card, flatcar: i + 1, n: 10 })), reached: 1 }]);
    expect([carsOf(f, next.state), next.state.run.hp]).toEqual([{}, f.s.run.hp - 1]);
  });

  it("stops at the first that takes it all, and a carriage kept safe takes its 10 and stays", () => {
    const cards: Readonly<Partial<Record<CardKey, Sides>>> = { steam_hammer: { coupled: [{ do: "while", what: "takesAll" }] }, buckshot: { coupled: [{ do: "while", what: "safe", who: "ahead" }] } };
    const f = fight({ foes: [foe([[FRONT(32, true)]])], cards, cars: ["brace", "steam_hammer", "headbutt"] });
    const s = ends(f).state;
    expect([Object.keys(carsOf(f, s)), s.run.hp]).toEqual([["3"], f.s.run.hp]);
    const g = fight({ foes: [foe([[FRONT(32, true)]])], cards, cars: ["brace", "buckshot"] });
    const t = ends(g).state;
    expect([Object.keys(carsOf(g, t)), t.run.hp]).toEqual([["1"], g.s.run.hp - 12]);
  });

  it("the Drag doesn't matter, nor a foe aboard; with no carriage it is Daisy's", () => {
    const f = fight({ foes: [foe([[FRONT(32, true)]]), foe([[drag(1)]])], cars: ["brace", "headbutt"] });
    const s = ends(f, edit(aboard(f, 1, 1), (_es, t) => void (t.drag = 2), f.game)).state;
    expect([carsOf(f, s), s.run.hp]).toEqual([{}, f.s.run.hp - 12]);
    const empty = fight({ foes: [foe([[FRONT(32, true)]])] });
    expect(ends(empty).state.run.hp).toBe(empty.s.run.hp - 32);
  });
});

// ---- where they meet ------------------------------------------------------------------------------------------------

describe("a foe's hit in company", () => {
  // Regression: what was left of a hit still landed on Daisy after the carriage it destroyed had won the fight.
  it("takes no health once what the carriage does as it goes has felled the last foe", () => {
    const blast: Sides = { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "hit", n: 9, to: "all" }] }] };
    const f = fight({ foes: [foe([[BACK(26)]], { hp: 9 })], cards: { steam_hammer: blast }, cars: ["steam_hammer"] });
    const next = ends(f);
    expect(next.said).toMatchObject({ won: true, daisy: { n: f.s.run.hp } });
    expect(next.state.run.hp).toBe(f.s.run.hp);
  });

  it("Block a carriage gives as it goes meets what is left of the hit", () => {
    const f = fight({ foes: [foe([[BACK(16)]])], cards: { steam_hammer: { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "block", n: 4 }] }] } }, cars: ["steam_hammer"] });
    const next = ends(f);
    expect(next.said.acts[0]!.hits[0]).toMatchObject({ amount: 16, blocked: 4, reached: 2 });
    expect(next.state.run.hp).toBe(f.s.run.hp - 2);
  });

  it("a carriage a chain activates counts the carriages that have gained Block in the pass under way", () => {
    const cards: Readonly<Partial<Record<CardKey, Sides>>> = { steam_hammer: { coupled: [{ do: "activate", who: "behind" }] }, buckshot: { coupled: [{ do: "block", n: 2 }, { do: "hit", n: 2, per: "blockCars" }] }, cowhand: { coupled: [{ do: "block", n: 1 }] } };
    const f = fight({ foes: [foe([IDLE])], cards, cars: ["cowhand", "steam_hammer", "buckshot"] });
    // Set off by the chain, then in its own turn: 2 carriages each time.
    expect(hpOf(f, ends(f).state)).toBe(60 - 4 - 4);
    // With two cows aboard, each number is 2 more.
    expect(hpOf(f, ends(f, cowed(f, 2, 2)).state)).toBe(60 - 8 - 8);
  });

  it("an alight carriage that burns up holds until it has gone, and is neither destroyed nor hit after", () => {
    const f = fight({ foes: [foe([[BACK(9)]])], cards: { steam_hammer: { coupled: [{ do: "while", what: "saves" }] } }, cars: ["steam_hammer"] });
    const s = ends(f, alight(f, 0, 1));
    expect([carsOf(f, s.state), s.state.run.hp, hpOf(f, s.state)]).toEqual([{}, f.s.run.hp - 9, 57]);
  });

  it("a foe aboard and Drag stop a carriage's activation, not what it holds", () => {
    const f = fight({ foes: [foe([[hit(9)]])], cards: { steam_hammer: { coupled: [{ do: "block", n: 5 }, { do: "while", what: "softer", n: 4 }] } }, cars: ["steam_hammer"] });
    const s = ends(f, aboard(f, 1)).state;
    expect([s.run.hp, blockOf(f, s)]).toEqual([f.s.run.hp - 5, 0]);
    expect(ends(f, edit(f.s, (_es, t) => void (t.drag = 1), f.game)).state.run.hp).toBe(f.s.run.hp - 5);
  });

  it("on an empty train nothing is counted, nothing kept safe, and every hit is Daisy's", () => {
    const wire: Act = { do: "on", hears: ["boarded", "struck"], till: "fight", then: [{ do: "hit", n: 7, to: "heard" }] };
    const f = fight({ foes: [foe([[BACK(5), word("board:rear")]])], cards: { steam_hammer: { played: [wire, { do: "hit", n: 3, per: "wallCars" }, { do: "while", what: "safe", who: "all", till: "fight" }] } }, hand: ["steam_hammer"] });
    const s = ends(f, plays(f, f.hand[0]!, f.s, uidOf(f))).state;
    expect([hpOf(f, s), s.run.hp, trainIn(s, f.game).boarders]).toEqual([60, f.s.run.hp - 5, {}]);
  });

  it("two turns running, what a hit wore off Cowlossus stays worn, and its card coupled again starts whole in the next fight only", () => {
    const f = fight({ foes: [foe([[BACK(16)]])], cards: { steam_hammer: { coupled: [{ do: "while", what: "holds", n: 30 }] } }, cars: ["steam_hammer"] });
    const once = ends(f).state;
    expect(trainIn(once, f.game).fight.worn).toEqual({ [String(f.cars[0])]: 16 });
    const twice = ends(f, once).state;
    expect([carsOf(f, twice), twice.run.hp]).toEqual([{}, f.s.run.hp - 2]);
  });
});

describe("the Block she still has as her turn starts", () => {
  const bed: Act = { do: "on", hears: "turnStart", when: { count: "blockLeft" }, then: [{ do: "draw", n: 2 }] };
  const hand = (f: Fight, s: GameState): number => pilesOf(f, s).hand.length;

  it("is what the foes left of it, asked as the turn starts, though none of it stays", () => {
    const night = (block: number, coupled: readonly Act[] = [bed]): Fight => fight({ foes: [foe([[hit(6)]])], cards: { steam_hammer: { coupled } }, cars: ["steam_hammer"], block });
    const [kept, spent] = [night(7), night(6)];
    const after = ends(kept).state;
    expect([hand(kept, after), blockOf(kept, after)]).toEqual([7, 0]);
    expect(hand(spent, ends(spent).state)).toBe(5);
    // The turn after, with none left, is not answered for the turn before.
    expect(hand(kept, ends(kept, after).state)).toBe(5);
    // As many as it was, and it says so.
    const each = night(9, [{ do: "on", hears: "turnStart", then: [{ do: "heat", n: 1, per: "blockLeft" }] }]);
    expect(trainIn(ends(each).state, each.game).heat).toBe(3);
  });

  it("is the same beside a carriage that keeps it or turns it into Heat", () => {
    for (const [what, block, heat] of [["keepBlock", 4, 0], ["blockToHeat", 0, 8]] as const) {
      const f = fight({ foes: [foe([[hit(6)]])], cards: { steam_hammer: { coupled: [bed] }, buckshot: { coupled: [what === "keepBlock" ? { do: "while", what } : { do: "while", what, n: 2 }] } }, cars: ["steam_hammer", "buckshot"], block: 10 });
      const { state } = ends(f);
      expect([hand(f, state), blockOf(f, state), trainIn(state, f.game).heat]).toEqual([7, block, heat]);
    }
  });
});
