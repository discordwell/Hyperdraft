// The colour of her: a painted arm keeps its own shade and takes the colours of her body, dark hide where it leaves her and pale skin at the hand. The two tones are in the table of her body (`flank.ts`) and nowhere else (asked for so, 2026-12-23).
import type { Painting } from './softly.ts';
export type Colour = readonly [number, number, number];
export type Tones = { readonly dark: Colour; readonly pale: Colour; /** What an arm in ink is at its wrist, where that is not hers. */ readonly wrist?: Colour };

/** What is the usual colour of a painted arm, in the light. */
export function usualOf(dots: Uint8ClampedArray): Colour {
  const all: number[][] = [[], [], []]; for (let i = 0; i < dots.length; i += 4 * 7) if (dots[i + 3]! > 240) for (const n of [0, 1, 2] as const) all[n]!.push(dots[i + n]!);
  const at = (n: 0 | 1 | 2): number => { const q = all[n]!.sort((a, b) => a - b); return Math.max(1, q[Math.floor(q.length * 0.55)] ?? 255) / 255; }; return [at(0), at(1), at(2)];
}
/** By how much each colour of such an arm is more or less, so that its usual one is this. */
export const towards = (usual: Colour, tone: Colour): Colour => [tone[0] / usual[0], tone[1] / usual[1], tone[2] / usual[2]];
/** A whole picture in her colours: `dark` says for each of its dots how much of the hide is there, 0 to 1. */
export function inHide(picture: Painting, tones: Tones, dark: (x: number, y: number) => number): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!; c.width = picture.width; c.height = picture.height; g.drawImage(picture, 0, 0);
  const all = g.getImageData(0, 0, c.width, c.height), dots = all.data, usual = usualOf(dots), a = towards(usual, tones.pale), b = towards(usual, tones.dark);
  for (let i = 0; i < dots.length; i += 4) if (dots[i + 3]! > 0) { const k = dark((i / 4) % c.width, Math.floor(i / 4 / c.width)); for (const n of [0, 1, 2] as const) dots[i + n] = dots[i + n]! * (a[n] + (b[n] - a[n]) * k); }
  g.putImageData(all, 0, 0); return c;
}
/** A painted hand in the colour of her skin, and what it holds as it was: only what is skin is changed (asked for so, 2026-12-23). `bare`: there is nothing in it, so that a browner skin is hers as well and only what is pale, green or a full red keeps its colour; half tinted, one hand in the row was grey (asked for so, 2026-12-24). */
export function inSkin(picture: Painting, tone: Colour, bare = false): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!; c.width = picture.width; c.height = picture.height; g.drawImage(picture, 0, 0);
  const all = g.getImageData(0, 0, c.width, c.height), dots = all.data, skin = (i: number): number => { const r = dots[i]!, most = Math.max(1, r); if (r < dots[i + 2]!) return 0; const red = (r - dots[i + 1]!) / most; return Math.max(0, bare ? Math.min(1, (red - 0.2) / 0.04, (0.56 - red) / 0.08) : Math.min(1, (red - 0.2) / 0.1)); };
  const its: number[] = []; for (let i = 0; i < dots.length; i += 4 * 5) if (dots[i + 3]! > 240 && skin(i) === 1) its.push(dots[i]!, dots[i + 1]!, dots[i + 2]!, 255); if (its.length < 400) return c;
  const by = towards(usualOf(new Uint8ClampedArray(its)), tone); for (let i = 0; i < dots.length; i += 4) if (dots[i + 3]! > 0) { const k = skin(i); if (k > 0) for (const n of [0, 1, 2] as const) dots[i + n] = dots[i + n]! * (1 + (by[n] - 1) * k); }
  g.putImageData(all, 0, 0); return c;
}
