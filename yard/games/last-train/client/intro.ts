// The run's introduction (packages/shell/src/game.ts `Intro`; B5.24-intro-pictured): seven pictures and what is said on
// each, so a player knows who Daisy is, who is in the cab with her and how they got the engine, before the first fight. The
// words are the bible's opening scene (a1-intro), read from it and never copied; a line with a `when` opens a picture. How
// they are drawn is opening.tsx's.

import type { Intro, IntroLine, IntroScreen } from "../../../packages/shell/src/game.ts";
import { story } from "../bible/story.ts";
import { castName } from "./said.ts";

export const PICTURES = ["panel/bbq", "panel/losertown", "panel/losertown_room", "panel/losertown_answer", "panel/losertown_yes", "panel/engine_shed", "panel/devil_rides_up"] as const;

const said = story.scenes.find((s) => s.key === "a1-intro")!.lines!;
const opens = said.flatMap((l, i) => (l.when === undefined ? [] : [i]));
/** What is said on the picture `n`. */
const linesOn = (n: number): readonly IntroLine[] => said.slice(opens[n], opens[n + 1]).filter((l) => l.text !== "").map((l) => (l.by === "narrator" ? l.text : { by: castName(l.by), text: l.text }));
const screen = (n: number): IntroScreen => ({ picture: PICTURES[n]!, lines: linesOn(n) });

export const INTRO: Intro = {
  screens: [screen(0), ...PICTURES.slice(1).map((_, i) => screen(i + 1))],
  who: "a cow called Daisy, eaten at a company barbecue and sent to Human Hell",
  doing: "getting away on a train stolen from the Devil, with the demon who shovels its coal",
};
