// All that "Why did I lose?" has of us (packages/lookback `Rules`): a turn of ours as its steps (turns.ts), what each of them is
// called (words.ts), and how the page's fight goes into that and back.

import type { Rules } from "../../../../packages/lookback/src/fight.ts";
import type { FightKept } from "../../../../packages/shell/src/lookback/kept.ts";
import { game } from "../../content/index.ts";
import { withPlus } from "../../mechanics/fall/say.ts";
import type { Shape } from "../shape.tsx";
import type { LookShape } from "./turns.ts";
import { fromPage, toPage, turns } from "./turns.ts";
import { did, together } from "./words.ts";

/** `full`: with 600 steps in place of 1500 the player won 48 of 88 fights on Hard where it wins 69, and the strongest there is 78 (2026-12-24). */
export const rules: Rules<LookShape> = {
  engine: { ...turns, did },
  game,
  page: { from: (f) => fromPage(f as FightKept<Shape>), to: (f, shown) => toPage(f as FightKept<Shape>, shown) },
  full: true,
  card: (c) => withPlus(c.name, c.tier),
  together,
};
