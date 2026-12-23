// Her arms once she is dead, in one movement from the last blow to the last page (asked for so, 2026-12-23): the hands lose their hold on her back, rise off it and drift out, each with what it has; none is taken away and put back.
// Where she has arrived they rise off it in the same way and are held up, in the light.
// The fight still draws them as they let go, along the same way (`at`), and goes dark; by then they are drawn here, behind her, and stay as the page changes under them. Where the last page is opened anew they float there already.
import type { Arms, Cuff, Reach, Spot } from '../client/fight/arms-types.ts';
import { letsGo } from '../client/fight/ends.ts';
import { calm, her, under } from '../client/her-layer.tsx';
import { onPage, type Painted, type Pose, turned } from '../client/hold-hand.ts';
import { pace } from '../client/move/pace.ts';
import { clamp, layer, picture } from './art.ts';
import { STRIP, wristIn } from './cuff.ts';
import { FLANK as F } from './flank.ts';

/** One of her arms as it floats: the painted hand it ends in, and what lies in that; where along her it grows, 0 her middle and 1 her length; where the hand comes to be, from her middle and in her lengths, and which way it points: 0 up, turning as a clock does, in radians. `under`: it trails below her. `other`: its picture is turned over. */
export type Float = { readonly src: string; readonly hand: Painted; readonly grows: number; readonly at: Spot; readonly way: number; readonly under: boolean; readonly other: boolean };
/** How high the picture of a hand is, in her lengths, for one of 620 dots; from the middle of its palm to that of the thing; and how far its wrist gives way against the arm, in radians. */
export const HAND = 0.158;
const PALM = 0.03, SLACK = 0.55;
/** ms until a hand floats where it comes to be, and until it is held up there; how far behind its hand an arm grows out of her back at rest (`rests.ts`), and the last place for that by her engines; and so long they are kept when no last page comes for them. */
const LOOSENS = 3400, RISES = 1700, BACK = 0.1245, STERN = -0.36, KEPT = 12_000;
export const ease = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Her picture on the window now, however she lies: from a dot of it to there, and from there to a place on her in her lengths from her middle. */
export type Laid = { readonly k: number; readonly turn: number; at(x: number, y: number): Spot; on(p: Spot): Spot };
export function laid(): Laid | null {
  const bow = her()?.place('rib:0') ?? null, stern = her()?.place('rib:4') ?? null, [[ax, ay], , , , [bx, by]] = F.lanes as readonly (readonly [number, number])[] as readonly [readonly [number, number], unknown, unknown, unknown, readonly [number, number]];
  if (bow === null || stern === null) return null; const dx = bow.x - stern.x, dy = bow.y - stern.y, k = Math.hypot(dx, dy) / Math.hypot(ax - bx, ay - by), turn = Math.atan2(dy, dx) - Math.atan2(ay - by, ax - bx), c = k * Math.cos(turn), z = k * Math.sin(turn);
  return {
    k, turn, at: (x, y) => ({ x: bow.x + (x - ax) * c - (y - ay) * z, y: bow.y + (x - ax) * z + (y - ay) * c }),
    on: (p) => { const x = p.x - bow.x, y = p.y - bow.y; return { x: ((x * c + y * z) / (k * k) + ax) / F.w - 0.5, y: ((y * c - x * z) / (k * k) + ay - F.h / 2) / F.w }; },
  };
}
const seen = (on: Laid, { x, y }: Spot): Spot => on.at((0.5 + x) * F.w, F.h / 2 + y * F.w);

/** How far round her it is dark, in dots of her picture; how dark is told by drawing it more than once. */
const DARK = 46;
/** Her shape in the colour of the ground, soft at its edge: her arms come out of that and not out of a line (asked for so, 2026-12-23). At half her size. */
function darkOf(own: HTMLImageElement): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: F.w / 2 + 2 * DARK, height: F.h / 2 + 2 * DARK }), g = c.getContext('2d')!; /* as it is under the light of `.lk-limbs` */ g.shadowColor = '#16031b'; g.shadowBlur = DARK * 0.8; g.shadowOffsetX = 4000;
  for (let i = 0; i < 2; i++) g.drawImage(own, DARK - 4000, DARK, F.w / 2, F.h / 2); return c;
}

export type Limbs = {
  tell(floats: readonly Float[]): void;
  /** Now they leave her, the hands from her stern to her bow being here in the window, each with the part it keeps. */ goes(from: readonly (Spot & { readonly part: string | null })[]): void;
  /** Where the middle of the nth of those hands is now. */ at(n: number): Spot | null;
  /** They are drawn, all of them. */ stands(): boolean;
  /** Where the thing in the hand of this one of `tell` is now. */ thing(i: number): Spot | null;
  dispose(): void;
};
/** Those of her whose run ends now, until the last page asks for them. */
let going: Made | null = null;
type Made = Limbs & { /** What her hands have kept, from her stern on. */ readonly keeps: readonly (string | null)[] | null; lies(): void };
/** What the hands have that are on their way to the last page; null: none are. */
export const keptBy = (): Made['keeps'] => going?.keeps ?? null;
export function leaving(makeArms: (host: HTMLElement) => Arms, won: boolean, floats: (keeps: Made['keeps']) => readonly Float[]): Limbs {
  going?.dispose(); const it = (going = made(makeArms, won, floats)); it.tell(floats(null)); setTimeout(() => { if (going === it) { going = null; it.dispose(); } }, KEPT); return it;
}
/** On the last page. */
export function limbsNow(makeArms: (host: HTMLElement) => Arms, won: boolean): Limbs { const it = going ?? made(makeArms, won, null); going = null; it.lies(); return it; }

function made(makeArms: (host: HTMLElement) => Arms, won: boolean, ends: Parameters<typeof leaving>[2] | null): Made {
  const still = calm(), host = Object.assign(document.createElement('div'), { className: 'lk-limbs' }); if (won) host.dataset['won'] = 'true'; if (ends !== null) host.dataset['ends'] = 'true'; under().hold.append(host);
  const arms = makeArms(host), [palms, q] = layer(host), hands = new Map<string, HTMLImageElement>(), things = new Map<number, Spot>(), all = (won ? RISES : LOOSENS) * pace(), slack = won ? 0.3 : SLACK;
  let floats: readonly Float[] = [], keeps: Made['keeps'] = null, from: readonly Spot[] = [], since: number | null = null, dark: HTMLCanvasElement | 'none' | null = won ? 'none' : null, frame = 0, size = '', drawn = '', over = false, whole = false;
  if (!won) void picture(F.picture).then((own) => { if (!over) dark = darkOf(own); });
  const handOf = (src: string): HTMLImageElement => { let im = hands.get(src); if (im === undefined) { im = new Image(); im.src = src; hands.set(src, im); } return im; };
  /** Which of the hands that leave her this one is: the nearest to her stern comes to be the nearest to her stern. */
  const rank = (i: number): number => floats.filter((f, j) => f.at.x < floats[i]!.at.x || (f.at.x === floats[i]!.at.x && j < i)).length;
  /** How far it has come, 0 to 1. */
  const come = (n: number, now: number): number => (since === null || still || all === 0 ? 1 : ease((now - since - 1000 * letsGo(n, floats.length)) / all));
  /** The middle of its palm, on her: up off her back first, and one that trails below her goes down behind her from there. */
  const palmOf = ({ at, way, under: below }: Float, n: number, u: number): Spot => {
    const to = { x: at.x - PALM * Math.sin(way), y: at.y + PALM * Math.cos(way) }, a = from[n]; if (a === undefined || u >= 1) return to;
    const by = { x: (a.x + to.x) / 2, y: below ? -0.27 : Math.min(a.y, to.y) - 0.02 }, v = 1 - u; return { x: v * v * a.x + 2 * v * u * by.x + u * u * to.x, y: v * v * a.y + 2 * v * u * by.y + u * u * to.y };
  };

  /** Whether all of them could be drawn. */
  function draws(now: number, on: Laid): boolean {
    const sec = now / 1000, long = F.w * on.k, d = palms.width / innerWidth, reaches: Reach[] = []; q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, innerWidth, innerHeight); q.imageSmoothingQuality = 'high'; let whole = true;
    floats.forEach((f, i) => {
      const { src, hand, at, under: below, other } = f, im = handOf(src), cuff = wristIn(im, hand); if (cuff === null) { whole = false; return; }
      const n = rank(i), u = come(n, now), a = from[n], size = (HAND * long) / 620, side = at.x < f.grows ? -1 : 1;
      // Each at its own pace, and none ever quite still.
      const slow = (secs: number, by: number): number => (still ? 0 : u * by * Math.sin((2 * Math.PI * sec) / (secs + 1.7 * i) + 2.4 * i));
      const grows = a === undefined ? f.grows : mix(Math.max(STERN, a.x - BACK), f.grows, u), root = on.at((0.5 + grows) * F.w, F.h * (below ? mix(0.16, 0.66, u) : 0.16)), palm = palmOf(f, n, u), mid = seen(on, { x: palm.x + slow(17, 0.007), y: palm.y + slow(12, 0.006) });
      // As it leaves her it points away from where its arm grows, and turns to its own way as it goes.
      const out = Math.atan2(palm.x - grows, -(palm.y + 0.09)), way = turned(out, f.way, ease(1.25 * u)), turn = on.turn + way + slow(15, 0.06), pose: Pose = { hand, at: { x: mid.x + PALM * long * Math.sin(turn), y: mid.y - PALM * long * Math.cos(turn) }, turn, size, other };
      things.set(i, pose.at); const begins = onPage(pose, cuff.begins), ends = onPage(pose, cuff.whole), l = Math.max(1, Math.hypot(ends.x - begins.x, ends.y - begins.y)), half = [cuff.begins.half * size, cuff.whole.half * size] as const, x = (ends.x - begins.x) / l, y = (ends.y - begins.y) / l, wrist = { x: begins.x - 1.8 * half[0] * x, y: begins.y - 1.8 * half[0] * y };
      // The forearm comes to the wrist a little from the side, for nobody holds the hand up; and the arm leaves her as it grew, out of her back or her belly.
      const gap = Math.hypot(wrist.x - root.x, wrist.y - root.y), s = slack * (i % 2 === 0 ? 1 : 0.7) * Math.sin(-way) * (below ? -1 : 1), [fx, fy] = [x * Math.cos(s) - y * Math.sin(s), x * Math.sin(s) + y * Math.cos(s)];
      const elbow = { x: mix(root.x + 0.1 * side * gap, wrist.x - 0.56 * gap * fx, 0.62), y: mix(root.y + (below ? mix(-0.62, 0.62, u) : -0.62) * gap, wrist.y - 0.56 * gap * fy, 0.62) };
      const shade: Cuff['shade'] = { of: cuff.strip, x: STRIP / 2, mid: cuff.whole.x, half: cuff.whole.half * (other ? -1 : 1) };
      reaches.push({ id: `loose${i}`, looks: 'plain', metal: false, root, palm: begins, on: null, size: half[0] * 1.7, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, cuff: { begins, whole: ends, half, elbow, shade, past: false, dim: 0, round: 9 } });
      q.save(); q.translate(pose.at.x, pose.at.y); q.rotate(pose.turn); q.scale(other ? -size : size, size); q.drawImage(im, -hand.pinch.x, -hand.pinch.y); q.restore();
    });
    if (dark !== null && dark !== 'none') { const o = on.at(0, 0.05 * F.h); q.save(); q.translate(o.x, o.y); q.rotate(on.turn); q.scale(on.k * 2, on.k * 2); q.drawImage(dark, -DARK, -DARK); q.restore(); }
    arms.draw(reaches, sec, still); return whole && dark !== null && arms.there?.() !== false;
  }
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); if (floats.length === 0 || (ends !== null && since === null)) return; const on = laid(); if (on === null || her()?.coming() === true) return;
    const as = `${innerWidth}x${innerHeight}`; if (as !== size) { size = as; const d = Math.min(2, Math.max(1, devicePixelRatio)); arms.size(innerWidth, innerHeight, d); palms.width = Math.round(innerWidth * d); palms.height = Math.round(innerHeight * d); drawn = ''; }
    // Where nothing moves one picture is enough.
    const key = still ? JSON.stringify([size, on.k, on.at(0, 0), floats]) : ''; if (still && key === drawn) return; const there = draws(now, on); drawn = there ? key : ''; if (there) { whole = true; host.dataset['stands'] = 'true'; }
  };
  frame = requestAnimationFrame(draw);
  return {
    get keeps() { return keeps; },
    tell(what) { floats = what; for (const f of what) handOf(f.src); },
    goes(at) { const on = laid(); keeps = at.map((a) => a.part); if (ends !== null) this.tell(ends(keeps)); if (on === null || still) return; from = at.map(on.on); since = performance.now(); host.dataset['goes'] = 'true'; },
    at(n) { if (since === null || from[n] === undefined) return null; const f = floats.find((_, j) => rank(j) === n), on = laid(); return f === undefined || on === null ? null : seen(on, palmOf(f, n, come(n, performance.now()))); },
    thing: (i) => things.get(i) ?? null, stands: () => whole,
    lies() { host.dataset['lies'] = 'true'; },
    dispose() { over = true; cancelAnimationFrame(frame); arms.dispose(); host.remove(); },
  };
}
