// What a part leaves of itself on her strip, its foot in her hide like a tooth in a gum, and what a bay becomes when three of them stand beside it (asked for so, 2026-12-23). In dots of her picture.
import { BAYS, cubiclesOf, IN_BAY, isMachine } from '../rules/cubicles.ts';
import { has, hash, type Painting, url } from './art.ts';
import type { Room } from './bays.ts';
import { looseOf } from './parts.ts';
import { whenSharp } from './softly.ts';
import type { Hide } from './stow.ts';

/** Whose make a part is. Hers is all that is not named here. */
export type People = 'melk' | 'bitaxi' | 'court' | 'own';
const MADE: Readonly<Record<Exclude<People, 'own'>, readonly string[]>> = {
  melk: ['sorryGun', 'bootScraper', 'frontDoor', 'coldHands', 'coatHooks', 'goodBoots', 'bagOfBolts', 'tinOpener', 'letterbox', 'fishSlice', 'readingLamp', 'dogLead', 'jackInTheBox', 'stillTicking', 'captainsChair', 'goodSilver', 'paperweight', 'pileUp', 'cargoVise', 'keelhaul'],
  bitaxi: ['looseOne', 'hatStand', 'longNose', 'bigLoudOne', 'bilgePump', 'teaUrn', 'politeCough', 'convoyLine', 'burningGlass', 'inTow'],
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
const worn = new WeakMap<Painting, Map<string, HTMLCanvasElement>>();
function wornOf(im: Painting, seat: number, nth: number): HTMLCanvasElement {
  let its = worn.get(im); if (its === undefined) { worn.set(im, (its = new Map())); whenSharp(im, () => worn.delete(im)); } const key = `${seat} ${nth}`, had = its.get(key); if (had !== undefined) return had;
  const c = document.createElement('canvas'), w = (c.width = im.width), h = (c.height = im.height), g = c.getContext('2d', { willReadFrequently: true })!, any = (n: number, a: number, b: number): number => a + (b - a) * hash(`worn ${seat} ${n}`);
  g.drawImage(im, 0, 0); const dots = g.getImageData(0, 0, w, h).data, there = (x: number, y: number): boolean => dots[(Math.round(y) * w + Math.round(x)) * 4 + 3]! > 128;
  // The years come from one side and are gone before the other. Two that are equal never have the same.
  g.globalCompositeOperation = 'source-atop'; const from = any(1, 0, 1) < 0.5 ? 0 : h * 0.8, gone = g.createLinearGradient(any(2, 0, w), from, any(3, 0, w), from === 0 ? 0.72 * h : 0.1 * h), css = YEARS[(nth + 2) % YEARS.length]!; gone.addColorStop(0, css); gone.addColorStop(0.55, css); gone.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gone; g.fillRect(0, 0, w, h);
  // Two scratches down to the bare metal, a long one and a short one.
  g.lineCap = 'round'; const a = any(5, -1.1, 1.1), sx = any(6, 0.3, 0.7) * w, sy = any(7, 0.25, 0.65) * h; for (const [at, long, thick] of [[0, 0.42, 0.028], [0.09, 0.22, 0.02]] as const) { const cx = sx - Math.sin(a) * at * h, cy = sy + Math.cos(a) * at * h, dx = Math.cos(a) * long * 0.5 * h, dy = Math.sin(a) * long * 0.5 * h; for (const [ink, off] of [['rgba(14,4,16,.7)', 0.02], ['rgba(255,240,226,.95)', 0]] as const) { g.strokeStyle = ink; g.lineWidth = thick * h; g.beginPath(); g.moveTo(cx - dx, cy - dy + off * h); g.lineTo(cx + dx, cy + dy + off * h); g.stroke(); } }
  // And a piece is broken out of its edge.
  const y = any(8, 0.12, 0.5) * h, left = any(9, 0, 1) < 0.5, row = Array.from({ length: w }, (_, x) => (left ? x : w - 1 - x)), edge = row.find((x) => there(x, y)); if (edge !== undefined) { const way = left ? 1 : -1, r = 0.085 * h; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(edge - way * 4, y - r); g.lineTo(edge + way * 0.7 * r, y - 0.35 * r); g.lineTo(edge + way * r, y + 0.2 * r); g.lineTo(edge + way * 0.3 * r, y + 0.5 * r); g.lineTo(edge - way * 4, y + r); g.closePath(); g.fill(); }
  its.set(key, c); return c;
}

/** A piece in its seat. `hide`: her strip there; `lit`: how brightly it is lit; `faint`: it is only thought of; `in`: how far it has come to its seat, and `shut`: how far its foot has sunk in and her hide has closed over it, 0 to 1 each. */
export type Piece = { readonly at: Room; readonly picture: Painting; readonly hide: Hide; readonly lit: number; readonly faint: boolean; readonly in: number; readonly shut: number; readonly twin: Twin };
/** This one of its kind: its picture, and how it lies, turned about the middle of its foot. */
export type Lying = { readonly picture: Painting; readonly lies: (typeof LIES)[number] };
export const lying = (im: Painting, { nth, seat }: Twin): Lying => ({ picture: nth > 0 ? wornOf(im, seat, nth) : im, lies: LIES[nth % LIES.length]! });
/** The piece that a part leaves on her strip, as a picture. One that has none yet stands there as it lies without a hand, or is a knot. */
export const pieceOf = (find: string): string => pieceFile(find) ?? knot();
/** The file of it, for whoever sends for it; null: it is a knot. */
export const pieceFile = (find: string): string | null => (has(`seat-${find}`) ? url(`seat-${find}`) : looseOf(find));
/** The lowest part of a piece is its foot: it goes into her hide. */
export const FOOT = 0.2;
export function piece(g: CanvasRenderingContext2D, { at: { x, y, wide, high }, picture: im, hide, lit, faint, in: set, shut, twin }: Piece): void {
  const open = 1 - shut, foot = y + high / 2, gum = foot - FOOT * high, a = wide * (0.4 + 0.09 * open), b = high * (0.05 + 0.05 * open), s = high / im.height, w = im.width * s, near = 1 + 0.5 * (1 - set);
  g.save(); if (faint) g.globalAlpha = 0.5;
  // While it sinks in there is a hollow round it. What is under the line of her hide is not seen: no plate, no collar.
  if (open > 0.02) { g.fillStyle = `rgba(12,3,14,${0.75 * Math.min(1, 3 * open)})`; g.beginPath(); g.ellipse(x, gum, a, b, 0, 0, 7); g.fill(); }
  if (set > 0) {
    g.save(); g.globalAlpha *= Math.min(1, 3 * set); g.beginPath(); g.rect(x - 2 * high, y - 4 * high, 4 * high, gum - y + 4 * high); g.ellipse(x, gum, a, b, 0, 0, 7); g.clip();
    g.translate(x, foot - (FOOT * high + 0.3 * high * (1 - set)) * open); const { picture, lies } = lying(im, twin); g.rotate(lies.turn); g.scale(lies.way * lies.size, lies.size); g.drawImage(picture, -(w * near) / 2, -high * near, w * near, high * near); g.restore();
    // The hide is drawn up a little where it goes in, and takes the light.
    g.strokeStyle = hide[0]; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, gum - 0.4, a, b, 0, 0.12, Math.PI - 0.12); g.stroke();
  }
  if (lit > 0) { g.globalCompositeOperation = 'lighter'; const c = g.createRadialGradient(x, y, 3, x, y, high * 0.8); c.addColorStop(0, `rgba(255,206,130,${0.4 * lit})`); c.addColorStop(1, 'rgba(255,206,130,0)'); g.fillStyle = c; g.fillRect(x - high, y - high, 2 * high, 2 * high); }
  g.restore();
}

/** A painted machine: its picture over her strip and the one under it, and whether they are seen in a mirror. */
export type Machine = { readonly above: string; readonly below: string; readonly mirrored: boolean };
/** Each people has two. The first bay of theirs from her tail on has the first and the next the second; a third one has the first again, mirrored (asked for so, 2026-12-23). `nth`: how many bays of theirs come before it. */
export const machineIn = (whose: People, nth: number): Machine => { const name = `machine-${whose}-${(nth % 2) + 1}`; return { above: `${name}-above`, below: `${name}-below`, mirrored: nth % 4 > 1 }; };
/** A half of a bay that is a machine: which parts woke it, by their place among all that have a seat, whose it is, and its picture. */
export type Woken = { readonly bay: number; readonly low: boolean; readonly parts: readonly number[]; readonly whose: People; readonly picture: string; readonly mirrored: boolean };
/** All of them, from her tail to her bow, the upper half of each bay first. `finds`: what her parts are, by their seats. */
export function machinesOn(racks: number, finds: readonly string[]): readonly Woken[] {
  const all = cubiclesOf(racks, finds.length), had = new Map<string, number>();
  return Array.from({ length: BAYS }, (_, i) => BAYS - 1 - i).flatMap((bay) => [false, true].flatMap((low): Woken[] => {
    if (!isMachine(all, bay, low)) return []; const parts = [0, 1].flatMap((i) => { const c = all[bay * IN_BAY + (low ? 2 : 0) + i]!; return c.is === 'part' && c.part < finds.length ? [c.part] : []; });
    const whose = machineOf(parts.map((n) => finds[n]!)), nth = had.get(`${whose} ${low}`) ?? 0, { above, below, mirrored } = machineIn(whose, nth); had.set(`${whose} ${low}`, nth + 1); return [{ bay, low, parts, whose, picture: low ? below : above, mirrored }];
  }));
}
/** It goes on so many dots behind her walls, and is no more than so much higher for its width than it is painted. */
const ROUND = 3, TALL = 1.12;
/** In one half of a bay: over her strip it stands on the floor, and under that it is fast to the ceiling. */
export function painted(g: CanvasRenderingContext2D, { x, y, wide, high }: Room, im: Painting, { low, mirrored }: { readonly low: boolean; readonly mirrored: boolean }): void {
  const w = wide + 2 * ROUND, h = Math.min(high + 2 * ROUND, ((TALL * im.height) / im.width) * w); g.save(); g.translate(x, low ? y - high / 2 - ROUND : y + high / 2 + ROUND - h); if (mirrored) g.scale(-1, 1); g.drawImage(im, -w / 2, 0, w, h); g.restore();
}
