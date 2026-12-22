import { defineGame } from '../../module';
import { slug } from '../../kit/Inspect';
import { magic, type MagicBoard } from '../../magic';
import { Table } from './Board';
import { Face } from './Face';
import { Door, FightScene, LandScene } from './Scenes';
import './cord.css';
import './tapestry.css';

export default defineGame<MagicBoard>({
  ...magic,
  id: 'mtg',
  name: 'Magic',
  wiki: true,
  line: 'Twenty life each, and eight decks that have won tournaments.',
  emptyDeck: 'Whoever has to draw from an empty library loses.',
  theme: {
    '--t-ground': '#33243d', '--t-ink': '#f3e8cc', '--t-ink-2': '#cdbfa8', '--t-panel': '#f3e8cc', '--t-panel-ink': '#21172a', '--t-line': '#6b5670', '--t-accent': '#dcb25c', '--t-accent-ink': '#21172a',
    '--t-good': '#2c6b3f', '--t-bad': '#b0232f', '--t-can': '#ffdf8d', '--t-aim': '#e8655f', '--t-display': "Grenze, Palatino, serif",
  },
  // The attackers stand on their banners: the button need not count them.
  endWord: (move, board) => (move.kind === 'attack' && move.attackers.length ? 'Attack' : magic.endWord!(move, board)),
  about: (card, id, board) => ({ ...magic.about!(card, id, board), wiki: card.token ? undefined : `card-src-cards-${slug(card.name)}` }),
  Board: Table,
  Face,
  Picture: Door,
  intro: [
    { title: 'Your lands are your mana', text: 'Lay one a turn. A blossom closes when it pays for a card, and opens again on your next turn. Paying goes by itself.', picture: <LandScene /> },
    { title: 'You see the fight before you agree to it', text: 'Drag your creatures to the middle to attack, or onto an attacker to block. What comes unwoven will die. Each of you has 20 life.', picture: <FightScene /> },
  ],
});
