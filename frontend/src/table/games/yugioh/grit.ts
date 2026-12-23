/** What stone gives off when it is moved, struck and broken: dust along the floor, chips through the air, a jolt of the whole court. Drawn
 *  over the court for a moment and gone; nothing of it is part of the board. */
import { still } from '../../kit/motion';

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
  const goes = bit.animate(frames, { fill: 'both', ...options });
  goes.onfinish = goes.oncancel = () => bit.remove();
}

/** Dust pressed out all round the foot of a stone that comes down. `much`: 0 a small slab, 1 the heaviest there is. */
export function dust(at: { x: number; y: number; w: number; h: number } | null, much: number, delay = 0) {
  const into = layer('dust');
  if (!into || !at) return;
  const n = Math.round(11 + much * 9);
  for (let i = 0; i < n; i++) {
    const a = ((i + Math.random() * 0.7) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), size = at.w * (0.2 + Math.random() * 0.16 + much * 0.2);
    const far = at.w * (0.1 + 0.26 * much + Math.random() * 0.1);
    run(put(into, 'yg-puff', at.x + c * at.w * 0.46, at.y + s * at.h * 0.44, size), [
      { transform: 'scale(.35, .25)', opacity: 0 },
      { transform: `translate(${c * far * 0.55}px, ${s * far * 0.4}px) scale(.85, .62)`, opacity: Math.min(1, 0.6 + much * 0.5), offset: 0.14, easing: 'cubic-bezier(.1,.6,.4,1)' },
      { transform: `translate(${c * far * 1.5}px, ${s * far - 6 - 14 * much}px) scale(1.25, .95)`, opacity: 0 },
    ], { duration: 420 + much * 300 + Math.random() * 120, delay });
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

/** A splinter of light from where the blow fell to the life it takes. */
export function streak(from: { x: number; y: number }, to: { x: number; y: number }, colour: string, ms: number) {
  const into = layer('chips');
  if (!into) return;
  for (let i = 0; i < 5; i++) {
    const bit = put(into, 'yg-splinter', from.x + (Math.random() - 0.5) * 50, from.y + (Math.random() - 0.5) * 40, 15 - i * 2), x = to.x - from.x, y = to.y - from.y, side = (Math.random() - 0.5) * 90;
    bit.style.background = colour;
    run(bit, [
      { transform: 'rotate(45deg) scale(.4)', opacity: 1, easing: 'cubic-bezier(.3,0,.7,.4)' },
      { transform: `translate(${x * 0.35 + side * 0.4}px, ${y * 0.35 - 50 + side * 0.4}px) rotate(160deg) scale(1)`, opacity: 1, offset: 0.45, easing: 'cubic-bezier(.4,.2,.9,.6)' },
      { transform: `translate(${x}px, ${y}px) rotate(320deg) scale(.7)`, opacity: 1 },
    ], { duration: ms - i * 8, delay: i * 14 });
  }
}

/** The floor gives way for a moment, in the direction of what hit it. */
export function jolt([dx, dy]: Way, px: number, delay = 0) {
  const at = still() ? null : court();
  if (!at || px < 1 || typeof at.animate !== 'function') return;
  const to = (k: number) => ({ translate: `${(dx * px * k).toFixed(1)}px ${(dy * px * k).toFixed(1)}px` });
  at.animate([to(0), { ...to(1), offset: 0.16 }, { ...to(-0.55), offset: 0.42 }, { ...to(0.25), offset: 0.68 }, to(0)], { duration: 170 + px * 13, delay, easing: 'ease-out' });
}
