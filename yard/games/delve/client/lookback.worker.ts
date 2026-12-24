// What the shell's "Why did I lose?" runs in its workers for this game (packages/lookback): the page's own engine, its
// pack, a turn as the row it was worked with, and the words for the Work.

import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import type { Rules } from "../../../packages/lookback/src/fight.ts";
import { serve } from "../../../packages/lookback/src/worker.ts";
import type { Words } from "../../../packages/lookback/src/words.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";
import type { Laid, Shape } from "./shape.tsx";
import { KEY } from "./shape.tsx";

export const words: Words = {
  step: (key) => (key === KEY.work ? { do: "press WORK", did: "pressed WORK", done: "pressed WORK" } : null),
};

/** A card laid, lifted and laid again counts as the row it was worked with, laid from the left. */
const plain = (row: readonly Laid[]): readonly ActionKey[] => [...[...row].sort((a, b) => a.at - b.at).map((l) => KEY.lay(l.uid, l.at)), KEY.work];

export const rules: Rules<Shape> = { engine, game, plain: (on, key) => (key === KEY.work ? plain(on.row) : null) };

serve(rules, words);
