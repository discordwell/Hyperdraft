/** Everything that grows on the cloth, drawn as a weaver would: plants, trees, rabbits and birds. */
import { CREAM, GOLD, INK, LAND, mix, mixed, type Brush, type Dice, type Dye, type Palette } from './dye';

const TURN = Math.PI * 2;

function dot(c: Brush, x: number, y: number, r: number, colour: string, edge = true) {
  c.beginPath();
  c.arc(x, y, r, 0, TURN);
  c.fillStyle = colour;
  c.fill();
  if (!edge) return;
  c.lineWidth = 0.9;
  c.strokeStyle = `${INK}90`;
  c.stroke();
}

function leaf(c: Brush, x: number, y: number, a: number, len: number, w: number, lo: string, hi: string, bend = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.25, -w, len * 0.7, -w * 0.9 + bend, len, bend);
  c.bezierCurveTo(len * 0.7, w * 0.8 + bend, len * 0.25, w, 0, 0);
  c.fillStyle = lo;
  c.fill();
  c.lineWidth = 1.1;
  c.strokeStyle = `${INK}a8`;
  c.stroke();
  c.beginPath();
  c.moveTo(1, 0);
  c.bezierCurveTo(len * 0.25, -w * 0.85, len * 0.7, -w * 0.75 + bend, len * 0.96, bend);
  c.quadraticCurveTo(len * 0.5, bend * 0.3, 1, 0);
  c.fillStyle = hi;
  c.fill();
  c.restore();
}

function oakleaf(c: Brush, x: number, y: number, a: number, len: number, lo: string, hi: string) {
  const w = len * 0.34, lobes = [0.62, 0.95, 1, 0.6];
  const upper = () => lobes.forEach((k, i) => c.quadraticCurveTo(len * (i / 4 + 0.16), -w * k * 1.35, len * ((i + 1) / 4), -w * k * 0.52));
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(0, 0);
  upper();
  c.lineTo(len, 0);
  c.lineTo(len, w * 0.3);
  for (let i = 3; i >= 0; i--) c.quadraticCurveTo(len * (i / 4 + 0.12), w * lobes[i] * 1.35, len * (i / 4), i ? w * lobes[i] * 0.45 : 0);
  c.fillStyle = lo;
  c.fill();
  c.lineWidth = 1.2;
  c.strokeStyle = `${INK}b8`;
  c.stroke();
  c.beginPath();
  c.moveTo(0, 0);
  upper();
  c.lineTo(len, 0);
  c.closePath();
  c.globalAlpha = 0.8;
  c.fillStyle = hi;
  c.fill();
  c.restore();
}

type Head = (c: Brush, x: number, y: number, r: number, a: number, colour: string) => void;
const HEADS: Record<string, Head> = {
  daisy(c, x, y, r, a, colour) {
    for (let i = 0; i < 9; i++) {
      const t = a + (i * TURN) / 9;
      c.beginPath();
      c.ellipse(x + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.62, r * 0.44, r * 0.23, t, 0, TURN);
      c.fillStyle = i % 2 ? colour : mix(colour, INK, 0.14);
      c.fill();
      c.lineWidth = 0.9;
      c.strokeStyle = `${INK}90`;
      c.stroke();
    }
    dot(c, x, y, r * 0.3, '#d99f3f');
  },
  rose(c, x, y, r, a, colour) {
    for (let i = 0; i < 5; i++) dot(c, x + Math.cos(a + i * Math.PI * 0.4) * r * 0.52, y + Math.sin(a + i * Math.PI * 0.4) * r * 0.52, r * 0.48, i % 2 ? colour : mix(colour, INK, 0.1));
    for (let i = 0; i < 5; i++) dot(c, x + Math.cos(a + 0.63 + i * Math.PI * 0.4) * r * 0.3, y + Math.sin(a + 0.63 + i * Math.PI * 0.4) * r * 0.3, r * 0.2, mix(colour, '#a8393f', 0.45), false);
    dot(c, x, y, r * 0.24, GOLD);
  },
  pink(c, x, y, r, a, colour) {
    c.save();
    c.translate(x, y);
    c.rotate(a + Math.PI / 2);
    c.beginPath();
    c.moveTo(-r * 0.2, r * 0.5);
    c.lineTo(-r * 0.95, -r * 0.3);
    for (let i = 0; i <= 6; i++) c.lineTo(-r * 0.95 + (i * r * 1.9) / 6, -r * (0.55 + (i % 2 ? 0.02 : 0.32) + 0.25 * Math.sin((i / 6) * Math.PI)));
    c.lineTo(r * 0.95, -r * 0.3);
    c.lineTo(r * 0.2, r * 0.5);
    c.closePath();
    c.fillStyle = colour;
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = `${INK}a0`;
    c.stroke();
    c.beginPath();
    for (const k of [-0.5, 0, 0.5]) {
      c.moveTo(0, r * 0.3);
      c.lineTo(k * r, -r * 0.55);
    }
    c.strokeStyle = mix(colour, '#8f2f3a', 0.6);
    c.stroke();
    c.beginPath();
    c.ellipse(0, r * 0.62, r * 0.27, r * 0.42, 0, 0, TURN);
    c.fillStyle = '#7f9a68';
    c.fill();
    c.strokeStyle = `${INK}a0`;
    c.stroke();
    c.restore();
  },
  bell(c, x, y, r, _a, colour) {
    for (const [dx, dy, k] of [[-0.55, 0.1, 0.8], [0.6, 0.25, 0.8], [0, -0.2, 1]]) {
      c.save();
      c.translate(x + dx * r, y + dy * r);
      c.scale(k, k);
      c.beginPath();
      c.moveTo(0, -r * 0.6);
      c.bezierCurveTo(r * 0.55, -r * 0.5, r * 0.35, r * 0.1, r * 0.6, r * 0.5);
      c.lineTo(r * 0.22, r * 0.3);
      c.lineTo(0, r * 0.56);
      c.lineTo(-r * 0.22, r * 0.3);
      c.lineTo(-r * 0.6, r * 0.5);
      c.bezierCurveTo(-r * 0.35, r * 0.1, -r * 0.55, -r * 0.5, 0, -r * 0.6);
      c.fillStyle = colour;
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = `${INK}a0`;
      c.stroke();
      c.restore();
    }
  },
  pansy(c, x, y, r, _a, colour) {
    for (const [t, k] of [[-2.3, 0.55], [-0.84, 0.55], [Math.PI * 0.92, 0.5], [0.25, 0.5], [1.57, 0.6]]) {
      dot(c, x + Math.cos(t) * r * 0.5, y + Math.sin(t) * r * 0.5, r * k, t > 1 && t < 2 ? mix(colour, CREAM, 0.55) : colour);
    }
    dot(c, x, y, r * 0.2, '#7a2f4a');
  },
  berry(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y + r);
    c.bezierCurveTo(x + r * 1.2, y + r * 0.1, x + r * 0.7, y - r * 0.7, x, y - r * 0.5);
    c.bezierCurveTo(x - r * 0.7, y - r * 0.7, x - r * 1.2, y + r * 0.1, x, y + r);
    c.fillStyle = '#c94a45';
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = `${INK}b0`;
    c.stroke();
    for (const [i, j] of [[-0.3, 0], [0.3, 0], [0, 0.35], [0, -0.15]]) dot(c, x + i * r, y + j * r, 1, '#f3e0a8', false);
    for (const t of [-2.4, -1.57, -0.7]) leaf(c, x, y - r * 0.5, t, r * 0.7, r * 0.2, '#6f9160', '#a9bd7e');
  },
  thistle(c, x, y, r, _a, colour) {
    dot(c, x, y + r * 0.25, r * 0.55, '#7f9a68');
    for (let i = -3; i <= 3; i++) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + i * r * 0.3, y - r * (1 - Math.abs(i) * 0.1));
      c.lineWidth = 2;
      c.strokeStyle = i % 2 ? colour : mix(colour, INK, 0.2);
      c.stroke();
    }
  },
};
const KINDS = Object.keys(HEADS);
const CUT = ['daisy', 'rose', 'pansy', 'pink'];
const one = <T,>(of: readonly T[], r: Dice): T => of[Math.floor(r() * of.length)];

/** One plant, rooted at x, y: a tuft of leaves, a few stems, a flower on each. */
export function plant(c: Brush, x: number, y: number, s: number, pal: Palette, r: Dice) {
  const head = HEADS[one(KINDS, r)], colour = one(pal.bloom, r), [lo, hi] = pal.leaf;
  const stems = 2 + Math.floor(r() * 3), wide = 0.5 + r() * 0.35, tall = s * (44 + r() * 26), broad = r() < 0.5;
  for (let i = 0; i < stems; i++) {
    const t = stems > 1 ? (i / (stems - 1)) * 2 - 1 : 0;
    const a = -Math.PI / 2 + t * wide + (r() - 0.5) * 0.15, l = tall * (1 - Math.abs(t) * 0.28 + (r() - 0.5) * 0.12);
    const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l, mx = x + Math.cos(a) * l * 0.5 - t * l * 0.13, my = y + Math.sin(a) * l * 0.55;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(mx, my, ex, ey);
    c.lineWidth = 3 * s + 0.6;
    c.strokeStyle = `${INK}80`;
    c.stroke();
    c.lineWidth = 1.7 * s;
    c.strokeStyle = mix(lo, hi, 0.45);
    c.stroke();
    for (const [k, side] of [[0.38, 1], [0.55, -1], [0.72, 1]]) {
      const px = (1 - k) ** 2 * x + 2 * k * (1 - k) * mx + k * k * ex, py = (1 - k) ** 2 * y + 2 * k * (1 - k) * my + k * k * ey;
      leaf(c, px, py, a + side * 0.85, s * (11 + r() * 5), s * 3.6, lo, hi);
    }
    head(c, ex, ey, s * (8.4 + r() * 2.6), a, colour);
  }
  const n = 5 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    leaf(c, x, y + 1, -Math.PI / 2 + t * 1.42, s * (20 + (1 - Math.abs(t)) * 9 + r() * 5), s * (broad ? 6.4 : 3.8), lo, hi, t * s * 5);
  }
}

/** A single cut flower, for the gaps. */
export function sprig(c: Brush, x: number, y: number, s: number, pal: Palette, r: Dice) {
  const a = -Math.PI / 2 + (r() - 0.5) * 1.4, [lo, hi] = pal.leaf, l = 17 * s, ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(ex, ey);
  c.lineWidth = 1.8 * s;
  c.strokeStyle = mix(lo, hi, 0.5);
  c.stroke();
  leaf(c, x, y, a + 0.8, 11 * s, 3 * s, lo, hi);
  leaf(c, x, y, a - 0.8, 11 * s, 3 * s, lo, hi);
  HEADS[one(CUT, r)](c, ex, ey, 6.2 * s, a, one(pal.bloom, r));
}

const stroked = (c: Brush, d: string, fill: string, width: number) => {
  const p = new Path2D(d);
  c.fillStyle = fill;
  c.fill(p);
  c.lineWidth = width;
  c.strokeStyle = `${INK}d0`;
  c.stroke(p);
};

export function rabbit(c: Brush, x: number, y: number, s: number, colour: string, flip: number) {
  const shade = mix(colour, '#6b4a3c', 0.35);
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  c.lineJoin = 'round';
  stroked(c, 'M-30 -9C-37 -13 -38 -20 -31 -20C-27 -20 -25 -16 -26 -11Z', '#fbf5e4', 1.6);
  stroked(c, 'M-27 0C-34 -16 -24 -32 -6 -31C2 -31 7 -28 11 -26C13 -36 22 -40 30 -36C37 -33 39 -27 36 -24C33 -20 27 -20 24 -18C24 -10 21 -5 20 0L12 0L12 -7C8 -4 6 -2 6 0Z', colour, 1.6);
  stroked(c, 'M17 -34C8 -44 6 -56 11 -59C17 -58 21 -46 22 -37Z', colour, 1.6);
  stroked(c, 'M22 -37C18 -48 20 -60 25 -61C30 -57 29 -45 27 -37Z', shade, 1.6);
  stroked(c, 'M-25 0C-28 -14 -14 -20 -6 -12C-1 -6 -4 -2 2 0Z', shade, 1.6);
  dot(c, 29, -29, 1.7, INK, false);
  c.restore();
}

export function bird(c: Brush, x: number, y: number, s: number, colour: string, flip: number) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  c.beginPath();
  c.moveTo(-3, -2);
  c.lineTo(-4, 9);
  c.moveTo(4, -2);
  c.lineTo(4, 9);
  c.lineWidth = 2;
  c.strokeStyle = GOLD;
  c.stroke();
  stroked(c, 'M-14 -10L-36 -3L-33 -11L-14 -18Z', mix(colour, INK, 0.3), 1.5);
  stroked(c, 'M-18 -14C-10 -28 6 -28 12 -30C14 -38 26 -38 27 -30L35 -27L26 -25C24 -8 10 0 -2 0C-10 0 -16 -6 -18 -14Z', colour, 1.5);
  stroked(c, 'M-16 -12C-8 -22 6 -20 10 -16C4 -6 -8 -4 -16 -12Z', mix(colour, CREAM, 0.5), 1.5);
  dot(c, 21, -31, 1.6, INK, false);
  c.restore();
}

/** How large a tree's crown is, and where its middle lies above the foot, by its height. */
export const crownOf = (h: number) => ({ r: h * 0.36, up: h - h * 0.342 });

/** The tree of one or two kinds of land, its foot at x, y. The blossoms, one for each land, are put on it by the board. */
export function tree(c: Brush, x: number, y: number, h: number, dyes: readonly Dye[], r: Dice) {
  const [a, b = a] = dyes, bare = a === 'B' && b === 'B';
  const { r: R, up } = crownOf(h), cy = y - up;
  const bark = a === 'B' || b === 'B' ? ['#4b3a4a', '#8a7688'] : ['#6d4c37', '#b98a5c'];
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const p = (dx: number, dy: number) => `${x + h * dx} ${y - h * dy}`;
  const trunk = new Path2D(`M${p(-0.085, 0)}C${p(-0.02, 0.1)} ${p(-0.045, 0.3)} ${p(-0.03, 0.5)}L${p(0.035, 0.5)}C${p(0.03, 0.3)} ${p(0.02, 0.1)} ${p(0.095, 0)}`
    + `C${p(0.04, 0.02)} ${p(0.02, 0.015)} ${p(0, -0.012)}C${p(-0.02, 0.015)} ${p(-0.04, 0.02)} ${p(-0.085, 0)}Z`);
  c.fillStyle = bark[0];
  c.fill(trunk);
  c.lineWidth = 2;
  c.strokeStyle = INK;
  c.stroke(trunk);
  c.beginPath();
  for (const k of [-0.012, 0.008]) {
    c.moveTo(x + h * k * 1.4, y - h * 0.03);
    c.bezierCurveTo(x + h * k, y - h * 0.2, x + h * k * 0.6, y - h * 0.3, x + h * k, y - h * 0.5);
  }
  c.lineWidth = 2.4;
  c.strokeStyle = bark[1];
  c.stroke();
  const limb = (dx: number, dy: number, w: number) => {
    c.beginPath();
    c.moveTo(x, y - h * 0.42);
    c.quadraticCurveTo(x + dx * 0.25, cy + dy * 0.4 + R * 0.35, x + dx, cy + dy);
    for (const [width, colour] of [[w + 3, INK], [w, bark[0]], [w * 0.3, bark[1]]] as const) {
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.stroke();
    }
  };
  if (bare) { // a thorn: bare black limbs and a few last leaves
    for (const [t, l, w] of [[-2.75, 1.05, 7], [-2.2, 1.1, 8], [-1.6, 1.1, 8], [-1, 1.1, 8], [-0.4, 1.05, 7]]) {
      limb(Math.cos(t) * R * l, Math.sin(t) * R * l + R * 0.15, w * (h / 250));
      for (const s of [-0.6, 0.6]) {
        const bx = x + Math.cos(t) * R * l * 0.7, by = cy + Math.sin(t) * R * l * 0.7 + R * 0.15;
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(bx + Math.cos(t + s) * R * 0.42, by + Math.sin(t + s) * R * 0.42);
        c.lineWidth = 5;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 2.6;
        c.strokeStyle = bark[1];
        c.stroke();
      }
    }
    for (let i = 0; i < 46; i++) {
      const t = r() * TURN, d = R * (0.35 + 0.8 * Math.sqrt(r()));
      leaf(c, x + Math.cos(t) * d, cy + Math.sin(t) * d * 0.85 + R * 0.05, t + (r() - 0.5), h * 0.066, h * 0.017, ...LAND.B.crown);
    }
    c.restore();
    return;
  }
  for (const dx of [-0.6, 0, 0.6]) limb(dx * R, -R * 0.1, 6);
  const lobes = a === 'R' && b === 'R' ? [[0, -0.62, 0.42], [-0.4, -0.1, 0.5], [0.4, -0.1, 0.5], [0, 0.2, 0.55]] : [[0, -0.45, 0.62], [-0.6, 0, 0.6], [0.6, 0, 0.6], [0, 0.2, 0.7]];
  // The two dyes meet down the middle, in long teeth.
  const dyeAt = (px: number): Dye => (px + (r() - 0.5) * R * 0.5 < x ? a : b);
  for (const [dx, dy, k] of lobes) {
    c.beginPath();
    c.arc(x + dx * R, cy + dy * R, R * k, 0, TURN);
    c.fillStyle = LAND[dx > 0 ? b : a].under;
    c.fill();
  }
  const spots: [number, number][] = [];
  for (let n = 0; n < 2600 && spots.length < 190; n++) {
    const [dx, dy, k] = one(lobes, r), t = r() * TURN, d = R * k * Math.sqrt(r()) * 1.04, px = x + dx * R + Math.cos(t) * d, py = cy + dy * R + Math.sin(t) * d;
    if (spots.every(([u, v]) => (u - px) ** 2 + (v - py) ** 2 > (h * 0.036) ** 2)) spots.push([px, py]);
  }
  spots.sort((p1, p2) => Math.hypot(p2[0] - x, p2[1] - cy) - Math.hypot(p1[0] - x, p1[1] - cy));
  for (const [px, py] of spots) {
    const dye = dyeAt(px), [lo, hi] = LAND[dye].crown, t = Math.atan2(py - cy - R * 0.25, px - x) + (r() - 0.5) * 2.6;
    if (dye === 'G') oakleaf(c, px, py, t, h * 0.098, mix(lo, INK, r() * 0.2), mix(hi, lo, r() * 0.4));
    else if (dye === 'R') {
      for (const s of [-0.5, -0.25, 0, 0.25, 0.5]) {
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px + Math.cos(t + s) * h * 0.085, py + Math.sin(t + s) * h * 0.085);
        c.lineWidth = 3.4;
        c.strokeStyle = `${INK}c0`;
        c.stroke();
        c.lineWidth = 1.9;
        c.strokeStyle = s < 0 ? hi : lo;
        c.stroke();
      }
    } else leaf(c, px, py, t, h * 0.1, h * (dye === 'U' ? 0.03 : 0.022), mix(lo, INK, r() * 0.15), mix(hi, lo, r() * 0.35));
  }
  c.restore();
}

/** What grows at a tree's foot. */
export function roots(c: Brush, x: number, y: number, s: number, dyes: readonly Dye[], r: Dice) {
  const [a, b = a] = dyes;
  for (const dx of [-26, 0, 28]) plant(c, x + dx * s, y + 6 + r() * 5, s * 0.62, { ...LAND[a], leaf: mixed(LAND[a].leaf, LAND.G.leaf, 0.4), bloom: [...LAND[a].bloom, ...LAND[b].bloom] }, r);
}
