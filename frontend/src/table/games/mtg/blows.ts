/** How each creature strikes: how its body goes, and what its blow leaves on what it hits. */
import type { Card, Item } from '../../magic';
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
  'Beza, the Bounding Spring': ['leap', 'wave'], 'Lyra Dawnbringer': ['swoop', 'slash'], 'First-Time Flyer': ['swoop', 'wave'], 'Tolarian Terror': ['lash', 'bite'],
  'Dragonfly Swarm': ['swoop', 'sting'], Fish: ['lash', 'wave'], Robot: ['lunge', 'fist'], Otter: ['lash', 'wave'], Monk: ['leap', 'fist'], Treefolk: ['stand', 'thorn'], Demon: ['swoop', 'fire'],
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

/** Where a blow is felt in its time, and how the body gets there. `x`, `y`: from the one who strikes to the one struck. */
export function motion(way: Way, x: number, y: number): Keyframe[] {
  const at = (k: number, turn = 0, grow = 1, up = 0) => `translate(${x * k}px, ${y * k - up}px) rotate(${turn}deg) scale(${grow})`, lean = x < 0 ? -1 : 1;
  switch (way) {
    case 'leap': return [{ transform: at(0) }, { transform: at(-0.05, 0, 0.92), offset: 0.16 }, { transform: at(0.45, lean * 6, 1.16, 90), offset: 0.38 }, { transform: at(0.72, -lean * 3, 1.05), offset: 0.52, easing: 'ease-out' }, { transform: at(0.7), offset: 0.64 }, { transform: at(0) }];
    case 'swoop': return [{ transform: at(0) }, { transform: at(-0.12, -lean * 8, 1.05, 60), offset: 0.22 }, { transform: at(0.74, lean * 12, 1.12, 10), offset: 0.5, easing: 'ease-out' }, { transform: at(0.5, -lean * 6, 1.05, 70), offset: 0.74 }, { transform: at(0) }];
    case 'peck': return [{ transform: at(0) }, { transform: at(0.68, lean * 14), offset: 0.24 }, { transform: at(0.52, -lean * 4), offset: 0.36 }, { transform: at(0.7, lean * 16), offset: 0.48 }, { transform: at(0.54, -lean * 4), offset: 0.6 }, { transform: at(0.7, lean * 14), offset: 0.7 }, { transform: at(0) }];
    case 'lash': return [{ transform: at(0) }, { transform: at(-0.1, -lean * 16), offset: 0.26 }, { transform: at(0.6, lean * 24, 1.08), offset: 0.5, easing: 'ease-out' }, { transform: at(0.3, -lean * 6), offset: 0.7 }, { transform: at(0) }];
    case 'stand': return [{ transform: at(0) }, { transform: at(-0.05, -lean * 5, 1.02), offset: 0.26 }, { transform: at(0.1, lean * 6, 1.1), offset: 0.46, easing: 'ease-out' }, { transform: at(0.06), offset: 0.7 }, { transform: at(0) }];
    default: return [{ transform: at(0) }, { transform: at(-0.1, -lean * 5, 0.98), offset: 0.22 }, { transform: at(0.7, lean * 7, 1.08), offset: 0.48, easing: 'ease-out' }, { transform: at(0.62, lean * 3), offset: 0.6 }, { transform: at(0) }];
  }
}

/** What an item on the stack does to what it is aimed at, read from its words. */
export function doesOf(it: Item, card: Card | undefined): { does: Does; n: string } {
  const text = it.text || card?.text || '', hit = /deals? (\d+|X) damage/i.exec(text);
  if (hit) return { does: 'burn', n: hit[1] === 'X' ? String(it.x ?? 'X') : hit[1] };
  if (/counter target/i.test(text)) return { does: 'counter', n: '' };
  if (/destroy target|gets? -\d+\/-\d+|exile target/i.test(text)) return { does: 'kill', n: '' };
  if (/return target|to (its|their) owner's hand/i.test(text)) return { does: 'back', n: '' };
  const grow = /gets? \+(\d+)\/\+\d+/.exec(text);
  return grow ? { does: 'grow', n: `+${grow[1]}` } : { does: 'aim', n: '' };
}
