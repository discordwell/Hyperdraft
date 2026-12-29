/** What is lit in the house, from how things stand: the state of the board as colours for `Glow`. */
import deskMeta from './light/desk.json';
import phoneMeta from './light/phone.json';
import hallDeskMeta from './light/hallDesk.json';
import hallPhoneMeta from './light/hallPhone.json';
import type { Baked, Colour, Fittings, Lit } from './glow';
import { slotOf, type Rect, type Site } from './plan';
import { known, placesOf, type Scp } from './types';

const files = import.meta.glob<string>('./light/*.{webp,jpg}', { eager: true, query: '?url', import: 'default' });
const sheets = (name: string, meta: { max: number[]; depth: number; tall: number[] }): Baked => ({
  ...meta,
  lamps: Array.from({ length: Math.ceil(meta.max.length / 3) }, (_, i) => files[`./light/${name}-${i}.webp`]),
  colour: files[`./light/${name}-colour.webp`],
  shape: files[`./light/${name}-shape.jpg`],
});
export const bakedHouse = (phone: boolean): Baked => (phone ? sheets('phone', phoneMeta) : sheets('desk', deskMeta));
export const bakedHall = (phone: boolean): Baked => (phone ? sheets('hallPhone', hallPhoneMeta) : sheets('hallDesk', hallDeskMeta));

/** How bright a curtain is for the heat behind it. */
export const POWER = [0.1, 0.42, 0.8, 1.2, 1.5, 1.7];

export function fittings(s: Site): Fittings {
  const { house: h, phone } = s, half = (h.slots.length > 1 ? Math.abs(h.slots[0] - h.slots[1]) - h.slab : 0) / 2;
  const [cx0, cy0, cx1, cy1] = h.doors, shown = ([x0, y0, x1, y1]: Rect): Rect => [Math.max(x0, cx0), Math.max(y0, cy0), Math.min(x1, cx1 - 1), Math.min(y1, cy1 - 1)]; // past the picture of the doors it is black
  const slots = h.places.flatMap((_, p) => h.slots.map((_, i): Rect => {
    const [x0, y0, x1, y1] = slotOf(s, p, i), last = i === h.slots.length - 1;
    if (phone) return shown([x0 - half, y0 - 6, x1 + (last ? 8 : half), y1 + 2]);
    return shown([x0 - 10, y0 - (last ? 20 : half), x1 + 10, y1 + (i === 0 ? 14 : half)]);
  }));
  return { water: h.water, crop: h.doors, slots, places: h.places, holes: [...h.places, ...h.shafts, ...h.halls, h.boss, ...h.posts, h.gone, ...(h.deck ? [h.deck] : []), ...h.vault, h.drain] };
}

const hot = (p: number): Colour => [6.6 * p * p, 0.72 * p * p * p, 1.6 * p * p];

export interface Mood {
  /** Heat a previewed move would leave, by place. */
  heat?: (place: number) => number | null;
  /** The curtain that is drawn aside for a moment: they look behind it. */
  aside?: number | null;
  flame?: { x: number; y: number } | null;
  /** Doors that are being wrecked: what is left of them falls (`DoorSlab`). */
  wrecked?: readonly string[];
  /** Who has won, once that is seen: the house turns red behind the thieves, and goes dark over them. */
  won?: 'thieves' | 'guards' | null;
  /** The guards have won, and the last lamp has gone out (`Fallen`). */
  dark?: boolean;
  /** The cell the thieves have won with, until they are off: the only white light that is left. */
  robbed?: number | null;
}

export function houseLights(board: Scp, mood: Mood = {}): Lit {
  const thieves = board.you.side === 'thieves', places = placesOf(board), mine = board.active === 'you';
  const locks = mood.won === 'guards' && !thieves; // their own victory: they have made their round, and the monsters are lit
  const day = mood.won === 'guards' ? (mood.dark ? 0.13 : 0.8) : mood.flame ? 0.5 : mine === thieves ? 0.66 : 0.92; // a little dimmer than paper, and darker when the thieves are out
  const lamps: Colour[] = [[1.86 * day, 1.68 * day, 1.36 * day], [0.36, 0.46, 0.58], mine === thieves ? [2.0, 2.1, 1.75] : [3.7, 3.7, 3.0], [2.5, 2.2, 1.5]];
  const curtains: Lit['curtains'] = [[0, 0, 1, 0]], spill = [0];
  for (let p = 1; p < places.length; p++) {
    const cell = places[p], card = cell.card === null ? undefined : board.cards[cell.card], sees = known(card);
    const heat = mood.heat?.(p) ?? cell.heat, power = POWER[Math.max(0, Math.min(5, heat))];
    if (cell.card === null) {
      lamps.push(mood.robbed === p ? [3.4, 3.5, 3.1] : [0.05, 0.06, 0.07]);
      curtains.push([0, power, p, 0.06]);
      spill.push(0);
    } else {
      const shown = locks && sees && card.kind === 'monster';
      const cover = !sees ? 1 : shown ? 0 : mood.aside === p ? 0.04 : thieves ? 0.16 : 0.36;
      const h = hot(power), white: Colour = [2.0, 2.1, 2.0], much = sees ? 0.35 : 1;
      lamps.push([white[0] * (sees ? 1 : 0) + h[0] * much, white[1] * (sees ? 1 : 0) + h[1] * much, white[2] * (sees ? 1 : 0) + h[2] * much]);
      curtains.push([cover, Math.max(0.05, power), p, heat ? 0.07 : 0.24]);
      spill.push(heat ? power * (sees ? 0.45 : 1) : 0);
    }
  }
  lamps.push(mood.flame ? [0.8, 1.4, 1.5] : mine === thieves ? [1.9, 3.2, 3.35] : [0.72, 1.25, 1.4]);
  if (mood.dark) {
    lamps[1] = [0.13, 0.15, 0.19];
    if (!locks) lamps[2] = lamps[3] = [0.3, 0.04, 0.06];
    lamps[lamps.length - 1] = locks ? [0.2, 0.42, 0.5] : [2.7, 0.2, 0.3]; // over the water
  }
  if (mood.won === 'thieves') { // only the alarm is left; the water stays theirs
    const k = thieves ? 1 : 0.62;
    lamps[0] = [0.86 * k, 0.045 * k, 0.075 * k];
    lamps[1] = [0.2 * k, 0.025 * k, 0.04 * k];
    lamps[2] = lamps[3] = [0.9, 0.12, 0.16];
    lamps[lamps.length - 1] = thieves ? [0.95, 1.7, 1.8] : [0.5, 0.62, 0.7];
  }
  const doors: [number, number][] = places.flatMap((cell) => Array.from({ length: 3 }, (_, i): [number, number] => {
    const id = cell.doors[i];
    if (id === undefined || mood.wrecked?.includes(id)) return [0, 0];
    return board.cards[id]?.shut ? [1, 0] : [0, 1];
  }));
  return { lamps, doors, curtains, spill, flame: mood.flame ?? null, strips: [0, 2, lamps.length - 1], shift: mood.won === 'guards' ? mood.won : board.active, struck: mood.won === 'thieves' };
}

/** The corridor: before a shut door, before an open one, and when something is let out. */
export function hallLights(state: 'shut' | 'open' | 'last', heat: number): Lit {
  const p = POWER[Math.max(0, Math.min(5, heat))];
  if (state === 'shut') return { strips: [2], shift: state, lamps: [[0.1, 0.1, 0.1], [0.17, 0.2, 0.22], [3.3, 3.3, 2.7], [0, 0, 0], [3.2, 0.26, 0.62], [3.0, 0.12, 0.16]] };
  if (state === 'open') return { strips: [2], shift: state, lamps: [[0.1, 0.1, 0.1], [0.17, 0.2, 0.22], [2.5, 2.6, 2.2], [0.5, 0.16, 0.2], [0.4, 0.05, 0.1], [0, 0, 0]] };
  return { strips: [2], shift: state, lamps: [[0.08, 0.08, 0.08], [0.15, 0.18, 0.2], [1.7, 1.8, 1.55], [0.6 + 2.4 * p, 0.12 + 0.2 * p, 0.2 + 0.45 * p], [0, 0, 0], [0, 0, 0]] };
}
