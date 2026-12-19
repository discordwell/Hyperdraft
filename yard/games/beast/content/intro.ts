// The run's introduction (core `Content.intro`; ask T5-text-intro, answered by the harness): the story's first two
// scenes (bible/story.ts `a1-intro`, `a1-call`; story synthesis 8) as three pictures, each with two of the bible's lines
// as the bible says them. The text game prints it before the first screen, and the shell draws it over a new run
// (client/intro.ts draws this one), so a first-time player meets the Beast, Ruth, the Porter and the Counting Man before
// Nan and Ruth speak of them (T5 r8, looker-screen S2). There is no narrator: the Beast tells his own video to his
// camera, and whoever answers him speaks for themselves. A picture is the art table's key (art/tables.ts `intro_1` to
// `intro_3`, as round 1's client drew them).
//
// A screen is a picture and a line or two (the shell's `IntroScreen`; B5.24-intro-pictured). Ruth is named where she is
// first shown: her line, under her name, is the first screen's second (A1 r1, 2026-12-17: asks T7-intro-lines,
// T7-ruth-cold).

import type { IntroData, IntroLine } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";

/** A scene of the bible by its key. */
function scene(key: string) {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`the bible has no scene ${key}`);
  return s;
}

/** A person of the cast by the name the cast gives them, as a caption heads a line ("The Porter"). */
function named(id: string): string {
  const name = story.cast.find((c) => c.id === id)?.name ?? id;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** A scene's lines from `from` up to `to`, each said by its speaker's name. */
function lines(key: string, from = 0, to?: number): readonly IntroLine[] {
  return (scene(key).lines ?? []).slice(from, to).map((l) => ({ by: named(l.by), text: l.text }));
}

export const INTRO: IntroData = {
  screens: [
    // His cell by day: no lock, the camera on its bracket, Ruth at the door.
    { picture: "panel/intro_1", lines: lines("a1-intro", 0, 2) },
    // That night: every door down the block open, the Porter holding his.
    { picture: "panel/intro_2", lines: lines("a1-intro", 2) },
    // The Porter walking off up the block, one more door held, the Counting Man out of it; his hand takes the camera.
    { picture: "panel/intro_3", lines: lines("a1-call") },
  ],
  who: "the Beast, a monster who loves his cell",
  doing: "putting everything that broke out back in its cell instead of escaping",
};
