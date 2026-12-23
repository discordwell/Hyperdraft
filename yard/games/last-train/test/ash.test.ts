// The ash, last-train's risk module (synthesis 3.6, 5, 6.2; promises 10 and 11; L62), on its fixture: the scaffold's
// chassis with a stub train whose whistle does what its payload names (test/helpers/ash-fixture.ts). Each promise's
// example is a function of the module or game it plays, so each break runs the same example on a planted copy.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameEvent, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { drawCards, endTurnThroughEnemyTurn, mechValue, observe, riskWrote, toExhausted, toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS } from "../../../packages/sim/src/index.ts";
import contractCheck, { contractFaults } from "../../../packages/lint/src/mechanic/contract.ts";
import { plan } from "../bible/plan.ts";
import { CINDER, STARTER } from "../content/keys.ts";
import type { AshView } from "../mechanics/ash/index.ts";
import { ASH_COUNTS, BLOCK_HP, CARD_WORTH, DRAWN_SHARE, FOE_HP, ash, ashNarrate, ashTell, ashValue } from "../mechanics/ash/index.ts";
import { dropCinders, newCinder, nextDraw } from "../mechanics/ash/pan.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { AshState } from "../mechanics/types.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
import { fittingHolds } from "./helpers/fake-port.ts";
import type { StubTrain } from "./helpers/ash-fixture.ts";
import {
  GLOVES,
  STUB_HEAT,
  ashIn,
  cindersIn,
  cindersInDeck,
  edit,
  endOf,
  fight,
  fixture,
  flat,
  handCards,
  nextFight,
  read,
  startOf,
  stubIn,
  trainJson,
  whistle,
  withAshTuning,
  withRisk,
} from "./helpers/ash-fixture.ts";

const T = ASH_TUNING;
/** What a Cinder burns for with Asbestos Gloves on. */
const SOFT = fittingHolds("asbestos_gloves", "softCinders");

/** The modules' events of a list, as `by.ev:n`. */
const mechOf = (events: readonly GameEvent[]): string[] => events.flatMap((e) => (e.e === "mech" ? [`${e.by}.${e.ev}:${e.n}`] : []));
/** The place of the first event that matches, or -1. */
const at = (events: readonly GameEvent[], ok: (e: GameEvent) => boolean): number => events.findIndex(ok);
const drawn = (e: GameEvent): boolean => e.e === "cardMoved" && e.to === "hand";
const ashSaid = (ev: string) => (e: GameEvent): boolean => e.e === "mech" && e.by === ASH && e.ev === ev;

/** The state a search's leaf values after ending the turn on `payload`: the whistle and the foes' turn, on a copy, before the next start. */
function leafOf(s: GameState, payload: string, game: Game = fixture): GameState {
  return edit(s, (es) => endTurnThroughEnemyTurn(es, payload), game);
}

// ---- the pan ----------------------------------------------------------------------------------------------------------

/** Core's shuffle told, and the pan's emptying. */
const shuffles = (e: GameEvent): boolean => e.e === "shuffled";

/**
 * Promise 10's example on `game`: a highball that ran five cars drops three Cinders (one for every two, rounded up) into the
 * ash pan as the turn ends, and the next hand is five real cards. They stay there until the draw pile is empty and the
 * discard pile is shuffled into it: they go in with it. One held as a turn ends costs the burn, before the foes act, and is
 * gone. A fight won leaves no Cinder in the deck, and the next fight starts with an empty pan.
 */
function promise10(game: Game): void {
  // The starter is ten cards: turn 1 and turn 2 draw them all, and turn 3's draw shuffles.
  const one = whistle(fight({ game }), "hb:5", game);
  expect(mechOf(endOf(one.events, 1)), "three Cinders into the pan").toEqual([`${ASH}.dropped:3`]);
  expect(ashIn(one.state, game).pan, "the pan holds them").toBe(3);
  expect(handCards(one.state, game).filter((c) => c === CINDER), "the next hand is real cards").toEqual([]);
  expect(handCards(one.state, game)).toHaveLength(5);
  expect(cindersInDeck(one.state), "none is a card yet").toBe(0);
  const two = whistle(one.state, "", game);
  const start3 = startOf(two.events, 3);
  expect(at(start3, ashSaid("tipped")), "the pan is emptied before the pile is shuffled").toBeGreaterThanOrEqual(0);
  expect(at(start3, ashSaid("tipped"))).toBeLessThan(at(start3, shuffles));
  expect(ashIn(two.state, game).pan, "the pan is empty").toBe(0);
  const [held, piled] = [cindersIn(two.state, "hand", game), cindersIn(two.state, "draw", game)];
  expect(held.length + piled.length, "all three are among the cards shuffled").toBe(3);
  expect(read(two.state, game).enc.piles.unseen).toHaveLength(10 + 3 - 5);
  // Turn 3, with one of them in the hand: it burns as the turn ends, and is gone.
  const hand = held.length > 0 ? two.state : edit(two.state, (es) => toHandOrDiscard(es, piled[0]!), game);
  const n = cindersIn(hand, "hand", game).length;
  const three = whistle(hand, "", game);
  expect(endOf(three.events, 3).filter((e) => e.e === "hp"), `a held Cinder costs ${T.burn} health as the turn ends`).toEqual([expect.objectContaining({ delta: -n * T.burn, by: expect.objectContaining({ src: "card" }) })]);
  expect(cindersIn(three.state, "exhausted", game)).toHaveLength(n);
  // A whistle that wins the fight drops nothing more and burns nothing; no Cinder is left of it.
  const won = whistle(whistle(fight({ game }), "hb:5", game).state, "fell,hb:3", game);
  expect(won.state.screen.screen, "the whistle won the fight").not.toBe("encounter");
  expect(mechOf(endOf(won.events, 2)).filter((e) => e.startsWith(`${ASH}.`)), "nothing is billed for it").toEqual([]);
  expect(cindersInDeck(won.state), "no Cinder after the fight").toBe(0);
  expect(ashIn(nextFight(won.state, "second", game).state, game), "the next fight's pan is empty").toEqual({ pan: 0, owed: 0, thrown: 0 });
}

/** A planted ash whose whistle forgets the Cinders held: they are never billed. */
const neverBills: Mechanic<AshState> = {
  ...ash,
  hooks: {
    ...ash.hooks,
    turnEnd: (es, s, end) => ash.hooks.turnEnd!(es, s, { ...end, heard: end.heard.filter((ev) => ev.ev !== "held") }),
  },
};
/** A planted ash whose pan is never emptied. */
const neverTips: Mechanic<AshState> = { ...ash, hooks: { ...ash.hooks, shuffling: () => {} } };

describe("promise 10: a highball's Cinders drop into the ash pan and come back as you shuffle, one held burns for 2, none after the fight", () => {
  it("promise 10: five carriages activate, three Cinders in the pan and five real cards in the next hand; shuffled in with the discard pile; one held burns for 2; none after the fight", () => {
    promise10(fixture);
  });

  it("break: a Cinder held and never billed, and a pan that is never emptied, caught by promise 10", () => {
    expect(() => promise10(withRisk(neverBills))).toThrow(/a held Cinder costs 2 health as the turn ends/);
    expect(() => promise10(withRisk(neverTips))).toThrow(/the pan is emptied before the pile is shuffled/);
  });

  it("with nothing in the discard pile there is no shuffle, and the pan stays as it is", () => {
    const s = edit(whistle(fight(), "throw:4").state, (es) => {
      const p = es.enc.piles;
      for (const uid of [...p.discard, ...p.unseen, ...p.window]) toExhausted(es, uid);
    });
    const after = edit(s, (es) => expect(drawCards(es, 2)).toBe(0));
    expect(ashIn(after)).toMatchObject({ pan: 4 });
    expect(cindersInDeck(after)).toBe(0);
  });

  it("the Cinders held cost their health in one loss, before the foes act, and can end the fight", () => {
    const three = edit(fight(), (es) => void Array.from({ length: 3 }, () => toHandOrDiscard(es, newCinder(es))));
    const losses = (s: GameState): number[] => endOf(whistle(s, "").events, 1).flatMap((e) => (e.e === "hp" && e.unit.unit === "player" ? [e.delta] : []));
    expect(losses(three)).toEqual([-3 * T.burn]);
    const frail = whistle(edit(three, (es) => void (es.run.hp = 3 * T.burn)), "");
    expect(frail.state.screen.screen).toBe("over");
    expect(mechOf(flat(frail.events)).filter((e) => e.startsWith(`${ASH}.`)), "no foe acts").toEqual([`${ASH}.burned:3`]);
  });

  it("Asbestos Gloves: a Cinder held burns for less", () => {
    const two = whistle(edit(fight({ relics: [GLOVES] }), (es) => toHandOrDiscard(es, newCinder(es))), "");
    expect(endOf(two.events, 1).filter((e) => e.e === "hp")).toEqual([expect.objectContaining({ delta: -SOFT })]);
    expect(SOFT).toBeLessThan(T.burn);
  });

  it("a highball of no carriage drops nothing, and an act's throw is dropped whole", () => {
    expect(ashIn(whistle(fight(), "hb:0").state).pan).toBe(0);
    expect(ashIn(whistle(fight(), "hb:0,throw:2,hb:3").state)).toMatchObject({ pan: 4, thrown: 4 });
  });
});

// ---- the arms ---------------------------------------------------------------------------------------------------------

describe("the arms the pan is measured against, each a tuning", () => {
  it("ash-top: thrown Cinders land on top of the draw pile as the next turn starts, before the draw", () => {
    const game = withAshTuning({ lands: "top" });
    const one = whistle(fight({ game }), "hb:5", game);
    expect(mechOf(endOf(one.events, 1))).toEqual([`${ASH}.thrown:3`]);
    const start2 = startOf(one.events, 2);
    expect(at(start2, ashSaid("landed"))).toBeLessThan(at(start2, drawn));
    expect(handCards(one.state, game).slice(0, 3)).toEqual([CINDER, CINDER, CINDER]);
    expect(ashIn(one.state, game)).toEqual({ pan: 0, owed: 0, thrown: 3 });
  });

  it("ash-burn: into the discard pile, there for the fight, and each time one is held it burns for 2", () => {
    const game = withAshTuning({ lands: "discard", cinders: "stay" });
    const one = whistle(fight({ game }), "hb:3", game).state;
    expect([cindersIn(one, "discard", game).length, ashIn(one, game).pan]).toEqual([2, 0]);
    const held = edit(one, (es) => void cindersIn(one, "discard", game).forEach((uid) => toHandOrDiscard(es, uid)), game);
    const two = whistle(held, "", game);
    expect(endOf(two.events, 2).filter((e) => e.e === "hp")).toEqual([expect.objectContaining({ delta: -2 * T.burn })]);
    expect(cindersIn(two.state, "exhausted", game)).toEqual([]);
    expect([...cindersIn(two.state, "hand", game), ...cindersIn(two.state, "draw", game), ...cindersIn(two.state, "discard", game)]).toHaveLength(2);
  });

  it("ash-pan-1: one for each carriage", () => {
    const game = withAshTuning({ per: 1 });
    expect(ashIn(whistle(fight({ game }), "hb:5", game).state, game).pan).toBe(5);
  });
});

// ---- promise 11 -------------------------------------------------------------------------------------------------------

/** The train's state as JSON text, in the fight and in the run, from a sim. */
const trainOf = (es: EncSim): string => JSON.stringify([es.enc.mech?.[TRAIN] ?? null, es.run.mech?.[TRAIN] ?? null]);

/**
 * Promise 11's example on the risk module `m`: a highball every turn for ten turns, with the train's state compared
 * before and after each of `m`'s members the engine and the search call (`init`, the hooks, `value`, `observe` and
 * its count's `read`), each called at least once a turn; the engine's own L62 comparison runs under it all. The stub's
 * Heat moves every turn, so the state compared is a live one.
 */
function promise11(m: Mechanic<AshState>): void {
  const calls: Record<string, number> = {};
  const watch =
    <A extends unknown[], R>(name: string, f: (es: EncSim, ...rest: A) => R) =>
    (es: EncSim, ...rest: A): R => {
      const before = trainOf(es);
      const out = f(es, ...rest);
      const after = trainOf(es);
      if (after !== before) throw new Error(`promise 11: the ash's ${name} wrote the train's state (before ${before}, after ${after})`);
      calls[name] = (calls[name] ?? 0) + 1;
      return out;
    };
  const watched: Mechanic<AshState> = {
    ...m,
    init: watch("init", m.init!),
    hooks: { turnStart: watch("turnStart", m.hooks.turnStart!), shuffling: watch("shuffling", m.hooks.shuffling!), turnEnd: watch("turnEnd", m.hooks.turnEnd!) },
    value: watch("value", m.value!),
    observe: watch("observe", m.observe!),
    counts: (m.counts ?? []).map((c) => ({ ...c, read: watch(`count ${c.id}`, c.read) })),
  };
  const game = withRisk(watched);
  let s = fight({ game });
  for (let turn = 1; turn <= 10; turn++) {
    const before = trainJson(s);
    const es = read(s, game);
    mechValue(es);
    observe(game, s);
    for (const c of watched.counts ?? []) c.read(es, es.enc.mech![ASH] as unknown as AshState);
    expect(trainJson(s), `the train's state after reading the ash on turn ${turn}`).toBe(before);
    s = whistle(s, "hb:3", game).state;
    expect(s.screen.screen, `the fight goes on after turn ${turn}`).toBe("encounter");
  }
  // Ten whistles heard, eleven starts, every member read each turn; the stub's Heat moved under it.
  for (const [name, least] of [["init", 1], ["turnStart", 11], ["shuffling", 3], ["turnEnd", 10], ["value", 10], ["observe", 10], ["count cinders", 10]] as const)
    expect(calls[name] ?? 0, `the ash's ${name} was called`).toBeGreaterThanOrEqual(least);
  expect(stubIn(s, game)).toEqual({ heat: STUB_HEAT * 11, whistles: 10, highballs: 10 } satisfies StubTrain);
  expect(ashIn(s, game).thrown, "every highball's Cinders dropped").toBe(20);
}

/** A planted ash that takes 1 of the train's Heat as each turn starts. */
const heatTaker: Mechanic<AshState> = {
  ...ash,
  hooks: {
    ...ash.hooks,
    turnStart: (es, s) => {
      (es.enc.mech![TRAIN] as unknown as StubTrain).heat -= 1;
      ash.hooks.turnStart!(es, s);
    },
  },
};

const ctx = { gameId: "ash-fixture", plan, root: fileURLToPath(new URL("../../../", import.meta.url)), stamp: {} as never, workers: 1, plant: null };

describe("promise 11: the ash changes nothing of the train", () => {
  it("promise 11: a highball every turn for ten turns, the train's state the same before and after each ash member", () => {
    promise11(ash);
  });

  it("break: an ash that takes 1 Heat, caught by promise 11 and by the engine's L62 comparison", () => {
    expect(() => promise11(heatTaker)).toThrow(/promise 11: the ash's turnStart wrote the train's state/);
    // The engine's own comparison stops it with no watcher, at the first turn's start.
    expect(() => fight({ game: withRisk(heatTaker) })).toThrow(riskWrote(ASH, TRAIN, "turnStart", "", "").split(" (before")[0]!);
  });

  it("L62 by structure: the ash names nothing of the train's among what it writes, and the contract finds no fault of the ash's", () => {
    expect(ash.writes).toEqual([ASH, "piles", "health"]);
    expect(contractFaults(fixture, plan).filter((f) => f.code.startsWith("mechanic.ash") || f.code === "mechanic.risk-writes")).toEqual([]);
  });

  it("break: an ash that says it writes the train, caught by mechanic.contract", () => {
    const says = withRisk({ ...ash, writes: [ASH, TRAIN] });
    expect(contractFaults(says, plan).map((f) => f.code)).toContain("mechanic.risk-writes");
  });

  it("mechanic.contract, its probe's walks under the engine's L62 guard included, passes on the ash's fixture", { timeout: 60_000 }, async () => {
    const v = await contractCheck.run(fixture, ctx);
    expect(v.faults ?? []).toEqual([]);
    expect(v.state).toBe("pass");
  });

  it("break: the ash writing the train's Heat, caught by mechanic.contract's probe, at the first start and at the third bill for Cinders held", { timeout: 60_000 }, async () => {
    const wrote = async (m: Mechanic<AshState>): Promise<(string | null)[][]> => ((await contractCheck.run(withRisk(m), ctx)).faults ?? []).map((f) => [f.code, f.row]);
    expect(await wrote(heatTaker)).toContainEqual(["mechanic.risk-wrote", "L62"]);
    // The probe's walks reach the ash's bills, not only the first turn: one that writes only on its third bill is caught.
    let burns = 0;
    const late: Mechanic<AshState> = {
      ...ash,
      hooks: {
        ...ash.hooks,
        turnEnd: (es, s, end) => {
          if (end.heard.some((ev) => ev.ev === "held") && ++burns === 3) (es.enc.mech![TRAIN] as unknown as StubTrain).heat -= 1;
          ash.hooks.turnEnd!(es, s, end);
        },
      },
    };
    expect(await wrote(late)).toContainEqual(["mechanic.risk-wrote", "L62"]);
  });
});

// ---- its worth at the leaf --------------------------------------------------------------------------------------------

describe("the ash's worth at the search's leaf", () => {
  const value = (s: GameState, game: Game = fixture): number => ashValue(read(s, game), ashIn(s, game));

  it("its prices are the leaf's and the starter's: a foe's health at the leaf's price, a card of the next hand at the starter's mean Play", () => {
    expect(FOE_HP).toBe(EVAL_WEIGHTS.enemyHp);
    // Headbutt's 6 damage and Brace's 5 Block, five of each (content/keys.ts STARTER).
    expect(STARTER.filter((k) => k === "headbutt")).toHaveLength(5);
    expect([KINDS.headbutt.played[0], KINDS.brace.played[0]]).toEqual([[{ do: "hit", n: 6 }], [{ do: "block", n: 5 }]]);
    expect(CARD_WORTH).toBeCloseTo((6 * FOE_HP + 5 * BLOCK_HP) / 2, 9);
  });

  it("a Cinder of the next hand costs a card of it; one in the pan that and its burn, at the share that is ever drawn", () => {
    expect(value(leafOf(fight(), ""))).toBe(0);
    // Turn 2 draws the five cards left, so the pan's three are not in its hand.
    expect(value(leafOf(fight(), "hb:5"))).toBeCloseTo(-3 * DRAWN_SHARE * (CARD_WORTH + T.burn), 9);
    // Turn 3's draw shuffles the three in with ten cards: five cards of the thirteen hold one of them, on average.
    const next = leafOf(whistle(fight(), "hb:5").state, "");
    expect(nextDraw(read(next))).toEqual({ cinders: 1, pan: 0 });
    expect(value(next)).toBeCloseTo(-CARD_WORTH - 2 * DRAWN_SHARE * (CARD_WORTH + T.burn), 9);
    const top = withAshTuning({ lands: "top" });
    expect(value(leafOf(fight({ game: top }), "hb:5", top), top)).toBeCloseTo(-3 * CARD_WORTH, 9);
  });

  it("the search's sum reads it, and a won leaf is worth nothing: no next start comes", () => {
    const leaf = leafOf(fight(), "hb:5");
    expect(mechValue(read(leaf))).toBeCloseTo(value(leaf), 9);
    expect(value(leaf)).toBeLessThan(0);
    const won = leafOf(whistle(fight(), "hb:3").state, "hb:3,fell");
    expect(read(won).enc.outcome).toBe("victory");
    expect(value(won)).toBe(0);
  });

  it("value reads and writes nothing", () => {
    const leaf = leafOf(whistle(fight(), "hb:3").state, "hb:2");
    const before = JSON.stringify(leaf);
    value(leaf);
    expect(JSON.stringify(leaf)).toBe(before);
  });
});

// ---- its count ----------------------------------------------------------------------------------------------------------

/** The ash's state in a sim. */
const ashState = (es: EncSim): AshState => es.enc.mech![ASH] as unknown as AshState;

describe("the ash's one count", () => {
  const count = ASH_COUNTS[0]!;
  const n = (s: GameState): number => count.read(read(s), ashIn(s)) as number;

  it("reads the Cinders in the pan", () => {
    expect(n(fight())).toBe(0);
    const s = whistle(fight(), "throw:7").state;
    expect(n(s)).toBe(7);
    expect(n(whistle(s, "").state), "shuffled in").toBe(0);
  });

  it("set as a card or a rule would: lowered, they are gone; raised, more drop in", () => {
    const s = whistle(fight(), "throw:7").state;
    expect(ashIn(edit(s, (es) => count.set(es, ashState(es), 4)))).toMatchObject({ pan: 4, thrown: 7 });
    expect(ashIn(edit(s, (es) => count.set(es, ashState(es), 9)))).toMatchObject({ pan: 9, thrown: 9 });
  });

  it("its sentence and its claims", () => {
    expect(count).toMatchObject({ id: "cinders", name: "Ash pan", on: "fight", mechanic: "the ash", says: "A Highball drops Cinders into my ash pan. They come back when I shuffle." });
    expect(count.claims).toEqual({ raisedBy: ["card", "turn"], loweredBy: ["card", "turn"], does: [{ move: "hand", when: "turn-start" }, { move: "costs", when: "turn-end" }] });
  });
});

// ---- what a player sees -------------------------------------------------------------------------------------------------

describe("the ash's words", () => {
  const view = (v: Partial<AshView>): Json => ({ pan: 0, held: 0, tips: false, owed: 0, burn: T.burn, ...v }) as unknown as Json;

  it("the pan's number and when it comes back; with nothing in it, nothing", () => {
    expect(ashNarrate(view({ pan: 3 }))).toEqual(["Your ash pan: 3 Cinders. They come back when you shuffle."]);
    expect(ashNarrate(view({ pan: 1, tips: true }))).toEqual(["Your ash pan: 1 Cinder. Your next draw shuffles, and brings it back."]);
    expect(ashNarrate(view({}))).toEqual([]);
  });

  it("observe reads the fight: the pan tips once the next draw takes more than the draw pile holds", () => {
    const two = whistle(fight(), "hb:5").state;
    expect(ash.observe!(read(two), ashIn(two)), "five drawn of ten: the next draw finds none").toEqual({ pan: 3, held: 0, tips: true, owed: 0, burn: T.burn });
    const first = edit(fight(), (es) => dropCinders(es, 2));
    expect(ash.observe!(read(first), ashIn(first)), "five are left for the next draw").toEqual({ pan: 2, held: 0, tips: false, owed: 0, burn: T.burn });
  });

  it("its lines for its events, told in the log", () => {
    const tell = (ev: string, n: number) => ashTell({ by: ASH, ev, n });
    expect([tell("dropped", 1), tell("dropped", 3), tell("tipped", 3), tell("out", 1), tell("burned", 1), tell("burned", 2)]).toEqual([
      "1 Cinder drops into your ash pan.",
      "3 Cinders drop into your ash pan.",
      "Your ash pan is emptied into your draw pile: 3 Cinders.",
      "",
      "The Cinder still in your hand burns you.",
      "The 2 Cinders still in your hand burn you.",
    ]);
    expect(ashTell({ by: TRAIN, ev: "dropped", n: 3 })).toBeNull();
  });

  it("its rules, at its numbers", () => {
    expect(ash.rules.map((r) => r.id)).toEqual(["ash.throw", "ash.pan", "ash.hand", "ash.burn", "ash.gone", "ash.apart"]);
    expect(ash.rules.find((r) => r.id === "ash.throw")!.text).toContain(`one Cinder into your ash pan for every ${T.per} carriages`);
    expect(ash.rules.find((r) => r.id === "ash.burn")!.text).toContain(`you lose ${T.burn} health`);
  });
});

// ---- what it reads of the content ---------------------------------------------------------------------------------------

describe("ash.check: the Cinder it bills and its numbers", () => {
  const withCinder = (cinder: unknown): Game => ({ ...fixture, content: { ...fixture.content, cards: { ...fixture.content.cards, [CINDER]: cinder as never } } });
  const codes = (g: Game): string[] => ash.check(g).map((f) => `${f.code} ${f.path}`);

  it("the fixture passes", () => {
    expect(ash.check(fixture)).toEqual([]);
  });

  it("break: a Cinder that stays past the fight, caught by ash.check and by mechanic.contract", () => {
    const g = withCinder({ ...fixture.content.cards[CINDER], leaves: "act" });
    expect(codes(g)).toEqual([`cinder cards.${CINDER}`]);
    expect(contractFaults(g, plan).map((f) => f.code)).toContain("mechanic.ash.cinder");
  });

  it("no Cinder, a Cinder that can be played, and numbers out of their range are faults", () => {
    const { [CINDER]: _gone, ...rest } = fixture.content.cards;
    expect(codes({ ...fixture, content: { ...fixture.content, cards: rest as never } })).toEqual([`cinder cards.${CINDER}`]);
    expect(codes(withCinder({ ...fixture.content.cards["scaffold_strike" as never]!, id: CINDER }))).toEqual([`cinder cards.${CINDER}`]);
    const softens = `tuning relics.${GLOVES}.mech.rules`;
    expect(codes(withAshTuning({ burn: -1 }))).toEqual(["tuning tuning.mech.ash.burn", softens]);
    expect(codes(withAshTuning({ per: 0 }))).toEqual(["tuning tuning.mech.ash.per"]);
    // T4 r1 verifier, finding 8: gloves at the burn soften nothing.
    expect(codes(withAshTuning({ burn: SOFT }))).toEqual([softens]);
    expect(codes(withAshTuning({ cinders: "keep" as never }))).toEqual(["tuning tuning.mech.ash.cinders"]);
    expect(codes(withAshTuning({ lands: "hand" as never }))).toEqual(["tuning tuning.mech.ash.lands"]);
  });

});
