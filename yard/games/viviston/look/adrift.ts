// She has died: her arms come loose about her, and what she still carried drifts out between her ribs, one container after another, and on into the black (asked for so, 2026-12-23).
// It is told by the time since the page stood, so it can be drawn at any moment of it; where nothing moves it is drawn as it is in the end.
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import { her } from '../client/her-layer.tsx';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { clamp, hash, layer, picture } from './art.ts';
import { type Crate, crateOf, paintCrate } from './crate.ts';
import { FLANK as F } from './flank.ts';
import { PALM, restsAt } from './rests.ts';

/** Where a container comes to be, in the window, and how long it is there. */
export type Berth = Spot & { readonly long: number };
/** ms: until the first of them goes, from one to the next at most, and all of them at most; until one is out between her ribs; and how slowly it comes to its place. */
const GOES = { first: 1100, each: 1500, all: 12_000, out: 2300, far: 6500 } as const;
export const leavesAt = (nth: number, many: number): number => GOES.first + nth * Math.min(GOES.each, GOES.all / Math.max(1, many));
/** Which of them goes when: from her stern on would be a queue. */
export const inTurn = (many: number): readonly number[] => Array.from({ length: many }, (_, i) => i).sort((a, b) => hash(`goes ${a}`) - hash(`goes ${b}`));

/** How her arms float, in lengths of hers from where each grows out of her to its palm, and which way the hand hangs from its wrist: 0 up, turning as a clock does, in degrees. Those by her stern fall to the left, the others to the right. */
const LOOSE = { left: [[-0.088, -0.052, -124], [-0.070, -0.082, -140], [-0.094, -0.066, -112]], right: [[0.078, -0.088, 132], [0.098, -0.050, 114], [0.084, -0.074, 146], [0.094, -0.062, 122]] } as const;
const looseOf = (i: number, many: number): readonly [number, number, number] => { const left = Math.round(many * 0.4), of = i < left ? LOOSE.left : LOOSE.right; return of[(i < left ? i : i - left) % of.length]!; };
/** ms until they float so. */
const LOOSENS = 3200;
const ease = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };

/** Her picture on the window now, however she lies: from a dot of it to there. */
type Laid = { readonly k: number; readonly turn: number; at(x: number, y: number): Spot };
function laid(): Laid | null {
  const bow = her()?.place('rib:0') ?? null, stern = her()?.place('rib:4') ?? null, [[ax, ay], , , , [bx, by]] = F.lanes as readonly (readonly [number, number])[] as readonly [readonly [number, number], unknown, unknown, unknown, readonly [number, number]];
  if (bow === null || stern === null) return null; const dx = bow.x - stern.x, dy = bow.y - stern.y, k = Math.hypot(dx, dy) / Math.hypot(ax - bx, ay - by), turn = Math.atan2(dy, dx) - Math.atan2(ay - by, ax - bx), c = k * Math.cos(turn), z = k * Math.sin(turn);
  return { k, turn, at: (x, y) => ({ x: bow.x + (x - ax) * c - (y - ay) * z, y: bow.y + (x - ax) * z + (y - ay) * c }) };
}
/** The openings between her ribs, by their middles, from the stern. */
const OPEN = (() => { const xs = F.lanes.map(([x]) => x).sort((a, b) => a - b), step = (xs.at(-1)! - xs[0]!) / (xs.length - 1); return Array.from({ length: 2 * xs.length }, (_, i) => xs[0]! - step / 4 + (i * step) / 2); })();

export type Told = { readonly boxes: number; readonly racks: number; readonly arms: number; readonly ends: readonly Berth[] };
/** `out`: so many of them have left her. */
export function adrift(host: HTMLElement, makeArms: (host: HTMLElement) => Arms, { calm, pace, out }: { readonly calm: boolean; readonly pace: number; out(many: number): void }): { tell(told: Told): void; dispose(): void } {
  const ground = document.createElement('div'); ground.className = 'lk-limbs'; host.append(ground); const arms = makeArms(ground), [canvas, g] = layer(host);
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
  function limbs(t: number, sec: number, on: Laid, many: number): void {
    const long = F.w * on.k, middle = on.at(F.w / 2, F.h / 2), loose = calm ? 1 : ease(t / LOOSENS), all: Reach[] = [];
    for (let i = 0; i < many; i++) {
      const rest = restsAt(i, many, middle.x, long); if (rest === null) continue; const [x, y, hangs] = looseOf(i, many), slow = (secs: number, by: number): number => (calm ? 0 : Math.sin((2 * Math.PI * sec) / secs + i * 1.9) * by * long);
      const to = { x: rest.root.x + x * long + slow(17, 0.006), y: rest.root.y + y * long + slow(13, 0.005) }, palm = { x: rest.palm.x + (to.x - rest.palm.x) * loose, y: rest.palm.y + (to.y - rest.palm.y) * loose };
      all.push({ id: `loose${i}`, looks: 'plain', metal: false, root: rest.root, out: rest.out, palm, on: null, size: PALM * long, shut: 0.3, tremble: 0, tired: 0, limp: Math.max(0.01, loose), lit: 0, wrist: ((90 + (hangs - 90) * loose) * Math.PI) / 180 + (calm ? 0 : 0.05 * Math.sin(sec / 2.7 + i)) });
    }
    arms.draw(all, sec, calm);
  }
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); if (told === null || crates === null || ribs === null) return; const on = laid(); if (on === null || her()?.coming() === true) return; from ??= now; const t = calm || pace === 0 ? 1e7 : (now - from) / pace, sec = now / 1000;
    const as = `${innerWidth}x${innerHeight}`; if (as !== size) { size = as; const d = Math.min(2, Math.max(1, devicePixelRatio)); arms.size(innerWidth, innerHeight, d); canvas.width = Math.round(innerWidth * d); canvas.height = Math.round(innerHeight * d); drawn = ''; }
    // Where nothing moves one picture is enough.
    const key = calm ? JSON.stringify([size, on.k, on.at(0, 0), told]) : ''; if (calm && key === drawn && arms.there?.() !== false) return; drawn = arms.there?.() === false ? '' : key; boxes(t, sec, on, told); limbs(t, sec, on, told.arms); host.dataset['stands'] = 'true';
  };
  frame = requestAnimationFrame(draw);
  return { tell(what) { told = what; }, dispose() { over = true; cancelAnimationFrame(frame); arms.dispose(); canvas.remove(); ground.remove(); } };
}
