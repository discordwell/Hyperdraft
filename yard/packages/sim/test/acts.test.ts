// What there was to do in a turn and which thing gave, saved, returned or denied an act of it (src/acts.ts), told from the
// engine's events in fights written by hand.

import { describe, expect, it } from "vitest";
import type { Action, CardId, CardUid, EncSim, EnemyUid, Game, GameState, Mechanic, Op, RelicDef, Sim } from "@yard/core";
import { actionId, cardId, caseId, cloneState, createLog, dealHit, drawCards, emitMech, enemyId, legalActions, newRun, observe, relicId, seed, startEncounter, step } from "@yard/core";
import type { Did, TurnRow } from "../src/acts.ts";
import { ActsRecord } from "../src/acts.ts";
import { THINGS, actsGame } from "./acts-game.ts";
import { cairn, fixture } from "./contract/fixture.ts";

const TURNS = 4;

/** `turns` turns of a fight with a deck of nothing but `cards`: each turn one of `play` is played where it can be (a list: one for each turn), then the turn ends. */
function fight(game: Game, o: { readonly cards: readonly string[]; readonly relics?: readonly string[]; readonly play?: string | readonly string[]; readonly at?: string; readonly turns?: number }): readonly TurnRow[] {
  const deck = o.cards.map((c) => ({ card: cardId(c) as CardId, upgraded: false }));
  const before: GameState = cloneState(newRun(game, { seed: seed(5), difficulty: "regular", deck, relics: (o.relics ?? []).map((r) => relicId(r)) }));
  before.run.hp = before.run.maxHp = 500;
  const begin = (sim: Sim): void => startEncounter(sim, { caseId: caseId(o.at ?? "g_ox"), soured: false, street: null });
  const record = new ActsRecord(game);
  record.opens(before, begin);
  let state = cloneState(before);
  begin({ game, state, log: createLog(false) });
  const act = (pick: (a: Action, s: GameState) => boolean): boolean => {
    const legal = legalActions(game, state).find((l) => pick(l.action, state));
    if (legal === undefined) return false;
    record.step(state, observe(game, state), legal.action);
    const next = step(game, state, legal.action, { events: false });
    if (!next.ok) throw new Error("refused");
    state = next.state;
    return true;
  };
  for (let turn = 0; turn < (o.turns ?? TURNS) && state.screen.screen === "encounter"; turn++) {
    const card = typeof o.play === "string" ? o.play : o.play?.[turn];
    if (card !== undefined) act((a, s) => a.t === "play" && s.run.deck[a.card]?.card === card);
    if (state.screen.screen === "encounter") act((a) => a.t === "endTurn");
  }
  return record.finish().turns.slice(0, o.turns ?? TURNS);
}

/** The game with this effect on a card of its own, in place of what the card did. */
function doing(game: Game, card: string, ...effect: Op[]): Game {
  const def = game.content.cards[cardId(card)]!;
  const face = { cost: 1, keywords: [], effect };
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [def.id]: { ...def, base: face, upgraded: face } as typeof def } } };
}
const chosen = { sel: "chosen" } as const;
const kill: Op = { op: "damage", amount: 500, times: 1, target: chosen };

const of = (rows: readonly TurnRow[], thing: string): (Did | undefined)[] => rows.map((r) => r.by?.[thing]);
const plank = Array.from({ length: 10 }, () => "a_plank");

describe("each kind of act a thing can do comes out in its own column", () => {
  const cases = [
    ["gives", { cards: plank, relics: ["a_cup"] }, { energy: 1 }, 0],
    ["saves", { cards: ["a_stove", "a_plank", "a_plank"], play: "a_stove" }, { self: 1 }, 1],
    ["returns", { cards: ["a_ball", "a_plank", "a_plank"], play: "a_ball" }, { back: 1 }, 0],
    ["denies", { cards: ["a_bell", "a_plank", "a_plank"], play: "a_bell" }, { held: 1 }, 0],
  ] as const;

  it.each(cases)("%s one a turn, and with its rule taken out none", (kind, how, did, from) => {
    const nothing = Array.from({ length: TURNS }, () => undefined);
    expect(of(fight(actsGame({ rules: true }), how), THINGS[kind])).toEqual(nothing.map((_, turn) => (turn < from ? undefined : did)));
    expect(of(fight(actsGame({ rules: false }), how), THINGS[kind])).toEqual(nothing);
  });

  it("a thing that does none of the four has nought", () => {
    expect(of(fight(actsGame({ rules: true }), { cards: plank, play: "a_plank" }), THINGS.none)).toEqual([undefined, undefined, undefined, undefined]);
  });
});

describe("a turn's own numbers", () => {
  const game = actsGame({ rules: true });

  it("what came, what was done, what was left, and that the foe's move was made", () => {
    // Four planks are left: two could be paid for, and this chassis takes two at the turn's end.
    const [first, second] = fight(game, { cards: plank, play: "a_plank" });
    expect(first).toMatchObject({ turn: 1, fresh: 5, kept: 0, back: 0, done: 1, self: 0, idle: 4, energy: { fresh: 3, kept: 0, back: 0, paid: 1, left: 2 }, foes: { meant: 1, did: 1, denied: { dead: 0, held: 0, other: 0 } }, did: ["a_plank"] });
    expect(second).toMatchObject({ turn: 2, fresh: 5, kept: 0 });
  });

  it("what goes on by itself is told of the turn as well as of the thing, and a foe held does not act", () => {
    expect(fight(game, { cards: ["a_stove", "a_plank"], play: "a_stove" }).map((r) => r.self)).toEqual([0, 1, 1, 1]);
    expect(fight(game, { cards: ["a_bell", "a_plank"], play: "a_bell" }).map((r) => r.foes)).toEqual(Array.from({ length: TURNS }, () => ({ meant: 1, did: 0, denied: { dead: 0, held: 1, other: 0 }, now: 0 })));
  });

  it("a card that came back is something more to do in the same turn", () => {
    expect(fight(game, { cards: ["a_ball", "a_plank"], play: "a_ball" }).map((r) => [r.fresh, r.back])).toEqual(Array.from({ length: TURNS }, () => [2, 1]));
  });

  it("a foe that fell is denied its move in the turn it fell and in each after it, shared among those that hurt it", () => {
    const rows = fight(doing(game, "a_ball", kill), { cards: ["a_ball", "a_plank"], play: "a_ball", at: "a_row" });
    expect(rows.map((r) => [r.foes.meant, r.foes.did, r.foes.denied.dead, r.foes.now])).toEqual([[3, 2, 1, 1], [3, 1, 2, 1], [3, 0, 3, 1]]);
    expect(of(rows, "card:a_ball")).toEqual([{ dead: 1 }, { dead: 2 }, { dead: 3 }]);
  });
});

describe("a foe's move that does not come, and what every turn has for nothing", () => {
  const game = actsGame({ rules: true });
  const foes = (rows: readonly TurnRow[]): unknown[] => rows.map((r) => [r.foes.meant, r.foes.did, r.foes.denied]);
  const none = { dead: 0, held: 0, other: 0 };

  it("a blow that finds nobody is denied; a move that does something besides is made", () => {
    const dodge: Mechanic = { id: "dodge", role: "risk", secondWay: false, writes: [], tuning: {}, rules: [], check: () => [], hooks: {}, beforeBlock: () => ({ pass: 0, block: false, amount: 0 }) };
    const nimble: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: dodge } } };
    // The Ox strikes, strikes, and then strikes and puts up Block.
    expect(foes(fight(nimble, { cards: plank, turns: 3 }))).toEqual([[1, 0, { ...none, other: 1 }], [1, 0, { ...none, other: 1 }], [1, 1, none]]);
  });

  it("what a foe bleeds goes on by itself for those that laid it, by what each laid, and so does its death", () => {
    const bleeds = (stacks: number): Op => ({ op: "applyStatus", status: "bleeding", stacks, target: chosen });
    const rows = fight(doing(doing(game, "a_ball", bleeds(9)), "a_bell", bleeds(24)), { cards: ["a_ball", "a_bell"], play: ["a_ball", "a_bell"], at: "a_row", turns: 2 });
    // The first rat of 22 or 23 loses 9, then 8 and 24 of its last 14: a quarter and three quarters of what lies on it are theirs.
    expect(rows[0]).toMatchObject({ self: 1, foes: { meant: 3, did: 3 }, by: { "card:a_ball": { self: 1 } } });
    expect(rows[1]).toMatchObject({ self: 1, foes: { meant: 3, did: 2, denied: { dead: 1 } } });
    const [ball, bell] = [rows[1]!.by!["card:a_ball"]!, rows[1]!.by!["card:a_bell"]!];
    expect([ball.self! + bell.self!, ball.dead! + bell.dead!]).toEqual([1, 1]);
    expect(ball.self).toBeCloseTo(9 / 33, 2);
  });

  it("energy and draw that a relic adds to every turn are its gifts", () => {
    const def = game.content.relics[relicId("a_cup")]!;
    const cup = { ...def, passives: { triggers: [], statics: [{ mod: "energyPerTurn", delta: 1 }, { mod: "drawPerTurn", delta: 1 }] } } as unknown as RelicDef;
    const rows = fight({ ...game, content: { ...game.content, relics: { ...game.content.relics, [cup.id]: cup } } }, { cards: plank, relics: ["a_cup"], turns: 2 });
    expect(rows.map((r) => [r.fresh, r.energy.fresh, r.by])).toEqual([[6, 4, { "relic:a_cup": { energy: 1, cards: 1 } }], [6, 4, { "relic:a_cup": { energy: 1, cards: 1 } }]]);
  });

  it("a foe that stands up again was denied its moves while it lay, and none after", () => {
    const rat = game.content.enemies[enemyId("m_rat")]!;
    const rises = (pattern = rat.pattern): Game => ({ ...game, content: { ...game.content, enemies: { ...game.content.enemies, [rat.id]: { ...rat, pattern, getsUp: { after: 1, healthBps: 5000 } } } } });
    const rows = (g: Game): unknown[] => foes(fight(doing(g, "a_ball", kill), { cards: ["a_ball", "a_plank"], play: ["a_ball"], at: "a_row" }));
    // It rises as the foes' second turn ends, and moves in the third.
    expect(rows(rises())).toEqual([[3, 2, { ...none, dead: 1 }], [3, 2, { ...none, dead: 1 }], [3, 3, none], [3, 3, none]]);
    // One that stands and rests by its own order means no move: it is not taken for dead.
    const rests = { ...rat.pattern.actions[0], id: actionId("hesitate"), effect: [] };
    expect(rows(rises({ actions: [rests], opener: [], then: { kind: "cycle", order: [rests.id] }, swaps: [] })).slice(1)).toEqual([[2, 1, { ...none, dead: 1 }], [1, 1, none], [1, 1, none]]);
  });
});

describe("a game that lays its cards at the turn's end, its module working through them", () => {
  // The cairn's stones are gone once worked. Here the one that `stands` strikes again at every turn's end after its own.
  const stands: { uid?: CardUid } = {};
  const again: Mechanic = {
    ...cairn,
    hooks: {
      ...cairn.hooks,
      turnEnd: (es, s, end) => {
        cairn.hooks.turnEnd!(es, s, end);
        const front = es.enc.enemies[0];
        if (stands.uid === undefined || front === undefined) return;
        emitMech(es, "cairn", "struck", 1, undefined, { card: stands.uid, block: 0, foe: front.uid });
        dealHit(es, { src: "card", card: stands.uid, attack: true }, { unit: "player" }, { unit: "enemy", uid: front.uid }, 1, true);
      },
    },
  };
  const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, defining: again } } };

  it("what the laid cards cost is paid of that turn's energy, and is not left over", () => {
    const costs: Mechanic = {
      ...cairn,
      hooks: {
        ...cairn.hooks,
        turnEnd: (es, s, end) => {
          es.enc.player.energy -= 2;
          es.log.emit({ e: "energy", delta: -2, after: es.enc.player.energy });
          cairn.hooks.turnEnd!(es, s, end);
        },
      },
    };
    const dear: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, defining: costs } } };
    const before = newRun(dear, { seed: seed(5), difficulty: "regular" });
    const begin = (sim: Sim): void => startEncounter(sim, { caseId: caseId("scaffold_first"), soured: false, street: null });
    const record = new ActsRecord(dear);
    record.opens(before, begin);
    const state = cloneState(before);
    begin({ game: dear, state, log: createLog(false) });
    if (state.screen.screen !== "encounter") throw new Error("the fight is over");
    const { hand } = state.screen.enc.piles;
    record.step(state, observe(dear, state), { t: "endTurn", payload: String(hand.find((h) => state.run.deck[h.uid]!.card.includes("strike"))!.uid) });
    const [one] = record.finish().turns;
    expect(one!.energy).toMatchObject({ paid: 2, left: one!.energy.fresh - 2 });
  });

  it("each card laid is an act, the harm it does is its own, and one that stands goes on by itself", () => {
    const before = newRun(game, { seed: seed(5), difficulty: "regular" });
    const begin = (sim: Sim): void => startEncounter(sim, { caseId: caseId("scaffold_first"), soured: false, street: null });
    const record = new ActsRecord(game);
    record.opens(before, begin);
    let state = cloneState(before);
    begin({ game, state, log: createLog(false) });
    const turn = (n: number): CardUid[] => {
      if (state.screen.screen !== "encounter") throw new Error("the fight is over");
      const strikes = state.screen.enc.piles.hand.map((h) => h.uid).filter((uid) => state.run.deck[uid]!.card.includes("strike")).slice(0, n);
      const action: Action = { t: "endTurn", payload: strikes.join(",") };
      record.step(state, observe(game, state), action);
      const next = step(game, state, action, { events: false });
      if (!next.ok) throw new Error("refused");
      state = next.state;
      return strikes;
    };
    const [first] = turn(1);
    stands.uid = first!;
    turn(0);
    const [one, two] = record.finish().turns;
    const strike = `card:${state.run.deck[first!]!.card}`;
    expect(one).toMatchObject({ done: 1, self: 0 });
    expect(one!.by).toBeUndefined();
    expect(two).toMatchObject({ done: 0, self: 1, by: { [strike]: { self: 1 } } });
  });
});

describe("a game whose laid cards go off again as each turn begins, under another word than the one that lays them", () => {
  it("each of those is the card's own work", () => {
    let stands: CardUid | undefined;
    const goesOff = (es: EncSim): void => {
      const front = es.enc.enemies[0];
      if (stands === undefined || front === undefined) return;
      emitMech(es, "cairn", "firing", 0, undefined, { card: stands, block: 0 });
      dealHit(es, { src: "card", card: stands, attack: true }, { unit: "player" }, { unit: "enemy", uid: front.uid }, 1, true);
    };
    const { turnStart, turnEnd } = cairn.hooks;
    const module: Mechanic = { ...cairn, hooks: { ...cairn.hooks, turnStart: (es, s) => (turnStart?.(es, s), goesOff(es)), turnEnd: (es, s, end) => (turnEnd!(es, s, end), goesOff(es)) } };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, defining: module } } };
    const before = newRun(game, { seed: seed(5), difficulty: "regular" });
    const begin = (sim: Sim): void => startEncounter(sim, { caseId: caseId("scaffold_first"), soured: false, street: null });
    const record = new ActsRecord(game);
    record.opens(before, begin);
    let state = cloneState(before);
    begin({ game, state, log: createLog(false) });
    for (const lays of [true, false]) {
      if (state.screen.screen !== "encounter") throw new Error("the fight is over");
      if (lays) stands = state.screen.enc.piles.hand.map((h) => h.uid).find((uid) => state.run.deck[uid]!.card.includes("strike"));
      const action: Action = { t: "endTurn", payload: lays ? `${stands}` : "" };
      record.step(state, observe(game, state), action);
      const next = step(game, state, action, { events: false });
      if (!next.ok) throw new Error("refused");
      state = next.state;
    }
    const [one, two] = record.finish().turns;
    expect([one!.self, two!.self]).toEqual([0, 1]);
    expect(two!.by).toEqual({ [`card:${state.run.deck[stands!]!.card}`]: { self: 1 } });
  });
});

describe("a relic that its game's module keeps, telling of it as a card is played", () => {
  const draws = (says: string): readonly TurnRow[] => {
    const module: Mechanic = {
      id: "till", role: "risk", secondWay: false, writes: [], tuning: {}, rules: [], check: () => [],
      hooks: {
        cardDone: (es, _s, card) => {
          emitMech(es, "till", "cup", 1, () => says, { card });
          drawCards(es, 1);
        },
      },
    };
    const plain = actsGame({ rules: false });
    const game: Game = { ...plain, rules: { ...plain.rules, mechanics: { ...plain.rules.mechanics, risk: module } } };
    return fight(game, { cards: plank, relics: ["a_cup"], play: "a_plank", turns: 1 });
  };

  it("the card it says it draws is its gift, not the played card's", () => {
    expect(of(draws("Cup: you draw a card."), "relic:a_cup")).toMatchObject([{ cards: 1 }]);
  });

  it("a draw it says nothing of stays with the played card", () => {
    expect(of(draws("Cup: you put up a bar."), "relic:a_cup")[0]?.cards).toBeUndefined();
  });
});

describe("what a module does with nobody's name on it, by its own words", () => {
  type Says = (es: EncSim, foe: EnemyUid, hit: () => void) => void;
  const relic = "hand_bell";
  /** One turn, with nothing laid, whose end hits the front foe for all it has. */
  const one = (says: Says): TurnRow => {
    const module: Mechanic = {
      ...cairn,
      hooks: {
        ...cairn.hooks,
        turnEnd: (es) => {
          const { uid, hp } = es.enc.enemies[0]!;
          says(es, uid, () => dealHit(es, { src: "module", id: "cairn", attack: false } as never, { unit: "player" }, { unit: "enemy", uid }, hp, true));
        },
      },
    };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, defining: module } } };
    const before = newRun(game, { seed: seed(5), difficulty: "regular" });
    const begin = (sim: Sim): void => startEncounter(sim, { caseId: caseId("scaffold_first"), soured: false, street: null });
    const record = new ActsRecord(game);
    record.opens(before, begin);
    const state = cloneState(before);
    begin({ game, state, log: createLog(false) });
    record.step(state, observe(game, state), { t: "endTurn", payload: "" });
    return record.finish().turns[0]!;
  };

  it("a relic named before the blow has the blow, and works by itself", () => {
    const row = one((es, foe, hit) => (emitMech(es, "cairn", "bell", 1, undefined, { relic: relicId(relic), foe }), hit()));
    expect(row).toMatchObject({ self: 1, by: { [`relic:${relic}`]: { dead: 1, self: 1 } } });
  });

  it("a relic named after the blow has it as well", () => {
    const row = one((es, foe, hit) => (hit(), emitMech(es, "cairn", "bell", 1, undefined, { relic: relicId(relic), foe })));
    expect(row.by).toMatchObject({ [`relic:${relic}`]: { dead: 1 } });
  });

  it("harm a rule does to the player is nothing that went on by itself for them", () => {
    const row = one((es) => dealHit(es, { src: "module", id: "cairn", attack: false } as never, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, { unit: "player" }, 1, true));
    expect(row.self).toBe(0);
  });

  it("a blow shared among cards is theirs by share, and nothing did it by itself", () => {
    let cards: string[] = [];
    const row = one((es, foe, hit) => {
      const [a, b] = es.enc.piles.hand.map((h) => h.uid);
      cards = [a!, b!].map((uid) => `card:${es.run.deck[uid]!.card}`);
      emitMech(es, "cairn", "landed", 1, undefined, { foe, shares: [{ card: a!, share: 3 }, { card: b!, share: 1 }] });
      hit();
    });
    const dead = cards.reduce((n, c) => n + (row.by?.[c]?.dead ?? 0) * (cards[0] === cards[1] ? 0.5 : 1), 0);
    expect(dead).toBe(1);
    expect(row.self).toBe(0);
  });
});
