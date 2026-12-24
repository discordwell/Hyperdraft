/** What a monster that costs a tribute is made of: the colour of the cracks it leaves, what comes up out of them, and how what it takes goes. */
import { fromNow, still } from '../../kit/motion';
import { chips, rays, whirl } from './grit';
import type { Card } from './types';

/** The light of each attribute. */
export const LIGHT: Record<string, string> = { LIGHT: '#ffe98a', DARK: '#b06bff', FIRE: '#ff7a1f', WATER: '#58c4ff', WIND: '#7fe39a', EARTH: '#ffbf66' };
export const lightOf = (card: Pick<Card, 'attribute'> | undefined): string => LIGHT[card?.attribute ?? ''] ?? '#ffd27a';
/** What is heard when one of them has come down (sound.ts). */
export const COMES: Record<string, string> = { FIRE: 'blazes', WATER: 'freezes', WIND: 'gales', DARK: 'glooms', LIGHT: 'shines' };
export const ICE = ['#ffffff', '#dff6ff', '#a9dcf7', '#6fb9e6'];

interface Spot { x: number; y: number; w: number; h: number }
type Draw = (to: CanvasRenderingContext2D, ms: number) => void;

const between = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Drawn frame by frame for `ms`, `wide` by `high` px about the middle of its foot at (x, y): under the stones (`dust`) or over them (`chips`). */
function paints(where: 'dust' | 'chips', x: number, y: number, wide: number, high: number, ms: number, draw: Draw, delay = 0): void {
  const into = still() ? null : document.querySelector<HTMLElement>(`.yg-grit[data-of=${where}]`), on = document.createElement('canvas'), to = into && on.getContext('2d');
  if (!into || !to) return;
  Object.assign(on, { className: 'yg-paints', width: Math.round(wide), height: Math.round(high) });
  Object.assign(on.style, { left: `${x - wide / 2}px`, top: `${y - high}px` });
  into.append(on);
  const began = performance.now() + delay;
  const go = () => {
    const now = performance.now() - began;
    if (now > ms || !on.isConnected) return on.remove();
    if (now >= 0) {
      to.setTransform(1, 0, 0, 1, 0, 0);
      to.clearRect(0, 0, on.width, on.height);
      to.setTransform(1, 0, 0, 1, on.width / 2, on.height);
      draw(to, now);
    }
    requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}

const sprites = new Map<string, HTMLCanvasElement>();
/** One soft ball of light or smoke, made once: `stops` from its middle out. */
function ball(name: string, stops: readonly (readonly [number, string])[]): HTMLCanvasElement {
  const had = sprites.get(name);
  if (had) return had;
  const made = document.createElement('canvas'), size = 96, to = (made.width = made.height = size, made.getContext('2d'));
  if (to) {
    const g = to.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    to.fillStyle = g;
    to.fillRect(0, 0, size, size);
  }
  sprites.set(name, made);
  return made;
}
const flameBall = () => ball('flame', [[0, 'rgb(255 246 200)'], [0.22, 'rgb(255 206 84 / .98)'], [0.46, 'rgb(255 132 24 / .86)'], [0.72, 'rgb(214 44 8 / .42)'], [1, 'rgb(150 10 0 / 0)']]);
const smokeBall = () => ball('smoke', [[0, 'rgb(20 8 40 / .92)'], [0.5, 'rgb(38 16 74 / .7)'], [0.78, 'rgb(98 48 170 / .28)'], [1, 'rgb(120 60 200 / 0)']]);
const violetBall = () => ball('violet', [[0, 'rgb(248 236 255)'], [0.3, 'rgb(190 130 255 / .9)'], [1, 'rgb(110 40 220 / 0)']]);

/** Tongues of fire all along an edge `w` wide and `h` deep, that go up as high as `up`. */
export function flames({ x, y, w, h }: Spot, up: number, ms: number, many: number, round: boolean, delay = 0): void {
  const tongues = Array.from({ length: many }, () => {
    const a = Math.random() * Math.PI * 2, r = round ? between(0.72, 1.12) : Math.random();
    return { x: Math.cos(a) * r * w * 0.56, y: Math.sin(a) * r * h * 0.5, born: Math.random() ** 1.4 * ms * 0.52, lives: between(0.34, 0.6) * ms * 0.9, size: between(0.16, 0.34) * w, goes: between(0.45, 1) * up, sways: between(-1, 1) };
  }).sort((p, q) => p.y - q.y);
  const sparks = Array.from({ length: Math.round(many * 0.5) }, () => ({ x: between(-0.6, 0.6) * w, y: between(-0.4, 0.4) * h, born: Math.random() * ms * 0.4, lives: between(0.4, 0.6) * ms, goes: between(0.9, 1.9) * up, sways: between(-0.5, 0.5) * w }));
  const wide = w * 2.6, high = up * 2.1 + h * 1.4, foot = h * 0.9;
  paints('chips', x, y + foot, wide, high, ms, (to, now) => {
    const fire = flameBall();
    for (const f of tongues) {
      const t = (now - f.born) / f.lives;
      if (t <= 0 || t >= 1) continue;
      const s = f.size * (t < 0.25 ? 0.45 + t * 2.2 : 1 - (t - 0.25) * 1.12), px = f.x + Math.sin(t * 5 + f.sways * 6) * f.size * 0.3 * t, py = f.y - foot - f.goes * t ** 0.8;
      to.globalAlpha = t < 0.12 ? t * 8 : Math.min(1, (1 - t) * 1.9);
      to.drawImage(fire, px - s / 2, py - s * 1.1, s, s * 1.75);
    }
    for (const f of sparks) {
      const t = (now - f.born) / f.lives;
      if (t <= 0 || t >= 1) continue;
      to.globalAlpha = 1 - t;
      to.fillStyle = t < 0.4 ? '#fff0b0' : '#ff9a2e';
      const s = (1 - t) * Math.max(2, w * 0.022);
      to.fillRect(f.x + Math.sin(t * 7 + f.sways) * w * 0.06 + f.sways * t, f.y - foot - f.goes * t, s, s * 1.6);
    }
    to.globalAlpha = 1;
  }, delay);
}

/** Ice shoots over the floor, needle by needle, stands for a moment and is gone. */
function frost({ x, y, w, h }: Spot, ms: number): void {
  const wide = w * 3.3, high = wide * 0.62, sheet = document.createElement('canvas'), to = (Object.assign(sheet, { width: Math.round(wide), height: Math.round(high) }), sheet.getContext('2d'));
  if (!to) return;
  const flat = 0.6; // as the floor lies
  to.translate(wide / 2, high / 2);
  const cold = to.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 1.45);
  for (const [at, colour] of [[0, 'rgb(232 249 255 / .95)'], [0.45, 'rgb(176 226 250 / .72)'], [0.8, 'rgb(120 194 236 / .3)'], [1, 'rgb(120 194 236 / 0)']] as const) cold.addColorStop(at, colour);
  to.save();
  to.scale(1, flat);
  to.fillStyle = cold;
  to.fillRect(-wide / 2, -wide / 2, wide, wide);
  const needle = (px: number, py: number, a: number, long: number, thick: number) => {
    const c = Math.cos(a), s = Math.sin(a);
    to.beginPath();
    to.moveTo(px - s * thick, py + c * thick);
    to.lineTo(px + c * long, py + s * long);
    to.lineTo(px + s * thick, py - c * thick);
    to.closePath();
    to.fillStyle = '#7cc8ee';
    to.fill();
    to.beginPath();
    to.moveTo(px, py);
    to.lineTo(px + c * long, py + s * long);
    to.lineTo(px + s * thick, py - c * thick);
    to.closePath();
    to.fillStyle = '#fbffff';
    to.fill();
  };
  const arms = 13;
  for (let i = 0; i < arms; i++) {
    const a = ((i + between(-0.3, 0.3)) / arms) * Math.PI * 2, long = w * between(0.75, 1.5), c = Math.cos(a), s = Math.sin(a);
    needle(0, 0, a, long, w * 0.045);
    for (let k = 0.42; k < 0.92; k += between(0.12, 0.2)) for (const way of [1, -1]) needle(c * long * k, s * long * k, a + way * between(0.7, 1), long * (1 - k) * between(0.5, 0.85), w * 0.02);
  }
  to.restore();
  paints('dust', x, y + high / 2, wide, high, ms, (on, now) => {
    const grown = clamp(now / 190), r = (1 - (1 - grown) ** 3) * wide * 0.56;
    on.globalAlpha = clamp((ms - now) / (ms * 0.45));
    on.save();
    on.beginPath();
    on.ellipse(0, -high / 2, r, r * flat, 0, 0, Math.PI * 2);
    on.clip();
    on.drawImage(sheet, -wide / 2, -high);
    on.restore();
  });
  chips(x, y, [0, -1], 0.75, ICE);
  chips(x, y + h * 0.2, [1, -0.3], 0.3, ICE);
  chips(x, y + h * 0.2, [-1, -0.3], 0.3, ICE);
}

/** Shadow pours out over the floor and curls up. */
function shadow({ x, y, w, h }: Spot, ms: number): void {
  const wide = w * 3.6, high = w * 2.3, foot = h * 1.1, puffs = Array.from({ length: 42 }, (_, i) => {
    const a = ((i + Math.random()) / 42) * Math.PI * 2;
    return { c: Math.cos(a), s: Math.sin(a), far: between(0.5, 1.15) * w, size: between(0.45, 0.8) * w, born: Math.random() * ms * 0.16, lives: between(0.6, 0.84) * ms, up: between(0.15, 0.75) * w };
  });
  paints('dust', x, y + foot, wide, high, ms, (to, now) => {
    const dark = smokeBall(), glow = violetBall();
    for (const [i, p] of puffs.entries()) {
      const t = (now - p.born) / p.lives;
      if (t <= 0 || t >= 1) continue;
      const out = 1 - (1 - t) ** 2.4, s = p.size * (0.4 + out * 0.8), px = p.c * (w * 0.34 + p.far * out), py = -foot + p.s * (h * 0.3 + p.far * 0.5 * out) - p.up * t * t;
      to.globalAlpha = t < 0.1 ? t * 9 : (1 - t) * 1.05;
      to.drawImage(dark, px - s / 2, py - s * 0.36, s, s * 0.72);
      if (i % 3) continue;
      const g = s * 0.16;
      to.globalAlpha = (1 - t) * 0.9;
      to.drawImage(glow, px - g / 2, py - s * 0.28 - g / 2, g, g);
    }
    to.globalAlpha = 1;
  });
}

/** A ring of light runs out over the floor. */
function halo({ x, y, w }: Spot, colour: string, ms: number): void {
  const wide = w * 4.4, high = wide * 0.55;
  paints('dust', x, y + high / 2, wide, high, ms, (to, now) => {
    const t = now / ms, r = wide * 0.47 * (1 - (1 - t) ** 2.6);
    to.translate(0, -high / 2);
    to.scale(1, 0.55);
    for (const [part, thick, much, c] of [[1, 0.17, 0.75, colour], [0.985, 0.05, 1, '#fffef2'], [0.72, 0.07, 0.5, colour]] as const) {
      to.globalAlpha = (1 - t) * much;
      to.lineWidth = Math.max(1, w * thick * (1.15 - t));
      to.strokeStyle = c;
      to.beginPath();
      to.arc(0, 0, r * part, 0, Math.PI * 2);
      to.stroke();
    }
    to.globalAlpha = 1;
  });
}

/** What comes out of the floor where one of them has landed. `much`: 1 for the greatest. */
export function erupts(attribute: string | undefined, foot: Spot, much: number): void {
  switch (attribute) {
    case 'FIRE': return flames(foot, foot.w * (0.55 + much * 0.35), 950, 62, true);
    case 'WATER': return frost(foot, 1350);
    case 'WIND': return whirl(foot, foot.w * 1.55, foot.w * 1.05, 1050, 74);
    case 'DARK': return shadow(foot, 1150);
    case 'LIGHT': {
      halo(foot, LIGHT.LIGHT, 720);
      rays({ ...foot, w: foot.w * 1.35 });
      return rays({ ...foot, h: foot.h * 1.7 });
    }
    default: return chips(foot.x, foot.y, [0, -1], 0.6, ['#e8d3a6', '#b98f52', '#8a6636']);
  }
}

const GRID = 56;
/** Two waves of soft noise, the same for all that burns. */
let veil: Float32Array | null = null;
function noise(): Float32Array {
  if (veil) return veil;
  veil = new Float32Array(GRID * GRID);
  for (const [cells, much] of [[6, 0.62], [15, 0.38]] as const) {
    const at = Array.from({ length: (cells + 1) ** 2 }, () => Math.random()), ease = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
      const fx = (x / GRID) * cells, fy = (y / GRID) * cells, [i, j] = [Math.floor(fx), Math.floor(fy)], u = ease(fx - i), v = ease(fy - j), p = j * (cells + 1) + i;
      veil[y * GRID + x] += much * ((at[p] * (1 - u) + at[p + 1] * u) * (1 - v) + (at[p + cells + 1] * (1 - u) + at[p + cells + 2] * u) * v);
    }
  }
  return veil;
}

/** `whole`, a picture `on` which is drawn, burns away from its foot up in `ms`: it glows and blackens along an edge that eats on. */
export function burns(on: HTMLCanvasElement, whole: CanvasImageSource, ms: number, delay = 0): void {
  const to = on.getContext('2d'), mask = document.createElement('canvas'), rim = document.createElement('canvas');
  for (const c of [mask, rim]) c.width = c.height = GRID;
  const cut = mask.getContext('2d'), lit = rim.getContext('2d');
  if (!to || !cut || !lit) return;
  const left = cut.createImageData(GRID, GRID), edge = lit.createImageData(GRID, GRID), n = noise(), began = performance.now() + delay, { width: w, height: h } = on;
  const go = () => {
    const t = clamp((performance.now() - began) / ms), eaten = t * 1.75 - 0.1;
    for (let i = 0; i < n.length; i++) {
      const y = Math.floor(i / GRID) / GRID, over = n[i] * 0.72 + (1 - y) * 0.78 - eaten, k = i * 4; // above 0 it is still there
      left.data[k + 3] = 255 * clamp(over * 26 + 0.5);
      const hot = clamp(1 - Math.abs(over - 0.035) * 17), char = over > 0 ? clamp(1 - over * 5.5) : 0;
      edge.data[k] = 40 + 215 * hot;
      edge.data[k + 1] = 14 + 190 * hot ** 1.7;
      edge.data[k + 2] = 8 + 110 * hot ** 4;
      edge.data[k + 3] = 255 * Math.max(hot, char * 0.85);
    }
    cut.putImageData(left, 0, 0);
    lit.putImageData(edge, 0, 0);
    to.globalCompositeOperation = 'copy';
    to.drawImage(whole, 0, 0, w, h);
    to.globalCompositeOperation = 'source-atop';
    to.drawImage(rim, 0, 0, w, h);
    to.globalCompositeOperation = 'destination-in';
    to.drawImage(mask, 0, 0, w, h);
    if (t < 1 && on.isConnected) requestAnimationFrame(go);
  };
  go();
}

/** The picture of a stone under ice. */
export function iced(whole: HTMLCanvasElement): HTMLCanvasElement {
  const to = whole.getContext('2d'), { width: w, height: h } = whole;
  if (!to) return whole;
  to.save();
  to.setTransform(1, 0, 0, 1, 0, 0);
  to.globalCompositeOperation = 'source-atop';
  const cold = to.createLinearGradient(0, 0, w, h);
  for (const [at, colour] of [[0, 'rgb(246 253 255 / .94)'], [0.4, 'rgb(150 212 244 / .72)'], [0.6, 'rgb(214 243 255 / .86)'], [1, 'rgb(92 172 222 / .82)']] as const) cold.addColorStop(at, colour);
  to.fillStyle = cold;
  to.fillRect(0, 0, w, h);
  to.strokeStyle = 'rgb(255 255 255 / .9)';
  to.lineWidth = Math.max(1, w * 0.012);
  for (let i = 0; i < 9; i++) {
    const x = Math.random() * w, y = Math.random() * h, a = Math.random() * Math.PI, l = w * between(0.12, 0.3);
    to.beginPath();
    to.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l);
    to.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    to.stroke();
  }
  to.restore();
  return whole;
}

/** The painting of whoever comes stands over the whole court while it hangs there, and goes down into the stone as that falls. `part`: how much of
 *  `ms` it is in the air for. */
export function appears(court: Element, painting: HTMLImageElement, at: DOMRect, colour: string, ms: number, part: number): void {
  const base = court.getBoundingClientRect(), size = Math.min(base.width * 1.06, base.height * 1.02), holder = document.createElement('i'), left = (base.width - size) / 2, top = (base.height - size) / 2;
  holder.className = 'yg-appears';
  holder.style.setProperty('--el', colour);
  Object.assign(holder.style, { left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px`, transformOrigin: `${at.left + at.width / 2 - base.left - left}px ${at.top + at.height / 2 - base.top - top}px` });
  const picture = painting.cloneNode() as HTMLImageElement;
  picture.removeAttribute('srcset');
  picture.src = painting.currentSrc || painting.src;
  holder.append(picture);
  court.prepend(holder);
  const goes = fromNow(holder.animate([
    { opacity: 0, transform: 'scale(1.16)', easing: 'cubic-bezier(.1, .7, .3, 1)' }, { opacity: 0.94, transform: 'scale(1.03)', offset: part * 0.4 }, { opacity: 0.94, transform: 'scale(1)', offset: part * 0.8, easing: 'cubic-bezier(.7, 0, 1, .7)' },
    { opacity: 0.75, transform: 'scale(.14)', offset: part }, { opacity: 0, transform: 'scale(.1)', offset: Math.min(1, part * 1.04) }, { opacity: 0, transform: 'scale(.1)' },
  ], { duration: ms }));
  goes.onfinish = goes.oncancel = () => holder.remove();
}
