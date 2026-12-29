/** Small things that fly for a moment and are gone: coins out of a banner, threads of cloth, scraps of rubber, dust, paper. */
import { fromNow, still } from '../../kit/motion';

type Kind = 'coin' | 'gold' | 'blue' | 'rubber' | 'dust' | 'paper' | 'foam';
export interface Spray {
  /** Where, in px of the layer it is put into, and which way it goes (a direction; 0, 0: every way). */
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  /** px a second at the start. */
  speed?: number;
  /** Radians it spreads to either side of its way. */
  spread?: number;
  n: number;
  size: number;
  wait?: number;
  /** For rubber: the picture it is torn from. */
  of?: string;
  gravity?: number;
  ms?: number;
}

/** One element that is moved and then taken away. */
export function fly(box: HTMLElement, el: HTMLElement, frames: Keyframe[], timing: KeyframeAnimationOptions): void {
  box.append(el);
  if (typeof el.animate !== 'function') return el.remove();
  const flight = fromNow(el.animate(frames, { fill: 'both', ...timing }));
  flight.onfinish = flight.oncancel = () => el.remove();
}

const POINTS = 7;
/** Throws `n` of them; each falls on a curve of its own. */
export function spray(box: HTMLElement | null, kind: Kind, { x, y, dx = 0, dy = 0, speed = 420, spread = 0.8, n, size, wait = 0, of, gravity = 1500, ms = 720 }: Spray): void {
  if (!box || still()) return;
  const every = !dx && !dy, main = Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) {
    const a = every ? ((i + Math.random() * 0.7) / n) * Math.PI * 2 : main + (Math.random() * 2 - 1) * spread, v = speed * (0.45 + Math.random() * 0.75), life = ms * (0.7 + Math.random() * 0.5);
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v, spin = (Math.random() * 2 - 1) * (kind === 'dust' ? 40 : 620), px = size * (0.6 + Math.random() * 0.7);
    const bit = document.createElement('i');
    bit.className = 'fi-bit';
    bit.dataset.kind = kind;
    Object.assign(bit.style, { width: `${px}px`, height: `${px}px`, opacity: '0' }); // nothing to be seen before it is thrown
    if (of) Object.assign(bit.style, { backgroundImage: `url(${of})`, backgroundPosition: `${20 + Math.random() * 60}% ${20 + Math.random() * 60}%`, backgroundSize: `${size * 6}px auto` });
    fly(box, bit, Array.from({ length: POINTS }, (_, k): Keyframe => {
      const t = k / (POINTS - 1), s = t * life / 1000;
      return kind === 'dust'
        ? { translate: `${x + vx * s * (1 - 0.6 * t)}px ${y + vy * s * (1 - 0.6 * t) - 14 * t}px`, scale: String(0.5 + 1.5 * t), opacity: 0.6 * (1 - t) }
        : { translate: `${x + vx * s}px ${y + vy * s + gravity * s * s / 2}px`, rotate: `${spin * s}deg`, scale: kind === 'coin' ? `${Math.max(0.15, Math.abs(Math.cos(t * 9 + i)))} 1` : '1', opacity: t < 0.72 ? 1 : (1 - t) / 0.28 };
    }), { duration: life, delay: wait, fill: 'forwards' });
  }
}
