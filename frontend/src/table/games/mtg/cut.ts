/** Which part of a card's painting is woven, how large it stands, and which dyes a land gives. */
import type { Card } from '../../magic';
import { drawn, landColour } from '../../magic';
import type { Dye } from './cloth/dye';
import { hemmed } from './cloth/hem';
import { SHEET_W, type Cut } from './cloth/weave';
import outlines from './outlines.json';

const CUTS = Object.fromEntries(Object.entries(outlines as unknown as Record<string, Cut>).map(([name, cut]) => [name, cut.d ? { ...cut, d: hemmed(name, cut.d, SHEET_W) } : cut]));
/** A card nobody has drawn an outline for: its whole painting, in a round. */
const WHOLE: Cut = { tall: 178 };

export const cutOf = (card: Card | undefined): Cut => CUTS[card?.token ? `token:${card.name}` : card?.name ?? ''] ?? WHOLE;
export const paintingOf = (card: Card): string => `/api/pic/${drawn(card.art).split('/').map(encodeURIComponent).join('/')}`;

/** Counters make a creature larger, to a point. */
const grown = (card: Card | undefined) => 1 + Math.min(0.28, (card?.counters?.['+1/+1'] ?? 0) * 0.035);
export function sizeOf(card: Card | undefined): { w: number; h: number } {
  const cut = cutOf(card), g = grown(card);
  return { w: (cut.box ? (cut.tall * cut.box[2]) / cut.box[3] : cut.tall) * g, h: cut.tall * g };
}

export interface Heart { x: number; y: number; deep: number }
const hearts = new Map<string, Heart>();
/** Its breast: where a figure is broadest above its feet, in parts of its picture, and how far it is from there to its edge, as it stands. The middle of the picture of a lizard with a long tail, or of a woman
 *  who holds up a hand, is bare cloth, and every blow at her fell beside her (a filmer, 2026-12-29). */
export function heartOf(card: Card | undefined): Heart {
  const name = card?.token ? `token:${card.name}` : card?.name ?? '', { d, box } = (outlines as unknown as Record<string, Cut>)[name] ?? {}, high = sizeOf(card).h;
  if (!d || !box) return { x: 0.5, y: 0.45, deep: high * 0.4 };
  let heart = hearts.get(name);
  if (!heart) {
    const rings = d.split('Z').filter(Boolean).map((ring) => ring.slice(1).split('L').map((p) => p.trim().split(/[ ,]+/).map(Number))), edges = rings.flatMap((ring) => ring.map((p, i) => [p, ring[(i + 1) % ring.length]]));
    heart = { x: 0.5, y: 0.45, deep: 0 };
    for (let j = 4; j <= 18; j++) for (let i = 1; i < 30; i++) {
      const px = box[0] + (box[2] * i) / 30, py = box[1] + (box[3] * j) / 30;
      let within = false, near = Infinity;
      for (const [[ax, ay], [bx, by]] of edges) {
        if (ay > py !== by > py && px < ax + ((py - ay) / (by - ay)) * (bx - ax)) within = !within;
        const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
        near = Math.min(near, Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay)));
      }
      if (within && near / box[3] > heart.deep) heart = { x: i / 30, y: j / 30, deep: near / box[3] };
    }
    hearts.set(name, heart);
  }
  return { ...heart, deep: heart.deep * high };
}

/** The colours of each served deck, first the one it leans on. */
const DECKS: Record<string, Dye[]> = {
  mono_red_netdeck: ['R'], golgari_midrange_netdeck: ['B', 'G'], simic_ouroboroid_netdeck: ['G', 'U'], sc32_2026_02_03_1st_mono_green_landfall_netdeck: ['G'],
  sc32_2026_02_03_4th_izzet_lessons_netdeck: ['U', 'R'], sc64_2026_02_02_7th_ub_netdeck: ['U', 'B'], azorius_simulacrum_netdeck: ['W', 'U'], jeskai_control_netdeck: ['U', 'R', 'W'],
};
export const dyesOf = (deck: string): Dye[] => DECKS[deck] ?? ['C'];

/** The creature each served deck wins with, no two the same, and the side its painting has it look to. */
const CHAMPIONS: Record<string, [name: string, looks: 'left' | 'right']> = {
  mono_red_netdeck: ['Nova Hellkite', 'right'], golgari_midrange_netdeck: ['Sentinel of the Nameless City', 'right'], simic_ouroboroid_netdeck: ['Ouroboroid', 'right'], sc32_2026_02_03_1st_mono_green_landfall_netdeck: ['Mightform Harmonizer', 'right'],
  sc32_2026_02_03_4th_izzet_lessons_netdeck: ['Quantum Riddler', 'left'], sc64_2026_02_02_7th_ub_netdeck: ['Doomsday Excruciator', 'right'], azorius_simulacrum_netdeck: ['Marang River Regent', 'right'], jeskai_control_netdeck: ['The Unagi of Kyoshi Island', 'left'],
};
export const EVERY = Object.keys(CHAMPIONS);
export const championOf = (deck: string): { name: string; looks: 'left' | 'right'; flies: boolean } | null => {
  const [name, looks] = CHAMPIONS[deck] ?? [];
  return name && looks ? { name, looks, flies: !!CUTS[name]?.airy } : null;
};

/** The mana a land makes: its colours, 'C' where it is of none, and nothing for a land that makes none and is only given up for another one. */
export function manaOf(card: Card | undefined): Dye[] {
  const own = [...(card?.line ?? '').split(' '), card?.name].flatMap((word) => landColour(word) ?? []); // a Passage is of the type that was chosen for it
  if (own.length) return [...new Set(own)];
  const says = [...(card?.text ?? '').matchAll(/\bAdd ([^.]*)/g)].map((m) => m[1]).join(' '), dyes = (['W', 'U', 'B', 'R', 'G'] as const).filter((c) => says.includes(`{${c}}`));
  return dyes.length || (card?.text && !says) ? dyes : ['C'];
}
