// Finding a game's words in a sentence: the one matcher the wiki's glossary (glossary.ts) and the in-game registry
// (registry.ts) share. It imports nothing, so a browser bundle can take it.
//
// - A form is a word as the game writes it. A form whose first letter is upper case matches only as written (a proper
//   name: "Put Up Bars" never matches "Put up bars"); a lower-case form matches either case of its first letter only
//   ("block" matches "Block"; "Fill" never matches "fill"). No plural is added: a trailing `?` makes the letter before
//   it optional ("waves?"), and a form holding `()[]|` is a pattern already (lookbehinds allowed).
// - With the game's title, each matcher takes the title whole first, so no form matches inside it ("Her Mark" names the
//   game, and its "Mark" is no term's).
// - Hits never overlap: leftmost first, the longest on a tie; a hit starting inside an earlier one is dropped.
// - Names are not terms (the YARD kit's wiki-data verify, 2026-12-19: "Behind the Wall" gave wall, "Hype Man" gave
//   hype): the names of a game's things are read in the same pass, exactly as written, and a term's word inside a name
//   is the name's (`nameItems`).

/** A name as an id or an anchor: lower case, hyphens ("Leaves its block" -> "leaves-its-block"). */
export function slugOf(s: string): string {
  return s
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const escapeRe = (s: string) => s.replace(/[.*+^${}()|[\]\\]/g, "\\$&");
const escapeAll = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A form holding a group or a lookbehind is a pattern already; any other form is a word, where `?` keeps its meaning. */
const isPattern = (form: string) => /[()[\]|]/.test(form);

/** A form as a pattern: upper case first letter matches only so, lower case matches either case of it. */
function formSource(form: string): string {
  const src = isPattern(form) ? form : escapeRe(form);
  const first = form.charAt(0);
  if (isPattern(form) || first.toLowerCase() !== first || first.toUpperCase() === first) return src;
  return `[${first}${first.toUpperCase()}]${src.slice(1)}`;
}

/**
 * The matchers of a word's forms; with `title`, each takes the game's title first (its hit is named `own` and dropped),
 * as a whole word only, so a word that starts with the title's letters ("Stubborn" in a game called "Stub") is still read.
 */
export function formMatchers(forms: readonly string[], title?: string): RegExp[] {
  const own = title === undefined ? "" : `(?<own>(?<![\\w-])${escapeAll(title)}(?![\\w-]))|`;
  return forms.map((f) => new RegExp(`${own}(?<![\\w-])${formSource(f)}(?![\\w-])`, "g"));
}

/**
 * The matchers of a thing's name (a card's, a trophy's, a foe's, a place's): the name exactly as written, as a whole word,
 * never another case of it; with `title`, the game's title is taken whole first, but for a thing named as the game is.
 */
export function nameMatchers(name: string, title?: string): RegExp[] {
  const own = title === undefined || title === name ? "" : `(?<own>(?<![\\w-])${escapeAll(title)}(?![\\w-]))|`;
  return [new RegExp(`${own}(?<![\\w-])${escapeAll(name)}(?![\\w-])`, "g")];
}

/** A thing's name, as the matcher reads it beside the terms: found first, whole and as written, and never a term's word. */
export type NameItem = { readonly thing: string; readonly matchers: readonly RegExp[] };

/** The names of a game's things as the matcher reads them; blank and repeated names once or not at all. */
export function nameItems(names: readonly string[], title?: string): NameItem[] {
  return [...new Set(names.map((n) => n.trim()))].filter((n) => n !== "").map((n) => ({ thing: n, matchers: nameMatchers(n, title) }));
}

const NONE: readonly RegExpExecArray[] = [];

/**
 * Every place where `re` matches in `text`, by the pattern itself. `matchAll` makes a copy of it for each text, and a browser
 * lets go what it compiled for those: a sentence not read before had all of a game's words compiled anew. Regression
 * (measured by a game with 1,351 of them, 2026-12-24): what the pointer came upon took 71 ms, and 25 without the copies.
 */
export function placesOf(re: RegExp, text: string): readonly RegExpExecArray[] {
  re.lastIndex = 0;
  let m = re.exec(text);
  if (m === null) return NONE;
  const out: RegExpExecArray[] = [];
  for (; m !== null; m = re.exec(text)) {
    out.push(m);
    // One that takes no letter would find itself there for ever.
    if (m[0] === "") re.lastIndex++;
  }
  return out;
}

/** A use of one thing's word in a text: where it starts and ends. */
export type Hit<T> = { readonly start: number; readonly end: number; readonly term: T };

/**
 * Every use of any item's word in `text`, leftmost first, the longest on a tie, never overlapping. Items read in one
 * pass, so a thing's name read beside the terms takes its words from them (a term's word inside "Behind the Wall" is the
 * name's), and on a whole tie the item listed first keeps it (list the terms before the names: a card named as a term is
 * that term where its name is said).
 */
export function findHits<T extends { readonly matchers: readonly RegExp[] }>(items: readonly T[], text: string): Hit<T>[] {
  const hits: Hit<T>[] = [];
  for (const term of items) {
    for (const re of term.matchers) for (const m of placesOf(re, text)) if (m.groups?.["own"] === undefined) hits.push({ start: m.index, end: m.index + m[0].length, term });
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const out: Hit<T>[] = [];
  let until = 0;
  for (const h of hits) {
    if (h.start < until) continue;
    out.push(h);
    until = h.end;
  }
  return out;
}
