// The 20 core operations (bible part 1 section 8) run through the interpreter
// on small hand-built encounters. Unit: operations and text (U2).

import { beforeEach, describe, expect, it, vi } from "vitest";

// The engine functions the operations call are stand-ins (fakes.ts) that record
// each call; computeHit and isAttack (rule 64) stay real.
vi.mock("../../src/engine/encounter.ts", async () => (await import("./fakes.ts")).encounterFakes);
vi.mock("../../src/engine/triggers.ts", async () => (await import("./fakes.ts")).triggerFakes);
vi.mock("../../src/engine/statuses.ts", async () => (await import("./fakes.ts")).statusFakes);
vi.mock("../../src/engine/zones.ts", async () => (await import("./fakes.ts")).zoneFakes);
vi.mock("../../src/engine/scry.ts", async () => (await import("./fakes.ts")).scryFakes);
vi.mock("../../src/engine/pairs.ts", async () => (await import("./fakes.ts")).pairFakes);
vi.mock("../../src/engine/intents.ts", async () => (await import("./fakes.ts")).intentFakes);
vi.mock("../../src/run/flags.ts", async () => (await import("./fakes.ts")).flagFakes);
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig()), ...(await import("./fakes.ts")).damageFakes }));

import type { Effect, EffectCtx, Op } from "../../src/index.ts";
import { actionId, cardId, cardUid, enemyUid, flagId, pushEffect, runEffect, stepKey, withTuning } from "../../src/index.ts";
import type { Call } from "./fakes.ts";
import { calls, hooks, reset } from "./fakes.ts";
import { GOON, RAT, cardCtx, ctxFrom, makeEs, makeGame, uid } from "./fixture.ts";

beforeEach(reset);

const chosen = { sel: "chosen" } as const;
const allEnemies = { sel: "allEnemies" } as const;
const dmg = (amount: number, extra: Partial<Extract<Op, { op: "damage" }>> = {}): Op => ({ op: "damage", amount, times: 1, target: chosen, ...extra });
const apply = (status: "grit" | "exposed" | "shaken" | "bleeding", stacks: number, target: Extract<Op, { op: "applyStatus" }>["target"] = chosen): Op => ({
  op: "applyStatus",
  status,
  stacks,
  target,
});

const hits = () => calls.filter((c): c is Extract<Call, { fn: "hit" }> => c.fn === "hit");
const hitTargets = () => hits().map((h) => (h.target.unit === "enemy" ? h.target.uid : "player"));
const enemyCtx = (n: number): EffectCtx => ctxFrom({ src: "enemy", enemy: enemyUid(n) });

describe("damage", () => {
  it("rule 64: damage from an Attack card is an attack; from a Skill, a Habit, a relic or the Scene it is not", () => {
    const es = makeEs({ enemies: [{ hp: 99 }] });
    runEffect(es, [dmg(6)], cardCtx(1, { attack: true }), null);
    runEffect(es, [dmg(6)], cardCtx(1, { attack: false }), null);
    runEffect(es, [dmg(3, { target: { sel: "subject" } })], ctxFrom({ src: "habit", card: cardUid(2) }, { subject: { subj: "enemy", uid: uid(1) } }), null);
    runEffect(es, [dmg(3, { target: { sel: "subject" } })], ctxFrom({ src: "relic", relic: "r" as never }, { subject: { subj: "enemy", uid: uid(1) } }), null);
    runEffect(es, [dmg(2, { target: { sel: "player" } })], ctxFrom({ src: "scene" }), null);
    expect(hits().map((h) => [h.source, h.attack])).toEqual([
      ["card", true],
      ["card", false],
      ["habit", false],
      ["relic", false],
      ["scene", false],
    ]);
  });

  it("rule 67: each hit is dealt separately (Flurry)", () => {
    const es = makeEs({ enemies: [{ hp: 99 }] });
    runEffect(es, [dmg(3, { times: 3 })], cardCtx(1), null);
    expect(hits().map((h) => h.base)).toEqual([3, 3, 3]);
  });

  it("rule 68 (order), DESIGN 5.1: Bar Brawl's hits are the outer loop and its targets go left to right inside each", () => {
    const es = makeEs({ enemies: [{ hp: 99 }, { hp: 99 }, { hp: 99 }] });
    runEffect(es, [dmg(4, { times: 2, target: allEnemies })], cardCtx(null), null);
    expect(hitTargets()).toEqual([uid(1), uid(2), uid(3), uid(1), uid(2), uid(3)]);
  });

  it("rule 70: a hit aimed at an enemy that died does nothing to it, and the other targets are still hit", () => {
    const es = makeEs({ enemies: [{ hp: 4 }, { hp: 99 }] });
    runEffect(es, [dmg(4, { times: 2, target: allEnemies })], cardCtx(null), null);
    expect(hitTargets()).toEqual([uid(1), uid(2), uid(2)]);
  });

  it("rule 70: once the chosen target dies, the rest of the effect does nothing to it (Rough Up on a rat)", () => {
    const es = makeEs({ enemies: [{ hp: 5 }, { hp: 5 }] });
    runEffect(es, [dmg(9), apply("exposed", 1)], cardCtx(2), null);
    expect(calls.filter((c) => c.fn === "status")).toEqual([]);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([uid(1)]);
  });

  it("rule 70: Flurry's later hits do nothing once its target is dead", () => {
    const es = makeEs({ enemies: [{ hp: 3 }, { hp: 99 }] });
    runEffect(es, [dmg(3, { times: 3 })], cardCtx(1), null);
    expect(hitTargets()).toEqual([uid(1)]);
  });

  describe("rule 70 where the game re-aims (Tuning.repeatHitsRetarget; LN447: a repeat's later firings are never lost)", () => {
    const reaims = withTuning(makeGame(), { repeatHitsRetarget: true });
    const statuses = () => calls.flatMap((c) => (c.fn === "status" && c.unit.unit === "enemy" ? [`${c.status}@${c.unit.uid}`] : []));

    it("Flurry's later hits land on the leftmost enemy standing once its target is dead", () => {
      const es = makeEs({ game: reaims, enemies: [{ hp: 99 }, { hp: 3 }, { hp: 99 }] });
      runEffect(es, [dmg(3, { times: 3 })], cardCtx(2), null);
      expect(hitTargets()).toEqual([uid(2), uid(1), uid(1)]);
    });

    it("each later hit re-aims as it comes: a second kill moves the next hit on again", () => {
      const es = makeEs({ game: reaims, enemies: [{ hp: 3 }, { hp: 3 }, { hp: 99 }] });
      runEffect(es, [dmg(3, { times: 4 })], cardCtx(2), null);
      expect(hitTargets()).toEqual([uid(2), uid(1), uid(3), uid(3)]);
    });

    it("a later damage part of the same card lands on the next enemy, every one of its hits", () => {
      const es = makeEs({ game: reaims, enemies: [{ hp: 99 }, { hp: 8 }] });
      runEffect(es, [dmg(8), dmg(2, { times: 3 })], cardCtx(2), null);
      expect(hits().map((h) => [h.target.unit === "enemy" ? h.target.uid : "player", h.base])).toEqual([[uid(2), 8], [uid(1), 2], [uid(1), 2], [uid(1), 2]]);
    });

    it("a count on the target still reads the enemy first chosen, which is gone, so it counts 0", () => {
      const es = makeEs({ game: reaims, enemies: [{ hp: 99, statuses: { exposed: 1 } }, { hp: 6, statuses: { exposed: 1 } }] });
      const angle = { base: 4, per: 4, of: { count: "differentStatusesOn", target: chosen } } as const;
      runEffect(es, [dmg(6), dmg(0, { amount: angle })], cardCtx(2), null);
      expect(hits().map((h) => h.base)).toEqual([6, 4]);
    });

    it("a status aimed at the gone enemy still does nothing, and is not moved", () => {
      const es = makeEs({ game: reaims, enemies: [{ hp: 99 }, { hp: 5 }] });
      runEffect(es, [dmg(9), apply("bleeding", 3)], cardCtx(2), null);
      expect(statuses()).toEqual([]);
      expect(es.enc.enemies[0]!.statuses.bleeding).toBe(0);
    });

    it("damage aimed at no chosen enemy does not re-aim: every enemy's, and a trigger's at its subject", () => {
      const es = makeEs({ game: reaims, enemies: [{ hp: 4 }, { hp: 3 }, { hp: 99 }] });
      runEffect(es, [dmg(4, { times: 2, target: allEnemies })], cardCtx(null), null);
      expect(hitTargets()).toEqual([uid(1), uid(2), uid(3), uid(3)]);
      reset();
      const relic = (n: number) => ctxFrom({ src: "relic", relic: "r" as never }, { subject: { subj: "enemy", uid: uid(n) } });
      const more = makeEs({ game: reaims, enemies: [{ hp: 3 }, { hp: 99 }] });
      runEffect(more, [dmg(3, { times: 2, target: { sel: "subject" } })], relic(1), null);
      runEffect(more, [dmg(3, { target: { sel: "subject" } })], relic(1), null);
      expect(hitTargets()).toEqual([uid(1)]);
    });

    it("with no enemy left standing the later hits do nothing", () => {
      const es = makeEs({ game: reaims, enemies: [{ hp: 3 }] });
      runEffect(es, [dmg(3, { times: 3 })], cardCtx(1), null);
      expect(hitTargets()).toEqual([uid(1)]);
    });
  });

  it("rule 39: a hit that wins the encounter ends the effect at once", () => {
    const es = makeEs({ enemies: [{ hp: 4 }] });
    runEffect(es, [dmg(4), { op: "block", amount: 5 }], cardCtx(1), { done: "cardPlayed", card: cardUid(1) });
    expect(es.enc.outcome).toBe("victory");
    expect(calls.map((c) => c.fn)).toEqual(["hit"]);
  });

  it("an amount is worked out per target when it reads the target (Every Angle against all enemies)", () => {
    const es = makeEs({ enemies: [{ hp: 99, statuses: { exposed: 1 } }, { hp: 99 }] });
    const angle = { base: 4, per: 4, of: { count: "differentStatusesOn", target: chosen } } as const;
    runEffect(es, [dmg(0, { amount: angle, target: allEnemies })], cardCtx(null), null);
    expect(hits().map((h) => h.base)).toEqual([8, 4]);
  });
});

describe("applyStatus", () => {
  it("rule 79 (order): each status triggers what watches for it before the next status is applied (Rumor Mill with Con Artist)", () => {
    const es = makeEs({ enemies: [{ hp: 99 }, { hp: 99 }] });
    hooks.onStatus = (es2, unit, ctx) => {
      if (unit.unit !== "enemy" || ctx.source.src !== "card") return;
      pushEffect(es2, [dmg(3, { target: { sel: "subject" } })], ctxFrom({ src: "habit", card: cardUid(9) }, { subject: { subj: "enemy", uid: unit.uid } }), null);
    };
    runEffect(es, [apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)], cardCtx(null, { attack: false }), null);
    const trace = calls.map((c) => (c.fn === "status" ? `${c.status}@${c.unit.unit === "enemy" ? c.unit.uid : "p"}` : c.fn === "hit" ? `hit@${c.target.unit === "enemy" ? c.target.uid : "p"}` : c.fn));
    expect(trace).toEqual(["shaken@1", "hit@1", "shaken@2", "hit@2", "exposed@1", "hit@1", "exposed@2", "hit@2"]);
  });

  it("rule 70: a status aimed at all enemies skips one that a trigger killed", () => {
    const es = makeEs({ enemies: [{ hp: 3 }, { hp: 99 }] });
    hooks.onStatus = (es2, unit) => {
      if (unit.unit === "enemy") pushEffect(es2, [dmg(3, { target: { sel: "subject" } })], ctxFrom({ src: "habit", card: cardUid(9) }, { subject: { subj: "enemy", uid: unit.uid } }), null);
    };
    runEffect(es, [apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)], cardCtx(null), null);
    const statuses = calls.filter((c) => c.fn === "status").map((c) => (c.fn === "status" && c.unit.unit === "enemy" ? `${c.status}@${c.unit.uid}` : ""));
    expect(statuses).toEqual(["shaken@1", "shaken@2", "exposed@2"]);
  });

  it("an enemy's intent applies to itself, to you, and to every enemy (Size Up, Grab, Hold the Note)", () => {
    const es = makeEs({ enemies: [{}, {}] });
    runEffect(es, [apply("grit", 1, { sel: "self" }), apply("exposed", 2, { sel: "player" }), apply("grit", 1, allEnemies)], enemyCtx(2), null);
    expect(es.enc.enemies.map((e) => e.statuses.grit)).toEqual([1, 2]);
    expect(es.enc.player.statuses.exposed).toBe(2);
  });

  it("zero stacks apply nothing", () => {
    const es = makeEs();
    runEffect(es, [apply("shaken", 0)], cardCtx(1), null);
    expect(calls).toEqual([]);
  });
});

describe("the other card operations", () => {
  it("block, draw, scry and gainEnergy", () => {
    const es = makeEs();
    runEffect(es, [{ op: "block", amount: 5 }, { op: "draw", n: 2 }, { op: "scry", n: 3 }, { op: "gainEnergy", n: 1 }], cardCtx(null), null);
    expect(calls).toEqual([
      { fn: "block", unit: { unit: "player" }, n: 5 },
      { fn: "draw", n: 2 },
      { fn: "scry", n: 3 },
    ]);
    expect(es.enc.player.energy).toBe(4);
    expect(es.log.events).toEqual([{ e: "energy", delta: 1, after: 4 }]);
  });

  it("gainGrit: Dutch Courage gains Grit equal to Drunk, and nothing at Drunk 0", () => {
    const es = makeEs();
    const courage: Op = { op: "gainGrit", n: { base: 0, per: 1, of: { count: "drunk" } } };
    runEffect(es, [courage], cardCtx(null), null);
    expect(calls).toEqual([]);
    es.enc.player.drunk = 3;
    runEffect(es, [courage], cardCtx(null), null);
    expect(calls).toEqual([{ fn: "status", unit: { unit: "player" }, status: "grit", stacks: 3 }]);
  });

  it("rule 56: Bluff changes only the shown intent to Hesitate; the pattern's cursor does not move", () => {
    const es = makeEs();
    const before = { ...es.enc.enemies[0]!.cursor };
    runEffect(es, [{ op: "changeIntent", target: chosen, to: "hesitate" }], cardCtx(1), null);
    expect(es.enc.enemies[0]!.intent).toEqual({ action: actionId("bite"), hesitate: true });
    expect(es.enc.enemies[0]!.cursor).toEqual(before);
    expect(es.enc.enemies[1]!.intent!.hesitate).toBe(false);
    expect(es.log.events).toEqual([{ e: "intent", actor: uid(1), action: actionId("bite"), hesitate: true }]);
  });

  it("setPaired: Master Plan pairs the drawn card while it is still in the hand", () => {
    const es = makeEs({ deck: ["jab", "snoop"] });
    es.enc.piles.hand = [{ uid: cardUid(1), paired: false }];
    const ctx = (n: number) => ctxFrom({ src: "habit", card: cardUid(5) }, { subject: { subj: "card", uid: cardUid(n) } });
    runEffect(es, [{ op: "setPaired" }], ctx(1), null);
    runEffect(es, [{ op: "setPaired" }], ctx(2), null);
    expect(calls).toEqual([{ fn: "makePaired", card: cardUid(1) }]);
  });

  it("rule 94: an if on Paired runs its then-branch for a Paired card and its else-branch otherwise (Pick the Lock)", () => {
    const pick: Effect = [{ op: "if", cond: { cond: "paired" }, then: [{ op: "draw", n: 2 }], else: [{ op: "draw", n: 1 }] }];
    runEffect(makeEs(), pick, cardCtx(null, { paired: true }), null);
    runEffect(makeEs(), pick, cardCtx(null, { paired: false }), null);
    expect(calls).toEqual([
      { fn: "draw", n: 2 },
      { fn: "draw", n: 1 },
    ]);
  });

  it("rule 68 (order): an if's branch runs where the if is written (Double Cross, then Gain Block)", () => {
    const es = makeEs({ enemies: [{ hp: 99 }] });
    runEffect(es, [dmg(7), { op: "if", cond: { cond: "paired" }, then: [dmg(7)], else: [] }, { op: "block", amount: 1 }], cardCtx(1, { paired: true }), null);
    expect(calls.map((c) => c.fn)).toEqual(["hit", "hit", "block"]);
  });
});

describe("enemy and Scene operations", () => {
  it("rules 64, 67: an attack intent is an attack on the player, one hit at a time", () => {
    const es = makeEs();
    runEffect(es, [{ op: "attack", amount: 3, times: 2 }], enemyCtx(1), null);
    expect(hits()).toEqual([
      { fn: "hit", target: { unit: "player" }, base: 3, attack: true, source: "enemy" },
      { fn: "hit", target: { unit: "player" }, base: 3, attack: true, source: "enemy" },
    ]);
  });

  it("rule 69: a hit that drops the player to 0 HP ends the encounter before the next hit", () => {
    const es = makeEs();
    es.run.hp = 3;
    runEffect(es, [{ op: "attack", amount: 3, times: 3 }], enemyCtx(1), null);
    expect(es.enc.outcome).toBe("loss");
    expect(hits()).toHaveLength(1);
  });

  it("an enemy that is gone does nothing", () => {
    const es = makeEs();
    runEffect(es, [{ op: "attack", amount: 3, times: 1 }], enemyCtx(9), null);
    expect(calls).toEqual([]);
  });

  it("gainBlock: itself, or the enemy on its left", () => {
    const es = makeEs({ enemies: [{}, {}] });
    runEffect(es, [{ op: "gainBlock", amount: 10, target: { sel: "self" } }, { op: "gainBlock", amount: 3, target: { sel: "leftOfSelf" } }], enemyCtx(2), null);
    expect(es.enc.enemies.map((e) => e.block)).toEqual([3, 10]);
  });

  it("rules 54-55: arrivals join until N of that enemy are on the board, with the case's step for that enemy (rule 142)", () => {
    const es = makeEs({ enemies: [{ enemy: GOON }, {}] });
    runEffect(es, [{ op: "summon", enemy: GOON, count: 3, upTo: 2 }, { op: "summon", enemy: RAT, count: 2, upTo: null }], ctxFrom({ src: "scene" }), null);
    expect(calls).toEqual([
      { fn: "addEnemy", enemy: GOON, ownStep: stepKey("second") },
      { fn: "addEnemy", enemy: RAT, ownStep: null },
      { fn: "addEnemy", enemy: RAT, ownStep: null },
    ]);
  });

  it("rules 58, 40: enemies flee one at a time, each defeated and settled, and nothing happens after victory", () => {
    const es = makeEs({ enemies: [{ enemy: GOON }, {}, { enemy: GOON }] });
    runEffect(es, [{ op: "flee", target: { sel: "named", enemy: GOON } }], ctxFrom({ src: "step", step: stepKey("first") }), null);
    expect(calls).toEqual([
      { fn: "defeat", enemy: uid(1), how: "fled" },
      { fn: "settle" },
      { fn: "defeat", enemy: uid(3), how: "fled" },
      { fn: "settle" },
    ]);
    reset();
    runEffect(es, [{ op: "flee", target: allEnemies }, { op: "heal", amount: 5 }], ctxFrom({ src: "step", step: stepKey("first") }), null);
    expect(es.enc.outcome).toBe("victory");
    expect(calls.map((c) => c.fn)).toEqual(["defeat", "settle"]);
  });

  it("rule 63: Junk goes to the discard pile, or on top of the draw pile at the front of the window (rule 89), leaving when its card says", () => {
    const es = makeEs();
    es.enc.piles.window = [cardUid(50)];
    runEffect(es, [{ op: "addJunk", card: cardId("bruise"), to: "discard" }, { op: "addJunk", card: cardId("chalked_palm"), to: "drawTop" }], enemyCtx(1), null);
    expect(es.enc.piles.discard).toEqual([cardUid(1)]);
    expect(es.enc.piles.window).toEqual([cardUid(2), cardUid(50)]);
    // Rule 129: named by where it was gained, the encounter's turn 1 (yours), and not by its uid.
    expect(es.run.deck[cardUid(1)]).toEqual({ uid: cardUid(1), card: cardId("bruise"), tier: 0, lifetime: "encounter", origin: "test_case/t1p/bruise#0" });
    expect(es.run.deck[cardUid(2)]!.lifetime).toBe("act");
    expect(es.log.events).toEqual([
      { e: "cardGained", card: cardUid(1), def: cardId("bruise"), tier: 0, lifetime: "encounter" },
      { e: "cardMoved", card: cardUid(1), from: "deck", to: "discard", index: 0 },
      { e: "cardGained", card: cardUid(2), def: cardId("chalked_palm"), tier: 0, lifetime: "act" },
      { e: "cardMoved", card: cardUid(2), from: "deck", to: "window", index: 0 },
    ]);
  });

  it("rule 144: a temporary card goes to the hand, or to the discard pile when the hand is full", () => {
    const es = makeEs({ deck: ["jab", "jab", "jab", "jab", "jab", "jab", "jab", "jab", "jab"] });
    es.enc.piles.hand = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ uid: cardUid(n), paired: false }));
    const add: Op = { op: "addCard", card: cardId("jab"), upgraded: true, temporary: true };
    runEffect(es, [add, add], enemyCtx(1), null);
    expect(es.enc.piles.hand.map((h) => h.uid)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => cardUid(n)));
    expect(es.enc.piles.discard).toEqual([cardUid(11)]);
    // Rule 129: two Jabs gained at one moment are told apart by how many came before.
    expect(es.run.deck[cardUid(10)]).toEqual({ uid: cardUid(10), card: cardId("jab"), tier: 1, lifetime: "encounter", origin: "test_case/t1p/jab#0" });
    expect(es.run.deck[cardUid(11)]!.origin).toBe("test_case/t1p/jab#1");
  });
});

describe("case and run operations", () => {
  it("setFlag, reward, heal and swapAction", () => {
    const es = makeEs();
    const flag = flagId("letter_burned");
    const swap = { actor: { actor: "enemy", enemy: RAT }, from: actionId("bite"), to: actionId("lurk") } as const;
    runEffect(
      es,
      [
        { op: "setFlag", flag },
        { op: "reward", grant: { grant: "gold", amount: 15 } },
        { op: "reward", grant: { grant: "relic", tier: "normal" } },
        { op: "heal", amount: 30 },
        { op: "swapAction", ...swap },
      ],
      ctxFrom({ src: "case" }),
      null,
    );
    expect(es.run.flags).toEqual([flag]);
    expect(es.run.gold).toBe(114);
    expect(es.enc.bonusRewards).toEqual([{ grant: "relic", tier: "normal" }]);
    expect(es.run.hp).toBe(70);
    expect(es.enc.swaps).toEqual([swap]);
    expect(calls.map((c) => c.fn)).toEqual(["setFlag", "heal", "refreshSwaps"]);
    expect(es.log.events).toEqual([
      { e: "gold", delta: 15, after: 114 },
      { e: "hp", unit: { unit: "player" }, delta: 20, after: 70, cause: "heal" },
    ]);
  });
});
