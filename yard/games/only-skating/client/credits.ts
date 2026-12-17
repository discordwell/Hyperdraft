// The game's credits (packages/protocol credits.ts; B5.26-licence): what it takes from elsewhere, part by part, in whole
// sentences with the page that states each. The shell draws them on its credits page, reached from the title and the
// settings, and the wiki on its own (the wiki data's `credits` reads this list too). page.credits-shown holds both to
// the game's data, so the list is made from it: a line for each of the bible's `credits/` strings, as written, and one
// for each bed of the audio table. This game's bible names no source and it has no audio table yet, so the list is
// empty and there is no credits page. The audio stage that writes `audio/table.ts` adds its beds here (protocol
// `creditOf` makes a line from a work's title, author, licence and page).

import type { CreditLine, Credits } from "../../../packages/protocol/src/credits.ts";
import { shareAlike } from "../../../packages/protocol/src/credits.ts";
import { story } from "../bible/story.ts";

/** What a share-alike licence asks a credit to say (protocol `creditOf`'s words; the check reads them). */
const SAID_ALIKE = /shared under the same licen[cs]e|shared alike/i;
const ALIKE = "What the game makes from it is shared under the same licence.";

/** The first web address a line names: the page that states what it credits, or none. */
const pageIn = (text: string): string | null => /https?:\/\/[^\s)]+[^\s).,;]/.exec(text)?.[0] ?? null;

/** A credit line from a bible string as written, saying it is shared alike where its licence asks. */
export function creditLineOf(text: string): CreditLine {
  return { line: shareAlike(text) && !SAID_ALIKE.test(text) ? `${text} ${ALIKE}` : text, page: pageIn(text) };
}

/** The credits of a bible's strings: its `credits/` strings under "Story", in its order; none, no part. */
export function creditsOf(strings: readonly { readonly path: string; readonly text: string }[]): Credits {
  const lines = strings.filter((s) => s.path.startsWith("credits/")).map((s) => creditLineOf(s.text));
  return lines.length === 0 ? [] : [{ title: "Story", lines }];
}

export const CREDITS: Credits = creditsOf(story.strings ?? []);
