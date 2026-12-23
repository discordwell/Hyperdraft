/** How a creature strikes: how its body goes, and what it leaves on what it hits. Read from what it is, so a new card has one too. */
import type { Beat } from '../types';
import type { Card, Item, MagicBoard } from './shape';

export type Way = 'run' | 'swoop' | 'pounce' | 'ram' | 'dash' | 'slide' | 'throw';
export type Mark = 'blade' | 'cross' | 'claws' | 'jaws' | 'fire' | 'spark' | 'smash' | 'arrow' | 'fangs' | 'thorns' | 'wave' | 'light' | 'goo' | 'sting' | 'chill' | 'gears';
/** What a spell or an ability does where it is aimed. */
export type Does = 'burn' | 'kill' | 'stop' | 'back' | 'grow' | 'hold';

/** The first that fits the type line; the sharper word stands before the broader one. */
const KINDS: [RegExp, Way, Mark][] = [
  [/Dragon|Drake|Phoenix|Efreet/, 'swoop', 'fire'], [/Angel/, 'swoop', 'light'], [/Vampire/, 'dash', 'fangs'], [/Ninja/, 'dash', 'cross'],
  [/Archer|Ranger/, 'throw', 'arrow'], [/Construct|Golem|Myr|Gnome|Juggernaut|Thopter|Artificer/, 'ram', 'gears'],
  [/Hydra|Dinosaur|Crocodile|Kavu|Shark|Lizard|Salamander|Fish/, 'pounce', 'jaws'], [/Snake|Naga/, 'slide', 'jaws'], [/Jellyfish|Insect|Spider|Rat|Faerie/, 'pounce', 'sting'],
  [/Ooze|Mutant|Frog/, 'slide', 'goo'], [/Specter|Spirit|Horror|Illusion|Dauthi|Shade/, 'swoop', 'chill'], [/Bird|Cat|Fox|Wolf|Bear|Beast|Troll|Sphinx/, 'pounce', 'claws'],
  [/Devil|Shaman(?=.*(Goblin|Human|Lizard))|(Goblin|Human|Lizard).*Shaman/, 'throw', 'fire'], [/Wizard/, 'throw', 'spark'], [/Merfolk|Crab/, 'slide', 'wave'],
  [/Druid|Plant|Elf.*(Shaman|Scout)|Wall|Treefolk/, 'throw', 'thorns'], [/Cleric|Unicorn|Monk/, 'run', 'light'], [/Zombie|Skeleton|Minion/, 'run', 'claws'],
  [/Giant|Elemental|Avatar|Goblin|Elk|Minotaur|Berserker|Centaur/, 'ram', 'smash'], [/Knight|Soldier|Warrior|Rogue|Pirate|Kor|Noble|Scout/, 'run', 'blade'],
];

export function strikeOf(card: Card | undefined): { way: Way; mark: Mark } {
  const [, way, mark] = KINDS.find(([kind]) => kind.test(card?.line.split('—')[1] ?? '')) ?? [null, 'run', 'smash'];
  return { way: way !== 'throw' && card?.keywords?.includes('flying') ? 'swoop' : way as Way, mark: mark as Mark };
}

const LAND = 0.46; // when in its time a blow lands
export const LANDS = LAND;

const RUN_UP = 320; // px: one that stands close still takes a run at it
/** The way there and back. `x`, `y` lead to where it stands against what it hits. */
export function goes(way: Way, x: number, y: number): Keyframe[] {
  const lean = x === 0 ? 1 : Math.sign(x), far = Math.hypot(x, y) || 1;
  const at = (k: number, { turn = 0, grow = 1, up = 0 } = {}, more: Keyframe = {}): Keyframe => ({ transform: `translate(${x * (k < 0 ? k * Math.max(1, RUN_UP / far) : k)}px, ${y * (k < 0 ? k * Math.max(1, RUN_UP / far) : k) - up}px) rotate(${turn * lean}deg) scale(${grow})`, ...more });
  switch (way) {
    case 'swoop': return [at(0), at(-0.08, { turn: -7, grow: 1.12, up: 54 }, { offset: 0.2, easing: 'ease-in' }), at(1, { turn: 9, grow: 1.02 }, { offset: LAND, easing: 'ease-out' }), at(0.6, { turn: -5, grow: 1.1, up: 60 }, { offset: 0.72 }), at(0)];
    case 'pounce': return [at(0), at(-0.05, { grow: 0.9 }, { offset: 0.18 }), at(0.5, { turn: 7, grow: 1.16, up: 64 }, { offset: 0.34, easing: 'ease-in' }), at(1, { turn: -3, grow: 1.04 }, { offset: LAND }), at(0.94, {}, { offset: 0.62 }), at(0)];
    case 'ram': return [at(0), at(-0.16, { turn: -3, grow: 0.97 }, { offset: 0.28, easing: 'cubic-bezier(.7,0,1,.6)' }), at(1.04, { turn: 2, grow: 1.1 }, { offset: LAND }), at(1.1, { grow: 1.08 }, { offset: 0.6 }), at(0)];
    case 'dash': return [at(0, {}, { opacity: 1 }), at(0.1, { grow: 0.94 }, { opacity: 0, offset: 0.16 }), at(0.86, { turn: -8 }, { opacity: 0, offset: 0.3 }), at(1, { turn: 8, grow: 1.04 }, { opacity: 1, offset: LAND }), at(0.96, { turn: 4 }, { opacity: 1, offset: 0.62 }), at(0.4, {}, { opacity: 0, offset: 0.76 }), at(0, {}, { opacity: 1 })];
    case 'slide': return [at(0), at(-0.06, { turn: -9 }, { offset: 0.2 }), at(0.5, { turn: 11 }, { offset: 0.34 }), at(1, { turn: -6, grow: 1.05 }, { offset: LAND }), at(0.5, { turn: 7 }, { offset: 0.74 }), at(0)];
    case 'throw': return [at(0), at(-0.06, { turn: -6, grow: 1.03 }, { offset: 0.2 }), at(0.12, { turn: 8, grow: 1.12 }, { offset: 0.32, easing: 'ease-out' }), at(0.05, {}, { offset: 0.6 }), at(0)];
    default: return [at(0), at(-0.1, { turn: -5, grow: 0.98 }, { offset: 0.2, easing: 'ease-in' }), at(1, { turn: 6, grow: 1.06 }, { offset: LAND, easing: 'ease-out' }), at(0.9, { turn: 2 }, { offset: 0.6 }), at(0)];
  }
}

export type Hit = [from: string, to: string, amount: number];

/** The blows of one lane as the frame shows them: what they leave of whom they hit stands on the board from then on. */
export function blowOf(raw: Record<string, unknown>, board: MagicBoard): Beat {
  if (raw.kind === 'falls') return { ...(raw as Beat), targets: [], lasts: 1.1 }; // its mark says it (`Blows`), before the board changes
  if (raw.kind !== 'blow') return raw as Beat;
  const set: Record<string, number> = {}, hits = raw.blows as Hit[];
  const name = (id: string) => (id === board.you.id ? 'you' : id === board.foe.id ? 'them' : board.cards[id]?.name ?? '?');
  for (const [, to, n] of hits) {
    const who = (['you', 'foe'] as const).find((w) => board[w].id === to);
    const loyalty = board.cards[to]?.loyalty;
    const [path, was, sign] = who ? [`${who}.life`, board[who].life, -1] : typeof loyalty === 'number' ? [`${to}.loyalty`, loyalty, -1] : [`${to}.damage`, board.cards[to]?.damage ?? 0, 1];
    if (who || board.cards[to]) set[path] = (set[path] ?? was) + sign * n;
  }
  // Long enough to draw back, to be there for a moment, and to see what comes of it. What falls on the person has more time already (`pace.ts`).
  const mine = hits.some(([, to]) => to === board.you.id || board.you.creatures.includes(to));
  // No line from the frame: the creature goes there itself.
  return { ...(raw as Beat), targets: [], lasts: mine || board.active === 'you' ? 1.3 : 1.8, says: hits.map(([from, to, n]) => `${name(from)} hits ${name(to)} for ${n}`).join(', '), set };
}

/** What it does where it is aimed, read from its words. */
export function doesOf(item: Item, card: Card | undefined): Does | null {
  const text = item.text || card?.text || '';
  if (/deals? \w+ damage|deals damage/i.test(text)) return 'burn';
  if (/counter target/i.test(text)) return 'stop';
  if (/exile.*return (it|that card|those cards|them)/is.test(text)) return 'back';
  if (/destroy|exile|gets? [-−]\w+\/[-−]\w+|sacrifices/i.test(text)) return 'kill';
  if (/owner's hand/i.test(text)) return 'back';
  if (/\+1\/\+1|gets? \+/i.test(text)) return 'grow';
  return /\btap\b|can't (attack|block)|gain control/i.test(text) ? 'hold' : null;
}
