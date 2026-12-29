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

/** Drawn frame by frame for `ms`, `wide` by `high` px about the middle of its foot at (x, y): under the stones (`dust`) or over them (`chips`).
 *  `dense`: dots to a px; what is soft needs fewer. Gives back how to take it away before its time. */
export function paints(where: 'dust' | 'chips', x: number, y: number, wide: number, high: number, ms: number, draw: Draw, dense = 1): () => void {
  const into = still() ? null : document.querySelector<HTMLElement>(`.yg-grit[data-of=${where}]`), on = document.createElement('canvas'), to = into && on.getContext('2d');
  if (!into || !to) return () => {};
  Object.assign(on, { className: 'yg-paints', width: Math.round(wide * dense), height: Math.round(high * dense) });
  Object.assign(on.style, { left: `${x - wide / 2}px`, top: `${y - high}px`, width: `${wide}px`, height: `${high}px` });
  into.append(on);
  const began = performance.now();
  const go = () => {
    const now = performance.now() - began;
    if (now > ms || !on.isConnected) return on.remove();
    to.setTransform(1, 0, 0, 1, 0, 0);
    to.clearRect(0, 0, on.width, on.height);
    to.setTransform(dense, 0, 0, dense, on.width / 2, on.height);
    draw(to, now);
    requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
  return () => on.remove();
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
const glowBall = () => ball('glow', [[0, 'rgb(255 190 80 / .8)'], [0.5, 'rgb(255 110 20 / .4)'], [1, 'rgb(200 40 0 / 0)']]);
const smokeBall = () => ball('smoke', [[0, 'rgb(20 8 40 / .92)'], [0.5, 'rgb(38 16 74 / .7)'], [0.78, 'rgb(98 48 170 / .28)'], [1, 'rgb(120 60 200 / 0)']]);
const violetBall = () => ball('violet', [[0, 'rgb(248 236 255)'], [0.3, 'rgb(190 130 255 / .9)'], [1, 'rgb(110 40 220 / 0)']]);

/** One tongue of fire, from its foot at (x, y): `lean` is how far its tip has blown aside. */
function tongue(to: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, lean: number): void {
  to.moveTo(x - w * 0.5, y);
  to.bezierCurveTo(x - w * 0.66, y - h * 0.36, x - w * 0.02 + lean * 0.2, y - h * 0.52, x + lean, y - h);
  to.bezierCurveTo(x + w * 0.16 + lean * 0.6, y - h * 0.62, x + w * 0.7, y - h * 0.38, x + w * 0.5, y);
  to.quadraticCurveTo(x, y + w * 0.4, x - w * 0.5, y);
  to.closePath();
}
/** From its skin to its heart: how much of the tongue, and in what colour. */
const HEAT = [[1, 'rgb(190 28 4 / .82)'], [0.78, '#f4560c'], [0.54, '#ff9d1f'], [0.3, '#ffe27a'], [0.14, '#fffbe2']] as const;

/** Fire all along an edge `w` wide and `h` deep, whose tongues go up as high as `up`. `climbs`: how far it eats its way up meanwhile, over what burns;
 *  without that it stands in a ring about it, and behind the stone. */
export function flames({ x, y, w, h }: Spot, up: number, ms: number, many: number, climbs = 0): void {
  const round = !climbs;
  const tongues = Array.from({ length: many }, (_, i) => {
    const a = ((i + Math.random()) / many) * Math.PI * 2, r = round ? between(0.86, 1.12) : between(-1, 1);
    return {
      x: round ? Math.cos(a) * r * w * 0.6 : r * w * 0.5, y: round ? Math.sin(a) * r * h * 0.56 : between(-0.5, 0.5) * h, born: Math.random() ** 1.5 * ms * 0.46, lives: between(0.36, 0.54) * ms,
      wide: (round ? between(0.16, 0.3) : between(0.24, 0.42)) * w, high: between(0.5, 1) * up, sways: between(-1, 1), beat: between(0.012, 0.022),
    };
  }).sort((p, q) => p.y - q.y);
  const sparks = Array.from({ length: Math.round(many * 0.7) }, () => ({ x: between(-0.6, 0.6) * w, y: between(-0.4, 0.4) * h, born: Math.random() * ms * 0.4, lives: between(0.4, 0.6) * ms, goes: between(0.9, 1.7) * up, sways: between(-0.5, 0.5) * w }));
  const wide = w * 2.4, high = up * 1.5 + h * 1.6 + climbs, foot = h * 0.9, on = round ? 'dust' : 'chips';
  paints(on, x, y + foot, wide, high, ms, (to, now) => {
    const over = foot + climbs * clamp(now / (ms * 0.72)), lit = clamp(now / 90) * clamp((ms - now) / (ms * 0.4)), glow = glowBall(), gw = w * (round ? 2.3 : 1.5), gh = (h + up) * 1.1;
    to.globalAlpha = lit * 0.85;
    to.drawImage(glow, -gw / 2, -over - gh * 0.62, gw, gh);
    to.globalAlpha = 1;
    for (const [part, colour] of HEAT) {
      to.beginPath();
      for (const f of tongues) {
        const t = (now - f.born) / f.lives;
        if (t <= 0 || t >= 1) continue;
        const grown = t < 0.28 ? Math.sin((t / 0.28) * Math.PI * 0.5) : 1 - ((t - 0.28) / 0.72) ** 1.6, licks = 0.86 + 0.14 * Math.sin(now * f.beat * 1.7 + f.sways * 9), high = f.high * grown * licks * (0.35 + part * 0.65), wide = f.wide * (0.45 + grown * 0.55) * part;
        if (high > 2) tongue(to, f.x, f.y - over - f.high * 0.18 * t, wide, high, (Math.sin(now * f.beat + f.sways * 6) * 0.42 + f.sways * 0.2) * f.wide * (0.4 + part * 0.6));
      }
      to.fillStyle = colour;
      to.fill();
    }
  }, 0.6);
  paints('chips', x, y + foot, wide, up * 2.2 + h * 1.4, ms, (to, now) => {
    for (const f of sparks) {
      const t = (now - f.born) / f.lives;
      if (t <= 0 || t >= 1) continue;
      to.globalAlpha = 1 - t;
      to.fillStyle = t < 0.4 ? '#fff0b0' : '#ff9a2e';
      const s = (1 - t) * Math.max(2.5, w * 0.026);
      to.fillRect(f.x + Math.sin(t * 7 + f.sways) * w * 0.06 + f.sways * t, f.y - foot - f.goes * t, s, s * 1.6);
    }
    to.globalAlpha = 1;
  });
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
    case 'FIRE': return flames(foot, foot.h * (0.75 + much * 0.35), 1050, 46);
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
export function burns(on: HTMLCanvasElement, whole: CanvasImageSource, ms: number): void {
  const to = on.getContext('2d'), mask = document.createElement('canvas'), rim = document.createElement('canvas');
  for (const c of [mask, rim]) c.width = c.height = GRID;
  const cut = mask.getContext('2d'), lit = rim.getContext('2d');
  if (!to || !cut || !lit) return;
  const left = cut.createImageData(GRID, GRID), edge = lit.createImageData(GRID, GRID), n = noise(), began = performance.now(), { width: w, height: h } = on;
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

/** The painting itself, as large as `size`, with its middle at (x, y) of the court. */
function figure(court: Element, painting: HTMLImageElement, colour: string, x: number, y: number, size: number): HTMLElement {
  const holder = document.createElement('i'), picture = painting.cloneNode() as HTMLImageElement;
  holder.className = 'yg-appears';
  holder.style.setProperty('--el', colour);
  Object.assign(holder.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
  picture.removeAttribute('srcset');
  picture.src = painting.currentSrc || painting.src;
  holder.append(picture);
  court.prepend(holder);
  return holder;
}

/** A spell of yours works where it lies, and is seen as large as one of theirs that is held up: its picture stands up out of the stone, and goes off as it does.
 *  Nobody waits for it. `at`: its stone, in the window. */
export function stands(court: Element, painting: HTMLImageElement, colour: string, at: DOMRect): void {
  const base = court.getBoundingClientRect(), { width: W, height: H } = base, size = Math.min(W * 0.72, H * 0.62), x = Math.max(size * 0.46, Math.min(W - size * 0.46, at.left + at.width / 2 - base.left)), y = Math.max(size * 0.5, at.top + at.height / 2 - base.top - size * 0.2);
  const holder = figure(court, painting, colour, x, y, size), from = `${(at.left + at.width / 2 - base.left - x).toFixed(1)}px ${(at.top + at.height / 2 - base.top - y).toFixed(1)}px`;
  holder.classList.add('yg-stands-up');
  const goes = fromNow(holder.animate([
    { translate: from, scale: (at.width / size).toFixed(3), opacity: 0, easing: 'cubic-bezier(.1, .8, .3, 1)' }, { translate: '0 0', scale: '1', opacity: 1, offset: 0.3, easing: 'linear' },
    { translate: '0 -6px', scale: '1.03', opacity: 1, offset: 0.68, easing: 'cubic-bezier(.5, 0, .9, .5)' }, { translate: '0 -26px', scale: '1.16', opacity: 0 },
  ], { duration: STANDS_UP, fill: 'both' }));
  goes.onfinish = goes.oncancel = () => holder.remove();
}
const STANDS_UP = 760;

/** How long whoever dealt the last blow stands there after it. */
const STAYS = 620;

/** The last blow: whoever deals it stands beside the life as tall as the court, rears back, and strikes it itself, head and all. `from`: the stone it
 *  grows out of; `at`: what it strikes, both from the corner of the court; `part`: how much of `ms` it takes to get there. */
export function strikesLast(court: Element, painting: HTMLImageElement, colour: string, from: { x: number; y: number; w: number }, at: { x: number; y: number; w: number; h: number }, way: -1 | 1, ms: number, part: number): void {
  const { width: W, height: H } = court.getBoundingClientRect(), tall = H > W, size = tall ? Math.min(W * 1.04, H * 0.58) : H;
  const x = tall ? W / 2 : W * (way === -1 ? 0.34 : 0.66), y = !tall ? H / 2 : way === -1 ? Math.min(H - size * 0.42, at.y + at.h * 0.5 + size * 0.5) : Math.max(size * 0.5, at.y - at.h * 0.5 - size * 0.44);
  const holder = figure(court, painting, colour, x, y, size), far = Math.hypot(at.x - x, at.y - y) || 1, [ux, uy] = [(at.x - x) / far, ((at.y - y) / far) * (tall ? 1 : 0.35)], turn = Math.sign(ux) || 1, all = ms + STAYS;
  const goes = Math.min(size * 0.4, Math.max(size * 0.15, far - size * 0.28 - at.w * 0.2 * Math.abs(ux))), when = (t: number) => (t * ms) / all;
  const pose = (along: number, scale: number, lean: number): Keyframe => ({ translate: `${(ux * along).toFixed(1)}px ${(uy * along).toFixed(1)}px`, scale: scale.toFixed(3), rotate: `${(lean * turn).toFixed(2)}deg` });
  holder.classList.add('yg-strikes-last');
  if (!tall) holder.style.transformOrigin = '50% 16%'; // it grows downwards: its head stays in the window as it strikes
  const moves = fromNow(holder.animate([
    { translate: `${from.x - x}px ${from.y - y}px`, scale: (from.w / size).toFixed(3), rotate: '0deg', opacity: 0, easing: 'cubic-bezier(.1, .7, .3, 1)' },
    { ...pose(0, 1, 0), opacity: 1, offset: when(part * 0.26), easing: 'ease-in-out' }, { ...pose(-size * 0.05, 1.02, -2), opacity: 1, offset: when(part * 0.55), easing: 'ease-in-out' },
    { ...pose(-size * 0.1, 1.05, -4), opacity: 1, offset: when(part * 0.86), easing: 'cubic-bezier(.7, 0, 1, .55)' }, { ...pose(goes, 1.2, 4), opacity: 1, offset: when(part), easing: 'linear' },
    { ...pose(goes, 1.2, 4), opacity: 1, offset: when(part + (1 - part) * 0.12), easing: 'cubic-bezier(.1, .7, .3, 1)' }, { ...pose(goes * 0.35, 1.06, 1), opacity: 1, offset: when(part + (1 - part) * 0.7), easing: 'ease-in-out' },
    { ...pose(goes * 0.3, 1.05, 1), opacity: 1, offset: when(1.12), easing: 'ease-in' }, { ...pose(goes * 0.3, 1.09, 1), opacity: 0 },
  ], { duration: all, fill: 'both' }));
  moves.onfinish = moves.oncancel = () => holder.remove();
}

/** The painting of whoever comes stands over the whole court while it hangs there, and goes down into the stone as that falls. `part`: how much of
 *  `ms` it is in the air for. Its stone is not seen until then: with its number it hung before the face (29 December 2026). */
export function appears(court: Element, painting: HTMLImageElement, at: DOMRect, colour: string, ms: number, part: number): void {
  const base = court.getBoundingClientRect(), size = Math.min(base.width * 1.02, base.height * 0.98), left = (base.width - size) / 2, top = (base.height - size) / 2, holder = figure(court, painting, colour, base.width / 2, base.height / 2, size);
  holder.style.transformOrigin = `${at.left + at.width / 2 - base.left - left}px ${at.top + at.height / 2 - base.top - top}px`;
  const goes = fromNow(holder.animate([
    { opacity: 0, transform: 'scale(.72)', easing: 'cubic-bezier(.1, .7, .3, 1)' }, { opacity: 1, transform: 'scale(.98)', offset: part * 0.34 }, { opacity: 1, transform: 'scale(1)', offset: part * 0.8, easing: 'cubic-bezier(.7, 0, 1, .7)' },
    { opacity: 0.75, transform: 'scale(.14)', offset: part }, { opacity: 0, transform: 'scale(.1)', offset: Math.min(1, part * 1.04) }, { opacity: 0, transform: 'scale(.1)' },
  ], { duration: ms }));
  goes.onfinish = goes.oncancel = () => holder.remove();
}
