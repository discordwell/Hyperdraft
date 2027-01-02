// The game's credits (packages/protocol credits.ts; B5.26-licence): what it takes from elsewhere, part by part, in whole
// sentences with the page that states each. The shell draws them on its credits page, reached from the title and the
// settings, and the wiki on its own (the wiki data's `credits` reads this list too), and page.credits-shown holds both
// to the game's data: a line for each of the bible's `credits/` strings, as written. This game takes two things from
// elsewhere: its songs (audio/songs.ts), and its letters (letters.ts).

import type { Credits } from "../../../packages/protocol/src/credits.ts";
import { creditOf } from "../../../packages/protocol/src/credits.ts";

/** The letters' credit: fonts/Archivo-OFL.txt is their licence. */
const LETTERS: Credits = [{ title: "Letters", lines: [creditOf({ title: "Archivo", by: "The Archivo Project Authors", licence: "the SIL Open Font License 1.1", page: "https://github.com/Omnibus-Type/Archivo" })] }];

export const CREDITS: Credits = [{ title: "Music", lines: [{ line: "Music made with Suno.", page: null }] }, ...LETTERS];
