// The audio credits a player reads, made from the beds (beds.ts) and never typed: every bed's title, author and licence,
// in the shared words (packages/protocol credits.ts `creditOf`), with the page that states its licence. Nothing in them
// carries a date, so building the game twice writes the same words. The client puts them after the story's credits
// (client/credits.ts), and the shell's credits page draws them (page.credits-shown holds each bed to it).

import type { Credits } from "../../../packages/protocol/src/credits.ts";
import { creditOf } from "../../../packages/protocol/src/credits.ts";
import type { BeastBed } from "./beds.ts";
import { BEDS } from "./beds.ts";

/** How the effects are made: no recording is taken from anyone. */
export const EFFECTS_LINE = "Every sound effect is made for this game by a synthesizer. No recording is used.";

/** The beds' credits by part: the music, a bed a line with the page that states its licence, then the effects. */
export function audioCredits(beds: readonly Pick<BeastBed, "title" | "author" | "licence" | "evidence">[]): Credits {
  return [
    { title: "Music", lines: beds.map((b) => creditOf({ title: b.title, by: b.author, licence: b.licence, page: b.evidence })) },
    { title: "Sound effects", lines: [{ line: EFFECTS_LINE, page: null }] },
  ];
}

export const AUDIO_CREDITS: Credits = audioCredits(BEDS);
