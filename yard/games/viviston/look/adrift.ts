// She has died: her arms come loose about her, and what she still carried drifts out between her ribs, one container after another, and on into the black (asked for so, 2026-12-23).
// It is told by the time since the page stood, so it can be drawn at any moment of it; where nothing moves it is drawn as it is in the end.
import type { Arms, Cuff, Reach, Spot } from '../client/fight/arms-types.ts';
import { her } from '../client/her-layer.tsx';
import { onPage, type Painted, type Pose } from '../client/hold-hand.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { clamp, hash, layer, picture } from './art.ts';
import { type Crate, crateOf, paintCrate } from './crate.ts';
import { STRIP, wristIn } from './cuff.ts';
import { FLANK as F } from './flank.ts';

/** Where a container comes to be, in the window, and how long it is there. */
export type Berth = Spot & { readonly long: number };
/** ms: until the first of them goes, from one to the next at most, and all of them at most; until one is out between her ribs; and how slowly it comes to its place. */
const GOES = { first: 1100, each: 1500, all: 12_000, out: 2300, far: 6500 } as const;
export const leavesAt = (nth: number, many: number): number => GOES.first + nth * Math.min(GOES.each, GOES.all / Math.max(1, many));
/** Which of them goes when: from her stern on would be a queue. */
export const inTurn = (many: number): readonly number[] => Array.from({ length: many }, (_, i) => i).sort((a, b) => hash(`goes ${a}`) - hash(`goes ${b}`));

/** One of her arms as it floats: the painted hand it ends in, and what lies in that; where along her it grows, 0 her middle and 1 her length; where the hand comes to be, from her middle and in her lengths, and which way it points: 0 up, turning as a clock does, in radians. `under`: it trails below her. `other`: its picture is turned over. */
export type Float = { readonly src: string; readonly hand: Painted; readonly grows: number; readonly at: Spot; readonly way: number; readonly under: boolean; readonly other: boolean };
/** How high the picture of a hand is, in her lengths, for one of 620 dots; and how far its wrist gives way against the arm, in radians. */
export const HAND = 0.158;
const SLACK = 0.55;
/** ms until they float so, and from one to the next. */
const LOOSENS = 3600, NEXT = 170;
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

/** How far round her it is dark, in dots of her picture; how dark is told by drawing it more than once. */
const DARK = 46;
/** Her shape in the colour of the ground, soft at its edge: her arms come out of that and not out of a line (asked for so, 2026-12-23). At half her size. */
function darkOf(own: HTMLImageElement): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: F.w / 2 + 2 * DARK, height: F.h / 2 + 2 * DARK }), g = c.getContext('2d')!; /* as it is under the light of `.lk-limbs` */ g.shadowColor = '#16031b'; g.shadowBlur = DARK * 0.8; g.shadowOffsetX = 4000;
  for (let i = 0; i < 2; i++) g.drawImage(own, DARK - 4000, DARK, F.w / 2, F.h / 2); return c;
}
export type Told = { readonly boxes: number; readonly racks: number; readonly arms: readonly Float[]; readonly ends: readonly Berth[] };
/** `behind` her are her arms and `before` her the containers. `out`: so many of them have left her. */
export function adrift(behind: HTMLElement, before: HTMLElement, makeArms: (host: HTMLElement) => Arms, { calm, pace, out }: { readonly calm: boolean; readonly pace: number; out(many: number): void }): { tell(told: Told): void; dispose(): void } {
  const arms = makeArms(behind), [palms, q] = layer(behind), [canvas, g] = layer(before), hands = new Map<string, HTMLImageElement>();
  let told: Told | null = null, crates: readonly Crate[] | null = null, ribs: HTMLImageElement | null = null, dark: HTMLCanvasElement | null = null, frame = 0, size = '', from: number | null = null, gone = -1, drawn = '', over = false;
  void Promise.all([picture(F.picture), ...[0, 1, 2, 3, 4, 5].map((n) => picture(`box-${n}`))]).then(([own, ...boxes]) => { if (over) return; ribs = own!; dark = darkOf(own!); crates = boxes.map(crateOf); });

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
  const handOf = (src: string): HTMLImageElement => { let im = hands.get(src); if (im === undefined) { im = new Image(); im.src = src; hands.set(src, im); } return im; };
  /** Whether all of them could be drawn. */
  function limbs(t: number, sec: number, on: Laid, all: readonly Float[]): boolean {
    const long = F.w * on.k, d = palms.width / innerWidth, reaches: Reach[] = []; q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, innerWidth, innerHeight); q.imageSmoothingQuality = 'high'; let whole = true;
    all.forEach(({ src, hand, grows, at, way, under, other }, i) => {
      const im = handOf(src), cuff = wristIn(im); if (cuff === null) { whole = false; return; }
      // Each at its own pace, and none ever quite still.
      const slow = (secs: number, by: number): number => (calm ? 0 : by * Math.sin((2 * Math.PI * sec) / (secs + 1.7 * i) + 2.4 * i)), loose = calm ? 1 : ease((t - i * NEXT) / LOOSENS), size = (HAND * long) / 620, side = at.x < grows ? -1 : 1;
      const root = on.at((0.5 + grows) * F.w, under ? F.h * 0.66 : F.h * 0.16), far = on.at((0.5 + at.x + slow(17, 0.007)) * F.w, F.h / 2 + (at.y + slow(12, 0.006)) * F.w), near = { x: root.x + side * 0.03 * long, y: root.y + (under ? 0.02 : -0.02) * long }, pose: Pose = { hand, at: { x: near.x + (far.x - near.x) * loose, y: near.y + (far.y - near.y) * Math.min(1, 1.12 * loose) }, turn: on.turn + way * (0.55 + 0.45 * loose) + slow(15, 0.06), size, other };
      const begins = onPage(pose, cuff.begins), ends = onPage(pose, cuff.whole), l = Math.max(1, Math.hypot(ends.x - begins.x, ends.y - begins.y)), half = [cuff.begins.half * size, cuff.whole.half * size] as const, x = (ends.x - begins.x) / l, y = (ends.y - begins.y) / l, wrist = { x: begins.x - 1.8 * half[0] * x, y: begins.y - 1.8 * half[0] * y };
      // The forearm comes to the wrist a little from the side, for nobody holds the hand up; and the arm leaves her as it grew, out of her back or her belly.
      const gap = Math.hypot(wrist.x - root.x, wrist.y - root.y), s = SLACK * (i % 2 === 0 ? 1 : 0.7) * Math.sin(-way) * (under ? -1 : 1), [fx, fy] = [x * Math.cos(s) - y * Math.sin(s), x * Math.sin(s) + y * Math.cos(s)], bent = { x: (wrist.x - 0.56 * gap * fx) * 0.62 + (root.x + 0.1 * side * gap) * 0.38, y: (wrist.y - 0.56 * gap * fy) * 0.62 + (root.y + (under ? 0.62 : -0.62) * gap) * 0.38 };
      // While the hand is still behind her the arm is straight, or its elbow would be seen under her before it.
      const elbow = { x: (root.x + wrist.x) / 2 * (1 - loose) + bent.x * loose, y: (root.y + wrist.y) / 2 * (1 - loose) + bent.y * loose };
      const shade: Cuff['shade'] = { of: cuff.strip, x: STRIP / 2, mid: cuff.whole.x, half: cuff.whole.half * (other ? -1 : 1) };
      reaches.push({ id: `loose${i}`, looks: 'plain', metal: false, root, palm: begins, on: null, size: half[0] * 1.7, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, cuff: { begins, whole: ends, half, elbow, shade, past: false, dim: 0, round: 9 } });
      q.save(); q.translate(pose.at.x, pose.at.y); q.rotate(pose.turn); q.scale(other ? -size : size, size); q.drawImage(im, -hand.pinch.x, -hand.pinch.y); q.restore();
    });
    if (dark !== null) { const o = on.at(0, 0.05 * F.h); q.save(); q.translate(o.x, o.y); q.rotate(on.turn); q.scale(on.k * 2, on.k * 2); q.drawImage(dark, -DARK, -DARK); q.restore(); }
    arms.draw(reaches, sec, calm); return whole;
  }
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); if (told === null || crates === null || ribs === null) return; const on = laid(); if (on === null || her()?.coming() === true) return; from ??= now; const t = calm || pace === 0 ? 1e7 : (now - from) / pace, sec = now / 1000;
    const as = `${innerWidth}x${innerHeight}`; if (as !== size) { size = as; const d = Math.min(2, Math.max(1, devicePixelRatio)); arms.size(innerWidth, innerHeight, d); for (const c of [canvas, palms]) { c.width = Math.round(innerWidth * d); c.height = Math.round(innerHeight * d); } drawn = ''; }
    // Where nothing moves one picture is enough.
    const key = calm ? JSON.stringify([size, on.k, on.at(0, 0), told]) : ''; if (calm && key === drawn) return; boxes(t, sec, on, told); drawn = limbs(t, sec, on, told.arms) && arms.there?.() !== false ? key : ''; if (arms.there?.() !== false) behind.dataset['stands'] = 'true';
  };
  frame = requestAnimationFrame(draw);
  return { tell(what) { told = what; }, dispose() { over = true; cancelAnimationFrame(frame); arms.dispose(); } };
}
