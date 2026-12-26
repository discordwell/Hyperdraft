// A game whose boss cannot be felled and never hits: the scaffold with one Wall in its last fight. A player that thinks
// fights through to their end, and has no cap on them, never ends a decision here.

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
