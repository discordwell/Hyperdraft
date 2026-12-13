// A game's credits (asks G5-shell-credits, T1-credits, T2-credit-3125, T2-credit-wiki; B5.26-licence): what the game takes
// from elsewhere, each in whole sentences a player reads, with the page that states it. The shell draws them on its
// credits page (packages/shell/src/ui/Credits.tsx) and the wiki on its own (packages/wiki), from the same list, so
// neither credits less than the other. A game's client and its wiki data each give the list, made from the game's own
// data: its story's sources (the bible's `credits/` strings), its music beds, its pictures' sources.

/** One line: one or more whole sentences, and the page that states what it credits and its licence (null for none). */
export type CreditLine = { readonly line: string; readonly page: string | null };

/** A part of the credits under its heading ("Story", "Music"). */
export type CreditPart = { readonly title: string; readonly lines: readonly CreditLine[] };

export type Credits = readonly CreditPart[];

/** A work a game takes: its title, who made it, where it is from, its licence, the page that states it, and its use. */
export type Work = {
  readonly title: string;
  readonly by: string | null;
  /** Where it is from, when that is not the page alone: "the SCP Wiki". */
  readonly from?: string;
  readonly licence: string;
  readonly page: string | null;
  /** What the game takes it for, as a sentence: "The last boss is based on it." */
  readonly use?: string;
};

/** Licences whose terms ask that what is made from the work is shared under the same licence. */
export const shareAlike = (licence: string): boolean => /\bBY-SA\b|share-?alike/i.test(licence);

/** What a licence's name says to a player: CC0 gives the work to everyone. */
function licenceSaid(licence: string): string {
  if (/^CC0\b/i.test(licence)) return "It is given to the public domain under CC0.";
  const said = `It is shared under ${licence}.`;
  return shareAlike(licence) ? `${said} What the game makes from it is shared under the same licence.` : said;
}

/** A work's credit in whole sentences: `"Meadow Thoughts" by Écrivain. It is given to the public domain under CC0.` */
export function creditOf(w: Work): CreditLine {
  const who = w.by === null ? "" : ` by ${w.by}`;
  const from = w.from === undefined ? "" : `, from ${w.from}`;
  return { line: [`"${w.title}"${who}${from}.`, licenceSaid(w.licence), w.use ?? ""].filter((s) => s !== "").join(" "), page: w.page };
}

/** Every line of the credits, in order, for a reader that reads them flat. */
export const creditLines = (c: Credits): readonly CreditLine[] => c.flatMap((p) => p.lines);
