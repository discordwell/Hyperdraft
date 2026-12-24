// The licence notice of the game's SCP-derived text and pictures as the wiki shows it (B5.26-licence; asks T1-notice,
// S1-notice-write, T2-credit-wiki): CC BY-SA 4.0, the owner's choice at stop 1 (S1-Q1). It is the notice
// docs/yard/beast/research/licence.md section 4 asks for, in a player's words: on the wiki's credits page as a part of
// its own, at the foot of every page, and on the last boss's page beside the entry it is based on. The same notice
// for the files of this folder is ./LICENCE.md.

import type { CreditPart } from "../../../packages/protocol/src/credits.ts";
import { story } from "../bible/story.ts";

/** The licence's own page. */
export const BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";

/** The licence part of the wiki's credits page, after the client's own list. */
export const NOTICE: CreditPart = {
  title: "Licence",
  lines: [
    {
      line: "This game's text and pictures that come from the SCP Wiki's setting, and every page of this wiki, are shared under CC BY-SA 4.0, a later version of the licence the SCP Wiki uses. Anyone may copy, change and share them, crediting the SCP Wiki and its authors as these credits do, and sharing what they make under the same licence.",
      page: BY_SA_4,
    },
    { line: "No other terms apply to them, and no copy of the game is locked against copying.", page: null },
  ],
};

/** The line at the foot of every page of the wiki, which links the credits page. */
export const LICENCE_LINE = "This wiki retells the SCP Wiki's setting and is shared under CC BY-SA 4.0.";

/** The bible's credit of an entry (`credits/entries/<its page name>`), as the credits page states it. */
function entryCredit(page: string): string {
  const s = (story.strings ?? []).find((x) => x.path === `credits/entries/${page}`);
  if (s === undefined) throw new Error(`the bible holds no credit at credits/entries/${page}`);
  return s.text;
}

/** The things based on a credited entry, each with its credit, by the thing's id: their pages link the credits page. */
export const BASED_ON: Readonly<Record<string, string>> = {
  beast_a3_scp_3125: entryCredit("scp-3125"),
};
