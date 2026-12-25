// The run's introduction (packages/shell/src/game.ts `Intro`; L109, B5.24-intro-pictured): the pack's own (core
// `Content.intro`, content/intro.ts), so the page tells what the text game prints before its first screen (ask beast
// T5-text-intro). Told as the story's other pages are (film/pages.tsx), the shell's controls at its foot.
//
// `who` and `doing` are what a newcomer should say after the last screen: never shown.

import type { Intro, IntroDrawn } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import type { FilmPage } from "./film/pages.tsx";
import { FilmPages } from "./film/pages.tsx";

const PACK = game.content.intro;
if (PACK?.screens === undefined) throw new Error("client/intro.tsx: the pack states no intro in pictures (content/intro.ts)");
const { screens, ...said } = PACK;
const PAGES: readonly FilmPage[] = screens.map((s) => ({ picture: s.picture, lines: s.lines.map(introLine) }));

/** One component for all of it, so that its film goes on from screen to screen. */
function Opening({ screen, box, skip, go }: IntroDrawn) {
  // THE STORY goes on from the opening through whatever was seen since (`GameClient.storySince`), a screen at a time.
  const n = screens.indexOf(screen);
  return <FilmPages box={box} pages={n < 0 ? [{ picture: screen.picture, lines: screen.lines.map(introLine) }] : PAGES} n={Math.max(0, n)} aside={skip} go={go} />;
}

export const INTRO: Intro = { ...said, screens, draw: (drawn) => <Opening {...drawn} /> };
