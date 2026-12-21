import type { DeckOption, DraftGame } from '.';
import type { IntroContent } from '../components/draft';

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
 * One sentence per Cats term: what each icon or number the board draws (games/cats.tsx) names, and the
 * words the introduction marks. Each links to its entry in the Cats wiki glossary, which says the same
 * (src/wiki/cats.py; tests/cards/cats/test_cats_cards_wiki.py holds the two equal). It lives here, in the
 * Draft page's light file, so that the introduction's content does not pull the board into the page.
 */
export const CATS_GLOSSARY: Readonly<Record<string, string>> = {
  Value: 'The number most rules compare.',
  'Sneaky value': 'The hidden number this card plays as under Sneaky.',
  Sleek: 'As the Pounce: the highest Value wins.',
  Fluffy: 'As the Pounce: the highest Value wins; a tie goes to fewer pile cards.',
  Scrappy: 'As the Pounce: the lowest Value wins; a tie goes to fewer pile cards.',
  Sneaky: 'As the Pounce: the highest Sneaky value wins; a card with none uses its Value.',
  Cat: 'A card with a Value and a Category.',
  Mood: 'A card of Value 0; played as the Counter, it sets the rule.',
  'Snack card': 'A card with a Value and no Category; a trick it wins for you goes to your Snack, or to Attention once Snack is full.',
  Trinket: 'Played, it attaches to the pile it names, or goes to the discard when that pile has no room; either way it forfeits the trick.',
  Commander: 'Its effects are always on for its seat.',
  Pounce: 'The card played first; its Category sets the rule.',
  Counter: "The card played second, by the round's lead; a tie left goes to it.",
  Territory: '1 point a card, and 5 more at 6 cards or more.',
  Nap: '2 points a card.',
  Snack: '3 points a card while it holds fewer than 5, else 1 a card.',
  Attention: 'Scores nothing; breaks a tie of totals, and takes a claim only when it can go nowhere else.',
  'Attention mark': 'Counts as one Attention.',
  'Pile cards': 'The cards in your Territory, Nap and Snack.',
  'Cards in hand': 'How many cards a seat holds.',
  Score: 'Your total: the three scoring piles and your bonus.',
  Bonus: 'Points gained from card effects.',
  'Pile points': 'What this pile scores now.',
  'Pile cap': 'How many cards this pile holds.',
  'Trinket cap': 'How many Trinkets each of your piles holds.',
  'Pile bonus': 'Points this pile scores beyond its own.',
  'Printed under Sneaky': 'Under Sneaky, your cards use their printed Value.',
  'Counter rule': 'Played as the Counter, this Mood decides the trick by its own test.',
  'Forced claim': 'A win with your own Snack goes to your Snack pile, or to Attention once Snack is full.',
  'Claim points': 'What claiming the trick into this pile adds to your score.',
  'On win': 'When this card wins its trick.',
  'On lose': 'When this card loses its trick.',
  'On enter': 'When this card is claimed into the pile shown.',
  'When claimed': 'When this card is claimed into any pile.',
  'Round start': 'Before each round.',
  'Round end': 'After each round, or after the rounds named.',
  'When full': 'When a claim fills the pile shown.',
  'Each claim': 'Whenever you claim a trick.',
  'Game end': 'Counted in the final score while it holds.',
  Draw: 'Draw this many cards.',
  'Gain Attention': 'Gain this many Attention marks.',
  'Gain points': 'Gain this many points.',
  Peek: "Look at the other seat's hand.",
  Category: "Sleek, Fluffy, Scrappy or Sneaky; the Pounce's sets the rule, and a Pounce with none sets Sleek.",
  Pile: "Territory, Nap, Snack or Attention: where a claimed trick's cards go.",
  Claim: "The trick's winner puts its cards into one of their piles.",
};

/**
 * The two-screen introduction (PLAN §3.4), shown before this browser's first Cats match and reopened
 * from the button beside Rules (pages/CatsGameView.tsx). It states no number: the client reads none
 * from the core, and the wiki one link away holds them all. Screen 1's cards are two the person holds,
 * which the page fills in and draws with the board's own face.
 */
export const CATS_INTRO: IntroContent = {
  game: 'cats',
  terms: CATS_GLOSSARY,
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
