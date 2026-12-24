// What every game on the chassis takes of these rules: the case's goals and the operations. A game with modules of its own
// imports this file and not the package's index, whose modules, with the first game's every room, would come with it (24 KB
// packed of one game's first page, 2026-12-23).

import type { Rules } from "@yard/core";
import { coreOps } from "@yard/core";
import { caseGoals } from "./case/goals.ts";
import { caseOps } from "./case/ops/index.ts";
import { drinkOps } from "./drink/ops/index.ts";

export const chassis: Pick<Rules, "ops" | "goals"> = { ops: { ...coreOps, ...caseOps, ...drinkOps }, goals: caseGoals };
