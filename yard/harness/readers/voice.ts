// A game's period and trade, as its voice page states them (docs/yard/harness/WORDS.md, "A game's voice"; BRIEF 5.22,
// the owner 2026-12-09: "Period talk is fine, BTW."). The cold read tells each reader the game's period and trade, so a
// word of them in what one of its people says, or in a name, is no fault; and it holds the game's own words to the
// player (a button, a label, a note, what a hover means) to the page's list of those words, which they never use.
//
// The page is `<docs>/words/VOICE.md`, `docs` the game's manifest names. Its section `## Period and trade` holds a
// paragraph that says the period and the trades, then a list of the period's and the trades' words, one a line (or
// several with commas between):
//
//   ## Period and trade
//
//   A port city on a lake in 1931: a private detective among laundresses, hobos, railroad police and loan sharks.
//
//   - yard bull, bull
//   - fella

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readManifest } from "../../packages/core/node/manifest.ts";

export type Voice = {
  /** The period and the trades, in the page's words; null where the game states none. */
  readonly told: string | null;
  /** The period's and the trades' words, as the page writes them. */
  readonly words: readonly string[];
  /** The page read, or why there is none, in words. */
  readonly from: string;
  /**
   * Why the cold read refused the page's list (`refuseOnControls`): it names a word the game puts on a control. A refused
   * list holds no words, and the game's words are held to none until the page leaves the word off.
   */
  readonly refused?: string;
};

export const SECTION = "## Period and trade";

/** The voice page's place, from the repository's root: `<docs>/words/VOICE.md`. */
export const voicePath = (docs: string): string => join(docs, "words", "VOICE.md");

/** The section of a voice page: its paragraph and its list. A page without the section states nothing. */
export function readVoice(text: string, from: string): Voice {
  const at = text.split("\n").findIndex((l) => l.trim() === SECTION);
  if (at < 0) return { told: null, words: [], from: `${from} has no "${SECTION}" section` };
  const body: string[] = [];
  for (const l of text.split("\n").slice(at + 1)) {
    if (/^#{1,2} /.test(l)) break;
    body.push(l);
  }
  const told = body.filter((l) => l.trim() !== "" && !/^\s*[-*] /.test(l)).join(" ").replace(/\s+/g, " ").trim();
  const words = body.flatMap((l) => (/^\s*[-*] /.test(l) ? l.replace(/^\s*[-*] /, "").split(",") : [])).map((w) => w.trim().replace(/^["'“‘`]+|["'”’`.]+$/g, "")).filter((w) => w !== "");
  return { told: told === "" ? null : told, words: [...new Set(words)], from };
}

/** The voice a game's page states, read from the repository at `repo`; none where the game has no page. */
export function voiceOf(repo: string, gameId: string): Voice {
  let docs: string | undefined;
  try {
    docs = readManifest(gameId).docs;
  } catch {
    docs = undefined;
  }
  if (docs === undefined) return { told: null, words: [], from: `${gameId}'s manifest names no docs folder, so no voice page` };
  const path = voicePath(docs);
  if (!existsSync(join(repo, path))) return { told: null, words: [], from: `no voice page at ${path}` };
  return readVoice(readFileSync(join(repo, path), "utf8"), path);
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (w: string): RegExp => new RegExp(`(^|[^\\p{L}])${escape(w.toLowerCase())}s?($|[^\\p{L}])`, "u");

/** Whether `term` is one of the voice's words, or holds one (a reader names "the yard bull", the page lists "yard bull"). */
export const isPeriodWord = (voice: Voice, term: string): boolean => voice.words.some((w) => wordRe(w).test(term.toLowerCase()));

/**
 * The voice's words in the game's own words to the player, `text`, outside the game's names it quotes: "SHOP" holds
 * none, "THE FENCE" holds "fence"; "The Jungle Under the Viaduct gets one more enemy.", a case's name in a note, holds
 * none, since a name keeps its period word (WORDS.md rule 9). A label that is nothing but a period word holds it, even
 * where the game names something so: a page's name is read as a name (words.ts `pageLines`), so the game's own words
 * that say only "Yard Bull" are a label, which stays plain.
 */
export function periodWordsIn(voice: Voice, text: string, names: readonly string[] = []): readonly string[] {
  const whole = text.trim().toLowerCase();
  let rest = ` ${whole} `;
  for (const n of [...names].sort((a, b) => b.length - a.length)) {
    const name = n.trim().toLowerCase();
    if (name.length >= 2 && name !== whole) rest = rest.replace(new RegExp(`(^|[^\\p{L}])${escape(name)}($|[^\\p{L}])`, "gu"), "$1 $2");
  }
  return voice.words.filter((w) => wordRe(w).test(rest));
}

/**
 * The page's list held to the game's controls (WORDS.md "A game's voice"; the HH check's finding 5, 2026-12-09). A word
 * the game puts on a control, a button's or a link's own words outside a name it quotes, is the game's own word to its
 * players, and the list leaves it off: listed, every control that says it fails by rule (a mining game that lists "seam"
 * fails its SEAM button). So a list that names one is refused whole: it holds no words, and `refused` says which word is
 * on which control. Where the word is the period's talk on a control, the control says it plainly instead.
 */
export function refuseOnControls(voice: Voice, controls: readonly { readonly text: string; readonly screen: string }[], names: readonly string[] = []): Voice {
  const clashes = [...new Set(controls.flatMap((c) => periodWordsIn(voice, c.text, names).map((w) => `"${w}" on the control "${c.text}" (${c.screen})`)))];
  if (clashes.length === 0) return voice;
  return { ...voice, words: [], refused: `${voice.from} lists words the game puts on its controls: ${clashes.join("; ")}. A word on a control is the game's own and stays off the list; if it is the period's talk, the control says it plainly instead (docs/yard/harness/WORDS.md, "A game's voice")` };
}
