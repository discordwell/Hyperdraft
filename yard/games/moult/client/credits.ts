// The game's credits (packages/protocol credits.ts; B5.26-licence): what it takes from elsewhere, part by part, in whole
// sentences with the page that states each. The shell draws them on its credits page, reached from the title and the
// settings, and the wiki on its own (the wiki data's `credits` reads this list too), and page.credits-shown holds both
// to the game's data: a line for each of the bible's `credits/` strings, as written, and one for each bed of the audio
// table (`creditOf` makes one from a work's title, author, licence and page). Empty: nothing taken, no credits page.

import type { Credits } from "../../../packages/protocol/src/credits.ts";

export const CREDITS: Credits = [];
