// The run's introduction (packages/shell/src/game.ts `Intro`; L109, B5.24-intro-pictured), drawn by the shell over a new
// run in the video's window: the pack's own (core `Content.intro`) once each of its screens holds a line or two, so the
// shell draws what the text game prints before its first screen (ask beast T5-text-intro). The pack's intro (T5 r8,
// content/intro.ts) takes the bible's scenes whole, three lines on its first screen and four on its third, where a
// screen holds a picture and a line or two (the shell's `IntroScreen`; B5.24-intro-pictured: few words; ask
// T7-intro-lines, open to the gameplay lane). Until it fits, the client draws round 1's three screens, as the tag
// beast-v0.5 drew them: the same two scenes (bible/story.ts `a1-intro`, `a1-call`; story synthesis 8), the same three
// pictures, the same `who` and `doing`, with a line or two each. There is
// no narrator: the Beast tells his own video to his camera, and whoever answers him speaks for themselves
// (docs/yard/beast/words/VOICE.md). The call is told once, as the third picture, where the bible puts it, and no row
// scene of the map says it again (LN119; test/words.test.tsx).
//
// From the bible, as T7 said it on a screen of two lines (the T7 words unit, 2026-12-11):
// - Screen 1 keeps his first line and says his count as he would ("Ninety-nine. One more day." was a clipped beat).
//   Ruth's line waits for her own page; the picture shows her at his door.
// - Screen 2 is the scene's night as written.
// - Screen 3 is the call: his answer to the Porter, then the title's words. The Counting Man's count is the picture's.
//
// `who` and `doing` are what a newcomer should say after the last screen: the intro question's right answers
// (harness/readers/intro.ts), never shown.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { ART } from "./shape.tsx";

/** A person of the cast by the name the cast gives them, as a caption heads a line ("The Porter"), so a name changes in the bible alone. */
function named(id: "player" | "villain"): string {
  const name = story.cast.find((c) => c.id === id)?.name ?? id;
  return name.charAt(0).toUpperCase() + name.slice(1);
}
const HOST = named("player");
const PORTER = named("villain");

/** Round 1's intro (beast-v0.5 `client/intro.ts`), word for word. */
const ROUND_ONE: Intro = {
  screens: [
    {
      // His cell by day: no lock, ninety-nine chalk marks, the camera on its bracket, Ruth at the door.
      picture: ART.intro(1),
      lines: [
        { by: HOST, text: "Hi, everybody! I'm the Beast. My cell's got no lock, because I've never once wanted to leave it." },
        { by: HOST, text: "That's ninety-nine days in here, and tomorrow makes a hundred!" },
      ],
    },
    {
      // That night: every door down the block open, the Porter holding his.
      picture: ART.intro(2),
      lines: [
        { by: HOST, text: "Every door in the Site just opened at once, and there's a little old man holding mine." },
        { by: PORTER, text: "After you." },
      ],
    },
    {
      // The Porter walking off up the block, one more door held, the Counting Man out of it; his hand takes the camera.
      picture: ART.intro(3),
      lines: [
        { by: HOST, text: "No, no. After you." },
        { by: HOST, text: "I had one day to go! Right, everybody back in." },
      ],
    },
  ],
  who: "the Beast, a monster who loves his cell",
  doing: "putting everything that broke out back in its cell instead of escaping",
};

/** An intro the screen can draw: two or three screens, each a line or two. */
const fits = (i: Intro): boolean => (i.screens ?? []).length > 0 && (i.screens ?? []).every((x) => x.lines.length === 1 || x.lines.length === 2);

const PACK: Intro | undefined = game.content.intro;
export const INTRO: Intro = PACK !== undefined && fits(PACK) ? PACK : ROUND_ONE;
