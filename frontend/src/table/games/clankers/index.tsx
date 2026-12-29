import type { Step, Who } from '../../types';
import { defineGame } from '../../module';
import { slug } from '../../kit/Inspect';
import { beat } from './beat';
import { Board } from './Board';
import { APART } from './Bench';
import { againOf, aheadOf, drawn, signed, standsOf, uses } from './does';
import { Ending, paintAhead } from './Ending';
import { Face, Rows } from './Face';
import { foresee } from './foresee';
import { DoorHall, DoorRobot } from './Hall';
import { DeckFace, HitScreen, WeldScreen } from './Screens';
import { allDown } from './Smash';
import lesson from './lesson.json';
import SAID from './said.json';
import { shopOf, type Card, type Clankers, type Robot } from './types';
import './clankers.css';
import './lesson.css';
import './read.css';
import './door.css';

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
    case 'yard': return `welds ${card} on ${named(at)}, out of the yard between you`;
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

/** What the fight as it stands, or their answer to it, would leave of a workshop: the number in the ring beside it, and on what it hangs. */
function ahead(board: Clankers, who: Who): string | undefined {
  const seen = foresee(board, null), on = seen.if[who];
  if (on) return aheadOf(on, seen.shop[who], board.attack?.workshop_if_they_block);
  return seen.shop[who] !== undefined ? standsOf('workshop', seen.shop[who]) + (board.attack?.by === who ? '' : goesOn(board)) : undefined;
}

/** Both that came were blocked and the workshop was to lose 5: no word there said that a hit goes on past a robot that breaks (a new player, 2026-12-28). */
const goesOn = (board: Clankers, id?: string): string =>
  (board.attack?.lanes ?? []).filter((l) => l.through > 0 && (!id || id === l.attacker || id === l.blocker)).map((l) => (l.doubled_by ? ` ${SAID.ahead.doubled.replace('{card}', l.doubled_by).replace('{n}', String(l.through))}` : l.blocker ? ` ${SAID.ahead.through}` : ''))
    .filter((said, i, all) => all.indexOf(said) === i).join('');

/** What its picture shows in signs of its own: the lock on a robot and the rings of its fight, why its price is not the printed one, and that a photograph on the wall is of a program that was run. */
/** Ms from the last blow's end to the last page: the smoke is gone after the first, and what is left of their machine has a second of being looked at. */
const LOOKED_AT = 2100;

function nowOf(card: Card, id: string, board: Clankers): string | undefined {
  if (card.held_by) return `[locked] ${card.held_by} is on it: it can neither attack nor block.`;
  if (card.stays_exhausted_next_turn) return `[locked] It stays exhausted in ${card.side === 'you' ? 'your' : 'their'} next turn too.`;
  if (card.stays_exhausted_this_turn) return '[locked] It stays exhausted this turn.';
  if (card.parts && board.attack) {
    const { body, power } = foresee(board, null);
    if (body.has(id) || power.has(id)) return standsOf('robot', body.get(id), power.get(id)) + goesOn(board, id);
  }
  // An AI bears its name nowhere in the hall: it is said who that is (2026-12-27).
  const by = (name: string, whose: Who) => (board.cards[board[whose].core]?.name === name ? `${name}, the AI of ${whose === 'you' ? 'your' : 'their'} workshop` : `${whose === 'you' ? 'your' : 'their'} ${name}`);
  const lies = board.yard.includes(id) ? [`${SAID.lies.replace('{price}', String(card.cost ?? board.yard_price))}${card.drone ? ` ${SAID.lies_drone}` : ''}`] : [];
  if (card.cost_by || lies.length) return [...lies, ...(card.cost_by ?? []).map(([name, whose, n]) => `[gauge ${n > 0 ? '+' : ''}${n}] It costs ${Math.abs(n)} ${n > 0 ? 'more' : 'less'} now because of ${by(name, whose)}.`)].join('\n');
  if (card.name === 'Containment Lattice' && card.on) return 'Another part lies over it: its robot can attack and block again.';
  if (card.kind !== 'program') return undefined;
  for (const [who, whose] of [['you', 'you have'], ['foe', 'they have']] as const) {
    const { programs_run: run } = board[who];
    if (run.includes(id)) return [run.length > 1 ? `One of ${run.length} programs ${whose} run.` : `The one program ${whose} run.`, againOf(card)].filter(Boolean).join(' ');
  }
  return undefined;
}

export default defineGame<Clankers>({
  id: 'clankers',
  name: 'Clankers',
  line: 'Build robots out of parts and attack with them. Whoever brings the other workshop to 0 wins.',
  theme: {
    '--t-ground': '#e9e4d2', '--t-ink': '#2a2624', '--t-panel': '#f7f1df', '--t-panel-ink': '#2a2624', '--t-accent': '#1f6346',
    '--t-accent-ink': '#fff6de', '--t-can': '#1f6346', '--t-turn': '#ffc928', '--t-turn-foe': '#e8431c', '--t-aim': '#cf3f1f', '--t-good': '#1f6b48', '--t-bad': '#b3300f', '--t-radius': '8px',
    '--t-font': "'Barlow Semi Condensed', 'Avenir Next Condensed', 'Roboto Condensed', 'Arial Narrow', ui-sans-serif, system-ui, sans-serif",
    '--t-display': "'Barlow Semi Condensed', 'Avenir Next Condensed', 'Roboto Condensed', 'Arial Narrow', ui-sans-serif, system-ui, sans-serif",
  },
  fonts: 'https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700;800&display=swap',
  drifts: 'swings', // on its chain
  opening: 1, // what comes down first says itself how long (`data-begins`, Begin.tsx)
  Board,
  Face,
  Picture: DoorHall,
  DeckFace,
  DeckStands: DoorRobot,
  Ending,
  terms: SAID.terms,
  plain: ['Drone'], // what one is stands in one line on each; the rest comes when the word is touched
  signs: drawn,
  uses,
  about: (card, id, board) => ({
    ...signed(card),
    name: (card as Card).called, // "Sentinel Crane 2 takes 1" stood there, and neither of the two said which it was (a new player, 2026-12-28)
    now: card.kind === 'core' ? ahead(board, id === board.you.core ? 'you' : 'foe') : nowOf(card, id, board),
    terms: card.side && card.ready === false && !card.sent ? ['exhausted'] : card.outermost ? ['outermost'] : undefined, // its blade is grey; its body has a yellow rim
    made: card.parts?.length ? <Rows robot={card as Robot} /> : undefined,
    line: [KINDS[card.kind], card.drone && 'drone', card.mounts ? `${card.mounts} mount${card.mounts > 1 ? 's' : ''}` : null, (card.takes_mounts ?? 1) > 1 ? `takes ${card.takes_mounts} mounts` : null].filter(Boolean).join(' · '),
    wiki: card.kind === 'core' ? `deck-${shopOf(card.name)}` : `card-src-cards-clankers-${slug(card.name)}`,
  }),
  wiki: true,
  heads: (zone) => (zone === 'yard' ? 'The yard' : !zone.endsWith('.programs_run') ? undefined : zone.startsWith('you') ? 'Programs you ran' : 'Programs they ran'),
  calmDeck: true,
  // A robot pulled onto another one of yours can only mean a part of it that may go there: two new players pulled a gun by its barrel, and two before them the robot by its gun, to attack (2026-12-28, 29).
  // And a drone climbs down onto the floor: with no place it was asked for in a panel, across the robots (two new players).
  moves: (all, board) => [...all.map((m) => (m.kind === 'down' && m.placement === null ? { ...m, placement: 'floor' } : m)), ...all.flatMap((m) => {
    const { robots } = board.you, on = m.source && m.why_not === null && m.targets.length === 1 && robots.includes(m.targets[0]) && !robots.includes(m.source) ? robots.find((r) => (board.cards[r] as Robot).parts.includes(m.source!)) : undefined;
    return on && on !== m.targets[0] ? [{ ...m, source: on }] : [];
  }),
  // And pulled over the line by its gun or its drone it is the robot that attacks, while on your own floor the part comes off (`data-pulls`): five new players pulled one for the other.
  ...all.flatMap((m) => (m.kind === 'send' && m.source && m.why_not === null ? (board.cards[m.source] as Robot).parts.filter((p) => all.some((x) => x.source === p)).map((p) => ({ ...m, source: p, pulled: true })) : []))],
  intro: [
    { title: 'Build robots out of parts', text: 'Each turn you get compute to pay for parts. A part you weld onto a robot adds its power and body at once, and the last one on is hit first. A new robot can attack from your next turn on.', picture: <WeldScreen /> },
    { title: 'Attack their workshop', text: `They can put one robot in the way of each of yours, and the power left over hits the workshop. Bring it from ${SAID.numbers.workshop} to 0 to win. Parts that were shot off lie in the yard, where either side can weld them on for ${SAID.numbers.yard} compute.`, picture: <HitScreen /> },
  ],
  lesson,
  tell,
  beat,
  drawsApart: APART, // each hand is filled up to six: in every round somebody asked why two came at once (five players)
  emptyDeck: 'An empty deck costs you nothing: you draw no more, that is all.',
  yourMove: (board) => (board.phase === 'blocks' ? 'They attack' : undefined),
  banner: (board) => (board.phase === 'mulligan' || board.phase === 'blocks' ? null : ''), // the crane's sign, the dial and the light say it; the words lay over the yard's prices (critic-14j, 2026-12-25)
  theirBanner: () => '',
  turnName: (board) => (board.phase === 'mulligan' ? (Number(board.you.compute_next_turn) > Number(board.foe.compute_next_turn) /* who goes second has one more */ ? 'They go first' : 'You go first') : `Turn ${Math.ceil(board.turn / 2)}`), // the rules count both sides' turns
  goesOn: (step, last) => (step.kind === 'block' && last.kind === 'block') || undefined, // who steps into the way does it with the others (`useCrowd`)
  endMove: (moves) => ['fight', 'hold', 'keep', 'end'].flatMap((kind) => moves.filter((m) => m.kind === kind))[0] ?? moves.find((m) => m.kind === 'pick' && m.source === null && !m.targets.length),
  pickWord: ({ kind }) => ({ send: 'Send it', back: 'Call back', run: 'Run it', down: 'Let it down', climb: 'Climb on' }[kind] ?? 'This one'),
  fires: ({ kind }) => kind === 'send' || kind === 'back' || kind === 'run' || kind === 'down' || kind === 'climb' || undefined, // "Put back" left one that had been sent in the attack (a new player on a phone, 2026-12-28)
  atOnce: (move, _board, touch) => move.kind === 'pick' && !touch, // the pointer has shown what it does; a program out of the hand asks no more, also when it draws a card
  gathers: { kind: 'back under', word: (n) => `Put back ${n}` },
  endWord: (move, board) => ({
    fight: 'Attack', keep: 'Keep these', end: 'End turn', hold: board.attack?.lanes.some((l) => l.blocker) ? 'Fight it out' : 'Let them through', pick: 'Nothing',
  })[move.kind] ?? move.label,
  cause: (over, last, _page, whose) => {
    const shop = `${whose(over.won ? 'foe' : 'you').replace(/^(Your|Their)\b/, (w) => w.toLowerCase())} workshop`;
    const did = last.board?.did_most;
    return over.won === null ? over.cause : did ? `${(did.of ?? 1) > 1 ? `${did.of} ${did.name}s` : did.name} did the most damage to ${shop}, ${did.amount} in all` : `${over.cause} brought ${shop} down`;
  },
  // The workshop has come down while its blow was shown; now all who had their current from it do, and one breath more. With nobody left there it is the workshop itself that has to lie first (2026-12-24).
  ends: (steps) => {
    paintAhead(steps);
    const last = steps[steps.length - 1]?.board, n = last ? last[last.you.workshop > last.foe.workshop ? 'foe' : 'you'].robots.length : 0;
    return Math.max(LOOKED_AT, n ? allDown(n) + 260 : 0);
  },
  heavy: () => 0.1, // its weight is in Smash.tsx (`feels`): a robot whose whole box is moved would be drawn behind the workshop while it hops
  dies: (from, to) => /robots/.test(from) && to === null,
  saysGone: (step) => step.kind === 'climb', // it is a part now
});
