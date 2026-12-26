// What the shell's "Why did I lose?" runs in its workers for this game (packages/lookback): the page's own engine, its
// pack, a turn as the row it was worked with, and the words for the Work.

import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import type { Rules } from "../../../packages/lookback/src/fight.ts";
import { serve } from "../../../packages/lookback/src/worker.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";
import type { Laid, Shape } from "./shape.tsx";
import { KEY, isWork } from "./shape.tsx";

/** A card laid, lifted and laid again counts as the row it was worked with, laid from the left. */
const plain = (row: readonly Laid[], work: ActionKey): readonly ActionKey[] => [...[...row].sort((a, b) => a.at - b.at).map((l) => KEY.lay(l.uid, l.at)), work];

export const rules: Rules<Shape> = {
  engine: { ...engine, did: (o, key) => (isWork(key) ? { do: "press WORK", did: "pressed WORK", done: "pressed WORK" } : (engine.did?.(o, key) ?? null)) },
  game,
  plain: (on, key) => (isWork(key) ? plain(on.row, key) : null),
};

serve(rules);
