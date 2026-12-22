// The effect interpreter (rules 16, 39, 68, 70, 71, 94; section 8's amounts,
// conditions and selectors). Unit: operations and text (U2).

import { beforeEach, describe, expect, it, vi } from "vitest";

// The engine functions this unit calls are stand-ins (fakes.ts), so these tests check the interpreter alone.
vi.mock("../../src/engine/encounter.ts", async () => (await import("./fakes.ts")).encounterFakes);
vi.mock("../../src/engine/triggers.ts", async () => (await import("./fakes.ts")).triggerFakes);
vi.mock("../../src/engine/statuses.ts", async () => (await import("./fakes.ts")).statusFakes);

import type { Effect, EncSim, Op, OpModule } from "../../src/index.ts";
import {
  actorOf,
  cardUid,
  drive,
  enemyUid,
  evalAmount,
  evalCondition,
  flagId,
  pause,
  pushEffect,
  runEffect,
  selectEnemies,
  selectUnits,
  stepKey,
} from "../../src/index.ts";
import { calls, reset } from "./fakes.ts";
import { GOON, cardCtx, ctxFrom, makeEs, makeGame, uid } from "./fixture.ts";

beforeEach(reset);

/**
 * A game whose `heal` operation only records its amount in `trace`, so an
 * effect of heals is a script of numbered steps. `onHeal` lets a test act at
 * a given step (end the encounter, pause, nest another effect).
 */
function tracer(onHeal: (n: number, es: EncSim) => void = () => {}) {
  const trace: number[] = [];
  const heal: OpModule<"heal"> = {
    execute(op, _ctx, es) {
      const n = op.amount as number;
      trace.push(n);
      onHeal(n, es);
    },
    text: () => "",
  };
  return { trace, game: makeGame({ heal }) };
}

const step = (n: number): Op => ({ op: "heal", amount: n });
const steps = (...ns: number[]): Effect => ns.map(step);

describe("the frame stack", () => {
  it("rule 68 (order): parts run one at a time in the order written", () => {
    const { trace, game } = tracer();
    const es = makeEs({ game });
    runEffect(es, steps(1, 2, 3), cardCtx(null), null);
    expect(trace).toEqual([1, 2, 3]);
    expect(es.stack).toEqual([]);
  });

  it("rule 16: a played card moves on only after its text finishes, branches included", () => {
    const { trace, game } = tracer((n) => {
      if (n === 1) expect(calls).toEqual([]);
    });
    const es = makeEs({ game });
    const effect: Effect = [step(1), { op: "if", cond: { cond: "paired" }, then: steps(2), else: [] }];
    runEffect(es, effect, cardCtx(null, { paired: true }), { done: "cardPlayed", card: cardUid(7) });
    expect(trace).toEqual([1, 2]);
    expect(calls).toEqual([{ fn: "finishCardPlay", card: cardUid(7) }]);
  });

  it("rule 16: a card with no text still moves on", () => {
    const es = makeEs();
    runEffect(es, [], cardCtx(null), { done: "cardPlayed", card: cardUid(3) });
    expect(calls).toEqual([{ fn: "finishCardPlay", card: cardUid(3) }]);
  });

  it("rule 39: once the encounter ends nothing else happens, not even the rest of the effect", () => {
    const { trace, game } = tracer((n, es) => {
      if (n === 2) es.enc.outcome = "victory";
    });
    const es = makeEs({ game });
    runEffect(es, steps(1, 2, 3), cardCtx(null), { done: "cardPlayed", card: cardUid(1) });
    expect(trace).toEqual([1, 2]);
    expect(calls).toEqual([]);
  });

  it("a pause moves the stack into the pending choice, and drive resumes where it stopped", () => {
    const { trace, game } = tracer((n, es) => {
      if (n === 2) pause(es, { choice: "scryPlace", revealed: [cardUid(4)], shuffledAt: null });
    });
    const es = makeEs({ game });
    runEffect(es, steps(1, 2, 3), cardCtx(null), { done: "cardPlayed", card: cardUid(1) });
    expect(trace).toEqual([1, 2]);
    expect(es.stack).toEqual([]);
    const pending = es.enc.pending!;
    expect(pending.choice).toEqual({ choice: "scryPlace", revealed: [cardUid(4)], shuffledAt: null });
    expect(pending.stack.map((f) => f.next)).toEqual([2]);
    // The paused state is plain data.
    expect(JSON.parse(JSON.stringify(pending))).toEqual(pending);

    // What placeScried does once the last card is placed.
    es.enc.pending = null;
    es.stack.push(...pending.stack);
    drive(es);
    expect(trace).toEqual([1, 2, 3]);
    expect(calls).toEqual([{ fn: "finishCardPlay", card: cardUid(1) }]);
  });

  it("rule 68 (order): an effect started inside another finishes before the outer effect goes on", () => {
    // Step 2 stands for a hit that fills a step whose on-fill effect runs at once.
    const { trace, game } = tracer((n, es) => {
      if (n === 2) {
        runEffect(es, steps(20, 21), cardCtx(null), null);
        trace.push(22); // the outer operation's own code after the nested effect
      }
    });
    const es = makeEs({ game });
    runEffect(es, steps(1, 2, 3), cardCtx(null), null);
    expect(trace).toEqual([1, 2, 20, 21, 22, 3]);
  });

  it("pushed frames run before the frame below goes on (rule 79's triggers)", () => {
    const { trace, game } = tracer((n, es) => {
      if (n === 1) pushEffect(es, steps(10, 11), cardCtx(null), null);
    });
    const es = makeEs({ game });
    runEffect(es, steps(1, 2), cardCtx(null), null);
    expect(trace).toEqual([1, 10, 11, 2]);
  });
});

describe("amounts (section 8)", () => {
  it("a constant, and base + per × count for each count", () => {
    const es = makeEs({ deck: ["jab", "snoop", "ledger", "ace"], enemies: [{ statuses: { exposed: 1, bleeding: 2 } }, { enemy: GOON }, { enemy: GOON }] });
    es.enc.piles.window = [cardUid(9), cardUid(8)];
    es.enc.player.drunk = 3;
    es.enc.turn = 4;
    es.enc.progress.beats[0]!.steps[0]!.filled = true;
    // Hand: Jab [boot], Snoop [lens], Ledger [book, lens], Ace [wild]: boot, lens, book.
    es.enc.piles.hand = [1, 2, 3, 4].map((n) => ({ uid: cardUid(n), paired: false }));
    const ctx = cardCtx(1);
    const of = (count: Parameters<typeof evalAmount>[1]) => evalAmount(es, count, ctx);
    expect(of(7)).toBe(7);
    expect(of({ base: 0, per: 3, of: { count: "windowSize" } })).toBe(6);
    expect(of({ base: 0, per: 1, of: { count: "drunk" } })).toBe(3);
    expect(of({ base: 0, per: 3, of: { count: "differentSymbols", in: "otherCards" } })).toBe(9);
    expect(of({ base: 4, per: 4, of: { count: "differentStatusesOn", target: { sel: "chosen" } } })).toBe(12);
    expect(of({ base: 0, per: 1, of: { count: "filledSteps" } })).toBe(1);
    expect(of({ base: 0, per: 5, of: { count: "enemiesNamed", enemy: GOON } })).toBe(10);
  });

  it("a foe's own stacks, counted by so many at a time: what is left over does not count", () => {
    const es = makeEs({ enemies: [{ statuses: { grit: 7 } }, { statuses: { grit: 16 } }, {}] });
    const of = (n: number, every?: number) =>
      evalAmount(es, { base: 1, per: 1, of: { count: "statusStacks", status: "grit", target: { sel: "self" }, ...(every === undefined ? {} : { every }) } }, ctxFrom({ src: "enemy", enemy: enemyUid(n) }));
    expect([of(1), of(2), of(3)]).toEqual([8, 17, 1]);
    expect([of(1, 8), of(2, 8), of(3, 8)]).toEqual([1, 3, 1]);
  });

  it("rule 70: a count read from a target that is gone counts 0", () => {
    const es = makeEs({ enemies: [{ statuses: { exposed: 1 } }] });
    const amount = { base: 4, per: 4, of: { count: "differentStatusesOn", target: { sel: "chosen" } } } as const;
    expect(evalAmount(es, amount, cardCtx(2))).toBe(4);
  });

  it("counts only the statuses it names, where it names them", () => {
    const es = makeEs({ enemies: [{ statuses: { exposed: 2, grit: 3 } }] });
    const of = (among?: readonly ("exposed" | "shaken" | "grit")[]) =>
      evalAmount(es, { base: 0, per: 1, of: { count: "differentStatusesOn", target: { sel: "chosen" }, ...(among ? { among } : {}) } }, cardCtx(1));
    expect([of(), of(["exposed", "shaken"]), of(["shaken"])]).toEqual([2, 1, 0]);
  });

  it("rule 16: Theory counts the hand without the card being played, which has left it", () => {
    const es = makeEs({ deck: ["jab", "snoop"] });
    es.enc.piles.hand = [{ uid: cardUid(2), paired: false }];
    es.enc.piles.resolving = cardUid(1);
    expect(evalAmount(es, { base: 0, per: 3, of: { count: "differentSymbols", in: "otherCards" } }, cardCtx(null))).toBe(3);
  });
});

describe("conditions (section 8)", () => {
  it("rule 94: Paired reads whether the card was Paired as it left the hand", () => {
    const es = makeEs();
    expect(evalCondition(es, { cond: "paired" }, cardCtx(null, { paired: true }))).toBe(true);
    expect(evalCondition(es, { cond: "paired" }, cardCtx(null, { paired: false }))).toBe(false);
  });

  it("turnIs, flag set and unless set, statuses on enemies, an unfilled meter", () => {
    const es = makeEs({ enemies: [{ statuses: { exposed: 1, shaken: 1 } }, { statuses: { bleeding: 1 } }] });
    const ctx = cardCtx(null);
    es.enc.turn = 2;
    expect(evalCondition(es, { cond: "turnIs", turn: 2 }, ctx)).toBe(true);
    expect(evalCondition(es, { cond: "turnIs", turn: 3 }, ctx)).toBe(false);
    const burned = flagId("letter_burned");
    expect(evalCondition(es, { cond: "flag", flag: burned, set: true }, ctx)).toBe(false);
    expect(evalCondition(es, { cond: "flag", flag: burned, set: false }, ctx)).toBe(true);
    es.run.flags.push(burned);
    expect(evalCondition(es, { cond: "flag", flag: burned, set: true }, ctx)).toBe(true);
    expect(evalCondition(es, { cond: "statusesOnEnemies", statuses: ["exposed", "shaken", "bleeding"] }, ctx)).toBe(true);
    expect(evalCondition(es, { cond: "statusesOnEnemies", statuses: ["grit"] }, ctx)).toBe(false);
    expect(evalCondition(es, { cond: "hasMeter" }, ctx)).toBe(false);
    es.enc.progress.meter = { size: 4, filled: 3, done: false };
    expect(evalCondition(es, { cond: "hasMeter" }, ctx)).toBe(true);
    es.enc.progress.meter.filled = 4;
    expect(evalCondition(es, { cond: "hasMeter" }, ctx)).toBe(false);
  });
});

describe("selectors (rules 68, 70, 71)", () => {
  const es = makeEs({ enemies: [{}, { enemy: GOON }, {}, { enemy: GOON }] });
  const enemyCtx = (n: number) => ctxFrom({ src: "enemy", enemy: enemyUid(n) });

  it("rule 68: several targets are named left to right", () => {
    expect(selectEnemies(es, { sel: "allEnemies" }, cardCtx(null))).toEqual([uid(1), uid(2), uid(3), uid(4)]);
    expect(selectEnemies(es, { sel: "named", enemy: GOON }, cardCtx(null))).toEqual([uid(2), uid(4)]);
  });

  it("rule 70: the chosen enemy, or the trigger's subject, names nothing once it is gone", () => {
    expect(selectEnemies(es, { sel: "chosen" }, cardCtx(3))).toEqual([uid(3)]);
    expect(selectEnemies(es, { sel: "chosen" }, cardCtx(9))).toEqual([]);
    expect(selectEnemies(es, { sel: "chosen" }, cardCtx(null))).toEqual([]);
    expect(selectEnemies(es, { sel: "subject" }, { ...cardCtx(null), subject: { subj: "enemy", uid: uid(2) } })).toEqual([uid(2)]);
    expect(selectEnemies(es, { sel: "subject" }, { ...cardCtx(null), subject: { subj: "enemy", uid: uid(9) } })).toEqual([]);
  });

  it("self and the enemy on its left, for an enemy's intent", () => {
    expect(selectEnemies(es, { sel: "self" }, enemyCtx(3))).toEqual([uid(3)]);
    expect(selectEnemies(es, { sel: "leftOfSelf" }, enemyCtx(3))).toEqual([uid(2)]);
    expect(selectEnemies(es, { sel: "leftOfSelf" }, enemyCtx(1))).toEqual([]);
  });

  it("units: the player for player and for self on the player's effects", () => {
    expect(selectUnits(es, { sel: "player" }, enemyCtx(1))).toEqual([{ unit: "player" }]);
    expect(selectUnits(es, { sel: "self" }, cardCtx(null))).toEqual([{ unit: "player" }]);
    expect(selectUnits(es, { sel: "self" }, enemyCtx(2))).toEqual([{ unit: "enemy", uid: uid(2) }]);
    expect(selectUnits(es, { sel: "self" }, ctxFrom({ src: "scene" }))).toEqual([]);
    expect(selectUnits(es, { sel: "subject" }, { ...cardCtx(null), subject: { subj: "player" } })).toEqual([{ unit: "player" }]);
  });

  it("the actor: the player for cards, relics, Habits and the case; the enemy for its intent; none for the Scene", () => {
    expect(actorOf(cardCtx(null))).toEqual({ unit: "player" });
    expect(actorOf(ctxFrom({ src: "relic", relic: "r" as never }))).toEqual({ unit: "player" });
    expect(actorOf(ctxFrom({ src: "habit", card: cardUid(1) }))).toEqual({ unit: "player" });
    expect(actorOf(ctxFrom({ src: "step", step: stepKey("first") }))).toEqual({ unit: "player" });
    expect(actorOf(enemyCtx(2))).toEqual({ unit: "enemy", uid: uid(2) });
    expect(actorOf(ctxFrom({ src: "scene" }))).toBeNull();
  });
});
