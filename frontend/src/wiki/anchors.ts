/**
 * The addresses of the wiki the card games had before (until December 2026). Links to it were sent out, and the table still
 * writes them: a card's `About.wiki`, a word on the older pages. `#card-<module>-<name>`, `#glossary-<word>`,
 * `#deck-<name>`, `#manual-<chapter>`, `#cards-<group>`, `#wiki-<part>` and `#hints-<part>` each lead to the place that has
 * it now.
 */
import type { Address, Entries } from './entries';

/** Lowercase; each run outside a-z and 0-9 becomes one `-`; none at either end. An apostrophe parts a word here, which the ids of today leave out. */
export const anchorSlug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const PARTS: Record<string, string> = { play: '/how', manual: '/how', hints: '/hints', glossary: '/words', cards: '/cards', decks: '/decks' };

/** The entry whose old name ends the anchor. Of two the longer: a card's module stands before its name, and "dragon" ends "red-dragon" too. */
function ending(anchor: string, all: readonly { id: string; name: string }[]): string | null {
  let found: { id: string; long: number } | null = null;
  for (const { id, name } of all) {
    const own = anchorSlug(name);
    if (own && (anchor === own || anchor.endsWith(`-${own}`)) && own.length > (found?.long ?? 0)) found = { id, long: own.length };
  }
  return found?.id ?? null;
}

/** Where an old anchor leads: an entry's address or a section's path. Null for none of them. */
export function placeOfAnchor(e: Pick<Entries, 'cards' | 'decks' | 'words' | 'pages' | 'groups'>, anchor: string): Address | string | null {
  const [, kind = '', of = ''] = /^#?([a-z]+)-(.+)$/.exec(anchor) ?? [];
  const same = (all: readonly { id: string; name: string }[]) => all.find((x) => x.id === of || anchorSlug(x.name) === of)?.id ?? null;
  const at = (letter: string, id: string | null) => (id === null ? null : `${letter}:${id}`);
  switch (kind) {
    case 'card': return at('c', ending(of, e.cards));
    case 'glossary': return at('t', same(e.words));
    case 'deck': return at('d', same(e.decks));
    case 'manual': return at('u', same(e.pages)) ?? (of === 'signs' ? '/words' : '/how');
    case 'cards': return same(e.groups) === null ? '/cards' : `/cards?group=${same(e.groups)}`;
    case 'wiki': return PARTS[of] ?? null;
    case 'hints': return '/hints';
    default: return null;
  }
}
