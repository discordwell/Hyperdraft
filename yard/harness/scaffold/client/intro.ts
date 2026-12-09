// The run's introduction (packages/shell/src/game.ts `Intro`; L109, the owner 2026-12-06: "The game needs an intro"):
// its words, and what a newcomer should say after reading them, who they are and what they are doing. The template's
// stands in for a game's: a game's story stage writes its own here from its story's opening, and the intro gate
// (`screen.intro-read`) refuses these words on any client but the template itself.

import type { Intro } from "../../../packages/shell/src/game.ts";

export const INTRO: Intro = {
  lines: ["You are the hero, sent down into the dark.", "Dig down through the grid, row by row. Fight what you find, and win the last fight at the bottom."],
  who: "the hero",
  doing: "digging down through the grid to win the last fight at the bottom",
};
