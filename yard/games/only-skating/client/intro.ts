// The run's introduction (packages/shell/src/game.ts `Intro`; L109): the pack's (core `Content.intro`, written in
// content/index.ts), so the shell draws over a new run's first page what the text game prints before its first screen
// (asks delve A1-text-intro, beast T5-text-intro). A game's story stage writes its intro in its pack, never here.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";

const intro = game.content.intro;
if (intro === undefined) throw new Error("the pack has no intro (content `intro`): its story stage writes one from its story's opening");

/** Its pictures stand before a browser's first run, and before another when they are asked for. */
export const INTRO: Intro = { ...intro, once: true };
