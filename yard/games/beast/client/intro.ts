// The run's introduction (packages/shell/src/game.ts `Intro`; L109, B5.24-intro-pictured), drawn by the shell over a new
// run in the video's window: the pack's own (core `Content.intro`, content/intro.ts), so the shell draws what the text
// game prints before its first screen (ask beast T5-text-intro). It is the bible's two first scenes (bible/story.ts
// `a1-intro`, `a1-call`; story synthesis 8) as three pictures with two lines each. There is no narrator: the Beast tells
// his own video to his camera, and whoever answers him speaks for themselves (docs/yard/beast/words/VOICE.md). The call
// is told once, as the third picture, where the bible puts it, and no row scene of the map says it again (LN119;
// test/words.test.tsx). Ask T7-intro-lines: the pack's intro fits a screen, so the client keeps no copy of its own.
//
// `who` and `doing` are what a newcomer should say after the last screen: never shown.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";

const PACK = game.content.intro;
if (PACK === undefined) throw new Error("client/intro.ts: the pack states no intro (content/intro.ts)");

// Story pictures come at the first run, later only when somebody asks for them (as asked, 2026-12-23).
export const INTRO: Intro = { ...PACK, once: true };
