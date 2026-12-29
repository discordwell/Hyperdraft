/** How each creature strikes: how its body goes, and what its blow leaves on what it hits. */
import type { Card, Item } from '../../magic';
import type { Clock } from '../../magic/clock';
import { doesOf as read, waits } from '../../magic/strikes';
import type { Does } from './Signs';

export type Way = 'lunge' | 'leap' | 'swoop' | 'stand' | 'peck' | 'lash';
export type Mark = 'claw' | 'bite' | 'slash' | 'crush' | 'fire' | 'bolt' | 'wave' | 'thorn' | 'arrow' | 'drain' | 'peck' | 'fist' | 'web' | 'stone' | 'ring' | 'sting' | 'frost' | 'lash';
export interface Strike {
  way: Way;
  mark: Mark;
}

const OWN: Record<string, [Way, Mark]> = {
  'Badgermole Cub': ['lunge', 'claw'], 'Bristly Bill, Spine Sower': ['stand', 'thorn'], 'Burnout Bashtronaut': ['leap', 'crush'], 'Craterhoof Behemoth': ['leap', 'crush'],
  'Deep-Cavern Bat': ['swoop', 'bite'], 'Demon Wall': ['lunge', 'fist'], 'Doomsday Excruciator': ['stand', 'drain'], 'Fecund Greenshell': ['lunge', 'bite'],
  'Formidable Speaker': ['stand', 'ring'], 'Gene Pollinator': ['swoop', 'sting'], 'Gran-Gran': ['stand', 'wave'], 'Harvester of Misery': ['swoop', 'drain'],
  'Hexing Squelcher': ['stand', 'bolt'], 'Hired Claw': ['lunge', 'slash'], 'Icetill Explorer': ['lunge', 'frost'], 'Keen-Eyed Curator': ['stand', 'stone'],
  'Llanowar Elves': ['stand', 'arrow'], 'Marang River Regent': ['swoop', 'wave'], 'Mightform Harmonizer': ['lunge', 'fist'], 'Nova Hellkite': ['swoop', 'fire'],
  Ouroboroid: ['lash', 'lash'], 'Qarsi Revenant': ['lash', 'drain'], 'Quantum Riddler': ['swoop', 'bolt'], "Sazh's Chocobo": ['peck', 'peck'],
  'Sentinel of the Nameless City': ['lunge', 'slash'], 'Spider Manifestation': ['stand', 'web'], 'Sunspine Lynx': ['leap', 'fire'], 'Tersa Lightshatter': ['leap', 'fist'],
  'The Unagi of Kyoshi Island': ['lash', 'bite'], 'Restless Cottage': ['leap', 'bite'], 'Restless Reef': ['lunge', 'bite'], 'Restless Anchorage': ['swoop', 'peck'], 'Soulstone Sanctuary': ['stand', 'fist'],
  Otter: ['lash', 'wave'], Monk: ['leap', 'fist'], Treefolk: ['stand', 'thorn'], Demon: ['swoop', 'fire'],
};
const KINDS: [RegExp, [Way, Mark]][] = [
  [/Dragon|Phoenix|Elemental/, ['swoop', 'fire']], [/Archer|Elf/, ['stand', 'arrow']], [/Bird/, ['swoop', 'peck']], [/Spider/, ['stand', 'web']], [/Insect/, ['swoop', 'sting']],
  [/Snake|Serpent|Wurm|Fish|Shark|Crocodile/, ['lash', 'bite']], [/Plant|Treefolk/, ['stand', 'thorn']], [/Wizard|Warlock|Shaman/, ['stand', 'bolt']], [/Vampire|Horror|Spirit|Zombie/, ['swoop', 'drain']],
  [/Knight|Soldier|Warrior|Samurai|Rogue|Pirate/, ['lunge', 'slash']], [/Giant|Beast|Elephant|Golem|Construct/, ['leap', 'crush']], [/Cat|Dog|Wolf|Bear|Lizard|Badger/, ['lunge', 'claw']], [/Merfolk|Otter|Frog/, ['lash', 'wave']],
];

export function strikeOf(card: Card | undefined): Strike {
  const [way, mark] = OWN[card?.name ?? ''] ?? KINDS.find(([kind]) => kind.test(card?.line ?? ''))?.[1] ?? ['lunge', 'fist'];
  return { way, mark };
}

/** How the body gets there, by the clock of its blow, and home again: `x`, `y` lead to where it stands against the one it strikes.
 *  To be added to how it stands. `draws`: so far it draws back for it, in the same pixels; else a part of its way. */
export const motion = (way: Way, x: number, y: number, clock: Clock, draws?: number): Keyframe[] => waits(clock, framesOf(clock.last && way === 'peck' ? 'leap' : way, x, y, clock, draws));
function framesOf(way: Way, x: number, y: number, { wind, lands, felt, over, last }: Clock, draws?: number): Keyframe[] {
  const lean = x < 0 ? -1 : 1, far = Math.hypot(x, y) || 1, back = draws === undefined ? Math.min(0.3, 46 / far) * (last ? 1.8 : 1) : draws / far;
  const at = (ms: number, k: number, turn = 0, grow = 1, up = 0, easing = 'ease-in-out'): Keyframe => ({ offset: ms / over, transform: `translate(${x * k}px, ${y * k - up}px) rotate(${turn * lean}deg) scale(${grow})`, easing });
  const between = (part: number) => wind + (lands - wind) * part, home = at(over, 0), still = at(0, 0, 0, 1, 0, 'ease-out');
  switch (way) {
    case 'leap': return [still, at(wind, -back * 0.5, 0, 0.9), at(between(0.55), 0.55, 8, 1.16, 96, 'ease-in'), at(lands, 1, -4, 1.08), at(felt, 1, -4, 1.08, 0, 'ease-out'), home];
    case 'swoop': return [still, at(wind, -back, -9, 1.06, 58, 'cubic-bezier(.5,0,1,.7)'), at(lands, 1, 13, 1.12), at(felt, 1, 13, 1.12, 0, 'ease-out'), at((felt + over) / 2, 0.5, -6, 1.06, 60), home];
    case 'peck': return [still, at(wind * 0.6, -back * 0.6, -10), at(wind, 0.7, 14), at(between(0.45), 0.5, -8, 1, 0, 'ease-in'), at(lands, 1, 17, 1.05), at(felt, 1, 17, 1.05, 0, 'ease-out'), home];
    case 'lash': return [still, at(wind, -back, -18, 1, 0, 'cubic-bezier(.6,0,1,.6)'), at(lands, 0.92, 26, 1.1), at(felt, 0.92, 26, 1.1, 0, 'ease-out'), at((felt + over) / 2, 0.3, -7), home];
    case 'stand': return [still, at(wind, -Math.min(0.12, 34 / far), -7, 1.03, 0, 'ease-out'), at(between(0.35), Math.min(0.2, 60 / far), 8, 1.12), at(felt, Math.min(0.16, 48 / far), 6, 1.08), home];
    default: return [still, at(wind, -back, -6, 0.96, 0, 'cubic-bezier(.6,0,1,.6)'), at(lands, 1, 8, 1.1), at(felt, 1, 8, 1.1, 0, 'ease-out'), home];
  }
}

/** What an item on the stack does to what it is aimed at, read from its words, and how much where they say it. */
export function doesOf(it: Item, card: Card | undefined): { does: Does; n: string } {
  const text = it.text || card?.text || '', does = read(it, card);
  if (does === 'burn') return { does, n: (/deals? (\d+|X) damage/i.exec(text)?.[1] ?? '').replace('X', String(it.x ?? 'X')) };
  if (does === 'grow') return { does, n: /gets? (\+\d+)\/\+\d+/.exec(text)?.[1] ?? '' };
  return { does: does === 'stop' ? 'counter' : does === null || does === 'hold' || does === 'seize' ? 'aim' : does, n: '' };
}

/** What a card does to each of several it is aimed at, where that is not the same to all ("Return target permanent to its owner's hand. It deals 4 damage to any
 *  target"): one of its sentences each. Empty for all others. */
export function aimsOf(card: Card | undefined): { does: Does; n: string }[] {
  const each = (card?.text ?? '').split(/(?<=\.)\s+|\n/).filter((said) => /\btarget\b/.test(said)).map((text) => doesOf({ id: '', kind: 'ability', name: '', by: 'you', card: null, text, targets: [''], x: null } as unknown as Item, undefined));
  return new Set(each.map(({ does }) => does)).size > 1 ? each : [];
}
