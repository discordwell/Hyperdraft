import type { Step } from '../../types';
import { defineGame } from '../../module';
import { slug } from '../../kit/Inspect';
import { beat } from './beat';
import { Board } from './Board';
import { Ending, paintAhead } from './Ending';
import { Face, Rows } from './Face';
import { DeckFace, DoorHall, HitScreen, WeldScreen } from './Screens';
import { allDown } from './Smash';
import lesson from './lesson.json';
import SAID from './said.json';
import { shopOf, type Clankers, type Robot } from './types';
import './clankers.css';
import './lesson.css';
import './read.css';

const KINDS = { core: 'AI', chassis: 'Chassis', weapon: 'Weapon', armour: 'Armour', gadget: 'Gadget', program: 'Program', machine: 'Machine' };

function tell(step: Step<Clankers>, before: Clankers) {
  const named = (id: string | null | undefined) => {
    const card = id ? before.cards[id] ?? step.board.cards[id] : undefined;
    return (card as Robot | undefined)?.called ?? card?.name ?? 'a card';
  };
  const at = step.targets[0], card = named(step.source);
  switch (step.kind) {
    case 'build': return `builds ${card}`;
    case 'weld': return `welds ${card} on ${named(at)}`;
    case 'yard': return `welds ${card} from the yard on ${named(at)}`;
    case 'run': return `runs ${card}${at ? ` on ${named(at)}` : ''}`;
    case 'set up': return `sets up ${card}`;
    case 'climb': return `has ${card} climb onto ${named(at)}`;
    case 'down': return `has ${card} climb down`;
    case 'act': return `uses ${card}${at ? ` on ${named(at)}` : ''}`;
    case 'send': return `sends ${card} to attack`;
    case 'send_all': return 'sends every ready robot to attack';
    case 'back': return `calls ${card} back`;
    case 'fight': return 'attacks';
    case 'block': return `puts ${card} in the way of ${named(at)}`;
    case 'hold': return before.attack?.lanes.some((l) => l.blocker) ? 'stands in the way' : 'lets them through';
    case 'back under': return `puts ${card === 'a card' ? card : before.you.hand.includes(step.source ?? '') ? card : 'a card'} back under the deck`;
    case 'keep': return 'keeps the rest';
    case 'pick': return at ? `chooses ${named(at)}` : 'chooses nothing';
    case 'end': return 'ends the turn';
    default: return step.label;
  }
}

/** So many turns the one rule people forget stands under the button. */
const LEARNS = 6;
/** What all drones do is known after the first: of one that comes the sentence is told that only it has. */
const ofItsOwn = (text: string): string => {
  const said = text.match(/[^.]+\.?/g)?.map((x) => x.trim()) ?? [];
  return said.length > 2 ? said.slice(2).join(' ') : said[0] ?? text;
};

export default defineGame<Clankers>({
  id: 'clankers',
  name: 'Clankers',
  line: 'Build robots, gun by gun. What you weld on last is shot off first.',
  theme: {
    '--t-ground': '#e9e4d2', '--t-ink': '#2a2624', '--t-panel': '#f7f1df', '--t-panel-ink': '#2a2624', '--t-accent': '#1f6346',
    '--t-accent-ink': '#fff6de', '--t-can': '#1f6346', '--t-turn': '#ffc928', '--t-turn-foe': '#e8431c', '--t-aim': '#cf3f1f', '--t-good': '#1f6b48', '--t-bad': '#b3300f', '--t-radius': '8px',
    '--t-font': "'Barlow Semi Condensed', 'Avenir Next Condensed', 'Roboto Condensed', 'Arial Narrow', ui-sans-serif, system-ui, sans-serif",
    '--t-display': "'Barlow Semi Condensed', 'Avenir Next Condensed', 'Roboto Condensed', 'Arial Narrow', ui-sans-serif, system-ui, sans-serif",
  },
  fonts: 'https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700;800&display=swap',
  drifts: 'swings', // on its chain
  Board,
  Face,
  Picture: DoorHall,
  DeckFace,
  Ending,
  terms: SAID.terms,
  about: (card) => ({
    text: card.text,
    announced: card.drone ? ofItsOwn(card.text) : undefined,
    made: card.parts?.length ? <Rows robot={card as Robot} /> : undefined,
    line: [KINDS[card.kind], card.drone && 'drone', card.mounts ? `${card.mounts} mount${card.mounts > 1 ? 's' : ''}` : null, (card.takes_mounts ?? 1) > 1 ? `takes ${card.takes_mounts} mounts` : null].filter(Boolean).join(' · '),
    wiki: card.kind === 'core' ? `deck-${shopOf(card.name)}` : `card-src-cards-clankers-${slug(card.name)}`,
  }),
  wiki: true,
  reminder: (board) => (board.phase === 'attacked' && board.you.robots.some((id) => !(board.cards[id] as Robot).ready) ? 'Who attacked cannot block' : board.turn <= LEARNS ? 'What you weld on last is hit first' : null),
  calmDeck: true,
  intro: [
    { title: 'What you weld on last is shot off first', text: 'Each part adds its power and body at once. A new robot attacks from your next turn on.', picture: <WeldScreen /> },
    { title: 'What is left of an attack goes on', text: `Bring their workshop from ${SAID.numbers.workshop} to 0. What came off lies in the yard: ${SAID.numbers.yard} compute for either side. A robot you send to attack cannot block in their next turn.`, picture: <HitScreen /> },
  ],
  greets: true, // the goal stands on the crane's sign over the first question, and the rest is said by the big button when it matters
  lesson,
  tell,
  beat,
  emptyDeck: 'An empty deck costs you nothing: you only stop drawing.',
  banner: (board) => (board.phase === 'mulligan' || board.phase === 'blocks' ? null : 'Your turn'), // that they attack is on the sign, from the first of them on
  turnName: (board) => (board.phase === 'mulligan' ? 'Before the first turn' : `Turn ${board.turn}`),
  endMove: (moves) => ['fight', 'hold', 'keep', 'end'].flatMap((kind) => moves.filter((m) => m.kind === kind))[0] ?? moves.find((m) => m.kind === 'pick' && m.source === null && !m.targets.length),
  pickWord: () => 'This one',
  gathers: { kind: 'back under', word: (n) => `Put back ${n}` },
  endWord: (move, board) => ({
    fight: 'Attack', keep: 'Keep these', end: 'End turn', hold: board.attack?.lanes.some((l) => l.blocker) ? 'Fight it out' : 'Let them through', pick: 'Nothing',
  })[move.kind] ?? move.label,
  cause: (over, _last, _page, whose) => {
    const shop = `${whose(over.won ? 'foe' : 'you').replace('Your', 'your')} workshop`;
    return over.won === null ? over.cause : `${over.cause} brought ${shop} down`;
  },
  // The workshop has come down while its blow was shown; now all who had their current from it do, and one breath more.
  ends: (steps) => {
    paintAhead(steps);
    const last = steps[steps.length - 1]?.board, n = last ? last[last.you.workshop > last.foe.workshop ? 'foe' : 'you'].robots.length : 0;
    return Math.max(700, allDown(n) + 260);
  },
  heavy: () => 0.1, // its weight is in Smash.tsx (`feels`): a robot whose whole box is moved would be drawn behind the workshop while it hops
  dies: (from, to) => /robots/.test(from) && to === null,
  saysGone: (step) => step.kind === 'climb', // it is a part now
});
