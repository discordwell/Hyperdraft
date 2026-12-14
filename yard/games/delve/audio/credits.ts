// The audio credits a player reads, made from the beds (beds.ts) and never typed: every bed's title, author and licence,
// and where its licence is stated. Nothing in them carries a date, so building the game twice writes the same words.
// Every line is a player's, held to docs/yard/harness/WORDS.md (LN34).

import type { Credits } from "../../../packages/protocol/src/credits.ts";
import type { DelveBed } from "./beds.ts";
import { BEDS } from "./beds.ts";

/** What the licence line says of a licence the page states. */
const LICENCE_WORDS: Readonly<Record<string, string>> = { CC0: "CC0, given to the public domain" };

/** One bed's line: its title, its author and its licence. */
export const creditLine = (b: Pick<DelveBed, "title" | "author" | "licence">): string => `"${b.title}" by ${b.author}. ${LICENCE_WORDS[b.licence] ?? b.licence}.`;

/** How the effects are made: no recording is taken from anyone. */
const EFFECTS_LINE = "Every sound effect is made for this game by a synthesizer. No recording is used.";

/** The credits, in the beds' order: a heading, a line a bed with the page that states its licence, and the effects. */
export function credits(beds: readonly Pick<DelveBed, "title" | "author" | "licence" | "evidence">[]): readonly { readonly line: string; readonly page: string | null }[] {
  return [{ line: "Music", page: null }, ...beds.map((b) => ({ line: creditLine(b), page: b.evidence })), { line: EFFECTS_LINE, page: null }];
}

export const CREDITS = credits(BEDS);

/**
 * The same credits by part, as the shell's credits page draws them (the client's `words.credits`; packages/protocol
 * credits.ts `Credits`; ask G5-shell-credits): the music, a bed a line, then the effects.
 */
export const CREDIT_PARTS: Credits = [
  { title: "Music", lines: BEDS.map((b) => ({ line: creditLine(b), page: b.evidence })) },
  { title: "Sound effects", lines: [{ line: EFFECTS_LINE, page: null }] },
];
