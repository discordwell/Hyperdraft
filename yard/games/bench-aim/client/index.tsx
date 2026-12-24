/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The explanation grammar's aim fixture (games/bench-aim; the kit's GRAMMAR.md): the stub (the client template on the
// scaffold's pack, harness/scaffold/client) as it is, with its words read (wiki/terms.ts: Damage, which the cards with a
// target say) and its cards' upgrades (packages/shell/test/bench/upgrades.ts). A word stands inside a hand card that is
// picked up by a press and played on a foe, so rule 6 is held there (the word takes no click: LN503), and the template's
// own pick views (a reward, the Fence, the study) show a held card's upgrades (rule 7).

import { defineGame } from "../../../packages/shell/src/game.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import stub from "../../../harness/scaffold/client/index.tsx";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";
import { upgradesOf } from "../../../packages/shell/test/bench/upgrades.ts";
import { terms } from "../wiki/terms.ts";

const client: GameClient<Shape> = defineGame<Shape>({
  ...stub,
  words: { ...stub.words, terms },
  upgradesOf,
});

export default client;
