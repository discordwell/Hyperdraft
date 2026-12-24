// Hits, settling and statuses: rules 58, 64-70, 72, 76-79. Unit: engine (U1).

import { beforeAll, describe, expect, it, vi } from "vitest";
import { A, C, E, K, R, calls, capture, eid, labels, sim, uid } from "./harness.ts";
import { setFinishCardPlay } from "./fakes/interpreter.ts";
import { addBlock, dealHit, healPlayer, isAttack, loseHp } from "../../src/engine/damage.ts";
import { applyStatus, bleed, decayStatuses, differentStatuses } from "../../src/engine/statuses.ts";
import { finishCardPlay, playCard, settle } from "../../src/engine/encounter.ts";
import { runEnemyTurn } from "../../src/engine/enemy-turn.ts";
import { noStatuses } from "../../src/statuses.ts";
import type { EffectSource } from "../../src/state.ts";

vi.mock("../../src/engine/interpreter.ts", () => import("./fakes/interpreter.ts"));
vi.mock("../../src/engine/zones.ts", () => import("./fakes/zones.ts"));

beforeAll(() => setFinishCardPlay(finishCardPlay));

const jabSource: EffectSource = { src: "card", card: uid(1), attack: true };
const player = { unit: "player" } as const;
const e1 = { unit: "enemy", uid: eid(1) } as const;

describe("hits (rules 64-67, 72)", () => {
  it("rule 64: attacks are Attack cards and enemy attack intents; Skills, Habits, relics and the Scene are not", () => {
    expect(isAttack(jabSource, "damage")).toBe(true);
    expect(isAttack({ src: "card", card: uid(1), attack: false }, "damage")).toBe(false);
    expect(isAttack({ src: "habit", card: uid(1) }, "damage")).toBe(false);
    expect(isAttack({ src: "relic", relic: R.one }, "damage")).toBe(false);
    expect(isAttack({ src: "scene" }, "damage")).toBe(false);
    expect(isAttack({ src: "enemy", enemy: eid(1) }, "attack")).toBe(true);
    expect(isAttack({ src: "scene" }, "attack")).toBe(false);
  });

  it("rules 65, 72: the hit is worked out, then Block absorbs what it can, and the rest is HP", () => {
    const es = sim({ enemies: [{ enemy: E.dummy, block: 4, statuses: { exposed: 1 } }], statuses: { grit: 1 } });
    const events = labels(capture(es, () => dealHit(es, jabSource, player, e1, 6, true)));
    expect(events).toEqual(["[play]", "hit:e1:10", "block:e1:-4", "hp:e1:-6"]);
    expect(es.enc.enemies[0]!.hp).toBe(14);
  });

  it("a hit with a most lands for no more than it, whatever the statuses made of it (delve, 2026-12-22)", () => {
    const es = sim({ enemies: [{ enemy: E.dummy, block: 4, statuses: { exposed: 1 } }], statuses: { grit: 1 } });
    expect(labels(capture(es, () => dealHit(es, jabSource, player, e1, 6, true, [], 7)))).toEqual(["[play]", "hit:e1:7", "block:e1:-4", "hp:e1:-3"]);
  });

  it("rule 66: damage that is not an attack ignores statuses, and Block still absorbs it", () => {
    const es = sim({ block: 1, statuses: { exposed: 2 } });
    dealHit(es, { src: "scene" }, null, player, 3, false);
    expect(es.run.hp).toBe(68);
    expect(es.enc.player.block).toBe(0);
  });

  it("rule 67: each hit of a multi-hit attack is worked out separately", () => {
    // Two hits of 3 on an Exposed target: 4 + 4, not 9 for 6 rounded once.
    const es = sim({ enemies: [{ enemy: E.dummy, statuses: { exposed: 1 } }] });
    dealHit(es, jabSource, player, e1, 3, true);
    dealHit(es, jabSource, player, e1, 3, true);
    expect(es.enc.enemies[0]!.hp).toBe(12);
  });

  it("HP never goes below 0", () => {
    const es = sim({ hp: 4 });
    dealHit(es, { src: "scene" }, null, player, 9, false);
    expect(es.run.hp).toBe(0);
  });

  it("rule 70: a hit on an enemy that is gone does nothing", () => {
    const es = sim({ enemies: [{ enemy: E.dummy }] });
    es.enc.enemies.length = 0;
    expect(labels(capture(es, () => dealHit(es, jabSource, player, e1, 6, true)))).toEqual(["[play]"]);
  });

  it("rule 98: healing stops at max HP and reports what it healed", () => {
    const es = sim({ hp: 67 });
    expect(healPlayer(es.run, 5)).toBe(3);
    expect(es.run.hp).toBe(70);
  });

  it("Block adds up", () => {
    const es = sim({ block: 2 });
    addBlock(es, player, 5);
    expect(es.enc.player.block).toBe(7);
  });
});

describe("settling after a hit (rules 58, 69)", () => {
  it("rule 69 (order): you at 0 HP is checked first, so a hit that empties the board as you fall is a loss", () => {
    const es = sim({ caseId: K.fight, hp: 0, enemies: [{ enemy: E.dummy, hp: 0 }] });
    settle(es);
    expect(es.enc.outcome).toBe("loss");
    expect(calls).toEqual([]);
  });

  it("rule 69 (order): defeated enemies are removed before Defeat steps fill and victory is checked", () => {
    const es = sim({ caseId: K.fight, enemies: [{ enemy: E.dummy, hp: 5 }, { enemy: E.rat }] });
    es.enc.enemies[1]!.hp = 0;
    const events = labels(capture(es, () => dealHit(es, jabSource, player, e1, 6, true)));
    // The case track saw the dummy defeated, so its Defeat step filled and the case closed.
    expect(calls).toEqual(["settle:"]);
    expect(events).toEqual(["[play]", "hit:e1:6", "hp:e1:-5", "defeated:1", "defeated:2", "stepFilled"]);
    expect(es.enc.outcome).toBe("victory");
  });

  it("rule 39: after victory a hit changes nothing", () => {
    const es = sim({ enemies: [{ enemy: E.dummy }] });
    es.enc.outcome = "victory";
    dealHit(es, jabSource, player, e1, 6, true);
    expect(es.enc.enemies[0]!.hp).toBe(20);
  });
});

describe("statuses (rules 76-79)", () => {
  it("rule 78: stacks of the same status add", () => {
    const es = sim({ enemies: [{ enemy: E.dummy }] });
    const ctx = { source: jabSource, target: eid(1), subject: null, paired: false };
    applyStatus(es, e1, "shaken", 2, ctx);
    applyStatus(es, e1, "shaken", 2, ctx);
    expect(es.enc.enemies[0]!.statuses.shaken).toBe(4);
  });

  it("rule 79 (order): each status's triggers run before the next status is applied", () => {
    const es = sim({ deck: [C.rumor, C.conArtist], hand: [1], habits: [2], enemies: [{ enemy: E.dummy }] });
    const events = labels(capture(es, () => playCard(es, uid(1), eid(1)))).filter((l) => !l.startsWith("move") && l !== "[play]");
    expect(events).toEqual([
      "status:e1:shaken:2",
      "triggered:habit2",
      // Con Artist is a Habit: its damage is not an attack, so the Exposed that follows changes nothing (rule 64).
      "hit:e1:3",
      "hp:e1:-3",
      "status:e1:exposed:2",
      "triggered:habit2",
      "hit:e1:3",
      "hp:e1:-3",
    ]);
  });

  it("rules 70, 79: an enemy killed by a status's trigger gets none of the rest of the effect", () => {
    const es = sim({ deck: [C.rumor, C.conArtist], hand: [1], habits: [2], enemies: [{ enemy: E.dummy, hp: 3 }] });
    const events = labels(capture(es, () => playCard(es, uid(1), eid(1))));
    expect(events.filter((l) => l.startsWith("status"))).toEqual(["status:e1:shaken:2"]);
    expect(events).toContain("defeated:1");
  });

  it("rule 79: \"whenever you apply a status to an enemy\" ignores statuses enemies give themselves", () => {
    const es = sim({ deck: [C.conArtist], habits: [1], enemies: [{ enemy: E.mugger, intent: A.sizeUp }] });
    runEnemyTurn(es);
    expect(es.enc.enemies[0]!.statuses.grit).toBe(1);
    expect(es.enc.enemies[0]!.hp).toBe(26);
  });

  it("rule 79: a trigger on statuses put on you fires whoever applied them", () => {
    const es = sim({ relics: [R.spiteful], enemies: [{ enemy: E.hexer }] });
    runEnemyTurn(es);
    expect(es.enc.player.statuses.exposed).toBe(1);
    expect(es.enc.player.block).toBe(7);
  });

  it("rule 76: Exposed and Shaken each lose 1 stack; Grit and Bleeding do not", () => {
    const es = sim({ statuses: { exposed: 2, shaken: 1, grit: 3, bleeding: 2 } });
    decayStatuses(es, "player");
    expect(es.enc.player.statuses).toEqual({ exposed: 1, shaken: 0, grit: 3, bleeding: 2 });
  });

  it("rule 77: Bleeding takes HP equal to its stacks through Block, then loses 1 stack", () => {
    const es = sim({ block: 10, statuses: { bleeding: 3 } });
    const events = labels(capture(es, () => bleed(es, player)));
    expect(events).toEqual(["[play]", "hp:player:-3", "status:player:bleeding:-1"]);
    expect(es.enc.player.block).toBe(10);
  });

  it("rule 77: HP lost to Bleeding settles like a hit", () => {
    const es = sim({ caseId: K.fight, enemies: [{ enemy: E.dummy, hp: 2 }] });
    loseHp(es, e1, 2);
    expect(es.enc.outcome).toBe("victory");
  });

  it("Every Angle's count: how many of the four statuses are on a unit", () => {
    expect(differentStatuses(noStatuses())).toBe(0);
    expect(differentStatuses({ grit: 1, exposed: 0, shaken: 2, bleeding: 4 })).toBe(3);
    // Only those named, where some are.
    expect(differentStatuses({ grit: 1, exposed: 0, shaken: 2, bleeding: 4 }, ["shaken", "bleeding", "exposed"])).toBe(2);
  });
});
