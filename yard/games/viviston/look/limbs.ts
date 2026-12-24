// Her arms once she is dead, in one movement from the last blow to the last page (asked for so, 2026-12-23): the hands lose their hold and drift out, each with what it has; none is taken away and put back.
// Where she has arrived they are held up in the same way, in the light.
// The fight still draws them as they let go, along the same way (`at`), and goes dark; by then they are drawn here, behind her, and stay as the page changes under them. Where the last page is opened anew they float there already.
// They are of the one make she has (`jib.ts`), as thick and as large as in the fight for the size of her.
import type { Spot } from '../client/fight/arms-types.ts';
import { letsGo } from '../client/fight/ends.ts';
import { calm, her, under } from '../client/her-layer.tsx';
import { turned } from '../client/hold-hand.ts';
import { pace } from '../client/move/pace.ts';
import { clamp, layer } from './art.ts';
import { FLANK as F } from './flank.ts';
import { type Ends, handWith, TONES } from './high-arms.ts';
import { boom, jib, KNUCKLES } from './jib.ts';
import { LONG } from './stand.ts';

/** One of her arms as it floats, the first of them the nearest to her stern: the part in its hand; where the middle of its palm comes to be, from her middle and in her lengths, and which way the hand points: 0 up, turning as a clock does, in radians. `other`: its picture is turned over. `size`: 1 as in the fight, for the size of her. */
export type Float = { readonly part: string | null; readonly at: Spot; readonly way: number; readonly other: boolean; readonly size: number };
/** ms until a hand floats where it comes to be, and until it is held up there; and so long they are kept when no last page comes for them. */
const LOOSENS = 3400, RISES = 1700, KEPT = 12_000;
/** In dots of a page on which she is `LONG`: so deep behind her line an arm begins; and how long the last length of one is that is held up, at least and at most. */
const HIDDEN = 8, LAST = [28, 120] as const;
export const ease = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Her picture on the window now, however she lies: from a dot of it to there, and from there to a place on her in her lengths from her middle. */
export type Laid = { readonly k: number; readonly turn: number; at(x: number, y: number): Spot; on(p: Spot): Spot };
export function laid(): Laid | null {
  const bow = her()?.place('rib:0') ?? null, stern = her()?.place('rib:4') ?? null, { x: ax, y: ay } = F.wounds[0]!, { x: bx, y: by } = F.wounds[4]!;
  if (bow === null || stern === null) return null; const dx = bow.x - stern.x, dy = bow.y - stern.y, k = Math.hypot(dx, dy) / Math.hypot(ax - bx, ay - by), turn = Math.atan2(dy, dx) - Math.atan2(ay - by, ax - bx), c = k * Math.cos(turn), z = k * Math.sin(turn);
  return {
    k, turn, at: (x, y) => ({ x: bow.x + (x - ax) * c - (y - ay) * z, y: bow.y + (x - ax) * z + (y - ay) * c }),
    on: (p) => { const x = p.x - bow.x, y = p.y - bow.y; return { x: ((x * c + y * z) / (k * k) + ax) / F.w - 0.5, y: ((y * c - x * z) / (k * k) + ay - F.h / 2) / F.w }; },
  };
}
const seen = (on: Laid, { x, y }: Spot): Spot => on.at((0.5 + x) * F.w, F.h / 2 + y * F.w);

/** A hand as it lies on a page: a dot of its picture there. `long`: how long she is on it. */
export type Lies = (x: number, y: number) => Spot;
export function lies({ grip }: Ends, { size, other }: Float, palm: Spot, way: number, long: number): Lies {
  const s = (KNUCKLES * size * long) / LONG / grip.wide, aim = way - Math.PI / 2, c = Math.cos(aim) * s, z = Math.sin(aim) * s; return (x, y) => { const a = x - grip.palm[0], b = (y - grip.palm[1]) * (other ? -1 : 1); return { x: palm.x + c * a - z * b, y: palm.y + z * a + c * b }; };
}
/** The middle of what it has. */
export const middleOf = ({ grip: { keeps, palm } }: Ends, dot: Lies): Spot => (keeps === undefined ? dot(palm[0], palm[1]) : dot((keeps.heel[0] + keeps.tip[0]) / 2, (keeps.heel[1] + keeps.tip[1]) / 2));

/** An arm with no strength in it: one long soft bow from her to the hand, told at even steps. */
function slack(foot: Spot, out: Spot, end: Spot, into: Spot, unit: number): { readonly line: readonly Spot[]; readonly bend: number } {
  const gap = away(foot, end), a = { x: foot.x + out.x * 0.5 * gap, y: foot.y + out.y * 0.5 * gap }, b = { x: end.x - into.x * 0.42 * gap, y: end.y - into.y * 0.42 * gap }, fine = Array.from({ length: 81 }, (_, i): Spot => { const t = i / 80, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; return { x: p * foot.x + q * a.x + r * b.x + s * end.x, y: p * foot.y + q * a.y + r * b.y + s * end.y }; });
  const far = [0]; for (let i = 1; i < fine.length; i++) far.push(far[i - 1]! + away(fine[i]!, fine[i - 1]!)); const long = far.at(-1)!, n = Math.max(12, Math.min(120, Math.ceil(long / Math.max(1, 2.2 * unit)))); let i = 0;
  return { bend: n * 0.6, line: Array.from({ length: n + 1 }, (_, k) => { const at = (long * k) / n; while (i < fine.length - 2 && far[i + 1]! < at) i++; const u = (at - far[i]!) / Math.max(1e-6, far[i + 1]! - far[i]!); return { x: mix(fine[i]!.x, fine[i + 1]!.x, u), y: mix(fine[i]!.y, fine[i + 1]!.y, u) }; }) };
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
export function leaving(won: boolean, floats: (keeps: Made['keeps']) => readonly Float[]): Limbs {
  going?.dispose(); const it = (going = made(won, floats)); it.tell(floats(null)); setTimeout(() => { if (going === it) { going = null; it.dispose(); } }, KEPT); return it;
}
/** On the last page. */
export function limbsNow(won: boolean): Limbs { const it = going ?? made(won, null); going = null; it.lies(); return it; }
/** How a hand is that has nothing. */
export const bareOf = (won: boolean) => (won ? 'bare-open' : 'hand-rest') as 'bare-open' | 'hand-rest';

function made(won: boolean, ends: Parameters<typeof leaving>[1] | null): Made {
  const still = calm(), host = Object.assign(document.createElement('div'), { className: 'lk-limbs' }); if (won) host.dataset['won'] = 'true'; if (ends !== null) host.dataset['ends'] = 'true'; under().hold.append(host);
  const [sheet, q] = layer(host), hands = new Map<string, Ends | null>(), things = new Map<number, Spot>(), all = (won ? RISES : LOOSENS) * pace();
  let floats: readonly Float[] = [], keeps: Made['keeps'] = null, from: readonly Spot[] = [], since: number | null = null, frame = 0, size = '', drawn = '', whole = false, last = false;
  const handOf = (part: string | null): Ends | null => { const name = part ?? '', it = hands.get(name); if (it === undefined) { hands.set(name, null); void handWith(part, bareOf(won)).then((hand) => hands.set(name, hand), (e: unknown) => console.warn('her hand did not come', e)); } return it ?? null; };
  /** How far the nth has come, 0 to 1. */
  const come = (n: number, now: number): number => (since === null || still || all === 0 ? 1 : ease((now - since - 1000 * letsGo(n, floats.length)) / all));
  /** The middle of its palm, on her. */
  const palmOf = (f: Float, n: number, u: number): Spot => { const a = from[n]; return a === undefined || u >= 1 ? f.at : { x: mix(a.x, f.at.x, u), y: mix(a.y, f.at.y, u) }; };

  /** Whether all of them could be drawn. */
  function draws(now: number, on: Laid): boolean {
    const sec = now / 1000, long = F.w * on.k, d = sheet.width / innerWidth, its = floats.map(({ part }) => handOf(part)); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, sheet.width, sheet.height); q.imageSmoothingQuality = 'high';
    if (its.includes(null)) return false;
    floats.forEach((f, i) => {
      const hand = its[i]!, { grip } = hand, u = come(i, now), a = from[i], unit = (f.size * long) / LONG, palm = palmOf(f, i, u);
      // Each at its own pace, and none ever quite still.
      const slow = (secs: number, by: number): number => (still ? 0 : u * by * Math.sin((2 * Math.PI * sec) / (secs + 1.7 * i) + 2.4 * i)), mid = seen(on, { x: palm.x + slow(17, 0.007), y: palm.y + slow(12, 0.006) });
      // It grows out of the side of her that its hand is on: on its way from the one to the other it is behind her.
      const low = palm.y > 0, side = low ? 'under' : 'arm', foot = her()?.place(`${side}:${i}/${floats.length}`) ?? on.at(F.w / 2, F.h / 2), near = her()?.place(`${side}:${i + 0.2}/${floats.length}`) ?? foot, slope = near.x === foot.x ? 0 : (near.y - foot.y) / (near.x - foot.x), k = (low ? 1 : -1) / Math.hypot(1, slope), out = { x: -slope * k, y: k }, root = { x: foot.x - out.x * HIDDEN * unit, y: foot.y - out.y * HIDDEN * unit };
      // As it leaves her one that hung hangs, and any other points away from where its arm grows; it turns to its own way as it goes.
      const first = a === undefined ? f.way : a.y > 0 ? Math.PI : Math.atan2(mid.x - foot.x, foot.y - mid.y) - on.turn, dot = lies(hand, f, mid, on.turn + turned(first, f.way, ease(1.25 * u)) + slow(15, 0.06), long);
      const begins = dot(grip.wrist[0], grip.wrist[1]), end = dot(grip.whole[0], grip.whole[1]), l = away(begins, end) || 1, into = { x: (end.x - begins.x) / l, y: (end.y - begins.y) / l };
      const { line, bend } = won ? boom(root, out, end, into, Math.max(LAST[0] * unit, Math.min(LAST[1] * unit, 0.36 * away(root, end))), unit) : slack(root, out, end, into, unit), leaves = Math.max(0, line.findIndex((p) => (p.x - foot.x) * out.x + (p.y - foot.y) * out.y > 0));
      jib(q, d, { line, bend, from: leaves, unit, her: (x) => foot.y + (x - foot.x) * slope, tones: TONES, hand: f.other ? hand.tones.toReversed() : hand.tones, light: 1, spent: 0 });
      const o = dot(0, 0), x = dot(1, 0), y = dot(0, 1); q.setTransform(d * (x.x - o.x), d * (x.y - o.y), d * (y.x - o.x), d * (y.y - o.y), d * o.x, d * o.y); q.drawImage(hand.c, 0, 0); things.set(i, middleOf(hand, dot));
    });
    return true;
  }
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); if (floats.length === 0 || (ends !== null && since === null && !last)) return; const on = laid(); if (on === null || her()?.coming() === true) return;
    const as = `${innerWidth}x${innerHeight}`; if (as !== size) { size = as; const d = Math.min(2, Math.max(1, devicePixelRatio)); sheet.width = Math.round(innerWidth * d); sheet.height = Math.round(innerHeight * d); drawn = ''; }
    // Where nothing moves one picture is enough.
    const key = still ? JSON.stringify([size, on.k, on.at(0, 0), floats]) : ''; if (still && key === drawn) return; const there = draws(now, on); drawn = there ? key : ''; if (there) { whole = true; host.dataset['stands'] = 'true'; }
  };
  frame = requestAnimationFrame(draw);
  return {
    get keeps() { return keeps; },
    tell(what) { floats = what; for (const f of what) handOf(f.part); },
    goes(at) { const on = laid(); keeps = at.map((a) => a.part); if (ends !== null) this.tell(ends(keeps)); if (on === null || still) return; from = at.map(on.on); since = performance.now(); host.dataset['goes'] = 'true'; },
    at(n) { const f = floats[n]; if (since === null || from[n] === undefined || f === undefined) return null; const on = laid(); return on === null ? null : seen(on, palmOf(f, n, come(n, performance.now()))); },
    thing: (i) => things.get(i) ?? null, stands: () => whole,
    // The page may turn before the fight has let them go: then they are out there already.
    lies() { last = true; host.dataset['lies'] = 'true'; },
    dispose() { cancelAnimationFrame(frame); host.remove(); },
  };
}
