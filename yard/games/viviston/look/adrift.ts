// She has died: what she still carried drifts out between her ribs, one container after another, and on into the black (asked for so, 2026-12-23).
// It is told by the time since the page stood, so it can be drawn at any moment of it; where nothing moves it is drawn as it is in the end.
import type { Spot } from '../client/fight/arms-types.ts';
import { her } from '../client/her-layer.tsx';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { clamp, hash, layer, picture } from './art.ts';
import { type Crate, crateOf, paintCrate } from './crate.ts';
import { FLANK as F } from './flank.ts';
import { type Laid, ease, laid } from './limbs.ts';

/** Where a container comes to be, in the window, and how long it is there. */
export type Berth = Spot & { readonly long: number };
/** ms: until the first of them goes, from one to the next at most, and all of them at most; until one is out between her ribs; and how slowly it comes to its place. */
const GOES = { first: 1100, each: 1500, all: 12_000, out: 2300, far: 6500 } as const;
export const leavesAt = (nth: number, many: number): number => GOES.first + nth * Math.min(GOES.each, GOES.all / Math.max(1, many));
/** Which of them goes when: from her stern on would be a queue. */
export const inTurn = (many: number): readonly number[] => Array.from({ length: many }, (_, i) => i).sort((a, b) => hash(`goes ${a}`) - hash(`goes ${b}`));


/** The openings between her ribs, by their middles, from the stern. */
const OPEN = (() => { const xs = F.lanes.map(([x]) => x).sort((a, b) => a - b), step = (xs.at(-1)! - xs[0]!) / (xs.length - 1); return Array.from({ length: 2 * xs.length }, (_, i) => xs[0]! - step / 4 + (i * step) / 2); })();

export type Told = { readonly boxes: number; readonly racks: number; readonly ends: readonly Berth[] };
/** `out`: so many of them have left her. */
export function adrift(host: HTMLElement, { calm, pace, out }: { readonly calm: boolean; readonly pace: number; out(many: number): void }): { tell(told: Told): void; dispose(): void } {
  const [canvas, g] = layer(host);
  let told: Told | null = null, crates: readonly Crate[] | null = null, ribs: HTMLImageElement | null = null, frame = 0, size = '', from: number | null = null, gone = -1, drawn = '', over = false;
  void Promise.all([picture(F.picture), ...[0, 1, 2, 3, 4, 5].map((n) => picture(`box-${n}`))]).then(([own, ...boxes]) => { if (over) return; ribs = own!; crates = boxes.map(crateOf); });

  function boxes(t: number, sec: number, on: Laid, { boxes: many, racks, ends }: Told): void {
    const d = canvas.width / innerWidth; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.imageSmoothingQuality = 'high'; const long = F.hold.w * on.k, free: (() => void)[] = []; let within = false, left = 0;
    inTurn(many).forEach((box, nth) => {
      const since = t - leavesAt(nth, many); if (since <= 0) return; left++;
      const { x, floor, up, across, h } = F.hold, rack = Math.floor((box * up * across) / Math.max(racks, up * across)), c = Math.min(across - 1, Math.floor(rack / up)), at = [x + (c + 0.5) * F.hold.w, floor - ((rack % up) + 0.5) * h] as const, own = (s: string): number => hash(`${s} ${box}`) - 0.5;
      const gap = OPEN.reduce((a, b) => (Math.abs(b - at[0]) < Math.abs(a - at[0]) ? b : a)), crate = crates![paintNumber(boxPaint(box, racks))] ?? crates![0]!, comes = ease(since / GOES.out), far = 1 - Math.exp(-Math.max(0, since - GOES.out * 0.72) / GOES.far), end = ends[nth] ?? { x: 0, y: 0, long };
      // It turns its end to the opening, for so it fits between two ribs, and tumbles on as it is out, slower and slower.
      const way = own('way') < 0 ? -1 : 1, mouth = on.at(at[0] + (gap - at[0]) * ease(comes * 1.25), at[1]), sway = calm ? 0 : sec, turned = { yaw: way * (1.38 * comes + far * (1.0 + 1.5 * own('yaw')) + 0.022 * sway * far), pitch: far * (0.55 + 1.3 * own('pitch')) + 0.013 * sway * far, roll: on.turn + far * 2.2 * own('roll') };
      const place = { x: mouth.x + (end.x - mouth.x) * far + 7 * far * Math.sin(sway / 7 + box), y: mouth.y + (end.y - mouth.y) * far + 6 * far * Math.sin(sway / 9 + 2 * box) }, large = long * 0.985 + (end.long - long) * far, lit = clamp(comes * 2 - 1);
      const put = (): void => paintCrate(g, crate, place.x, place.y, large, turned, lit, 0.16 + 0.10 * far); if (comes < 0.86) { within = true; put(); } else free.push(put);
    });
    // Those that are still in her are seen between her ribs only.
    if (within) { const o = on.at(0, 0); g.save(); g.globalCompositeOperation = 'destination-out'; g.translate(o.x, o.y); g.rotate(on.turn); g.scale(on.k, on.k); g.drawImage(ribs!, 0, 0, F.w, F.h); g.restore(); }
    for (const put of free) put(); if (left !== gone) { gone = left; out(left); }
  }
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); if (told === null || crates === null || ribs === null) return; const on = laid(); if (on === null || her()?.coming() === true) return; from ??= now; const t = calm || pace === 0 ? 1e7 : (now - from) / pace, sec = now / 1000;
    const as = `${innerWidth}x${innerHeight}`; if (as !== size) { size = as; const d = Math.min(2, Math.max(1, devicePixelRatio)); canvas.width = Math.round(innerWidth * d); canvas.height = Math.round(innerHeight * d); drawn = ''; }
    // Where nothing moves one picture is enough.
    const key = calm ? JSON.stringify([size, on.k, on.at(0, 0), told]) : ''; if (calm && key === drawn) return; boxes(t, sec, on, told); drawn = key;
  };
  frame = requestAnimationFrame(draw);
  return { tell(what) { told = what; }, dispose() { over = true; cancelAnimationFrame(frame); } };
}
