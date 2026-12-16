import type { DeckOption, DraftGame } from '.';
import type { IntroContent } from '../components/draft';
import { GLOSSARY } from '../games/cats';

/** Every deck in CATS_DECKS (src/cards/cats/CATS/decks.py). */
const COLONIES: readonly DeckOption[] = [
  { value: 'Couch Empire', label: 'Couch Empire · Territory Control' },
  { value: 'Naptime Tyrants', label: 'Naptime Tyrants · Nap Stuffing' },
  { value: 'Snack Rush', label: 'Snack Rush · Snack Forcing' },
  { value: 'Shadow Cats', label: 'Shadow Cats · Sneaky + Mood Chaos' },
  { value: "Greg's Diary", label: "Greg's Diary · Midrange" },
  { value: 'Naptime Denial', label: 'Naptime Denial · Anti-Nap Control' },
];

export const CATS: DraftGame = {
  id: 'cats',
  blurb: 'Trick-taking and pile-building over nine rounds.',
  rack: {
    subtitle: 'trick-taking · pile-building · 9 rounds',
    stat: `${COLONIES.length} decks`,
    pickerStats: [
      { k: String(COLONIES.length), v: 'decks' },
      { k: '9', v: 'rounds' },
      // Territory, Nap and Snack: SCORING_PILES in src/engine/cats_core.py.
      { k: '3', v: 'piles' },
    ],
  },
  rulesSheet: 'cats',
  difficulties: ['medium', 'hard'],
  watchBot: true,
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Your colony', options: COLONIES },
      opponent: { label: 'Opponent colony', options: COLONIES },
      initial: { player: 'Couch Empire', opponent: 'Naptime Tyrants' },
    },
  },
};

/**
 * The two-screen introduction (PLAN §3.4), shown before this browser's first Cats match and reopened
 * from the button beside Rules (pages/CatsGameView.tsx). It states no number: the client reads none
 * from the core, and the wiki one link away holds them all. Screen 1's cards are two the person holds,
 * which the page fills in and draws with the board's own face.
 */
export const CATS_INTRO: IntroContent = {
  game: 'cats',
  terms: GLOSSARY,
  screens: [
    {
      heading: 'A round',
      text:
        'Each round, a player opens with a card, the [[Pounce]]. Its [[Category]] sets the rule, such as highest ' +
        '[[Value]] wins. The other player answers with the [[Counter]]. The winner [[Claim|claims]] both cards ' +
        'into a [[Pile|pile]]. After the last round, the higher [[Score|score]] wins.',
    },
    {
      heading: '[[Pile|Piles]] and scoring',
      text:
        '[[Territory]], [[Nap]] and [[Snack]] earn points for the cards they hold, each at its own rate, up to ' +
        'its [[Pile cap|cap]]. Win with your own [[Snack card]] and both cards must go to your [[Snack]] until ' +
        'it is full. [[Attention]] earns nothing but breaks a tie of totals.',
    },
  ],
};
