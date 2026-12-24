// Marks the words of a text that lead somewhere: every name of a card, a relic, a foe, an event or a stop, and every word
// of the game, by the matcher all of the wiki reads with (match.ts). Words come before names, so a thing named as a word
// is that word; a word inside a name is the name's.

import type { Address, Marked } from "../entries.ts";
import { findHits, formMatchers, nameMatchers } from "../match.ts";

/** Something a text can lead to. `act`: the act it is held back until; a text of an earlier act passes over it. */
export type Goal = { readonly to: Address | null; readonly matchers: readonly RegExp[]; readonly act: number };

/** A goal found by the forms of a word. */
export const wordGoal = (to: Address, forms: readonly string[], title: string): Goal => ({ to, matchers: formMatchers(forms, title), act: 1 });
/** A goal found by a name, exactly as it is written; `to` null: a name that leads nowhere and keeps its words to itself. */
export const nameGoal = (to: Address | null, name: string, title: string, act = 1): Goal => ({ to, matchers: nameMatchers(name, title), act });

/** A foe's name as a sentence has it: "two Coyotes", "beat the Drum". `names`: every foe's, for a plural that is another's name is that one's. */
export function foeGoal(to: Address, name: string, title: string, names: ReadonlySet<string>, act: number): Goal {
  const low = name.startsWith("The ") ? [`t${name.slice(1)}`] : /s$/i.test(name) || names.has(`${name}s`) ? [] : [`${name}s`];
  return { to, matchers: [name, ...low].flatMap((n) => nameMatchers(n, title)), act };
}

export type Marker = {
  /** The text with its links. `self`: the entry it stands in, which it does not link; `act`: the act that entry waits for. */
  mark(text: string, self?: Address, act?: number): Marked;
  /** The words of the game a text uses, by id, in the order they are read. */
  words(...texts: readonly string[]): string[];
};

/** What stands under a name, or under an address: `name` is the one on its face. */
export type Named = { readonly to: Address; readonly name: string; readonly act: number };

/** In a line written by hand: a link that stands already; `[Name]`, which links by the name on a thing's face; or `[c:its_id]`, which says that name and links. */
const WRITTEN = /\[\[[a-z]:[^|\]]+\|[^\]]+\]\]|\[([^[\]|]+)\]/g;

/** The start of a sentence, where every word has a capital. */
const OPENS = /(^|[.!?:]["”’)]?\s+)$/;

/** `everyday`: what is called by a word of every day, "More": no name where it opens a sentence. */
export function markerOf(goals: readonly Goal[], byName: ReadonlyMap<string, Named>, everyday: ReadonlySet<Address> = new Set()): Marker {
  const plain = (text: string, self: Address | undefined, act: number): Marked => {
    let out = "";
    let at = 0;
    for (const { start, end, term } of findHits(goals, text)) {
      const said = text.slice(start, end);
      out += text.slice(at, start) + (term.to === null || term.to === self || term.act > act || (everyday.has(term.to) && OPENS.test(text.slice(0, start))) ? said : `[[${term.to}|${said}]]`);
      at = end;
    }
    return out + text.slice(at);
  };
  return {
    mark(text, self, act = Infinity) {
      let out = "";
      let at = 0;
      for (const m of text.matchAll(WRITTEN)) {
        const [whole, written] = m;
        const named = written === undefined ? undefined : byName.get(written), byId = written !== undefined && /^[a-z]:\S+$/.test(written);
        const name = named?.name ?? written;
        // An id that is nobody's stays a link, so that the file's own check names it.
        out += plain(text.slice(at, m.index), self, act) + (written === undefined ? whole : named === undefined ? (byId ? `[[${written}|${written}]]` : written) : named.to === self || named.act > act ? name : `[[${named.to}|${name}]]`);
        at = m.index + whole.length;
      }
      return out + plain(text.slice(at), self, act);
    },
    words: (...texts) => [...new Set(texts.flatMap((t) => findHits(goals, t).flatMap(({ term }) => (term.to?.startsWith("t:") === true ? [term.to.slice(2)] : []))))],
  };
}
