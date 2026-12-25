// The run's introduction (packages/shell/src/game.ts `Intro`; L109): the pack's (core `Content.intro`, written in
// content/index.ts), so the shell draws over a new run's first page what the text game prints before its first screen
// (asks delve A1-text-intro, beast T5-text-intro). A game's story stage writes its intro in its pack, never here.
// The fight's page under it is painted upright, a card at a time (`paintedFrom`): from the foot up a whole hand comes at once.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { drawIntro } from "./story-page.tsx";

const intro = game.content.intro;
if (intro === undefined) throw new Error("the pack has no intro (content `intro`): its story stage writes one from its story's opening");

export const INTRO: Intro = { ...intro, draw: drawIntro(intro), paintedFrom: "left" };
