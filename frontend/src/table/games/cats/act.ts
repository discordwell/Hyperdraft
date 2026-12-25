/** What moves in the room beside where things stand: the bits that fly off a blow, a cat that comes down, what shakes under it. Small elements that live as long as their one movement. */
import { still } from '../../kit/motion';

const can = (el: Element | null | undefined): el is HTMLElement => !!el && typeof (el as HTMLElement).animate === 'function' && !still();

/** Moves it once; what is asked of a page that cannot, or of a person who wants it still, is nothing. */
export function moves(el: Element | null | undefined, frames: Keyframe[], ms: number, more: KeyframeAnimationOptions = {}): Animation | null {
  return can(el) ? el.animate(frames, { duration: ms, ...more }) : null;
}

/** Runs it as the movements begin that were just asked for: a page that is busy starts them late, and what is heard goes by them. */
export function asItMoves(el: Element | null | undefined, run: () => void): void {
  const clock = moves(el, [{ opacity: 1 }, { opacity: 1 }], 1);
  if (clock) clock.ready.then(run, run);
  else run();
}

const SHAPES = {
  tuft: 'M-15 3C-9 -9 5 -12 16 -7C8 -5 12 -1 17 1C8 2 9 6 13 9C2 10 -9 10 -15 3Z',
  crumb: 'M-7 0A7 6.5 0 1 0 7 0A7 6.5 0 1 0 -7 0Z',
  spark: 'M0 -16L4 -4L16 0L4 4L0 16L-4 4L-16 0L-4 -4Z',
  puff: 'M-20 4C-24 -8 -10 -16 -4 -10C2 -20 18 -14 14 -4C26 -2 20 12 8 10C0 16 -16 14 -20 4Z',
  heart: 'M0 13C-20 0 -13 -14 -4 -11C-1 -10 0 -7 0 -5C0 -7 1 -10 4 -11C13 -14 20 0 0 13Z',
} as const;
export type Shape = keyof typeof SHAPES;

export interface Burst {
  shape: Shape;
  /** From where, in pixels of the layer. */
  x: number;
  y: number;
  n: number;
  ink: readonly string[];
  /** Which way, in degrees, 0 to the right and -90 up, and how wide they part. */
  way: number;
  wide: number;
  /** How far the farthest gets, how far all sink then, how large they are (1: 40 pixels). */
  far: number;
  sinks: number;
  size: number;
  ms: number;
  after?: number;
}

/** Bits that fly from a point, slow down and sink. */
export function burst(layer: Element | null, b: Burst): void {
  if (!can(layer)) return;
  for (let i = 0; i < b.n; i++) {
    const a = ((b.way + (Math.random() - 0.5) * b.wide) * Math.PI) / 180, r = b.far * (0.35 + 0.65 * Math.random()), size = 40 * b.size * (0.6 + 0.7 * Math.random()), spin = (Math.random() - 0.5) * 320;
    const bit = document.createElement('i');
    bit.className = 'cats-bit';
    bit.style.cssText = `left:${b.x - size / 2}px;top:${b.y - size / 2}px;width:${size}px;height:${size}px;opacity:0`; // until it flies
    bit.innerHTML = `<svg viewBox="-20 -20 40 40" width="100%" height="100%"><path d="${SHAPES[b.shape]}" fill="${b.ink[i % b.ink.length]}"/></svg>`;
    layer.append(bit);
    const [x, y] = [Math.cos(a) * r, Math.sin(a) * r], ms = b.ms * (0.7 + 0.5 * Math.random());
    const at = (t: number, sink: number, turn: number, scale: number) => `translate(${(x * t).toFixed(1)}px, ${(y * t + b.sinks * sink).toFixed(1)}px) rotate(${(spin * turn).toFixed(0)}deg) scale(${scale})`;
    const flies = bit.animate([
      { transform: at(0, 0, 0, 0.5), opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: at(0.86, 0.12, 0.5, 1), opacity: 1, offset: 0.4, easing: 'ease-in' }, { transform: at(1, 1, 1, 0.7), opacity: 0 },
    ], { duration: ms, delay: b.after ?? 0, fill: 'forwards' });
    flies.onfinish = flies.oncancel = () => bit.remove();
  }
}

/** The light of a blow, for as long as it is held. */
export function flash(layer: Element | null, x: number, y: number, size: number, ms: number, after: number): void {
  if (!can(layer)) return;
  const light = document.createElement('i');
  light.className = 'cats-flash';
  light.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
  layer.append(light);
  const shines = light.animate([{ transform: 'scale(.35)', opacity: 0 }, { transform: 'scale(.8)', opacity: 1, offset: 0.12 }, { transform: 'scale(1)', opacity: 0.9, offset: 0.5 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: ms, delay: after, fill: 'both' });
  shines.onfinish = shines.oncancel = () => light.remove();
}

/** The whole room gives a little, first the way of the blow. */
export function shakes(room: Element | null, by: number, way: number, after: number): void {
  if (by < 0.8) return;
  moves(room, [0, 1, -0.7, 0.42, -0.2, 0].map((n) => ({ transform: `translate(${(n * by * way).toFixed(1)}px, ${(Math.abs(n) * by * 0.35).toFixed(1)}px)` })), 260, { delay: after });
}

/** Down on its feet: it gives under its weight and comes up again. */
export function lands(act: Element | null | undefined, heavy: number, after = 0): void {
  const deep = 0.12 + 0.2 * heavy;
  moves(act, [
    { transform: `scale(${1 + deep * 0.8}, ${1 - deep})`, easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: `scale(${1 - deep * 0.3}, ${1 + deep * 0.32})`, offset: 0.42, easing: 'ease-in-out' },
    { transform: `scale(${1 + deep * 0.16}, ${1 - deep * 0.14})`, offset: 0.72, easing: 'ease-in-out' }, { transform: 'none' },
  ], 300 + 120 * heavy, { delay: after });
}
