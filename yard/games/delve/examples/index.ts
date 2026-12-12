// Delve's examples (A1; DESIGN 6.4): each rule of bible/rules.json is played by at least one, through the real `step`,
// as a core `ModuleExample` (packages/core/src/examples/types.ts). The pack exports the list as `examples`
// (content/index.ts), so the text game plays one by `pnpm play --game delve --example <id>`, and test/examples.test.ts
// runs each. The ids are the contract with rules.json: each file owes the ids its header lists, no more and no fewer.
//
// Examples import content by its own files (content/fights.ts, mechanics/course/kinds.ts), never content/index.ts, which
// imports this list.

import type { ModuleExample } from "../../../packages/core/src/index.ts";
import { NOISE_EXAMPLES } from "./noise.ts";
import { ROW_EXAMPLES } from "./row.ts";
import { RUN_EXAMPLES } from "./run.ts";
import { SPIKE_EXAMPLES } from "./spikes.ts";

export const examples: readonly ModuleExample[] = [...ROW_EXAMPLES, ...SPIKE_EXAMPLES, ...NOISE_EXAMPLES, ...RUN_EXAMPLES];
