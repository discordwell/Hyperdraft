// The run's introduction (core `IntroData`; B5.24-intro-pictured): the story's opening scene, `a1-intro` (bible/story.ts
// 7.1, "three pictures"), as pictured screens, one for each of the scene's pictures, each with the lines said over it.
// The words are the bible's, so a line mended there reaches the text game and the screen alike. The shell draws it over
// a new run's first page; the text game prints it before the first fight. T7's story unit owns it (LN282).
//
// Each picture's key is the art table's (`panel/<id>`, the final `panel.<id>`): the city is painted (`panel.intro_city`);
// the shop with the zine and the road as a page of the zine are drawn as stand-ins until their pictures are made.

import type { IntroData, IntroLine, IntroScreen } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";

/** The art key of each of the opening scene's pictures, in order. */
export const INTRO_PICTURES = ["panel/intro_city", "panel/intro_zine", "panel/intro_road"] as const;

/** A line of the scene as the screen says it: the narrator's own words, or a person's under the name shown over it. */
function lineOf(by: string, text: string): IntroLine {
  if (by === "narrator") return text;
  const name = by === "player" ? "Scuff" : story.cast.find((c) => c.id === by)?.name;
  if (name === undefined) throw new Error(`content/intro.ts: the story's cast has no ${by}`);
  return { by: name, text };
}

/** The scene's lines split at each line that names a picture (`when`): a screen for each picture. */
function screensOf(key: string): IntroScreen[] {
  const scene = story.scenes.find((s) => s.key === key);
  if (scene === undefined) throw new Error(`content/intro.ts: the bible has no scene ${key}`);
  const screens: { picture: string; lines: IntroLine[] }[] = [];
  for (const l of scene.lines ?? []) {
    if (l.text === "") continue;
    if (l.when !== undefined || screens.length === 0) {
      const picture = INTRO_PICTURES[screens.length];
      if (picture === undefined) throw new Error(`content/intro.ts: ${key} names more pictures than the intro has keys for`);
      screens.push({ picture, lines: [] });
    }
    screens[screens.length - 1]!.lines.push(lineOf(l.by, l.text));
  }
  return screens;
}

const screens = screensOf("a1-intro");
if (screens.length === 0) throw new Error("content/intro.ts: the opening scene has no lines");

// `who` and `doing` are the intro question's right answers, so each says only what the screens' words say.
export const INTRO: IntroData = {
  who: "Scuff, a skater in a city at war",
  doing: "setting out to skate the Deep End, the oldest pool there is, past everyone on the way who wants something off her",
  screens: screens as [IntroScreen, ...IntroScreen[]],
};
