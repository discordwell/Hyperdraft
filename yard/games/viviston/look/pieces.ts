// What a part leaves of itself on her strip, its foot in her hide like a tooth in a gum, and what a bay becomes when three of them stand beside it (asked for so, 2026-12-23). In dots of her picture.
import { hash } from './art.ts';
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

let tied: string | null = null;
/** What stands for a part whose piece is not painted yet: a plain knot of her tendon, and never an arm, which was read as somebody's legs (asked for so, 2026-12-23). */
export function knot(): string {
  if (tied !== null) return tied;
  const c = document.createElement('canvas'); c.width = 240; c.height = 300; const g = c.getContext('2d')!, thick = 34;
  const strand = (all: readonly (readonly [number, number])[]): void => { for (const [css, wide, off, cap] of [['#54203a', thick + 8, 0, 'butt'], ['#b9577a', thick, 0, 'round'], ['#e48fa2', 0.62 * thick, -0.1 * thick, 'round'], ['#ffd3d3', 0.16 * thick, -0.24 * thick, 'round']] as const) { g.strokeStyle = css; g.lineWidth = wide; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of all) g.lineTo(x + off, y + off); g.stroke(); } };
  strand([[96, 306], [100, 262], [108, 220]]); strand([[150, 306], [143, 262], [132, 220]]);
  // Three loops through one another; where one goes over the next it is drawn last.
  const at = (t: number): readonly [number, number] => [120 + 33 * (Math.sin(t) + 2 * Math.sin(2 * t)), 122 - 33 * (Math.cos(t) - 2 * Math.cos(2 * t))], arc = (n: number): (readonly [number, number])[] => Array.from({ length: 25 }, (_, i) => at(((n + (i - 1) / 23) * Math.PI) / 3));
  for (const over of [0, 1]) for (let n = 0; n < 3; n++) strand(arc(2 * n + over));
  return (tied = c.toDataURL());
}

/** One of several that are equal: the second of a kind lies mirrored, the third is turned and a little smaller, the fourth both, and each is worn in its own way, always the same in the same seat (asked for so, 2026-12-23). `nth`: how many of its kind stand before it. */
export type Twin = { readonly nth: number; readonly seat: number };
const LIES = [{ way: 1, turn: 0, size: 1 }, { way: -1, turn: 0, size: 1 }, { way: 1, turn: 0.3, size: 0.92 }, { way: -1, turn: 0.3, size: 0.92 }] as const;
/** What the years have done to it: soot, rust, or bleached by the sun. */
const YEARS = ['rgba(18,8,22,.58)', 'rgba(150,62,30,.5)', 'rgba(236,222,206,.42)'] as const;
const worn = new Map<string, HTMLCanvasElement>();
function wornOf(im: HTMLImageElement, seat: number, nth: number): CanvasImageSource {
  const key = `${im.src} ${seat} ${nth}`, had = worn.get(key); if (had !== undefined) return had;
  const c = document.createElement('canvas'), w = (c.width = im.naturalWidth), h = (c.height = im.naturalHeight), g = c.getContext('2d')!, any = (n: number, a: number, b: number): number => a + (b - a) * hash(`worn ${seat} ${n}`);
  g.drawImage(im, 0, 0); const dots = g.getImageData(0, 0, w, h).data, there = (x: number, y: number): boolean => dots[(Math.round(y) * w + Math.round(x)) * 4 + 3]! > 128;
  // The years come from one side and are gone before the other. Two that are equal never have the same.
  g.globalCompositeOperation = 'source-atop'; const from = any(1, 0, 1) < 0.5 ? 0 : h * 0.8, gone = g.createLinearGradient(any(2, 0, w), from, any(3, 0, w), from === 0 ? 0.72 * h : 0.1 * h), css = YEARS[(nth + 2) % YEARS.length]!; gone.addColorStop(0, css); gone.addColorStop(0.55, css); gone.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gone; g.fillRect(0, 0, w, h);
  // Two scratches down to the bare metal, a long one and a short one.
  g.lineCap = 'round'; const a = any(5, -1.1, 1.1), sx = any(6, 0.3, 0.7) * w, sy = any(7, 0.25, 0.65) * h; for (const [at, long, thick] of [[0, 0.42, 0.028], [0.09, 0.22, 0.02]] as const) { const cx = sx - Math.sin(a) * at * h, cy = sy + Math.cos(a) * at * h, dx = Math.cos(a) * long * 0.5 * h, dy = Math.sin(a) * long * 0.5 * h; for (const [ink, off] of [['rgba(14,4,16,.7)', 0.02], ['rgba(255,240,226,.95)', 0]] as const) { g.strokeStyle = ink; g.lineWidth = thick * h; g.beginPath(); g.moveTo(cx - dx, cy - dy + off * h); g.lineTo(cx + dx, cy + dy + off * h); g.stroke(); } }
  // And a piece is broken out of its edge.
  const y = any(8, 0.12, 0.5) * h, left = any(9, 0, 1) < 0.5, row = Array.from({ length: w }, (_, x) => (left ? x : w - 1 - x)), edge = row.find((x) => there(x, y)); if (edge !== undefined) { const way = left ? 1 : -1, r = 0.085 * h; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(edge - way * 4, y - r); g.lineTo(edge + way * 0.7 * r, y - 0.35 * r); g.lineTo(edge + way * r, y + 0.2 * r); g.lineTo(edge + way * 0.3 * r, y + 0.5 * r); g.lineTo(edge - way * 4, y + r); g.closePath(); g.fill(); }
  worn.set(key, c); return c;
}

/** A piece in its seat. `hide`: her strip there; `lit`: how brightly it is lit; `faint`: it is only thought of; `in`: how far it has come to its seat, and `shut`: how far its foot has sunk in and her hide has closed over it, 0 to 1 each. */
export type Piece = { readonly at: Room; readonly picture: HTMLImageElement; readonly hide: Hide; readonly lit: number; readonly faint: boolean; readonly in: number; readonly shut: number; readonly twin: Twin };
/** The lowest part of a piece is its foot: it goes into her hide. */
const FOOT = 0.2;
export function piece(g: CanvasRenderingContext2D, { at: { x, y, wide, high }, picture: im, hide, lit, faint, in: set, shut, twin: { nth, seat } }: Piece): void {
  const open = 1 - shut, foot = y + high / 2, gum = foot - FOOT * high, a = wide * (0.4 + 0.09 * open), b = high * (0.05 + 0.05 * open), s = high / im.naturalHeight, w = im.naturalWidth * s, near = 1 + 0.5 * (1 - set);
  g.save(); if (faint) g.globalAlpha = 0.5;
  // While it sinks in there is a hollow round it. What is under the line of her hide is not seen: no plate, no collar.
  if (open > 0.02) { g.fillStyle = `rgba(12,3,14,${0.75 * Math.min(1, 3 * open)})`; g.beginPath(); g.ellipse(x, gum, a, b, 0, 0, 7); g.fill(); }
  if (set > 0) {
    g.save(); g.globalAlpha *= Math.min(1, 3 * set); g.beginPath(); g.rect(x - 2 * high, y - 4 * high, 4 * high, gum - y + 4 * high); g.ellipse(x, gum, a, b, 0, 0, 7); g.clip();
    g.translate(x, foot - (FOOT * high + 0.3 * high * (1 - set)) * open); const lies = LIES[nth % LIES.length]!; g.rotate(lies.turn); g.scale(lies.way * lies.size, lies.size); g.drawImage(nth > 0 ? wornOf(im, seat, nth) : im, -(w * near) / 2, -high * near, w * near, high * near); g.restore();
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

/** The two pictures of a painted machine, over her strip and under it. */
export type Pair = { readonly pictures: readonly [string, string]; readonly mirrored: boolean };
/** Each people has two machines: the first is for every other bay from her tail on, the second for those between. While only one of them is painted it stands in both, mirrored in the bays of the other. Null: none is. A new file needs no more than its name (asked for so, 2026-12-23). */
export function paintedOf(whose: People, nth: number, has: (picture: string) => boolean): Pair | null {
  for (const other of [0, 1]) { const name = `machine-${whose}-${((nth + other) % 2) + 1}`, pictures = [`${name}-above`, `${name}-below`] as const; if (pictures.every(has)) return { pictures, mirrored: other === 1 }; } return null;
}
/** Each is the whole opening of its storey, from wall to wall and from floor to ceiling, and goes on so many dots behind her walls. */
const ROUND = 3;
export function painted(g: CanvasRenderingContext2D, { storeys: [low, high] }: Bay, [above, below]: readonly [HTMLImageElement, HTMLImageElement], mirrored: boolean): void {
  for (const [{ x, y, wide, high: h }, im] of [[high, above], [low, below]] as const) { g.save(); g.translate(x, y); if (mirrored) g.scale(-1, 1); g.drawImage(im, -wide / 2 - ROUND, -h / 2 - ROUND, wide + 2 * ROUND, h + 2 * ROUND); g.restore(); }
}
