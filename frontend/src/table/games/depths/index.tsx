import { defineGame } from '../../module';
import { Painting } from '../../kit';
import { slug } from '../../kit/Inspect';
import { Board } from './Board';
import { beat, goesOn, leaves, tell } from './beats';
import { DEPTH_NAMES, canFire, isBoat, sideOf, type Card, type DepthsBoard } from './board';
import { Face } from './Face';
import { Ending } from './Ending';
import { DoorSea, Hidden, Path } from './Screens';
import { Eye, Plate, Price } from './signs';
import lesson from './lesson.json';
import TERMS from './terms.json';
import './depths.css';
import './read.css';
import './lesson.css';

/** What stands by the button that ends the turn: how many boats could still fire. */
function reminder({ you, cards }: DepthsBoard): string | null {
  const n = you.boats.filter((id) => canFire(cards[id])).length;
  return n ? `${n} ${n === 1 ? 'boat' : 'boats'} can still fire` : null;
}

const reaches = (c: Card) => (c.top === undefined || c.floor === undefined ? '' : c.top === c.floor ? `${DEPTH_NAMES[c.top]} only` : `${DEPTH_NAMES[c.top]} to ${DEPTH_NAMES[c.floor]}`);
const paid = ([t, s]: readonly [number, number]) => [t && `${t} ${t === 1 ? 'Torpedo' : 'Torpedoes'}`, s && `${s} Sonar`].filter(Boolean).join(' and ') || 'nothing';
const KINDS: Partial<Record<Card['kind'], string>> = { order: 'Order', standing: 'Standing order: it stays', mine: 'Mine', boat: 'Boat' };

/** How a boat in the water stands, in words: who sees it, and whether it can still fire. */
function stands(card: Card, id: string, board: DepthsBoard): string {
  if (!isBoat(card) || card.kind !== 'boat') return '';
  const mine = sideOf(board, id) === 'you';
  const lit = board.depths[card.depth!].lit && card.seen;
  const seen = lit ? 'In the light: both sides see it.' : mine
    ? card.seen ? 'They have found it, and see it until it dives.' : `They see only a shadow here${card.they_know_it ? ', and know which boat it is' : ''}.`
    : card.seen ? 'You have found it, and see it until it dives.' : 'It has gone dark: look at it before you fire.';
  return `${seen}${card.loaded ? '' : ` ${mine ? 'Your' : 'Their'} next turn loads its torpedo again.`}`;
}

export default defineGame<DepthsBoard>({
  id: 'depths',
  name: 'Depths',
  line: 'You cannot shoot what you cannot see.',
  theme: {
    '--t-ground': '#0b222c', '--t-ink': '#f1ead3', '--t-panel': '#e9e1ca', '--t-panel-ink': '#14242b', '--t-accent': '#a33a25', '--t-accent-ink': '#fff4dc',
    '--t-can': '#f3dc9a', '--t-aim': '#f1ead3', '--t-turn-foe': '#b8602a', '--t-good': '#2b7c6e', '--t-bad': '#a3301c', '--t-radius': '3px', '--t-card-w': '150px',
    '--t-font': "'Iowan Old Style', 'Palatino Linotype', Palatino, P052, Georgia, serif", '--t-display': "'Iowan Old Style', 'Palatino Linotype', Palatino, P052, Georgia, serif",
  },
  drifts: 'floats', // under water
  Board,
  Face,
  Ending,
  Picture: DoorSea,
  DeckFace: ({ deck }) => <Painting art={deck.art} width={320} />,
  intro: [
    { title: 'You cannot shoot what you cannot see', text: 'A boat in the dark is only a shadow. Pay Sonar to look at it, then fire. A boat that fires is seen; a boat that dives is gone again.', picture: <Hidden /> },
    { title: 'Every depth between takes one off', text: 'A torpedo hits hardest at its own depth, and a loaded boat on its way can take the blow and fire back. Sink their Flagship.', picture: <Path /> },
  ],
  lesson,
  terms: TERMS,
  wiki: true,
  signs: (text) => {
    const price = /^(?:(\d+) Torpedo(?:es)?)?(?: and )?(?:(\d+) Sonar)?$/.exec(text); // a price that stands alone; in a sentence it is words
    return text && price ? <span className="dp-wiki-price" aria-label={text}><Price of={[Number(price[1] ?? 0), Number(price[2] ?? 0)]} /></span> : text;
  },
  about: (card, id, board) => {
    if (card.kind === 'dark') return { line: `Paid for with ${paid(card.paid ?? [0, 0])}`, text: `Nobody on your side has found it. Looking costs ${card.look} Sonar.`, glance: true };
    const place = card.kind === 'boat' || card.kind === 'mine' ? reaches(card) : '';
    return { text: [card.text, stands(card, id, board)].filter(Boolean).join('\n') || undefined, announced: card.text || null, line: [KINDS[card.kind], place].filter(Boolean).join(', '), terms: card.keys, wiki: `card-src-cards-depths-fleets-cards-${slug(card.name)}` };
  },
  emptyDeck: 'With no card left to draw nothing happens: you play on with what you have.',
  beat: (raw, board, step) => beat(raw, board, step),
  reads: (step) => step.board.cards[step.source!]?.kind !== 'dark', // a shape in the dark is not held up, so nobody waits for it
  goesOn,
  leaves,
  tell,
  turnName: (board) => `Round ${board.round}`,
  modeName: (move) => (
    <span className="dp-way">
      <Eye shut={!!move.modes[0]} />
      {move.modes[0] ? 'Stay dark' : 'Be seen'}
      {!!move.modes[0] && <Plate is="sonar">{Number(/(\d+) Sonar/.exec(move.label)?.[1] ?? 1)}</Plate>}
    </span>
  ),
  endWord: (move) => (move.kind === 'let' ? 'Brace' : 'End turn'),
  pickWord: (move) => ({ guard: 'Guard', look: 'Look' }[move.kind] ?? move.label), // the button is round, and what is meant is ringed
  banner: (board) => (board.shot ? null : 'Your turn'),
  yourMove: (board) => (board.active === 'you' ? 'Your turn' : 'They fire'),
  reminder,
});
