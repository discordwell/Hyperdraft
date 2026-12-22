// What join.ts --check asks of every new string, apart from where it stands: no word VOICE.md bans, and no more words
// than its screen holds (docs/yard/harness/WORDS.md rules 5 to 7; VOICE.md, "What each screen carries"). Pure, so
// voice.test.ts can plant a fault and see it caught.

import type { Kind } from "./rows.ts";

/** A string as the check reads it: its text, the act it stands in, its census kind (null for a new string). */
export type Said = { readonly key: string; readonly text: string; readonly act: 1 | 2 | 3 | 4 | null; readonly kind: Kind | null };

/**
 * VOICE.md's terms and rule 7, and WORDS.md rule 7: words no new string may hold (in Act 1 or 2 where `acts` says).
 * A period word is never banned, in a name or in a mouth: the owner, 2026-12-09, "Period talk is fine, BTW." (VOICE.md
 * rule 4). One on a button, a label or a note is PERIOD's fault, below.
 */
export const BANNED: readonly { readonly word: RegExp; readonly why: string; readonly acts?: readonly number[] }[] = [
  { word: /\bcarbons?\b/i, why: "Ida's paper is never a carbon (VOICE.md, the story's terms)" },
  // A rule, ruling or brief section by number, a section sign, the editor's W and F numbers, or a section number such
  // as 5.21 (a price is written with its dollar sign, so "$1.50" passes).
  { word: /\b(?:rules?|rulings?)\s+\d|\bBRIEF\b|§|\b[WF]\d{1,2}\b|(?<![$\d.])\b\d+\.\d+\b/i, why: "a rule number (WORDS.md rule 7)" },
  { word: /\bdraft\b|\bnot measured\b|\bplaceholder\b|\bTODO\b|\bWIP\b|\bstub\b/i, why: "a workshop word (WORDS.md rule 7)" },
  { word: /(?<![\w.])[a-z]+(?:_[a-z0-9]+)+(?![\w])/, why: "an id (WORDS.md rule 7)" },
  { word: /\bFenn\b|\bSilas\b/, why: "the Ragman's name is not used (VOICE.md, the story's terms)" },
  { word: /\bLandlord\b|\bTenants?\b/, why: "the plan's names for Ashworth and his things are not used (VOICE.md, Augie's row)" },
  { word: /\bAlderman\b/, why: "never \"the Alderman\" before Act 3 (VOICE.md, the story's terms)", acts: [1, 2] },
  { word: /\bHale\b/, why: "Hale's name is kept for Act 2 (VOICE.md, the story's terms)", acts: [1] },
];

/**
 * The game's own words stay plain (VOICE.md rule 4; the owner, 2026-12-09, "Period talk is fine, BTW." for names and
 * mouths only): a period word never stands on a button, a label, a heading, a setting or a note. The words are the ones
 * the rulings kept in names (sections.ts BREAKS, notes/rulings.md) and the Fence, which the rulings kept off the shop's
 * label. A tooltip is not held to it, since its title is often a name ("Yard Bull").
 */
const PLAIN: ReadonlySet<Kind> = new Set(["button", "label", "heading", "settings", "notice"]);
const PERIOD = /\b(?:fences?|bulls?|dips?|bindles?|dicks?|flatfoots?|torpedo(?:e?s)?|stoolies?|macks?|nightbirds?|buzzards?|scabs?|holdouts?|slugs?|road kids?|walking delegates?|dry agents?|dry squad)\b/i;

/**
 * The most words a string of each kind may hold, from VOICE.md's screen table: a lead card's one short speech, a
 * close read in a breath, one line as a fight opens or a beat turns, a panel's one spoken line, a name on a plate or a
 * step. Each is a little over the longest the sections wrote (2026-12-09), so a budget stops a line that grows, not
 * one that is there. Kinds not listed (tooltips, notices, the wiki) are the game's own words and have no budget here.
 */
export const BUDGET: Readonly<Partial<Record<Kind, number>>> = {
  "lead card": 30,
  "case close": 40,
  "case opening": 25,
  "case line": 25,
  "freeze line": 25,
  "intro panel": 30,
  "seam panel": 25,
  ending: 25,
  "room 9": 25,
  "won screen": 15,
  "office passage": 25,
  "channel passage": 25,
  "day off": 25,
  "act call": 25,
  // 2026-12-20: black carries the hook every run (the owner: the hook told in one line), Augie's 20 words.
  "black line": 25,
  "step name": 8,
  "enemy name": 8,
  "intent name": 8,
  "person name": 8,
  "room name": 8,
  "case card": 8,
  "card name": 8,
  "relic name": 8,
};
/** A new string has no census kind: one painted into a picture (a key that says so, or capitals) may hold a page's
 *  band; any other is a line someone says, held to a close's budget. */
export const NEW_PAINTED = 30;
export const NEW_SAID = 40;

/** Words by the census's rule (a run between spaces holding a letter or a digit), a template's code as one word. */
export function words(text: string): number {
  let s = text;
  for (let last = ""; last !== s; ) [last, s] = [s, s.replace(/\{[^{}]*\}/g, " X ")];
  return s.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
}

function budgetOf(s: Said): number | undefined {
  if (s.kind !== null) return BUDGET[s.kind];
  if (!s.key.startsWith("new:")) return undefined;
  const painted = /painted|masthead|stencil|ledger|band|form|headline|headframe|poster|receipt|signature|date|her-mark|card-printed|card-pencilled|:name$|:title$/.test(s.key) || s.text === s.text.toUpperCase();
  return painted ? NEW_PAINTED : NEW_SAID;
}

/** What is wrong with one new string, as join.ts --check words it; empty when nothing is. */
export function faults(s: Said): string[] {
  const out: string[] = [];
  const text = s.text.replace(/\{[^{}]*\}/g, "{}"); // a template's code is not words a player reads
  for (const b of BANNED)
    if ((b.acts === undefined || (s.act !== null && b.acts.includes(s.act))) && b.word.test(text)) out.push(`«${s.text}» holds ${b.why}`);
  if (s.kind !== null && PLAIN.has(s.kind) && PERIOD.test(text)) out.push(`«${s.text}» holds a period word in the game's own words, a ${s.kind} (VOICE.md rule 4)`);
  const most = budgetOf(s);
  const n = words(s.text);
  if (most !== undefined && n > most) out.push(`«${s.text.length > 80 ? `${s.text.slice(0, 77)}...` : s.text}» is ${n} words, more than a ${s.kind ?? "new string"} holds (${most}; VOICE.md, what each screen carries)`);
  return out;
}
