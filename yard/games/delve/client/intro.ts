// The run's introduction (packages/shell/src/game.ts `Intro`; L109, LN33), drawn by the shell over a new run: three
// pictured screens (LN47, B5.24-intro-pictured) from the story's first two scenes (docs/yard/delve/story/synthesis.md
// section 8; bible/story.ts `a1.intro`, `a1.call`), told as one would tell them across a table and held to
// docs/yard/harness/WORDS.md (LN34). The title page has already said the hook, so the screens do not say it again.
//
// T7 r9 unit words, 2026-12-11: a screen holds a line or two, so the third drops the story's "the big rock on top of the
// hill gets up", which its picture shows (the crag out of its hole), and keeps what no picture says: a king, his things
// coming for your door (the first fight is at it), and his one line. `who` and `doing` are what a newcomer says back
// after the three screens; they are never shown.
//
// G2 unit frames, 2026-12-12 (LN34, LN47: "far fewer words, the picture and the board first"): the intro is drawn over
// the run's first choice, and the words at rest of both count against the reward page's budget (facts.tsx `budgets`):
// the third screen read 47 words where 30 are the page's, the second 33. Each screen now says one short line and lets
// its picture say the rest: the morning's valley; Wren with her pick at the door dug into the hill at dusk; under the
// moon, the king out of the hilltop and his wolves coming down to the door (the pictures as built, panel.intro_*). A
// screen keeps at most half the reward page's budget, its speaker's name counted (test/words.test.tsx).

import type { Intro } from "../../../packages/shell/src/game.ts";
import { INTRO_PANELS, panelKey } from "./shape.tsx";

const [MEADOW, DUSK, NIGHT] = INTRO_PANELS;

export const INTRO: Intro = {
  screens: [
    { picture: panelKey(MEADOW), lines: ["You're Wren. You came to this valley with nothing."] },
    { picture: panelKey(DUSK), lines: ["By dusk you've dug a house into the hill."] },
    { picture: panelKey(NIGHT), lines: ["A king climbs out of the hill.", { by: "The King", text: "You're building on my roof." }] },
  ],
  who: "Wren",
  doing: "defending her new house from the king and his things",
};
