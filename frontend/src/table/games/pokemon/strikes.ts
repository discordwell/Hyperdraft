/**
 * How every attack looks, by its name: what the Pokémon's card does (`body`) and what flies, falls or grows there (`draws`).
 * It is told in one time `t`: 0 it begins, 1 it hits, `END` it is over. What an attack is made of (`Stuff`) says how it is painted:
 * light has no edge, adds up where it lies on itself and is white where it is strongest; mist is soft and covers; a thing (a leaf,
 * a trunk) is solid and shaded. The court is darker as long as an attack is under way (`pk-dim`), and what is left of its light
 * hangs in the air for a moment (`Fx.tsx`).
 */
import { COLOURS } from './signs';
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

/** Where the card is at a time: how far along (1: a third of whom it hits lies under it, and no more; beyond that it goes past them; below 0 it draws back), how high
 * (in card widths), its turn, size and how solid. It came down on its victim and hid it, and the damage stood on its own card (2026-12-29). */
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
  /** What light it throws on whom it strikes, where that is not the light of its type. */
  lit?: string;
  /** What carries off whom it Knocks Out (Breaks.tsx), where that is not its type: Charizard ex is Darkness, and burns. */
  of?: Type;
}

/** The light a blow of a type throws on a card: mostly the colour of its sign. */
const LIT: Partial<Record<Type, string>> = { Darkness: '#8a4dff', Colorless: '#ffe9c0', Metal: '#cfe2f5', Fighting: '#ff8a3c' };
export const lightOf = (type: Type = 'Colorless') => LIT[type] ?? COLOURS[type];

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

/** `ink` lies under it all and darkens; the light over it goes from its colour at the edge to nearly white in the middle. */
interface Light { ink?: string; light: readonly [glow: string, mid: string, core: string] }
interface Mist { mist: readonly string[] }
type Stuff = Light | Mist;
const light = (glow: string, mid: string, core = '#ffffff', ink?: string): Light => ({ light: [glow, mid, core], ink });
const mist = (...colours: string[]): Mist => ({ mist: colours });

const FIRE = light('#ff3a08', '#ff8d1f', '#ffe7a6');
const DARK_FIRE = light('#e8420a', '#ff8a1f', '#ffe9a0', '#2a1146');
const WISP = light('#2f63ff', '#67b4ff', '#e9f8ff');
const WATER = light('#0a6cf0', '#45b6ff', '#e4faff');
const ICE = light('#39a7ea', '#a8e6ff', '#ffffff');
const SHADE = light('#4a20b0', '#8450f0', '#c9adff', '#120a28');
const MIND = light('#d022c4', '#ff7be0', '#fff0fb');
const LIFE = light('#0fa862', '#6ff0ac', '#f2fff6');
const BOLT = light('#ff9d00', '#ffe23a', '#fffbe0');
const PHOTON = light('#6a2cff', '#b18bff', '#fffde2');
const DUST = mist('#b39a72', '#e2d2b0', '#f8f1df');
const WIND = mist('#9cc6dc', '#ffffff');
const LEAF = ['#1f6b32', '#43a94c'] as const;

/* ---------------------------------------------------------------- shapes, each about 1 across, pointing right */
const shapes: Record<string, Path2D> = {};
const shape = (d: string) => (shapes[d] ??= new Path2D(d));
const SHARD = 'M.55 0 .05 .13-.45 .07-.55 0-.45-.07 .05-.13Z';
const ARROW = 'M.62 0 .36 .12 .4 .035-.4 .035-.55 .15-.66 .15-.56 0-.66-.15-.55-.15-.4-.035 .4-.035 .36-.12Z';
const SHURIKEN = 'M.55 0 .14 .1 0 .55-.1 .14-.55 0-.14-.1 0-.55 .1-.14Z';
const DROP = 'M.5 0C.2 .3-.25 .28-.5 0-.25-.28 .2-.3 .5 0Z';
const GHOST = 'M.5-.02C.42-.28 .1-.3-.08-.2-.3-.1-.42-.2-.62-.06-.45-.02-.5 .06-.6 .16-.4 .14-.36 .2-.42 .3-.2 .3 .4 .42 .5-.02Z';
const HAND = 'M-.36 .1C-.4-.02-.3-.08-.22 .02L-.18 .08-.24-.34C-.24-.44-.12-.44-.11-.34L-.07-.08-.06-.46C-.05-.56 .07-.56 .07-.46L.07-.08 .14-.4C.16-.5 .27-.47 .25-.37L.2-.02 .29-.22C.33-.3 .42-.26 .4-.17L.3 .24C.24 .56-.18 .56-.26 .3Z';
// These are things and no light: solid, in the shade on their underside.
const LEAFLET = 'M.52 0C.2 .3-.25 .28-.5 0-.25-.28 .2-.3 .52 0Z';
const FEATHER = 'M.5 0C.3 .16-.1 .2-.36 .06L-.55 .02V-.02L-.36-.03C-.1-.14 .3-.12 .5 0Z';
const LOG = 'M-.75-.16H.62C.72-.16 .78-.09 .78 0S.72 .16 .62 .16H-.75C-.84 .16-.88 .09-.88 0S-.84-.16-.75-.16Z';
const THINGS = new Set([LEAFLET, FEATHER, LOG]);

/* ---------------------------------------------------------------- how it is painted */
const sprites: Record<string, HTMLCanvasElement> = {};
const clear = (colour: string, solid: number) => `${colour}${Math.round(to01(solid) * 255).toString(16).padStart(2, '0')}`;
/** How strong a light is from its middle to where it ends. */
const FALLS: [number, number][] = [[0, 1], [0.12, 0.86], [0.28, 0.55], [0.46, 0.26], [0.66, 0.09], [0.84, 0.02], [1, 0]];
/** A soft round spot of one colour (`round`), or a strip of it that is soft on all its sides. */
function sprite(colour: string, round = true): HTMLCanvasElement {
  const key = `${colour}${round}`;
  if (sprites[key]) return sprites[key];
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d')!;
  canvas.width = round ? 128 : 256;
  canvas.height = 128;
  const g = round ? c.createRadialGradient(64, 64, 0, 64, 64, 64) : c.createLinearGradient(0, 0, 0, 128);
  for (const [at, solid] of FALLS) {
    if (round) g.addColorStop(at, clear(colour, solid));
    else for (const side of [-1, 1]) g.addColorStop(0.5 + (side * at) / 2, clear(colour, solid));
  }
  c.fillStyle = g;
  c.fillRect(0, 0, canvas.width, 128);
  if (!round) {
    const ends = c.createLinearGradient(0, 0, 256, 0);
    for (const [at, solid] of [[0, 0], [0.06, 0.4], [0.14, 1], [0.86, 1], [0.94, 0.4], [1, 0]]) ends.addColorStop(at, clear('#000000', solid));
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = ends;
    c.fillRect(0, 0, 256, 128);
  }
  return (sprites[key] = canvas);
}

function spot(c: CanvasRenderingContext2D, colour: string, x: number, y: number, r: number, solid: number) {
  if (r < 0.5 || solid <= 0.004) return;
  c.globalAlpha = Math.min(1, solid);
  c.drawImage(sprite(colour), x - r, y - r, r * 2, r * 2);
}

/** Light that falls on a spot: its colour far out, nearly white in the middle. */
function glow(p: Pen, { light: [far, mid, core] }: Light, x: number, y: number, r: number, solid = 1) {
  const { c } = p;
  c.save();
  c.globalCompositeOperation = 'lighter';
  spot(c, far, x, y, r * 2.3, solid * 0.5);
  spot(c, mid, x, y, r * 1.35, solid * 0.7);
  spot(c, core, x, y, r * 0.75, solid);
  c.restore();
}

type Puff = [x: number, y: number, r: number, solid?: number];
/** Soft spots that run together: light grows white where many lie on each other, mist only thicker. */
function puffs({ c }: Pen, list: readonly Puff[], stuff: Stuff) {
  c.save();
  if ('mist' in stuff) stuff.mist.forEach((colour, k) => { for (const [x, y, r, solid = 1] of list) spot(c, colour, x, y - r * k * 0.16, r * (1.75 - k * 0.32), 0.62 * solid); });
  else {
    if (stuff.ink) for (const [x, y, r, solid = 1] of list) spot(c, stuff.ink, x, y, r * 2.8, 0.2 * solid);
    c.globalCompositeOperation = 'lighter';
    const [far, mid, core] = stuff.light;
    for (const [x, y, r, solid = 1] of list) spot(c, far, x, y, r * 1.9, 0.34 * solid);
    for (const [x, y, r, solid = 1] of list) spot(c, mid, x, y, r * 1.15, 0.36 * solid);
    for (const [x, y, r, solid = 1] of list) spot(c, core, x, y, r * 0.55, 0.42 * solid);
  }
  c.restore();
}

/** The same line many times over, wide and faint to narrow and bright: that is how soft it gets. `ends`: where it begins and stops, it fades there. */
const LAYERS: [width: number, solid: number, colour: 0 | 1 | 2][] = [[3.4, 0.07, 0], [2.4, 0.13, 0], [1.6, 0.24, 0], [1, 0.36, 1], [0.55, 0.6, 1], [0.24, 0.95, 2]];
function trace({ c }: Pen, path: () => void, width: number, stuff: Stuff, solid = 1, ends?: [x0: number, y0: number, x1: number, y1: number, head?: true]) {
  if (solid <= 0 || width <= 0) return;
  const draws = (colour: string, wide: number, strong: number) => {
    let style: string | CanvasGradient = colour;
    if (ends) {
      const [x0, y0, x1, y1, head] = ends, g = c.createLinearGradient(x0, y0, x1, y1);
      for (const [at, k] of head ? [[0, 0], [0.55, 0.55], [0.9, 1], [1, 0]] : [[0, 0], [0.22, 0.55], [0.5, 1], [0.78, 0.55], [1, 0]]) g.addColorStop(at, clear(colour, k));
      style = g;
    }
    c.globalAlpha = to01(strong * solid);
    c.lineWidth = Math.max(0.6, wide);
    c.strokeStyle = style;
    c.beginPath();
    path();
    c.stroke();
  };
  c.save();
  c.lineCap = ends ? 'butt' : 'round';
  c.lineJoin = 'round';
  if ('mist' in stuff) stuff.mist.forEach((colour, k) => { draws(colour, width * (1.9 - k * 0.7), 0.24); draws(colour, width * (1.1 - k * 0.5), 0.42); });
  else {
    if (stuff.ink) for (const wide of [6, 4.4, 3]) draws(stuff.ink, width * wide, 0.12);
    c.globalCompositeOperation = 'lighter';
    for (const [wide, strong, colour] of LAYERS) draws(stuff.light[colour], width * wide, strong);
  }
  c.restore();
}

/** A line of a solid thing: wood, a string. */
function line({ c }: Pen, path: () => void, width: number, colours: readonly string[], solid = 1) {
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

/** One shape: of light, with its colour round it (`deep`) and white in its middle; or a thing, in the shade underneath (`deep`). */
function stamp({ c }: Pen, d: string, x: number, y: number, size: number, angle: number, fill: string, deep: string, solid = 1) {
  if (solid <= 0 || size <= 0) return;
  c.save();
  const thing = THINGS.has(d), slim = d === SHARD || d === ARROW || d === DROP;
  c.translate(x, y);
  c.rotate(angle);
  if (!thing) {
    c.save();
    if (slim) c.scale(1, d === ARROW ? 0.26 : 0.42);
    c.globalCompositeOperation = 'lighter';
    spot(c, deep, 0, 0, size * 1.15, 0.6 * solid);
    spot(c, fill, 0, 0, size * 0.7, 0.4 * solid);
    c.restore();
  }
  c.globalAlpha = to01(solid);
  c.scale(size, size);
  if (thing) {
    const down = Math.cos(angle) < 0 ? -1 : 1, g = c.createLinearGradient(0, -0.2 * down, 0, 0.24 * down);
    g.addColorStop(0, fill);
    g.addColorStop(0.45, fill);
    g.addColorStop(1, deep);
    c.fillStyle = g;
    c.fill(shape(d));
  } else {
    c.fillStyle = fill;
    c.fill(shape(d));
    if (slim || d === SHURIKEN) {
      c.globalCompositeOperation = 'lighter';
      c.scale(0.62, 0.62);
      c.globalAlpha = to01(solid * 0.75);
      c.fillStyle = '#ffffff';
      c.fill(shape(d));
    }
  }
  c.restore();
}

/** A ball with its light side up and to the left. */
function ball({ c }: Pen, x: number, y: number, r: number, bright: string, fill: string, deep: string) {
  if (r <= 0) return;
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  g.addColorStop(0, bright);
  g.addColorStop(0.45, fill);
  g.addColorStop(1, deep);
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

/** Where the attack leaves the card: its side, towards the target. */
const mouth = ({ a, b, dir }: Pen) => (Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? { x: a.x + dir * a.w * 0.34, y: a.y - a.h * 0.16 } : { x: a.x, y: a.y - a.h * 0.2 });

/* ---------------------------------------------------------------- what is drawn */
/** Breath, water, snow: a stream that widens on its way and breaks on the target. Sparks of it run ahead and fly off. */
const stream = (stuff: Stuff, { many = 110, thick = 0.15, spread = 0.28, rises = 0.25 } = {}): Draw => (p) => {
  const from = mouth(p), list: Puff[] = [], drops: Puff[] = [];
  for (let i = 0; i < many; i++) {
    const born = 0.32 + (i / many) * 0.8;
    const k = (p.t - born) / 0.34;
    if (k < 0 || k > 1.5) continue;
    const way = Math.min(1, k), past = Math.max(0, k - 1), small = i % 4 === 0;
    const off = (wide(i) * spread + Math.sin(way * 9 - p.t * 22 + i * 0.05) * 0.05) * p.w * way * (small ? 1.5 : 1);
    (small ? drops : list).push([
      mix(from.x, p.b.x, way) + wide(i, 2) * past * p.w * (small ? 1.7 : 0.9),
      mix(from.y, p.b.y, way) + off + wide(i, 3) * past * p.w * (small ? 1.6 : 0.9) - (past + way * way * 0.35 * any(i, 5)) * p.w * rises,
      p.w * (small ? 0.035 : thick * (0.4 + way * 0.95)) * (0.7 + any(i, 4) * 0.6) * (1 - past * 1.7),
      small ? 2 : (0.55 + 0.45 * (1 - way)) * (1 - past * 1.2),
    ]);
  }
  puffs(p, list, stuff);
  puffs(p, drops, stuff);
};

/** Light gathers before it, then goes across in one beam, and what runs along in it is brighter still. */
const beam = (stuff: Light, thick = 0.3): Draw => (p) => {
  const from = mouth(p), { c, t, w, b } = p, [far, mid, core] = stuff.light;
  const gather = between(t, 0.05, 0.62);
  if (t < 0.7) {
    puffs(p, Array.from({ length: 26 }, (_, i): Puff => {
      const k = (t * 2.4 + any(i)) % 1, near = (1 - k) ** 1.5 * w * 0.8, way = i * 2.4 + k * 1.4;
      return [from.x + Math.cos(way) * near, from.y + Math.sin(way) * near, w * 0.045 * (0.4 + k) * gather, 2.4 * k];
    }), stuff);
  }
  const fades = 1 - between(t, 1.12, 1.4), trembles = 1 + 0.09 * Math.sin(t * 90) + 0.05 * Math.sin(t * 143);
  glow(p, stuff, from.x, from.y, w * (0.26 - 0.08 * between(t, 0.66, 0.8)) * out(gather) * fades * trembles);
  const reach = out(between(t, 0.66, 0.94));
  if (reach <= 0 || fades <= 0) return;
  const long = Math.hypot(b.x - from.x, b.y - from.y) * reach, lane = w * thick * fades ** 0.6 * trembles;
  c.save();
  c.translate(from.x, from.y);
  c.rotate(Math.atan2(b.y - from.y, b.x - from.x));
  c.globalCompositeOperation = 'lighter';
  for (const [colour, high, solid] of [[far, 3.6, 0.42], [far, 2.1, 0.5], [mid, 1.1, 0.6], [core, 0.36, 1]] as const) {
    c.globalAlpha = solid * Math.min(1, fades * 1.4);
    c.drawImage(sprite(colour, false), -long * 0.12, -lane * high, long * 1.24, lane * high * 2);
  }
  for (let i = 0; i < 12; i++) {
    const k = (t * 3.4 + any(i)) % 1, x = k * long, l = w * (0.3 + any(i, 1) * 0.5);
    c.globalAlpha = Math.sin(k * Math.PI) * 0.75 * fades;
    c.drawImage(sprite(i % 3 ? core : mid), x - l, wide(i, 2) * lane * 0.75 - lane * 0.09, l * 2, lane * 0.18);
  }
  c.restore();
  const way = Math.atan2(b.y - from.y, b.x - from.x);
  for (const side of [-1, 1]) { // two threads wind about it
    trace(p, () => {
      for (let i = 0; i <= 40; i++) {
        const q = (i / 40) * long, off = side * Math.sin(i * 0.24 - t * 55) * lane * (0.5 + 0.2 * Math.sin(i * 0.11 + t * 31)) * Math.min(1, i / 8);
        c.lineTo(from.x + Math.cos(way) * q - Math.sin(way) * off, from.y + Math.sin(way) * q + Math.cos(way) * off);
      }
    }, w * 0.014, stuff, fades * 0.6);
  }
  if (reach > 0.9) glow(p, stuff, b.x, b.y, w * 0.34 * fades * trembles);
};

function jagged(p: Pen, x0: number, y0: number, x1: number, y1: number, seed: number, rough: number) {
  const steps = 11;
  const long = Math.hypot(x1 - x0, y1 - y0) || 1;
  p.c.moveTo(x0, y0);
  for (let i = 1; i < steps; i++) {
    const off = wide(seed + i, 7) * rough * p.w * Math.sin((i / steps) * Math.PI) ** 0.5;
    p.c.lineTo(mix(x0, x1, i / steps) - ((y1 - y0) / long) * off, mix(y0, y1, i / steps) + ((x1 - x0) / long) * off);
  }
  p.c.lineTo(x1, y1);
}

/** Lightning: out of the sky, or from the card, with branches. A new one each twentieth of the time. */
const bolts = (sky: boolean, many = 3, from = 0.8): Draw => (p) => {
  const { t, w, a, b } = p;
  if (t < from || t > 1.35) return;
  const beat = Math.floor(t * 18), fades = 1 - between(t, 1.12, 1.35);
  for (let i = 0; i < many; i++) {
    if (any(beat, i) < 0.22) continue;
    const seed = beat * 31 + i * 7;
    const x1 = b.x + wide(seed, 1) * w * 0.22;
    const y1 = b.y + wide(seed, 2) * b.h * 0.2;
    const x0 = sky ? b.x + wide(seed, 3) * w * 0.7 : a.x + p.dir * a.w * 0.3;
    const y0 = sky ? -20 : a.y + wide(seed, 4) * a.h * 0.3;
    trace(p, () => jagged(p, x0, y0, x1, y1, seed, sky ? 0.17 : 0.2), w * (i ? 0.035 : 0.075), BOLT, fades);
    for (let j = 0; j < 2; j++) {
      const k = 0.35 + any(seed, 8 + j) * 0.45, x = mix(x0, x1, k), y = mix(y0, y1, k);
      trace(p, () => jagged(p, x, y, x + wide(seed, 10 + j) * w * 0.55, y + (sky ? any(seed, 12 + j) : wide(seed, 12 + j)) * w * 0.55, seed + j, 0.09), w * 0.018, BOLT, fades * 0.8);
    }
    glow(p, BOLT, x1, y1, w * (i ? 0.13 : 0.26), fades * 0.8);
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
    trace(p, () => jagged(p, x, y, x + wide(seed, 1) * p.w * 0.3, y + wide(seed, 2) * p.w * 0.3, seed, 0.06), p.w * 0.022, BOLT);
  }
};

/** Things that are thrown: each turns or points where it flies, over an arc, with its own light behind it. */
const thrown = (d: string, fill: string, deep: string, { size = 0.5, arc = 0.25, turns = 0, many = 1, trail = undefined as Stuff | undefined, from = 0.35 } = {}): Draw => (p) => {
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
    if (trail) puffs(p, Array.from({ length: 16 }, (_, j): Puff => { const q = at(Math.max(0, k - j * 0.024)); return [q.x, q.y, p.w * Math.min(size, 0.45) * 0.26 * (1 - j / 16), 1 - j / 18]; }), trail);
    const angle = turns ? p.t * turns * TAU * p.dir : Math.atan2(ahead.y - here.y, ahead.x - here.x);
    stamp(p, d, here.x, here.y, p.w * size, angle, fill, deep);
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
    if (k > 0) trace(p, () => { p.c.moveTo(mix(x0, x1, Math.max(0, k - 0.45)), mix(y0, y1, Math.max(0, k - 0.45))); p.c.lineTo(mix(x0, x1, k), mix(y0, y1, k)); }, p.w * 0.08, ICE, 0.7, [mix(x0, x1, Math.max(0, k - 0.45)), mix(y0, y1, Math.max(0, k - 0.45)), mix(x0, x1, k), mix(y0, y1, k), true]);
    stamp(p, SHARD, mix(x0, x1, k), mix(y0, y1, k), p.w * 0.8 * rise, angle, '#c4eeff', '#2f9fe6');
  }
};

/** Waves that travel to the target: a scream, a thought, a drum. Each is brightest in its middle and gone at its ends. */
const rings = (stuff: Stuff, many = 5, from = 0.25): Draw => (p) => {
  const start = mouth(p);
  const towards = Math.atan2(p.b.y - start.y, p.b.x - start.x), across = { x: -Math.sin(towards), y: Math.cos(towards) };
  for (let i = 0; i < many; i++) {
    const goes = from + (i / many) * 0.6;
    const k = (p.t - goes) / 0.42;
    if (k <= 0 || k >= 1.15) continue;
    const size = p.w * (0.16 + k * 0.52), x = mix(start.x, p.b.x, k), y = mix(start.y, p.b.y, k);
    const solid = Math.min(1, k * 5) * (1 - between(k, 0.9, 1.15)), ends: [number, number, number, number] = [x - across.x * size, y - across.y * size, x + across.x * size, y + across.y * size];
    trace(p, () => p.c.ellipse(x, y, size * 0.42, size, towards, -1.35, 1.35), p.w * 0.075, stuff, solid, ends);
    trace(p, () => p.c.ellipse(x - Math.cos(towards) * size * 0.2, y - Math.sin(towards) * size * 0.2, size * 0.4, size * 0.86, towards, -1.3, 1.3), p.w * 0.14, stuff, solid * 0.3, ends);
  }
};

/** A cut through the target, seen from just before it hits. `leans` in turns of the clock. */
const slash = (stuff: Stuff, leans: number[], size = 1): Draw => (p) => {
  const [far, mid, core] = 'mist' in stuff ? [stuff.mist[0], stuff.mist[1], '#ffffff'] : stuff.light;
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
    c.globalCompositeOperation = 'lighter';
    for (const [colour, high, solid] of [[far, 2, 0.08], [far, 1.7, 0.1], [far, 1.45, 0.12], [far, 1.2, 0.15], [far, 1, 0.2], [mid, 0.82, 0.25], [mid, 0.66, 0.32], [mid, 0.5, 0.45], [core, 0.34, 0.6], [core, 0.2, 1]] as const) {
      const thick = p.w * 0.22 * size * fades * high, reach = long * (0.86 + high * 0.1);
      c.beginPath();
      c.moveTo(-reach, 0);
      c.quadraticCurveTo(0, -thick * 1.9, reach, 0);
      c.quadraticCurveTo(0, thick * 0.35, -reach, 0);
      c.globalAlpha = solid * Math.min(1, fades * 1.5);
      c.fillStyle = colour;
      c.fill();
    }
    c.restore();
  });
};

/** Two rows of teeth, of light, close on it. */
const jaws = ({ light: [far, mid, core] }: Light): Draw => (p) => {
  const shut = between(p.t, 0.55, 1) ** 2;
  const fades = 1 - between(p.t, 1.1, 1.35);
  if (p.t < 0.45 || fades <= 0) return;
  const { c, b, w } = p;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(b.x, b.y + side * mix(w * 0.95, w * 0.03, shut));
    c.scale(1, side);
    const solid = Math.min(between(p.t, 0.45, 0.6), fades), path = () => {
      c.beginPath();
      c.moveTo(-w * 0.52, w * 0.24);
      for (let i = 0; i < 5; i++) { c.lineTo(-w * 0.52 + w * 0.208 * (i + 0.5), -w * 0.12 * (i % 4 ? 0.8 : 1.5)); c.lineTo(-w * 0.52 + w * 0.208 * (i + 1), w * 0.14); }
      c.lineTo(w * 0.52, w * 0.24);
      c.quadraticCurveTo(0, w * 0.42, -w * 0.52, w * 0.24);
    };
    c.lineJoin = 'round';
    c.globalCompositeOperation = 'lighter';
    for (const [colour, thick, strong] of [[far, 0.26, 0.12], [far, 0.16, 0.2], [mid, 0.08, 0.3]] as const) { path(); c.globalAlpha = strong * solid; c.lineWidth = w * thick; c.strokeStyle = colour; c.stroke(); }
    const g = c.createLinearGradient(0, -w * 0.18, 0, w * 0.34);
    g.addColorStop(0, core);
    g.addColorStop(0.4, clear(core, 0.85));
    g.addColorStop(0.72, clear(mid, 0.6));
    g.addColorStop(1, clear(far, 0));
    path();
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = solid;
    c.fillStyle = g;
    c.fill();
    c.restore();
  }
};

/** The mark a hand leaves. */
const print = (fill: string, deep: string, size = 0.9): Draw => (p) => {
  const k = between(p.t, 0.94, 1.04);
  stamp(p, HAND, p.b.x, p.b.y, p.w * size * (1.5 - 0.5 * k), p.dir * -0.35, fill, deep, k * (1 - between(p.t, 1.25, 1.55)));
};

/** What comes up from the ground where something heavy lands: a ring of air, and dust. */
const quake = (stuff: Stuff = DUST, size = 1): Draw => (p) => {
  const k = p.t - 1;
  if (k < 0 || k > 0.62) return;
  const floor = p.b.y + p.b.h * 0.42;
  const far = out(k / 0.62) * p.w * 1.25 * size, fades = 1 - k / 0.62;
  trace(p, () => p.c.ellipse(p.b.x, floor, far, far * 0.24, 0, 0, TAU), p.w * 0.06 * fades, 'mist' in stuff ? mist('#ffffff') : stuff, fades * 0.7);
  puffs(p, Array.from({ length: 22 }, (_, i): Puff => {
    const angle = Math.PI + (i / 21) * Math.PI;
    const go = out(k / 0.62) * (0.65 + any(i) * 0.6) * p.w * size;
    return [p.b.x + Math.cos(angle) * go * 1.15, floor + Math.sin(angle) * go * 0.5, p.w * 0.15 * (0.6 + any(i, 1)) * (0.6 + 0.6 * (k / 0.62)), fades * 0.9];
  }), stuff);
};

/** Bits that fly off: splinters, drops, sparks, leaves. */
const bits = (d: string, fill: string, deep: string, many = 12, size = 0.22): Draw => (p) => {
  const k = (p.t - 1) / 0.6;
  if (k < 0 || k > 1) return;
  for (let i = 0; i < many; i++) {
    const angle = (i / many) * TAU + any(i) * 0.5;
    const go = out(k) * p.w * (0.55 + any(i, 1) * 0.5);
    stamp(p, d, p.b.x + Math.cos(angle) * go, p.b.y + Math.sin(angle) * go + k * k * p.w * 0.35, p.w * size * (1 - k * 0.6), angle + k * 5 * wide(i, 2), fill, deep, 1 - between(k, 0.7, 1));
  }
};

/** Behind a card that rushes: light it draws after it, as long as it is fast. */
const wake = (stuff: Stuff, many = 7): Draw => (p) => {
  const k = between(p.t, 0.45, 1);
  if (k <= 0 || p.t > 1.25) return;
  const { a, b, dir, w } = p;
  const tail = mix(a.x, b.x, k ** 1.6 * 0.7) - dir * a.w * 0.5;
  const long = w * 1.5 * Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.8) + w * 0.1;
  for (let i = 0; i < many; i++) {
    const y = mix(a.y, b.y, k ** 1.6 * 0.7) + ((i + 0.5) / many - 0.5) * a.h * 0.86;
    const from = Math.max(0, any(i) * 0.5 - (1 - k) * 0.4) * w, till = from + long * (0.45 + any(i, 1) * 0.55);
    trace(p, () => { p.c.moveTo(tail - dir * till, y); p.c.lineTo(tail - dir * from, y); }, w * (0.04 + any(i, 2) * 0.05), stuff, 1 - between(p.t, 1, 1.25), [tail - dir * till, y, tail - dir * from, y, true]);
  }
};

/** A moon comes up behind the two, and its light falls on one. */
const moon = ([deep, fill, spots]: readonly [string, string, string], falls: string | null): Draw => (p) => {
  const { c, t, w } = p;
  const up = out(between(t, 0, 0.6));
  const fades = 1 - between(t, 1.3, 1.6);
  const r = w * (falls ? 0.5 : 0.42);
  const x = falls ? mix(p.a.x, p.b.x, 0.5) : p.a.x;
  const y = Math.max(r * 1.05, p.a.y - p.a.h * (falls ? 0.62 : 0.6)) + (1 - up) * w * 0.8;
  if (falls && t > 0.66) {
    const open = out(between(t, 0.66, 1)) * p.b.w * 0.62, down = p.b.y + p.b.h * 0.5, g = c.createLinearGradient(x, y, p.b.x, down);
    g.addColorStop(0, clear(falls, 0.13));
    g.addColorStop(1, clear(falls, 0.05));
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = fades;
    c.fillStyle = g;
    for (const wide of [0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3]) { // its edge is soft
      c.beginPath();
      c.moveTo(x - w * 0.12 * wide, y);
      c.lineTo(x + w * 0.12 * wide, y);
      c.lineTo(p.b.x + open * wide, down);
      c.lineTo(p.b.x - open * wide, down);
      c.fill();
    }
    c.restore();
  }
  c.save();
  const seen = Math.min(up * 1.5, fades, 1);
  c.globalCompositeOperation = 'lighter';
  spot(c, deep, x, y, r * 2.6, seen * 0.75);
  spot(c, fill, x, y, r * 1.6, seen * 0.6);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = seen;
  ball(p, x, y, r, fill, fill, spots);
  for (const [dx, dy, s] of [[-0.35, -0.2, 0.26], [0.3, 0.25, 0.34], [0.22, -0.42, 0.17], [-0.2, 0.5, 0.18]]) spot(c, deep, x + dx * r, y + dy * r, s * r, seen * 0.42);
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
    line(p, () => { c.moveTo(x, floor); c.quadraticCurveTo(x + bend, floor - high * 0.5, x - bend * 0.4, floor - high); }, w * 0.1 * k, ['#6b4320', '#7d5029', '#94642f', '#ad7a3f']);
    stamp(p, LEAFLET, x - bend * 0.4, floor - high, w * 0.24 * k, -1.4 + wide(i, 3), LEAF[1], LEAF[0]);
  }
};

/** A whirl of wind (or water) that walks across, or stands about the target. */
const whirl = (stuff: Stuff, walks: boolean, leaves = false): Draw => (p) => {
  const k = between(p.t, 0.18, 1);
  const fades = Math.min(between(p.t, 0.12, 0.35), 1 - between(p.t, 1.25, 1.6));
  if (fades <= 0) return;
  const x = walks ? mix(p.a.x + p.dir * p.a.w * 0.4, p.b.x, k) : p.b.x;
  const { c, w, b } = p;
  const floor = b.y + b.h * 0.5;
  puffs(p, Array.from({ length: 24 }, (_, i): Puff => {
    const high = ((i / 24) * 3 + p.t * 1.5) % 1, turn = p.t * 13 + i * 2.1;
    return [x + Math.cos(turn) * w * (0.1 + high * 0.42), floor - high * b.h * 0.95 + Math.sin(turn) * w * 0.08, w * (0.07 + high * 0.1), fades * 0.42];
  }), stuff);
  for (let i = 0; i < 13; i++) {
    const high = i / 12;
    const r = w * (0.16 + high * 0.46) * (walks ? 1 : 0.85 + 0.3 * Math.sin(high * 3));
    const sway = Math.sin(p.t * 9 + i * 0.7) * w * 0.07;
    const turn = p.t * 16 + i * 1.3;
    trace(p, () => c.ellipse(x + sway, floor - high * b.h * 0.95, r, r * 0.27, 0, turn, turn + 2.6), w * (0.022 + any(i, 6) * 0.03), stuff, fades * (0.45 + any(i, 7) * 0.4), [x + sway + Math.cos(turn) * r, 0, x + sway + Math.cos(turn + 2.6) * r, 0]);
    if (leaves && i % 2) stamp(p, LEAFLET, x + sway + Math.cos(turn) * r, floor - high * b.h * 0.95 + Math.sin(turn) * r * 0.27, w * 0.16, turn, LEAF[1], LEAF[0], fades);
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
  line(p, () => { c.moveTo(x, y + r); c.quadraticCurveTo(x + w * 0.08, y + r + w * 0.16, x - w * 0.03, y + r + w * 0.34); }, w * 0.03, ['#f2d34b']);
  ball(p, x, y, r, '#d9bdf6', '#9068c0', '#57388a');
  spot(c, '#ffffff', x - r * 0.36, y - r * 0.42, r * 0.34, 0.85);
  c.globalAlpha = 1;
  line(p, () => { c.moveTo(x - r * 0.24, y - r * 0.02); c.lineTo(x + r * 0.24, y + r * 0.42); c.moveTo(x + r * 0.24, y - r * 0.02); c.lineTo(x - r * 0.24, y + r * 0.42); }, r * 0.16, ['#f2d34b']);
};

/** Shadow runs along the ground and closes about it, with a cold light in it. */
const shade: Draw = (p) => {
  const { c, a, b, w } = p;
  const go = between(p.t, 0.1, 0.72);
  const fades = 1 - between(p.t, 1.3, 1.65);
  const floor = (s: Spot) => s.y + s.h * 0.46;
  puffs(p, Array.from({ length: 30 }, (_, i): Puff => {
    const q = (i / 29) * go;
    return [mix(a.x, b.x, q), mix(floor(a), floor(b), q) + wide(i) * w * 0.05, w * (0.1 + any(i, 1) * 0.1) * to01(go * 4), fades * 0.6];
  }), SHADE);
  for (let i = 0; i < 4; i++) {
    const k = out(between(p.t, 0.68 + i * 0.06, 0.98 + i * 0.04));
    if (k <= 0) continue;
    const side = i % 2 ? 1 : -1;
    const y = b.y + b.h * (0.36 - i * 0.22);
    trace(p, () => { c.moveTo(b.x + side * b.w * 0.62, floor(b)); c.quadraticCurveTo(b.x + side * b.w * 0.7, y, b.x + side * b.w * (0.6 - 1.2 * k), y - w * 0.08); }, w * 0.06, SHADE, fades, [b.x + side * b.w * 0.75, floor(b), b.x + side * b.w * (0.6 - 1.25 * k), y - w * 0.1]);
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
      puffs(p, Array.from({ length: 12 }, (_, q): Puff => { const was = at(Math.max(0, k - q * 0.025)); return [was.x, was.y, p.w * 0.1 * (1 - q / 12), 1 - q / 14]; }), SHADE);
      p.c.save();
      p.c.translate(here.x, here.y);
      p.c.rotate(angle);
      p.c.scale(1, flip ? -1 : 1);
      stamp(p, GHOST, 0, 0, p.w * 0.36, 0, '#9fe8c6', '#1f9c74');
      p.c.fillStyle = '#1b2b45';
      p.c.beginPath();
      p.c.arc(p.w * 0.11, -p.w * 0.043, p.w * 0.018, 0, TAU);
      p.c.fill();
      p.c.restore();
    }
  });
};

/** A wave of water or fire rolls over the ground and breaks: clear below, bright along its crest. */
const surge = (stuff: Light): Draw => (p) => {
  const { c, a, b, w, dir } = p, [far, mid, core] = stuff.light;
  const k = between(p.t, 0.3, 1.02);
  const fades = 1 - between(p.t, 1.12, 1.4);
  if (k <= 0 || fades <= 0) return;
  const floor = mix(a.y + a.h * 0.5, b.y + b.h * 0.5, k);
  const x = mix(a.x, b.x + dir * w * 0.12, k);
  const high = w * (0.35 + 0.75 * k) * fades;
  const back = (s: number) => { c.moveTo(x - dir * w * 1.05 * s, floor); c.bezierCurveTo(x - dir * w * 0.5 * s, floor - high * 0.35 * s, x - dir * w * 0.3 * s, floor - high * 1.1 * s, x + dir * w * 0.16 * s, floor - high * s); };
  c.save();
  for (const [s, solid, lit] of [[1.06, 0.4, 0], [0.98, 0.6, 1], [0.88, 0.5, 2]] as const) {
    const g = c.createLinearGradient(0, floor - high * s, 0, floor);
    g.addColorStop(0, clear([mid, core, core][lit], 0.95));
    g.addColorStop(0.4, clear([far, mid, mid][lit], 0.7));
    g.addColorStop(1, clear(far, 0));
    c.globalCompositeOperation = lit ? 'lighter' : 'source-over';
    c.globalAlpha = solid * Math.min(1, fades * 1.5);
    c.fillStyle = g;
    c.beginPath();
    back(s);
    c.bezierCurveTo(x + dir * w * 0.42 * s, floor - high * 0.9 * s, x + dir * w * 0.42 * s, floor - high * 0.55 * s, x + dir * w * 0.24 * s, floor - high * 0.56 * s);
    c.bezierCurveTo(x + dir * w * 0.02, floor - high * 0.5 * s, x + dir * w * 0.1, floor - high * 0.12, x + dir * w * 0.45 * s, floor);
    c.fill();
  }
  c.restore();
  trace(p, () => back(1), w * 0.035, stuff, fades * 0.8, [x - dir * w * 1.05, floor, x + dir * w * 0.16, floor - high, true]);
  puffs(p, Array.from({ length: 26 }, (_, i): Puff => {
    const q = (p.t * 3 + any(i)) % 1;
    return [x + dir * w * (0.1 + q * 0.5 + wide(i, 1) * 0.1), floor - high * (1 + wide(i, 2) * 0.12) + q * q * high * 1.05, w * 0.05 * (0.5 + any(i, 3)) * (1 - q * 0.6), (1.6 - q) * fades];
  }), stuff);
};

/** Drops that come down on it, one after another. */
const rain = (many = 16): Draw => (p) => {
  for (let i = 0; i < many; i++) {
    const goes = 0.4 + (i / many) * 0.55;
    const k = between(p.t, goes, goes + 0.24);
    if (k <= 0 || k >= 1) continue;
    const x = p.b.x + wide(i) * p.b.w * 0.45 - (1 - k) * p.w * 0.35 * p.dir;
    const y = p.b.y + wide(i, 1) * p.b.h * 0.35 - (1 - k) * p.w * 1.7, up = { x: x - p.w * 0.09 * p.dir, y: y - p.w * 0.45 };
    trace(p, () => { p.c.moveTo(up.x, up.y); p.c.lineTo(x, y); }, p.w * 0.05, WATER, 0.9, [up.x, up.y, x, y, true]);
    glow(p, WATER, x, y, p.w * 0.055);
  }
};

/** What comes up out of the ground round a Pokémon that uses its Ability. */
const rise = (d: string, fill: string, deep: string, { many = 12, size = 0.26, turns = 0 } = {}): Draw => (p) => {
  for (let i = 0; i < many; i++) {
    const k = between(p.t, any(i) * 0.7, any(i) * 0.7 + 0.8);
    if (k <= 0 || k >= 1) continue;
    const x = p.b.x + (((i + 0.5) / many) * 2 - 1 + wide(i, 1) * 0.12) * p.b.w * 0.62 + Math.sin(k * 7 + i) * p.w * 0.06;
    stamp(p, d, x, p.b.y + p.b.h * (0.55 - out(k) * (0.8 + any(i, 2) * 0.35)), p.w * size * (0.7 + any(i, 3) * 0.6), turns ? k * turns * TAU + i : -Math.PI / 2 + wide(i, 4) * 0.4, fill, deep, Math.min(1, (1 - k) * 3));
  }
};

/** Fire that comes up round it: tongues that run together at its foot and part above it. */
const burns = (stuff: Light, many = 110): Draw => (p) => {
  const list: Puff[] = [];
  for (let i = 0; i < many; i++) {
    const k = between(p.t, any(i) * 0.95, any(i) * 0.95 + 0.6);
    if (k <= 0 || k >= 1) continue;
    const small = i % 5 === 0, side = wide(i, 1);
    list.push([
      p.b.x + side * p.b.w * (0.62 - 0.2 * k) + Math.sin(k * 8 + i) * p.w * 0.05,
      p.b.y + p.b.h * (0.55 - out(k) * (small ? 1.35 : 0.85) * (0.6 + any(i, 2) * 0.5)),
      p.w * (small ? 0.035 : 0.2 * (1 - k * 0.75)) * (0.7 + any(i, 3) * 0.6), (small ? 2.4 : 1.25) * Math.min(1, (1 - k) * 2),
    ]);
  }
  puffs(p, list, stuff);
};

/** Two arms that close about it. */
const embrace = (stuff: Stuff): Draw => (p) => {
  const { b, w } = p;
  const k = out(between(p.t, 0.25, 0.95)) + 0.14 * Math.sin(between(p.t, 0.95, 1.35) * Math.PI) - 0.35 * between(p.t, 1.15, 1.5); // they close, press once, and let go
  const fades = 1 - between(p.t, 1.1, 1.45);
  if (p.t <= 0.25 || fades <= 0) return;
  for (const side of [-1, 1]) {
    const from = { x: b.x + side * b.w * 0.75, y: b.y - b.h * 0.62 * (1 - k * 0.4) }, by = { x: b.x + side * b.w * 0.95, y: b.y + b.h * 0.15 }, to = { x: b.x + side * b.w * (0.75 - 0.95 * k), y: b.y + b.h * (0.12 + side * 0.07) };
    const at = (q: number) => ({ x: (1 - q) ** 2 * from.x + 2 * q * (1 - q) * by.x + q * q * to.x, y: (1 - q) ** 2 * from.y + 2 * q * (1 - q) * by.y + q * q * to.y });
    puffs(p, Array.from({ length: 34 }, (_, i): Puff => { // thin at the shoulder, full at the hand
      const q = i / 33, { x, y } = at(q);
      return [x + wide(i) * w * 0.02, y + wide(i, 1) * w * 0.02, w * (0.03 + 0.085 * Math.sin(q * 2.3) ** 2) * (i === 33 ? 1.4 : 1), fades * (0.3 + 0.7 * q)];
    }), stuff);
    puffs(p, Array.from({ length: 9 }, (_, i): Puff => {
      const q = (p.t * 1.6 + i / 9) % 1, { x, y } = at(q);
      return [x + wide(i, 2) * w * 0.12, y + wide(i, 3) * w * 0.12, w * 0.022, fades * 2.4 * Math.sin(q * Math.PI)];
    }), stuff);
  }
};

/** A puff of smoke that swallows it for a moment. */
const smoke = (stuff: Mist): Draw => (p) => {
  const k = p.t / 1.4;
  if (k > 1) return;
  puffs(p, Array.from({ length: 24 }, (_, i): Puff => {
    const angle = (i / 24) * TAU;
    const go = (i % 3 ? 0.15 + out(k) * (0.35 + any(i) * 0.3) : out(k) * 0.25) * p.w;
    return [p.b.x + Math.cos(angle) * go * 1.1, p.b.y + Math.sin(angle) * go * 1.3 - k * p.w * 0.2, p.w * 0.27 * Math.sin(Math.min(1, k * 1.15) * Math.PI) * (0.6 + any(i, 1) * 0.6)];
  }), stuff);
};

/** A tree trunk swings over and comes down on it. */
const trunk: Draw = (p) => {
  const k = between(p.t, 0.42, 1) ** 2.2;
  const { c, dir, w } = p;
  const fades = Math.min(between(p.t, 0.3, 0.45), 1 - between(p.t, 1.22, 1.45));
  if (fades <= 0) return;
  c.save();
  c.translate(p.b.x - dir * w * 1.02, p.b.y + p.b.h * 0.12);
  c.scale(dir, 1);
  c.rotate(mix(-2.15, -0.12, k));
  c.translate(w * 0.78, 0);
  stamp(p, LOG, 0, 0, w * 1.05, 0, '#a2703c', '#56351a', fades);
  line(p, () => { c.moveTo(-w * 0.6, -w * 0.05); c.lineTo(w * 0.3, -w * 0.05); c.moveTo(-w * 0.35, w * 0.06); c.lineTo(w * 0.5, w * 0.06); }, w * 0.02, ['#6d4722'], fades * 0.7);
  c.globalAlpha = fades;
  ball(p, w * 0.72, 0, w * 0.15, '#f0d3a2', '#dcb279', '#a97c44');
  c.restore();
};

/** A ball of fire: it swells on its way and draws flames after it, and bursts on the target. */
const fireBall: Draw = (p) => {
  const from = mouth(p), k = between(p.t, 0.34, 1) ** 1.3, at = (q: number) => ({ x: mix(from.x, p.b.x, q), y: mix(from.y, p.b.y, q) - Math.sin(q * Math.PI) * p.w * 0.1 });
  if (p.t < 1.02) {
    if (p.t < 0.2) return;
    const { x, y } = at(k), r = p.w * mix(0.13, 0.36, k) * out(between(p.t, 0.2, 0.4));
    puffs(p, Array.from({ length: 34 }, (_, i): Puff => { // what trails after it
      const back = i / 33, q = at(Math.max(0, k - back * 0.4));
      return [q.x + wide(i) * r * 0.5 * back, q.y + wide(i, 1) * r * 0.5 * back - back * r * 0.5, r * 0.62 * (1 - back * 0.75), 0.8 * (1 - back)];
    }), FIRE);
    puffs(p, Array.from({ length: 30 }, (_, i): Puff => { // tongues round it
      const angle = (i / 30) * TAU + p.t * 3, far = r * (0.78 + 0.24 * Math.sin(i * 2.3 + p.t * 34));
      return [x + Math.cos(angle) * far, y + Math.sin(angle) * far - r * 0.08, r * 0.3, 0.55];
    }), FIRE);
    glow(p, FIRE, x, y, r * 0.9);
    return;
  }
  const g = (p.t - 1.02) / 0.46;
  if (g > 1) return;
  puffs(p, Array.from({ length: 44 }, (_, i): Puff => { // it bursts: a ring that opens, and its flames rise
    const angle = (i / 44) * TAU, far = out(g) * p.w * (0.62 + 0.22 * any(i));
    return [p.b.x + Math.cos(angle) * far, p.b.y + Math.sin(angle) * far * 0.9 - g * g * p.w * 0.3 * any(i, 1), p.w * 0.2 * (1 - g * 0.8) * (0.7 + any(i, 2) * 0.6), (1 - g) * 0.95];
  }), FIRE);
};

/** Turning round and round over its head. */
const spiral = (stuff: Stuff): Draw => (p) => {
  const k = between(p.t, 0.55, 1);
  const fades = 1 - between(p.t, 1.3, 1.6);
  if (k <= 0 || fades <= 0) return;
  puffs(p, Array.from({ length: 150 }, (_, i): Puff => {
    const far = i / 149, angle = far * 17 + p.t * 9, r = far * p.w * 0.52 * k;
    return [p.b.x + Math.cos(angle) * r, p.b.y - p.b.h * 0.1 + Math.sin(angle) * r * 0.8, p.w * (0.022 + far * 0.03), fades * (1.1 - far * 0.8)];
  }), stuff);
};

/** One dark ball with an eye that swells about the card and goes over to them. */
const curse: Draw = (p) => {
  const swell = out(between(p.t, 0, 0.5));
  const k = between(p.t, 0.52, 1) ** 1.6;
  if (p.t > 1.02) return;
  const x = mix(p.a.x, p.b.x, k);
  const y = mix(p.a.y, p.b.y, k);
  const r = p.w * 0.46 * swell * (1 + 0.05 * Math.sin(p.t * 50));
  puffs(p, Array.from({ length: 48 }, (_, i): Puff => { const far = r * (0.84 + 0.16 * Math.sin(i * 2.1 + p.t * 30)), at = (i / 48) * TAU + p.t * 5; return [x + Math.cos(at) * far, y + Math.sin(at) * far, r * (0.2 + 0.16 * any(i)), 0.5]; }), SHADE);
  spot(p.c, SHADE.ink!, x, y, r * 1.35, 1);
  spot(p.c, SHADE.ink!, x, y, r * 1.1, 1);
  p.c.globalAlpha = 1;
  glow(p, light('#ff1d12', '#ff5a3c', '#ffe3d2'), x + p.dir * r * 0.2, y - r * 0.05, r * 0.26);
};

/** It breaks on the target: spots of it go out from there. */
const flashes = (stuff: Stuff): Draw => (p) => {
  const k = (p.t - 1) / 0.5;
  if (k < 0 || k > 1) return;
  puffs(p, Array.from({ length: 30 }, (_, i): Puff => {
    const angle = (i / 30) * TAU, small = i % 2;
    const go = out(k) * p.w * (0.15 + any(i) * (small ? 1.05 : 0.7));
    return [p.b.x + Math.cos(angle) * go, p.b.y + Math.sin(angle) * go, p.w * (small ? 0.045 : 0.24 * (0.6 + any(i, 1) * 0.7)) * (1 - k * 0.8), (small ? 2.2 : 0.9) * (1 - k)];
  }), stuff);
};

/* ---------------------------------------------------------------- what the card does */
const RAM: Pose[] = [[0, 0], [0.38, -0.1, 0, -7, 0.98], [1, 1, 0, 8, 1.03], [1.14, 0.88, 0, 3], [1.6, 0]];
const JET: Pose[] = [[0, 0], [0.45, -0.18, 0.06, -11, 0.96], [1, 1.12, 0, 11, 1.06], [1.2, 0.98, 0, 4], [1.65, 0]];
const LEAP: Pose[] = [[0, 0], [0.24, -0.05, -0.05, -5, 0.94], [0.66, 0.5, 0.2, -13, 1.2], [1, 1.06, 0, 10, 1.08], [1.12, 1, -0.02, 7, 1.04], [1.3, 0.9, 0.03, 2, 1.02], [1.65, 0]];
const DIVE: Pose[] = [[0, 0], [0.25, 0, 0.2, 0, 1.03, 0.6], [0.55, 0.3, 2.4, 0, 0.9, 0.25], [0.6, 1.2, 2.6, 180, 0.9, 0.25], [1, 1.2, 0.34, 172, 1.1, 0.9], [1.16, 1.2, 0.3, 176, 1.05, 0.1], [1.21, 0, 0, 0, 1, 0.1], [1.65, 0]];
const ROLL: Pose[] = [[0, 0], [0.25, -0.08, 0, -20], [1, 1, 0, 360], [1.15, 0.8, 0.12, 330], [1.65, 0, 0, 0]];
const SPIN: Pose[] = [[0, 0], [0.35, 0.05, 0, -28], [0.6, 0.6, 0, 60], [1, 1, 0, 352], [1.15, 0.92, 0, 366], [1.6, 0, 0, 360]];
const JABS: Pose[] = [[0, 0], [0.24, -0.07], [0.46, 0.84, 0.1, 5], [0.58, 0.4, 0.05], [0.74, 0.9, -0.06, -4], [0.86, 0.42], [1, 1.04, 0.02, 6], [1.6, 0]];
const BRACE: Pose[] = [[0, 0], [0.3, -0.07, 0.02, -7, 1.03], [0.42, 0.11, 0, 5, 1.07], [1.1, 0.08, 0, 3, 1.05], [1.55, 0]];
const LOOSE: Pose[] = [[0, 0], [0.33, -0.08, 0, -9, 1.02], [0.42, 0.19, 0, 7, 1.05], [0.7, 0.04], [1.3, 0]];
const KICKED: Pose[] = [[0, 0], [0.15, -0.01, 0, -1], [0.25, 0.01, 0, 1], [0.35, -0.01, 0, -1, 1.03], [0.45, 0.01, 0, 1.5, 1.04], [0.55, -0.01, 0, -1.5, 1.05], [0.64, 0.01, 0, 1, 1.06], [0.72, -0.12, 0, -7, 1.05], [1.15, -0.1, 0, -5, 1.03], [1.6, 0]];
const FLOAT: Pose[] = [[0, 0], [0.4, 0, 0.15, -2, 1.05], [0.75, 0, 0.17, 2, 1.07], [1.05, 0.03, 0.14, 0, 1.05], [1.55, 0]];
const DRUM: Pose[] = [[0, 0], [0.16, 0, 0.13, -4], [0.28, 0, -0.03, 0, 1.03], [0.44, 0, 0.13, 4], [0.56, 0, -0.03, 0, 1.03], [0.74, 0, 0.18, 0], [0.86, 0, -0.04, 0, 1.06], [1.3, 0]];
const KICK: Pose[] = [[0, 0], [0.36, -0.13, 0, -18], [1, 1, 0.08, 26], [1.15, 0.86, 0.04, 14], [1.6, 0]];
const SWOOP: Pose[] = [[0, 0], [0.4, -0.2, 0.3, -14], [1, 1, 0.05, 14, 1.05], [1.2, 1.95, 0.6, 18, 1, 0], [1.22, -0.3, 0.3, 0, 1, 0], [1.68, 0]];
const HEAVE: Pose[] = [[0, 0], [0.42, -0.1, 0.04, -14, 1.04], [1, 0.3, -0.02, 12, 1.06], [1.2, 0.27, 0, 9], [1.6, 0]];

const RED_MOON = ['#c01a10', '#f0573c', '#b52a20'] as const;
const PALE_MOON = ['#8fb0ee', '#fdf6d3', '#ddd2a4'] as const;
const BLOOD = light('#e01222', '#ff5a4a', '#ffd9cc');

export const STRIKES: Record<string, Strike> = {
  // Charizard
  'Steady Firebreathing': { lasts: 1.6, body: BRACE, draws: [stream(FIRE, { many: 80, thick: 0.12, spread: 0.2, rises: 0.7 })] },
  'Blazing Destruction': { lasts: 1.6, body: BRACE, draws: [stream(FIRE, { many: 100, thick: 0.13, rises: 0.7 })] },
  'Scorching Earth': { lasts: 1.7, body: DRUM, draws: [surge(FIRE), flashes(FIRE)] },
  Combustion: { lasts: 1.3, body: LOOSE, draws: [thrown(DROP, '#ffc55a', '#ff5a10', { size: 0.24, many: 5, arc: 0.15, trail: FIRE }), flashes(FIRE)] },
  'Fire Blast': { lasts: 1.8, body: BRACE, draws: [fireBall, flashes(FIRE)] },
  'Combustion Blast': { lasts: 2.2, body: BRACE, draws: [stream(FIRE, { many: 150, thick: 0.2, spread: 0.5, rises: 0.7 }), fireBall, flashes(FIRE)], lit: FIRE.light[1] },
  'Burning Darkness': { lasts: 2.1, body: BRACE, draws: [stream(DARK_FIRE, { many: 170, thick: 0.17, spread: 0.46, rises: 0.9 }), flashes(DARK_FIRE)], lit: DARK_FIRE.light[1], of: 'Fire' },
  // the birds
  Gust: { lasts: 1.3, body: LOOSE, draws: [rings(WIND, 4)] },
  'Wing Attack': { lasts: 1.4, body: SWOOP, draws: [slash(WIND, [-0.08, 0.08])] },
  'Blustery Wind': { lasts: 1.9, body: FLOAT, draws: [whirl(WIND, true, true)] },
  Motivate: { lasts: 1.2, body: DRUM, draws: [thrown(FEATHER, '#7fc244', '#2f6b1f', { size: 0.3, many: 5, turns: 1.2 })] },
  // the ghosts of the Dusknoir line, and the poison one
  Mumble: { lasts: 1.3, body: FLOAT, draws: [rings(SHADE, 4)] },
  'Will-O-Wisp': { lasts: 1.6, body: FLOAT, draws: [thrown(DROP, '#b9e2ff', '#2f63ff', { size: 0.26, many: 5, arc: 0.4, trail: WISP })] },
  'Shadow Bind': { lasts: 2, body: FLOAT, draws: [shade] },
  'Cursed Blast': { lasts: 1.9, body: KICKED, draws: [curse, flashes(SHADE), flashes(BLOOD), quake(SHADE)] },
  'Cruel Arrow': { lasts: 1.6, body: LOOSE, draws: [thrown(ARROW, '#ff9fd0', '#e0338f', { size: 1, arc: 0.12, trail: light('#d01f86', '#ff74bd', '#ffe3f2', '#2a0c2c'), from: 0.42 })] },
  // Chien-Pao
  'Hail Blade': { lasts: 2.2, body: FLOAT, draws: [blades, bits(SHARD, '#c4eeff', '#2f9fe6', 12, 0.24)] },
  'Rain Splash': { lasts: 1.4, body: FLOAT, draws: [rain(), flashes(WATER)] },
  Tackle: { lasts: 1.1, body: RAM, draws: [quake(DUST, 0.7)] },
  'Sharp Fin': { lasts: 1.2, body: RAM, draws: [slash(ICE, [-0.12])] },
  'Frost Smash': { lasts: 1.4, body: LEAP, draws: [bits(SHARD, '#c4eeff', '#2f9fe6', 14, 0.3), quake(ICE, 0.9)] },
  'Buster Tail': { lasts: 1.5, body: SPIN, draws: [slash(ICE, [0.03], 1.5), quake(ICE)] },
  'Moonlight Shuriken': { lasts: 1.8, body: LOOSE, draws: [moon(PALE_MOON, null), thrown(SHURIKEN, '#9fdcff', '#1f7cf0', { size: 0.85, arc: 0.4, turns: 3.4, trail: WATER, from: 0.42 }), flashes(WATER)] },
  'Refrigerated Stream': { lasts: 1.8, body: BRACE, draws: [stream(ICE), bits(SHURIKEN, '#d5f3ff', '#39a7ea', 9, 0.2)] },
  // Miraidon
  'Photon Blaster': { lasts: 2.2, body: KICKED, draws: [sparks(0.6), beam(PHOTON, 0.3)], lit: PHOTON.light[1] },
  'Arm Press': { lasts: 1.6, body: LEAP, draws: [quake(DUST, 1.3), bits(DROP, '#fff27a', '#ff9d00', 9, 0.2)] },
  'Amp You Very Much': { lasts: 1.7, body: DRUM, draws: [sparks(), bolts(false, 5, 0.84)] },
  'Electro Fall': { lasts: 1.7, body: FLOAT, draws: [sparks(0.8), bolts(true, 4, 0.82), quake(DUST, 0.8)] },
  'Thunder Wave': { lasts: 1.5, body: KICKED, draws: [sparks(0.7), rings(BOLT, 5)] },
  Thunderbolt: { lasts: 2, body: KICKED, draws: [sparks(0.75), bolts(true, 6, 0.74), bolts(false, 5, 0.8), quake(DUST, 1.2)] },
  'Volt Cyclone': { lasts: 1.9, body: SPIN, draws: [whirl(BOLT, true), bolts(false, 2, 0.6)] },
  'Eon Blade': { lasts: 1.6, body: SWOOP, draws: [slash(MIND, [-0.1, 0.1], 1.45)] },
  // Gardevoir
  Psyshot: { lasts: 1.3, body: LOOSE, draws: [thrown(DROP, '#ffc1ec', '#d022c4', { size: 0.24, many: 3, trail: MIND })] },
  Slap: { lasts: 1.1, body: KICK, draws: [print('#ff6a55', '#f01f2a', 0.7)] },
  'Miracle Force': { lasts: 2, body: FLOAT, draws: [rings(LIFE, 4, 0.2), rings(MIND, 4, 0.28), flashes(MIND)] },
  'Balloon Blast': { lasts: 1.9, body: FLOAT, draws: [balloon, bits(LEAFLET, '#a07cd0', '#57388a', 13, 0.26)] },
  'Roaring Scream': { lasts: 1.7, body: KICKED, draws: [rings(light('#ee2f7e', '#ff8fbd', '#fff0f6'), 7)] },
  'Mind Bend': { lasts: 1.6, body: FLOAT, draws: [spiral(MIND)] },
  'Adrena-Brain': { lasts: 1.3, body: FLOAT, draws: [thrown(DROP, '#dca3f5', '#8d2fd0', { size: 0.24, many: 4, arc: 0.4, trail: SHADE })] },
  'Full Moon Rondo': { lasts: 2, body: FLOAT, draws: [moon(PALE_MOON, '#fdf6d3'), rings(MIND, 4, 0.35), flashes(MIND)], bench: true },
  'Ghost Eye': { lasts: 1.7, body: FLOAT, draws: [curse, flashes(SHADE)] },
  'Hex Hurl': { lasts: 1.7, body: LOOSE, draws: [thrown(SHURIKEN, '#ff9ad5', '#b0209c', { size: 0.32, many: 6, arc: 0.4, turns: 2, trail: light('#a01fb0', '#f06ad8', '#ffe6fa', '#2a0c3a') })] },
  // Dragapult
  'Petty Grudge': { lasts: 1.2, body: LOOSE, draws: [ghosts(1)] },
  Bite: { lasts: 1.3, body: RAM, draws: [jaws(SHADE)] },
  'Dragon Headbutt': { lasts: 1.2, body: RAM, draws: [wake(SHADE), quake(DUST, 0.8)] },
  'Jet Headbutt': { lasts: 1.4, body: JET, draws: [wake(LIFE, 9), quake(DUST)] },
  'Phantom Dive': { lasts: 2, body: DIVE, draws: [flashes(SHADE), quake(SHADE, 1.3)] },
  'Blood Moon': { lasts: 2.3, body: BRACE, draws: [moon(RED_MOON, '#ff3a2a'), flashes(BLOOD)] },
  // the Festival
  'Tumbling Attack': { lasts: 1.2, body: ROLL, draws: [quake(DUST, 0.6)] },
  'Do the Wave': { lasts: 1.6, body: DRUM, draws: [surge(light('#e8301c', '#ff8a5c', '#fff0de'))], bench: true },
  'Smash Kick': { lasts: 1.1, body: KICK, draws: [quake(DUST, 0.7)] },
  'Branch Poke': { lasts: 1.2, body: JABS, draws: [bits(LEAFLET, LEAF[1], LEAF[0], 8)] },
  Beat: { lasts: 1.3, body: DRUM, draws: [rings(light('#e08a1c', '#ffcf7a', '#fff6e2'), 3, 0.24)] },
  'Drum Beating': { lasts: 1.9, body: DRUM, draws: [rings(light('#e08a1c', '#ffcf7a', '#fff6e2'), 3, 0.24), roots] },
  'Wood Hammer': { lasts: 1.7, body: HEAVE, draws: [trunk, quake(DUST, 1.2), bits(LEAFLET, LEAF[1], LEAF[0], 9)] },
  Whirlpool: { lasts: 1.6, body: LOOSE, draws: [whirl(WATER, false)] },
  'Rapid Draw': { lasts: 1.4, body: JABS, draws: [wake(WATER, 6), bits(DROP, '#9fdcff', '#1f7cf0', 10)] },
  // Abilities: seen at the Pokémon that has them, and the match goes on meanwhile
  'Infernal Reign': { lasts: 0.8, runs: 1.7, body: FLOAT, draws: [burns(FIRE)] },
  'Quick Search': { lasts: 0.6, runs: 1.6, body: FLOAT, draws: [whirl(WIND, false), rise(FEATHER, '#f3e3bd', '#9a6b2f', { many: 9, size: 0.36, turns: 0.5 })] },
  'Flip the Script': { lasts: 0.6, runs: 1.5, body: DRUM, draws: [rise(FEATHER, '#d6569b', '#3c1140', { many: 12, size: 0.38, turns: 0.6 })] },
  'Squawk and Seize': { lasts: 0.6, runs: 1.5, body: DRUM, draws: [rise(FEATHER, '#7fc244', '#2f6b1f', { many: 14, size: 0.36, turns: 0.8 })] },
  'Shivery Chill': { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(SHURIKEN, '#d5f3ff', '#2f8fe0', { many: 14, turns: 0.6 })] },
  'Super Cold': { lasts: 0.4, runs: 1.1, body: DRUM, draws: [thrown(SHURIKEN, '#d5f3ff', '#2f9fe6', { size: 0.42, arc: 0.5, turns: 1.5, from: 0.1, trail: ICE })] },
  'Hyper Blower': { lasts: 1.2, runs: 1.6, body: BRACE, draws: [stream(mist('#a9d4e8', '#ffffff'), { many: 90, spread: 0.5 })], over: true },
  'Concealed Cards': { lasts: 0.6, runs: 1.4, body: FLOAT, draws: [smoke(mist('#5a6c98', '#9fb0d4', '#e6edf8'))] },
  Restart: { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(SHURIKEN, '#ffc1ec', '#d022c4', { many: 12, size: 0.24, turns: 0.5 })] },
  'Tandem Unit': { lasts: 0.8, runs: 1.6, body: KICKED, draws: [sparks(1.3), bolts(true, 3, 0.5)] },
  Refinement: { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(SHURIKEN, '#a5f5c6', '#0fa862', { many: 12, size: 0.24, turns: 0.5 })] },
  'Psychic Embrace': { lasts: 0.7, runs: 1.5, body: FLOAT, draws: [embrace(MIND)] },
  'Recon Directive': { lasts: 0.6, runs: 1.5, body: FLOAT, draws: [rise(GHOST, '#9fe8c6', '#1f9c74', { many: 6, size: 0.4 })] },
  Evolution: { lasts: 0.8, runs: 1.6, body: FLOAT, draws: [rise(LEAFLET, '#fff6c9', '#ffcb1f', { many: 14, size: 0.3, turns: 0.6 })], bench: true },
  'Come and Get You': { lasts: 0.8, runs: 1.6, body: FLOAT, draws: [rise(GHOST, '#b9a4ec', '#4a2f86', { many: 6, size: 0.4 })] },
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
/** From the middle of a card to its edge, the way (x, y) points. */
const toEdge = (s: Spot, x: number, y: number) => Math.min(Math.abs(x) > 1e-3 ? s.w / 2 / Math.abs(x) : Infinity, Math.abs(y) > 1e-3 ? s.h / 2 / Math.abs(y) : Infinity);
/** The card's poses as the browser plays them. */
export function acted(body: Pose[], a: Spot, b: Spot): Keyframe[] {
  const dir = b.x >= a.x ? 1 : -1, far = Math.hypot(b.x - a.x, b.y - a.y), [x, y] = far ? [(b.x - a.x) / far, (b.y - a.y) / far] : [0, 0];
  const reach = far && Math.max(far * 0.2, far - toEdge(a, x, y) - toEdge(b, x, y) * 0.32);
  const goes = (along: number) => (along < 0 ? along * far : Math.min(1, along) * reach + Math.max(0, along - 1) * far);
  const frames = body.map(([t, along, up = 0, turn = 0, size = 1, solid = 1]) => ({
    offset: Math.min(1, t / END),
    transform: `translate(${(x * goes(along)).toFixed(1)}px, ${(y * goes(along) - up * a.w).toFixed(1)}px) rotate(${turn * dir}deg) scale(${size})`,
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

/** The light that falls on whom it strikes: a glow over the card, there at the contact and gone slowly. */
function strikes(p: Pen, colour: string) {
  const { c, w } = p, k = p.t < 1 ? between(p.t, 0.92, 1) ** 2 : (1 - between(p.t, 1.02, 1.5)) ** 1.5, hard = 0.55 + 0.45 * Math.min(1, p.n / 180);
  if (k <= 0) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const at of p.all) {
    const big = at.w / w;
    spot(c, colour, at.x, at.y, w * big * 1.15, k * 0.8 * hard);
    spot(c, '#ffffff', at.x, at.y, w * big * 0.7, k * 0.5 * hard);
  }
  c.restore();
}

export function draw(strike: Strike, c: CanvasRenderingContext2D, a: Spot, all: Spot[], n: number, t: number, colour?: string) {
  const b = all[0];
  const pen: Pen = { c, a, b, all, n, t, w: Math.max(b.w, a.w * 0.6), dir: b.x >= a.x ? 1 : -1 };
  for (const one of strike.draws) one(pen);
  if (colour) strikes(pen, colour);
}
