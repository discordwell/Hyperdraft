/**
 * What a blow looks like: one for each class, one for beasts and one for dragons. Each is a few pieces of coloured glass
 * between leads, drawn over the one it hits, at a time from 0 to 1. `HIT` is when it lands.
 */
export type Look = 'Mage' | 'Warrior' | 'Hunter' | 'Paladin' | 'Priest' | 'Rogue' | 'Shaman' | 'Warlock' | 'Druid' | 'Neutral' | 'Beast' | 'Dragon' | 'heals';

export interface Blow {
  look: Look;
  /** Where it comes from and where it lands, in pixels. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** Pixels in one unit; a pane is 176 by 226 of them. */
  u: number;
  /** It is thrown from afar; otherwise the one that strikes goes there itself. */
  thrown: boolean;
  seed: number;
}

type X = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type P = [number, number];

export const HIT = 0.24;
/** How long one is drawn, in ms, and after how many it lands. */
export const LONG = 640;
export const HIT_MS = LONG * HIT;
const LEAD = '#1b1215';
/** Hot, plain and deep glass. */
const GLASS: Record<Look, [string, string, string]> = {
  Mage: ['#f2fbff', '#8fd0ff', '#3f6fe6'], Warrior: ['#fff3cc', '#ffb340', '#d6451c'], Hunter: ['#fbffdc', '#c5dc4e', '#5f8a26'],
  Paladin: ['#fffdea', '#ffdb62', '#e89a14'], Priest: ['#ffffff', '#ecd9ff', '#a97ff0'], Rogue: ['#f7f0ff', '#a88bea', '#46307c'],
  Shaman: ['#f2ffff', '#74e8f2', '#1a94c4'], Warlock: ['#ffe3f4', '#f0459a', '#7a0f49'], Druid: ['#f6ffdf', '#8ade5c', '#2c8238'],
  Neutral: ['#ffffff', '#f0e2c2', '#b59a6c'], Beast: ['#fffbe6', '#f1c56a', '#a8581c'], Dragon: ['#fff6cf', '#ff9a2e', '#cf2a16'], heals: ['#ffffff', '#b8f5b4', '#3fae6a'],
};

const ease = (t: number) => 1 - (1 - t) ** 3;
const span = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const dice = (seed: number) => (n: number) => {
  const v = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** One piece of glass: its colour, a lighter heart, and the lead round it. */
function piece(x: X, points: P[], fill: string, alpha: number, lead = 3) {
  if (alpha <= 0) return;
  x.globalAlpha = Math.min(1, alpha);
  x.beginPath();
  points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.fillStyle = fill;
  x.fill();
  x.lineWidth = lead;
  x.lineJoin = 'round';
  x.strokeStyle = LEAD;
  x.stroke();
}

function shine(x: X, r: number, colour: string, alpha: number) {
  if (alpha <= 0) return;
  const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, `${colour}00`);
  x.save();
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = Math.min(1, alpha);
  x.fillStyle = g;
  x.fillRect(-r, -r, 2 * r, 2 * r);
  x.restore();
}

function at(x: X, [a, b]: P, turn: number, size: number, draw: () => void) {
  x.save();
  x.translate(a, b);
  x.rotate(turn);
  x.scale(size, size);
  draw();
  x.restore();
}

/** A long lens, as a cut leaves: from a to b, `w` wide in its middle, bent by `bend`. */
function lens(a: P, b: P, w: number, bend: number, upto = 1): P[] {
  const n = 9, out: P[] = [], back: P[] = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * upto, off = Math.sin(Math.PI * s) * bend, half = Math.sin(Math.PI * Math.min(1, s / Math.max(upto, 0.01)) ** 0.8) * w * 0.5;
    const cx = a[0] + dx * s + nx * off, cy = a[1] + dy * s + ny * off;
    out.push([cx + nx * half, cy + ny * half]);
    back.unshift([cx - nx * half, cy - ny * half]);
  }
  return [...out, ...back];
}

const star = (r: number, thin = 0.22): P[] => Array.from({ length: 8 }, (_, i): P => {
  const a = (i * Math.PI) / 4, d = i % 2 ? r * thin : r;
  return [Math.cos(a) * d, Math.sin(a) * d];
});

function moon(r: number): P[] {
  const outer = Array.from({ length: 15 }, (_, i): P => { const a = -1.9 + (3.8 * i) / 14; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const inner = Array.from({ length: 13 }, (_, i): P => { const a = 1.62 - (3.24 * i) / 12; return [Math.cos(a) * r * 0.78 - r * 0.26, Math.sin(a) * r * 0.9]; });
  return [...outer, ...inner];
}

const leaf: P[] = [[0, -26], [10, -12], [12, 4], [6, 18], [0, 26], [-6, 18], [-12, 4], [-10, -12]];
const flame: P[] = [[0, -58], [9, -34], [22, -18], [25, 6], [14, 24], [0, 30], [-14, 24], [-25, 6], [-14, -12], [-10, -32]];

/** Splinters thrown out from where it landed. */
function splinters(x: X, t: number, roll: (n: number) => number, glass: string[], n: number, far: number, size: number, fall = 90) {
  const s = span(t, HIT, 1), e = ease(s);
  for (let i = 0; i < n; i++) {
    const a = ((i + roll(i) * 0.7) / n) * Math.PI * 2, d = far * (0.55 + 0.6 * roll(i + 40)) * e, r = size * (0.6 + 0.8 * roll(i + 80));
    at(x, [Math.cos(a) * d, Math.sin(a) * d + fall * s * s], a + s * 3 * (roll(i + 9) - 0.5), 1, () => piece(x, [[r, 0], [-r * 0.7, r * 0.5], [-r * 0.5, -r * 0.45]], glass[i % 3], 1.25 * (1 - s), 2.4));
  }
}

type Draw = (x: X, t: number, s: number, roll: (n: number) => number, c: [string, string, string]) => void;

/** Each in units about the middle of what it hits; `t` the whole, `s` from the moment it lands. */
const LAND: Record<Look, Draw> = {
  Mage: (x, _t, s, roll, c) => {
    at(x, [-14, 0], -1.1 + 1.5 * ease(s), 0.7 + 0.5 * ease(s), () => { piece(x, moon(78), c[1], 1.6 * (1 - s)); piece(x, moon(56).map(([a, b]): P => [a + 12, b]), c[0], 1.6 * (1 - s), 2); });
    for (let i = 0; i < 7; i++) {
      const a = roll(i) * 6.28, d = (50 + 70 * roll(i + 5)) * ease(s);
      at(x, [Math.cos(a) * d, Math.sin(a) * d], s, 1, () => piece(x, star(10 + 14 * roll(i + 20)), c[i % 2 ? 0 : 2], 1.5 * (1 - s), 2));
    }
  },
  Warrior: (x, t, s, roll, c) => {
    const e = ease(span(s, 0, 0.35));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28 + 0.2, r = (44 + 52 * (i % 2)) * e;
      piece(x, [[Math.cos(a - 0.3) * r * 0.32, Math.sin(a - 0.3) * r * 0.32], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + 0.3) * r * 0.32, Math.sin(a + 0.3) * r * 0.32]], c[1 + (i % 2)], 1.5 * (1 - s));
    }
    at(x, [0, 0], 0.3, 0.5 + 0.5 * e, () => piece(x, Array.from({ length: 6 }, (_, i): P => [Math.cos((i * Math.PI) / 3) * 30, Math.sin((i * Math.PI) / 3) * 30]), c[0], 1.6 * (1 - s)));
    splinters(x, t, roll, c, 12, 130, 13);
  },
  Hunter: (x, _t, s, roll, c) => {
    // The arrow has gone in, and quivers.
    at(x, [0, 0], Math.sin(s * 34) * 0.07 * (1 - s), 1, () => {
      const a = 1.9 * (1 - s);
      piece(x, [[0, -4], [-96, -4], [-96, 4], [0, 4]], c[2], a, 2.4);
      for (const side of [-1, 1]) for (const k of [0, 1]) piece(x, [[-78 - k * 14, 0], [-104 - k * 14, side * 17], [-92 - k * 14, side * 17], [-64 - k * 14, 0]], c[k], a, 2);
      piece(x, [[-10, -13], [16, 0], [-10, 13]], c[0], a, 2.4);
    });
    splinters(x, HIT + s * (1 - HIT), roll, c, 7, 74, 9);
  },
  Beast: (x, _t, s, _roll, c) => {
    for (const i of [-1, 0, 1]) {
      const g = span(s, 0.02 + (i + 1) * 0.05, 0.3 + (i + 1) * 0.05);
      if (g > 0) piece(x, lens([i * 38 + 40, -92], [i * 38 - 34, 92], 25 - Math.abs(i) * 5, 16, g), i ? c[1] : c[0], 1.7 * (1 - s), 3.2);
    }
  },
  Paladin: (x, _t, s, _roll, c) => {
    const down = ease(span(s, 0, 0.2)), a = 1.8 * (1 - s);
    for (let i = 0; i < 10; i++) {
      const r = 116 * ease(s), w = (i / 10) * 6.28 + 0.31;
      piece(x, [[Math.cos(w - 0.1) * r * 0.45, Math.sin(w - 0.1) * r * 0.45], [Math.cos(w) * r, Math.sin(w) * r], [Math.cos(w + 0.1) * r * 0.45, Math.sin(w + 0.1) * r * 0.45]], c[2], 1.2 * (1 - s), 2);
    }
    x.translate(0, -150 * (1 - down));
    piece(x, [[-10, -84], [10, -84], [11, 40], [0, 70], [-11, 40]], c[0], a);
    piece(x, [[0, -84], [10, -84], [11, 40], [0, 70]], c[1], a, 2);
    piece(x, [[-36, -98], [36, -98], [30, -82], [-30, -82]], c[2], a);
    piece(x, [[-7, -132], [7, -132], [7, -98], [-7, -98]], c[1], a);
  },
  Priest: (x, _t, s, _roll, c) => {
    for (const k of [0, 1]) {
      const g = span(s, k * 0.16, 0.85 + k * 0.15), r = 26 + 84 * ease(g), w = 20 * (1 - g) + 3;
      for (let i = 0; i < 12 && g > 0; i++) {
        const a = (i / 12) * 6.28 + k * 0.26, b = a + 0.46;
        piece(x, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r], [Math.cos(b) * (r + w), Math.sin(b) * (r + w)], [Math.cos(a) * (r + w), Math.sin(a) * (r + w)]], c[(i + k) % 3], 1.6 * (1 - g), 2);
      }
    }
    at(x, [0, 0], 0, 0.6 + s, () => piece(x, star(46, 0.16), c[0], 1.5 * (1 - s), 2.4));
  },
  Rogue: (x, _t, s, roll, c) => {
    const one = span(s, 0, 0.16), two = span(s, 0.14, 0.3), a = 1.9 * (1 - s);
    if (one > 0) piece(x, lens([-96, -70], [92, 58], 17, 9, one), c[0], a);
    if (two > 0) piece(x, lens([92, -78], [-88, 72], 17, -9, two), c[1], a);
    splinters(x, HIT + s * (1 - HIT), roll, [c[2], c[1], c[2]], 8, 90, 9, 40);
  },
  Shaman: (x, _t, s, roll, c) => {
    const flick = Math.floor(s * 9), a = s < 0.62 ? 1 - (flick % 3 === 2 ? 0.6 : 0) : 1.9 * (1 - s) / 0.76;
    const jag: P[] = Array.from({ length: 9 }, (_, i) => [i === 8 ? 0 : (roll(i + flick * 11) - 0.5) * 92, -560 + 70 * i]);
    const width = (i: number) => 3 + i * 1.7;
    piece(x, [...jag.map(([p, q], i): P => [p - width(i), q]), [0, 26], ...jag.map(([p, q], i): P => [p + width(i), q + 6]).reverse()], c[1], a);
    piece(x, [...jag.map(([p, q], i): P => [p - width(i) * 0.3, q]), ...jag.map(([p, q], i): P => [p + width(i) * 0.3, q + 4]).reverse()], c[0], a, 0.01);
    for (let i = 0; i < 6; i++) {
      const w = (i / 6) * 6.28 + 0.4, r = 92 * ease(s);
      piece(x, lens([Math.cos(w) * 16, Math.sin(w) * 16], [Math.cos(w) * r, Math.sin(w) * r], 11, i % 2 ? 9 : -9), c[i % 2 ? 1 : 2], 1.4 * (1 - s), 2.2);
    }
  },
  Warlock: (x, _t, s, roll, c) => {
    for (let i = 0; i < 9; i++) {
      const g = span(s, roll(i) * 0.25, 0.75 + roll(i) * 0.25), p = (i / 8 - 0.5) * 150, near = 1 - Math.abs(p) / 130;
      if (g > 0) at(x, [p + Math.sin(g * 9 + i) * 5, 86 - 84 * g - 26 * near], Math.sin(g * 11 + i * 2) * 0.16, (0.55 + near) * (0.5 + 0.7 * Math.sin(Math.PI * g)), () => { piece(x, flame, c[i % 2 ? 2 : 1], 1.7 * (1 - g)); at(x, [0, 8], 0, 0.5, () => piece(x, flame, c[0], 1.5 * (1 - g), 3)); });
    }
  },
  Dragon: (x, t, s, roll, c) => {
    for (let i = 0; i < 11; i++) {
      const g = span(s, roll(i) * 0.2, 0.8 + roll(i) * 0.2), w = (i / 11) * 6.28, d = 86 * ease(g);
      if (g > 0) at(x, [Math.cos(w) * d, Math.sin(w) * d * 0.9 - 20 * g], w + Math.PI / 2, 0.6 + 0.8 * Math.sin(Math.PI * g), () => { piece(x, flame, c[i % 2 ? 2 : 1], 1.7 * (1 - g)); at(x, [0, 8], 0, 0.5, () => piece(x, flame, c[0], 1.5 * (1 - g), 3)); });
    }
    splinters(x, t, roll, c, 8, 130, 10, -50);
  },
  Druid: (x, _t, s, roll, c) => {
    for (let i = 0; i < 11; i++) {
      const w = (i / 11) * 6.28 + 2.6 * ease(s), d = 24 + 92 * ease(s) * (0.7 + 0.4 * roll(i));
      at(x, [Math.cos(w) * d, Math.sin(w) * d], w + 1.9, 0.75 + 0.5 * roll(i + 30), () => { piece(x, leaf, c[i % 3 ? 1 : 2], 1.6 * (1 - s)); piece(x, [[0, -26], [10, -12], [12, 4], [6, 18], [0, 26]], c[i % 3 ? 2 : 1], 1.6 * (1 - s), 1.5); });
    }
    for (const side of [-1, 1]) piece(x, lens([side * 64, 78], [side * -12, -84], 17, side * 34, ease(span(s, 0, 0.3))), side > 0 ? c[2] : c[1], 1.5 * (1 - s));
  },
  Neutral: (x, t, s, roll, c) => {
    at(x, [0, 0], 0.4, 0.5 + 0.9 * ease(s), () => piece(x, Array.from({ length: 14 }, (_, i): P => { const a = (i / 14) * 6.28, r = i % 2 ? 22 : 62; return [Math.cos(a) * r, Math.sin(a) * r]; }), c[0], 1.4 * (1 - s)));
    splinters(x, t, roll, c, 9, 104, 12);
  },
  heals: (x, _t, s, roll, c) => {
    for (let i = 0; i < 9; i++) {
      const g = span(s, roll(i) * 0.3, 0.7 + roll(i) * 0.3);
      if (g > 0) at(x, [(i / 8 - 0.5) * 140, 80 - 150 * g * (0.6 + 0.5 * roll(i + 9))], 0, 0.8, () => piece(x, star(10 + 12 * roll(i + 4), 0.3), c[i % 3], 1.6 * Math.sin(Math.PI * g), 2));
    }
  },
};

/** What flies there, for those that throw it. */
function flies(x: X, { look, from, to, u, seed }: Blow, t: number) {
  if (look === 'Shaman' || look === 'Paladin' || look === 'heals' || t >= HIT) return;
  const s = (t / HIT) ** 1.5, c = GLASS[look], dx = to.x - from.x, dy = to.y - from.y, turn = Math.atan2(dy, dx), back = Math.min(s, 0.32);
  x.save();
  x.translate(from.x + dx * s, from.y + dy * s);
  x.rotate(turn);
  const tail = Math.hypot(dx, dy) * back;
  x.scale(u, u);
  piece(x, lens([-tail / u, 0], [0, 0], 20, 0), c[2], 0.75, 2);
  if (look === 'Hunter') {
    piece(x, [[0, -4], [-96, -4], [-96, 4], [0, 4]], c[2], 1, 2.4);
    piece(x, [[-10, -13], [16, 0], [-10, 13]], c[0], 1, 2.4);
  } else if (look === 'Warlock' || look === 'Dragon') at(x, [0, 0], Math.PI / 2, 0.75, () => { piece(x, flame, c[1], 1); at(x, [0, 8], 0, 0.5, () => piece(x, flame, c[0], 1)); });
  else if (look === 'Mage') at(x, [0, 0], t * 30, 0.46, () => piece(x, moon(70), c[0], 1, 5));
  else if (look === 'Druid') at(x, [0, 0], t * 40 + seed, 1.1, () => piece(x, leaf, c[1], 1));
  else at(x, [0, 0], t * 26, 1, () => piece(x, star(26, 0.36), c[0], 1));
  x.restore();
}

export function drawBlow(x: X, blow: Blow, t: number) {
  const { look, from, to, u, thrown, seed } = blow, c = GLASS[look];
  x.save();
  if (thrown) flies(x, blow, t);
  if (t >= HIT) {
    const s = (t - HIT) / (1 - HIT);
    x.translate(to.x, to.y);
    x.scale(u, u);
    shine(x, 150, c[1], 0.8 * (1 - s) ** 2);
    if (look === 'Hunter' && thrown) x.rotate(Math.atan2(to.y - from.y, to.x - from.x));
    LAND[look](x, t, s, dice(seed), c);
  }
  x.restore();
  x.globalAlpha = 1;
}

/** A stone of the hearth on its way into a hero: it lifts out of its bed, burning, and goes in. */
export interface Thrown {
  from: { x: number; y: number };
  to: { x: number; y: number };
  picture: ImageBitmap | null;
  size: [number, number];
  t0: number;
  ms: number;
  /** How far its way bends to one side, as a share of its length. */
  bend: number;
}

export function drawThrown(x: X, { from, to, picture, size: [w, h], bend }: Thrown, t: number) {
  const [hot, plain] = GLASS.Dragon, dx = to.x - from.x, dy = to.y - from.y, by = { x: from.x + dx * 0.3 - dy * bend, y: from.y + dy * 0.3 + dx * bend - h };
  const way = (s: number): P => [(1 - s) ** 2 * from.x + 2 * s * (1 - s) * by.x + s * s * to.x, (1 - s) ** 2 * from.y + 2 * s * (1 - s) * by.y + s * s * to.y];
  const s = t ** 1.7, [px, py] = way(s);
  x.save();
  // Its tail: where it has just been.
  for (let i = 9; i > 0; i--) {
    const [a, b] = way(Math.max(0, s - i * 0.035 * Math.min(1, t * 2)));
    x.globalAlpha = 0.5 * (1 - i / 10);
    x.fillStyle = i % 2 ? plain : hot;
    x.beginPath();
    x.arc(a, b, w * 0.34 * (1 - i / 13), 0, Math.PI * 2);
    x.fill();
  }
  x.translate(px, py);
  x.save();
  shine(x, w * 1.7, plain, 0.9);
  x.restore();
  x.globalAlpha = 1;
  x.rotate(s * 5);
  const grown = 1 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.1));
  if (picture) x.drawImage(picture, (-w * grown) / 2, (-h * grown) / 2, w * grown, h * grown);
  else piece(x, [[0, -h / 2], [w / 2, 0], [0, h / 2], [-w / 2, 0]], hot, 1);
  x.restore();
}
