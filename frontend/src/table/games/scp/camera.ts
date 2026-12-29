/** The camera goes in through an opening: the shaft they went up, a door they got open. What it leaves grows past the edges
 *  of the screen, and what is behind the opening is seen in it from the first moment, small, and grows with it. */
import { still } from '../../kit/motion';
import { doorway, onBoard, placeWay, type Site } from './plan';

export interface Way {
  /** What stays where it is while everything grows away from it. */
  eye: { x: number; y: number };
  /** How large what is left behind has become at the end. */
  out: number;
  /** How small what lies behind is while it is still seen through the opening. */
  far: number;
  /** The opening in pixels of the board: as it stands at 0, all of the board at 1. */
  hole: (e: number) => { x: number; y: number; w: number; h: number };
  /** Whether what lies behind is seen there before anybody moves. */
  seen: boolean;
  ms: number;
}

/** From the house into the corridor of a place. The opening is narrow: it keeps its middle, and widens faster than the house grows. */
export function wayIn(s: Site, place: number): Way {
  const at = onBoard(s, placeWay(s, place)), [a, b] = [at.w / s.w, at.h / s.h], far = Math.max(a, b);
  const from = (c: number, size: number) => (c - far * (size / 2)) / (1 - far), eye = { x: from(at.x + at.w / 2, s.w), y: from(at.y + at.h / 2, s.h) };
  const hole = (e: number) => {
    const k = far ** (1 - e), w = s.w * a ** (1 - e), h = s.h * b ** (1 - e);
    return { x: eye.x + (s.w / 2 - eye.x) * k - w / 2, y: eye.y + (s.h / 2 - eye.y) * k - h / 2, w, h };
  };
  return { eye, out: 1 / far, far, hole, seen: false, ms: 460 };
}

/** From one stretch of the corridor through its door into the next. */
export function wayOn(s: Site): Way {
  const at = onBoard(s, doorway(s)), [cx, cy, z] = s.hall.cam, eye = { x: s.x + cx * s.u, y: s.y + cy * s.u };
  const out = Math.max(eye.x / (eye.x - at.x), (s.w - eye.x) / (at.x + at.w - eye.x), eye.y / (eye.y - at.y), (s.h - eye.y) / (at.y + at.h - eye.y));
  const hole = (e: number) => {
    const k = out ** e, all = e * e * e; // whatever its shape, at the end it is all there is
    const edge = (n: number, from: number, end: number) => (from + (n - from) * k) * (1 - all) + end * all;
    const x = edge(at.x, eye.x, 0), y = edge(at.y, eye.y, 0);
    return { x, y, w: edge(at.x + at.w, eye.x, s.w) - x, h: edge(at.y + at.h, eye.y, s.h) - y };
  };
  return { eye, out, far: z / (z + s.hall.far), hole, seen: true, ms: 420 };
}

/** It starts slowly, and is there without a jolt. */
const eased = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
export const about = ({ x, y }: Way['eye'], k: number) => `translate(${(x * (1 - k)).toFixed(2)}px, ${(y * (1 - k)).toFixed(2)}px) scale(${k.toFixed(4)})`;

/** The two pictures at a moment `e` of the way, 0 before it and 1 once one is through. */
function onTheWay({ eye, out, far, hole }: Way, { w, h }: Site, e: number): { left: string; edge: string; next: string } {
  const at = hole(e), inset = [at.y, w - at.x - at.w, h - at.y - at.h, at.x].map((n) => `${n.toFixed(1)}px`).join(' ');
  return { left: about(eye, out ** e), edge: `inset(${inset})`, next: about(eye, far ** (1 - e)) };
}

/** So long the first picture of it may take. Later it goes on without that: who stands in the corridor comes by a clock of their own, and stood over the house on a very slow machine. */
const LATE_MS = 90;
/** Everything on its way at once. `left`: what is gone away from, seen only that long; `frames`: what the opening shows, each with what grows inside it. `back`: the same way back,
 *  and it stays out there. Returned is what ends it. All of it is set by hand in one go for each picture: of animations the browser runs some without the page, so that on a slow
 *  machine the opening was ahead of the corridor in it, and bare wall stood round that at every break-in (2026-12-29). */
export function travel(way: Way, s: Site, { left, frames, back = false }: { left: Element | null; frames: (Element | null)[]; back?: boolean }): () => void {
  if (still()) return () => {};
  const from = left as HTMLElement | null, holes = frames.filter((f): f is HTMLElement => !!f), inner = holes.map((f) => f.firstElementChild as HTMLElement | null);
  const draw = (t: number) => {
    const p = onTheWay(way, s, eased(t));
    if (from) Object.assign(from.style, { transform: p.left, visibility: 'visible' });
    for (const f of holes) Object.assign(f.style, { clipPath: p.edge, opacity: way.seen ? '1' : `${Math.min(1, t * 6)}` });
    for (const f of inner) if (f) f.style.transform = p.next;
  };
  const clear = () => {
    if (from) Object.assign(from.style, { transform: '', visibility: '', willChange: '' });
    for (const f of holes) Object.assign(f.style, { clipPath: '', opacity: '' });
    for (const f of inner) if (f) f.style.transform = '';
  };
  const took = back ? BACK_MS : way.ms, asked = performance.now();
  let began: number | null = null, next = 0;
  const go = (now: number) => {
    const t = Math.min(1, (now - (began ??= Math.min(now, asked + LATE_MS))) / took);
    draw(back ? 1 - t : t);
    if (t < 1) next = requestAnimationFrame(go);
    else if (!back) clear();
  };
  if (from) from.style.willChange = 'transform'; // it is stretched, and not painted anew for each picture: on a slow machine a part of it was black for a moment (2026-12-29)
  draw(back ? 1 : 0);
  next = requestAnimationFrame(go);
  return () => {
    cancelAnimationFrame(next);
    clear();
  };
}
/** Out again, when they turn back. */
export const BACK_MS = 340;
