// The missile that hangs before her or lies in a hand of hers: one of those the Lurker has in its tube, cut short from the same picture (asked for so, 2026-12-23).
import type { Painting } from './softly.ts';
import { picture } from './art.ts';

/** In dots of its picture: its nose, so much of its body, and its engine. */
const PARTS = [[0, 80], [80, 146], [935, 71]] as const, LONG = 297, HIGH = 101;
let art: readonly [Painting, Painting] | null = null, asked = false;

/** Its middle here, its nose down, so long. `burns`: how much its engine burns, 0 to 1. False: its picture is not there yet. */
export function flying(g: CanvasRenderingContext2D, long: number, burns: number, now: number): boolean {
  if (art === null) { if (!asked) { asked = true; void Promise.all([picture('missile'), picture('fire')]).then((all) => { art = all; }).catch(() => { asked = false; }); } return false; }
  const [im, fire] = art, k = long / LONG, high = 64, f = burns * (0.9 + 0.16 * Math.sin(now * 23) + 0.1 * Math.sin(now * 41));
  g.save(); g.rotate(-Math.PI / 2); g.scale(k, k); g.translate(-LONG / 2, -HIGH / 2);
  if (f > 0.03) g.drawImage(fire, LONG - high / 6, (HIGH - high) / 2, (fire.width * 0.95 * f * high) / 60, high);
  let x = 0; for (const [from, wide] of PARTS) { g.drawImage(im, from, 0, wide, im.height, x, 0, wide + /* no seam */ 0.6, im.height); x += wide; }
  g.restore(); return true;
}

/** Pictures that are fetched as they are first asked for; null: it is not there yet. */
const fetched = new Map<string, Painting | null>();
function soon(name: string): Painting | null { if (!fetched.has(name)) { fetched.set(name, null); void picture(name).then((im) => { fetched.set(name, im); }).catch(() => { fetched.delete(name); }); } return fetched.get(name) ?? null; }
/** How high a planter is against how long it is said to be, and where its middle is in that. */
const POT = { high: 1.02, middle: 0.55 } as const;
/**
 * What the Shieldwall throws: in ink plates of armour, strapped together. In the old dress it is the Glasshouse, and throws this (asked for so, 2026-12-24): a piece of its floor with what grows there, a smooth half shell of its ivory, longer than deep, seamless, with no rim and no grooves,
 * and the root ball and its earth stand out of it. Its open side is turned to the hand that throws it back. Its middle here, its foot where a missile has its nose, so long. False: its picture is not there yet.
 */
export function planter(g: CanvasRenderingContext2D, long: number): boolean {
  const im = soon('planter'); void soon(BROKEN.name); if (im === null) return false; const high = POT.high * long, wide = (high * im.width) / im.height; g.drawImage(im, -wide / 2, -POT.middle * high, wide, high); return true;
}
type Bit = { /** On its sheet. */ readonly box: readonly [number, number, number, number]; /** Where its middle is in the whole one, and which way it flies off, in the sheet's dots, by the second. */ readonly at: readonly [number, number]; readonly goes: readonly [number, number]; /** How fast it turns; and when it comes off. */ readonly spins: number; readonly from: number };
/** Its picture in five pieces, on a sheet where it is so high. */
const BROKEN: { readonly name: string; readonly high: number; readonly behind: readonly Bit[]; readonly plant: Bit; readonly before: readonly Bit[] } = {
  name: 'planter-broken', high: 300,
  behind: [{ box: [241, 0, 118, 154], at: [-100, 18], goes: [-330, -130], spins: -1.5, from: 0.16 }, { box: [362, 0, 113, 134], at: [110, 0], goes: [300, -190], spins: 1.9, from: 0.26 }],
  plant: { box: [0, 0, 238, 273], at: [-14, -25], goes: [0, 0], spins: 0.35, from: 0 },
  before: [{ box: [478, 0, 162, 121], at: [-68, 72], goes: [-250, 190], spins: 1.3, from: 0 }, { box: [643, 0, 191, 132], at: [62, 52], goes: [270, 150], spins: -1.1, from: 0.08 }],
};
/** It breaks: the four pieces of its shell fly apart one by one, and what grew in it drifts on, its earth on its roots (asked for so, 2026-12-24). `t`: seconds since then, `drifts`: where the plant is by now, on the page. Its middle where it struck, turned as it lay. */
export function breaksApart(g: CanvasRenderingContext2D, long: number, t: number, drifts: { readonly x: number; readonly y: number }, turn: number): void {
  const im = soon(BROKEN.name); if (im === null) return; const k = (POT.high * long) / BROKEN.high;
  const lay = ({ box: [x, y, w, h], at: [a, b], goes: [c, e], spins, from }: Bit, along: { readonly x: number; readonly y: number }): void => { const u = Math.max(0, t - from), far = 0.35 * (1 - Math.exp(-6 * u)) + 0.65 * u; g.save(); g.translate(along.x, along.y); g.rotate(turn); g.scale(k, k); g.translate(a + c * far, b + e * far); g.rotate(spins * u); /* the ink dress has them finer */ const f = im.width / 834; g.drawImage(im, x * f, y * f, w * f, h * f, -w / 2, -h / 2, w, h); g.restore(); };
  // Until it comes off, a piece goes with the plant.
  const with_ = (b: Bit): { x: number; y: number } => { const u = Math.min(1, b.from / Math.max(t, 1e-3)); return { x: drifts.x * u, y: drifts.y * u }; };
  for (const b of BROKEN.behind) lay(b, with_(b)); lay(BROKEN.plant, drifts); for (const b of BROKEN.before) lay(b, with_(b));
}
