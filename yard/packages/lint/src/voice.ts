// A game's period and trade, as its voice page states them (docs/yard/harness/WORDS.md, "A game's voice"). A word of them
// in what one of its people says, or in a name, is no fault; the game's own words to the player (a button, a label, a
// note, what a hover means) never use one.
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

export type Voice = {
  /** The period and the trades, in the page's words; null where the game states none. */
  readonly told: string | null;
  /** The period's and the trades' words, as the page writes them. */
  readonly words: readonly string[];
  /** The page read, or why there is none, in words. */
  readonly from: string;
};

export const SECTION = "## Period and trade";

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

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (w: string): RegExp => new RegExp(`(^|[^\\p{L}])${escape(w.toLowerCase())}s?($|[^\\p{L}])`, "u");

/**
 * The voice's words in the game's own words to the player, `text`, outside the game's names it quotes: "SHOP" holds
 * none, "THE FENCE" holds "fence"; "The Jungle Under the Viaduct gets one more enemy.", a case's name in a note, holds
 * none, since a name keeps its period word (WORDS.md rule 9). A label that is nothing but a period word holds it, even
 * where the game names something so: a page's name is read as a name, so the game's own words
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
