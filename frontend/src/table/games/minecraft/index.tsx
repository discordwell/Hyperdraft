import { useEffect, useRef } from 'react';
import { slug } from '../../kit/Inspect';
import { toReader } from '../../kit/sides';
import { defineGame } from '../../module';
import { Bits, Picture, Sign, ahead, landOf, picture } from './art';
import { beat, goesOn, tell } from './beats';
import { MOBS, STUFFS, bare, dies, type Kind, type McBoard, type McCard } from './board';
import { Ending } from './Ending';
import { Face } from './Face';
import { isPhone, isSmall } from './scene/places';
import { SKY, paintSky } from './scene/sky.js';
import { prepare } from './scene/stage';
import { usesOf, withSigns } from './signs';
import { World } from './World';
import words from './words.json';
import lesson from './lesson.json';
import './minecraft.css';
import './read.css';
import './lesson.css';

const KINDS: Record<Kind, string> = { folk: 'Folk', monster: 'Monster', block: 'Block', building: 'Building', gear: 'Gear', event: 'Event', player: 'Player' };
const COMES: Partial<Record<string, string>> = { light: 'comes into the light', dark: 'comes into the dark' }; // where it comes into both, its text says so

/** What the plate under a card in the world says, and first of all of it: the sign in the blade's place, and its numbers. */
const plateOf = (card: McCard): (string | null)[] => [
  card.frozen ? 'Frozen' : card.tired ? 'Tired' : null,
  bare(card) ? null : `${MOBS.has(card.kind) ? `Attack ${card.attack}, health` : 'Health'} ${card.health} of ${card.max_health}`,
];

/** Who stands behind the figure on a deck's picture. */
const COMPANY: Record<string, [string, string]> = {
  builder: ['Village Watchtower', 'Iron Golem'],
  miner: ['Ender Dragon', 'stuff diamond'],
  raider: ['Ravager', 'Creeper'],
  compleated: ['Vorinclex, Voice of Hunger', 'Phyrexian Walker'],
  horrors: ['Lost Soul', 'Cave Dweller'],
};

/** What the first moment of a match shows, whatever is dealt: the land, what you own and can craft, and the two first pages. */
const FIRST = (phone: boolean) => [
  landOf(phone),
  ...[...STUFFS.map((s) => `stuff ${s}`), 'Torch', 'Wall', 'Iron Sword', 'Bed', 'figure miner', 'figure raider foe', 'Zombie', 'Creeper'].map(picture),
];

/** Behind the door: a morning in this world. While a deck is being chosen, what its cards show is fetched. */
function Morning({ you, foe }: { you: string; foe: string }) {
  const own = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const paint = () => {
      const { innerWidth: w, innerHeight: h } = window;
      const small = isPhone(w);
      if (own.current?.getContext('2d')) paintSky(own.current, w, h, SKY.morning, { px: small ? 3 : 4, horizon: h * 0.9, at: [w * 0.86, h * 0.13], r: small ? 20 : 34, clouds: [[w * 0.56, h * 0.07, 230, 2], [w * 0.7, h * 0.24, 280, 5], [w * 0.3, h * 0.03, 200, 1]] });
    };
    paint();
    prepare(isPhone(window.innerWidth));
    ahead(FIRST(isPhone(window.innerWidth)));
    window.addEventListener('resize', paint);
    return () => window.removeEventListener('resize', paint);
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => ahead([you, foe].flatMap((deck) => (words.decks as Record<string, string[]>)[deck] ?? []).map(picture)), 600); // the door itself comes first
    return () => clearTimeout(timer);
  }, [you, foe]);
  return <canvas ref={own} className="mc-door" />;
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
  Picture: Morning,
  DeckFace: ({ deck }) => <span className="mc-deck" data-deck={deck.id}>{COMPANY[deck.id]?.map((of) => <Picture key={of} of={of} className="mc-company" />)}<Picture of={`figure ${deck.id}`} /></span>,
  terms: { ...words.keywords, Tired: words.spoken.Tired, Frozen: words.spoken.Frozen },
  says: (_, where) => (where === 'hand' && !isSmall() ? ['name'] : []),
  spoken: words.spoken,
  plain: ['Bed', 'Folk', 'Monster', 'Mob', 'Guard', 'Dark', 'Block', 'Building', 'Gear', 'Graveyard'],
  wiki: true,
  signs: withSigns,
  uses: ({ name }) => usesOf(name),
  about: (card) => ({
    text: toReader({ text: card.says || (card.keywords.includes('Bed') ? words.keywords.Bed : ''), across: card.across }),
    line: [
      ...(card.side ? plateOf(card) : []), KINDS[card.kind], bare(card) ? null : /block|building/.test(card.kind) ? 'takes strikes for what is behind it' : card.side ? null : COMES[card.comes ?? ''],
      card.kind === 'folk' && card.comes === 'light' && card.keywords.includes('Worker') ? 'works in the light' : null,
    ].filter(Boolean).join(' · '),
    terms: [...(card.frozen ? ['Frozen'] : card.tired ? ['Tired'] : []), ...card.keywords.filter((k) => k !== 'Bed')],
    wiki: `card-src-cards-minecraft-world-${slug(card.name)}`,
  }),
  calmDeck: true,
  emptyDeck: 'An empty deck costs you nothing: you draw no more, that is all.',
  ends: (steps) => (steps[steps.length - 1]?.label === 'conceded' ? 500 : 1000), // they fall and jump (`Stage.fell`)
  intro: [
    { title: 'You are a figure on the board', text: 'Once a turn, drag yourself somewhere. In the forest you get wood. On a mob or a wall of theirs, you strike it. Out there they can strike you too, until your next turn.', picture: <Day /> },
    { title: 'At night, monsters come', text: 'At night they can put a monster on any dark, empty square of your base. A torch lights the squares around it. When your health is gone you wake up in your Bed, once. Without a Bed you have lost.', picture: <Night /> },
  ],
  // Whom a Skinwalker becomes, where a Wall goes up: Undo takes it back. A finger sees first what comes of it.
  atOnce: (move, { asked }, touch) => !touch && !move.chance && asked?.seat === 'you',
  yesWord: () => 'Copy it', // a Skinwalker, where only one mob stands
  beat,
  goesOn,
  lesson,
  tell,
  banner: (board) => (board.clock.turns_until_next === 1 && board.clock.now === 'day' ? 'Your turn. Night is next' : 'Your turn'),
  cause: (over) => (/oil/.test(over.cause) ? (over.won ? 'They are compleated' : 'You are compleated') : over.won ? 'They fell, with no Bed to wake in' : 'You fell, with no Bed to wake in'),
  dies,
});
