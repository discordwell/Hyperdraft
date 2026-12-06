// The enemy turn: rules 51-54, 56, 72, 76, 77. Unit: engine (U1).

import { beforeAll, describe, expect, it, vi } from "vitest";
import { A, C, E, K, calls, capture, eid, labels, sim, uid } from "./harness.ts";
import { setFinishCardPlay } from "./fakes/interpreter.ts";
import { runEnemyTurn } from "../../src/engine/enemy-turn.ts";
import { addEnemy, arrivalOrigin, finishCardPlay, playCard } from "../../src/engine/encounter.ts";
import { startPlayerTurn } from "../../src/engine/turn.ts";
import { rngKeys } from "../../src/rng-keys.ts";

vi.mock("../../src/engine/interpreter.ts", () => import("./fakes/interpreter.ts"));
vi.mock("../../src/engine/zones.ts", () => import("./fakes/zones.ts"));
vi.mock("../../src/run/difficulty.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes/run.ts")).difficulty }));

beforeAll(() => setFinishCardPlay(finishCardPlay));

describe("the enemy turn", () => {
  it("rules 51, 52, 53 (order): each enemy left to right loses Block, bleeds, acts; the Scene; then decay, next intents", () => {
    const es = sim({
      caseId: K.fight,
      turn: 5,
      enemies: [
        { enemy: E.dummy, intent: A.jab, block: 3, statuses: { exposed: 1 } },
        { enemy: E.dummy, intent: A.jab, statuses: { bleeding: 2 } },
      ],
      sceneIntent: A.smoke,
      statuses: { exposed: 1 },
    });
    const events = labels(capture(es, () => runEnemyTurn(es)));
    expect(events).toEqual([
      "[play]",
      "[enemyTurn]",
      "[enemyAct]",
      "block:e1:-3",
      // 3 times 1.5 because you are Exposed: 4 (rule 65), rounded down.
      "hit:player:4",
      "hp:player:-4",
      "[enemyAct]",
      "hp:e2:-2",
      "status:e2:bleeding:-1",
      "hit:player:4",
      "hp:player:-4",
      "[sceneAct]",
      // The Scene's damage is not an attack: no Exposed bonus (rules 64, 66).
      "hit:player:2",
      "hp:player:-2",
      "status:e1:exposed:-1",
      "intent:1:guard",
      "intent:2:guard",
      "intent:scene:smoke",
    ]);
    // Rule 76: your own Exposed is untouched by the enemy turn.
    expect(es.enc.player.statuses.exposed).toBe(1);
  });

  // Encounter v2 (2026-12-04; the owner: "I don't want a timer."): no turn number gives an enemy Grit.
  it("rule 51: no enemy gains Grit from the turn, however late", () => {
    const es = sim({ turn: 40, enemies: [{ enemy: E.dummy, intent: A.guard }] });
    const events = labels(capture(es, () => runEnemyTurn(es)));
    expect(events.filter((l) => l.startsWith("status:e1:grit"))).toEqual([]);
    expect(es.enc.enemies[0]!.statuses.grit).toBe(0);
  });

  it("rule 54: an enemy that arrives in the enemy turn does not act, and shows one intent, at rule 53", () => {
    const es = sim({ caseId: K.rats, enemies: [{ enemy: E.rat, intent: A.bite }, { enemy: E.rat, intent: A.bite }], sceneIntent: A.rats });
    const events = labels(capture(es, () => runEnemyTurn(es)));
    expect(events.filter((l) => l.startsWith("hit"))).toHaveLength(2);
    expect(events.filter((l) => l.startsWith("intent"))).toEqual(["intent:1:bite", "intent:2:bite", "intent:3:bite", "intent:scene:rats"]);
    expect(events.indexOf("arrived:3")).toBeLessThan(events.indexOf("intent:1:bite"));
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([1, 2, 3].map(eid));
  });

  // Regression (2026-12-06, BRIEF 5.8, the owner: "when you defeat the current enemy and new enemies come in, they
  // should not attack right away."): until then an arrival in your turn showed this turn's intent and bit in the enemy
  // turn that followed (2 hits here, not 1).
  it("rule 54: an enemy that arrives in your turn is just in: it shows the next turn's intent at once, sits the coming enemy turn out, and acts in the one after", () => {
    const es = sim({ caseId: K.rats, turn: 2, enemies: [{ enemy: E.rat, intent: A.bite }] });
    const events = labels(capture(es, () => addEnemy(es, E.rat, { origin: arrivalOrigin(es, E.rat), cast: null, ownStep: null, from: null })));
    expect(events).toEqual(["[play]", "arrived:2", "intent:2:bite"]);
    const rat = es.enc.enemies[1]!;
    expect(rat.justIn).toBe(true);
    // Rule 48's roll for the turn it acts on: the next one.
    expect(rat.cursor.taken).toBe(1);
    // Its Block stays and it does not bleed (rules 72, 77: for an enemy, when it acts).
    rat.block = 4;
    rat.statuses.bleeding = 2;
    const turn = labels(capture(es, () => runEnemyTurn(es)));
    expect(turn.filter((l) => l.startsWith("hit"))).toEqual(["hit:player:2"]);
    expect([rat.block, rat.hp, rat.statuses.bleeding]).toEqual([4, 5, 2]);
    // Rule 53: it keeps the intent it showed (no second intent of its own) and is just in no more.
    expect(turn.filter((l) => l.startsWith("intent:2"))).toEqual([]);
    expect([rat.justIn, rat.cursor.taken, rat.intent?.action]).toEqual([false, 1, A.bite]);
    es.enc.turn += 1;
    es.enc.phase = "player";
    const next = labels(capture(es, () => runEnemyTurn(es)));
    expect(next.filter((l) => l.startsWith("hit"))).toEqual(["hit:player:2", "hit:player:2"]);
  });

  it("rule 77: an enemy bleeds when it acts, and one that dies of it does not act", () => {
    const es = sim({ enemies: [{ enemy: E.dummy, intent: A.jab, hp: 2, statuses: { bleeding: 3 } }, { enemy: E.dummy, intent: A.guard }] });
    const events = labels(capture(es, () => runEnemyTurn(es)));
    expect(events).toContain("defeated:1");
    expect(events.some((l) => l.startsWith("hit"))).toBe(false);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([eid(2)]);
  });

  it("rule 72: an enemy's Block lasts through your turn and is removed when it acts", () => {
    const es = sim({ deck: [C.jab], unseen: [1], enemies: [{ enemy: E.dummy, intent: A.guard, block: 5 }] });
    capture(es, () => startPlayerTurn(es));
    expect(es.enc.enemies[0]!.block).toBe(5);
    // Removed, then Guard gains 5 again.
    const events = labels(capture(es, () => runEnemyTurn(es)));
    expect(events.slice(2, 5)).toEqual(["[enemyAct]", "block:e1:-5", "block:e1:5"]);
  });

  it("rule 39: once you are at 0 HP nothing else acts", () => {
    const es = sim({ hp: 3, caseId: K.fight, enemies: [{ enemy: E.dummy, intent: A.jab }, { enemy: E.dummy, intent: A.jab }], sceneIntent: A.smoke });
    const events = labels(capture(es, () => runEnemyTurn(es)));
    expect(es.enc.outcome).toBe("loss");
    expect(events.filter((l) => l.startsWith("hit"))).toEqual(["hit:player:3"]);
  });
});

describe("changed intents", () => {
  it("rules 56-57: a Bluffed enemy does nothing, and its pattern goes on as if the original action had happened", () => {
    const es = sim({ deck: [C.bluff], hand: [1], enemies: [{ enemy: E.dummy, intent: A.jab, taken: 1 }] });
    capture(es, () => playCard(es, uid(1), eid(1)));
    expect(es.enc.enemies[0]!.intent).toEqual({ action: A.jab, hesitate: true });
    expect(es.enc.piles.exhausted).toEqual([uid(1)]);
    const events = labels(capture(es, () => runEnemyTurn(es)));
    expect(events.some((l) => l.startsWith("hit"))).toBe(false);
    // Jab was replaced, not skipped: the cycle shows Guard next.
    expect(es.enc.enemies[0]!.intent).toEqual({ action: A.guard, hesitate: false });
  });

  it("rule 56: a Bluffed random pick still counts as picked for \"never twice in a row\"", () => {
    for (let s = 0; s < 20; s++) {
      const es = sim({ enemies: [{ enemy: E.goon, intent: A.grab }] });
      es.enc.enemies[0]!.cursor.lastPick = A.grab;
      es.enc.enemies[0]!.intent!.hesitate = true;
      (es.run as { seed: number }).seed = s;
      runEnemyTurn(es);
      expect(es.enc.enemies[0]!.intent!.action).toBe(A.punch);
    }
  });

  it("rule 48: a random pick is rolled when the intent is shown, from the actor's and turn's own stream", () => {
    const es = sim({ turn: 3, enemies: [{ enemy: E.goon, intent: A.punch }] });
    const key = rngKeys.statedIntent(es.enc.key, { actor: "enemy", uid: eid(1) }, 4);
    (es.run as { forced: Record<string, unknown> }).forced = { [key]: { forced: "pick", action: A.grab } };
    runEnemyTurn(es);
    expect(es.enc.enemies[0]!.intent!.action).toBe(A.grab);
    expect(es.enc.enemies[0]!.cursor.lastPick).toBe(A.grab);
  });
});
