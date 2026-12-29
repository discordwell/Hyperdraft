/** The cloth behind the match: two countries dyed by their lands, a madder field between them, flowers all over it. */
import { FIELD, INK, GOLD, CREAM, LAND, dice, mix, mixed, type Brush, type Dice, type Dye, type Palette } from './dye';
import { bird, plant, rabbit, roots, sprig, tree } from './plants';

/** A border between two grounds: its height, how far its middle hangs, and how it ripples. */
export interface Hem {
  y: number;
  hang: number;
  ripple: [number, number];
}
export interface Beast {
  what: 'rabbit' | 'bird';
  x: number;
  y: number;
  s: number;
  flip: 1 | -1;
  dye: string;
}
export interface GroundPlan {
  w: number;
  h: number;
  /** Pixels to a unit. */
  k: number;
  scale: number;
  theirs: Hem;
  mine: Hem;
  dyes: { foe: Dye[]; you: Dye[] };
  /** How wide the woven edge is; none for a scene that is cut out of the middle. */
  border: number | null;
  beasts: Beast[];
}

const at = (hem: Hem, w: number) => (x: number) => hem.y + hem.hang * Math.sin((Math.PI * x) / w) + hem.ripple[0] * Math.sin(x / hem.ripple[1]);

function sow(w: number, h: number, ok: (x: number, y: number) => boolean, gap: number, r: Dice, tries: number): [number, number][] {
  const side = gap, held = new Map<string, [number, number][]>(), all: [number, number][] = [];
  for (let i = 0; i < tries; i++) {
    const x = r() * w, y = r() * (h + 40);
    if (!ok(x, y)) continue;
    const cx = Math.floor(x / side), cy = Math.floor(y / side);
    let free = true;
    for (let u = cx - 1; free && u <= cx + 1; u++) {
      for (let v = cy - 1; free && v <= cy + 1; v++) free = (held.get(`${u},${v}`) ?? []).every(([p, q]) => (p - x) ** 2 + ((q - y) / 1.05) ** 2 > gap * gap);
    }
    if (!free) continue;
    const key = `${cx},${cy}`;
    held.set(key, [...(held.get(key) ?? []), [x, y]]);
    all.push([x, y]);
  }
  return all.sort((a, b) => a[1] - b[1]);
}

/** Wool never takes a dye quite evenly: faint bands across the cloth. */
function abrash(c: Brush, w: number, h: number, r: Dice) {
  for (let y = 0; y < h; y += 2) {
    const k = r();
    if (k >= 0.5) continue;
    c.fillStyle = `${k < 0.25 ? '#000000' : '#ffffff'}08`;
    c.fillRect(0, y, w, 2);
  }
  for (let i = 0; i < 26; i++) {
    const y = r() * h, tall = 6 + r() * 26;
    c.fillStyle = `${r() < 0.5 ? INK : '#ffd9b0'}0b`;
    c.fillRect(0, y, w, tall);
  }
}

/** Every pass of the weft lands a little to one side of the last, so that all edges become teeth. */
export function woven(src: OffscreenCanvas, k: number, r: Dice): OffscreenCanvas {
  const out = new OffscreenCanvas(src.width, src.height), o = out.getContext('2d')!, step = Math.max(1, Math.round(1.5 * k));
  const far = [0, 1.6, -1.1, 0.7, -1.7, 1.2, -0.4, 1.9, -1.4];
  for (let y = 0, i = 0; y < out.height; y += step, i++) o.drawImage(src, 0, y, src.width, step, Math.round((far[i % 9] + (r() - 0.5) * 0.8) * k * 0.8), y, src.width, step);
  return out;
}

export function ground(plan: GroundPlan): OffscreenCanvas {
  const { w, h, k, scale: S } = plan, src = new OffscreenCanvas(Math.round(w * k), Math.round(h * k)), c = src.getContext('2d')!, r = dice(7);
  c.scale(k, k);
  const theirs = at(plan.theirs, w), mine = at(plan.mine, w);
  const country = (edge: (x: number) => number, up: boolean) => {
    const p = new Path2D(), end = up ? -5 : h + 5;
    p.moveTo(-5, end);
    for (let x = -5; x <= w + 5; x += 5) p.lineTo(x, edge(x));
    p.lineTo(w + 5, end);
    p.closePath();
    return p;
  };
  c.fillStyle = FIELD.ground;
  c.fillRect(0, 0, w, h);
  abrash(c, w, h, r);
  for (const [x, y] of sow(w, h, (x, y) => y > theirs(x) + 24 && y < mine(x) + 30, 74 * S, r, 4000)) plant(c, x, y, S * 0.78, FIELD, r);
  for (const [x, y] of sow(w, h, (x, y) => y > theirs(x) + 16 && y < mine(x) + 6, 58 * S, r, 900)) sprig(c, x, y, S * 0.82, FIELD, r);
  for (const b of plan.beasts) (b.what === 'bird' ? bird : rabbit)(c, b.x, b.y, b.s, b.dye, b.flip);
  for (const [who, edge, up] of [['foe', theirs, true], ['you', mine, false]] as const) {
    const [a, b = a] = plan.dyes[who].map((d) => LAND[d]), pal: Palette = { ground: a.ground, leaf: a.leaf, bloom: [...a.bloom, ...b.bloom] };
    c.save();
    c.clip(country(edge, up));
    c.fillStyle = pal.ground;
    c.fillRect(0, 0, w, h);
    abrash(c, w, h, r);
    const both: Palette = { ...pal, leaf: mixed(a.leaf, b.leaf) };
    for (const [x, y] of sow(w, h, (x, y) => (up ? y < edge(x) + 14 : y > edge(x) + 26), 66 * S, r, 5000)) plant(c, x, y, S, r() < 0.3 ? both : pal, r);
    for (const [x, y] of sow(w, h, (x, y) => (up ? y < edge(x) + 14 : y > edge(x)), 60 * S, r, 700)) sprig(c, x, y, S * 0.8, pal, r);
    c.fillStyle = `${pal.ground}66`; // what grows behind stays behind
    c.fillRect(0, 0, w, h);
    c.restore();
    c.beginPath();
    for (let x = -5; x <= w + 5; x += 5) c.lineTo(x, edge(x));
    c.lineWidth = 7;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = mix(a.leaf[1], GOLD, 0.4);
    c.stroke();
    if (!up) for (let x = 10; x < w; x += 34 * S + r() * 30) plant(c, x, edge(x) + 4, S * (0.62 + r() * 0.25), pal, r);
  }
  if (plan.border) edge(c, w, h, plan.border);
  return woven(src, k, r);
}

/** The woven edge it is hung by. */
function edge(c: Brush, w: number, h: number, b: number) {
  const edging = (x: number, y: number, bw: number, bh: number) => {
    const tall = bh > bw, n = (tall ? bh : bw) / (b * 1.6);
    c.fillStyle = INK;
    c.fillRect(x, y, bw, bh);
    c.fillStyle = '#8f2f37';
    if (tall) c.fillRect(x + 1, y, bw - 2, bh);
    else c.fillRect(x, y + 1, bw, bh - 2);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * b * 1.6;
      c.save();
      c.translate(tall ? x + bw / 2 : x + u, tall ? y + u : y + bh / 2);
      c.rotate(Math.PI / 4);
      c.fillStyle = i % 2 ? GOLD : CREAM;
      c.fillRect(-b * 0.22, -b * 0.22, b * 0.44, b * 0.44);
      c.restore();
    }
  };
  edging(0, 0, b, h);
  edging(w - b, 0, b, h);
  edging(0, h - b, w, b);
}

/** The sheet a tree is woven on: its foot stands at the middle, `up` from the upper edge and `foot` from the lower. */
export const treeBox = (h: number) => ({ w: h * 1.16, up: h * 1.14, foot: 24 });

/** One tree by itself, with what grows at its foot. */
export function treeSheet(h: number, dyes: readonly Dye[], k: number, seed: number): OffscreenCanvas {
  const { w, up, foot } = treeBox(h), src = new OffscreenCanvas(Math.round(w * k), Math.round((up + foot) * k)), c = src.getContext('2d')!, r = dice(seed);
  c.scale(k, k);
  tree(c, w / 2, up, h, dyes, r);
  roots(c, w / 2, up, Math.min(1, h / 240), dyes, r);
  return woven(src, k, r);
}

/** A beast of the field by itself, for it stirs now and then: how large its sheet is, and where on it it stands. */
export const BEAST = { w: 92, h: 76, x: 46, y: 68 };
export function beastSheet({ what, s, dye, flip }: Beast, k: number): OffscreenCanvas {
  const src = new OffscreenCanvas(Math.round(BEAST.w * s * k), Math.round(BEAST.h * s * k)), c = src.getContext('2d')!;
  c.scale(k * s, k * s);
  (what === 'bird' ? bird : rabbit)(c, BEAST.x, BEAST.y - (what === 'bird' ? 9 : 0), 1, dye, flip);
  return woven(src, k, dice(3));
}

/** The flowers a figure stands in. */
export function tuft(w: number, dyes: readonly Dye[], k: number, seed: number): OffscreenCanvas {
  const h = 52, src = new OffscreenCanvas(Math.round(w * k), Math.round(h * k)), c = src.getContext('2d')!, r = dice(seed), n = Math.max(3, Math.round(w / 34));
  const [a, b = a] = dyes.map((d) => LAND[d]);
  c.scale(k, k);
  for (let i = 0; i < n; i++) plant(c, 14 + ((w - 28) * i) / (n - 1), h - 6 + (r() - 0.5) * 5, 0.42 + r() * 0.16, { ground: '', leaf: mixed(a.leaf, b.leaf, 0.3), bloom: [...a.bloom, ...b.bloom, '#e8c766'] }, r);
  return woven(src, k, r);
}
