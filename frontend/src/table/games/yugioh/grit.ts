/** What stone gives off when it is moved, struck and broken: dust along the floor, chips through the air, a jolt of the whole court. Drawn
 *  over the court for a moment and gone; nothing of it is part of the board. */
import { fromNow, still } from '../../kit/motion';

export type Way = readonly [x: number, y: number];

const layer = (name: 'dust' | 'chips') => (still() ? null : document.querySelector<HTMLElement>(`.yg-grit[data-of=${name}]`));
const court = () => document.querySelector<HTMLElement>('.yg-court');

/** The middle of an element's foot, and how wide it is, from the corner of the court. */
export function footOf(el: Element | null | undefined): { x: number; y: number; w: number; h: number } | null {
  const base = court()?.getBoundingClientRect(), r = el?.getBoundingClientRect();
  return base && r?.width ? { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top, w: r.width, h: r.height } : null;
}

function put(into: HTMLElement, className: string, x: number, y: number, size: number): HTMLElement {
  const bit = document.createElement('i');
  bit.className = className;
  Object.assign(bit.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
  into.append(bit);
  return bit;
}
function run(bit: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) {
  const goes = fromNow(bit.animate(frames, { fill: 'both', ...options }));
  goes.onfinish = goes.oncancel = () => bit.remove();
}

/** Dust pressed out all round the foot of a stone that comes down. `much`: 0 a small slab, 1 the heaviest there is.
 *  `uneven`: more clouds, small and great and out of line. An even ring round a leader of a third of the court is a necklace, and round the coin a daisy. */
export function dust(at: { x: number; y: number; w: number; h: number } | null, much: number, delay = 0, uneven = false) {
  const into = layer('dust');
  if (!into || !at) return;
  const n = Math.round((11 + much * 9) * (uneven ? 2.2 : 1));
  for (let i = 0; i < n; i++) {
    const a = ((i + Math.random() * 0.7) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), size = at.w * (uneven ? 0.16 + Math.random() ** 2 * 0.3 : 0.2 + Math.random() * 0.16 + much * 0.2);
    const far = at.w * (0.1 + 0.26 * much + Math.random() * 0.1) * (uneven ? 0.3 + Math.random() * 0.7 : 1), rim = uneven ? 0.84 + Math.random() * 0.24 : 1;
    run(put(into, uneven ? 'yg-puff yg-puff-soft' : 'yg-puff', at.x + c * at.w * 0.46 * rim, at.y + s * at.h * 0.44 * rim, size), [
      { transform: 'scale(.35, .25)', opacity: 0 },
      { transform: `translate(${c * far * 0.55}px, ${s * far * 0.4}px) scale(.85, .62)`, opacity: Math.min(1, 0.6 + much * 0.5), offset: 0.14, easing: 'cubic-bezier(.1,.6,.4,1)' },
      { transform: `translate(${c * far * 1.5}px, ${s * far - 6 - 14 * much}px) scale(1.25, .95)`, opacity: 0 },
    ], { duration: 420 + much * 300 + Math.random() * 120, delay: uneven ? delay + Math.random() * 50 : delay });
  }
}

/** Chips of a stone that is struck, thrown the way of the blow. */
export function chips(x: number, y: number, [dx, dy]: Way, much: number, colours: readonly string[], delay = 0) {
  const into = layer('chips');
  if (!into) return;
  const n = Math.round(7 + much * 13), u = into.clientWidth < 700 ? 0.6 : 1;
  for (let i = 0; i < n; i++) {
    const size = (7 + Math.random() * 10 + much * 9) * u, wide = (Math.random() - 0.5) * 2, far = (50 + Math.random() * 130) * (0.6 + much) * u;
    const go = [dx * far + (dx ? 0 : wide * far * 0.95) + (dy ? 0 : 0), dy * far * 0.72 + (dy ? 0 : wide * far * 0.5)], up = (26 + Math.random() * 60) * (0.6 + much * 0.7) * u, spin = (Math.random() - 0.5) * 900;
    const bit = put(into, 'yg-chippy', x + wide * 34 * u, y, size), cut = Array.from({ length: 4 }, (_, k) => `${(k === 0 || k === 3 ? 0 : 72) + Math.random() * 28}% ${(k < 2 ? 0 : 72) + Math.random() * 28}%`);
    Object.assign(bit.style, { background: colours[i % colours.length], clipPath: `polygon(${cut.join(',')})` });
    run(bit, [
      { transform: 'scale(.6)', opacity: 1, easing: 'cubic-bezier(.1,.6,.5,1)' },
      { transform: `translate(${go[0] * 0.6}px, ${go[1] * 0.6 - up}px) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(.5,0,.9,.5)' },
      { transform: `translate(${go[0]}px, ${go[1] + 34 * u}px) rotate(${spin}deg)`, opacity: 1, offset: 0.86 },
      { transform: `translate(${go[0]}px, ${go[1] + 36 * u}px) rotate(${spin}deg)`, opacity: 0 },
    ], { duration: 460 + Math.random() * 300 + much * 120, delay });
  }
}

/** What a storm tears out of the floor and the canal: dust and water, round and round `at` and up, for `ms`. `wide`, `high`: how far it reaches. */
export function whirl(at: { x: number; y: number }, wide: number, high: number, ms: number, many: number) {
  const dusts = layer('dust'), drops = layer('chips');
  if (!dusts || !drops) return;
  const earth = ['255 246 224', '226 205 166', '122 108 104'];
  for (let i = 0; i < many; i++) {
    const wet = i % 5 > 2, near = 0.25 + 0.75 * Math.sqrt((i + 0.5) / many), begins = i * 2.4 + Math.random(), turns = (1.5 - near * 0.55) * Math.PI * 2, rises = high * (0.15 + Math.random() * 0.45);
    // Drawn out along its way: the wind is seen by what it carries.
    const long = wide * near * (wet ? 0.2 : 0.42) * (0.7 + Math.random() * 0.6), thick = wet ? 5 + Math.random() * 4 : long * (0.13 + Math.random() * 0.12), bit = put(wet ? drops : dusts, 'yg-splinter', at.x, at.y, long);
    Object.assign(bit.style, { top: `${at.y - thick / 2}px`, height: `${thick}px`, borderRadius: '50%', background: wet ? 'linear-gradient(90deg, transparent, #2f9fe0 45%, #f0fdff)' : `radial-gradient(closest-side, rgb(${earth[i % 3]} / .95), rgb(${earth[i % 3]} / .5) 55%, transparent)` });
    let along = 0;
    run(bit, Array.from({ length: 17 }, (_, k) => {
      const t = k / 16, a = begins + turns * t ** 0.8, r = near * (0.45 + 0.62 * t), x = Math.cos(a) * wide * r, y = Math.sin(a) * high * 0.62 * r - rises * t * t;
      // As steep as the floor lies, and shorter where it goes to or from the eye.
      const dx = -Math.sin(a) * wide, dy = Math.cos(a) * high * 0.62, turn = Math.atan2(dy, dx);
      along = k ? along + Math.atan2(Math.sin(turn - along), Math.cos(turn - along)) : turn; // on from what it was, never all the way back
      return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${along.toFixed(2)}rad) scaleX(${(0.35 + 0.65 * (Math.hypot(dx, dy) / wide)).toFixed(2)})`, opacity: t < 0.12 ? t * 8 : t > 0.6 ? (1 - t) * 2.4 : 0.96 };
    }), { duration: ms * (0.8 + Math.random() * 0.2), delay: (i % 7) * 14 });
  }
}

/** What a mirror throws back: splinters of light from the water over one half of the court, fanned out from its middle. `way`: up the page is -1. */
export function glare(at: { x: number; y: number }, wide: number, far: number, way: -1 | 1, ms: number) {
  const into = layer('chips');
  if (!into) return;
  const n = 46, u = into.clientWidth < 700 ? 0.6 : 1;
  for (let i = 0; i < n; i++) {
    const off = ((i + Math.random()) / n) * 2 - 1, long = (70 + Math.random() * 130) * u, thick = (4 + Math.random() * 7) * u, bit = put(into, 'yg-splinter', at.x + off * wide * 0.5, at.y, long);
    const a = Math.atan2(way, off * 0.75), goes = far * (0.55 + Math.random() * 0.6), to = (t: number) => `translate(${(Math.cos(a) * goes * t).toFixed(1)}px, ${(Math.sin(a) * goes * t).toFixed(1)}px) rotate(${a.toFixed(3)}rad)`;
    Object.assign(bit.style, { top: `${at.y - thick / 2}px`, height: `${thick}px`, borderRadius: '50%', background: `linear-gradient(90deg, transparent, ${i % 4 ? '#ffd45a' : '#8fd8ff'} 55%, #fffdf2)` });
    run(bit, [
      { transform: `${to(0)} scaleX(.15)`, opacity: 0 }, { transform: `${to(0.12)} scaleX(.8)`, opacity: 1, offset: 0.14, easing: 'cubic-bezier(.2, .5, .5, 1)' }, { transform: `${to(0.8)} scaleX(1)`, opacity: 0.95, offset: 0.7 }, { transform: `${to(1)} scaleX(.5)`, opacity: 0 },
    ], { duration: ms * (0.7 + Math.random() * 0.3), delay: Math.random() * ms * 0.2 });
  }
}

/** Light that goes up from where a stone stood. */
export function rays(at: { x: number; y: number; w: number; h: number } | null) {
  const into = layer('chips');
  if (!into || !at) return;
  for (let i = 0; i < 9; i++) {
    const long = at.h * (0.7 + Math.random() * 0.9), wide = 4 + Math.random() * 7, x = at.x + (Math.random() - 0.5) * at.w * 0.9, y = at.y + (Math.random() - 0.3) * at.h * 0.7, bit = put(into, 'yg-ray', x, y - long / 2, long);
    Object.assign(bit.style, { left: `${x - wide / 2}px`, width: `${wide}px` });
    run(bit, [{ transform: 'translateY(30%) scaleY(.1)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.4 }, { transform: `translateY(${-80 - Math.random() * 60}%) scaleY(.5)`, opacity: 0 }], { duration: 420 + Math.random() * 260, delay: 60 + i * 26, easing: 'ease-out' });
  }
}

/** Splinters of light from where the blow fell to the life it takes; they are there after `ms`. */
export function streak(from: { x: number; y: number }, to: { x: number; y: number }, colour: string, ms: number, much: number) {
  const into = layer('chips');
  if (!into) return;
  const x = to.x - from.x, y = to.y - from.y, long = Math.hypot(x, y) || 1, a = Math.atan2(y, x), u = into.clientWidth < 700 ? 0.6 : 1, n = Math.round(3 + much * 6);
  for (let i = 0; i < n; i++) {
    const wide = (Math.random() - 0.5) * 2, off = wide * (26 + much * 40) * u, size = (46 + Math.random() * 40 + much * 50) * u, bit = put(into, 'yg-splinter', from.x, from.y, size);
    const high = (7 + much * 7) * u * (1 - Math.abs(wide) * 0.5);
    Object.assign(bit.style, { top: `${from.y - high / 2}px`, height: `${high}px`, borderRadius: '50%', background: `linear-gradient(90deg, transparent, ${colour} 60%, #fff4d8)` });
    const at = (t: number, bow: number) => `translate(${x * t - (y / long) * off * bow}px, ${y * t + (x / long) * off * bow}px) rotate(${a}rad)`;
    run(bit, [
      { transform: `${at(0.02, 0.4)} scaleX(.2)`, opacity: 1, easing: 'cubic-bezier(.3,0,.8,.5)' },
      { transform: `${at(0.4, 1)} scaleX(1)`, opacity: 1, offset: 0.5, easing: 'cubic-bezier(.4,.2,.9,.7)' },
      { transform: `${at(0.98, 0.2)} scaleX(.7)`, opacity: 1 },
    ], { duration: ms * (0.86 + Math.random() * 0.14), delay: i * 7 });
  }
}

/** The floor gives way for a moment, in the direction of what hit it. */
export function jolt([dx, dy]: Way, px: number, delay = 0) {
  const at = still() ? null : court();
  if (!at || px < 1 || typeof at.animate !== 'function') return;
  const to = (k: number) => ({ translate: `${(dx * px * k).toFixed(1)}px ${(dy * px * k).toFixed(1)}px` });
  fromNow(at.animate([to(0), { ...to(1), offset: 0.16 }, { ...to(-0.55), offset: 0.42 }, { ...to(0.25), offset: 0.68 }, to(0)], { duration: 170 + px * 13, delay, easing: 'ease-out' }));
}
