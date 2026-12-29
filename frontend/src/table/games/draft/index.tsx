import { defineGame } from '../../module';
import { still } from '../../kit/motion';
import { PACE_MS } from '../../pace';
import { MagicFace, magic, magicTable, outOf, type MagicBoard } from '../../magic';
import { standsIn } from '../../magic/Blows';
import { graveOf } from '../../magic/dead';
import { great, rising } from '../../magic/rises';
import { partOf } from '../../magic/says';
import { PASSES, STEAMS, clears } from '../../magic/steam';
import { blinks, byBlow } from '../../magic/strikes';
import { DoorTop, Picture } from './door';
import { Ending } from './Ending';
import { intro } from './intro';
import lesson from './lesson.json';
import { uses, withSigns } from './manual';
import { diningCar } from './match';
import { Roll } from './Roll';
import { isPerson } from './car';
import { allKept, before as stoodBefore, learn, runOf } from './run/api';
import { RunPage } from './run/RunPage';
import './draft.css';
import './read.css';
import './lesson.css';

/** What an ability of theirs does has been read once this turn: the next time it waits for less. */
const first = new Map<string, number>();
const known = (what: string, n: number): boolean => {
  const at = first.get(what);
  if (at === undefined || n < at) first.set(what, n);
  return at !== undefined && n > at;
};
const LIES = 640; // ms until what was laid down has touched the table and been looked at

export default defineGame<MagicBoard>({
  ...magic,
  id: 'draft',
  name: 'Draft',
  line: 'Open packs with three others, build a deck out of what you took, and play them all.',
  fonts: 'https://fonts.googleapis.com/css2?family=Jost:wght@500;600;700;800&display=swap',
  theme: {
    '--t-ground': '#aeb0dc', '--t-ink': '#14243c', '--t-panel': '#fff9ec', '--t-panel-ink': '#14243c', '--t-accent': '#0c7a4c', '--t-accent-ink': '#fffaf0',
    '--t-good': '#0c7a4c', '--t-bad': '#c22a25', '--t-can': '#0f9a62', '--t-turn': '#4be3a4', '--t-aim': '#d5302c',
    '--t-font': "'Jost', 'Futura', 'Century Gothic', 'URW Gothic', sans-serif",
  },
  // A ready deck is no person: "Counters' life ran out" (2026-12-29: "Life's life ran out").
  cause: (over, last, page, whose) => magic.cause!(over, last, page, (who) => (who === 'foe' && !isPerson(page.decks.foe.name) ? 'Their' : whose(who))),
  emptyDeck: 'Whoever has to draw from an empty library loses.',
  outOf,
  ends: (steps) => (still() ? 1300 : byBlow(steps) ? 500 : 1300), // after a blow the loser's side has been falling since it was felt
  drifts: 'heavy', // level, as what goes by a window: the card and its words are one
  // Who makes others sends them out one after the other, and all of them lie there before anything else is done.
  // Who has left and comes back at once stands again.
  // One that may end the match, or was dead, has come down before anything else is done, and what lifts a whole row is through with it.
  // And the last thing they do in their turn is down, and has been seen to lie there, before yours begins: its landing fell between your card and your button (2026-12-29).
  leaves: (step, before, next) => {
    const { kind, board } = step, stood = [...before.you.creatures, ...before.foe.creatures];
    const top = kind === 'resolve' ? before.stack[0] : undefined;
    if (blinks(top, before.cards[top?.card ?? ''])) return 0.45;
    const made = Object.keys(board.cards).filter((id) => board.cards[id].token && !(id in before.cards)).length;
    const heavy = [...board.you.creatures, ...board.foe.creatures].filter((id) => !stood.includes(id) && (great(board.cards[id]) || graveOf(before, id))).map((id) => Math.max(graveOf(before, id) ? 600 : 0, standsIn(board.cards[id])));
    const theirs = ({ foe }: MagicBoard) => [...foe.creatures, ...foe.others, ...foe.lands], last = board.active === 'foe' && next?.board.active === 'you' && theirs(board).some((id) => !theirs(before).includes(id));
    // What a card of theirs does by itself hangs at it in words: until those can have been read nothing else begins.
    const does = board.stack[0], reads = does?.by === 'foe' && does.kind !== 'spell' && does.text && !before.stack.some((it) => it.id === does.id) ? Math.min(1300, 380 + 48 * partOf(does.text).split(/\s+/).length) * (known(`${board.turn} ${does.name}`, step.n) ? 0.4 : 1) : 0;
    return Math.max(last ? LIES : 0, reads, clears(before, board) ? STEAMS + PASSES + 420 : 0, made && 480 + 85 * made, rising(step, before, board), ...heavy) / PACE_MS;
  },
  Board: magicTable(diningCar),
  Face: MagicFace,
  Ending,
  TurnSign: Roll,
  Picture,
  DoorTop,
  Run: RunPage,
  learn,
  lesson, // over the first match of the draft that the tutorial was
  seasoned: { kinds: ['combat', 'hold'], are: 'To combat, and Ask me each time you could answer' },
  // The button names what waits there: a card of the one who was beaten, or how all three matches went.
  after: (page) => {
    const was = page.run ? stoodBefore(page.id) : null;
    return page.run ? { to: runOf(page.run), word: !was ? 'Back to the table' : was.won + was.lost === 2 ? 'To the end' : page.over?.won ? 'Take a card' : 'Back to the table' } : null;
  },
  keepsRun: (run) => allKept().some((k) => k.id === run),
  wiki: true,
  signs: withSigns,
  uses,
  about: (card, id, board) => ({ ...magic.about!(card, id, board), wiki: `card-src-cards-cube-${card.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}` }),
  intro,
});
