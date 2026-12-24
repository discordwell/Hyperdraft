// Content `WaveDef.hardLate` (delve, 2026-12-24, as asked: "on Hard, one who joins later never strikes in the turn he
// comes"): with `hardTurn` a turn sooner he stands there a whole turn of hers first, and his blows stay on their turns.

import { expect, it } from "vitest";
import type { Difficulty, EnemyId, EventBlock, Game, GameState, RelicDef } from "../../src/index.ts";
import { buildExampleState, caseId, enemyId, relicId, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const CASE = caseId("test_sits_out");
const some = Object.values(noir.content.cases).find((c) => c.tier === "normal" && c.enemies.length > 0)!;
const foe: EnemyId = some.enemies[0]!.enemy;
const slot = { enemy: enemyId(foe), cast: null, ownStep: null };
/** "At the end of your turn, deal 999 damage to everyone." */
const FELLS: RelicDef = { id: relicId("test_fells_all"), name: "Fells", rarity: "common", passives: { triggers: [{ on: "turnEnd", when: null, effect: [{ op: "damage", amount: 999, times: 1, target: { sel: "allEnemies" } }] }], statics: [] } };

/** One foe, and one more on turn 4, on Hard on turn 3 and sitting it out where `late`. Every wave comes on the turn it says, on Hard too. */
const room = (late: boolean): Game => ({
  ...noir,
  content: {
    ...noir.content,
    economy: { ...noir.content.economy, hard: { ...noir.content.economy.hard, waveEarlier: 0 } },
    relics: { ...noir.content.relics, [FELLS.id]: FELLS },
    cases: { ...noir.content.cases, [CASE]: { ...some, id: CASE, enemies: [slot], waves: [{ enemies: [slot], turn: 4, hardTurn: 3, ...(late ? { hardLate: true as const } : {}) }] } },
  },
});

const enemies = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);
const actsIn = (bs: EventBlock["children"]): number => bs.reduce((n, x) => n + (!("block" in x) ? 0 : x.block === "enemyAct" ? 1 : actsIn(x.children)), 0);

/** Each turn as it opens (on turn 1 nobody swings here: Tuning.firstInWait): whether the one who comes later is just in (null while he is not there), the move he shows, and how many foes act as it ends. */
function turns(game: Game, difficulty: Difficulty, many: number, relics: RelicDef["id"][] = []) {
  let s = buildExampleState(game, { case: CASE, difficulty, hp: 70, gold: 0, deck: [], relics, flags: [], shuffles: [], picks: [], enemies: {} });
  return Array.from({ length: many }, () => {
    s = structuredClone(s);
    Object.assign(s.run, { hp: 9999, maxHp: 9999 });
    const he = enemies(s).find((e) => e.origin.startsWith("w0")), r = step(game, s, { t: "endTurn", payload: "" });
    if (!r.ok) throw new Error(r.rejected.reason);
    s = r.state;
    return { justIn: he?.justIn ?? null, shows: he?.intent?.action ?? null, acts: actsIn(r.events) };
  });
}
const seen = (all: ReturnType<typeof turns>) => all.map((t) => [t.justIn, t.acts]);

it("on Hard who comes in so is seen for a whole turn before he does anything, with the move he then makes", () => {
  const all = turns(room(true), "hard", 5);
  expect(seen(all)).toEqual([[null, 0], [null, 1], [true, 1], [false, 2], [false, 2]]);
  expect(all[2]!.shows).not.toBeNull();
  expect(all[3]!.shows).toBe(all[2]!.shows);
});

it("without it he acts in the turn he comes", () => {
  expect(seen(turns(room(false), "hard", 4))).toEqual([[null, 0], [null, 1], [false, 2], [false, 2]]);
});

it("on Regular it says nothing", () => {
  expect(seen(turns(room(true), "regular", 5))).toEqual([[null, 0], [null, 1], [null, 1], [false, 2], [false, 2]]);
});

it("one the cleared room brings in sooner has sat that turn out, and sits out no other", () => {
  expect(seen(turns(room(true), "hard", 2, [FELLS.id]))[1]![0]).toBe(false);
});
