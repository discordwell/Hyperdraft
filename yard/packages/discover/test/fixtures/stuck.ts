// A game whose boss fight cannot end (harness unit HW-b, gap 2): the scaffold with its boss's three dummies made one
// Wall that no deck can fell and that never hits. The run itself meets it last and is cut there; the measuring player's
// rollouts meet it in their boss probe, cut at ROLLOUT_FIGHT_TURNS unless a job raises the cut (sim LookaheadParams
// `fightTurns`, a test hook), which plants the second game's rollout that played on for more than five hours.

import type { CaseDef, EnemyDef, Game } from "@yard/core";
import { actionId, caseId, enemyId, indexById } from "@yard/core";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const WALL: EnemyDef = {
  id: enemyId("scaffold_wall"),
  name: "Wall",
  acts: [1],
  role: "boss",
  hp: 1_000_000_000,
  pattern: { actions: [{ id: actionId("stand"), name: "Stand", effect: [{ op: "gainBlock", amount: 0, target: { sel: "self" } }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("stand")] }, swaps: [] },
  triggers: [],
};

const last = scaffold.content.cases[caseId("scaffold_last")]!;
const boss: CaseDef = { ...last, enemies: [{ enemy: WALL.id, cast: null, ownStep: null }], beats: [{ steps: [{ ...last.beats[0]!.steps[0]!, goals: [{ goal: "defeat", enemy: WALL.id }] }] }] };

export const stuck: Game = {
  ...scaffold,
  content: { ...scaffold.content, enemies: { ...scaffold.content.enemies, ...indexById([WALL]) }, cases: { ...scaffold.content.cases, [boss.id]: boss } },
} as Game;
