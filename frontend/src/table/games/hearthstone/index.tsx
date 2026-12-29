import type { Beat, Step } from '../../types';
import { PACES, readPace } from '../../memory';
import { defineGame } from '../../module';
import { slug } from '../../kit/Inspect';
import { Table } from './Board';
import { DeckWindow, DoorWindow, doorAhead } from './Burning';
import { beatOf, comesFor, fallsFor, staysFor } from './doing';
import { cutAhead, Ending } from './Ending';
import { emberOf, Face, signsOf, wordsOf } from './Face';
import { ends } from './Fall';
import { withSigns } from './manual';
import { BurnScreen, FightScreen } from './Screens';
import TERMS from './terms.json';
import { TurnPane } from './TurnPane';
import { WayPane } from './Way';
import { effects } from './signs';
import { known, type Hearthstone } from './types';
import lesson from './lesson.json';
import './hearthstone.css';
import './read.css';
import './lesson.css';

function tell(step: Step<Hearthstone>, before: Hearthstone) {
  // A hero is told of as the strip names him: "attacks Warrior", and nobody asks who Tetsu the Smith is.
  // And everything as what it was: Mirror Maiden is a copy by the end of the move that played her, and whom Frog Song is sung to is a Frog.
  const came = (id: string) => step.beats.map((b) => b.set?.[`cards.${id}`] as Hearthstone['cards'][string] | undefined).find((c) => c?.name);
  const card = (id: string | null | undefined) => { const c = id ? before.cards[id] ?? came(id) ?? step.board.cards[id] : undefined; return (c?.kind === 'hero' ? c.class : c?.name) ?? 'a card'; };
  const at = step.targets.length ? card(step.targets[0]) : null;
  const on = at ? ` on ${at}` : '';
  switch (step.kind) {
    case 'play': return step.source && [...before.you.hearth, ...before.foe.hearth].includes(step.source) ? `plays ${card(step.source)} from the hearth${on}` : `plays ${card(step.source)}${on}`;
    case 'burn': return `burns ${card(step.source)}${on}`;
    case 'take': return `takes ${card(step.source)} back`;
    case 'attack': return `attacks ${at} with ${card(step.source)}`;
    case 'power': return `uses ${card(step.source)}${on}`;
    case 'pick': return step.placement === 'hearth' ? `burns ${card(step.source)}` : step.placement === 'hand' ? `takes ${card(step.source)} back`
      : step.placement === 'table' ? `brings ${card(step.source)} out of the fire` : step.label.startsWith('Melt ') ? `melts ${at}` : `chooses ${at ?? 'no more'}`;
    case 'toss': return at === 'a card' || !at ? 'looks at a card' : step.board.put_back.includes(step.targets[0]) ? `puts ${at} aside` : `keeps ${at}`;
    case 'done': return `${step.label.charAt(0).toLowerCase()}${step.label.slice(1)}`.replace(/^keep/, 'keeps').replace(/^swap/, 'swaps');
    case 'end': return 'ends the turn';
    default: return step.label;
  }
}

/** What the big button does to the one that is pointed out while a card asks for a target: "Deal 2". The target's name stood there, on three lines, and one of the same name lay in the hand (2026-12-29). */
function aimWord({ ask, cards }: Hearthstone): string {
  const from = Object.values(cards).find((c) => known(c) && c.name === ask?.from), of = from && effects(from.ember ?? from.in_play, 1)[0];
  return of?.sign === 'spark' && of.n ? `Deal ${of.n}` : 'Choose it';
}

export default defineGame<Hearthstone>({
  id: 'hearthstone',
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  name: 'Nine Fires',
  grewFrom: 'Hearthstone',
  line: 'Burn one of your cards each turn: the burned ones pay for those you play. Bring their hero to 0 Health.',
  theme: {
    '--t-ground': '#453d3a', '--t-ink': '#f6ecd9', '--t-panel': '#f1e8d6', '--t-panel-ink': '#2b2224', '--t-accent': '#8e1527',
    '--t-accent-ink': '#fff6e2', '--t-turn-foe': '#9cc4ff', '--t-can': '#ffd873', '--t-aim': '#d1142f', '--t-good': '#1d7f4c', '--t-bad': '#b51028', '--t-radius': '7px',
    '--t-display': "'Nine Fires', 'Iowan Old Style', 'Palatino Linotype', Palatino, P052, 'URW Palladio L', Georgia, serif",
    '--t-font': "'Nine Fires Text', 'Iowan Old Style', 'Palatino Linotype', Palatino, P052, 'URW Palladio L', Georgia, serif",
  },
  drifts: 'floats', // a pane held to the light turns in it; in step with the fire (Face.tsx)
  Board: Table,
  dealsItself: true,
  Face,
  Picture: DoorWindow,
  paints: doorAhead,
  rehearses: true,
  DeckFace: DeckWindow,
  terms: TERMS,
  spoken: { ...TERMS, dimmed: 'Such a stone gives no mana in its next turn.' },
  signs: withSigns,
  wiki: true,
  about: (card, id, board) => ({
    text: wordsOf(card, !!board && [...board.you.hearth, ...board.foe.hearth].includes(id)),
    now: signsOf(card, id, board),
    announced: board?.foe?.hearth.includes(id) ? emberOf(card) || card.name : undefined, // what burns is not answered: only what its fire does is told, and one never seen before stays up long enough to be known by its name
    line: [card.class, card.tribe || card.kind.charAt(0).toUpperCase() + card.kind.slice(1)].join(' · '),
    terms: card.armor ? ['Armor'] : card.keywords ?? [],
    wiki: card.kind === 'hero' ? `deck-${slug(card.class)}` : `card-src-cards-hearth-${slug(card.class)}-${slug(card.name)}`,
  }),
  intro: [
    { title: 'Burn a card for mana', text: 'Once a turn, drag a card from your hand into the fire. It becomes a stone, and every stone gives you 1 mana each turn. You pay for your other cards with that mana.', picture: <BurnScreen /> },
    { title: 'Bring their hero to 0 Health', text: 'Drag a minion onto their hero to attack, or onto one of their minions. A minion that can attack has fire around it. One you have just played must wait a turn.', picture: <FightScreen /> },
  ],
  lesson,
  tell,
  beat: (raw) => beatOf(raw as unknown as Beat),
  // What their turn ends with is a kill of yours: your cards are drawn once its glass is down, for it falls over just the place where they come.
  // And whoever steps out of the fire stands before anything else begins, and a great blow has been seen.
  leaves: (step, before, next) => Math.max(comesFor(before, step, next), staysFor(before, step), next?.by === 'foe' && next.kind === 'end' ? fallsFor(before, step) : 0) / PACES[readPace()],
  ends: (steps) => { cutAhead(steps); return ends(steps); }, // the words are cut while he falls
  Ending,
  TurnSign: TurnPane,
  turnName: (board) => (board.phase === 'mulligan' ? 'Opening hand' : `Turn ${board.turn}`),
  banner: (board) => (board.phase === 'mulligan' ? null : 'Your turn'),
  endWord: (move) => (move.kind === 'done' ? move.label : 'End turn'),
  pickWord: (move, board) => ({ hearth: 'Burn it', hand: 'Take it back', table: 'Bring it out' }[move.source === null ? '' : move.placement ?? ''] ?? (move.targets.length ? aimWord(board) : move.label)),
  // Each way of a card is held up as it will stand there: nothing is left to look at first. And whatever answers a question, a mouse has seen what it does while it pointed at it:
  // Molten Steel's stone took two presses, and Anvil Brute's, pointed at with the card still held, one (2026-12-28).
  // A way that draws cannot be taken back, so a finger points it out before it takes it.
  // And a power that asks for nothing: the mouse has seen what it does before it presses (`useForeseen` in Power.tsx).
  atOnce: (move, _board, touch) => (move.modes.length > 0 && !(touch && move.chance)) || (!touch && !move.chance && (move.kind === 'pick' || (move.kind === 'power' && !move.targets.length))),
  // Molten Steel, let go where every card is let go, took the Forge Maiden who stood there for its target without a word (2026-12-29).
  asksFirst: (move, board) => {
    const at = move.targets[0], aim = move.kind === 'play' && at ? board.cards[move.source ?? '']?.aim : undefined, mine = at === board.you.hero || board.you.minions.includes(at);
    const lost = move.kind === 'play' ? Number(board.cards[move.source ?? '']?.no_room) || 0 : 0;
    if (lost) return `${lost === 1 ? 'One' : lost} that it summons will find no room. Press it if you mean it`;
    return aim === 'foe' && mine ? 'It is yours. Press it if you mean it' : aim === 'own' && !mine ? 'It is theirs. Press it if you mean it' : false;
  },
  modeName: (move, board) => { const way = board.cards[move.source ?? '']?.ways?.[move.modes[0]]; return way && <WayPane way={way} />; },
  again: (id, board, touch) => touch && id === board.you.power,
  refusal: (own) => (own.find((m) => m.kind !== 'burn') ?? own[0]).why_not!, // that nothing more goes into the fire this turn is seen on the fire
  stopWord: (move) => { const none = move.label.split(': ').pop()!; return none[0].toUpperCase() + none.slice(1); },
  cause: (over, _last, _page, whose) => (over.won === null ? over.cause : over.cause.replace(/^the /, `${whose(over.won ? 'foe' : 'you')} `)),
  emptyDeck: 'With no cards left, every draw takes back your oldest stone. Without a stone it hurts your hero: 1, then 2, then 3.',
  dies: (from, to) => /minions|weapon/.test(from) && (to === null || /graveyard|hearth/.test(to)), // into a hearth: "When this dies, it becomes a stone"
});
