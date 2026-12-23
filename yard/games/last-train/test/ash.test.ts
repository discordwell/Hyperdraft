// The ash, last-train's risk module (synthesis 3.6, 5, 6.2; promises 10 and 11; L62), on its fixture: the scaffold's
// chassis with a stub train whose whistle emits what its payload names (test/helpers/ash-fixture.ts). Each promise's
// example is a function of the module or game it plays, so each break runs the same example on a planted copy.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameEvent, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { endTurnThroughEnemyTurn, mechValue, observe, riskWrote, toExhausted } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS } from "../../../packages/sim/src/index.ts";
import contractCheck, { contractFaults } from "../../../packages/lint/src/mechanic/contract.ts";
import { plan } from "../bible/plan.ts";
import { CINDER, STARTER } from "../content/keys.ts";
import type { AshView } from "../mechanics/ash/index.ts";
import { ASH_COUNTS, BLOCK_HP, CARD_WORTH, FOE_HP, ash, ashNarrate, ashTell, ashValue } from "../mechanics/ash/index.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { AshState } from "../mechanics/types.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
import { fittingHolds } from "./helpers/fake-port.ts";
import type { StubTrain } from "./helpers/ash-fixture.ts";
import {
  GLOVES,
  SPARK_ARRESTOR,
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

/** A copy of `s` with every Cinder in the hand but the first `keep` burned (exhausted, as an ash card burns them). */
function keepCinders(s: GameState, keep: number, game: Game = fixture): GameState {
  return edit(s, (es) => {
    for (const uid of cindersIn(s, "hand", game).slice(keep)) toExhausted(es, uid);
  }, game);
}

// ---- promise 10 -------------------------------------------------------------------------------------------------------

/**
 * Promise 10's example on `game`: a highball that ran five cars puts three Cinders (one for every two, rounded up) on
 * top of the next draw, before it, so the next hand opens with them; the one of them held at the whistle costs the burn
 * as that turn ends, before the foes act; and a fight won leaves no Cinder in the deck, and the next fight starts owing
 * none.
 */
function promise10(game: Game): void {
  // Turn 1: a highball runs five cars. The ash owes three, and they land at turn 2's start, before the draw.
  const one = whistle(fight({ game }), "hb:5", game);
  expect(mechOf(endOf(one.events, 1)), "the whistle's bill").toContain(`${ASH}.thrown:3`);
  const start2 = startOf(one.events, 2);
  expect(at(start2, ashSaid("landed")), "the Cinders land at the next start").toBeGreaterThanOrEqual(0);
  expect(at(start2, ashSaid("landed")), "the Cinders land before the draw").toBeLessThan(at(start2, drawn));
  expect(handCards(one.state, game).slice(0, 3), "three Cinders on top of the next draw").toEqual([CINDER, CINDER, CINDER]);
  expect(cindersIn(one.state, "hand", game)).toHaveLength(3);
  // Turn 2: two are burned by a card, one is held at the whistle, and a highball of one car runs.
  const held = cindersIn(one.state, "hand", game)[0]!;
  const two = whistle(keepCinders(one.state, 1, game), "hb:1", game);
  const end2 = endOf(two.events, 2);
  const billed = end2.filter((e) => (e.e === "mech" && e.by === ASH) || (e.e === "hp" && e.unit.unit === "player"));
  expect(billed, `the held Cinder costs ${T.burn} health as the turn ends`).toEqual([
    expect.objectContaining({ ev: "burned", n: 1 }),
    expect.objectContaining({ delta: -T.burn, by: { src: "card", card: held, attack: false } }),
    expect.objectContaining({ ev: "thrown", n: 1 }),
  ]);
  expect(startOf(two.events, 3).filter((e) => e.e === "hp"), "nothing is left to burn at the next start").toEqual([]);
  expect(cindersIn(two.state, "exhausted", game), "the held Cinder burned away").toContain(held);
  expect(cindersIn(two.state, "hand", game), "the highball's one Cinder is in the hand").toHaveLength(1);
  // Turn 3: a Cinder in the hand, and the whistle that wins the fight highballs: the ash owes nothing, burns nothing.
  const three = whistle(two.state, "hb:3,fell", game);
  expect(three.state.screen.screen, "the whistle won the fight").not.toBe("encounter");
  expect(mechOf(endOf(three.events, 3)).filter((e) => e.startsWith(`${ASH}.`)), "a whistle that wins the fight bills nothing").toEqual([]);
  expect(cindersInDeck(three.state), "no Cinder after the fight").toBe(0);
  // The next fight starts owing nothing, with no Cinder in it.
  const next = nextFight(three.state, "second", game);
  expect(ashIn(next.state, game), "the next fight owes nothing").toEqual({ owed: 0, thrown: 0 });
  expect([...cindersIn(next.state, "hand", game), ...cindersIn(next.state, "draw", game)], "no Cinder in the next fight").toEqual([]);
}

/** A planted ash whose whistle forgets the Cinders held: they are never billed. */
const neverBills: Mechanic<AshState> = {
  ...ash,
  hooks: {
    ...ash.hooks,
    turnEnd: (es, s, end) => ash.hooks.turnEnd!(es, s, { ...end, heard: end.heard.filter((ev) => ev.ev !== "held") }),
  },
};

describe("promise 10: a highball's Cinders land on top of the next draw, one held burns for 2, none after the fight", () => {
  it("promise 10: five carriages activate, three Cinders on top of the next draw; one held burns for 2 as the turn ends; none after the fight", () => {
    promise10(fixture);
  });

  it("break: a Cinder held and never billed, caught by promise 10", () => {
    expect(() => promise10(withRisk(neverBills))).toThrow(/the held Cinder costs 2 health as the turn ends/);
  });

  it("the Cinders held cost their health in one loss, before the foes act, and can end the fight", () => {
    const two = whistle(fight(), "hb:5").state;
    const losses = (s: GameState): number[] => endOf(whistle(s, "").events, 2).flatMap((e) => (e.e === "hp" && e.unit.unit === "player" ? [e.delta] : []));
    expect(losses(two)).toEqual([-3 * T.burn]);
    const frail = whistle(edit(two, (es) => void (es.run.hp = 3 * T.burn)), "hb:3");
    expect(frail.state.screen.screen).toBe("over");
    // The highball that turn is not billed, and no foe acts.
    expect(mechOf(flat(frail.events)).filter((e) => e.startsWith(`${ASH}.`))).toEqual([`${ASH}.burned:3`]);
  });

  it("Asbestos Gloves: a Cinder held burns for 1", () => {
    const one = whistle(fight({ relics: [GLOVES] }), "hb:1");
    const two = whistle(one.state, "");
    expect(endOf(two.events, 2).filter((e) => e.e === "hp")).toEqual([expect.objectContaining({ delta: -SOFT })]);
    // The gloves soften the burn: less than a Cinder burns without them.
    expect(SOFT).toBeLessThan(T.burn);
  });

  it("fork F2's other arm, stay: a Cinder held goes to the discard pile with the hand and stays, costing nothing", () => {
    const game = withAshTuning({ cinders: "stay" });
    const one = whistle(fight({ game }), "hb:4", game);
    const two = whistle(one.state, "", game);
    expect(mechOf(flat(two.events)).filter((e) => e.startsWith(`${ASH}.`))).toEqual([]);
    expect(endOf(two.events, 2).filter((e) => e.e === "hp")).toEqual([]);
    expect(cindersIn(two.state, "exhausted", game)).toEqual([]);
    expect([...cindersIn(two.state, "hand", game), ...cindersIn(two.state, "draw", game), ...cindersIn(two.state, "discard", game)]).toHaveLength(2);
  });

  it("an act's throw is billed whole, and a highball of no carriage throws nothing", () => {
    const one = whistle(fight(), "hb:0,throw:2");
    expect(cindersIn(one.state, "hand")).toHaveLength(2);
    expect(ashIn(one.state).thrown).toBe(2);
  });
});

// ---- Spark Arrestor ---------------------------------------------------------------------------------------------------

/**
 * Spark Arrestor's example on `game`: each highball throws 1 Cinder fewer, never fewer than none, and an act's throw is
 * billed whole: what the ash owes after the whistle, read at the leaf before the next start.
 */
function arrestorExample(game: Game): void {
  const owed = (payload: string): number => ashIn(leafOf(fight({ game, relics: [SPARK_ARRESTOR] }), payload, game), game).owed;
  expect(owed("hb:0"), "a highball of no carriage with Spark Arrestor").toBe(0);
  expect(owed("hb:1"), "a highball of one carriage with Spark Arrestor").toBe(0);
  expect(owed("hb:5"), "a highball of five carriages with Spark Arrestor").toBe(2);
  expect(owed("hb:2,hb:5"), "two highballs, each its own").toBe(2);
  expect(owed("hb:2,throw:1"), "an act's throw, whole").toBe(1);
  // And the next hand holds what is owed.
  expect(cindersIn(whistle(fight({ game, relics: [SPARK_ARRESTOR] }), "hb:5", game).state, "hand", game)).toHaveLength(2);
}

/** A planted ash that takes the Spark Arrestor's Cinder off the whistle's whole bill, below 0. */
const unfloored: Mechanic<AshState> = {
  ...ash,
  hooks: {
    ...ash.hooks,
    turnEnd: (es, s, end) => {
      const before = s.owed;
      ash.hooks.turnEnd!(es, s, end);
      const arrestor = es.run.relics.includes(SPARK_ARRESTOR) ? fittingHolds("spark_arrestor", "fewerCinders") : 0;
      s.owed = before - arrestor + end.heard.reduce((n, ev) => n + (ev.ev === "highball" ? Math.ceil(ev.n / T.per) : ev.ev === "throw" ? ev.n : 0), 0);
    },
  },
};

describe("Spark Arrestor: each highball throws 1 Cinder fewer, never below none", () => {
  it("each highball's own, an act's throw whole", () => {
    arrestorExample(fixture);
    // Without it, the whole bill: one for every two carriages, rounded up.
    expect([1, 2, 3, 4, 5].map((ran) => ashIn(leafOf(fight(), `hb:${ran}`)).owed)).toEqual([1, 1, 2, 2, 3]);
  });

  it("break: Spark Arrestor taking the owed below 0, caught by its example", () => {
    expect(() => arrestorExample(withRisk(unfloored))).toThrow(/a highball of no carriage with Spark Arrestor/);
  });
});

// ---- promise 11 -------------------------------------------------------------------------------------------------------

/** The train's state as JSON text, in the fight and in the run, from a sim. */
const trainOf = (es: EncSim): string => JSON.stringify([es.enc.mech?.[TRAIN] ?? null, es.run.mech?.[TRAIN] ?? null]);

/**
 * Promise 11's example on the risk module `m`: a highball every turn for ten turns, with the train's state compared
 * before and after each of `m`'s members the engine and the search call (`init`, both hooks, `value`, `observe` and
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
    hooks: { turnStart: watch("turnStart", m.hooks.turnStart!), turnEnd: watch("turnEnd", m.hooks.turnEnd!) },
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
  for (const [name, least] of [["init", 1], ["turnStart", 11], ["turnEnd", 10], ["value", 10], ["observe", 10], ["count cinders", 10]] as const)
    expect(calls[name] ?? 0, `the ash's ${name} was called`).toBeGreaterThanOrEqual(least);
  expect(stubIn(s, game)).toEqual({ heat: STUB_HEAT * 11, whistles: 10, highballs: 10 } satisfies StubTrain);
  expect(ashIn(s, game).thrown, "the ash billed every highball").toBe(20);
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

  it("a Cinder owed costs a card of the next hand; one held has cost its health by then, so nothing more", () => {
    expect(value(leafOf(fight(), ""))).toBe(0);
    expect(value(leafOf(fight(), "hb:5"))).toBeCloseTo(-3 * CARD_WORTH, 9);
    const two = whistle(fight(), "hb:5").state;
    expect(value(leafOf(two, ""))).toBe(0);
    expect(leafOf(keepCinders(two, 0), "").run.hp - leafOf(two, "").run.hp).toBe(3 * T.burn);
    expect(value(leafOf(two, "throw:1"))).toBeCloseTo(-CARD_WORTH, 9);
  });

  it("the search's sum reads it, and a won leaf is worth nothing: no next start comes", () => {
    const leaf = leafOf(fight(), "hb:5");
    expect(mechValue(read(leaf))).toBeCloseTo(-3 * CARD_WORTH, 9);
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

describe("the Cinders count", () => {
  const count = ASH_COUNTS[0]!;
  const n = (s: GameState): number => count.read(read(s), ashIn(s)) as number;

  it("reads the Cinders in the draw pile and the hand", () => {
    expect(n(fight())).toBe(0);
    // Seven land: five are drawn, two wait on top of the draw pile.
    const s = whistle(fight(), "throw:7").state;
    expect([cindersIn(s, "hand").length, cindersIn(s, "draw").length]).toEqual([5, 2]);
    expect(n(s)).toBe(7);
    // Held at the whistle, they burn away and leave the count.
    expect(n(leafOf(s, ""))).toBe(2);
  });

  it("set as a card or a rule would: lowered, the hand's burn first; to 0, every one; raised, new ones on top of the draw pile, billed", () => {
    const s = whistle(fight(), "throw:7").state;
    const lowered = edit(s, (es) => count.set(es, ashState(es), 4));
    expect([cindersIn(lowered, "hand").length, cindersIn(lowered, "draw").length, cindersIn(lowered, "exhausted").length]).toEqual([2, 2, 3]);
    const none = edit(s, (es) => count.set(es, ashState(es), 0));
    expect(n(none)).toBe(0);
    expect(cindersIn(none, "exhausted")).toHaveLength(7);
    const raised = edit(none, (es) => count.set(es, ashState(es), 2));
    expect(cindersIn(raised, "draw")).toHaveLength(2);
    expect(ashIn(raised).thrown).toBe(9);
    // Taken away before the whistle, nothing burns as the turn ends.
    expect(endOf(whistle(none, "").events, 2).filter((e) => e.e === "hp")).toEqual([]);
  });

  it("its sentence and its claims: raised by the turn, lowered by a card and the turn, the hand at the turn's start and a cost at its end", () => {
    expect(count).toMatchObject({ id: "cinders", name: "Cinders", on: "fight", mechanic: "the ash", says: "Ash from running flat out. It clogs my next hand and burns me." });
    expect(count.claims).toEqual({ raisedBy: ["turn"], loweredBy: ["card", "turn"], does: [{ move: "hand", when: "turn-start" }, { move: "costs", when: "turn-end" }] });
  });
});

// ---- what a player sees -------------------------------------------------------------------------------------------------

describe("the ash's words", () => {
  const view = (v: Partial<AshView>): Json => ({ owed: 0, burn: T.burn, cinders: 0, burns: true, ...v }) as unknown as Json;

  it("what it owes, between the whistle and the next start", () => {
    expect(ashNarrate(view({ owed: 2 }))).toEqual(["2 Cinders thrown into your next hand."]);
    expect(ashNarrate(view({ owed: 1 }))).toEqual(["1 Cinder thrown into your next hand."]);
  });

  it("in the turn, the count and what holding one costs; under fork F2's stay, the count alone; with none, nothing", () => {
    expect(ashNarrate(view({ cinders: 3 }))).toEqual(["Cinders: 3. Each one in your hand when your turn ends burns for 2."]);
    expect(ashNarrate(view({ cinders: 3, burns: false }))).toEqual(["Cinders: 3."]);
    expect(ashNarrate(view({}))).toEqual([]);
  });

  it("observe reads the fight: at the leaf after a highball over a held hand, and in the turn after", () => {
    const two = whistle(fight(), "hb:5").state;
    const leaf = leafOf(two, "hb:3");
    expect(ash.observe!(read(leaf), ashIn(leaf))).toEqual({ owed: 2, burn: T.burn, cinders: 0, burns: true });
    expect(ashNarrate(ash.observe!(read(two), ashIn(two)))).toEqual(["Cinders: 3. Each one in your hand when your turn ends burns for 2."]);
  });

  it("its lines for its events, told in the log", () => {
    const tell = (ev: string, n: number) => ashTell({ by: ASH, ev, n });
    expect([tell("thrown", 3), tell("landed", 1), tell("landed", 3), tell("burned", 1), tell("burned", 2)]).toEqual([
      "3 Cinders will land in your next hand.",
      "1 Cinder lands on top of your draw pile.",
      "3 Cinders land on top of your draw pile.",
      "The Cinder still in your hand burns you.",
      "The 2 Cinders still in your hand burn you.",
    ]);
    expect(ashTell({ by: TRAIN, ev: "thrown", n: 3 })).toBeNull();
    const told = flat(whistle(whistle(fight(), "hb:1").state, "").events).flatMap((e) => (e.e === "mech" && e.by === ASH ? [e.told] : []));
    expect(told).toEqual(["The Cinder still in your hand burns you."]);
  });

  it("its rules, at its numbers", () => {
    expect(ash.rules.map((r) => r.id)).toEqual(["ash.throw", "ash.burn", "ash.gone", "ash.apart"]);
    expect(ash.rules.find((r) => r.id === "ash.throw")!.text).toContain(`one Cinder for every ${T.per} carriages`);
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
  });

});
