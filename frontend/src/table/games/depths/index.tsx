import { defineGame } from '../../module';
import { Painting } from '../../kit';
import { slug } from '../../kit/Inspect';
import { toReader } from '../../kit/sides';
import { Board } from './Board';
import { beat, goesOn, leaves, tell } from './beats';
import { DEPTH_NAMES, canFire, isBoat, sideOf, type Card, type DepthsBoard } from './board-state';
import { Face } from './Face';
import { Ending } from './Ending';
import { Story } from './Story';
import { DoorSea, Hidden, Path } from './Screens';
import { Eye, Plate, Price, withSigns } from './signs';
import lesson from './lesson.json';
import type { Lesson } from '../../lesson-steps';
import { Telegraph } from './Telegraph';
import TERMS from './terms.json';
import WORDS from './words.json';
import './depths.css';
import './door.css';
import './read.css';
import './lesson.css';

const reaches = (c: Card) => (c.top === undefined || c.floor === undefined ? '' : c.top === c.floor ? `${DEPTH_NAMES[c.top]} only` : `${DEPTH_NAMES[c.top]} to ${DEPTH_NAMES[c.floor]}`);
const depthName = (depth: number) => `${depth === 0 ? 'the ' : ''}${DEPTH_NAMES[depth]}`;
const paid = ([t, s]: readonly [number, number]) => [t && `${t} ${t === 1 ? 'Torpedo' : 'Torpedoes'}`, s && `${s} Sonar`].filter(Boolean).join(' and ') || 'nothing';
const KINDS: Partial<Record<Card['kind'], string>> = { order: 'Order', standing: 'Standing order: it stays', mine: 'Mine', boat: 'Boat' };

/** What its numbers are, which stand on it as signs: in the water, or what it costs and would be. */
function counts(card: Card, board?: DepthsBoard): string {
  const { power, hull, left = hull, price } = card, boat = card.kind === 'boat';
  const has = [boat && `Power ${power}`, typeof hull === 'number' && `${boat ? 'hull' : 'Hull'} ${left === hull ? hull : `${left} of ${hull}`}`].filter(Boolean).join(', ');
  const room = board && /\bDrones?\b/.test(card.text ?? '') && price ? board.room - board.you.boats.filter((id) => board.cards[id]?.depth === 0).length : 9; // two Drones were lost without a word as their carrier took the last place (F8, 2026-12-29)
  return [room < 4 && `Room at the Surface for ${room} more.`, price && `Costs ${paid(price)}.`, (boat || card.kind === 'mine') && `${has}.`].filter(Boolean).join(' ');
}

/** How a boat in the water stands, in words: who sees it, and whether it can fire. Not that it was "found": one that came to light by firing or
 * guarding was not, and a Diesel Whisper, which draws when it is found, said both (2026-12-27). */
function stands(card: Card, id: string, board: DepthsBoard): string {
  if (card.at !== undefined && board.depths[card.at].flare) return 'A Star Shell lights this depth now: what lies there is seen all the same.'; // (Q9, 2026-12-29)
  if (!isBoat(card) || card.kind !== 'boat') return '';
  const mine = sideOf(board, id) === 'you';
  const lit = board.depths[card.depth!].lit && card.seen;
  const seen = lit ? (board.depths[card.depth!].flare ? 'A Star Shell lights this depth: both sides see it.' : 'In the light: both sides see it.') : mine
    ? card.seen ? 'They see it until it dives.' : `They see only a shadow here${card.they_know_it ? ', and know which boat it is' : ''}.`
    : card.seen ? 'You see it until it dives.' : 'You know which boat this is, and it lies in the dark: look at it before you fire.'; // seen before, or told by what only that boat does (Q6, 2026-12-29)
  const hurt = typeof card.hull === 'number' && typeof card.left === 'number' && card.left < card.hull ? `Hull ${card.left} of ${card.hull}.` : ''; // the numbers stand on her; how much there was does not
  const fires = !card.loaded ? `${card.keys?.includes('Aircraft') ? 'It has no torpedo.' : 'It has no torpedo, so it cannot step in for another boat.'} ${mine ? 'Your' : 'Their'} next turn loads one.` : card.waits ? (mine ? '' : 'Launched this turn: it can fire from their next turn on.')
    : canFire(card) ? '' : mine && board.active === 'you' && !board.shot ? 'It is loaded, and sees nobody it can hit.' : '';
  const ways = [card.depth! > (card.top ?? 0) && 'up', card.depth! < (card.floor ?? 4) && 'down'].filter(Boolean); // a ship of the Surface goes nowhere (Y5, 2026-12-29)
  const goes = mine && board.active === 'you' && !board.shot && !card.fresh ? (card.moved ? 'It has changed its depth this turn.' : ways.length ? `It can go ${ways.join(' or ')} one depth this turn.` : '') : ''; // how often, nothing said (F2, 2026-12-29)
  return [hurt, seen, fires, goes].filter(Boolean).join(' '); // of one of mine that was launched this turn the frame says why it does nothing
}

export default defineGame<DepthsBoard>({
  id: 'depths',
  name: 'Depths',
  line: 'Sink their Flagship. You can only shoot at a boat you have found, and shooting shows them yours.',
  theme: {
    '--t-ground': '#0b222c', '--t-ink': '#f1ead3', '--t-panel': '#e9e1ca', '--t-panel-ink': '#14242b', '--t-accent': '#a33a25', '--t-accent-ink': '#fff4dc',
    '--t-can': '#f3dc9a', '--t-aim': '#f1ead3', '--t-turn-foe': '#b8602a', '--t-good': '#2b7c6e', '--t-bad': '#a3301c', '--t-radius': '3px', '--t-card-w': '150px',
    '--t-font': "'Iowan Old Style', 'Palatino Linotype', Palatino, P052, Georgia, serif", '--t-display': "'Iowan Old Style', 'Palatino Linotype', Palatino, P052, Georgia, serif",
  },
  drifts: 'floats', // under water
  Board,
  Face,
  Ending,
  Story,
  TurnSign: Telegraph,
  Picture: DoorSea,
  DeckFace: ({ deck }) => <Painting art={deck.art} width={320} />,
  intro: [
    { title: 'Find a boat before you fire at it', text: 'Their boats are shadows until you pay Sonar to look at one. Then you can fire at it. When a boat of yours fires, they can see it too, until it dives.', picture: <Hidden /> },
    { title: 'Sink their Flagship', text: 'A torpedo does 1 damage less for each depth between your boat and its target. A loaded boat of theirs that lies on the way can take the hit instead, and fire back.', picture: <Path /> },
  ],
  lesson: lesson as Lesson, // a step of it ends with their turn: who does it is only a word to the file
  terms: { ...TERMS, ...WORDS },
  spoken: { ...TERMS, ...WORDS, Aircraft: 'A boat that flies: a Drone or a bomber. It cannot guard.' }, // "Aircraft: Cannot guard." under Jammer Boat, which speaks of them, was read as said of her (X7, 2026-12-28)
  plain: Object.keys(WORDS).filter((word) => word !== 'Guard'), // they are in most sentences: one that is held open says them, one after another. What guarding is, nobody could tell from the board (2026-12-27)
  wiki: true,
  signs: (text) => {
    const price = /^(?:(\d+) Torpedo(?:es)?)?(?: and )?(?:(\d+) Sonar)?$/.exec(text); // a price that stands alone; in a sentence it is words
    return text && price ? <span className="dp-wiki-price" aria-label={text}><Price of={[Number(price[1] ?? 0), Number(price[2] ?? 0)]} /></span> : withSigns(text);
  },
  about: (card, id, board) => { // of theirs what it does and what it costs to find it: with every word explained it was five paragraphs over the table (2026-12-29)
    if (card.kind === 'dark') return { line: `Paid for with ${paid(card.paid ?? [0, 0])}`, text: 'Nobody on your side has found it.', glance: true };
    const place = card.kind === 'boat' || card.kind === 'mine' ? reaches(card) : '';
    return { text: [toReader(card), isBoat(card) && card.kind === 'boat' ? '' : counts(card, board), stands(card, id, board)].filter(Boolean).join('\n') || undefined, announced: toReader(card) || null, line: [KINDS[card.kind], place].filter(Boolean).join(', '), terms: sideOf(board, id) === 'foe' ? [...(card.keys ?? [])] : [...(/\bfound\b/.test(card.text ?? '') ? ['Find'] : []), ...(card.keys ?? []), ...(card.keys?.some((key) => /\bguard/i.test((TERMS as Record<string, string>)[key] ?? '')) ? ['Guard'] : [])], wiki: `card-src-cards-depths-fleets-cards-${slug(card.name)}` };
  },
  elsewhere: (spots, board) => { // a Light Carrier let go in the middle of the sea went back into the hand without a word (2026-12-29)
    const [move] = [...spots.values()].flat(), card = move?.kind === 'launch' && move.source ? board.cards[move.source] : undefined;
    if (!card || card.top === undefined || card.floor === undefined) return null;
    return `${card.name} ${card.top === card.floor ? `lies only at ${depthName(card.top)}` : `can lie from ${depthName(card.top)} to ${DEPTH_NAMES[card.floor]}`}`;
  },
  cause: ({ cause, won }, _, page) => (won === null || page.watch ? cause : cause.replace(/^The(?= Flagship)/, won ? 'Their' : 'Your')), // it read the same for won and lost (2026-12-29)
  emptyDeck: 'With no card left to draw nothing happens: you play on with what you have.',
  beat: (raw, board, step) => beat(raw, board, step),
  reads: (step) => step.board.cards[step.source!]?.kind !== 'dark', // a shape in the dark is not held up, so nobody waits for it
  goesOn,
  leaves,
  tell,
  turnName: (board) => `Round ${board.round}`,
  atOnce: (move) => move.kind === 'fire' && move.modes.length > 0, // "Stay dark" and "Be seen" are the question already: the touch that says which fires (critic-13c, 2026-12-24)
  modeName: (move) => (
    <span className="dp-way">
      <Eye shut={!!move.modes[0]} />
      {move.modes[0] ? 'Stay dark' : 'Be seen'}
      {!!move.modes[0] && <Plate is="sonar">{Number(/(\d+) Sonar/.exec(move.label)?.[1] ?? 1)}</Plate>}
    </span>
  ),
  endWord: (move) => (move.kind === 'let' ? 'Let it hit' : 'End turn'),
  pickWord: (move) => ({ guard: 'Guard', look: 'Look' }[move.kind] ?? move.label), // the button is round, and what is meant is ringed
  sole: (move) => move.kind === 'launch', // with one boat there to be found, a Sea Scout finds that one (critic-14e, 2026-12-24)
  wants: (id, { cards }) => (cards[id]?.kind === 'boat' ? 'Find which?' : 'Hit which?'), // a Sea Scout; an order that takes one of mine, and then one of theirs
  banner: (board) => (board.shot ? null : 'Your turn'),
  yourMove: (board) => (board.active === 'you' ? 'Your turn' : 'They fire'),
});
