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

/** A use of one thing's word in a text: where it starts and ends. */
export type Hit<T> = { readonly start: number; readonly end: number; readonly term: T };

/** Every use of any item's word in `text`, leftmost first, the longest on a tie, never overlapping. */
export function findHits<T extends { readonly matchers: readonly RegExp[] }>(items: readonly T[], text: string): Hit<T>[] {
  const hits: Hit<T>[] = [];
  for (const term of items) {
    for (const re of term.matchers) {
      re.lastIndex = 0;
      for (const m of text.matchAll(re)) if (m.groups?.["own"] === undefined) hits.push({ start: m.index, end: m.index + m[0].length, term });
    }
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
