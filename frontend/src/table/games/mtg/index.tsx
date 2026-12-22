import { defineGame } from '../../module';
import type { BoardProps } from '../../module';
import { MagicFace, MagicTable, magic, type MagicBoard } from '../../magic';
import { Cord } from './Cord';
import './cord.css';
import './plain.css';

const Table = (props: BoardProps<MagicBoard>) => <><MagicTable {...props} /><Cord /></>;

export default defineGame<MagicBoard>({
  ...magic,
  id: 'mtg',
  name: 'Magic',
  line: 'Twenty life each, and eight decks that have won tournaments.',
  theme: {
    '--t-ground': '#d9cfbd', '--t-ink': '#1d2126', '--t-panel': '#fffdf6', '--t-panel-ink': '#1d2126', '--t-accent': '#23405f', '--t-accent-ink': '#fff',
    '--t-good': '#0f7f47', '--t-bad': '#b3202f', '--t-can': '#1c9c63', '--t-aim': '#d0273a',
  },
  Board: Table,
  Face: MagicFace,
  intro: [
    { title: 'You see the whole fight first', text: 'Drag your creatures to the middle to attack, and before theirs to block. Who falls and what gets through stands there before you agree.', picture: null },
    { title: 'Your lands pay by themselves', text: 'Lay one land a turn, and drag a card out of your hand to cast it. At 0 life you have lost.', picture: null },
  ],
});
