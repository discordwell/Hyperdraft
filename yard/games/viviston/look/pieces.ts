// What a part leaves of itself on her strip, its foot in her hide like a tooth in a gum, and what a bay becomes when three of them stand beside it (asked for so, 2026-12-23). In dots of her picture.
import { has, url } from './art.ts';
import type { Bay, Room } from './bays.ts';
import { looseOf } from './parts.ts';
import type { Hide } from './stow.ts';

/** Whose make a part is. Hers is all that is not named here. */
export type People = 'melk' | 'bitaxi' | 'court' | 'own';
const MADE: Readonly<Record<Exclude<People, 'own'>, readonly string[]>> = {
  melk: ['sorryGun', 'bootScraper', 'frontDoor', 'coldHands', 'coatHooks', 'goodBoots', 'bagOfBolts', 'tinOpener', 'letterbox', 'fishSlice', 'readingLamp', 'dogLead', 'jackInTheBox', 'stillTicking', 'captainsChair', 'goodSilver', 'paperweight'],
  bitaxi: ['looseOne', 'hatStand', 'longNose', 'bigLoudOne', 'bilgePump', 'teaUrn', 'politeCough'],
  court: ['doorstop', 'kettleLid', 'oneWithButtons', 'niceGun', 'sundayBest'],
};
export const peopleOf = (part: string): People => (Object.keys(MADE) as (keyof typeof MADE)[]).find((k) => MADE[k].includes(part)) ?? 'own';
/** Whose machine these pieces make: theirs of whom there are most, and of those with as many theirs who came last. */
export function machineOf(parts: readonly string[]): People {
  const all = parts.map(peopleOf), many = (p: People): number => all.filter((q) => q === p).length, most = Math.max(...all.map(many));
  return all.findLast((p) => many(p) === most) ?? 'own';
}

/** A piece in its seat. `hide`: her strip there; `lit`: how brightly it is lit; `faint`: it is only thought of; `in`: how far it has come to its seat, and `shut`: how far its foot has sunk in and her hide has closed over it, 0 to 1 each. */
export type Piece = { readonly at: Room; readonly picture: HTMLImageElement; readonly hide: Hide; readonly lit: number; readonly faint: boolean; readonly in: number; readonly shut: number };
/** The piece that a part leaves on her strip, as a picture. One that has none yet stands there as it lies without a hand. */
export const pieceOf = (find: string): string => (has(`seat-${find}`) ? url(`seat-${find}`) : looseOf(find) ?? url('crane-folded'));
/** The lowest part of a piece is its foot: it goes into her hide. */
export const FOOT = 0.2;
export function piece(g: CanvasRenderingContext2D, { at: { x, y, wide, high }, picture: im, hide, lit, faint, in: set, shut }: Piece): void {
  const open = 1 - shut, foot = y + high / 2, gum = foot - FOOT * high, a = wide * (0.4 + 0.09 * open), b = high * (0.05 + 0.05 * open), s = high / im.naturalHeight, w = im.naturalWidth * s, near = 1 + 0.5 * (1 - set);
  g.save(); if (faint) g.globalAlpha = 0.5;
  // While it sinks in there is a hollow round it. What is under the line of her hide is not seen: no plate, no collar.
  if (open > 0.02) { g.fillStyle = `rgba(12,3,14,${0.75 * Math.min(1, 3 * open)})`; g.beginPath(); g.ellipse(x, gum, a, b, 0, 0, 7); g.fill(); }
  if (set > 0) {
    g.save(); g.globalAlpha *= Math.min(1, 3 * set); g.beginPath(); g.rect(x - 2 * high, y - 4 * high, 4 * high, gum - y + 4 * high); g.ellipse(x, gum, a, b, 0, 0, 7); g.clip();
    g.drawImage(im, x - (w * near) / 2, foot - high * near - (FOOT * high + 0.3 * high * (1 - set)) * open, w * near, high * near); g.restore();
    // The hide is drawn up a little where it goes in, and takes the light.
    g.strokeStyle = hide[0]; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, gum - 0.4, a, b, 0, 0.12, Math.PI - 0.12); g.stroke();
  }
  if (lit > 0) { g.globalCompositeOperation = 'lighter'; const c = g.createRadialGradient(x, y, 3, x, y, high * 0.8); c.addColorStop(0, `rgba(255,206,130,${0.4 * lit})`); c.addColorStop(1, 'rgba(255,206,130,0)'); g.fillStyle = c; g.fillRect(x - high, y - high, 2 * high, 2 * high); }
  g.restore();
}

/** Which two of its three pieces are seen in a machine: of its own people first, and of those who came last. */
export const seenIn = (parts: readonly string[]): readonly [string, string] => { const whose = machineOf(parts), [a, b] = [...parts].reverse().sort((p, q) => +(peopleOf(q) === whose) - +(peopleOf(p) === whose)); return [a!, b!]; };
/** A bay that is a machine, until its own is painted: two of its pieces large, one over her strip and one under it, each held from wall to wall by her flesh. Space is seen round them. */
export type Machine = { readonly bay: Bay; readonly pictures: readonly [HTMLImageElement, HTMLImageElement]; readonly hides: readonly [Hide, Hide] };
export function machine(g: CanvasRenderingContext2D, { bay: { storeys: [low, high] }, pictures, hides }: Machine): void {
  [high, low].forEach(({ x, y, wide, high: h }, up) => {
    const im = pictures[up]!, hide = hides[up]!, bottom = y + h / 2, l = x - wide / 2 - 8, r = x + wide / 2 + 8, size = Math.min(0.98 * h, wide * 0.9), w = (im.naturalWidth / im.naturalHeight) * size, skin = g.createLinearGradient(0, bottom - 0.6 * h, 0, bottom + 4); hide.forEach((c, i) => skin.addColorStop(i / 2, c));
    // Tendons from both walls to its back, the thing itself, and her flesh over its foot from wall to wall.
    g.strokeStyle = skin; g.lineCap = 'round'; for (const [from, way] of [[l, 1], [r, -1]] as const) for (const [at, thick] of [[0.3, 11], [0.56, 8]] as const) { g.lineWidth = thick; g.beginPath(); g.moveTo(from, bottom - size * (0.95 - at)); g.quadraticCurveTo(from + way * 0.24 * wide, bottom - size * (0.78 - at), x - way * 0.12 * w, bottom - size * (0.72 - 0.6 * at)); g.stroke(); }
    g.drawImage(im, x - w / 2, bottom - size, w, size);
    g.fillStyle = skin; g.beginPath(); g.moveTo(l, bottom - 0.46 * size); g.quadraticCurveTo(l + 0.2 * wide, bottom - 0.16 * size, x - 0.16 * wide, bottom - 0.15 * size); g.quadraticCurveTo(x, bottom - 0.08 * size, x + 0.16 * wide, bottom - 0.15 * size); g.quadraticCurveTo(r - 0.2 * wide, bottom - 0.16 * size, r, bottom - 0.46 * size); g.lineTo(r, bottom + 4); g.lineTo(l, bottom + 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,220,206,.45)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 0.16 * wide, bottom - 0.15 * size + 1); g.quadraticCurveTo(x, bottom - 0.08 * size + 1, x + 0.16 * wide, bottom - 0.15 * size + 1); g.stroke();
  });
}

/** The two pictures of a painted machine, over her strip and under it. Each people has two of them: the first is for every other bay from her tail on, the second for those between (asked for so, 2026-12-23). */
export const paintedOf = (whose: People, nth: number): readonly [string, string] => { const name = `machine-${whose}-${(nth % 2) + 1}`; return [`${name}-above`, `${name}-below`]; };
/** Each is the whole opening of its storey, with so many of its own dots round it, that lie behind her walls. */
const ROUND = 18;
/** It stands on the floor over her strip, and hangs from the ceiling under it. */
export function painted(g: CanvasRenderingContext2D, { storeys: [low, high] }: Bay, [above, below]: readonly [HTMLImageElement, HTMLImageElement]): void {
  for (const [{ x, y, wide, high: h }, im, up] of [[high, above, true], [low, below, false]] as const) { const s = wide / (im.naturalWidth - 2 * ROUND), w = im.naturalWidth * s, t = im.naturalHeight * s; g.drawImage(im, x - w / 2, up ? y + h / 2 + ROUND * s - t : y - h / 2 - ROUND * s, w, t); }
}
