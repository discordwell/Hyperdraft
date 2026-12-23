/**
 * How every attack looks, by its name: what the Pokémon's card does (`body`) and what flies, falls or grows there (`draws`).
 * It is told in one time `t`: 0 it begins, 1 it hits, `END` it is over. Drawn flat like the places: one colour laid over
 * another, a dark one outside and a light one inside, so that it reads on a pale ground.
 */
import type { Type } from './types';

export interface Spot { x: number; y: number; w: number; h: number }

export interface Pen {
  c: CanvasRenderingContext2D;
  a: Spot;
  /** All it hits; the first is `b`. */
  all: Spot[];
  b: Spot;
  /** The unit everything is measured in: a card's width. */
  w: number;
  /** 1: to the right. */
  dir: 1 | -1;
  /** The damage it does. */
  n: number;
  t: number;
}
type Draw = (p: Pen) => void;

/** Where the card is at a time: how far along the way to the target, how high (in card widths), its turn, size and how solid. */
type Pose = [t: number, along: number, up?: number, turn?: number, size?: number, solid?: number];
export interface Strike {
  /** How long the match waits for it, in beats; `runs`: how long it takes, where nobody has to wait for its end. */
  lasts: number;
  runs?: number;
  body: Pose[];
  draws: Draw[];
  /** The ones behind it join in. */
  bench?: boolean;
  /** It goes at the other Active although no move names it. */
  over?: boolean;
}

export const END = 1.7;
/** Who asked for less motion sees none of this, and nobody waits for it. */
export const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;
const to01 = (x: number) => Math.max(0, Math.min(1, x));
const between = (t: number, from: number, till: number) => to01((t - from) / (till - from));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const out = (k: number) => 1 - (1 - k) ** 3;
/** The same number each time for the same `i` and `k`: a picture is drawn sixty times a second and must not jump about. */
const any = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const wide = (i: number, k = 0) => any(i, k) * 2 - 1;

const FIRE = ['#a81e12', '#ee5a1d', '#ffb52e', '#fff3c4'];
const DARK_FIRE = ['#1a1230', '#4a2470', '#e2571f', '#ffd36b'];
const WISP = ['#2b3e9c', '#4d7be8', '#9fd2ff', '#ffffff'];
const WATER = ['#0f4f9c', '#2f8fe0', '#8fd3fb', '#ffffff'];
const ICE = ['#3a86c4', '#8fd4f4', '#d9f5ff', '#ffffff'];
const SHADE = ['#150f2b', '#2f1f57', '#5d3f96'];
const MIND = ['#7d2a92', '#d45bc6', '#ffc1ec', '#ffffff'];
const BOLT = ['#8a5a00', '#ffc400', '#fff27a', '#ffffff'];
const LEAF = ['#1f6b32', '#43a94c', '#b9e27a'];
const DUST = ['#a8916c', '#dccaa6', '#f7eed9'];
const WIND = ['#7ba9c4', '#ffffff'];

/* ---------------------------------------------------------------- shapes, each about 1 across, pointing right */
const shapes: Record<string, Path2D> = {};
const shape = (d: string) => (shapes[d] ??= new Path2D(d));
const SHARD = 'M.55 0 .05 .13-.45 .07-.55 0-.45-.07 .05-.13Z';
const ARROW = 'M.62 0 .36 .12 .4 .035-.4 .035-.55 .15-.66 .15-.56 0-.66-.15-.55-.15-.4-.035 .4-.035 .36-.12Z';
const SHURIKEN = 'M.55 0 .14 .1 0 .55-.1 .14-.55 0-.14-.1 0-.55 .1-.14Z';
const LEAFLET = 'M.5 0C.2 .3-.25 .28-.5 0-.25-.28 .2-.3 .5 0Z';
const GHOST = 'M.5-.02C.42-.28 .1-.3-.08-.2-.3-.1-.42-.2-.62-.06-.45-.02-.5 .06-.6 .16-.4 .14-.36 .2-.42 .3-.2 .3 .4 .42 .5-.02Z';
const HAND = 'M-.36 .1C-.4-.02-.3-.08-.22 .02L-.18 .08-.24-.34C-.24-.44-.12-.44-.11-.34L-.07-.08-.06-.46C-.05-.56 .07-.56 .07-.46L.07-.08 .14-.4C.16-.5 .27-.47 .25-.37L.2-.02 .29-.22C.33-.3 .42-.26 .4-.17L.3 .24C.24 .56-.18 .56-.26 .3Z';
const FEATHER = 'M.5 0C.3 .16-.1 .2-.36 .06L-.55 .02V-.02L-.36-.03C-.1-.14 .3-.12 .5 0Z';
const LOG = 'M-.75-.16H.62C.72-.16 .78-.09 .78 0S.72 .16 .62 .16H-.75C-.84 .16-.88 .09-.88 0S-.84-.16-.75-.16Z';

function stamp({ c }: Pen, d: string, x: number, y: number, size: number, angle: number, fill: string, edge?: string, solid = 1) {
  if (solid <= 0 || size <= 0) return;
  c.save();
  c.globalAlpha = solid;
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  if (edge) {
    c.lineWidth = 0.13;
    c.lineJoin = 'round';
    c.strokeStyle = edge;
    c.stroke(shape(d));
  }
  c.fillStyle = fill;
  c.fill(shape(d));
  c.restore();
}

/** Round puffs that run together: all of the darkest first, then each lighter colour, smaller, on top. */
function puffs({ c }: Pen, list: [x: number, y: number, r: number][], colours: string[]) {
  colours.forEach((colour, k) => {
    c.fillStyle = colour;
    c.beginPath();
    for (const [x, y, r] of list) {
      const size = r * (1 - k * 0.27);
      if (size < 0.4) continue;
      c.moveTo(x + size, y);
      c.arc(x, y, size, 0, TAU);
    }
    c.fill();
  });
}

/** One line in several colours, the widest and darkest first. */
function trace({ c }: Pen, path: () => void, width: number, colours: string[], solid = 1) {
  if (solid <= 0 || width <= 0) return;
  c.save();
  c.globalAlpha = solid;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  colours.forEach((colour, k) => {
    c.beginPath();
    path();
    c.lineWidth = width * (1 - k / (colours.length + 0.4));
    c.strokeStyle = colour;
    c.stroke();
  });
  c.restore();
}

/** Where the attack leaves the card: its side, towards the target. */
const mouth = ({ a, b, dir }: Pen) => (Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? { x: a.x + dir * a.w * 0.34, y: a.y - a.h * 0.16 } : { x: a.x, y: a.y - a.h * 0.2 });

/* ---------------------------------------------------------------- what is drawn */
/** Breath, water, snow: a stream that widens on its way and breaks on the target. */
const stream = (colours: string[], { many = 110, thick = 0.15, spread = 0.28, rises = 0.25 } = {}): Draw => (p) => {
  const from = mouth(p);
  const list: [number, number, number][] = [];
  for (let i = 0; i < many; i++) {
    const born = 0.32 + (i / many) * 0.8;
    const k = (p.t - born) / 0.34;
    if (k < 0 || k > 1.5) continue;
    const way = Math.min(1, k);
    const off = wide(i) * spread * p.w * way;
    const past = Math.max(0, k - 1);
    list.push([
      mix(from.x, p.b.x, way) + wide(i, 2) * past * p.w * 0.9,
      mix(from.y, p.b.y, way) + off + wide(i, 3) * past * p.w * 0.9 - (past + way * way * 0.35 * any(i, 5)) * p.w * rises,
      p.w * thick * (0.45 + way * 0.9) * (0.7 + any(i, 4) * 0.6) * (1 - past * 1.9),
    ]);
  }
  puffs(p, list, colours);
};

/** Light gathers before it, then goes across in one beam. */
const beam = (colours: string[], thick = 0.3): Draw => (p) => {
  const from = mouth(p);
  const { c, t, w } = p;
  const gather = between(t, 0.05, 0.62);
  if (t < 0.66) {
    const list: [number, number, number][] = [];
    for (let i = 0; i < 16; i++) {
      const k = (t * 2.6 + any(i)) % 1;
      const far = (1 - k) * w * 0.62;
      list.push([from.x + Math.cos(i * 2.4) * far, from.y + Math.sin(i * 2.4) * far, w * 0.035 * k * gather]);
    }
    puffs(p, list, colours.slice(0, 2));
  }
  const ball = w * 0.21 * out(gather) * (1 - between(t, 1.15, 1.4)) * (1 + 0.08 * Math.sin(t * 70));
  puffs(p, [[from.x, from.y, ball]], colours);
  const reach = out(between(t, 0.66, 0.96));
  const fades = 1 - between(t, 1.15, 1.42);
  if (reach > 0 && fades > 0) {
    const tip = { x: mix(from.x, p.b.x, reach), y: mix(from.y, p.b.y, reach) };
    trace(p, () => { c.moveTo(from.x, from.y); c.lineTo(tip.x, tip.y); }, w * thick * fades * (1 + 0.12 * Math.sin(t * 90)), colours);
  }
};

function jagged(p: Pen, x0: number, y0: number, x1: number, y1: number, seed: number, rough: number) {
  const steps = 9;
  const long = Math.hypot(x1 - x0, y1 - y0) || 1;
  p.c.moveTo(x0, y0);
  for (let i = 1; i < steps; i++) {
    const off = wide(seed + i, 7) * rough * p.w;
    p.c.lineTo(mix(x0, x1, i / steps) - ((y1 - y0) / long) * off, mix(y0, y1, i / steps) + ((x1 - x0) / long) * off);
  }
  p.c.lineTo(x1, y1);
}

/** Lightning: out of the sky, or from the card. A new one each twentieth of the time. */
const bolts = (sky: boolean, many = 3, from = 0.8): Draw => (p) => {
  const { t, w, a, b } = p;
  if (t < from || t > 1.35) return;
  const beat = Math.floor(t * 18);
  for (let i = 0; i < many; i++) {
    if (any(beat, i) < 0.22) continue;
    const seed = beat * 31 + i * 7;
    const x1 = b.x + wide(seed, 1) * w * 0.22;
    const y1 = b.y + wide(seed, 2) * b.h * 0.2;
    const x0 = sky ? b.x + wide(seed, 3) * w * 0.7 : a.x + p.dir * a.w * 0.3;
    const y0 = sky ? -20 : a.y + wide(seed, 4) * a.h * 0.3;
    trace(p, () => jagged(p, x0, y0, x1, y1, seed, sky ? 0.17 : 0.2), w * (i ? 0.05 : 0.09), BOLT, 1 - between(t, 1.15, 1.35));
  }
};

/** Sparks about the card while it gathers itself. */
const sparks = (till = 0.95): Draw => (p) => {
  if (p.t > till) return;
  const beat = Math.floor(p.t * 22);
  for (let i = 0; i < 5; i++) {
    const seed = beat * 17 + i;
    const angle = any(seed) * TAU;
    const x = p.a.x + Math.cos(angle) * p.a.w * 0.5;
    const y = p.a.y + Math.sin(angle) * p.a.h * 0.48;
    trace(p, () => jagged(p, x, y, x + wide(seed, 1) * p.w * 0.3, y + wide(seed, 2) * p.w * 0.3, seed, 0.06), p.w * 0.035, BOLT);
  }
};

/** Things that are thrown: each turns or points where it flies, over an arc, with its own light behind it. */
const thrown = (d: string, fill: string, edge: string, { size = 0.5, arc = 0.25, turns = 0, many = 1, trail = [] as string[], from = 0.35 } = {}): Draw => (p) => {
  const start = mouth(p);
  for (let i = 0; i < many; i++) {
    const goes = from + (i / Math.max(1, many)) * 0.4;
    const target = p.all[i % p.all.length];
    const k = between(p.t, goes, many > 1 ? goes + 0.38 : 1);
    if (p.t < goes || k >= 1) continue;
    const lift = (arc + (many > 1 ? wide(i, 2) * 0.35 : 0)) * p.w;
    const end = { x: target.x + (many > 1 ? wide(i, 3) * target.w * 0.25 : 0), y: target.y + (many > 1 ? wide(i, 4) * target.h * 0.2 : 0) };
    const at = (q: number) => ({ x: mix(start.x, end.x, q), y: mix(start.y, end.y, q) - Math.sin(q * Math.PI) * lift });
    const here = at(k);
    const ahead = at(k + 0.02);
    if (trail.length) puffs(p, Array.from({ length: 12 }, (_, j) => { const q = at(Math.max(0, k - j * 0.028)); return [q.x, q.y, p.w * size * 0.24 * (1 - j / 12)]; }), trail);
    const angle = turns ? p.t * turns * TAU * p.dir : Math.atan2(ahead.y - here.y, ahead.x - here.x);
    stamp(p, d, here.x, here.y, p.w * size, angle, fill, edge);
  }
};

/** Blades of ice: one for each Energy thrown away, up around it in a fan and then across, one after another. */
const blades: Draw = (p) => {
  const many = Math.max(1, Math.min(8, Math.round(p.n / 60)));
  for (let i = 0; i < many; i++) {
    const lean = many > 1 ? (i / (many - 1) - 0.5) * 2.2 : 0;
    const rise = out(between(p.t, 0.05 + i * 0.03, 0.4 + i * 0.03));
    const x0 = p.a.x + Math.sin(lean) * p.w * 0.95;
    const y0 = p.a.y - p.a.h * 0.1 - Math.cos(lean) * p.w * 0.85;
    const goes = 0.5 + (i / many) * 0.36;
    const k = between(p.t, goes, goes + 0.16) ** 1.5;
    if (k >= 1) continue;
    const x1 = p.b.x + wide(i, 1) * p.b.w * 0.24;
    const y1 = p.b.y + wide(i, 2) * p.b.h * 0.24;
    const up = -Math.PI / 2 + lean * 0.6;
    const angle = mix(up, Math.atan2(y1 - y0, x1 - x0), between(p.t, goes - 0.14, goes));
    stamp(p, SHARD, mix(x0, x1, k), mix(y0, y1, k), p.w * 0.8 * rise, angle, '#dff6ff', '#2f86c9');
  }
};

/** Rings that travel to the target: a scream, a wave of the mind, a drum. */
const rings = (colours: string[], many = 5, from = 0.25): Draw => (p) => {
  const start = mouth(p);
  const towards = Math.atan2(p.b.y - start.y, p.b.x - start.x);
  for (let i = 0; i < many; i++) {
    const goes = from + (i / many) * 0.6;
    const k = (p.t - goes) / 0.42;
    if (k <= 0 || k >= 1.15) continue;
    const size = p.w * (0.16 + k * 0.52);
    trace(p, () => p.c.ellipse(mix(start.x, p.b.x, k), mix(start.y, p.b.y, k), size * 0.42, size, towards, -1.25, 1.25), p.w * 0.11, colours, 1 - between(k, 0.9, 1.15));
  }
};

/** A cut through the target, seen from just before it hits. `leans` in turns of the clock. */
const slash = (colours: string[], leans: number[], size = 1): Draw => (p) => {
  leans.forEach((lean, i) => {
    const from = 0.86 + i * 0.12;
    const k = out(between(p.t, from, from + 0.2));
    const fades = 1 - between(p.t, from + 0.2, from + 0.45);
    if (k <= 0 || fades <= 0) return;
    const { c } = p;
    c.save();
    c.translate(p.b.x, p.b.y);
    c.scale(p.dir, 1);
    c.rotate(lean * TAU);
    const long = p.w * 0.85 * size;
    c.beginPath();
    c.rect(-long * 1.1, -long, long * 2.2 * k, long * 2);
    c.clip();
    colours.forEach((colour, j) => {
      const thick = p.w * 0.2 * size * fades * (1 - j * 0.3);
      c.beginPath();
      c.moveTo(-long, 0);
      c.quadraticCurveTo(0, -thick * 1.9, long, 0);
      c.quadraticCurveTo(0, thick * 0.35, -long, 0);
      c.fillStyle = colour;
      c.fill();
    });
    c.restore();
  });
};

/** Two rows of teeth close on it. */
const jaws: Draw = (p) => {
  const shut = between(p.t, 0.55, 1) ** 2;
  const fades = 1 - between(p.t, 1.1, 1.35);
  if (p.t < 0.45 || fades <= 0) return;
  const { c, b, w } = p;
  for (const side of [-1, 1]) {
    c.save();
    c.globalAlpha = Math.min(between(p.t, 0.45, 0.6), fades);
    c.translate(b.x, b.y + side * mix(w * 0.95, w * 0.03, shut));
    c.scale(1, side);
    c.beginPath();
    c.moveTo(-w * 0.52, w * 0.24);
    for (let i = 0; i < 5; i++) { c.lineTo(-w * 0.52 + w * 0.208 * (i + 0.5), -w * 0.12 * (i % 4 ? 0.8 : 1.5)); c.lineTo(-w * 0.52 + w * 0.208 * (i + 1), w * 0.14); }
    c.lineTo(w * 0.52, w * 0.24);
    c.quadraticCurveTo(0, w * 0.42, -w * 0.52, w * 0.24);
    c.lineWidth = w * 0.05;
    c.lineJoin = 'round';
    c.strokeStyle = '#1b2b45';
    c.stroke();
    c.fillStyle = '#ffffff';
    c.fill();
    c.restore();
  }
};

/** The mark a hand leaves. */
const print = (fill: string, size = 0.9): Draw => (p) => {
  const k = between(p.t, 0.94, 1.04);
  stamp(p, HAND, p.b.x, p.b.y, p.w * size * (1.5 - 0.5 * k), p.dir * -0.35, fill, '#ffffff', k * (1 - between(p.t, 1.25, 1.55)));
};

/** What comes up from the ground where something heavy lands: a ring, dust, cracks. */
const quake = (colours = DUST, size = 1): Draw => (p) => {
  const k = p.t - 1;
  if (k < 0 || k > 0.62) return;
  const floor = p.b.y + p.b.h * 0.42;
  const far = out(k / 0.62) * p.w * 1.25 * size;
  trace(p, () => p.c.ellipse(p.b.x, floor, far, far * 0.24, 0, 0, TAU), p.w * 0.1 * (1 - k / 0.62), [colours[0], '#ffffff']);
  puffs(p, Array.from({ length: 15 }, (_, i) => {
    const angle = Math.PI + (i / 14) * Math.PI;
    const go = out(k / 0.62) * (0.65 + any(i) * 0.6) * p.w * size;
    return [p.b.x + Math.cos(angle) * go * 1.15, floor + Math.sin(angle) * go * 0.5, p.w * 0.13 * (0.6 + any(i, 1)) * (1 - k / 0.62)];
  }), colours);
};

/** Bits that fly off: splinters, drops, sparks, leaves. */
const bits = (d: string, fill: string, edge: string, many = 12, size = 0.22): Draw => (p) => {
  const k = (p.t - 1) / 0.6;
  if (k < 0 || k > 1) return;
  for (let i = 0; i < many; i++) {
    const angle = (i / many) * TAU + any(i) * 0.5;
    const go = out(k) * p.w * (0.55 + any(i, 1) * 0.5);
    stamp(p, d, p.b.x + Math.cos(angle) * go, p.b.y + Math.sin(angle) * go + k * k * p.w * 0.35, p.w * size * (1 - k * 0.6), angle + k * 5 * wide(i, 2), fill, edge, 1 - between(k, 0.7, 1));
  }
};

/** Behind a card that rushes: lines in the air, as long as it is fast. */
const wake = (colours: string[], many = 7): Draw => (p) => {
  const k = between(p.t, 0.45, 1);
  if (k <= 0 || p.t > 1.25) return;
  const { a, b, dir, w } = p;
  const tail = mix(a.x, b.x, k ** 1.6 * 0.7) - dir * a.w * 0.5;
  const long = w * 1.5 * Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.8) + w * 0.1;
  for (let i = 0; i < many; i++) {
    const y = mix(a.y, b.y, k ** 1.6 * 0.7) + ((i + 0.5) / many - 0.5) * a.h * 0.86;
    const from = Math.max(0, any(i) * 0.5 - (1 - k) * 0.4) * w;
    trace(p, () => { p.c.moveTo(tail - dir * from, y); p.c.lineTo(tail - dir * (from + long * (0.45 + any(i, 1) * 0.55)), y); }, w * (0.05 + any(i, 2) * 0.05), colours, 1 - between(p.t, 1, 1.25));
  }
};

/** A moon comes up behind the two, and its light falls on one. */
const moon = (disc: string[], light: string | null): Draw => (p) => {
  const { c, t, w } = p;
  const up = out(between(t, 0, 0.6));
  const fades = 1 - between(t, 1.3, 1.6);
  const r = w * (light ? 0.5 : 0.42);
  const x = light ? mix(p.a.x, p.b.x, 0.5) : p.a.x;
  const y = Math.max(r * 1.05, p.a.y - p.a.h * (light ? 0.62 : 0.6)) + (1 - up) * w * 0.8;
  if (light && t > 0.66) {
    const open = out(between(t, 0.66, 1)) * p.b.w * 0.62;
    c.save();
    c.globalAlpha = 0.72 * fades;
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(x - w * 0.16, y);
    c.lineTo(x + w * 0.16, y);
    c.lineTo(p.b.x + open, p.b.y + p.b.h * 0.5);
    c.lineTo(p.b.x - open, p.b.y + p.b.h * 0.5);
    c.fill();
    c.restore();
  }
  c.save();
  c.globalAlpha = Math.min(up * 1.5, fades, 1);
  puffs(p, [[x, y, r]], [disc[0]]);
  puffs(p, [[x, y, r * 0.93]], [disc[1]]);
  puffs(p, [[x - r * 0.35, y - r * 0.2, r * 0.2], [x + r * 0.3, y + r * 0.25, r * 0.26], [x + r * 0.22, y - r * 0.42, r * 0.12], [x - r * 0.2, y + r * 0.5, r * 0.13]], [disc[2]]);
  c.restore();
};

/** Roots and leaves that shoot up under it. */
const roots: Draw = (p) => {
  const { c, b, w } = p;
  const fades = 1 - between(p.t, 1.3, 1.6);
  const floor = b.y + b.h * 0.5;
  for (let i = 0; i < 7; i++) {
    const k = out(between(p.t, 0.8 + any(i) * 0.12, 1.06 + any(i) * 0.1)) * Math.min(1, fades * 1.6);
    if (k <= 0) continue;
    const x = b.x + ((i - 3) / 3) * b.w * 0.52;
    const high = b.h * (0.55 + any(i, 1) * 0.4) * k;
    const bend = wide(i, 2) * w * 0.3;
    trace(p, () => { c.moveTo(x, floor); c.quadraticCurveTo(x + bend, floor - high * 0.5, x - bend * 0.4, floor - high); }, w * 0.1 * k, ['#4a2c14', '#8a5a2b', '#c48d4e']);
    stamp(p, LEAFLET, x - bend * 0.4, floor - high, w * 0.24 * k, -1.4 + wide(i, 3), LEAF[1], LEAF[0]);
  }
};

/** A whirl of wind (or water) that walks across, or stands about the target. */
const whirl = (colours: string[], walks: boolean, leaves = false): Draw => (p) => {
  const k = between(p.t, 0.18, 1);
  const fades = Math.min(between(p.t, 0.12, 0.35), 1 - between(p.t, 1.25, 1.6));
  if (fades <= 0) return;
  const x = walks ? mix(p.a.x + p.dir * p.a.w * 0.4, p.b.x, k) : p.b.x;
  const { c, w, b } = p;
  const floor = b.y + b.h * 0.5;
  for (let i = 0; i < 8; i++) {
    const high = i / 7;
    const r = w * (0.16 + high * 0.46) * (walks ? 1 : 0.85 + 0.3 * Math.sin(high * 3));
    const sway = Math.sin(p.t * 9 + i * 0.7) * w * 0.07;
    const turn = p.t * 16 + i * 1.3;
    trace(p, () => c.ellipse(x + sway, floor - high * b.h * 0.95, r, r * 0.27, 0, turn, turn + 4.3), w * 0.07, colours, fades);
    if (leaves) stamp(p, LEAFLET, x + sway + Math.cos(turn) * r, floor - high * b.h * 0.95 + Math.sin(turn) * r * 0.27, w * 0.16, turn, LEAF[1], LEAF[0], fades);
  }
};

/** A balloon over it that grows with the damage, and bursts. */
const balloon: Draw = (p) => {
  const { c, w } = p;
  if (p.t < 0.15 || p.t >= 1) return;
  const full = w * (0.26 + Math.min(1, p.n / 240) * 0.4);
  const k = between(p.t, 0.15, 0.97);
  const r = full * (0.25 + 0.75 * Math.sin(k * 1.5)) * (1 + 0.03 * Math.sin(p.t * 60) * k);
  const x = mix(p.a.x, p.b.x, out(between(p.t, 0.15, 0.7)));
  const y = p.b.y - p.b.h * 0.12 - Math.sin(between(p.t, 0.15, 0.85) * Math.PI) * w * 0.45;
  trace(p, () => { c.moveTo(x, y + r); c.quadraticCurveTo(x + w * 0.08, y + r + w * 0.16, x - w * 0.03, y + r + w * 0.34); }, w * 0.035, ['#f2d34b']);
  puffs(p, [[x, y, r]], ['#3f2a63']);
  puffs(p, [[x, y, r * 0.92]], ['#8a63b8']);
  puffs(p, [[x - r * 0.35, y - r * 0.4, r * 0.2]], ['#d9c2f2']);
  trace(p, () => { c.moveTo(x - r * 0.24, y - r * 0.02); c.lineTo(x + r * 0.24, y + r * 0.42); c.moveTo(x + r * 0.24, y - r * 0.02); c.lineTo(x - r * 0.24, y + r * 0.42); }, r * 0.16, ['#f2d34b']);
};

/** Shadow runs along the ground and closes about it. */
const shade: Draw = (p) => {
  const { c, a, b, w } = p;
  const go = between(p.t, 0.1, 0.72);
  const fades = 1 - between(p.t, 1.3, 1.65);
  const floor = (s: Spot) => s.y + s.h * 0.46;
  puffs(p, Array.from({ length: 22 }, (_, i) => {
    const q = (i / 21) * go;
    return [mix(a.x, b.x, q), mix(floor(a), floor(b), q) + wide(i) * w * 0.05, w * (0.1 + any(i, 1) * 0.1) * fades * to01(go * 4)];
  }), SHADE);
  for (let i = 0; i < 4; i++) {
    const k = out(between(p.t, 0.68 + i * 0.06, 0.98 + i * 0.04));
    if (k <= 0) continue;
    const side = i % 2 ? 1 : -1;
    const y = b.y + b.h * (0.36 - i * 0.22);
    trace(p, () => { c.moveTo(b.x + side * b.w * 0.62, floor(b)); c.quadraticCurveTo(b.x + side * b.w * 0.7, y, b.x + side * b.w * (0.6 - 1.2 * k), y - w * 0.08); }, w * 0.13, SHADE, fades);
  }
};

/** Small ghosts that fall on each Pokémon they are sent at. */
const ghosts = (each = 3): Draw => (p) => {
  p.all.forEach((target, j) => {
    for (let i = 0; i < each; i++) {
      const goes = Math.max(0, 0.42 - (each - 1 - i) * 0.11 - j * 0.03);
      const k = between(p.t, goes, goes + 0.56) ** 1.6;
      if (k <= 0 || k >= 1) continue;
      const side = wide(i + j * 5, 1);
      const x0 = p.a.x + side * p.w * 0.4;
      const top = Math.max(p.w * 0.2, Math.min(p.a.y, target.y) - p.w * 1.3);
      const at = (q: number) => ({ x: (1 - q) ** 2 * x0 + 2 * q * (1 - q) * mix(x0, target.x, 0.5) + q * q * target.x, y: (1 - q) ** 2 * p.a.y + 2 * q * (1 - q) * top + q * q * target.y });
      const here = at(k);
      const ahead = at(k + 0.02);
      const angle = Math.atan2(ahead.y - here.y, ahead.x - here.x);
      const flip = Math.abs(angle) > Math.PI / 2;
      puffs(p, Array.from({ length: 9 }, (_, q) => { const was = at(Math.max(0, k - q * 0.03)); return [was.x, was.y, p.w * 0.1 * (1 - q / 9)]; }), ['#7d4fb3', '#c79be8']);
      p.c.save();
      p.c.translate(here.x, here.y);
      p.c.rotate(angle);
      p.c.scale(1, flip ? -1 : 1);
      stamp(p, GHOST, 0, 0, p.w * 0.36, 0, '#8ccfae', '#1f4b47');
      stamp(p, 'M.26-.12a.05 .05 0 1 0 .1 0a.05 .05 0 1 0-.1 0Z', 0, 0, p.w * 0.36, 0, '#1b2b45');
      p.c.restore();
    }
  });
};

/** A wave rolls over the ground and breaks. */
const surge = (colours: string[]): Draw => (p) => {
  const { c, a, b, w, dir } = p;
  const k = between(p.t, 0.3, 1.02);
  const fades = 1 - between(p.t, 1.12, 1.4);
  if (k <= 0 || fades <= 0) return;
  const floor = mix(a.y + a.h * 0.5, b.y + b.h * 0.5, k);
  const x = mix(a.x, b.x + dir * w * 0.12, k);
  const high = w * (0.35 + 0.75 * k) * fades;
  colours.forEach((colour, j) => {
    const s = 1 - j * 0.2;
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(x - dir * w * 1.05 * s, floor);
    c.bezierCurveTo(x - dir * w * 0.5 * s, floor - high * 0.35 * s, x - dir * w * 0.3 * s, floor - high * 1.1 * s, x + dir * w * 0.16 * s, floor - high * s);
    c.bezierCurveTo(x + dir * w * 0.42 * s, floor - high * 0.9 * s, x + dir * w * 0.42 * s, floor - high * 0.55 * s, x + dir * w * 0.24 * s, floor - high * 0.56 * s);
    c.bezierCurveTo(x + dir * w * 0.02, floor - high * 0.5 * s, x + dir * w * 0.1, floor - high * 0.12, x + dir * w * 0.45 * s, floor);
    c.fill();
  });
};

/** Drops that come down on it, one after another. */
const rain = (many = 16): Draw => (p) => {
  for (let i = 0; i < many; i++) {
    const goes = 0.4 + (i / many) * 0.55;
    const k = between(p.t, goes, goes + 0.24);
    if (k <= 0 || k >= 1) continue;
    const x = p.b.x + wide(i) * p.b.w * 0.45;
    const y = p.b.y + wide(i, 1) * p.b.h * 0.35;
    stamp(p, LEAFLET, x - (1 - k) * p.w * 0.35 * p.dir, y - (1 - k) * p.w * 1.7, p.w * 0.27, p.dir > 0 ? 1.37 : 1.77, WATER[2], WATER[0]);
  }
};

/** What comes up out of the ground round a Pokémon that uses its Ability. */
const rise = (d: string, fill: string, edge: string, { many = 12, size = 0.26, turns = 0 } = {}): Draw => (p) => {
  for (let i = 0; i < many; i++) {
    const k = between(p.t, any(i) * 0.7, any(i) * 0.7 + 0.8);
    if (k <= 0 || k >= 1) continue;
    const x = p.b.x + (((i + 0.5) / many) * 2 - 1 + wide(i, 1) * 0.12) * p.b.w * 0.62 + Math.sin(k * 7 + i) * p.w * 0.06;
    stamp(p, d, x, p.b.y + p.b.h * (0.55 - out(k) * (0.8 + any(i, 2) * 0.35)), p.w * size * (0.7 + any(i, 3) * 0.6), turns ? k * turns * TAU + i : -Math.PI / 2 + wide(i, 4) * 0.4, fill, edge, Math.min(1, (1 - k) * 3));
  }
};

/** Two arms that close about it. */
const embrace = (colours: string[]): Draw => (p) => {
  const { c, b, w } = p;
  const k = out(between(p.t, 0.25, 0.95)) + 0.14 * Math.sin(between(p.t, 0.95, 1.35) * Math.PI) - 0.35 * between(p.t, 1.15, 1.5); // they close, press once, and let go
  const fades = 1 - between(p.t, 1.1, 1.45);
  if (p.t <= 0.25 || fades <= 0) return;
  for (const side of [-1, 1]) {
    trace(p, () => { c.moveTo(b.x + side * b.w * 0.75, b.y - b.h * 0.62 * (1 - k * 0.4)); c.quadraticCurveTo(b.x + side * b.w * 0.95, b.y + b.h * 0.15, b.x + side * b.w * (0.75 - 0.95 * k), b.y + b.h * (0.12 + side * 0.07)); }, w * 0.17, colours, fades);
  }
};

/** A puff of smoke that swallows it for a moment. */
const smoke = (colours: string[]): Draw => (p) => {
  const k = p.t / 1.4;
  if (k > 1) return;
  puffs(p, Array.from({ length: 20 }, (_, i) => {
    const angle = (i / 20) * TAU;
    const go = (i % 3 ? 0.15 + out(k) * (0.35 + any(i) * 0.3) : out(k) * 0.25) * p.w;
    return [p.b.x + Math.cos(angle) * go * 1.1, p.b.y + Math.sin(angle) * go * 1.3 - k * p.w * 0.2, p.w * 0.27 * Math.sin(Math.min(1, k * 1.15) * Math.PI) * (0.6 + any(i, 1) * 0.6)];
  }), colours);
};

/** A tree trunk swings over and comes down on it. */
const trunk: Draw = (p) => {
  const k = between(p.t, 0.42, 1) ** 2.2;
  const { c, dir, w } = p;
  const fades = Math.min(between(p.t, 0.3, 0.45), 1 - between(p.t, 1.22, 1.45));
  if (fades <= 0) return;
  c.save();
  c.globalAlpha = fades;
  c.translate(p.b.x - dir * w * 1.02, p.b.y + p.b.h * 0.12);
  c.scale(dir, 1);
  c.rotate(mix(-2.15, -0.12, k));
  c.translate(w * 0.78, 0);
  stamp(p, LOG, 0, 0, w * 1.05, 0, '#8a5a2b', '#3d2410', fades);
  trace(p, () => { c.moveTo(-w * 0.6, -w * 0.05); c.lineTo(w * 0.3, -w * 0.05); c.moveTo(-w * 0.35, w * 0.06); c.lineTo(w * 0.5, w * 0.06); }, w * 0.03, ['#5d3a18'], fades);
  puffs(p, [[w * 0.72, 0, w * 0.15]], ['#3d2410', '#e2bd83', '#b98a4d', '#e2bd83']);
  c.restore();
};

/** A star of flame with five arms: small when it leaves, as large as the card when it hits. */
const flameStar: Draw = (p) => {
  const from = mouth(p);
  const k = between(p.t, 0.4, 1);
  if (k <= 0 || p.t > 1.45) return;
  const size = p.w * mix(0.14, 0.72, k) * (1 - between(p.t, 1.15, 1.45));
  const x = mix(from.x, p.b.x, k);
  const y = mix(from.y, p.b.y, k);
  puffs(p, Array.from({ length: 5 * 6 }, (_, i) => {
    const arm = -Math.PI / 2 + Math.floor(i / 6) * (TAU / 5) + p.t * 0.8;
    const far = (i % 6) / 5;
    return [x + Math.cos(arm) * far * size, y + Math.sin(arm) * far * size, size * 0.3 * (1 - far * 0.55) * (0.9 + 0.2 * Math.sin(p.t * 60 + i))];
  }), FIRE);
};

/** Turning round and round over its head. */
const spiral = (colours: string[]): Draw => (p) => {
  const k = between(p.t, 0.55, 1);
  const fades = 1 - between(p.t, 1.3, 1.6);
  if (k <= 0 || fades <= 0) return;
  const { c } = p;
  trace(p, () => { for (let i = 0; i <= 46; i++) { const angle = i * 0.36 + p.t * 9; const r = (i / 46) * p.w * 0.52 * k; c.lineTo(p.b.x + Math.cos(angle) * r, p.b.y - p.b.h * 0.1 + Math.sin(angle) * r * 0.8); } }, p.w * 0.085, colours, fades);
};

/** One dark ball with an eye that swells about the card and goes over to them. */
const curse: Draw = (p) => {
  const swell = out(between(p.t, 0, 0.5));
  const k = between(p.t, 0.52, 1) ** 1.6;
  if (p.t > 1.02) return;
  const x = mix(p.a.x, p.b.x, k);
  const y = mix(p.a.y, p.b.y, k);
  const r = p.w * 0.46 * swell * (1 + 0.05 * Math.sin(p.t * 50));
  puffs(p, [[x, y, r], ...Array.from({ length: 10 }, (_, i): [number, number, number] => [x + Math.cos(i * 0.63 + p.t * 8) * r * 0.85, y + Math.sin(i * 0.63 + p.t * 8) * r * 0.85, r * 0.34])], SHADE);
  puffs(p, [[x + p.dir * r * 0.2, y - r * 0.05, r * 0.32]], ['#ffd9d0', '#e2352b', '#5c0d12']);
};

const flashes = (colours: string[]): Draw => (p) => {
  const k = (p.t - 1) / 0.5;
  if (k < 0 || k > 1) return;
  puffs(p, Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * TAU;
    const go = out(k) * p.w * (0.15 + any(i) * 0.75);
    return [p.b.x + Math.cos(angle) * go, p.b.y + Math.sin(angle) * go, p.w * 0.24 * (1 - k) * (0.6 + any(i, 1) * 0.7)];
  }), colours);
};

/* ---------------------------------------------------------------- what the card does */
const RAM: Pose[] = [[0, 0], [0.38, -0.08, 0, -6], [1, 0.62, 0, 7], [1.14, 0.55, 0, 3], [1.6, 0]];
const JET: Pose[] = [[0, 0], [0.45, -0.16, 0.06, -10, 0.97], [1, 0.74, 0, 10, 1.05], [1.2, 0.66, 0, 4], [1.65, 0]];
const LEAP: Pose[] = [[0, 0], [0.22, -0.02, -0.06, 0, 0.96], [0.7, 0.72, 1, -14, 1.08], [1, 0.97, 0.12, 5, 1.12], [1.26, 0.95, 0.08, 2, 1.05], [1.65, 0]];
const DIVE: Pose[] = [[0, 0], [0.25, 0, 0.2, 0, 1.03, 0.6], [0.55, 0.2, 2.4, 0, 0.9, 0.25], [0.6, 0.8, 2.6, 180, 0.9, 0.25], [1, 0.88, 0.1, 180, 1.12, 0.85], [1.2, 0.88, 0.1, 180, 1.05, 0.2], [1.21, 0, 0, 0, 1, 0.1], [1.65, 0]];
const ROLL: Pose[] = [[0, 0], [0.25, -0.06, 0, -20], [1, 0.62, 0, 360], [1.15, 0.5, 0.12, 330], [1.65, 0, 0, 0]];
const SPIN: Pose[] = [[0, 0], [0.35, 0.05, 0, -28], [0.6, 0.4, 0, 60], [1, 0.52, 0, 352], [1.15, 0.5, 0, 366], [1.6, 0, 0, 360]];
const JABS: Pose[] = [[0, 0], [0.24, -0.06], [0.46, 0.5, 0.1, 5], [0.58, 0.24, 0.05], [0.74, 0.54, -0.06, -4], [0.86, 0.26], [1, 0.62, 0.02, 6], [1.6, 0]];
const BRACE: Pose[] = [[0, 0], [0.3, -0.07, 0.02, -7, 1.03], [0.42, 0.06, 0, 5, 1.07], [1.1, 0.04, 0, 3, 1.05], [1.55, 0]];
const LOOSE: Pose[] = [[0, 0], [0.33, -0.08, 0, -9, 1.02], [0.42, 0.1, 0, 7, 1.05], [0.7, 0.02], [1.3, 0]];
const KICKED: Pose[] = [[0, 0], [0.15, -0.01, 0, -1], [0.25, 0.01, 0, 1], [0.35, -0.01, 0, -1, 1.03], [0.45, 0.01, 0, 1.5, 1.04], [0.55, -0.01, 0, -1.5, 1.05], [0.64, 0.01, 0, 1, 1.06], [0.72, -0.12, 0, -7, 1.05], [1.15, -0.1, 0, -5, 1.03], [1.6, 0]];
const FLOAT: Pose[] = [[0, 0], [0.4, 0, 0.15, -2, 1.05], [0.75, 0, 0.17, 2, 1.07], [1.05, 0.03, 0.14, 0, 1.05], [1.55, 0]];
const DRUM: Pose[] = [[0, 0], [0.16, 0, 0.13, -4], [0.28, 0, -0.03, 0, 1.03], [0.44, 0, 0.13, 4], [0.56, 0, -0.03, 0, 1.03], [0.74, 0, 0.18, 0], [0.86, 0, -0.04, 0, 1.06], [1.3, 0]];
const KICK: Pose[] = [[0, 0], [0.36, -0.12, 0, -18], [1, 0.6, 0.08, 26], [1.15, 0.52, 0.04, 14], [1.6, 0]];
const SWOOP: Pose[] = [[0, 0], [0.4, -0.2, 0.55, -14], [1, 1, 0.05, 14, 1.05], [1.2, 1.5, 0.7, 18, 1, 0], [1.22, -0.3, 0.5, 0, 1, 0], [1.68, 0]];
const HEAVE: Pose[] = [[0, 0], [0.42, -0.1, 0.04, -14, 1.04], [1, 0.16, -0.02, 12, 1.06], [1.2, 0.14, 0, 9], [1.6, 0]];

const RED_MOON = ['#6d1016', '#d8432f', '#b02a22'];
const PALE_MOON = ['#8fa6c9', '#fdf6d3', '#e6dcae'];

export const STRIKES: Record<string, Strike> = {
  // Charizard
  'Steady Firebreathing': { lasts: 1.6, body: BRACE, draws: [stream(FIRE, { many: 80, thick: 0.12, spread: 0.2, rises: 0.7 })] },
  'Blazing Destruction': { lasts: 1.6, body: BRACE, draws: [stream(FIRE, { many: 100, thick: 0.13, rises: 0.7 })] },
  'Scorching Earth': { lasts: 1.7, body: DRUM, draws: [surge(FIRE), flashes(FIRE)] },
  Combustion: { lasts: 1.3, body: LOOSE, draws: [thrown(LEAFLET, FIRE[2], FIRE[1], { size: 0.24, many: 5, arc: 0.15, trail: FIRE }), flashes(FIRE)] },
  'Fire Blast': { lasts: 1.8, body: BRACE, draws: [flameStar, flashes(FIRE)] },
  'Burning Darkness': { lasts: 2.1, body: BRACE, draws: [stream(DARK_FIRE, { many: 190, thick: 0.17, spread: 0.46, rises: 0.9 }), flashes(DARK_FIRE)] },
  // the birds
  Gust: { lasts: 1.3, body: LOOSE, draws: [rings(WIND, 4)] },
  'Wing Attack': { lasts: 1.4, body: SWOOP, draws: [slash(WIND, [-0.08, 0.08])] },
  'Blustery Wind': { lasts: 1.9, body: FLOAT, draws: [whirl(WIND, true, true)] },
  Motivate: { lasts: 1.2, body: DRUM, draws: [thrown(FEATHER, '#7fc244', '#2f6b1f', { size: 0.3, many: 5, turns: 1.2 })] },
  // the ghosts of the Dusknoir line, and the poison one
  Mumble: { lasts: 1.3, body: FLOAT, draws: [rings(SHADE, 4)] },
  'Will-O-Wisp': { lasts: 1.6, body: FLOAT, draws: [thrown(LEAFLET, WISP[2], WISP[0], { size: 0.26, many: 5, arc: 0.4, trail: WISP })] },
  'Shadow Bind': { lasts: 2, body: FLOAT, draws: [shade] },
  'Cursed Blast': { lasts: 1.9, body: KICKED, draws: [curse, flashes([...SHADE, '#e2352b']), quake(SHADE)] },
  'Cruel Arrow': { lasts: 1.6, body: LOOSE, draws: [thrown(ARROW, '#f07bb4', '#3c1140', { size: 1, arc: 0.12, trail: ['#3c1140', '#b13a86'], from: 0.42 })] },
  // Chien-Pao
  'Hail Blade': { lasts: 2.2, body: FLOAT, draws: [blades, bits(SHARD, '#dff6ff', '#2f86c9', 12, 0.24)] },
  'Rain Splash': { lasts: 1.4, body: FLOAT, draws: [rain(), flashes(WATER)] },
  Tackle: { lasts: 1.1, body: RAM, draws: [quake(DUST, 0.7)] },
  'Sharp Fin': { lasts: 1.2, body: RAM, draws: [slash(ICE.slice(0, 3), [-0.12])] },
  'Frost Smash': { lasts: 1.4, body: LEAP, draws: [bits(SHARD, '#dff6ff', '#2f86c9', 14, 0.3), quake(ICE, 0.9)] },
  'Buster Tail': { lasts: 1.5, body: SPIN, draws: [slash(ICE.slice(0, 3), [0.03], 1.5), quake(ICE)] },
  'Moonlight Shuriken': { lasts: 1.8, body: LOOSE, draws: [moon(PALE_MOON, null), thrown(SHURIKEN, '#8fd3fb', '#0f4f9c', { size: 0.85, arc: 0.4, turns: 3.4, trail: WATER.slice(1), from: 0.42 }), flashes(WATER)] },
  'Refrigerated Stream': { lasts: 1.8, body: BRACE, draws: [stream(ICE), bits(SHURIKEN, '#ffffff', '#8fd4f4', 9, 0.2)] },
  // Miraidon
  'Photon Blaster': { lasts: 2.2, body: KICKED, draws: [sparks(0.6), beam(['#4b2ea8', '#9b6bff', '#f4e45a', '#ffffff'], 0.42)] },
  'Arm Press': { lasts: 1.6, body: LEAP, draws: [quake(DUST, 1.3), bits(LEAFLET, '#fff27a', '#8a5a00', 9, 0.2)] },
  'Amp You Very Much': { lasts: 1.7, body: DRUM, draws: [sparks(), bolts(false, 5, 0.84)] },
  'Electro Fall': { lasts: 1.7, body: FLOAT, draws: [sparks(0.8), bolts(true, 4, 0.82), quake(DUST, 0.8)] },
  'Thunder Wave': { lasts: 1.5, body: KICKED, draws: [sparks(0.7), rings(BOLT, 5)] },
  Thunderbolt: { lasts: 2, body: KICKED, draws: [sparks(0.75), bolts(true, 6, 0.74), bolts(false, 5, 0.8), quake(DUST, 1.2)] },
  'Volt Cyclone': { lasts: 1.9, body: SPIN, draws: [whirl(BOLT, true), bolts(false, 2, 0.6)] },
  'Eon Blade': { lasts: 1.6, body: SWOOP, draws: [slash(['#7d2a92', '#f59bd6', '#ffffff'], [-0.1, 0.1], 1.45)] },
  // Gardevoir
  Psyshot: { lasts: 1.3, body: LOOSE, draws: [thrown(LEAFLET, MIND[2], MIND[0], { size: 0.24, many: 3, trail: MIND })] },
  Slap: { lasts: 1.1, body: KICK, draws: [print('#e2352b', 0.7)] },
  'Miracle Force': { lasts: 2, body: FLOAT, draws: [rings(['#2f8f5b', '#8fe0ae', '#ffffff'], 4, 0.2), rings(MIND, 4, 0.28), flashes(MIND)] },
  'Balloon Blast': { lasts: 1.9, body: FLOAT, draws: [balloon, bits(LEAFLET, '#8a63b8', '#3f2a63', 13, 0.26)] },
  'Roaring Scream': { lasts: 1.7, body: KICKED, draws: [rings(['#c2407c', '#ffb3d4', '#ffffff'], 7)] },
  'Mind Bend': { lasts: 1.6, body: FLOAT, draws: [spiral(MIND)] },
  'Adrena-Brain': { lasts: 1.3, body: FLOAT, draws: [thrown(LEAFLET, '#d58cf0', SHADE[1], { size: 0.24, many: 4, arc: 0.4, trail: [SHADE[1], '#a04bb0'] })] },
  'Full Moon Rondo': { lasts: 2, body: FLOAT, draws: [moon(PALE_MOON, '#fdf6d3'), rings(MIND, 4, 0.35), flashes(MIND)], bench: true },
  'Ghost Eye': { lasts: 1.7, body: FLOAT, draws: [curse, flashes(SHADE)] },
  'Hex Hurl': { lasts: 1.7, body: LOOSE, draws: [thrown(SHURIKEN, '#ff9ad5', SHADE[0], { size: 0.32, many: 6, arc: 0.4, turns: 2, trail: ['#5a1f7a', '#d45bc6'] })] },
  // Dragapult
  'Petty Grudge': { lasts: 1.2, body: LOOSE, draws: [ghosts(1)] },
  Bite: { lasts: 1.3, body: RAM, draws: [jaws] },
  'Dragon Headbutt': { lasts: 1.2, body: RAM, draws: [wake(['#6b4a9c', '#b89be0']), quake(DUST, 0.8)] },
  'Jet Headbutt': { lasts: 1.4, body: JET, draws: [wake(['#3b6e63', '#8ccfae', '#ffffff'], 9), quake(DUST)] },
  'Phantom Dive': { lasts: 2, body: DIVE, draws: [flashes(['#3b2166', '#7d4fb3', '#c79be8']), quake(['#4c2d7d', '#9a6fd0', '#e3cdf7'], 1.3)] },
  'Blood Moon': { lasts: 2.3, body: BRACE, draws: [moon(RED_MOON, '#e2433a'), flashes(['#6d1016', '#e2433a', '#ffb7a3'])] },
  // the Festival
  'Tumbling Attack': { lasts: 1.2, body: ROLL, draws: [quake(DUST, 0.6)] },
  'Do the Wave': { lasts: 1.6, body: DRUM, draws: [surge(['#8f1f1c', '#e0483a', '#ffb08f', '#fff1e2'])], bench: true },
  'Smash Kick': { lasts: 1.1, body: KICK, draws: [quake(DUST, 0.7)] },
  'Branch Poke': { lasts: 1.2, body: JABS, draws: [bits(LEAFLET, LEAF[1], LEAF[0], 8)] },
  Beat: { lasts: 1.3, body: DRUM, draws: [rings(['#7a4a1c', '#f1c27a', '#ffffff'], 3, 0.24)] },
  'Drum Beating': { lasts: 1.9, body: DRUM, draws: [rings(['#7a4a1c', '#f1c27a', '#ffffff'], 3, 0.24), roots] },
  'Wood Hammer': { lasts: 1.7, body: HEAVE, draws: [trunk, quake(DUST, 1.2), bits(LEAFLET, LEAF[1], LEAF[0], 9)] },
  Whirlpool: { lasts: 1.6, body: LOOSE, draws: [whirl(WATER, false)] },
  'Rapid Draw': { lasts: 1.4, body: JABS, draws: [wake(WATER, 6), bits(LEAFLET, WATER[2], WATER[1], 10)] },
  // Abilities: seen at the Pokémon that has them, and the match goes on meanwhile
  'Infernal Reign': { lasts: 0.8, runs: 1.7, body: FLOAT, draws: [rise(LEAFLET, FIRE[1], FIRE[0], { many: 20, size: 0.34 }), rise(LEAFLET, FIRE[2], FIRE[1], { many: 9, size: 0.2 })] },
  'Quick Search': { lasts: 0.6, runs: 1.6, body: FLOAT, draws: [whirl(WIND, false), rise(FEATHER, '#f3e3bd', '#9a6b2f', { many: 9, size: 0.36, turns: 0.5 })] },
  'Flip the Script': { lasts: 0.6, runs: 1.5, body: DRUM, draws: [rise(FEATHER, '#d6569b', '#3c1140', { many: 12, size: 0.38, turns: 0.6 })] },
  'Squawk and Seize': { lasts: 0.6, runs: 1.5, body: DRUM, draws: [rise(FEATHER, '#7fc244', '#2f6b1f', { many: 14, size: 0.36, turns: 0.8 })] },
  'Shivery Chill': { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(SHURIKEN, '#ffffff', '#2f8fe0', { many: 14, turns: 0.6 })] },
  'Super Cold': { lasts: 0.4, runs: 1.1, body: DRUM, draws: [thrown(SHURIKEN, '#e8f8ff', '#2f86c9', { size: 0.42, arc: 0.5, turns: 1.5, from: 0.1, trail: ICE.slice(0, 3) })] },
  'Hyper Blower': { lasts: 1.2, runs: 1.6, body: BRACE, draws: [stream(['#7ba9c4', '#d9f1fb', '#ffffff'], { many: 90, spread: 0.5 })], over: true },
  'Concealed Cards': { lasts: 0.6, runs: 1.4, body: FLOAT, draws: [smoke(['#39496f', '#7f93bd', '#dfe7f5'])] },
  Restart: { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(SHURIKEN, MIND[2], MIND[0], { many: 12, size: 0.24, turns: 0.5 })] },
  'Tandem Unit': { lasts: 0.8, runs: 1.6, body: KICKED, draws: [sparks(1.3), bolts(true, 3, 0.5)] },
  Refinement: { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(SHURIKEN, '#8fe0ae', '#2f8f5b', { many: 12, size: 0.24, turns: 0.5 })] },
  'Psychic Embrace': { lasts: 0.7, runs: 1.5, body: FLOAT, draws: [embrace(MIND)] },
  'Recon Directive': { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(GHOST, '#8ccfae', '#1f4b47', { many: 6, size: 0.4 })] },
  'Boom Boom Groove': { lasts: 0.8, runs: 1.6, body: DRUM, draws: [rise(LEAFLET, LEAF[1], LEAF[0], { many: 14 })], bench: true },
};

/** The counters that Phantom Dive and the like leave on the others. */
export const HAUNT: Strike = { lasts: 1.3, body: [[0, 0], [0.3, 0, 0.08], [1, 0]], draws: [ghosts()] };
/** An attack this list does not know yet strikes as its type does. */
const BY_TYPE: Partial<Record<Type, Strike>> = {
  Fire: STRIKES['Steady Firebreathing'], Water: STRIKES['Refrigerated Stream'], Lightning: STRIKES['Electro Fall'], Grass: STRIKES['Branch Poke'],
  Psychic: STRIKES.Psyshot, Darkness: STRIKES.Mumble, Dragon: STRIKES['Dragon Headbutt'],
};
export const strikeOf = (name: string | undefined, type?: Type): Strike => (name === '' ? HAUNT : undefined) ?? STRIKES[name ?? ''] ?? BY_TYPE[type ?? 'Colorless'] ?? STRIKES.Tackle;
/** The card's poses as the browser plays them. */
export function acted(body: Pose[], a: Spot, b: Spot): Keyframe[] {
  const dir = b.x >= a.x ? 1 : -1;
  const frames = body.map(([t, along, up = 0, turn = 0, size = 1, solid = 1]) => ({
    offset: Math.min(1, t / END),
    transform: `translate(${((b.x - a.x) * along).toFixed(1)}px, ${((b.y - a.y) * along - up * a.w).toFixed(1)}px) rotate(${turn * dir}deg) scale(${size})`,
    opacity: solid, easing: 'cubic-bezier(.45,.05,.4,1)',
  }));
  return frames[frames.length - 1].offset < 1 ? [...frames, { ...frames[frames.length - 1], offset: 1 }] : frames;
}

/** The part of the window an attack is drawn in: round the two, and up to the sky. */
export function stageOf(a: Spot, all: Spot[], width: number, height: number) {
  const w = Math.max(a.w, all[0].w);
  const every = [a, ...all];
  const x = Math.max(0, Math.min(...every.map((s) => s.x)) - w * 1.6);
  const till = { x: Math.min(width, Math.max(...every.map((s) => s.x)) + w * 1.6), y: Math.min(height, Math.max(...every.map((s) => s.y + s.h / 2)) + w * 0.5) };
  return { x, y: 0, w: till.x - x, h: till.y };
}

export function draw(strike: Strike, c: CanvasRenderingContext2D, a: Spot, all: Spot[], n: number, t: number) {
  const b = all[0];
  const pen: Pen = { c, a, b, all, n, t, w: Math.max(b.w, a.w * 0.6), dir: b.x >= a.x ? 1 : -1 };
  for (const one of strike.draws) one(pen);
}
