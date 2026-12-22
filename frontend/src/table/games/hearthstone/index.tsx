import type { Step } from '../../types';
import { defineGame } from '../../module';
import { Table } from './Board';
import { Face } from './Face';
import { BurnScreen, FightScreen, DeckWindow, DoorWindow } from './Screens';
import type { Hearthstone } from './types';
import './hearthstone.css';

const TERMS = {
  Hearth: 'The cards you burned. It holds nine, and gives 1 mana a turn for each, and 1 for its own fire.',
  Stone: 'A card in the hearth: 1 mana a turn. With each turn there it costs 1 less, if you take it back.',
  Burn: 'Put a card of your hand into your hearth, once a turn.',
  Ember: 'Happens when you burn the card.',
  Glow: 'Works while the card lies in your hearth.',
  Trap: 'Is burned face down, and springs once, on the enemy’s turn.',
  Melt: 'The stone is gone, and its mana with it.',
  Dim: 'That many of your stones give no mana next turn.',
  Taunt: 'Enemies must attack this first.',
  Rush: 'Can attack minions the turn it comes.',
  Charge: 'Can attack the turn it comes.',
  Shield: 'The first damage it takes does nothing.',
  Lifesteal: 'Its damage heals your hero as much.',
  Poison: 'Destroys any minion it hurts.',
  Stealth: 'Cannot be attacked or chosen until it attacks.',
  Windfury: 'Can attack twice each turn.',
  Freeze: 'It misses its next attack.',
  Armor: 'Is lost before life.',
};

function tell(step: Step<Hearthstone>, before: Hearthstone) {
  const card = (id: string | null | undefined) => (id ? step.board.cards[id] ?? before.cards[id] : undefined)?.name ?? 'a card';
  const at = step.targets.length ? card(step.targets[0]) : null;
  const on = at ? ` on ${at}` : '';
  switch (step.kind) {
    case 'play': return step.source && [...before.you.hearth, ...before.foe.hearth].includes(step.source) ? `takes ${card(step.source)} back and plays it${on}` : `plays ${card(step.source)}${on}`;
    case 'burn': return `burns ${card(step.source)}${on}`;
    case 'take': return `takes ${card(step.source)} back`;
    case 'attack': return `attacks ${at} with ${card(step.source)}`;
    case 'power': return `uses ${card(step.source)}${on}`;
    case 'pick': return `chooses ${at ?? 'no more'}`;
    case 'toss': return at === 'a card' || !at ? 'looks through the hand' : step.board.put_back.includes(step.targets[0]) ? `puts ${at} aside` : `keeps ${at}`;
    case 'done': return `${step.label.charAt(0).toLowerCase()}${step.label.slice(1)}`.replace(/^keep/, 'keeps').replace(/^put/, 'puts');
    case 'end': return 'ends the turn';
    default: return step.label;
  }
}

export default defineGame<Hearthstone>({
  id: 'hearthstone',
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  name: 'Nine Fires',
  grewFrom: 'Hearthstone',
  line: 'Burn your cards to pay for the others.',
  theme: {
    '--t-ground': '#453d3a', '--t-ink': '#f6ecd9', '--t-panel': '#f1e8d6', '--t-panel-ink': '#2b2224', '--t-accent': '#8e1527',
    '--t-accent-ink': '#fff6e2', '--t-can': '#ffd873', '--t-aim': '#d1142f', '--t-good': '#1d7f4c', '--t-bad': '#b51028', '--t-radius': '7px',
    '--t-display': "'Iowan Old Style', 'Palatino Linotype', Palatino, P052, 'URW Palladio L', Georgia, serif",
    '--t-font': "'Iowan Old Style', 'Palatino Linotype', Palatino, P052, 'URW Palladio L', Georgia, serif",
  },
  Board: Table,
  Face,
  Picture: DoorWindow,
  DeckFace: DeckWindow,
  terms: TERMS,
  about: (card) => ({
    text: card.text,
    line: [card.class, card.tribe || card.kind.charAt(0).toUpperCase() + card.kind.slice(1)].join(' · '),
    terms: card.keywords ?? [],
  }),
  intro: [
    { title: 'Burn a card for mana', text: 'Once a turn, drag a card into the fire. It becomes a stone that gives 1 mana every turn, and you can take the card back later, for less.', picture: <BurnScreen /> },
    { title: 'Bring the hero to 0', text: 'Drag a minion onto what it should attack: light shines through every one that can. Cards go fast. Once your deck is empty, every draw hurts your hero.', picture: <FightScreen /> },
  ],
  tell,
  banner: (board) => (board.phase === 'mulligan' ? null : 'Your turn'),
  endWord: (move) => (move.kind === 'done' ? move.label : 'End turn'),
  cause: (over, _last, _page, whose) => (over.won === null ? over.cause : over.cause.replace(/^the /, `${whose(over.won ? 'foe' : 'you')} `)),
  emptyDeck: 'Every draw from an empty deck hurts your hero: 1, then 2, then 3.',
  dies: (from, to) => /minions|weapon/.test(from) && (to === null || /graveyard/.test(to)),
});
