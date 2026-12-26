// The licence notice of the game's SCP-derived text and pictures as the wiki shows it (B5.26-licence; asks T1-notice,
// S1-notice-write, T2-credit-wiki): CC BY-SA 4.0, the owner's choice at stop 1 (S1-Q1). It is the notice
// docs/yard/beast/research/licence.md section 4 asks for, in a player's words: on the wiki's credits page as a part of
// its own, at the foot of every page, and on the last boss's page beside the entry it is based on. The same notice
// for the files of this folder is ./LICENCE.md.

import type { CreditPart } from "../../../packages/protocol/src/credits.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";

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

/** The SCP Wiki's own address: an entry's page is its page name under it. */
const WIKI = "https://scp-wiki.wikidot.com";
/** The credited entry a thing is, by its page name there: "scp-7598" for one named SCP-7598, and for one of its own (a pin, SCP-049-2). Null for one that is none. */
const OF: Readonly<Record<string, string>> = { beast_pin: "scp-6409", beast_a2_patient: "scp-049", beast_bear: "scp-1048", beast_a3_fence_walker: "scp-3008", beast_a2_quiet: "scp-2521", beast_a3_pole: "scp-076", beast_a3_celebrant: "scp-2317", beast_a3_scp_457: "scp-457" };
const CREDITED: ReadonlySet<string> = new Set((story.strings ?? []).flatMap((x) => (x.path.startsWith("credits/entries/") ? [x.path.slice("credits/entries/".length)] : [])));
function entryOf(id: string, name: string): string | null {
  const page = OF[id] ?? (/^SCP-\d+$/.test(name) ? name.toLowerCase() : null);
  return page !== null && CREDITED.has(page) ? page : null;
}

/** Each thing and each trophy that is an entry of the SCP Wiki, by its id: the entry's credit, as the credits page states it, and its page there. */
export const FROM_THE_WIKI: Readonly<Record<string, { readonly line: string; readonly page: string; /** Its number and who wrote it. */ readonly says: string }>> = Object.fromEntries(
  [...Object.values(game.content.enemies), ...Object.values(game.content.relics).map((r) => ({ id: r.id, name: r.number ?? "" }))].flatMap((e) => {
    const page = entryOf(e.id, e.name);
    if (page === null) return [];
    const line = entryCredit(page), by = /^.*?" ?(?:\(.*?\) )?by (.*?), from the SCP Wiki,/.exec(line)?.[1];
    return [[e.id as string, { line, page: `${WIKI}/${page}`, says: `${page.toUpperCase()} on the SCP Wiki${by === undefined ? "" : by.startsWith("Unknown author") ? by.replace("Unknown author", ", author unknown") : `, by ${by}`}` }] as const];
  }),
);

/** The things and trophies based on a credited entry, each with its credit and the entry's page, by the thing's id: their pages link both. */
export const BASED_ON: Readonly<Record<string, { readonly line: string; readonly page: string }>> = Object.fromEntries(Object.entries(FROM_THE_WIKI).map(([id, { line, page }]) => [id, { line, page }]));
