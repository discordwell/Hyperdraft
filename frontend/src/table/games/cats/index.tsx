import type { Move, Step } from '../../types';
import { defineGame } from '../../module';
import { beatOf, rests } from './beats';
import { covered } from './bets';
import { Board } from './Board';
import { CatPicture, HousePicture, TrickPicture, doorAhead } from './Door';
import { DoorPicture } from './door/Home';
import { Ending } from './Ending';
import { Face } from './Face';
import lesson from './lesson.json';
import rules from './rules.json';
import { slug } from '../../kit/Inspect';
import { withSigns } from './AsOnTable';
import { BREEDS } from './Signs';
import { endsMs } from './last-count';
import { Story } from './Story';
import { PLACES, type CatCard, type CatsBoard, type Part } from './types';
import { isLast } from './wait';
import './cats.css';
import './read.css';
import './lesson.css';

const PARTS: Record<string, string> = { power: 'its power', breed: 'for leading', couch: 'couch', house: 'the house', next: 'the last round' };

/** What the number of a cat is made of now, where the board knows it. */
function madeOf(id: string, board: CatsBoard): string | null {
  const { trick, marks } = board;
  if (id.startsWith('~')) { // a face beside the blanket
    const number = covered(board)?.find(([key]) => key === id.slice(1))?.[1];
    return number == null ? null : `Now ${number}.`;
  }
  const known = board.known?.[id];
  if (known && !isLast(board)) { // a cat of their hand that you see
    const by = PLACES.map((p) => known[p]!);
    return new Set(by).size === 1 ? `Now ${by[0]}.` : `Now ${PLACES.map((p, i) => `${by[i]} for the ${p}`).join(', ')}.`;
  }
  if (isLast(board) && id !== trick?.lead && id !== trick?.answer) return null; // no cat of the hand is played any more
  const [now, parts] = trick?.lead === id ? [trick.number, trick.parts] : trick?.answer === id ? [trick.answer_number, trick.answer_parts] : [marks[id]?.number ?? marks[id]?.couch, marks[id]?.parts]; // of one that may lead it is the same at every place, or there are no parts
  if (now == null || !parts || parts.length < 2) return null;
  const whose = trick && (trick.lead === id) === (trick.by === 'foe') && (trick.lead === id || trick.answer === id) ? 'their' : 'your';
  return `Now ${now}: ${parts.map(([what, n]: Part) => (what === 'number' ? n : `${n > 0 ? '+' : '−'}${Math.abs(n)} ${what === 'couch' ? `${whose} ` : ''}${PARTS[what] ?? what}`)).join(', ')}.`;
}

/** How a cat of the hand would do as an answer, where that is known, and why. */
function wouldDo(id: string, { marks }: CatsBoard): string | null {
  const { wins, number, against, why } = marks[id] ?? {};
  if (wins == null || number == null) return null;
  if (against == null) return `It ${wins ? 'wins' : 'loses'}, whoever lies there.`;
  const end = `It ${wins ? 'wins' : 'loses'} ${number} to ${against}`;
  return why === 'tie' ? `${end}: on a tie the cat that led wins.` : why === 'power' ? `It ${wins ? 'wins' : 'loses'} by ${wins ? 'its' : 'their'} power, whatever the numbers.` : why === 'smaller' ? `${end}: the smaller number wins.` : `${end}.`;
}

/** A label is said to who makes the move ("Move Toby to the couch"); the log tells it of somebody ("moves Toby to the couch"). */
function tell({ kind, label }: Step<CatsBoard>) {
  if (kind === 'lead') return `leads ${label}`;
  if (kind === 'answer') return `answers with ${label.replace(/ answers$/, '')}`;
  if (kind === 'place') return `${/^[^,]* to the /.test(label) && !/^[^,]* goes home/.test(label) ? 'takes ' : 'picks the place: '}${label.replace(/^Both/, 'both')}`; // "Both cats to the couch", "Mister Whiskers to the couch, Biscuit goes home"
  return kind === 'choose' || kind === 'pass' ? label.replace(/^\w+/, (verb) => `${verb.toLowerCase()}s`) : label;
}

/** A cat of the hand is played. */
const PLAYS = /^(lead|answer)$/;
/** On the big button, short: which place or which cat is meant is ringed. "Take Biscuit from their bowl": "Take this one". */
function pickWord({ kind, label, source }: Move, { cards }: CatsBoard): string {
  if (kind === 'place') return 'Lie down here';
  if (PLAYS.test(kind)) return 'Play';
  return source ? label.replace(cards[source]?.name ?? '', 'this one').replace(/(,| from ).*$/, '') : label;
}

export default defineGame<CatsBoard>({
  id: 'cats',
  name: 'Cats',
  line: 'Each round you both play a cat. The bigger number takes both cats home, where they earn points.',
  theme: {
    '--t-ground': '#1f4b4f', '--t-ink': '#fdf3df', '--t-panel': '#fdf5e3', '--t-panel-ink': '#3a2d45', '--t-accent': '#c43f63', '--t-accent-ink': '#fff8ea',
    '--t-can': '#f0c758', '--t-aim': '#e04b72', '--t-good': '#2f9268', '--t-bad': '#c93654', '--t-radius': '14px',
    '--t-font': "'Alegreya Sans', 'Gill Sans', 'Trebuchet MS', sans-serif", '--t-display': "'Alegreya', 'Palatino Linotype', Palatino, Georgia, serif",
  },
  fonts: 'https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,700;0,800;1,700;1,800&family=Alegreya+Sans:ital,wght@0,500;0,700;0,800;1,500&display=swap',
  Board,
  dealsItself: true,
  Face,
  about: (card: CatCard, id, board) => {
    if (card.kind !== 'cat') return { text: card.says ?? card.text, flavour: card.flavor };
    return { wiki: `card-src-cards-cats-house-${slug(card.name)}`, line: `${BREEDS[card.breed]}: ${card.breed_text}`, text: card.says, now: [madeOf(id, board), wouldDo(id, board)].filter(Boolean).join(' ') || undefined, flavour: card.flavor };
  },
  signs: withSigns,
  wiki: true,
  heads: (zone, { trick }) => (zone === 'gone' ? 'Ran off' : !trick || !/^trick\.(lead|answer)$/.test(zone) ? undefined : (trick.by === 'you') === (zone === 'trick.lead') ? 'Yours' : 'Theirs'),
  terms: rules.words,
  plain: Object.keys(rules.words).filter((word) => word !== 'Next place'), // they are in most sentences: one that is held open says them, one after another. That one only Loud Kevin has, and says it at once
  calmDeck: true,
  intro: [
    { title: 'Play a cat for a place', text: 'One of you plays a cat and says for which place. The other answers with a cat. The bigger number wins, and both cats go to live at that place in the winner’s house. In the next round the other one plays first.', picture: <TrickPicture /> },
    { title: 'What each place is good for', text: `Cats on your couch make your other cats better. A cat in the sunbeam gives you ${rules.sunbeam} points, a cat at the bowl ${rules.bowl}. But the bowl feeds only ${rules.holds}: with one more, all of them are sick and cost you points.`, picture: <HousePicture /> },
  ],
  lesson,
  Picture: DoorPicture,
  paints: doorAhead,
  DeckFace: () => null, // they stand in the room itself (door/Home.tsx)
  Art: CatPicture,
  tell,
  beat: beatOf as never,
  reads: () => false, // what a cat does stands under it in signs
  endWord: (move) => move.label, // "Take nobody"
  pickWord,
  fires: ({ kind }) => PLAYS.test(kind),
  yesWord: (move, board) => (move.kind === 'choose' ? pickWord(move, board) : undefined),
  yourMove: ({ wants }) => wants ?? undefined,
  turnName: (board) => `Round ${board.turn} of ${board.rounds}`,
  banner: () => null,
  theirBanner: () => null, // a round, not a turn: who leads is rung in
  leaves: (step, before, next) => (step.kind === 'lead' ? 0.5 : next?.kind === 'lead' ? rests(step, before) : 0), // the cat that is led sits, and there is a breath, however soon they know who comes to meet it; and what a round brought is seen before the next one begins
  dies: () => false, // nobody dies here: a cat lies down somewhere else
  Story,
  Ending,
  ends: endsMs, // it is counted who has won, there is a breath, the winners jump
  cause: (_, last) => `${last.board.you.score} to ${last.board.foe.score}`,
});
