// Beast's examples (A1; DESIGN 6.4): each rule of bible/rules.json is played by at least one, through the real `step`,
// as a core `ModuleExample` (packages/core/src/examples/types.ts). The pack exports the list as `examples`
// (content/index.ts), so the text game plays one by `pnpm play --game beast --example <id>`, and test/examples.test.ts
// runs each. The ids are the contract with rules.json: each file owes the ids its header lists, no more and no fewer.
//
// Examples import content by its own files (content/keys.ts, content/fights.ts, mechanics/cage/cards.ts), never
// content/index.ts, which imports this list.

import type { ModuleExample } from "../../../packages/core/src/index.ts";
import { CARD_EXAMPLES } from "./cards.ts";
import { DARE_EXAMPLES } from "./dare.ts";
import { DOOR_EXAMPLES } from "./door.ts";

export const examples: readonly ModuleExample[] = [...DOOR_EXAMPLES, ...CARD_EXAMPLES, ...DARE_EXAMPLES];
