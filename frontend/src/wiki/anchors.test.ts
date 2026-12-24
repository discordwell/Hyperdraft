/** Links to the wiki the card games had before were sent out: each still leads to what it named. */
import { describe, expect, it } from 'vitest';
import { placeOfAnchor } from './anchors';

const named = (...all: [string, string][]) => all.map(([id, name]) => ({ id, name }));
const wiki = {
  cards: named(['dragon', 'Dragon'], ['red-dragon', 'Red Dragon'], ['ugins-labyrinth', "Ugin's Labyrinth"], ['shock', 'Shock']),
  words: named(['deathtouch', 'Deathtouch'], ['owners-turn', "Owner's turn"]),
  decks: named(['mono-red', 'Mono-Red Aggro']),
  pages: named(['fight', 'The fight'], ['signs', 'The signs']),
  groups: named(['two-colours', 'Two colours']),
} as unknown as Parameters<typeof placeOfAnchor>[0];

describe('an address of the wiki before', () => {
  it.each([
    ['#card-src-cards-shock', 'c:shock'],
    ['#card-src-cards-cube-red-dragon', 'c:red-dragon'],
    ['#card-src-cards-cube-dragon', 'c:dragon'],
    ['#card-src-cards-ugin-s-labyrinth', 'c:ugins-labyrinth'], // an apostrophe parted a word then
    ['#glossary-deathtouch', 't:deathtouch'],
    ['#glossary-owner-s-turn', 't:owners-turn'],
    ['#deck-mono-red-aggro', 'd:mono-red'],
    ['#manual-fight', 'u:fight'],
    ['#cards-two-colours', '/cards?group=two-colours'],
    ['#wiki-play', '/how'], ['#wiki-manual', '/how'], ['#wiki-glossary', '/words'], ['#wiki-cards', '/cards'], ['#wiki-decks', '/decks'], ['#wiki-hints', '/hints'],
    ['#hints-mistakes', '/hints'],
  ])('%s', (anchor, place) => expect(placeOfAnchor(wiki, anchor)).toBe(place));

  it('is none when it names nothing', () => {
    expect(placeOfAnchor(wiki, '#card-src-cards-nobody')).toBeNull();
    expect(placeOfAnchor(wiki, '#elsewhere')).toBeNull();
  });
});
