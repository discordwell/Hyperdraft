// What a part leaves of itself on her strip, its foot in her hide like a tooth in a gum, and what a bay becomes when three of them stand beside it (asked for so, 2026-12-23). In dots of her picture.
import type { Bay, Room } from './bays.ts';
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

/** A piece in its seat. `lit`: how brightly it is lit; `faint`: it is only thought of; `in` and `shut`: how far it has come in, and how far her hide has closed round its foot, 0 to 1 each. */
export type Piece = { readonly at: Room; readonly picture: HTMLImageElement; readonly hide: Hide; readonly lit: number; readonly faint: boolean; readonly in: number; readonly shut: number };
/** The lowest part of a piece is its foot, and her hide is over it. */
const FOOT = 0.2;
export function piece(g: CanvasRenderingContext2D, { at: { x, y, wide, high }, picture: im, hide, lit, faint, in: set, shut }: Piece): void {
  const open = 1 - shut, foot = y + high / 2, gum = foot - FOOT * high * (0.9 - 0.5 * open), a = wide * (0.44 + 0.07 * open), b = high * (0.075 + 0.05 * open), s = high / im.naturalHeight, w = im.naturalWidth * s, near = 1 + 0.5 * (1 - set);
  g.save(); if (faint) g.globalAlpha = 0.5;
  // The hollow it stands in, then the piece, then the near lip of her hide over its foot.
  g.fillStyle = 'rgba(58,18,40,.8)'; g.beginPath(); g.ellipse(x, gum, a, b, 0, 0, 7); g.fill();
  if (set > 0) { g.save(); g.globalAlpha *= Math.min(1, 3 * set); g.drawImage(im, x - (w * near) / 2, foot - high * near - 0.4 * high * (1 - set), w * near, high * near); g.restore(); }
  const lip = g.createLinearGradient(0, gum, 0, foot + 2); lip.addColorStop(0, hide[0]); lip.addColorStop(1, hide[1]);
  g.fillStyle = lip; g.beginPath(); g.ellipse(x, gum, a, b, 0, 0, Math.PI); g.quadraticCurveTo(x - a, foot + 3, x, foot + 3); g.quadraticCurveTo(x + a, foot + 3, x + a, gum); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,226,214,.75)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, gum + 0.8, a - 1, b, 0, 0.15, Math.PI - 0.15); g.stroke();
  if (lit > 0) { g.globalCompositeOperation = 'lighter'; const c = g.createRadialGradient(x, y, 3, x, y, high * 0.8); c.addColorStop(0, `rgba(255,206,130,${0.4 * lit})`); c.addColorStop(1, 'rgba(255,206,130,0)'); g.fillStyle = c; g.fillRect(x - high, y - high, 2 * high, 2 * high); }
  g.restore();
}

/** What stands behind a machine, by its people: the colours of their make. */
const PLATES: Readonly<Record<People, readonly [string, string]>> = { melk: ['#5b5a43', '#2f3029'], bitaxi: ['#cdbf9c', '#7f7560'], court: ['#17151f', '#07060b'], own: ['#8d4460', '#4a2038'] };
/** So much of the light is taken from what stands at the back. */
const DARK = 0.6;
const dark = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
function shaded(im: HTMLImageElement): HTMLCanvasElement {
  const had = dark.get(im); if (had !== undefined) return had;
  const c = document.createElement('canvas'), q = c.getContext('2d')!; c.width = im.naturalWidth; c.height = im.naturalHeight; q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(16,5,18,${DARK})`; q.fillRect(0, 0, c.width, c.height); dark.set(im, c); return c;
}
/** A bay that is a machine, until its own is painted: its three pieces large, one above the strip and one below it, and the third behind them, held from wall to wall by bands of her flesh. */
export type Machine = { readonly bay: Bay; readonly people: People; readonly pictures: readonly [HTMLImageElement, HTMLImageElement, HTMLImageElement]; readonly hides: readonly [Hide, Hide] };
export function machine(g: CanvasRenderingContext2D, { bay: { storeys: [low, high] }, people, pictures: [first, second, third], hides }: Machine): void {
  const top = high.y - high.high / 2, foot = low.y + low.high / 2, left = high.x - high.wide / 2, [light, deep] = PLATES[people], mid = (top + foot) / 2;
  const plate = g.createLinearGradient(left, top, left + high.wide, foot); plate.addColorStop(0, light); plate.addColorStop(1, deep);
  // Its back does not fill the bay: space is seen round it.
  g.fillStyle = plate; g.beginPath(); g.roundRect(left + 14, top + 10, high.wide - 28, foot - top - 16, 20); g.fill(); g.strokeStyle = people === 'court' ? 'rgba(214,232,255,.8)' : 'rgba(20,6,16,.6)'; g.lineWidth = people === 'court' ? 1.6 : 3; g.stroke();
  const tall = foot - top, broad = (third.naturalWidth / third.naturalHeight) * tall; g.save(); g.beginPath(); g.roundRect(left + 14, top + 10, high.wide - 28, foot - top - 16, 20); g.clip(); g.drawImage(shaded(third), high.x - broad / 2, mid - tall / 2, broad, tall); g.restore();
  ([[high, first, hides[0]], [low, second, hides[1]]] as const).forEach(([room, im, hide], up) => {
    const { x, y, wide, high: h } = room, bottom = y + h / 2, l = x - wide / 2 - 8, r = x + wide / 2 + 8, size = 0.96 * h, w = (im.naturalWidth / im.naturalHeight) * size, skin = g.createLinearGradient(0, bottom - 0.5 * h, 0, bottom + 4); hide.forEach((c, i) => skin.addColorStop(i / 2, c));
    // Two tendons from the walls to its back, the thing itself, and her flesh over its foot from wall to wall.
    g.strokeStyle = skin; g.lineCap = 'round'; for (const [from, way] of [[l, 1], [r, -1]] as const) for (const [at, thick] of [[0.24, 11], [0.52, 8]] as const) { g.lineWidth = thick; g.beginPath(); g.moveTo(from, bottom - h * (1 - at) + 10 * up); g.quadraticCurveTo(from + way * 0.22 * wide, bottom - h * (0.82 - at), x - way * 0.12 * w, bottom - h * (0.7 - 0.6 * at)); g.stroke(); }
    g.drawImage(im, x - w / 2, bottom - size, w, size);
    g.fillStyle = skin; g.beginPath(); g.moveTo(l, bottom - 0.46 * h); g.quadraticCurveTo(l + 0.2 * wide, bottom - 0.16 * h, x - 0.16 * wide, bottom - 0.15 * h); g.quadraticCurveTo(x, bottom - 0.08 * h, x + 0.16 * wide, bottom - 0.15 * h); g.quadraticCurveTo(r - 0.2 * wide, bottom - 0.16 * h, r, bottom - 0.46 * h); g.lineTo(r, bottom + 4); g.lineTo(l, bottom + 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,220,206,.55)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 0.16 * wide, bottom - 0.15 * h + 1); g.quadraticCurveTo(x, bottom - 0.08 * h + 1, x + 0.16 * wide, bottom - 0.15 * h + 1); g.stroke();
  });
}
