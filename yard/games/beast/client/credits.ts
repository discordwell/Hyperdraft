// The game's credits (packages/protocol credits.ts; B5.26-licence, LN12 (2), LN230, LN356; asks T1-credits,
// T2-credit-3125): what it takes from elsewhere, in whole sentences, each with the page that states it. The shell draws
// them on its credits page, reached from the title and the settings, and page.credits-shown holds the page to the
// game's data: each of the bible's `credits/` strings as written (bible/story.ts), and a share-alike one with the words
// that what the game makes from it is shared under the same licence. Beside them, as research/licence.md section 5 asks:
// one line for the setting, the SCP Wiki and its authors under CC BY-SA 3.0 with the licence's page, and one that the
// wiki does not endorse the game. Then the music, a bed a line made from the audio table's beds (audio/credits.ts), and
// a line that every effect is synthesized. The Foundation's logo, on its walls in act 3 (2026-12-28), is the one picture from
// elsewhere: the wiki's licensing guide gives the sentence for it.

import type { CreditLine, Credits } from "../../../packages/protocol/src/credits.ts";
import { shareAlike } from "../../../packages/protocol/src/credits.ts";
import { AUDIO_CREDITS } from "../audio/credits.ts";
import { story } from "../bible/story.ts";

/** The SCP Wiki's own address: an entry's page is its page name under it (`scp-3125`). */
const WIKI = "https://scp-wiki.wikidot.com";
/** The licence's own page (research/licence.md: CC BY-SA 3.0). */
const BY_SA = "https://creativecommons.org/licenses/by-sa/3.0/";
/** What a share-alike credit adds, as protocol `creditOf` says it (LN356). */
export const SHARED = "What the game makes from it is shared under the same licence.";
/** Where the bible keeps an entry's credit: `credits/entries/<the entry's page name on the wiki>`. */
const ENTRY = "credits/entries/";

/** Each of the bible's `credits/` strings, as written; an entry's line links its page on the wiki. */
export const BIBLE_CREDITS: readonly CreditLine[] = (story.strings ?? [])
  .filter((s) => s.path.startsWith("credits/"))
  .map((s) => ({ line: shareAlike(s.text) ? `${s.text} ${SHARED}` : s.text, page: s.path.startsWith(ENTRY) ? `${WIKI}/${s.path.slice(ENTRY.length)}` : null }));

export const CREDITS: Credits = [
  {
    title: "Story",
    lines: [
      { line: `The game's setting and the things in it come from the SCP Wiki and the many authors who write it, under CC BY-SA 3.0. ${SHARED}`, page: BY_SA },
      { line: "Content relating to the SCP Foundation, including the SCP Foundation logo, is licensed under Creative Commons Sharealike 3.0 and all concepts originate from https://scpwiki.com/ and its authors. The signs on the last gate, the front door, the storm drains' wall and the landing pad are drawn after that logo.", page: `${WIKI}/licensing-guide` },
      ...BIBLE_CREDITS,
      { line: "The SCP Wiki and its authors have not endorsed this game.", page: null },
    ],
  },
  ...AUDIO_CREDITS,
];
