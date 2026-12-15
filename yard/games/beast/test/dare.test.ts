// `dare`, beast's risk module (mechanics/dare/index.ts and judge.ts), on its fixture (helpers/dare-fixture.ts): the
// scaffold's pack under a stub cage that keeps this turn's doors as the cage does and shuts doors in the middle of a turn.
// The dare's promises of the plan (19, 20, and 21 at the module's level; bible/plan.ts `PROMISES`) are examples written
// as functions of the thing they hold, so each deliberate break runs the same example on a planted copy and is caught.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameEvent, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { legalActions, observe, riskWrote, wordsOf } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS } from "../../../packages/sim/src/index.ts";
import contractCheck, { contractFaults } from "../../../harness/checks/mechanic/contract.check.ts";
import { plan } from "../bible/plan.ts";
import { cardDefOf } from "../mechanics/cage/cards.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { DARE_COUNTS, GOLD_WORTH, betText, dare, dareNarrate, dareOf, dareTell, dareValue, owedText } from "../mechanics/dare/index.ts";
import { judge, judgeAll } from "../mechanics/dare/judge.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import type { DareRun, OpenDare, TurnMark } from "../mechanics/types.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import type { CaseKey, StubCage } from "./helpers/dare-fixture.ts";
import {
  BET_I_CAN, DOUBLE, DOUBLE_DARE, DUCK, HUNDRED, LAST_TO_LEAVE, SLAM, STEEL, STUNT_MAT, act, byBlock, cageIn, cageJson, dareIn, edit, fight, fixture, flat, herd,
  inHand, mechEvents, nextFight, owedIn, play, read, turn, withDareTuning, withHand, withRisk,
} from "./helpers/dare-fixture.ts";

const T = DARE_TUNING;
/** What a won dare of `bet` pays under the tuning: prize money for each head. */
const pays = (bet: number): number => T.paysPerHead * bet;

/** The dare's events, as `dare.ev:n`. */
const dareEvs = (events: readonly GameEvent[] | undefined): string[] => mechEvents(events ?? []).filter((e) => e.startsWith("dare."));
/** The dare's and the hits' events, in order: `dare.ev:n` and `hit:<target>:<amount>`. */
const billOf = (events: readonly GameEvent[] | undefined): string[] =>
  (events ?? []).flatMap((e) => (e.e === "mech" && e.by === DARE ? [`dare.${e.ev}:${e.n}`] : e.e === "hit" ? [`hit:${e.target.unit}:${e.amount}`] : []));
const endOf = (events: readonly EventBlock[], n: number) => byBlock(events, "endTurn")[`End of turn ${n}`];
const startOf = (events: readonly EventBlock[], n: number) => byBlock(events, "turnStart")[`Turn ${n}`];
const goldOf = (events: readonly GameEvent[] | undefined): number[] => (events ?? []).flatMap((e) => (e.e === "gold" ? [e.delta] : []));
/** The first event of a turn's start that bills or hits: the forfeit, where one lands first. */
const firstBill = (events: readonly GameEvent[] | undefined) => (events ?? []).find((e) => e.e === "hit" || e.e === "mech");
/** The dare's view of a fight. */
const viewOf = (s: GameState, game: Game = fixture): DareView => dare.observe!(read(s, game), dareIn(s, game) as unknown as Json) as unknown as DareView;

// ---------------------------------------------------------------------------------------------------------------------
// The examples, each a function of what it holds.

/**
 * Promise 19, its nine fights (20.2 and LN248), on the risk module `risk`. A dare is judged at the next door that shuts
 * after it is taken, held or not, in the middle of a turn or at its end; of two doors after it in one turn the first
 * judges it; a door shut before it never does; a burst before its door loses it; as the room clears it is judged by the
 * door that cleared it, before the case pays. Won, it pays prize money; lost, its forfeit is the first thing the next
 * turn does, or the next fight's first turn.
 */
function promise19(risk: Mechanic): void {
  const game = withRisk(risk);
  const at = (key: CaseKey, cards: readonly string[], inCage: number): GameState => herd(withHand(fight(key, { game }), cards, game), inCage, game);
  const playAll = (s: GameState, cards: readonly string[]): GameState => cards.reduce((st, c) => play(st, c, game).state, s);

  // 1. Met by a shut door: paid as that turn ends.
  {
    const r = turn(at("last", [LAST_TO_LEAVE, DUCK], 2), [LAST_TO_LEAVE], "press", game);
    expect(dareEvs(endOf(r.events, 1)), "met by a shut door").toEqual([`dare.won:${pays(2)}`]);
    expect(goldOf(endOf(r.events, 1))).toEqual([pays(2)]);
    expect(dareIn(r.state, game).open).toEqual([]);
  }

  // 2. Met by a held door.
  {
    const r = turn(at("last", [BET_I_CAN, DUCK], 3), [BET_I_CAN], "hold", game);
    expect(dareEvs(endOf(r.events, 1)), "met by a held door").toEqual([`dare.won:${pays(3)}`]);
  }

  // 3. Lost to a burst: its forfeit is the first thing the next turn does.
  {
    const r = turn(at("last", [BET_I_CAN, DUCK], 3), [BET_I_CAN], "press", game);
    expect(dareEvs(endOf(r.events, 1)), "lost to a burst").toEqual([`dare.lost:${T.forfeit}`]);
    expect(firstBill(startOf(r.events, 2)), "the next turn's first act").toMatchObject({ e: "mech", by: DARE, ev: "forfeit", n: T.forfeit });
    expect(billOf(startOf(r.events, 2)).slice(0, 2)).toEqual([`dare.forfeit:${T.forfeit}`, `hit:player:${T.forfeit}`]);
  }

  // 4. Met as the room clears at the turn's end: paid, and nothing owed.
  {
    const r = turn(at("pair", [LAST_TO_LEAVE, DUCK], 2), [LAST_TO_LEAVE], "press", game);
    expect(r.state.run.lastEncounter?.result).toBe("victory");
    expect(dareEvs(flat(r.events)), "met as the room clears").toEqual(["dare.taken:2", `dare.won:${pays(2)}`]);
    expect(owedIn(r.state).owed).toEqual([]);
  }

  // 5. Missed as it clears: owed, and its forfeit is the first thing the next fight does; that fight won, nothing is owed.
  {
    const won = turn(at("first", [LAST_TO_LEAVE, DUCK], 1), [LAST_TO_LEAVE], "press", game);
    expect(won.state.run.lastEncounter?.result).toBe("victory");
    expect(dareEvs(flat(won.events)), "missed as the room clears").toEqual(["dare.taken:2", `dare.owed:${T.forfeit}`]);
    expect(owedIn(won.state).owed, "owed as the room clears").toEqual([T.forfeit]);
    expect(risk.run!.carried!(game, won.state.run.mech![DARE]!)).toBe(`owes a forfeit: ${T.forfeit}`);
    const next = nextFight(won.state, "pair", game);
    expect(firstBill(startOf(next.events, 1)), "the next fight's first act").toMatchObject({ e: "mech", by: DARE, ev: "forfeit", n: T.forfeit });
    expect(next.state.run.hp).toBe(won.state.run.hp - T.forfeit);
    const after = turn(herd(withHand(next.state, [STEEL], game), 2, game), [STEEL], "press", game);
    expect(after.state.run.lastEncounter?.result).toBe("victory");
    expect(owedIn(after.state).owed).toEqual([]);
  }

  // 6. Met by Slam the Door on three in the middle of a turn; the turn's own door then shuts on one, and does not judge it.
  {
    const s = playAll(at("five", [BET_I_CAN, STEEL, SLAM, STEEL], 3), [BET_I_CAN, STEEL, SLAM]);
    expect(cageIn(s, game).marks).toEqual([{ kind: "door", heads: 3, held: false, mid: true }]);
    const r = turn(herd(s, 1, game), [STEEL], "press", game);
    expect(r.state.screen.screen).toBe("encounter");
    expect(dareEvs(endOf(r.events, 1)), "met by Slam the Door on three").toEqual([`dare.won:${pays(3)}`]);
  }

  // 7. Taken after Slam the Door in the same turn: that door does not judge it, and the turn's door of one loses it.
  {
    const s = playAll(at("five", [STEEL, SLAM, LAST_TO_LEAVE], 2), [STEEL, SLAM, LAST_TO_LEAVE]);
    const r = turn(herd(s, 1, game), [], "press", game);
    expect(dareEvs(endOf(r.events, 1)), "taken after Slam the Door").toEqual([`dare.lost:${T.forfeit}`]);
  }

  // 8. Lost to A Hundred Days' cell of one, though the turn's door then shuts on two.
  {
    const s = playAll(at("five", [LAST_TO_LEAVE, HUNDRED], 3), [LAST_TO_LEAVE, HUNDRED]);
    expect(cageIn(s, game).marks.map((m) => (m.kind === "door" ? m.heads : -1))).toEqual([1]);
    const r = turn(s, [], "press", game);
    expect(dareEvs(endOf(r.events, 1)), "lost to A Hundred Days' cell of one").toEqual([`dare.lost:${T.forfeit}`]);
  }

  // 9. A door in the middle of a turn that clears the room: one dare met by it and one lost to it, judged before the case
  // pays. No turn's end runs.
  {
    const s = playAll(at("pair", [LAST_TO_LEAVE, BET_I_CAN, SLAM], 2), [LAST_TO_LEAVE, BET_I_CAN]);
    const r = play(s, SLAM, game);
    const all = flat(r.events);
    expect(r.state.run.lastEncounter?.result).toBe("victory");
    expect(byBlock(r.events, "endTurn")).toEqual({});
    expect(dareEvs(all), "a door in the middle of a turn that clears the room").toEqual([`dare.won:${pays(2)}`, `dare.owed:${T.forfeit + T.step}`]);
    expect(goldOf(all)[0], "the dare is paid before the case pays").toBe(pays(2));
    expect(owedIn(r.state).owed).toEqual([T.forfeit + T.step]);
  }

  // LN249: Slam the Door on an empty cage judges nothing, and a dare open over three turns of empty cages is still open.
  {
    let s = playAll(withHand(fight("first", { game }), [LAST_TO_LEAVE, SLAM], game), [LAST_TO_LEAVE, SLAM]);
    expect(cageIn(s, game).marks).toEqual([]);
    for (let t = 1; t <= 3; t++) {
      const r = turn(s, [], "press", game);
      expect(dareEvs(flat(r.events)), `turn ${t}, the cage empty`).toEqual([]);
      s = r.state;
    }
    expect(dareIn(s, game).open.map((d) => d.bet)).toEqual([2]);
  }

  // LN249: Slam the Door on short bars shuts nothing and judges nothing; the held door after it judges the dare.
  {
    const s = playAll(at("last", [LAST_TO_LEAVE, SLAM], 3), [LAST_TO_LEAVE, SLAM]);
    expect(cageIn(s, game).marks).toEqual([]);
    const r = turn(s, [], "hold", game);
    expect(dareEvs(endOf(r.events, 1)), "the held door after a slam on short bars").toEqual([`dare.won:${pays(2)}`]);
  }
}

/**
 * 13.2, a dare carried into a later turn (T4 r2 verifier, finding 8): taken after a door slammed in the middle of a turn,
 * then carried over a turn that ends with the cage empty, it reads the next turn's marks from the first, so that turn's
 * door judges it.
 */
function carriedDare(risk: Mechanic): void {
  const game = withRisk(risk);
  const first = turn(herd(withHand(fight("five", { game }), [STEEL, SLAM, LAST_TO_LEAVE, DUCK], game), 2, game), [STEEL, SLAM, LAST_TO_LEAVE], "press", game);
  expect(dareEvs(flat(first.events)), "the slam before it and an empty cage judge nothing").toEqual(["dare.taken:2"]);
  const next = turn(herd(withHand(first.state, [STEEL, DUCK], game), 2, game), [STEEL], "press", game);
  expect(dareEvs(endOf(next.events, 2)), "carried, met by the next turn's door").toEqual([`dare.won:${pays(2)}`]);
}

/**
 * Promise 21 where the bars stand as a forfeit lands (T4 r2 verifier, finding 9): a dare lost to A Hundred Days, which
 * leaves the bars, in a turn that ends with the cage empty, so the bars stand at the next turn's start as its forfeit
 * lands. The engine's own L62 comparison runs on every member, and the bars are as they were.
 */
function promise21Standing(risk: Mechanic): void {
  const game = withRisk(risk);
  const lost = turn(herd(withHand(fight("five", { game }), [STEEL, LAST_TO_LEAVE, HUNDRED, DUCK], game), 1, game), [STEEL, LAST_TO_LEAVE, HUNDRED], "press", game);
  expect(dareEvs(endOf(lost.events, 1))).toEqual([`dare.lost:${T.forfeit}`]);
  const bars = cageIn(lost.state, game).bars;
  expect(bars, "bars stand into the next turn").toBeGreaterThan(0);
  expect(billOf(startOf(lost.events, 2)).slice(0, 2)).toEqual([`dare.forfeit:${T.forfeit}`, `hit:player:${T.forfeit}`]);
  expect(cageIn(lost.state, game).bars).toBe(bars);
}

/** Whether a card of this kind in the hand is a legal play. */
const playable = (s: GameState, card: string, game: Game): boolean => legalActions(game, s).some((l) => l.key === `play:${inHand(s, card, game)}`);

/**
 * Promise 20, on the game `game`: three dares in one turn raise their forfeits by the step and all three stay open, and
 * nothing refuses one; a deck with one Last to Leave, played every turn it is in hand behind a room it never shuts, takes
 * one bet in ten turns, because a dare card is used up.
 */
function promise20(game: Game): void {
  expect(game.rules.mechanics.risk?.canPlay, "nothing refuses a dare").toBeUndefined();
  let s = withHand(fight("last", { game }), [LAST_TO_LEAVE, BET_I_CAN, DOUBLE_DARE], game);
  for (const card of [LAST_TO_LEAVE, BET_I_CAN, DOUBLE_DARE]) {
    expect(playable(s, card, game)).toBe(true);
    s = play(s, card, game).state;
  }
  expect(dareIn(s, game).open.map((d) => d.forfeit), "three dares in one turn").toEqual([T.forfeit, T.forfeit + T.step, T.forfeit + 2 * T.step]);
  expect(DARE_COUNTS[0]!.read(read(s, game), dareIn(s, game) as unknown as Json)).toBe(3);

  const deck = [LAST_TO_LEAVE, ...Array.from({ length: 9 }, () => DUCK)];
  let h = fight("first", { game, deck });
  let bets = 0;
  for (let t = 0; t < 10 && h.screen.screen === "encounter"; t++) {
    for (let card = read(h, game).enc.piles.hand[0]; card !== undefined; card = read(h, game).enc.piles.hand[0]) {
      const r = act(h, `play:${card.uid}`, game);
      bets += dareEvs(flat(r.events)).filter((e) => e.startsWith("dare.taken")).length;
      h = r.state;
    }
    h = act(h, "endTurn:press", game).state;
  }
  expect(h.screen.screen).toBe("encounter");
  expect(bets, "one Last to Leave over ten turns").toBe(1);
}

/** Every member of `risk` the engine or a screen calls with a fight or a run, wrapped: the stub cage's state as JSON must be the same after it as before. */
function watched(risk: Mechanic, seen: Map<string, number>): Mechanic {
  const cageOf = (es: EncSim): string => JSON.stringify([es.enc.mech?.[CAGE] ?? null, es.run.mech?.[CAGE] ?? null]);
  const guard = <A extends unknown[], R>(name: string, f: (es: EncSim, ...a: A) => R) => (es: EncSim, ...a: A): R => {
    const before = cageOf(es);
    const out = f(es, ...a);
    expect(cageOf(es), `${name} wrote the cage's state`).toBe(before);
    seen.set(name, (seen.get(name) ?? 0) + 1);
    return out;
  };
  return {
    ...risk,
    init: guard("init", risk.init!),
    run: { ...risk.run!, close: guard("run.close", risk.run!.close) },
    hooks: { turnStart: guard("turnStart", risk.hooks.turnStart!), turnEnd: guard("turnEnd", risk.hooks.turnEnd!) },
    cardOp: { ...risk.cardOp!, apply: guard("cardOp", risk.cardOp!.apply) },
    ...(risk.cleared === undefined ? {} : { cleared: { ...risk.cleared, say: guard("cleared", risk.cleared.say) } }),
    value: guard("value", risk.value!),
    observe: guard("observe", risk.observe!),
  };
}

/**
 * Promise 21 at the module's level (13.3): a fight that takes dares, wins one (paid twice), loses one to the Stunt Mat
 * and one that lands, and clears the room by Slam the Door with one open; then the next fight, where what is owed lands.
 * The stub cage's fight and run state, as JSON, are the same after every member of the dare the engine calls as before,
 * and after its `value`, `observe` and run line at every state.
 */
function promise21(risk: Mechanic): void {
  const seen = new Map<string, number>();
  const game = withRisk(watched(risk, seen));
  const look = (s: GameState): void => {
    if (s.screen.screen !== "encounter") return;
    const es = read(s, game);
    const d = dareIn(s, game) as unknown as Json;
    const before = cageJson(s);
    game.rules.mechanics.risk!.value!(es, d, 1);
    game.rules.mechanics.risk!.observe!(es, d);
    risk.run!.carried!(game, s.run.mech![DARE]!, { es, s: d });
    observe(game, s);
    expect(cageJson(s), "a screen's read wrote the cage's state").toBe(before);
  };
  const turns: { readonly plays: readonly string[]; readonly inCage: number; readonly end: boolean }[] = [
    { plays: [LAST_TO_LEAVE], inCage: 2, end: true }, // met by a door of two, paid twice
    { plays: [BET_I_CAN], inCage: 1, end: true }, // lost to a door of one: the Stunt Mat takes it at the next turn's start
    { plays: [LAST_TO_LEAVE], inCage: 1, end: true }, // lost to a door of one: it lands
    { plays: [DOUBLE_DARE, STEEL, SLAM], inCage: 1, end: false }, // Slam the Door clears the room with a dare of three open: owed
  ];
  let s = fight("five", { game, relics: [STUNT_MAT, DOUBLE] });
  const told: string[] = [];
  for (const t of turns) {
    s = herd(withHand(s, [...t.plays, DUCK], game), t.inCage, game);
    look(s);
    for (const card of t.plays) {
      const p = play(s, card, game);
      told.push(...dareEvs(flat(p.events)));
      s = p.state;
      look(s);
    }
    if (!t.end) continue;
    const e = act(s, "endTurn:press", game);
    told.push(...dareEvs(flat(e.events)));
    s = e.state;
    look(s);
  }
  expect(s.run.lastEncounter?.result).toBe("victory");
  expect(new Set(told.map((e) => e.split(":")[0]))).toEqual(new Set(["dare.taken", "dare.won", "dare.lost", "dare.mat", "dare.forfeit", "dare.owed"]));
  const next = nextFight(s, "first", game);
  look(next.state);
  expect(dareEvs(flat(next.events))).toEqual([`dare.mat:${T.forfeit}`]);
  for (const member of ["init", "run.close", "turnStart", "turnEnd", "cardOp", "value", "observe"]) expect(seen.get(member) ?? 0, member).toBeGreaterThan(0);
  if (risk.cleared !== undefined) expect(seen.get("cleared") ?? 0, "cleared").toBeGreaterThan(0);
}

// ---------------------------------------------------------------------------------------------------------------------
// Planted copies of the dare, each a deliberate break.

/** A dare whose forfeits are forgiven as the room clears: the run owes nothing. */
const forgiving: Mechanic = { ...dare, run: { ...dare.run!, close: (es, s, r) => ({ ...(dare.run!.close(es, s, r) as object), owed: [] }) as unknown as Json } };

/** A dare judged by a door shut before it was taken: every dare reads the turn's marks from the first. */
const fromTheStart: Mechanic = {
  ...dare,
  cardOp: {
    ...dare.cardOp!,
    apply: (es, s, ev, n, a) => {
      dare.cardOp!.apply(es, s, ev, n, a);
      dareOf(s).open.at(-1)!.from = 0;
    },
  },
};

/**
 * A dare that hears only the turn's end (13.2 as first drafted): a door shut in the middle of a turn is not among the
 * marks it judges by. It reads `es` with those doors taken out of the cage's list, and writes nothing of the cage.
 */
const deafEs = (es: EncSim): EncSim => {
  const cage = es.enc.mech?.[CAGE] as unknown as StubCage | undefined;
  if (cage === undefined) return es;
  const marks = cage.marks.filter((m) => m.kind !== "door" || !m.mid);
  return { ...es, enc: { ...es.enc, mech: { ...es.enc.mech, [CAGE]: { ...cage, marks } as unknown as Json } } } as EncSim;
};
const deafToTheMiddle: Mechanic = {
  ...dare,
  hooks: { ...dare.hooks, turnEnd: (es, s, end) => dare.hooks.turnEnd!(deafEs(es), s, end) },
  run: { ...dare.run!, close: (es, s, r) => dare.run!.close(deafEs(es), s, r) },
};

/** G3 (LN248) as round 4 left it: a close that owes every dare still open, judging none. */
const missesTheClear: Mechanic = {
  ...dare,
  run:{ ...dare.run!, close: (_es, s, r) => (s === null ? r : ({ owed: [...dareOf(s).due, ...dareOf(s).open.map((x) => x.forfeit)] } satisfies DareRun)) },
};

/** v0.5's rule: a dare judged at the end of the turn after the one it was taken in, not by the next door. */
const nextTurn: Mechanic = {
  ...dare,
  cardOp: {
    ...dare.cardOp!,
    apply: (es, s, ev, n, a) => {
      dare.cardOp!.apply(es, s, ev, n, a);
      Object.assign(dareOf(s).open.at(-1)!, { by: es.enc.turn + 1 });
    },
  },
  hooks: {
    ...dare.hooks,
    turnEnd: (es, s, end) => {
      const d = dareOf(s);
      const later = d.open.filter((x) => (x as OpenDare & { readonly by: number }).by > es.enc.turn && es.enc.outcome === null);
      d.open = d.open.filter((x) => !later.includes(x));
      dare.hooks.turnEnd!(es, s, end);
      d.open.push(...later);
    },
  },
};

/** A dare that takes one bar off the cage as it bills. */
const barTaker: Mechanic = {
  ...dare,
  hooks: {
    ...dare.hooks,
    turnStart: (es, s) => {
      if (dareOf(s).due.length > 0) (es.enc.mech![CAGE] as unknown as StubCage).bars -= 1;
      dare.hooks.turnStart!(es, s);
    },
  },
};

/** A dare that keeps the place it noted in an earlier turn: a carried dare misses the next turn's first door. */
const fromKept: Mechanic = {
  ...dare,
  hooks: {
    ...dare.hooks,
    turnStart: (es, s) => {
      const places = dareOf(s).open.map((x) => x.from);
      dare.hooks.turnStart!(es, s);
      dareOf(s).open.forEach((x, i) => (x.from = places[i] ?? x.from));
    },
  },
};

/** A dare that takes one bar off the cage as it bills, only when one stands (the verifier's break `d-bill-bar`). */
const standingBarTaker: Mechanic = {
  ...dare,
  hooks: {
    ...dare.hooks,
    turnStart: (es, s) => {
      const c = es.enc.mech![CAGE] as unknown as StubCage;
      if (dareOf(s).due.length > 0 && c.bars > 0) c.bars -= 1;
      dare.hooks.turnStart!(es, s);
    },
  },
};

/** The fixture with Last to Leave not used up. */
const keptDare: Game = (() => {
  const card = cardDefOf("last_to_leave");
  const kept = { ...card, base: { ...card.base, keywords: [] }, upgraded: { ...card.upgraded, keywords: [] } };
  return { ...fixture, content: { ...fixture.content, cards: { ...fixture.content.cards, [card.id]: kept } } };
})();

// ---------------------------------------------------------------------------------------------------------------------

describe("judge: a dare is judged by the first of the turn's marks at its place or after it", () => {
  const door = (heads: number, mid = false): TurnMark => ({ kind: "door", heads, held: false, mid });
  const dareAt = (bet: number, from: number): OpenDare => ({ bet, forfeit: 7, pays: 5 * bet, card: 1, from });

  it("a door of at least its bet wins it, a smaller door or a burst loses it, and with no mark after it it stays open", () => {
    expect(judge(dareAt(2, 0), [door(2)])).toBe("won");
    expect(judge(dareAt(2, 0), [door(3)])).toBe("won");
    expect(judge(dareAt(2, 0), [door(1)])).toBe("lost");
    expect(judge(dareAt(2, 0), [{ kind: "burst", out: 3 }])).toBe("lost");
    expect(judge(dareAt(2, 0), [])).toBe("open");
  });

  it("of two doors after it the first judges it, and a door before its place never does", () => {
    expect(judge(dareAt(2, 0), [door(1, true), door(3)])).toBe("lost");
    expect(judge(dareAt(2, 0), [door(3, true), door(1)])).toBe("won");
    expect(judge(dareAt(2, 1), [door(3, true), door(1)])).toBe("lost");
    expect(judge(dareAt(2, 1), [door(3, true)])).toBe("open");
  });

  it("judgeAll keeps each list in the order taken", () => {
    const a = dareAt(1, 0);
    const b = dareAt(3, 0);
    const c = dareAt(2, 1);
    const d = dareAt(2, 0);
    expect(judgeAll([a, b, c, d], [door(2)])).toEqual({ won: [a, d], lost: [b], open: [c] });
  });
});

describe("promise 19: a dare is judged at the next door after it, in the middle of a turn or at its end, pays, or bills", () => {
  it("promise 19: met by a shut door, met by a held door, lost to a burst, met and missed as the room clears, met by Slam the Door, taken after it, lost to A Hundred Days, and a slammed door that clears the room", () => {
    promise19(dare);
  });

  it("the run's close judges a slammed door that clears the room as the fight closes, and pays it before the case pays (G3, LN248)", () => {
    const s = herd(withHand(fight("pair"), [LAST_TO_LEAVE, SLAM]), 2);
    const all = flat(play(play(s, LAST_TO_LEAVE).state, SLAM).events);
    const judged = all.findIndex((e) => e.e === "mech" && e.by === DARE && e.ev === "won");
    expect(judged).toBeGreaterThan(all.findIndex((e) => e.e === "encounterEnded"));
    const golds = all.flatMap((e, i) => (e.e === "gold" ? [i] : []));
    expect(golds.length, "the dare's pay and the case's").toBe(2);
    expect([judged < golds[0]!, goldOf(all)[0]]).toEqual([true, pays(2)]);
  });

  it("break: a forfeit forgiven at the win, caught by promise 19", () => {
    expect(() => promise19(forgiving)).toThrow(/owed as the room clears/);
  });

  it("break: a dare judged by a door that shut before it was taken, caught by promise 19", () => {
    expect(() => promise19(fromTheStart)).toThrow(/taken after Slam the Door/);
  });

  it("break: a door in the middle of a turn that the dare misses, caught by promise 19", () => {
    expect(() => promise19(deafToTheMiddle)).toThrow(/met by Slam the Door on three/);
    expect(() => promise19(missesTheClear)).toThrow(/a door in the middle of a turn that clears the room/);
  });

  it("break: a dare judged at the end of the next turn (v0.5's rule), caught by promise 19", () => {
    expect(() => promise19(nextTurn)).toThrow(/met by a shut door/);
  });

  it("13.2: a dare taken after a slammed door and carried over an empty cage is judged by the next turn's first door", () => {
    carriedDare(dare);
  });

  it("break: a carried dare that keeps the place it noted in an earlier turn, caught by 13.2's carried dare", () => {
    expect(() => carriedDare(fromKept)).toThrow(/carried, met by the next turn's door/);
  });

  it("a won dare pays twice under Double or Nothing, and the Stunt Mat takes the first forfeit of each fight", () => {
    const won = turn(herd(withHand(fight("last", { relics: [DOUBLE] }), [LAST_TO_LEAVE]), 2), [LAST_TO_LEAVE], "press");
    expect(goldOf(endOf(won.events, 1))).toEqual([2 * pays(2)]);

    const lose = (s: GameState) => turn(herd(withHand(s, [BET_I_CAN]), 1), [BET_I_CAN], "press");
    const first = lose(fight("five", { relics: [STUNT_MAT] }));
    expect(billOf(startOf(first.events, 2))).toEqual([`dare.mat:${T.forfeit}`]);
    const second = lose(first.state);
    expect(billOf(startOf(second.events, 3)).slice(0, 2)).toEqual([`dare.forfeit:${T.forfeit}`, `hit:player:${T.forfeit}`]);
  });
});

describe("promise 20: each dare open raises the next one's forfeit, nothing refuses a dare, and a dare card is used up", () => {
  it("promise 20: three dares in a turn at the forfeit and a step more for each still open; one Last to Leave over ten turns takes one bet", () => {
    promise20(fixture);
  });

  it("a dare a door has already judged this turn is not open, and a new dare's forfeit does not step over it", () => {
    let s = herd(withHand(fight("five"), [LAST_TO_LEAVE, SLAM, BET_I_CAN]), 2);
    s = play(play(s, LAST_TO_LEAVE).state, SLAM).state;
    expect(DARE_COUNTS[0]!.read(read(s), dareIn(s) as unknown as Json)).toBe(0);
    s = play(s, BET_I_CAN).state;
    expect(dareIn(s).open.map((d) => d.forfeit)).toEqual([T.forfeit, T.forfeit]);
  });

  it("break: a dare card that is not used up, caught by promise 20 and dare.check", () => {
    expect(() => promise20(keptDare)).toThrow(/one Last to Leave over ten turns/);
    const id = cardDefOf("last_to_leave").id;
    expect(dare.check(keptDare).map((f) => [f.code, f.path])).toEqual([["used-up", `cards.${id}.base`], ["used-up", `cards.${id}.upgraded`]]);
  });
});

describe("promise 21: the dare writes none of the cage's state", () => {
  it("promise 21: the stub cage's state is the same after every dare member, over a fight that takes, wins and loses dares and clears with one open", () => {
    promise21(dare);
  });

  it("break: a dare that takes a bar off the cage as it bills, caught by promise 21 and the engine's L62 comparison", () => {
    expect(() => promise21(barTaker)).toThrow(/turnStart wrote the cage's state/);
    // The engine's own comparison stops it with no watcher, as the forfeit lands at the next turn's start.
    const game = withRisk(barTaker);
    const s = herd(withHand(fight("five", { game }), [BET_I_CAN], game), 1, game);
    expect(() => turn(s, [BET_I_CAN], "press", game)).toThrow(riskWrote(DARE, CAGE, "turnStart", "", "").split(" (before")[0]!);
  });

  it("promise 21: a forfeit that lands while the bars stand takes none of them, under the engine's own L62 comparison", () => {
    promise21Standing(dare);
  });

  it("break: a dare that takes a bar as it bills only while one stands, caught by promise 21 where the bars stand", () => {
    expect(() => promise21Standing(standingBarTaker)).toThrow(riskWrote(DARE, CAGE, "turnStart", "", "").split(" (before")[0]!);
  });

  it("L62 by structure: the dare names nothing of the cage's among what it writes, and the contract finds no fault of the dare's", () => {
    expect(dare.writes).toEqual([DARE]);
    expect(contractFaults(fixture, plan).filter((f) => f.code.startsWith("mechanic.dare") || f.code === "mechanic.risk-writes")).toEqual([]);
  });

  it("mechanic.contract, its probe's walks under the engine's L62 guard included, passes on the dare's fixture", async () => {
    const ctx = { gameId: "dare-fixture", plan, root: fileURLToPath(new URL("../../../", import.meta.url)), stamp: {} as never, workers: 1, plant: null };
    const v = await contractCheck.run(withRisk(dare), ctx);
    expect(v.faults ?? []).toEqual([]);
    expect(v.state).toBe("pass");
  }, 60_000);
});

describe("dare.check: every dare card names one bet, is used up and tells the cage", () => {
  const ltl = cardDefOf("last_to_leave");
  type AnyOp = { readonly op: string; readonly id?: string; readonly ev?: string };
  const withCard = (card: unknown): Game => ({ ...fixture, content: { ...fixture.content, cards: { ...fixture.content.cards, [ltl.id]: card as never } } });
  const swap = (change: (op: AnyOp) => unknown) => withCard({ ...ltl, upgraded: { ...ltl.upgraded, effect: ltl.upgraded.effect.flatMap((op) => [change(op as unknown as AnyOp)].flat()) } });
  const isBet = (op: AnyOp): boolean => op.op === "mech" && op.id === DARE;
  const codes = (g: Game): string[] => dare.check(g).map((f) => f.code);

  it("the fixture's dare cards and tuning pass", () => {
    expect(dare.check(fixture)).toEqual([]);
  });

  it("break: a dare card with no bet, caught by dare.check and by mechanic.contract", () => {
    const g = withCard({ ...ltl, base: { ...ltl.base, effect: ltl.base.effect.filter((op) => !isBet(op as unknown as AnyOp)) } });
    expect(dare.check(g).map((f) => [f.code, f.path])).toEqual([["bet", `cards.${ltl.id}.base`]]);
    expect(contractFaults(g, plan).map((f) => f.code)).toContain("mechanic.dare.bet");
  });

  it("a bet on no whole number, two bets, a word the dare does not hear, no word to the cage, and a dare that pays nothing are faults", () => {
    expect(codes(swap((op) => (isBet(op) ? { ...op, n: 0 } : op)))).toEqual(["bet"]);
    expect(codes(swap((op) => (isBet(op) ? { ...op, n: 1.5 } : op)))).toEqual(["bet"]);
    expect(codes(swap((op) => (isBet(op) ? [op, op] : op)))).toEqual(["bet"]);
    expect(codes(swap((op) => (isBet(op) ? { ...op, ev: "double" } : op)))).toEqual(["word", "bet"]);
    expect(codes(swap((op) => (op.op === "mech" && op.id === CAGE && op.ev === "dared" ? [] : op)))).toEqual(["dared"]);
    expect(dare.check(withDareTuning(fixture, { paysPerHead: 0 })).map((f) => f.path)).toEqual(["tuning.mech.dare.paysPerHead"]);
  });
});

describe("the dare's worth at the leaf", () => {
  const value = (s: GameState, runWorth = 1): number => dareValue(read(s), dareIn(s), runWorth);

  it("a dollar is worth what the leaf prices an optional step's gold", () => {
    expect(GOLD_WORTH).toBe(EVAL_WEIGHTS.optionalGold);
  });

  it("a dare a door has met is worth its pay, times the run's worth; one it has lost costs its forfeit", () => {
    const taken = play(herd(withHand(fight("five", { relics: [DOUBLE] }), [LAST_TO_LEAVE, SLAM, HUNDRED]), 2), LAST_TO_LEAVE).state;
    const met = play(taken, SLAM).state;
    expect(value(met)).toBeCloseTo(2 * pays(2) * GOLD_WORTH, 9);
    expect(value(met, 3)).toBeCloseTo(3 * 2 * pays(2) * GOLD_WORTH, 9);
    expect(value(play(taken, HUNDRED).state, 3)).toBe(-T.forfeit);
  });

  // LN354 (T5 r7): the leaf is read after the turn's end with the cage empty, so a cage that holds as many as the bet
  // forgives nothing of the forfeit; it forgave half before, a term no leaf read.
  it("an open dare costs its forfeit whole, whatever a cage the turn's end has not judged holds; a forfeit booked costs it whole", () => {
    const taken = play(withHand(fight("five"), [LAST_TO_LEAVE]), LAST_TO_LEAVE).state;
    expect(value(taken)).toBe(-T.forfeit);
    expect(value(herd(taken, 1))).toBe(-T.forfeit);
    expect(value(herd(taken, 2))).toBe(-T.forfeit);
    expect(value(edit(taken, (es) => void dareOf(es.enc.mech![DARE]!).due.push(9)))).toBe(-T.forfeit - 9);
  });

  it("the Stunt Mat takes the first forfeit to land: this fight's while unspent, the next fight's at a won leaf", () => {
    const taken = play(withHand(fight("five", { relics: [STUNT_MAT] }), [LAST_TO_LEAVE]), LAST_TO_LEAVE).state;
    const booked = edit(taken, (es) => void (dareOf(es.enc.mech![DARE]!).due = [9, 4]));
    expect(value(booked)).toBe(-T.forfeit - 4);
    const spent = edit(booked, (es) => void (dareOf(es.enc.mech![DARE]!).mat = true));
    expect(value(spent)).toBe(-T.forfeit - 13);
    expect(value(edit(spent, (es) => void (es.enc.outcome = "victory")))).toBe(-T.forfeit - 4);
  });

  it("value reads and writes nothing else", () => {
    const s = herd(play(withHand(fight("five"), [LAST_TO_LEAVE]), LAST_TO_LEAVE).state, 2);
    const before = JSON.stringify(s);
    value(s, 2);
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe("the dare's count: the open dares (LN229, LN232)", () => {
  const count = DARE_COUNTS[0]!;
  const readIt = (s: GameState): number => count.read(read(s), dareIn(s) as unknown as Json) as number;
  const setIt = (s: GameState, n: number): GameState => edit(s, (es) => count.set(es, es.enc.mech![DARE]!, n));

  it("it is the module's one count, on the fight, said as a player would say it, and no core mechanic's", () => {
    expect(dare.counts).toBe(DARE_COUNTS);
    expect(DARE_COUNTS.map((c) => [c.id, c.on, c.mechanic])).toEqual([["dares", "fight", undefined]]);
    expect(count.says).toMatch(/money/i);
    // Judged as the turn ends, where the engine reads its cost (T5 r5: it claimed the next turn's start, and play showed
    // it at the turn's end).
    expect(count.claims).toEqual({ raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "pays", when: "turn-end" }, { move: "costs", when: "turn-end" }] });
  });

  it("a dare card raises it, and the door that judges a dare lowers it at the turn's end", () => {
    const s0 = herd(withHand(fight("five"), [LAST_TO_LEAVE, DUCK]), 1);
    expect(readIt(s0)).toBe(0);
    const s1 = play(s0, LAST_TO_LEAVE).state;
    expect(readIt(s1)).toBe(1);
    expect(readIt(act(s1, "endTurn:press").state)).toBe(0);
  });

  it("set: taken away, the forfeit its dare would have billed does not land at the next turn's start; raised, a dare like the last is taken now", () => {
    const s = play(herd(withHand(fight("five"), [LAST_TO_LEAVE, DUCK]), 1), LAST_TO_LEAVE).state;
    expect(billOf(startOf(act(s, "endTurn:press").events, 2)).slice(0, 1)).toEqual([`dare.forfeit:${T.forfeit}`]);
    expect(billOf(startOf(act(setIt(s, 0), "endTurn:press").events, 2)).filter((e) => e.startsWith("dare."))).toEqual([]);
    const raised = setIt(s, 3);
    expect(readIt(raised)).toBe(3);
    expect(dareIn(raised).open.map((d) => [d.bet, d.forfeit])).toEqual([[2, T.forfeit], [2, T.forfeit + T.step], [2, T.forfeit + 2 * T.step]]);
  });
});

describe("the dare's view, its words and its run line", () => {
  const lines = (s: GameState): readonly string[] => dareNarrate(viewOf(s), wordsOf(fixture));

  it("the screen lists each dare with its bet, its pay and its forfeit, then what a door in the middle of the turn made of it", () => {
    const taken = play(herd(withHand(fight("five", { relics: [STUNT_MAT] }), [LAST_TO_LEAVE, SLAM, HUNDRED]), 2), LAST_TO_LEAVE).state;
    expect(lines(taken)).toEqual([
      `Dare: the next door shuts on two or more. Won, it pays ${pays(2)} prize money. Lost, a forfeit of ${T.forfeit} health.`,
      "The Stunt Mat takes the first forfeit this fight.",
    ]);
    expect(lines(play(taken, SLAM).state)).toEqual([`Dare met: it pays ${pays(2)} prize money as the turn ends.`, "The Stunt Mat takes the first forfeit this fight."]);
    expect(lines(play(taken, HUNDRED).state)[0]).toBe(`Dare lost: a forfeit of ${T.forfeit} health lands at the start of next turn.`);
    const screen = observe(fixture, taken).screen as unknown as { readonly mechLines?: readonly string[] };
    expect(screen.mechLines ?? []).toEqual(expect.arrayContaining([lines(taken)[0]]));
  });

  it("a forfeit booked is told until it lands, and the Stunt Mat is told only while a dare is open or a forfeit due", () => {
    const words = wordsOf(fixture);
    expect(dareNarrate({ open: [], due: [7], mat: null } satisfies DareView as unknown as Json, words)).toEqual(["A forfeit of 7 health lands at the start of next turn."]);
    // T5 r9, looker-first-timer F5: spent, the Stunt Mat says so while a forfeit can land.
    expect(dareNarrate({ open: [], due: [7], mat: false } satisfies DareView as unknown as Json, words)).toEqual(["A forfeit of 7 health lands at the start of next turn.", "The Stunt Mat is spent: it took this fight's first forfeit."]);
    expect(dareNarrate({ open: [], due: [], mat: true } satisfies DareView as unknown as Json, words)).toEqual([]);
  });

  it("its lines in the narration, each naming the forfeit's unit, the money told once, by the chassis", () => {
    const tell = (ev: string, n: number) => dareTell({ by: DARE, ev, n });
    expect([tell("taken", 2), tell("won", 10), tell("lost", 7), tell("owed", 7), tell("forfeit", 7), tell("mat", 7)]).toEqual([
      "Dare: the next door shuts on two or more.",
      "Dare won.",
      "Dare lost: a forfeit of 7 health lands at the start of next turn.",
      "Dare lost as the room clears: a forfeit of 7 health is owed at the next fight.",
      "The forfeit lands.",
      "The Stunt Mat takes the forfeit of 7 health, and is spent for this fight.",
    ]);
    expect(dareTell({ by: CAGE, ev: "shut", n: 2 })).toBeNull();
    const twice = turn(herd(withHand(fight("last", { relics: [DOUBLE] }), [LAST_TO_LEAVE]), 2), [LAST_TO_LEAVE], "press");
    const told = flat(twice.events).flatMap((e) => (e.e === "mech" && e.by === DARE && e.ev === "won" ? [e.told] : []));
    expect(told).toEqual(["Dare won, and Double or Nothing pays it twice."]);
  });

  it("the run line says what is owed between fights, and nothing in a fight, where the debt has landed or is told", () => {
    const r = (owed: number[]): Json => ({ owed }) satisfies DareRun;
    expect([owedText(null), owedText({ owed: [] }), owedText({ owed: [7] }), owedText({ owed: [7, 10] })]).toEqual([null, null, "owes a forfeit: 7", "owes 2 forfeits: 7 and 10"]);
    const s = fight("first");
    expect(dare.run!.carried!(fixture, r([7]))).toBe("owes a forfeit: 7");
    expect(dare.run!.carried!(fixture, r([7]), { es: read(s), s: dareIn(s) as unknown as Json })).toBeNull();
  });

  it("a card's bet says its stakes before it is played: the head count, the pay, the forfeit and its step; the rules one an entry", () => {
    const said = (noun: (n: number) => string) => `1 ${noun(1)}`;
    expect(betText("bet", 2, said)).toBe(`dare: the next door shuts on two or more, for ${pays(2)} prize money, or lose ${T.forfeit} health, ${T.step} more for each dare open`);
    expect(betText("bet", { per: "x", n: 1 } as never, said)).toMatch(/^dare: the next door shuts on 1 thing or more, for 5 prize money a head/);
    expect(dare.rules.map((x) => x.id)).toEqual(["dare.bet", "dare.door", "dare.burst", "dare.won", "dare.lost", "dare.step", "dare.cleared", "dare.cage"]);
  });
});
