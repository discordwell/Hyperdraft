// The run's introduction (packages/shell/src/game.ts `Intro`; B5.24-intro-pictured): three pictures and what is said on
// each, so a player knows who Daisy is and what she is doing before the first fight. The words are the bible's opening
// scene (a1-intro), read from it and never copied; each line of the telling opens a picture. The first two pictures are
// built in 3D (art/scenes): `panel.bbq`, a company's barbecue, and `panel.losertown`, the Devil's reception. The third is
// painted: `panel.devil_rides_up`, the Devil riding up beside the engine she has taken. How they are drawn is opening.tsx's.

import type { Intro, IntroLine, IntroScreen } from "../../../packages/shell/src/game.ts";
import { story } from "../bible/story.ts";
import { castName } from "./said.ts";

const PICTURES = ["panel/bbq", "panel/losertown", "panel/devil_rides_up"] as const;

const said = story.scenes.find((s) => s.key === "a1-intro")!.lines!;
/** The lines of the picture `n`: the telling's `n`th, and what is said before the next. */
function linesOn(n: number): readonly IntroLine[] {
  const opens = said.flatMap((l, i) => (l.by === "narrator" ? [i] : []));
  return said.slice(opens[n], opens[n + 1]).map((l) => (l.by === "narrator" ? l.text : { by: castName(l.by), text: l.text }));
}
const screen = (n: number): IntroScreen => ({ picture: PICTURES[n]!, lines: linesOn(n) });

export const INTRO: Intro = {
  screens: [screen(0), screen(1), screen(2)],
  who: "a cow called Daisy, eaten at a company barbecue and sent to Human Hell",
  doing: "getting away on a train stolen from the Devil",
};
