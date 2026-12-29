import { useMaybePlay } from '../../here';
import { defineGame, type FaceProps } from '../../module';
import { Table } from './Board';
import { LOOT } from './House';
import { Ending } from './Ending';
import { hangFore } from './fore';
import { Back, Face } from './Face';
import { DeckPicture, DoorPicture, paintsFront } from './Front';
import { BreakScreen, HouseScreen } from './Screens';
import { Story } from './Story';
import { TurnSign } from './Turn';
import { Curtained } from './Suspects';
import { beat, goesOn, lands, leaves } from './sent-ways';
import { TERMS, aboutCard, cause, headOf, tell } from './words';
import { Uses, usesOf } from './Uses';
import { withSigns } from './manual';
import { elsewhere, leads, moves } from './leads';
import { placeName, placeNumber, type Card, type Scp } from './types';
import lesson from './lesson.json';
import './scp.css';
import './door.css';
import './read.css';
import './lesson.css';

if (typeof window !== 'undefined' && /^\/play\//.test(window.location.pathname) && performance.now() < 8000) hangFore(); // it is this page that was opened, and not one that was turned to

const Credit = () => (
  <>
    The world is that of the <a href="https://scp-wiki.wikidot.com" target="_blank" rel="noreferrer">SCP Wiki</a> and its many authors, under{' '}
    <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. What this game makes of it is shared under the same licence.
  </>
);

/** A back of which nobody says whose it is: the frame turns it over to what is held up, which is theirs, or deals it to you. */
function Turned({ size }: Pick<FaceProps<Card>, 'size'>) {
  const board = useMaybePlay()?.board as Scp | undefined;
  return <Back side={board?.[size === 'large' ? 'foe' : 'you'].side} />;
}

export default defineGame<Scp>({
  id: 'scp',
  name: 'SCP: Subvert',
  line: 'The guards hide monsters and traps in their cells, and score by locking the monsters up. The thieves break in to steal them.',
  credit: <Credit />,
  wiki: true,
  heads: headOf,
  theme: {
    '--t-ground': '#d9d5c8', '--t-ink': '#35342f', '--t-ink-2': '#6b685d', '--t-panel': '#f6f2e6', '--t-panel-ink': '#2b2a25', '--t-line': '#b9b4a3',
    '--t-accent': '#2f6d63', '--t-accent-ink': '#f6f2e6', '--t-can': '#f0d64a', '--t-aim': '#f0d64a', '--t-good': '#2f6d63', '--t-bad': '#c2183a', '--t-radius': '5px',
    '--t-display': "'Adventor', 'ITC Avant Garde Gothic', 'Century Gothic', Futura, sans-serif", '--t-font': "'Lato', 'Avenir Next', 'Helvetica Neue', Arial, sans-serif",
  },
  drifts: 'floats', // it has come up out of the water
  Board: Table,
  Face: (p) => (p.size === 'large' && p.card?.hidden && p.card.laid ? <Curtained id={p.id} /> : p.card ? <Face {...p} /> : <Turned size={p.size} />),
  Story,
  TurnSign,
  Ending,
  Picture: DoorPicture,
  paints: paintsFront,
  DeckFace: DeckPicture,
  tellsPointed: true,
  terms: TERMS,
  says: (_card, where) => (where === 'hand' ? ['name'] : []),
  plain: ['heat', 'lie', 'burn', 'burns', 'laid', 'locked up', 'lock it up', 'closed', 'wrecked', 'office'], // what the two pages are about, and what the house shows
  about: aboutCard,
  signs: withSigns,
  uses: (card) => usesOf(card).length > 0 && <Uses of={card} />,
  calmDeck: true,
  leads,
  moves,
  elsewhere,
  firstAtOnce: true, // the cell that The Night-Shift Archivist trades in was only framed by a finger, and nobody was told that he then wants a card of the hand (2026-12-29)
  showsFirst: true, // with one cell left to choose a card was gone at the first tap on it, and with two it waited for "Play" (2026-12-29)
  atOnce: (move, _board, touch) => !touch && /^(heat|lock)$/.test(move.kind), // more than twenty times a match: the +1 or the lock has stood there since the mouse came, and Undo takes it back
  intro: [
    { title: 'What is behind the curtain?', text: 'The guards lay cards behind the curtains of their cells. Some are monsters, which the thieves want to steal. The others are lies: a thief who opens one loses cards from the hand.', picture: <HouseScreen /> },
    { title: 'Lock it up, or steal it', text: 'The guards put heat on a monster until they can lock it up. The thieves break in before that. At each door the guards may pay to close it, and the thieves pay to break it or turn back.', picture: <BreakScreen /> },
  ],
  lesson,
  tell,
  beat,
  lands,
  goesOn,
  leaves,
  cause,
  ends: () => 1900, // until the crew is off with the box, or every ladder is shut and the water has closed over them (`data-won`, `Fallen`)
  turnName: (board) => `Round ${board.turn} of ${board.last_turn}`,
  yourMove: (board) => (board.run && board.active === 'foe' ? `They break into ${placeName(placeNumber(board.run.place)).replace(/^The /, 'the ').toLowerCase()}` : board.drops ? `Throw away ${board.drops}` : undefined), // "Your turn" stood there in the middle of theirs (2026-12-29)
  banner: (board) => (board.run || board.active === 'foe' ? null : 'Your turn'), // in the corridor the door asks, and the words lay over what stands in it (2026-12-24)
  pickWord: (m) => ({ drop: 'Throw away', lock: 'Lock it up', lay: 'Lay it there', door: 'Set the door', heat: 'Heat it', play: 'Play it' }[m.kind] ?? m.label), // what and where stands lit on the board: with both names it was three lines, edge to edge (2026-12-29)
  gathers: { kind: 'drop', word: (n, most) => (n < most ? `${n} of ${most}` : `Throw away ${n}`), most: ({ you }) => you.hand_size - you.hand_limit }, // the sign says 2, and the second let go of the first (2026-12-27)
  endMove: (moves) => moves.find((m) => m.kind === 'end_turn') ?? (moves.some((m) => m.placement !== null) ? undefined : moves.find((m) => m.kind === 'pick' && !m.targets.length)), // "Take nothing more"
  modeName: (m, board) => { // the last card left to take is a card too, not a line of words; and so is a monster fetched back into a cell, beside the order laid there as a lie
    const id = m.kind === 'pick' || (m.kind === 'play' && m.placement !== null) ? m.targets[0] : undefined;
    if (id && board.cards[id]) return <span data-look={id}><Face id={id} card={board.cards[id]} size="hand" /></span>;
    return m.kind === 'lay' ? <span className="scp-as-lie" data-look={m.source!}><Back side="guards" /><b>A lie</b></span> : undefined;
  },
  outOf: (id, _step, before) => (before.you.won.includes(id) || before.foe.won.includes(id) ? LOOT : null), // a stolen monster that is fetched back
  saysGone: (step, name) => step.beats.some((b) => { // "is lost" and "Gone:" stood under one another (2026-12-29)
    const { what, card } = b as { what?: string; card?: string };
    return (what === 'lost' || what === 'wreck') && step.board.cards[card ?? '']?.name === name;
  }),
  heavy: (card) => (card?.kind === 'door' ? Math.min(1, 0.45 + (card.strength ?? 0) / 14) : card?.kind === 'crew' ? 0.45 : 0.2), // iron, somebody in the water, a card
  emptyDeck: 'When a deck is empty, its thrown-away cards are shuffled into a new one.',
  dies: (from, to, card) => /cells|office|table/.test(from) && (to === null ? !card.hidden : /graveyard/.test(to)), // a hidden one that is nowhere was turned over, or went back to their hand
});
