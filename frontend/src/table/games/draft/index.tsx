import { defineGame } from '../../module';
import { MagicFace, MagicTable, magic, type MagicBoard } from '../../magic';
import { DoorTop, Picture } from './door';
import { intro } from './intro';
import './draft.css';

export default defineGame<MagicBoard>({
  ...magic,
  id: 'draft',
  name: 'Draft',
  line: 'Open packs with three others, build a deck out of what you took, and play them all.',
  fonts: 'https://fonts.googleapis.com/css2?family=Alegreya:wght@700;800;900&family=Alegreya+Sans:wght@500;700;800;900&display=swap',
  theme: {
    '--t-ground': '#d9cfbd', '--t-ink': '#1d2126', '--t-panel': '#fffdf6', '--t-panel-ink': '#1d2126', '--t-accent': '#23405f', '--t-accent-ink': '#fff',
    '--t-good': '#0f7f47', '--t-bad': '#b3202f', '--t-can': '#1c9c63', '--t-aim': '#d0273a',
    '--t-font': "'Alegreya Sans', 'Gill Sans', Candara, sans-serif", '--t-display': "'Alegreya', Georgia, serif",
  },
  Board: MagicTable,
  Face: MagicFace,
  Picture,
  DoorTop,
  wiki: true,
  intro,
});
