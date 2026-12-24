// What the cage's rules, its families and its things are asked with, made from the fight (2026-12-22): the state, the
// port for one card or for none, the rules' context and the cage's own rules as a kit.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import type { CageState } from "../types.ts";
import { ruleCtx } from "./data.ts";
import type { PointCtx } from "./ops/family.ts";
import { cagePort } from "./port.ts";
import { kitOf } from "./rules.ts";

export function pointOf(es: EncSim, s: CageState, card: CardUid | null = null): PointCtx {
  const port = cagePort(es, card);
  const ctx = ruleCtx(es);
  return { s, port, ctx, kit: kitOf(s, port, ctx) };
}
