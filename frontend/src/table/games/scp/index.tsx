import { defineGame } from '../../module';
import { Table } from './Board';
import { Face } from './Face';
import { BreakScreen, DeckPicture, DoorPicture, HouseScreen } from './Screens';
import { TERMS, aboutCard, beat, cause, tell } from './words';
import { known, type Scp } from './types';
import './scp.css';

export default defineGame<Scp>({
  id: 'scp',
  name: 'SCP',
  line: 'Guard the impossible, or steal it.',
  theme: {
    '--t-ground': '#d9d5c8', '--t-ink': '#35342f', '--t-ink-2': '#6b685d', '--t-panel': '#f6f2e6', '--t-panel-ink': '#2b2a25', '--t-line': '#b9b4a3',
    '--t-accent': '#2f6d63', '--t-accent-ink': '#f6f2e6', '--t-can': '#f0d64a', '--t-aim': '#f0d64a', '--t-good': '#2f6d63', '--t-bad': '#c2183a', '--t-radius': '5px',
    '--t-display': "'Adventor', 'ITC Avant Garde Gothic', 'Century Gothic', Futura, sans-serif", '--t-font': "'Lato', 'Avenir Next', 'Helvetica Neue', Arial, sans-serif",
  },
  Board: Table,
  Face,
  Picture: DoorPicture,
  DeckFace: DeckPicture,
  terms: TERMS,
  about: (card) => (known(card) ? aboutCard(card) : { text: undefined }),
  intro: [
    { title: 'What is behind the curtain?', text: 'The guards hide monsters in the cells, and lies. The thieves break in and open them. A lie burns the cards in their hand.', picture: <HouseScreen /> },
    { title: 'One door at a time', text: 'The guards pay to close a door. The thieves pay to break it, or turn back.', picture: <BreakScreen /> },
  ],
  tell,
  beat,
  cause,
  turnName: (board) => `Round ${board.turn} of ${board.last_turn}`,
  banner: () => 'Your turn',
  endMove: (moves) => moves.find((m) => m.kind === 'end_turn'),
  emptyDeck: 'When a deck is empty, its thrown-away cards are shuffled into a new one.',
  dies: (from, to) => /cells|office|table/.test(from) && (to === null || /graveyard/.test(to)),
});
