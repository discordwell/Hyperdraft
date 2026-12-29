import { slug } from '../../kit/Inspect';
import { toReader } from '../../kit/sides';
import { dealLesson } from '../../lesson-steps';
import { defineGame } from '../../module';
import { Bits, Picture, Sign } from './art';
import { beat, goesOn, leaves, saysGone, tell } from './beats';
import { bare, byLane, dies, keepsAwake, say, type Kind, type McBoard, type McCard } from './board';
import { Land, Leader, Stander } from './Door';
import { Ending } from './Ending';
import { Face } from './Face';
import { goInstead } from './leaves';
import { MEET_MS } from './scene/stage';
import { usesOf, withSigns } from './signs';
import { Turn } from './Turn';
import { World } from './World';
import words from './words.json';
import lesson from './lesson.json';
import './minecraft.css';
import './read.css';
import './lesson.css';
import './first-hand.css';

const KINDS: Record<Kind, string> = { folk: 'Folk', monster: 'Monster', block: 'Block', building: 'Building', gear: 'Gear', event: 'Event', player: 'Player' };
const COMES: Partial<Record<string, string>> = { light: 'comes into the light', dark: 'comes into the dark' }; // where it comes into both, its text says so

/** Of the plate under a card in the world: the sign in the blade's place, and how much of its health is gone. The numbers themselves are written there. */
const plateOf = (card: McCard): (string | null)[] => [
  card.frozen ? 'Frozen' : card.tired ? 'Tired' : null,
  bare(card) || card.health === card.max_health ? null : `health ${card.health} of ${card.max_health}`,
];
const textOf = (card: McCard): string => toReader({ text: card.says || (card.keywords.includes('Bed') ? words.keywords.Bed : ''), across: card.across }) ?? '';
/** What is told under a card of theirs as they play it: what it can do by a word, with what that word means, and what it says. A Cave Dweller came with a small bolt on it, and hit for 5 at once (29 December 2026). */
function announced(card: McCard): string {
  const { keywords } = card, text = textOf(card), has = keywords.filter((k) => k !== 'Bed'), full = [...has.map((k) => `${k}: ${words.keywords[k as keyof typeof words.keywords]}`), text].join(' ').trim();
  return full.length <= 125 ? full : [...has.map((k) => (k === 'Quick' ? `${k}: ${words.keywords[k]}` : `${k}.`)), text].join(' ');
}
/** Words that nearly every mob has: on the table they are named, and explained to whoever holds the note open. It was a paragraph of 55 words, and lay over the hand (29 December 2026). */
const COMMON = ['Tired', 'Worker', 'Quick'];

/** A Wall whose player stands out before it, with nobody on guard: whoever strikes there strikes them. Three unbroken walls stood, and 3 health were gone (29 December 2026). */
function passes(card: McCard, board: McBoard): string | undefined {
  const side = card.side && board[card.side];
  if (!side || !side.open || !/block|building/.test(card.kind) || card.square == null || board.lanes[card.square % 3].name !== side.stands) return undefined;
  return card.side === 'you' ? `You stand out in the ${side.stands}, before it, and nobody guards you there: they can strike you past it.` : `They stand out in the ${side.stands}, before it, and nobody guards them there: you can strike them past it.`;
}

/** By day you go and take what you want; the figure is in your hand. */
function Day() {
  return (
    <div className="mc-intro" data-time="day" aria-hidden>
      <i className="mc-intro-sun" />
      <div className="mc-intro-ground" />
      <span className="mc-intro-thing" style={{ left: '6%', width: '19%' }}><Picture of="Bed" /></span>
      <span className="mc-intro-thing" style={{ left: '37%', width: '24%', bottom: '34%' }}><Picture of="figure miner" /></span>
      <span className="mc-intro-gain"><Bits of={{ wood: 2 }} /></span>
      <span className="mc-intro-thing" style={{ left: '30%', width: '11%' }}><Picture of="stuff wood" /></span>
      <span className="mc-intro-thing" style={{ left: '64%', width: '16%' }}><Picture of="Wall" flip /></span>
      <span className="mc-intro-hit"><Sign of="heart" />4 → 1</span>
      <span className="mc-intro-thing" style={{ left: '80%', width: '19%' }}><Picture of="figure raider foe" /></span>
    </div>
  );
}

/** By night what is dark and empty lets monsters in; a torch keeps its square and the ones beside it. */
function Night() {
  return (
    <div className="mc-intro" data-time="night" aria-hidden>
      <i className="mc-intro-moon" />
      <div className="mc-intro-ground" />
      <i className="mc-intro-light" />
      <span className="mc-intro-thing" style={{ left: '9%', width: '22%' }}><Picture of="Bed" /></span>
      <span className="mc-intro-thing" style={{ left: '30%', width: '17%' }}><Picture of="Torch" /></span>
      <span className="mc-intro-thing" style={{ left: '58%', width: '20%' }}><Picture of="Zombie" flip /></span>
      <span className="mc-intro-thing" style={{ left: '77%', width: '19%' }}><Picture of="Creeper" flip /></span>
    </div>
  );
}

export default defineGame<McBoard>({
  id: 'minecraft',
  name: 'Minecraft',
  line: 'Dig for materials, build, and send your mobs at their base. At night, monsters can come onto any square you left dark.',
  theme: {
    '--t-ground': '#d9ecec', '--t-ink': '#231a33', '--t-panel': '#fff6df', '--t-panel-ink': '#231a33', '--t-accent': '#2c7a45', '--t-accent-ink': '#fffaf0',
    '--t-can': '#ffd45a', '--t-aim': '#e23245', '--t-good': '#1f8f4d', '--t-bad': '#c3203a', '--t-display': "Blockhand, 'Geist', sans-serif", '--t-radius': '3px', '--t-card-w': '124px',
  },
  drifts: 'heavy', // a block
  Board: World,
  Face,
  Ending,
  TurnSign: Turn,
  Picture: Land,
  DeckFace: Stander,
  DeckStands: Leader,
  opening: MEET_MS,
  looksAtHand: true,
  terms: { ...words.keywords, Tired: words.spoken.Tired, Frozen: words.spoken.Frozen },
  says: (_, where) => (where === 'hand' ? ['name'] : []),
  spoken: words.spoken,
  plain: ['Bed', 'Folk', 'Monster', 'Mob', 'Guard', 'Dark', 'Block', 'Building', 'Gear', 'Graveyard'],
  wiki: true,
  signs: withSigns,
  uses: ({ name }) => usesOf(name),
  about: (card, _, board) => ({
    now: card.keywords.includes('Bed') && card.side && keepsAwake(board[card.side], board.cards) ? `${keepsAwake(board[card.side], board.cards)} stands in this base: the Bed wakes nobody now.` : passes(card, board),
    text: textOf(card), announced: announced(card),
    line: [
      ...(card.side ? plateOf(card) : []), KINDS[card.kind], ...(card.side ? card.keywords.filter((k) => k !== 'Tired' && COMMON.includes(k)) : []), bare(card) ? null : /block|building/.test(card.kind) ? 'takes strikes for what is behind it' : card.side ? null : COMES[card.comes ?? ''],
      card.mines && Object.keys(card.mines).length ? `mines ${say(card.mines)} more than lies there` : null, // three stones came out of a rock with two over it (27 December 2026)
      card.inside ? `strikes what is beside it, or ${card.side === 'you' ? 'them' : 'you'}` : null,
      card.kind === 'folk' && card.comes === 'light' && card.keywords.includes('Worker') ? 'works in the light' : null,
    ].filter(Boolean).join(' · '),
    terms: [...(card.frozen ? ['Frozen'] : card.tired ? ['Tired'] : []), ...card.keywords.filter((k) => k !== 'Bed')],
    plain: card.side ? COMMON : undefined,
    wiki: `card-src-cards-minecraft-world-${slug(card.name)}`,
  }),
  calmDeck: true,
  emptyDeck: 'An empty deck costs you nothing: you draw no more, that is all.',
  ends: (steps) => (steps[steps.length - 1]?.label === 'conceded' ? 500 : 1000), // they fall and jump (`Stage.fell`)
  intro: [
    { title: 'You are a figure on the board', text: 'Once a turn, drag yourself somewhere. In the forest you get wood. On a mob or a wall of theirs, you strike it. Out there they can strike you too, until your next turn.', picture: <Day /> },
    { title: 'At night, monsters come', text: 'At night they can put a monster on any dark, empty square of your base. A torch lights the squares around it. When your health is gone you wake up in your Bed, once. Without a Bed you have lost.', picture: <Night /> },
  ],
  again: (id, _, touch) => touch && id === 'sword', // it goes nowhere; for a finger the big button says "Craft", where a wooden sign lay over materials and hand and did not look like a button (28 December 2026)
  // Whom a Skinwalker becomes, where a Wall goes up: Undo takes it back. A finger sees first what comes of it.
  atOnce: (move, { asked }, touch) => !touch && !move.chance && asked?.seat === 'you',
  // a step to the next lane is on the big button once it is shown, as a dig and a strike are
  fires: ({ kind }) => kind === 'step' || undefined,
  pickWord: ({ kind }) => (kind === 'step' ? 'Step' : undefined),
  showsFirst: true, // with one free square a card was played by the touch that shows it where there are two
  moves: byLane,
  // A pile that is pressed: you go and mine there, or if you cannot, a worker who stands there.
  comesFor: (place, moves, board) => {
    const n = /^pile(\d)$/.exec(place)?.[1];
    if (n === undefined) return null;
    const own = moves.filter((m) => m.placement === `ground${n}`), can = own.filter((m) => m.why_not === null), me = board.you.id;
    const who = can.find((m) => m.source === me) ?? can[0];
    if (who) return { id: who.source!, to: `ground${n}` };
    const why = (own.find((m) => m.source === me) ?? moves.find((m) => m.source === me && m.why_not !== null && !m.targets.length && !m.placement))?.why_not;
    return why ? { why } : null;
  },
  elsewhere: (spots) => {
    const lanes = ['forest', 'hills', 'cave'].filter((_, n) => spots.has(`place:lane${n}`)), squares = [...spots.keys()].some((s) => s.startsWith('place:foe')) ? ['a dark square of their base'] : [];
    const all = [...lanes.map((name) => `the ${name}`), ...squares];
    return lanes.length ? `It can come into ${all.length > 1 ? `${all.slice(0, -1).join(', ')} or ${all[all.length - 1]}` : `${all[0]} only`}` : null;
  },
  yesWord: () => 'Copy it', // a Skinwalker, where only one mob stands
  beat,
  goesOn,
  leaves,
  lesson,
  learn: () => {
    goInstead([lesson.decks.you, lesson.decks.foe]);
    return dealLesson('minecraft', lesson);
  },
  tell,
  saysGone,
  banner: (board) => (board.clock.turns_until_next === 1 && board.clock.now === 'day' ? 'Your turn. Night is next' : 'Your turn'),
  cause: (over, last) => {
    if (/oil/.test(over.cause)) return over.won ? 'They are compleated' : 'You are compleated';
    const [who, whose, whom] = over.won ? (['They', 'their', 'them'] as const) : (['You', 'your', 'you'] as const), awake = keepsAwake(last.board[over.won ? 'foe' : 'you'], last.board.cards);
    return awake ? `${who} fell. ${awake} stood in ${whose} base, and the Bed did not wake ${whom}` : `${who} fell, with no Bed to wake in`; // it had said "no Bed" over a Bed (29 December 2026)
  },
  dies,
});
