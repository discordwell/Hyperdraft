// The run's introduction (packages/shell/src/game.ts `Intro`; L109, the owner 2026-12-06: "The game needs an intro"):
// its screens, each a picture's key and the lines under it, and what a newcomer should say after reading them, who
// they are and what they are doing. The template's stand in for a game's: a game's story stage writes its own here from
// its story's opening, and the intro gate (`screen.intro-read`) refuses these words on any client but the template
// itself. A screen's picture is a final of the art run, `panel.<id>` drawn as `panel/<id>`; until it is painted the art
// table draws its stand-in (art.tsx), and the facts say so. A game may give one page of words instead (`lines`).

import type { Intro } from "../../../packages/shell/src/game.ts";

export const INTRO: Intro = {
  screens: [
    { picture: "panel/intro_dark", lines: ["You are the hero, sent down into the dark."] },
    { picture: "panel/intro_grid", lines: ["Dig down through the grid, row by row."] },
    { picture: "panel/intro_bottom", lines: ["Fight what you find, and win the last fight at the bottom.", { by: "Scaffold Dummy", text: "Nobody gets past me." }] },
  ],
  who: "the hero",
  doing: "digging down through the grid to win the last fight at the bottom",
};
