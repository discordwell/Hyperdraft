// Last Train's examples (A1; DESIGN 6.4): each rule of bible/rules.json is played by at least one, through the real
// `step`, as a core `ModuleExample` (packages/core/src/examples/types.ts). The pack exports the list as `examples`
// (content/index.ts), so the text game plays one by `pnpm play --game last-train --example <id>`, and
// test/examples.test.ts runs each. The ids are the contract with rules.json: each file owes the ids its header lists, no
// more and no fewer, and rules.json names which rule each plays and which promise each shows.
//
// Examples import content by its own files (content/keys.ts, content/fights.ts, mechanics/train/cards.ts), never
// content/index.ts, which imports this list.

import type { ModuleExample } from "../../../packages/core/src/index.ts";
import { ASH_EXAMPLES } from "./ash.ts";
import { FIRST_EXAMPLES } from "./first.ts";
import { FOE_EXAMPLES } from "./foes.ts";
import { STOP_EXAMPLES } from "./stops.ts";
import { TRAIN_EXAMPLES } from "./train.ts";

export const examples: readonly ModuleExample[] = [...TRAIN_EXAMPLES, ...FOE_EXAMPLES, ...ASH_EXAMPLES, ...STOP_EXAMPLES, ...FIRST_EXAMPLES];
