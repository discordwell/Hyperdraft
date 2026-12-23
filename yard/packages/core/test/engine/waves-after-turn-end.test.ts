// Rule 180 with content `WaveDef.afterTurnEnd` (2026-12-22, delve's second waves): a room cleared inside the defining
// module's turn end brings its wave in once that turn end is done. Before the field a wave came in between two blows of
// it, and the rest struck it: in delve a strong row felled both waves in one Work.

import { expect, it } from "vitest";
import type { EnemyId, Game, GameState, Mechanic, RelicDef } from "../../src/index.ts";
import { buildExampleState, caseId, dealHit, enemyId, relicId, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const CASE = caseId("test_two_rooms");
const some = Object.values(noir.content.cases).find((c) => c.tier === "normal" && c.enemies.length > 0)!;
const foe: EnemyId = some.enemies[0]!.enemy;

/** "At the end of your turn, deal 999 damage to everyone." */
const FELLS: RelicDef = { id: relicId("test_fells_all"), name: "Fells", rarity: "common", passives: { triggers: [{ on: "turnEnd", when: null, effect: [{ op: "damage", amount: 999, times: 1, target: { sel: "allEnemies" } }] }], statics: [] } };

/** A game whose turn end strikes everybody standing twice, for more than any foe has, and a case of one foe and then two. */
function twoRooms(after: boolean): Game {
  const { firesTurnEnd: _, ...plain } = noir.rules.mechanics.defining;
  const strikes: Mechanic = {
    ...plain,
    hooks: { turnEnd: (es) => void [1, 2].forEach(() => { for (const e of [...es.enc.enemies]) dealHit(es, { src: "case" }, null, { unit: "enemy", uid: e.uid }, 999, false); }) },
  };
  const slot = { enemy: enemyId(foe), cast: null, ownStep: null };
  const wave = { enemies: [slot, slot] as const, turn: null, ...(after ? { afterTurnEnd: true as const } : {}) };
  return {
    ...noir,
    rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: strikes } },
    content: { ...noir.content, relics: { ...noir.content.relics, [FELLS.id]: FELLS }, cases: { ...noir.content.cases, [CASE]: { ...some, id: CASE, enemies: [slot], waves: [wave] } } },
  };
}

function ended(after: boolean, relics: RelicDef["id"][] = []): GameState {
  const game = twoRooms(after);
  const s = buildExampleState(game, { case: CASE, difficulty: "regular", hp: 70, gold: 0, deck: [], relics, flags: [], shuffles: [], picks: [], enemies: {} });
  const r = step(game, s, { t: "endTurn", payload: "" });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}

it("a wave that waits for the turn end is struck by none of it, and sits the enemies' turn out", () => {
  const s = ended(true);
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  expect(s.screen.enc.enemies.map((e) => [e.enemy, e.hp === e.maxHp])).toEqual([[foe, true], [foe, true]]);
  expect([s.screen.enc.turn, s.run.hp]).toEqual([2, 70]);
});

it("a wave that waits for the turn end waits past the relic that clears the room before it", () => {
  const s = ended(true, [FELLS.id]);
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  expect(s.screen.enc.enemies.map((e) => [e.enemy, e.hp === e.maxHp])).toEqual([[foe, true], [foe, true]]);
});

it("a wave without the field comes in between two blows, and the second fells it", () => {
  expect(ended(false).screen.screen).not.toBe("encounter");
});

// `EnemySlot.late` in a wave (2026-12-23, delve's Crawlers): it was read for the first wave alone.
it("one of a wave who comes late as the enemies' turn ends stands a turn with his move in sight, and strikes the turn after", () => {
  const slot = { enemy: enemyId(foe), cast: null, ownStep: null };
  const fight = (late: true | undefined) => {
    const game: Game = { ...noir, content: { ...noir.content, cases: { ...noir.content.cases, [CASE]: { ...some, id: CASE, enemies: [slot], waves: [{ enemies: [late === true ? { ...slot, late } : slot], turn: 2, afterTurnEnd: true }] } } } };
    let s = buildExampleState(game, { case: CASE, difficulty: "regular", hp: 70, gold: 0, deck: [], relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
    return [2, 3, 4].map(() => {
      const r = step(game, s, { t: "endTurn", payload: "" });
      if (!r.ok) throw new Error(r.rejected.reason);
      s = r.state;
      if (s.screen.screen !== "encounter") throw new Error("the fight is over");
      const him = s.screen.enc.enemies[1]!;
      return { justIn: him.justIn, intent: him.intent?.action ?? null, moves: him.cursor.taken, foes: s.screen.enc.enemies.length };
    });
  };
  const [late, now] = [fight(true), fight(undefined)];
  expect(late.map((x) => x.foes)).toEqual([2, 2, 2]);
  expect(late.map((x) => x.justIn)).toEqual([true, false, false]);
  expect(now.map((x) => x.justIn)).toEqual([false, false, false]);
  // The move he shows as he comes in is the one he makes a turn later, and he is one move behind from then on.
  expect(late[0]!.intent).not.toBeNull();
  expect(late[1]!.intent).toBe(late[0]!.intent);
  expect(late.map((x) => x.moves)).toEqual([now[0]!.moves, now[0]!.moves, now[1]!.moves]);
});
