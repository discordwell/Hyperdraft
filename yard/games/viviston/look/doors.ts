// The doors over her back: ten leaves of steel, two over each bay. Open they stand on the posts, shut they are her armour. As a fight begins they fall shut one after another from her head to her tail,
// and the last is the lock; when it is won they rise again from her tail to her head (asked for so, 2026-12-23). In dots of her picture.
import { clamp } from './art.ts';

type Cut = { /** where it is on the sheet: left, top, how wide and how high */ readonly cut: readonly [number, number, number, number] };
type Lies = Cut & { /** its left top corner on her */ readonly at: readonly [number, number] };
/** `flat`: the leaves as they lie when they are shut, from her tail on, where each turns, and to which side it falls, 1 towards her head. `still`: what lies between them and does not move. `upright`: a leaf that stands, one that falls towards her head and one that falls towards her tail, and where it turns. `lean`: so many degrees it leans over then. */
export type Doors = { /** a file of `art/` */ readonly picture: string; readonly lean: number; readonly flat: readonly (Lies & { readonly hinge: readonly [number, number]; readonly way: number })[]; readonly still: readonly Lies[]; readonly upright: readonly (Cut & { readonly hinge: readonly [number, number] })[] };

/** From one leaf to the next, how long one is on its way, and all of them, in seconds. Each is heard as it comes to rest (`sound.doors`), the first of them `EACH` after the sound begins. */
const EACH = 0.05, FALLS = 0.14, LEAVES = 10;
export const RUNS = (LEAVES - 1) * EACH + FALLS, HEARD = FALLS - EACH;
/** How far each leaf is shut, from her tail on, so many seconds after they began to shut, or to open: 0 it stands, 1 it lies. */
export const shutAt = (shuts: boolean, t: number): readonly number[] => Array.from({ length: LEAVES }, (_, i) => { const u = clamp((t - EACH * (shuts ? LEAVES - 1 - i : i)) / FALLS); return shuts ? /* it falls */ u ** 2.2 : (1 - u) ** 1.8; });
/** The knock through her as the last one falls: how many pixels she goes down, so many seconds after they began to shut. */
export const knock = (t: number): number => { const age = t - RUNS; return age < 0 || age > 0.6 ? 0 : 4.5 * Math.exp(-age * 9) * Math.sin(age * 26); };

/** Draws them, each so far shut. */
export function doors(g: CanvasRenderingContext2D, sheet: CanvasImageSource, { flat, still, upright, lean }: Doors, shut: readonly number[]): void {
  const lies = ({ cut: [x, y, w, h], at }: Lies, how: number): void => { if (how <= 0) return; g.globalAlpha = Math.min(1, how); g.drawImage(sheet, x, y, w, h, at[0], at[1], w, h); g.globalAlpha = 1; };
  // What lies between two leaves comes with the nearest of them.
  for (const q of still) { const mid = q.at[0] + q.cut[2] / 2, near = flat.reduce((a, b, i) => (Math.abs(b.hinge[0] - mid) < Math.abs(flat[a]!.hinge[0] - mid) ? i : a), 0); lies(q, (shut[near] ?? 0) * 1.5 - 0.5); }
  flat.forEach((q, i) => {
    const how = shut[i] ?? 0, [hx, hy] = q.hinge, stands = upright[q.way > 0 ? 0 : 1]!, [x, y, w, h] = stands.cut;
    if (how < 1) {
      // It turns until it points along her back, and shows more of its face the further it is down.
      const end = [q.way > 0 ? q.at[0] + q.cut[2] : q.at[0], q.at[1] + q.cut[3] * (q.way > 0 ? 0.42 : 0.58)] as const, down = Math.atan2(end[0] - hx, hy - end[1]), up = (q.way * lean * Math.PI) / 180;
      g.save(); g.translate(hx, hy); g.rotate(up + (down - up) * how); g.scale(1 + 0.35 * how, 1 + 0.12 * how); g.drawImage(sheet, x, y, w, h, -stands.hinge[0], -stands.hinge[1], w, h); g.restore();
    }
    lies(q, (how - 0.72) / 0.28);
  });
}
