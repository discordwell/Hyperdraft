// The run's introduction (core `Content.intro`; ask T5-text-intro, answered by the harness): the story's first two scenes
// (bible/story.ts `a1-day-99`, `a1-open`), each a painting, its lines two at a press. The text game prints it before the
// first screen, and the shell shows it over a new run (client/intro.tsx), so a first-time player meets the Beast, Ruth and the
// Doorman before anything else. There is no narrator: whoever speaks speaks for himself.

import type { IntroData, IntroLine } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { twoByTwo } from "./pages.ts";

/** A scene of the bible by its key. */
function scene(key: string) {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`the bible has no scene ${key}`);
  return s;
}

/** A person of the cast by the name the cast gives them, as a caption heads a line ("The Doorman"). */
function named(id: string): string {
  const name = story.cast.find((c) => c.id === id)?.name ?? id;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** A scene's screens, all of one painting: its lines, two to each. */
const screens = (key: string, picture: string) => twoByTwo((scene(key).lines ?? []).map((l): IntroLine => ({ by: named(l.by), text: l.text }))).map((lines) => ({ picture, lines }));
const [first, ...others] = [...screens("a1-day-99", "panel/intro_1"), ...screens("a1-open", "scene/a1-open")];

export const INTRO: IntroData = {
  // His cell by day, Ruth at the door; then every door open, and everybody running.
  screens: [first!, ...others],
  who: "the Beast, a monster who thinks being locked up is a hundred-day challenge",
  doing: "putting everybody who got out back in their cells, so that nobody loses on day ninety-nine",
};
