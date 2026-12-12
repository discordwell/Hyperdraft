// `dare`, beast's risk module (mechanics/dare/index.ts), on its fixture (helpers/dare-fixture.ts): the scaffold's pack
// under a stand-in pen whose payload names the door it shuts. The dare's promises of the plan (16, 17, and 18 at the
// module's level) are examples written as functions of the risk module, so each deliberate break runs the same example
// on a planted copy and is caught.

import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameEvent, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { cardText, legalActions, mechValue, observe, riskWrote, wordsOf } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS } from "../../../packages/sim/src/index.ts";
import { contractFaults } from "../../../harness/checks/mechanic/contract.check.ts";
import { plan } from "../bible/plan.ts";
import { GOLD_WORTH, NEAR_OFF, PLEASER, betText, biggestShut, dare, dareTell, owedText } from "../mechanics/dare/index.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import { cardDefOf } from "../mechanics/pen/cards.ts";
import type { DareRun, DareState } from "../mechanics/types.ts";
import { DARE, PEN } from "../mechanics/types.ts";
import type { StubPen } from "./helpers/dare-fixture.ts";
import {
  BET_I_CAN, DOUBLE, DUCK, LAST_TO_LEAVE, PLEASER_RELIC, STUNT_MAT, act, byBlock, dareIn, edit, fight, fixture, flat, inHand, mechEvents, nextFight, owedIn, read, turn,
  withDareTuning, withHand, withRisk,
} from "./helpers/dare-fixture.ts";

const T = DARE_TUNING;
/** What a won dare of `bet` pays under the tuning: gold for each head. */
const pays = (bet: number): number => T.paysPerHead * bet;

/** The dare's events of a block, as `dare.ev:n`. */
const dareEvs = (events: readonly GameEvent[] | undefined): string[] => mechEvents(events ?? []).filter((e) => e.startsWith("dare."));
/** The dare's and the hits' events of a block, in order: `dare.ev:n` and `hit:<target>:<amount>`. */
const billOf = (events: readonly GameEvent[] | undefined): string[] =>
  (events ?? []).flatMap((e) => (e.e === "mech" && e.by === DARE ? [`dare.${e.ev}:${e.n}`] : e.e === "hit" ? [`hit:${e.target.unit}:${e.amount}`] : []));
const endOf = (events: readonly EventBlock[], n: number) => byBlock(events, "endTurn")[`End of turn ${n}`];
const startOf = (events: readonly EventBlock[], n: number) => byBlock(events, "turnStart")[`Turn ${n}`];
const goldOf = (events: readonly GameEvent[] | undefined): number[] => (events ?? []).flatMap((e) => (e.e === "gold" ? [e.delta] : []));

// ---------------------------------------------------------------------------------------------------------------------
// The examples, each a function of the risk module it holds.

/**
 * Promise 16, four fights. Met: a dare of two taken on turn 1, the door shut on two at that turn's press; it is judged
 * and paid at the end of turn 2, and nothing lands after. Missed: two doors of one each do not meet a bet of two; its
 * forfeit lands at the start of turn 3, the first thing that turn. Met as the room clears: paid at once. Missed as it
 * clears: owed, and the next fight's first event is its forfeit; that fight won, nothing is owed.
 */
function promise16(risk: Mechanic): void {
  const game = withRisk(risk);
  const bet = 2;

  // Met.
  {
    const t1 = turn(withHand(fight("last", { game }), [BET_I_CAN], game), [BET_I_CAN], "shut:2", game);
    expect(dareEvs(endOf(t1.events, 1))).toEqual([]);
    expect(dareIn(t1.state, game).open.map((d) => d.bet)).toEqual([bet]);
    const t2 = turn(t1.state, [], "hold", game);
    expect(dareEvs(endOf(t2.events, 2))).toEqual([`dare.won:${pays(bet)}`]);
    expect(goldOf(endOf(t2.events, 2))).toEqual([pays(bet)]);
    expect(t2.state.run.gold).toBe(t1.state.run.gold + pays(bet));
    expect(billOf(startOf(t2.events, 3)).filter((e) => e.startsWith("dare."))).toEqual([]);
  }

  // Missed: the door shut on one, then on one again.
  {
    const t1 = turn(withHand(fight("last", { game }), [BET_I_CAN], game), [BET_I_CAN], "shut:1", game);
    const t2 = turn(t1.state, [], "shut:1", game);
    expect(dareEvs(endOf(t2.events, 2))).toEqual([`dare.lost:${T.forfeit}`]);
    expect(billOf(startOf(t1.events, 2))).toEqual([]);
    const start3 = startOf(t2.events, 3)!;
    expect(start3[0]?.e).toBe("turnStarted");
    expect(billOf(start3).slice(0, 2)).toEqual([`dare.forfeit:${T.forfeit}`, `hit:player:${T.forfeit}`]);
    expect(start3.findIndex((e) => e.e === "mech")).toBe(1);
  }

  // Met as the room clears.
  {
    const won = turn(withHand(fight("pair", { game }), [BET_I_CAN], game), [BET_I_CAN], "shut:2", game);
    expect(won.state.run.lastEncounter?.result).toBe("victory");
    expect(dareEvs(endOf(won.events, 1))).toEqual([`dare.won:${pays(bet)}`]);
    expect(goldOf(endOf(won.events, 1))).toEqual([pays(bet)]);
    expect(owedIn(won.state).owed).toEqual([]);
  }

  // Missed as it clears.
  {
    const won = turn(withHand(fight("first", { game }), [BET_I_CAN], game), [BET_I_CAN], "shut:1", game);
    expect(won.state.run.lastEncounter?.result).toBe("victory");
    expect(dareEvs(endOf(won.events, 1))).toEqual([`dare.owed:${T.forfeit}`]);
    expect(owedIn(won.state).owed).toEqual([T.forfeit]);
    expect(risk.run!.carried!(game, won.state.run.mech![DARE]!)).toBe(`owes a forfeit: ${T.forfeit}`);
    const next = nextFight(won.state, "pair", game);
    const all = flat(next.events);
    const firstBill = all.findIndex((e) => e.e === "hit" || (e.e === "mech" && e.by === DARE));
    expect(billOf(all.slice(firstBill, firstBill + 2))).toEqual([`dare.forfeit:${T.forfeit}`, `hit:player:${T.forfeit}`]);
    expect(startOf(next.events, 1)!.findIndex((e) => e.e === "mech")).toBe(1);
    expect(next.state.run.hp).toBe(won.state.run.hp - T.forfeit);
    const after = turn(next.state, [], "shut:2", game);
    expect(after.state.run.lastEncounter?.result).toBe("victory");
    expect(owedIn(after.state).owed).toEqual([]);
  }
}

/**
 * Promise 17: three dares taken in one turn carry forfeits of the forfeit, then a step more for each dare already
 * open; the next turn, one taken while those three are open carries three steps. Nothing refuses one: the dare has no
 * `canPlay`, and each dare card in hand is a legal play however many are open.
 */
function promise17(risk: Mechanic): void {
  const game = withRisk(risk);
  expect(risk.canPlay).toBeUndefined();
  let s = withHand(fight("last", { game }), [BET_I_CAN, LAST_TO_LEAVE, BET_I_CAN, LAST_TO_LEAVE], game);
  for (const card of [BET_I_CAN, LAST_TO_LEAVE, BET_I_CAN]) s = act(s, `play:${inHand(s, card, game)}`, game).state;
  expect(dareIn(s, game).open.map((d) => d.forfeit)).toEqual([T.forfeit, T.forfeit + T.step, T.forfeit + 2 * T.step]);
  const last = read(s, game).enc.piles.hand[0]!.uid;
  expect(legalActions(game, s).map((l) => l.key)).toContain(`play:${last}`);
  const t2 = withHand(act(s, "endTurn:hold", game).state, [LAST_TO_LEAVE], game);
  expect(dareIn(t2, game).open).toHaveLength(3);
  const s2 = act(t2, `play:${read(t2, game).enc.piles.hand[0]!.uid}`, game).state;
  expect(dareIn(s2, game).open.at(-1)?.forfeit).toBe(T.forfeit + 3 * T.step);
}

/** Every member of `risk` that is given a fight or a run, wrapped: the stand-in pen's state as JSON must be the same after it as before. */
function watched(risk: Mechanic, seen: Map<string, number>): Mechanic {
  const penOf = (es: EncSim): string => JSON.stringify([es.enc.mech?.[PEN] ?? null, es.run.mech?.[PEN] ?? null]);
  const guard = <A extends unknown[], R>(name: string, f: (es: EncSim, ...a: A) => R) => (es: EncSim, ...a: A): R => {
    const before = penOf(es);
    const out = f(es, ...a);
    expect(penOf(es), `${name} wrote the pen's state`).toBe(before);
    seen.set(name, (seen.get(name) ?? 0) + 1);
    return out;
  };
  return {
    ...risk,
    init: guard("init", risk.init!),
    run: { ...risk.run!, close: guard("run.close", risk.run!.close) },
    hooks: { turnStart: guard("turnStart", risk.hooks.turnStart!), turnEnd: guard("turnEnd", risk.hooks.turnEnd!) },
    cardOp: { ...risk.cardOp!, apply: guard("cardOp", risk.cardOp!.apply) },
    value: guard("value", risk.value!),
    observe: guard("observe", risk.observe!),
  };
}

/**
 * Promise 18 at the module's level: a fight that takes dares, wins two (paid twice), loses one to the Stunt Mat and two
 * that land, frightens the room for open dares, and clears the room with one open; then the next fight, where what is
 * owed lands. The stand-in pen's fight and run state, as JSON, are the same after every member of the dare the engine
 * calls as before, and after its `value` and `observe` at every state.
 */
function promise18(risk: Mechanic): void {
  const seen = new Map<string, number>();
  const game = withRisk(watched(risk, seen));
  const look = (s: GameState): void => {
    if (s.screen.screen !== "encounter") return;
    mechValue(read(s, game));
    observe(game, s);
  };
  let s = fight("last", { game, relics: [STUNT_MAT, DOUBLE, PLEASER_RELIC] });
  const turns: [readonly string[], string][] = [
    [[BET_I_CAN, LAST_TO_LEAVE], "shut:2"], // two dares, both met at once
    [[BET_I_CAN], "hold"], // both judged and paid twice; a third taken
    [[], "hold"], // the third lost: the Stunt Mat takes it at turn 4's start
    [[BET_I_CAN, LAST_TO_LEAVE], "hold"],
    [[], "hold"], // both lost: they land at turn 6's start
    [[BET_I_CAN], "shut:1"], // the room clears with a dare of two open: owed
  ];
  const told: string[] = [];
  for (const [plays, payload] of turns) {
    s = withHand(s, [...plays, DUCK], game);
    look(s);
    const r = turn(s, plays, payload, game);
    told.push(...mechEvents(r.events).filter((e) => e.startsWith("dare.")));
    s = r.state;
    look(s);
  }
  expect(s.run.lastEncounter?.result).toBe("victory");
  expect(new Set(told.map((e) => e.split(":")[0]))).toEqual(new Set(["dare.taken", "dare.won", "dare.lost", "dare.mat", "dare.forfeit", "dare.owed"]));
  const next = nextFight(s, "first", game);
  look(next.state);
  expect(mechEvents(next.events).filter((e) => e.startsWith("dare."))).toEqual([`dare.mat:${T.forfeit}`]);
  for (const member of ["init", "run.close", "turnStart", "turnEnd", "cardOp", "value", "observe"]) expect(seen.get(member) ?? 0, member).toBeGreaterThan(0);
}

// ---------------------------------------------------------------------------------------------------------------------
// Planted copies of the dare, one a deliberate break.

/** A dare whose forfeits are forgiven as the room clears: the run owes nothing. */
const forgiving: Mechanic = { ...dare, run: { ...dare.run!, close: (_es, _s, r) => ({ ...(r as object), owed: [] }) as unknown as Json } };

/** A dare that takes one bar off the pen as it bills. */
const barTaker: Mechanic = {
  ...dare,
  hooks: {
    ...dare.hooks,
    turnStart: (es, s) => {
      if ((s as unknown as DareState).due.some((x) => x.at <= es.enc.turn)) (es.enc.mech![PEN] as unknown as StubPen).bars -= 1;
      dare.hooks.turnStart!(es, s);
    },
  },
};

/** sim.py's reading: a dare met by the heads caught since it was taken, summed over the doors, not by one door. */
const summing: Mechanic = {
  ...dare,
  hooks: {
    ...dare.hooks,
    turnEnd: (es, s, end) => {
      // The dare judges a dare due now on the larger of the last press and this one; the sum of the two makes it sim.py's.
      (s as unknown as DareState).bestShut += biggestShut(end.heard);
      dare.hooks.turnEnd!(es, s, end);
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------------

describe("promise 16: a dare names its bet, is judged at the end of the next turn or as the room clears, pays, or bills", () => {
  it("promise 16: met; missed; met as the room clears; missed as it clears, whose forfeit is the next fight's first event", () => {
    promise16(dare);
  });

  it("break: a forfeit forgiven at the win, caught by promise 16", () => {
    expect(() => promise16(forgiving)).toThrow();
  });

  it("the door shuts on two at once: sim.py's reading, two doors of one meeting a bet of two, fails promise 16", () => {
    expect(() => promise16(summing)).toThrow();
  });

  it("each card names its own bet, in the Beast's voice, rendered from its data", () => {
    const said = (noun: (n: number) => string) => `1 ${noun(1)}`;
    expect(betText("bet", 2, said)).toBe("dare: shut the door on two this turn or next for 10 prize money, or lose 7 health, 3 more per dare open");
    expect(cardText({ game: fixture, combat: null }, cardDefOf("last_to_leave"), false)).toBe("Put up 10 bars. Dare: shut the door on one this turn or next for 5 prize money, or lose 7 health, 3 more per dare open.");
    // T5 r2 (R6): it carries the bars for the two it bets on.
    expect(cardText({ game: fixture, combat: null }, cardDefOf("bet_i_can"), false)).toMatch(/^Put up 8 bars\. Dare: shut the door on two this turn or next for 10 prize money, or lose 7 health, 3 more per dare open\. /);
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): the dare's words paid "10 gold" while the bar, Nan's hatch and the
  // dare's own note said prize money, the bible's word: one money with two names.
  it("names the run's money as the bible does, prize money, in every word the dare says", () => {
    expect((plan.promises ?? []).join(" ")).toMatch(/pays prize money/);
    const rules = (dare as unknown as { readonly rules: readonly { readonly text: string }[] }).rules.map((r) => r.text).join(" ");
    for (const said of [rules, betText("bet", 2, (noun) => `1 ${noun(1)}`), betText("bet", "x" as never, (noun) => `1 ${noun(1)}`), cardText({ game: fixture, combat: null }, cardDefOf("bet_i_can"), false)]) {
      expect(said).not.toMatch(/\bgold\b/);
      expect(said).toMatch(/prize money/);
    }
  });

  it("a won dare pays gold by its bet, twice under Double or Nothing", () => {
    for (const [relics, times] of [[[], 1], [[DOUBLE], 2]] as const) {
      const won = turn(withHand(fight("pair", { relics }), [LAST_TO_LEAVE]), [LAST_TO_LEAVE], "shut:1");
      expect(dareEvs(endOf(won.events, 1))).toEqual([]);
      const t2 = turn(won.state, [], "hold");
      expect(goldOf(endOf(t2.events, 2))).toEqual([pays(1) * times]);
    }
  });

  it("the Stunt Mat takes the first forfeit of each fight, and the next one lands", () => {
    let s = fight("last", { relics: [STUNT_MAT] });
    const lose = (state: GameState) => turn(turn(withHand(state, [BET_I_CAN]), [BET_I_CAN], "hold").state, [], "hold");
    const first = lose(s);
    expect(billOf(startOf(first.events, 3))).toEqual([`dare.mat:${T.forfeit}`]);
    s = first.state;
    const second = lose(s);
    expect(billOf(startOf(second.events, 5))).toEqual([`dare.forfeit:${T.forfeit}`, `hit:player:${T.forfeit}`]);
  });

  it("Crowd Pleaser is the pen's to land (T5 r2, looker-rules finding 4): the dare's own start hits no thing, and the pen is untouched", () => {
    const s0 = withHand(fight("last", { relics: [PLEASER_RELIC] }), [BET_I_CAN, LAST_TO_LEAVE]);
    const held = read(s0).enc.enemies[0]!.uid;
    let s = edit(s0, (es) => void ((es.enc.mech![PEN] as unknown as StubPen).inside = [held]));
    for (const card of [BET_I_CAN, LAST_TO_LEAVE]) s = act(s, `play:${inHand(s, card)}`).state;
    const { state, events } = act(s, "endTurn:hold");
    const start = startOf(events, 2)!;
    expect(start.filter((e) => e.e === "hit" && e.target.unit === "enemy")).toEqual([]);
    expect((read(state).enc.mech![PEN] as unknown as StubPen).inside).toEqual([held]);
  });

  it("fork dare's other arm, draft-1's: every dare bets on two, and a won one draws two more cards next turn and pays no gold", () => {
    const game = withDareTuning(fixture, { rule: "two-for-cards" });
    const t1 = turn(withHand(fight("last", { game }), [LAST_TO_LEAVE], game), [LAST_TO_LEAVE], "shut:2", game);
    expect(dareIn(t1.state, game).open.map((d) => d.bet)).toEqual([2]);
    const t2 = turn(t1.state, [], "hold", game);
    expect(dareEvs(endOf(t2.events, 2))).toEqual(["dare.wonCards:2"]);
    expect(goldOf(endOf(t2.events, 2))).toEqual([]);
    const plain = turn(turn(withHand(fight("last", { game }), [LAST_TO_LEAVE], game), [LAST_TO_LEAVE], "hold", game).state, [], "hold", game);
    expect(read(t2.state, game).enc.piles.hand.length).toBe(read(plain.state, game).enc.piles.hand.length + 2);
  });
});

describe("promise 17: each dare open raises the next one's forfeit, and nothing refuses a dare", () => {
  it("promise 17: three in a turn at the forfeit and a step more for each open; a fourth the next turn, three steps up; each still playable", () => {
    promise17(dare);
  });
});

describe("promise 18: the dare writes none of the pen's state", () => {
  it("promise 18: the stand-in pen's state is the same after every dare member, over a fight that takes, wins and loses dares and clears with one open", () => {
    promise18(dare);
  });

  it("break: a dare that takes a bar off the pen as it bills, caught by L62 and promise 18", () => {
    expect(() => promise18(barTaker)).toThrow(/turnStart wrote the pen's state/);
    // The engine's own comparison stops it with no watcher, as the forfeit lands.
    const game = withRisk(barTaker);
    const t1 = turn(withHand(fight("last", { game }), [BET_I_CAN], game), [BET_I_CAN], "hold", game);
    expect(() => turn(t1.state, [], "hold", game)).toThrow(riskWrote(DARE, PEN, "turnStart", "", "").split(" (before")[0]!);
  });

  it("L62 by structure: the dare names nothing of the pen's among what it writes", () => {
    expect(dare.writes.some((w) => w === PEN || w.startsWith(`${PEN}.`))).toBe(false);
    expect(contractFaults(fixture, plan).filter((f) => f.code.startsWith("mechanic.dare") || f.code === "mechanic.risk-writes")).toEqual([]);
  });
});

describe("dare.check: every dare card names a bet and what it pays", () => {
  const planted = (change: (g: Game) => Game): Game => change(fixture);

  it("the fixture's dare cards and tuning pass", () => {
    expect(dare.check(fixture)).toEqual([]);
  });

  it("break: a dare card with no bet, caught by dare.check and by mechanic.contract", () => {
    const card = cardDefOf("last_to_leave");
    const bare = { ...card, base: { ...card.base, effect: card.base.effect.filter((op) => !(op.op === "mech" && op.id === DARE)) } };
    const g = planted((x) => ({ ...x, content: { ...x.content, cards: { ...x.content.cards, [card.id]: bare } } }));
    expect(dare.check(g).map((f) => [f.code, f.path])).toEqual([["bet", `cards.${card.id}.base`]]);
    expect(contractFaults(g, plan).map((f) => f.code)).toContain("mechanic.dare.bet");
  });

  it("a bet on no whole number, a word the dare does not hear, and a dare that pays nothing are faults", () => {
    const card = cardDefOf("bet_i_can");
    const swap = (n: unknown, ev = "bet") => ({ ...card, upgraded: { ...card.upgraded, effect: card.upgraded.effect.map((op) => (op.op === "mech" && op.id === DARE ? ({ ...op, ev, n } as never) : op)) } });
    const with_ = (c: unknown) => planted((x) => ({ ...x, content: { ...x.content, cards: { ...x.content.cards, [card.id]: c as never } } }));
    expect(dare.check(with_(swap(0))).map((f) => f.code)).toEqual(["bet"]);
    expect(dare.check(with_(swap(1.5))).map((f) => f.code)).toEqual(["bet"]);
    expect(dare.check(with_(swap(2, "double"))).map((f) => f.code)).toEqual(["word", "bet"]);
    expect(dare.check(withDareTuning(fixture, { paysPerHead: 0 })).map((f) => f.path)).toEqual(["tuning.mech.dare.paysPerHead"]);
  });
});

describe("the dare's worth at the leaf, its view and its words", () => {
  it("a dollar is worth what the leaf prices an optional step's gold", () => {
    expect(GOLD_WORTH).toBe(EVAL_WEIGHTS.optionalGold);
  });

  it("value: a dare met is worth its pay; one not met costs its forfeit, half of it off when the pen already holds its catch; a forfeit booked is whole", () => {
    const t1 = turn(withHand(fight("last"), [BET_I_CAN, LAST_TO_LEAVE]), [BET_I_CAN, LAST_TO_LEAVE], "shut:1");
    // At the next turn: the dare of one was met by the door of one, the dare of two was not.
    const es = read(t1.state);
    const d = dareIn(t1.state);
    expect(d.open.map((x) => [x.bet, x.forfeit])).toEqual([[2, T.forfeit], [1, T.forfeit + T.step]]);
    expect(dare.value!(es, d as unknown as Json)).toBeCloseTo(pays(1) * GOLD_WORTH - T.forfeit, 9);
    const two = edit(t1.state, (x) => void ((x.enc.mech![PEN] as unknown as StubPen).inside = x.enc.enemies.slice(0, 2).map((e) => e.uid)));
    expect(dare.value!(read(two), dareIn(two) as unknown as Json)).toBeCloseTo(pays(1) * GOLD_WORTH - T.forfeit * (1 - NEAR_OFF), 9);
    const booked = edit(t1.state, (x) => void (x.enc.mech![DARE] as unknown as DareState).due.push({ at: 3, n: 9 }));
    expect(dare.value!(read(booked), dareIn(booked) as unknown as Json)).toBeCloseTo(pays(1) * GOLD_WORTH - T.forfeit - 9, 9);
  });

  it("value: a won fight's leaf carries what is owed, less what the next fight's Stunt Mat takes", () => {
    const won = (relics: readonly string[]) => {
      const s = turn(withHand(fight("first", { relics }), [BET_I_CAN, LAST_TO_LEAVE]), [BET_I_CAN, LAST_TO_LEAVE], "hold").state;
      return edit(s, (es) => {
        (es.enc.mech![DARE] as unknown as DareState).open = [];
        (es.enc.mech![DARE] as unknown as DareState).due = [{ at: 3, n: 7 }, { at: 3, n: 10 }];
        es.enc.outcome = "victory";
      });
    };
    expect(dare.value!(read(won([])), dareIn(won([])) as unknown as Json)).toBe(-17);
    expect(dare.value!(read(won([STUNT_MAT])), dareIn(won([STUNT_MAT])) as unknown as Json)).toBe(-10);
  });

  it("the screen lists each open dare with its bet, its pay, its forfeit and when it is judged, and the dare's trophies", () => {
    const lines = (st: GameState): readonly string[] => {
      const v = observe(fixture, st).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return v.mechLines ?? [];
    };
    const s0 = withHand(fight("last", { relics: [STUNT_MAT, PLEASER_RELIC] }), [BET_I_CAN]);
    const taken = act(s0, `play:${inHand(s0, BET_I_CAN)}`).state;
    expect(lines(taken)).toEqual(expect.arrayContaining([
      `Dare: the door shuts on two by the end of next turn. Won, it pays ${pays(2)} prize money. Lost, a forfeit of ${T.forfeit} health.`,
      "The Stunt Mat takes the first forfeit this fight.",
      `At the start of next turn every loose thing takes ${PLEASER} Fright from Crowd Pleaser.`,
    ]));
    const shut = act(taken, "endTurn:shut:2").state;
    expect(lines(shut)).toContain(`Dare met: the door shut on two. It pays ${pays(2)} prize money at the end of this turn.`);
  });

  it("its lines in the narration, and the run line", () => {
    const words = wordsOf(fixture);
    const tell = (ev: string, n: number) => dareTell({ by: DARE, ev, n }, words);
    expect([tell("taken", 2), tell("won", 10), tell("lost", 7), tell("owed", 7), tell("forfeit", 7), tell("mat", 7)]).toEqual([
      "Dare: the door shuts on two by the end of next turn.",
      "Dare won.",
      // Each names the forfeit's unit (T5 r2, L16).
      "Dare lost: a forfeit of 7 health lands at the start of next turn.",
      "Dare lost as the room clears: a forfeit of 7 health is owed at the next fight.",
      "The forfeit lands.",
      "The Stunt Mat takes the forfeit of 7 health.",
    ]);
    expect(dareTell({ by: PEN, ev: "shut", n: 2 }, words)).toBeNull();
    const r = (owed: number[]): DareRun => ({ owed });
    expect([owedText(r([])), owedText(r([7])), owedText(r([7, 10]))]).toEqual([null, "owes a forfeit: 7", "owes 2 forfeits: 7 and 10"]);
    expect(dare.rules.length).toBeGreaterThan(0);
  });
});
