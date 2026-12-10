// What the intro gate's plants start from: a page of a run's introduction on the shell (facts version 2), made from the
// base fight page with its frame tagged `intro` and the intro the game declares in its facts (page.ts INTRO_TAG,
// GamePageFacts.intro), as the client template's intro frame records them.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { IntroFacts } from "../../../packages/shell/src/page.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG } from "../../../packages/shell/src/page.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2 } from "./base.ts";

export const INTRO = { who: "the hero", doing: "digging down through the grid to win the last fight at the bottom" } as const;

/** The base fight page as the run's introduction: tagged `intro`, its facts declaring what the intro says. */
export function introFrame(): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight");
  const tags = [...f.tags.filter((t) => !t.startsWith("case:")), "intro"];
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    p.frame = { ...p.frame, id: "intro", tags };
    p.page = { ...p.page, over: "intro" };
    p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), intro: { ...INTRO } };
  }
  return { ...f, id: "intro", tags };
}

/** An introduction of screens, as a game declares it (game.ts `IntroScreen`; asks T2-intro-pictures): not the template's. */
export const SCREENS_INTRO = { who: "the courier", doing: "carrying the letter to the last town" } as const;
export const SCREENS: NonNullable<IntroFacts["screens"]> = [
  { picture: "panel/road", lines: [{ by: null, text: "You are the courier, and the road is long." }] },
  { picture: "panel/town", lines: [{ by: null, text: "At its end stands the last town." }] },
  { picture: "panel/gate", lines: [{ by: null, text: "Carry the letter through its gate." }, { by: "The Gatekeeper", text: "Nobody passes at night." }] },
];

/**
 * One page of each screen of an introduction of screens, in order: the base fight page tagged `intro` and
 * `intro-screen:<n>`, its facts declaring every screen and the one drawn, its lines drawn as story words and each
 * speaker's name as the screen's own words. `standIn`: the screens (from 0) whose picture is drawn as its stand-in.
 */
export function introScreenFrames(standIn: readonly number[] = []): BaseFrame<FrameFactsV2>[] {
  return SCREENS.map((screen, i) => {
    const f = baseFrameV2("fight");
    const id = i === 0 ? "intro" : `intro-${i + 1}`;
    const tags = [...f.tags.filter((t) => !t.startsWith("case:")), INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`];
    for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
      p.frame = { ...p.frame, id, tags };
      p.page = { ...p.page, over: "intro" };
      p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), intro: { ...SCREENS_INTRO, screens: SCREENS, at: i, standIn: standIn.includes(i) } };
      const like = p.text[0]!;
      const runs = screen.lines.flatMap((l, k) => [
        ...(l.by === null ? [] : [{ ...like, text: l.by, tokens: l.by.split(" "), kind: "screen", box: { ...like.box, y: 600 + 60 * k } }]),
        { ...like, text: l.text, tokens: l.text.split(" "), kind: "story", box: { ...like.box, y: 620 + 60 * k } },
      ]);
      p.text = [...p.text, ...runs] as Mutable<FrameFactsV2>["text"];
    }
    return { ...f, id, hash: `${f.hash}-${id}`, tags };
  });
}
