/**
 * The scene at work: it is told how things stand (`show`) and what happens (`play`), and moves everything from the one to
 * the other. It draws only while something moves; in between it breathes slowly, and on a machine without a graphics card
 * it rests.
 */
import type { Fig } from './folk.js';
import { lightsOf, poseOf } from './folk.js';
import { OPENS, STANDS, comes, groundOf, rubble } from './giants';
import type { Who } from '../../../types';
import { BED_MS, COMING_MS, LAST_MS, TOSS_MS, WAKE_MS } from '../board';
import { makePainter, type Blob, type Glow, type Item, type Mark, type Mesh, type P3, type Painter } from './gl.js';
import type { Kind } from './land.js';
import { around, extentOf, type Box, type Places } from './places';
import { SKY, paintSky, type Sky } from './sky.js';
import { still, thing } from './things.js';
import { cubeOf, type Actor, type Blow, type View } from './view';
import { FIRE, GLOW, METAL, U, Vox, hash, lin, mat } from './vox.js';

const SLIDE = 300; // ms
/** Who dies falls over, lies there from so much of it on, and is gone at the end of it: only then do the others close up. */
const FALLS = 400;
/** A wall or a workshop comes apart at once. */
export const BREAKS = 120;
const LIES = 0.58;
/** Killed by a blow it is down in so long, ms: before it begins to fade. A player goes over slowly. */
const TOPPLES = 260, SINKS = 520;
/** At a fast pace all this takes less, down to so much of it: the gap has closed before the next blow lands. */
const tempoOf = (pace: number) => Math.max(0.6, Math.min(1, pace / 1300));
/** How long somebody falls until it is gone, ms, at the pace of the match. */
export const fallsFor = (pace: number) => FALLS * tempoOf(pace);
type Curve = readonly [number, number, number, number];
const GOES: Curve = [0.2, 0.8, 0.25, 1];
const CLOSES: Curve = [0.4, 0, 0.2, 1];
/** How a figure gets to where it stands now, for the number over it to go with it: `after` ms, for `ms`, along the browser's own curve; or it comes there new. */
export interface Goes { after: number; ms: number; by: Curve | null }
/** The browser's `cubic-bezier`. */
function along([x1, y1, x2, y2]: Curve, x: number): number {
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 18; i++) {
    const u = (lo + hi) / 2;
    if (at(x1, x2, u) < x) lo = u; else hi = u;
  }
  return at(y1, y2, lo);
}

interface Live {
  a: Actor;
  from: P3;
  /** Since when it goes from there, and how. */
  moved: number;
  takes: number;
  by: Curve;
  born: number;
  /** It comes over from the door as it is, and this hears that it can be seen here (`leaves`), once what is painted of it lies there. */
  seen?: () => void;
  lies?: () => boolean;
  /** Going: since when. */
  gone?: number;
  /** So long after the board has it gone it still stands, ms. */
  lingers?: number;
  /** It goes into the ground, or up and back to a hand, and not over. */
  leaves?: 'down' | 'up';
  act?: Act;
  hurt: number;
  /** How hard it was hit, 0 to 1, and from where: it gives way along that. */
  force: number;
  dir: [number, number];
  /** Let go by the pointer here: from there it comes down to its place, or goes into its blow. */
  let?: { at: P3; size: number; t: number; ms: number; /** Thrown: so high over the straight way, turning over as it flies, and what it looks like until it is there. */ thrown?: { high: number; fig: Fig }; /** Carried away: over the head of whoever takes it first, and from there. */ over?: P3 };
  /** A blow has been shown to land on it that the board has not told yet: when it does, however late, it is not shown again. */
  foretold?: boolean;
  /** The last of its lives is gone, or its player's is: it falls and lies there. */
  down?: number;
  /** It fell of a blow (`topples`), and the board has not taken it away yet. */
  killed?: boolean;
  /** The colour of its wound is seen in the picture of the contact and no longer. */
  brief?: boolean;
  /** Its player has won: since when it jumps for joy. */
  cheers?: number;
  /** The match is over and it is who won it: since when it goes to the front of the land, and how it stands there. */
  front?: { at: P3; size: number; yaw: number; t: number };
  /** Something is over there: since when it turns to look, from which way it stood, for how long. */
  looks?: { at: P3; t: number; from: number; for: { turns: number; looks: number; back: number }; /** So long after it turns it nods. */ nods?: number };
  /** Which way it has just been drawn. */
  yaw?: number;
  /** Where it has just been drawn on its way to somebody it strikes. */
  goes?: P3;
  /** It is drawn elsewhere than where it stands (`onAway`). */
  away?: boolean;
  /** One of the largest, on its way: for so long, ms, and in which lane. */
  comes?: { ms: number; lane: number; col: number[] };
}
interface Act { how: 'strike' | 'work'; at: number; lasts: number; to?: P3; from?: { at: P3; size: number }; blow?: Blow | 'answer'; hits: number; /** So long the two stay as they met, if not `HOLD`. */ stands?: number; /** Where it goes up when the board has it gone. */ boom?: P3 }

/** A blow draws back, goes, and meets the other just as the board says what it did: the beat it has decides when. */
const WIND = 0.42; // so much of the way there is drawing back, and no more than:
const WIND_MS = 170;
const ANSWERS = 110; // who strikes back goes at the other so long before the two meet
const HOLD = 65; // the picture of the contact stands still
const BACK = 270;
const FUSE = 1500; // who blows itself up waits swollen for the board to say so, at most
const LAST_HOLD = 170; // the last blow of all stands longer
const MEETS = [170, 460] as const; // ms from the start, whatever the beat
const BRIGHT = (much: number) => [1.6, 1.6, 1.6, much]; // what is made shines when it is hit
const SORE = (much: number) => [1.5, 0.1, 0.08, much]; // and who lives goes red
const GIVES = 320; // who is hit gives way and comes back
const LIFTS = 120; // taken up, until it is at the pointer
const DROPS = 210; // let go by the pointer, until it stands
const STEPS_OUT = 300; // out of its card, until it stands
const LANDS = 0.5; // so much of its coming is the fall; the rest is what the ground does to it
const COMES = 420;
const FROM = (weight: number) => 0.7 + weight * 0.7; // so high over the land it begins
/** Who has won goes to the front of the land in so long, ms, and so many leaps, once so much of the last page has come. */
export const FRONT = { after: 180, ms: 900, leaps: 4 };
/** While the world stands still it goes on by so much of itself: what hangs in the air is seen to hang. */
const CREEPS = 0.05;
/** From the open base a blow has struck to its player, who stands elsewhere, ms. */
const CROSSES = 170;
/** All look to where a Bed has broken: they turn, look, and turn back, ms. */
const LOOKS_AT = { turns: 190, looks: 850, back: 300 };
/** A match begins: the two come down so long after each other, look at each other, the other nods and you nod back, ms. And so long it is until the first card comes (`opening` in index.tsx). */
const MEETS_THEM = { turns: 140, looks: 620, back: 280 }, NODS = [380, 190] as const, NOD = 280;
export const DROPS_IN = [40, 230] as const;
/** When the two touch the ground, ms, and when they turn to each other. */
export const LAND_MS = DROPS_IN.map((at) => at + 420 * 0.5);
const MEET_AT = LAND_MS[1] + 80;
export const MEET_MS = MEET_AT + NODS[0] + NOD;
/** What is dug comes out of the ground so long after the pick is swung, one after another, is up, and is in the purse. */
/** Whoever throws a torch turns to where it is to burn, and back. */
/** Of the way of a block that is carried off: until it is over the head of whoever takes it, and until it goes on from there. */
const HAS = 0.42, SETS = 0.56;
const THROWS = { turns: 90, looks: 190, back: 220 };
const LIGHTS = 130; // so long before it is there its light is asked for, which takes a moment to work out and comes slowly
/** Stolen things go one after the other, ms; and at the page, near the eye, they are drawn so large. */
const STOLEN = 60, PURSE = 0.45;
const DUG = { out: 130, apart: 45, up: 230, home: 270 };
export const inPurse = (nth: number) => DUG.out + nth * DUG.apart + DUG.up + DUG.home;
/** Damage as a force from 0 to 1. */
const forceOf = (n: number) => Math.min(1, 0.16 + Math.max(0, n - 1) * 0.13);
/** Something on its way from one to the other. */
interface Shot { fig: Fig; from: P3; to: P3; born: number; lasts: number; arc: number; size: number; spin: number; glow?: number[]; /** It goes over the page: before all that stands in the land, and so large at its end. */ page?: number }
/** What passes from one to another: its colours, how high it goes over the straight way, and what it looks like if it is one thing. */
export interface Sent { colours: number[]; arc: number; fig?: Fig }
interface Flash { at: P3; born: number; lasts: number; r: number; col: number[]; a: number }
interface Bit { at: P3; v: P3; born: number; lasts: number; size: number; fig: Fig; spin: number; falls: number; /** Once it is up it goes there, and in. */ to?: P3 }

const RIM = 1.7; // so many pixels of a figure's edge the moon lights, on the side it comes from
const POINTED = { col: [1, 0.96, 0.8], px: 2.4 }; // the line round whoever is pointed at: its own colours stay as they are
const ease = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const near = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.01;
/** Pressed flat by a part of its height, and wider for it. */
const press = (squash: number[], by: number) => { squash[1] *= 1 - by; squash[0] *= 1 + by * 0.8; squash[2] *= 1 + by * 0.8; };
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const chips = new Map<number, Fig>();
const chip = (hex: number, glow = false): Fig => {
  const key = hex + (glow ? 0x1000000 : 0);
  let f = chips.get(key);
  if (!f) chips.set(key, f = still('chip', new Vox(2, 2, 2).box(0, 0, 0, 2, 2, 2, hex, glow ? GLOW : 1)));
  return f;
};
/** Some of the colours a model is made of. */
function coloursOf(f: Fig, n: number): number[] {
  const out: number[] = [];
  const all = f.parts.filter((p) => p.vox).map((p) => p.vox!.c);
  for (let k = 0; k < n * 12 && out.length < n; k++) {
    const c = all[k % all.length];
    const hex = c[Math.floor(hash(k, 3, n) * c.length)] & 0xffffff;
    if (hex) out.push(hex);
  }
  return out.length ? out : [0x8d8aa0];
}

/** Where whoever strikes stands as the two meet: before whom it strikes, on its own side of them; who shoots stays where it is, and who is there from one moment to the
 * next comes out beside them, not behind, where nobody saw it (29 December 2026). */
export function stopsAt(from: P3, to: P3, blow?: Blow | 'answer'): P3 {
  if (blow && /^(arrow|fire|snow|beam)$/.test(blow)) return from;
  if (blow === 'blink') return [to[0] + (from[0] < to[0] ? -0.8 : 0.8), to[1], to[2] + 0.12];
  const away = Math.hypot(to[0] - from[0], to[2] - from[2]) || 1, near = away < 0.76 ? 0.4 : 0.75;
  return [to[0] - ((to[0] - from[0]) / away) * near, to[1], to[2] - ((to[2] - from[2]) / away) * near];
}

/** What a Bed of this side flies into: its own cloth and wood, the other's never. */
const bedPieces = (who: Who, n: number) => coloursOf(thing('Bed', who === 'foe' ? 1 : 0), n);

export const shot = (() => {
  const made = new Map<string, Fig>();
  const make: Record<string, () => Vox> = {
    arrow: () => new Vox(3, 3, 12).box(1, 1, 0, 1, 1, 11, 0x8b5a3a).box(1, 1, 10, 1, 1, 2, 0xe8edf4, METAL).box(0, 1, 0, 3, 1, 2, 0xf2ecdf).box(1, 0, 0, 1, 3, 2, 0xf2ecdf),
    fire: () => new Vox(6, 6, 6).ball(3, 3, 3, 3, 3, 3, (x, y, z) => (hash(x, y, z, 2) > 0.5 ? 0xffb63a : 0xff7a2a), FIRE),
    snow: () => new Vox(6, 6, 6).ball(3, 3, 3, 3, 3, 3, 0xf4fbff),
    tnt: () => new Vox(7, 7, 7).box(0, 0, 0, 7, 7, 7, 0xd8402c).box(0, 2, 0, 7, 3, 7, 0xf2ecdf).box(3, 7, 3, 1, 1, 1, 0xffe06a, GLOW),
  };
  return (what: string) => { let f = made.get(what); if (!f) made.set(what, f = still(what, make[what]())); return f; };
})();

const LOOKS: [number, number][] = [[0xffe06a, 2], [0xff5a4a, 4], [0xf08cff, 2], [0x9dff7a, 2]];
const eyeFigs = LOOKS.map(([c, n], k) => () => {
  const v = new Vox(9, 5, 1);
  if (n === 2) { v.box(0, 1, 0, 3, 2, 1, c, GLOW, 0).box(6, 1, 0, 3, 2, 1, c, GLOW, 0); if (k === 3) v.cut(0, 2, 0, 1, 1, 1).cut(8, 2, 0, 1, 1, 1); } else for (const [x, y, s] of [[1, 0, 2], [6, 0, 2], [0, 3, 1], [8, 3, 1]]) v.box(x, y, 0, s, s, 1, c, GLOW, 0);
  return still('eyes', v);
});
const eyeCache: Fig[] = [];
const eyeFig = (k: number) => (eyeCache[k] ??= eyeFigs[k]());

/** One sky on its way to another. */
function between(a: Sky, b: Sky, t: number): Sky {
  if (t >= 1 || a === b) return b;
  const m = (x: number, y: number) => x + (y - x) * t;
  const l = (x: number[], y: number[]) => x.map((v, i) => m(v, y[i]));
  return { ...b, sunDir: l(a.sunDir, b.sunDir), sunCol: l(a.sunCol, b.sunCol), skyUp: l(a.skyUp, b.skyUp), skySide: l(a.skySide, b.skySide), ground: l(a.ground, b.ground), haze: l(a.haze, b.haze), hazeAmt: m(a.hazeAmt, b.hazeAmt), dark: m(a.dark, b.dark), gain: m(a.gain, b.gain), rim: l(a.rim, b.rim), rimAmt: m(a.rimAmt, b.rimAmt) };
}


type Told = { is: string; mesh?: { data: Uint8Array; quads: number }; min?: P3; size?: P3; light?: { w: number; h: number; d: number; out: Float32Array } };
let ahead: { kind: Kind; worker: Worker; told: Told[] } | null = null;
/** Builds the land for the next match, beside the page, while a deck is still being chosen. */
export function prepare(kind: Kind) {
  if (ahead?.kind === kind || typeof Worker === 'undefined') return;
  ahead?.worker.terminate();
  const worker = new Worker(new URL('./light.worker.js', import.meta.url), { type: 'module' });
  const told: Told[] = [];
  worker.onmessage = ({ data }) => told.push(data);
  worker.postMessage({ is: 'land', kind });
  ahead = { kind, worker, told };
}

const numbers = new WeakMap<Fig, number>();
let figures = 0;
const numberOf = (fig: Fig) => numbers.get(fig) ?? (numbers.set(fig, ++figures), figures);

/** The sky behind the land at such an hour, its sun or moon so far on its way. */
export function paintBackdrop(canvas: HTMLCanvasElement, { hour, station }: Pick<View, 'hour' | 'station'>, places: Places): void {
  const { w, h, phone } = places, { x, y, r } = places.sun(station);
  const cloud = (list: number[][]) => list.map(([x, y, wide, seed]) => [x * w, y, wide, seed]);
  paintSky(canvas, w, h, SKY[hour], {
    px: phone ? 3 : 4, horizon: phone ? h * 0.18 : h * 0.3, at: [x, y], r, far: phone ? 0.6 : 1,
    clouds: phone ? cloud([[0.05, 34, 110, 1], [0.64, 60, 130, 2]]) : cloud([[0.19, 38, 210, 1], [0.58, 20, 260, 2], [0.75, 86, 170, 3], [0.37, 96, 190, 4], [0.02, 24, 170, 5], [0.87, 28, 200, 7]]),
  });
}

/** Where on the page whoever is held hangs: so far from the pointer; `beside` whom it will strike, wherever the pointer is on them; and right of `far.from` so far to the left of the
 * pointer, so that one sees at whom of theirs one points. It hung over them and hid them, with its numbers on theirs (29 December 2026). */
export interface Wish { dx?: number; dy?: number; beside?: { x: number; y: number } | null; far?: { from: number; by: number } }

export class Stage {
  private painter: Painter | null;
  private worker: Worker | null = null;
  private land: { mesh: Mesh; min: P3; size: P3 } | null = null;
  private places: Places | null = null;
  private view: View | null = null;
  private live = new Map<string, Live>();
  private bits: Bit[] = [];
  private shots: Shot[] = [];
  private flashes: Flash[] = [];
  private marks: Mark[] = [];
  private skies: [Sky, Sky, number] = [SKY.day, SKY.day, 0];
  private litAt = 0;
  private lightKey = '';
  private lightsAt: number | null = null; // a torch is in the air: until then the land is as dark as it was
  private asked: View[] = []; // whose light the worker still has to tell
  private lit: View | null = null; // whose light there is
  /** For so long, ms, sky and figures wait for the land at most: what is lit decides what may come, and a picture must not tell the wrong hour for longer. */
  private static readonly WAITS = 2000;
  private shown: View | null = null; // and in whose the land stands there, painted to the end: without a graphics card that takes seconds more
  private next: { light: NonNullable<Told['light']>; view: View } | null = null; // and what comes after the land that is being painted
  private skyKey = '';
  private sheet = 0; // which of the two skies is seen
  private jolts: { t: number; by: number }[] = [];
  private wayOf: [number, number] = [1, 0]; // of the last blow: what it goes on to gives way the same way
  /** The pace of the match, ms. */
  pace = 1300;
  /** The world stands still from then on, for so long, by the page's clock; and so long it has stood still before. */
  private hush: { from: number; ms: number } | null = null;
  private stood = 0;
  private busy = 0; // draw every frame until then
  private frame = 0;
  private last = 0;
  private slow = 0;
  private dpr = 1;
  private pointer: { x: number; y: number } | null = null;
  private held: { id: string; dx: number; dy: number; x: number; y: number; px: number; py: number; lean: number; since: number; at?: P3; size?: number; stays?: boolean } | null = null;
  private wish: Wish = {};
  private rock: HTMLCanvasElement | null = null;
  private pointed: string | null = null;
  private whole = false; // the land lies there in its present light
  /** Who stands on the land can be seen; the land itself is the painting of it until `onReady`. */
  onStanding: (() => void) | null = null;
  /** The world is there and lit. */
  onReady: (() => void) | null = null;
  /** One of the largest comes and is seen close, here on the page, for so long, ms. */
  onClose: ((x: number, y: number, ms: number, yours: boolean) => void) | null = null;
  /** The world goes up close to a part of the page within so many ms, by so much of the closest there is and only as far as all of that part is seen, and stays there. */
  onNear: ((what: Box, ms: number, much?: number) => void) | null = null;
  /** And goes back. */
  onFar: (() => void) | null = null;
  /** A figure is not where it stands but so many pixels off it: carried, or gone out to strike. What hangs over it goes with it. */
  onAway: ((id: string, dx: number, dy: number, x: number) => void) | null = null;

  constructor(private skyCanvas: [HTMLCanvasElement, HTMLCanvasElement], private canvas: HTMLCanvasElement) {
    this.painter = typeof WebGL2RenderingContext === 'undefined' ? null : makePainter(canvas);
    if (this.painter) this.dpr = this.painter.soft ? 1 : Math.min(1.75, window.devicePixelRatio || 1);
  }

  get works() { return !!this.painter; }

  /** The world's own clock: it all but stands still while a Bed breaks. */
  private now(): number {
    const real = performance.now(), { hush } = this;
    if (!hush) return real - this.stood;
    const lost = Math.max(0, Math.min(hush.ms, real - hush.from)) * (1 - CREEPS);
    if (real >= hush.from + hush.ms) { this.stood += lost; this.hush = null; return real - this.stood; }
    return real - this.stood - lost;
  }

  /** Time goes on, whatever stood still. */
  goesOn() {
    const { hush } = this;
    if (hush) this.hush = { ...hush, ms: Math.max(0, Math.min(hush.ms, performance.now() - hush.from)) };
  }

  size(places: Places) {
    const turned = this.places?.kind !== places.kind;
    this.places = places;
    this.skyKey = '';
    if (turned && this.painter) {
      this.worker?.terminate();
      this.land = null;
      this.lightKey = '';
      this.asked = [];
      this.next = null;
      this.live.clear();
      prepare(places.kind);
      const { worker, told } = ahead!;
      ahead = null;
      this.worker = worker;
      worker.onmessage = ({ data }) => this.told(data);
      told.forEach((data) => this.told(data));
    }
    this.wake();
  }

  private told(data: Told) {
    const { painter } = this;
    if (!painter) return;
    if (data.is === 'land') {
      this.land = { mesh: painter.upload(data.mesh!), min: data.min!, size: data.size! };
      this.lightUp();
    } else if (data.light) {
      const next = { light: data.light, view: this.asked.shift()! };
      // Without a graphics card the land takes many pictures: what was begun is shown before the next light, or it never would be.
      if (painter.soft && this.litAt && !this.whole) this.next = next;
      else this.light(next);
    }
  }

  private light({ light, view }: NonNullable<Stage['next']>) {
    this.painter!.setLight(light);
    this.litAt = this.litAt ? this.now() : 1;
    this.lit = view;
    this.whole = false;
    this.next = null;
    this.wake(700);
  }

  private lightUp() {
    const { view, places } = this;
    if (!view || !places || !this.land || !this.worker) return;
    const sky = SKY[view.hour];
    const key = JSON.stringify([view.hour, view.lamps, view.solid]);
    if (key === this.lightKey) return;
    this.lightKey = key;
    this.asked.push(view);
    this.worker.postMessage({ is: 'light', sky: { sunDir: sky.sunDir, sunCol: sky.sunCol, skyUp: sky.skyUp, skySide: sky.skySide, ground: sky.ground }, torches: view.lamps, solid: view.solid });
  }

  /** How things stand now. What was there before goes where it stands now, comes or leaves. Told is who goes how. `out`: who has
   * been held up as a card, over which point: it comes down out of that. `ms`: how long the board waits for who comes now. `throws`:
   * who throws the torch there that comes now. `carries`: what comes now is what stood there as `was`, and `by` brings it over. */
  show(view: View, out: { id: string; x: number; y: number } | null = null, ms?: number, throws?: string, carries?: { was: string; now: string; by: string }): Map<string, Goes> {
    const goes = new Map<string, Goes>();
    const before = this.view;
    const t = this.now();
    this.view = view;
    const want = SKY[view.hour];
    if (!before) this.skies = [want, want, 0];
    else if (before.hour !== view.hour) this.skies = [this.sky(t), want, t];
    const ids = new Set(view.actors.map((a) => a.id));
    const taken = carries && !calm() ? this.live.get(carries.was) : undefined, brings = carries && this.live.get(carries.by);
    if (taken) this.live.delete(carries!.was);
    const falls = !calm() && [...this.live].some(([id, l]) => !ids.has(id) && !l.gone && l.leaves !== 'up' && l.a.fade !== 0.55 && l.a.as !== 'thing');
    for (const a of view.actors) {
      const was = this.live.get(a.id);
      if (a.comes && before && !a.fade && !calm() && this.places && (!was || was.gone)) {
        const takes = ms ? Math.max(500, Math.min(COMING_MS[a.comes], ms)) : COMING_MS[a.comes] * 0.8 * tempoOf(this.pace);
        this.live.set(a.id, { a, from: a.at, moved: 0, takes: SLIDE, by: GOES, born: t, hurt: 0, force: 0, dir: [0, 0] });
        goes.set(a.id, { after: takes * STANDS[a.comes], ms: 140, by: null });
        this.giant(this.live.get(a.id)!, t, takes);
      } else if (taken && brings && a.id === carries!.now) {
        goes.set(a.id, { after: this.brings(taken.a, brings, a, t, ms), ms: 140, by: null });
      } else if (throws && before && a.as === 'thing' && !a.fade && !calm() && (!was || was.gone) && this.live.has(throws)) {
        goes.set(a.id, { after: this.toss(this.live.get(throws)!, a, t), ms: 140, by: null });
      } else if (!was || was.gone) {
        const card = out?.id === a.id && before && this.places && !calm() ? this.overPage(a, out.x, out.y) : null; // a monster too: it rose from the ground far from the card one was looking at (29 December 2026)
        const after = card ? STEPS_OUT : COMES * LANDS;
        this.live.set(a.id, { a, from: a.at, moved: 0, takes: SLIDE, by: GOES, born: before && !a.fade && !card && !calm() ? t : -1e6, hurt: 0, force: 0, dir: [0, 0], let: card ? { ...card, t, ms: STEPS_OUT } : undefined });
        if (before && !a.fade) {
          if (a.as !== 'monster' || card) this.lands(a, t + after);
          goes.set(a.id, { after, ms: 140, by: null });
        }
      } else {
        if (!near(was.a.at, a.at)) {
          const after = falls ? fallsFor(this.pace) : 0;
          was.from = this.where(was, t);
          was.moved = t + after;
          was.by = falls ? CLOSES : GOES;
          was.takes = calm() ? 1 : falls ? SLIDE * tempoOf(this.pace) : SLIDE;
          goes.set(a.id, was.let ? { after: DROPS, ms: 140, by: null } : { after, ms: was.takes, by: was.by });
        }
        if (a.as === 'thing' && a.fig !== was.a.fig && !a.fade && t - was.hurt > GIVES) was.hurt = t;
        was.a = a;
      }
    }
    for (const [id, l] of this.live) {
      if (ids.has(id) || l.gone) continue;
      if (l.act?.boom) { this.boom(l.act.boom, t); this.wake(1300); }
      if (l.a.fade === 0.55 || calm() || l.act?.boom) this.live.delete(id); // it goes up in its own blast, however late the board says so
      else {
        l.gone = t + (l.lingers ?? 0);
        if (l.a.as === 'thing') this.burst(l.a.at, coloursOf(l.a.fig, 26), 1, l.lingers);
        else if (l.a.as === 'monster' && l.leaves !== 'up') this.burst(l.a.at, [...coloursOf(l.a.fig, 8), 0xe8e4f2, 0xcfc8e0, 0xb7aecb], 0.7);
      }
    }
    if (this.lightsAt === null) this.lightUp();
    this.wake(1000);
    return goes;
  }

  /** Somebody throws a torch to where it is to burn, and turns to it; the next one straight from there. Told is how long it flies. */
  private toss(by: Live, a: Actor, t: number): number {
    const ms = TOSS_MS * tempoOf(this.pace), from = by.a.at, { size } = by.a;
    const far = Math.hypot(a.at[0] - from[0], a.at[2] - from[2]);
    by.act = { how: 'work', at: t, lasts: 210, hits: 110 };
    by.looks = { at: a.at, t, from: by.yaw ?? by.a.yaw, for: THROWS };
    this.live.set(a.id, { a, from: a.at, moved: 0, takes: SLIDE, by: GOES, born: -1e6, hurt: 0, force: 0, dir: [0, 0], let: { at: [from[0], from[1] + by.a.up + 0.75 * size, from[2] + 0.1], size: a.size * 0.75, t, ms, thrown: { high: 0.4 + far * 0.14, fig: a.id.startsWith('torch') ? thing('Torch') : a.fig } } });
    this.lightsAt ??= t + ms - LIGHTS;
    this.flashes.push({ at: [a.at[0], a.at[1] + 0.8, a.at[2] + 0.1], born: t + ms, lasts: 320, r: 1.1, col: [1, 0.62, 0.28], a: 0.9 });
    return ms;
  }

  /** Somebody takes a block off its place, has it over the head for a moment and puts it down at another. Told is how long it is on its way. */
  private brings(was: Actor, by: Live, a: Actor, t: number, ms = 700): number {
    const { at, size, up } = by.a, takes = Math.min(ms, 900);
    by.act = { how: 'work', at: t, lasts: takes, hits: takes * SETS };
    by.looks = { at: was.at, t, from: by.yaw ?? by.a.yaw, for: { turns: 80, looks: takes * SETS, back: 160 } };
    this.live.set(a.id, { a, from: a.at, moved: 0, takes: SLIDE, by: GOES, born: -1e6, hurt: 0, force: 0, dir: [0, 0], let: { at: was.at, size: was.size, t, ms: takes, over: [at[0], at[1] + up + 1.5 * size, at[2] + 0.1] } });
    this.dust(was.at, t, 0.8);
    this.lands(a, t + takes);
    return takes;
  }

  /** Over a point of the page, near the eye: where a figure hangs there, and how large it is. */
  private overPage(a: Actor, x: number, y: number): { at: P3; size: number } {
    const { cam, phone } = this.places!;
    const { eye } = cam;
    const ray = cam.ray(x, y);
    const by = phone ? 0.78 : 0.8;
    const d = (Math.hypot(eye[0] - a.at[0], eye[1] - a.at[1], eye[2] - a.at[2]) * by) / Math.hypot(...ray);
    const size = a.size * by * 1.14;
    return { at: [eye[0] + ray[0] * d, eye[1] + ray[1] * d - 0.62 * size, eye[2] + ray[2] * d], size };
  }

  /** Where somebody hangs before they come down onto the land, on the page: their feet, how far below the ground is, and how high they are there, px. */
  hangs(id: string): { x: number; y: number; falls: number; high: number } | null {
    const a = this.live.get(id)?.a, cam = this.places?.cam;
    if (!a || !cam) return null;
    const ground: P3 = [a.at[0], a.at[1] + a.up, a.at[2]], at: P3 = [ground[0], ground[1] + FROM(a.weight), ground[2]], [x, y] = cam.project(at);
    return { x, y, falls: cam.project(ground)[1] - y, high: (extentOf(a.fig).high * a.size * cam.scaleAt(at)) / U };
  }

  /** A match begins: you and the other come down onto the land, one after the other, look at each other and nod; not while the page before still lies over it.
   * `after`: so much later, ms, for they are on their way from the door; `seen` hears which of them has been painted here. */
  enter(ids: readonly [string, string], covered: boolean, after = 0, seen?: (which: number) => void) {
    if (calm()) return;
    const both = ids.map((id) => this.live.get(id));
    both.forEach((l, i) => {
      if (!l) return;
      l.born = covered ? Infinity : this.now() + after + DROPS_IN[i];
      if (covered) return;
      l.seen = seen && (() => seen(i));
      this.lands(l.a, l.born + COMES * LANDS);
      const met = both[1 - i], t = this.now() + after + MEET_AT;
      if (met && (this.whole || !this.painter?.soft)) l.looks = { at: met.a.at, t, from: l.a.yaw, for: MEETS_THEM, nods: NODS[i] }; // before the land is painted only what stands still can be seen
    });
    this.wake(after + 2200);
  }
  /** Whoever presses does not wait for them: they stand there. */
  met() {
    for (const l of this.live.values()) if (l.looks?.nods !== undefined) l.looks = undefined;
    for (const l of this.live.values()) if (l.born > this.now()) l.born = this.now();
  }

  /** Places marked on the ground: where what you hold can go, and the way a blow takes. */
  mark(marks: Mark[]) {
    if (JSON.stringify(marks) === JSON.stringify(this.marks)) return;
    this.marks = marks;
    this.wake(200);
  }

  /** One of the figures goes with the pointer, a little off it while it hangs over something. */
  hold(id: string | null, pointer: { x: number; y: number } | null, wish: Wish = {}) {
    this.wish = wish;
    if (id !== this.held?.id) {
      this.letGo();
      this.held = id && pointer ? { id, dx: 0, dy: 0, x: pointer.x, y: pointer.y, px: pointer.x, py: pointer.y, lean: 0, since: this.now() } : null;
    }
    this.pointer = pointer;
    if (this.held) this.held.stays = false;
    this.wake(id ? 1e9 : 600);
  }

  /** What is held has been let go over whom it strikes: it stays up there until the blow begins. */
  poise() {
    if (this.held) this.held.stays = true;
  }

  private letGo() {
    const { held } = this;
    const l = held && this.live.get(held.id);
    if (l && held.at && !calm()) l.let = { at: held.at, size: held.size!, t: this.now(), ms: DROPS };
    this.held = null;
  }

  /** One of the largest comes (`giants.ts`): what flies about it, and the shaking of the ground. */
  private giant(l: Live, t: number, ms: number) {
    const { a } = l, way = a.comes!, { L, cam } = this.places!;
    const lane = Math.max(0, L.H.findIndex((h) => Math.abs((h - L.floor) / U - a.at[1]) < 0.3));
    const eyes = a.fig.parts.flatMap((p) => (p.vox ? lightsOf(p.vox) : []));
    const col = lin(eyes.length ? eyes[eyes.length - 1].hex : 0xffd9a0);
    l.comes = { ms, lane, col };
    const at = (k: number) => t + k * ms, [x, y, z] = a.at;
    const glow = (k: number, r: number, much: number) => this.flashes.push({ at: [x, y + 0.5, z + 0.1], born: at(k), lasts: 420, r, col, a: much });
    const shakes = (...all: [number, number][]) => all.forEach(([k, by]) => this.jolts.push({ t: at(k), by }));
    if (way === 'ground') {
      for (const [i, k] of [0, 0.1, 0.2].entries()) this.burst(a.at, groundOf(lane, 6 + i * 3), 0.4 + i * 0.16, k * ms);
      shakes([0, 0.25], [0.1, 0.4], [0.2, 0.55], [OPENS, 1.1], [STANDS.ground, 0.8]);
      groundOf(lane, 20).forEach((hex, i) => {
        const to = hash(i, 61) * 6.28, r = 1.3 + hash(i, 62) * 2.1;
        this.bits.push({ at: [x + Math.cos(to) * 0.3, y + 0.1, z + Math.sin(to) * 0.2], v: [Math.cos(to) * r, 2.6 + hash(i, 63) * 2.4, Math.sin(to) * r * 0.6], born: at(OPENS), lasts: 460 + hash(i, 64) * 260, size: 1.1 + hash(i, 65) * 1.5, fig: chip(hex), spin: 420 * hash(i, 66), falls: 13 });
      });
      glow(OPENS, 2.1, 0.9);
      this.dust(a.at, at(OPENS), 1);
    } else shakes([STANDS[way], way === 'falls' ? 1.2 : 0.5]);
    if (way !== 'falls') { glow(0.6, 1.5, 0.5); shakes([0.6, 0.45], [0.72, 0.45], [0.84, 0.35]); }
    if (way === 'falls') this.burst(a.at, groundOf(lane, 14), 0.9, STANDS.falls * ms);
    this.dust(a.at, at(STANDS[way]), way === 'ground' ? 0.8 : way === 'sky' ? 1 : 1.6);
    this.onClose?.(...cam.project([x, y + a.up + a.size * 0.55, z]), ms, a.yaw === this.places!.yaw('you'));
    this.wake(ms + 900);
  }

  /** Something comes down on the ground: the heavier, the more of it is seen. */
  private lands(a: Actor, t: number) {
    if (a.weight < 0.3) return;
    this.dust(a.at, t, a.weight);
    if (a.weight > 0.55) this.jolts.push({ t, by: 0.5 * a.weight });
  }

  /** One strikes another in its own way; without a target it swings where it stands. `ms`: until the board says what came of it. `back`: what it is struck back with. `spot`: the open base it lands on, from where the blow goes over to who is hurt by it. */
  strike(id: string, targets: string[], n = 1, blow: Blow = 'slash', ms = 380, back = 0, stands?: number, spot?: P3) {
    if (this.held?.id === id) this.letGo();
    const by = this.live.get(id);
    const met = targets.map((k) => this.live.get(k)).find((l) => l && l !== by);
    const crosses = spot && !calm() ? Math.min(CROSSES, ms * 0.3) : 0, hits = Math.max(MEETS[0], Math.min(MEETS[1], ms - crosses));
    const t = this.now() + Math.max(0, ms - crosses - hits); // a slow pace waits before the blow, and not in it
    if (by) {
      by.act = { how: 'strike', at: t, lasts: hits + (stands ?? HOLD) + BACK, stands, to: spot ?? met?.a.at, from: by.let ? { at: by.let.at, size: by.let.size } : by.act && by.goes && { at: by.goes, size: by.a.size }, blow, hits };
      by.let = undefined;
    }
    if (by && met) {
      const force = forceOf(n);
      const at = spot ?? met.a.at;
      const away = Math.hypot(at[0] - by.a.at[0], at[2] - by.a.at[2]) || 1;
      this.wayOf = [(at[0] - by.a.at[0]) / away, (at[2] - by.a.at[2]) / away];
      const from: P3 = [by.a.at[0], by.a.at[1] + by.a.up + 0.62, by.a.at[2] + 0.15];
      const to: P3 = spot ? [at[0], at[1] + 0.3, at[2]] : [at[0], at[1] + met.a.up + 0.5, at[2] + 0.1];
      const leaves = Math.min(WIND_MS, hits * WIND); // what is shot leaves when the drawing back is done
      const fly = (what: string, over: Partial<Shot>) => this.shots.push({ fig: shot(what), from, to, born: t + leaves, lasts: hits - leaves, arc: 0.5, size: 1, spin: 0, ...over });
      if (blow === 'arrow') { fly('arrow', {}); fly('arrow', { born: t + leaves + 50, from: [from[0], from[1] + 0.12, from[2]], arc: 0.7 }); }
      if (blow === 'fire') for (const k of [0, 1, 2]) fly('fire', { born: t + leaves + k * 25, arc: 0.25 + k * 0.2, size: 1.1 - k * 0.25, spin: 500, glow: [1, 0.5, 0.15] });
      if (blow === 'snow') fly('snow', { arc: 0.9, size: 1.4, spin: 400 });
      if (blow === 'beam') for (let k = 0; k <= 12; k++) this.flashes.push({ at: mix(from, to, k / 12), born: t + hits - 50, lasts: 240, r: 0.26 + force * 0.2, col: [0.55, 0.95, 1], a: 0.9 });
      if (blow === 'blast') by.act!.boom = to;
      else {
        this.flashes.push({ at: to, born: t + hits - 12, lasts: HOLD + 100, r: 0.5 + force * 0.75, col: [1, 0.95, 0.8], a: 0.65 + force * 0.35 });
        this.sparks(to, t + hits, force);
      }
      if (blow === 'slam' || spot) this.dust(at, t + hits, spot ? 0.4 + force * 0.6 : 0.8);
      if (spot) { // what it struck off goes over to them, and only then do they feel it
        const on: P3 = [met.a.at[0], met.a.at[1] + met.a.up + 0.55, met.a.at[2] + 0.15];
        for (let i = 0; i < 6 + Math.round(force * 6) && crosses; i++) this.shots.push({ fig: chip(i % 3 ? 0xff5a4a : 0xffe9a8, true), from: to, to: [on[0] + (hash(i, 91) - 0.5) * 0.35, on[1] + (hash(i, 92) - 0.5) * 0.4, on[2]], born: t + hits + i * 6, lasts: Math.max(60, crosses - i * 6), arc: 0.35 + hash(i, 93) * 0.3, size: 2.6 - i * 0.12, spin: 360 });
      }
      for (const k of targets) if (this.live.has(k)) { this.hurt(k, n, t + hits + crosses - this.now()); this.live.get(k)!.foretold = true; }
      if (back) { // the two meet
        met.act = { how: 'strike', at: t + hits - ANSWERS, lasts: ANSWERS + HOLD + BACK, to: by.a.at, blow: 'answer', hits: ANSWERS };
        this.hurt(id, back, t + hits - this.now(), true);
        by.foretold = true;
        this.flashes.push({ at: mix(from, to, 0.55), born: t + hits, lasts: HOLD + 90, r: 0.3 + forceOf(back) * 0.6, col: [1, 0.8, 0.62], a: 0.4 + forceOf(back) * 0.4 });
      }
    }
    if (by && !met && blow === 'blast') by.act!.boom = [by.a.at[0], by.a.at[1] + 0.5, by.a.at[2] + 0.1];
    this.wake(t - this.now() + hits + HOLD + BACK + (blow === 'blast' ? FUSE : 700));
  }

  /** The board says what a blow did. Where it is still on its way it is there now; where it has been seen it is not seen twice. */
  took(id: string, n: number) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now(), shown = l.foretold;
    l.foretold = false;
    if (shown || (l.hurt > t - 260 && l.hurt < t + MEETS[1])) { // on a slow machine the board came later than that, and one blow was seen twice (29 December 2026)
      const early = l.hurt - t;
      if (early > 0) {
        l.hurt = t;
        for (const by of this.live.values()) if (by.act?.how === 'strike' && by.act.at + by.act.hits > t) by.act.hits = Math.max(1, t - by.act.at);
        for (const b of [...this.bits, ...this.flashes]) if (b.born > t && b.born <= t + early + 20) b.born = t;
        for (const j of this.jolts) if (j.t > t) j.t = t;
      }
      l.force = Math.max(l.force, forceOf(n));
    } else this.hurt(id, n);
  }

  /** What stands there is blown up. */
  blast(id: string) {
    const l = this.live.get(id);
    if (!l) return;
    this.boom([l.a.at[0], l.a.at[1] + 0.4, l.a.at[2] + 0.1], this.now());
    this.wake(1300);
  }

  /** What somebody does to all around as it comes goes out from its feet, along the ground. */
  wave(id: string) {
    const l = this.live.get(id);
    if (!l || l.a.as === 'thing') return;
    const [x, y, z] = l.a.at;
    this.jolts.push({ t: this.now(), by: 0.8 });
    this.flashes.push({ at: [x, y + 0.5, z + 0.1], born: this.now(), lasts: 340, r: 2.4, col: [0.45, 0.9, 1], a: 0.8 });
    this.dust(l.a.at, this.now(), 2.2);
    this.wake(900);
  }

  private boom(at: P3, t: number) {
    this.jolts.push({ t, by: 1 });
    this.flashes.push({ at, born: t, lasts: 420, r: 2.6, col: [1, 0.62, 0.22], a: 1 }, { at, born: t, lasts: 160, r: 1.3, col: [1, 1, 0.9], a: 1 });
    if (calm()) return;
    for (let i = 0; i < 34; i++) {
      const a = hash(i, 21) * 6.28;
      const up = hash(i, 22);
      const r = 1.4 + hash(i, 23) * 2.2;
      const smoke = i > 18;
      this.bits.push({
        at: [at[0] + Math.cos(a) * 0.15, at[1] + up * 0.3, at[2] + Math.sin(a) * 0.15], v: [Math.cos(a) * r * (smoke ? 0.45 : 1), (smoke ? 0.9 : 1.2) + up * 2.4, Math.sin(a) * r * 0.6],
        born: t + (smoke ? 60 : 0), lasts: (smoke ? 760 : 420) + 260 * hash(i, 24), size: (smoke ? 2.6 : 1.7) + 1.6 * hash(i, 25), fig: chip([0xffd45a, 0xff8a2a, 0xe2412a, 0x5a5470, 0x464159][smoke ? 3 + (i & 1) : i % 3], !smoke), spin: 260 * hash(i, 26), falls: smoke ? 0.6 : 5,
      });
    }
  }

  /** A ring of dust where something heavy comes down. */
  private dust(at: P3, t: number, weight = 1) {
    if (calm()) return;
    const many = Math.round(6 + weight * 10);
    for (let i = 0; i < many; i++) {
      const a = (i / many) * 6.28;
      const r = 1.1 + weight;
      this.bits.push({ at: [at[0] + Math.cos(a) * 0.3, at[1] + 0.08, at[2] + Math.sin(a) * 0.25], v: [Math.cos(a) * r, 0.4 + hash(i, 3) * 0.6, Math.sin(a) * r * 0.7], born: t, lasts: 300 + weight * 140, size: 0.9 + weight * 0.6, fig: chip(i & 1 ? 0xd8d0c0 : 0xb5ac9f), spin: 120, falls: 2 });
    }
  }

  /** What a contact strikes off: bright squares that go on the way the blow went. */
  private sparks(at: P3, t: number, force: number) {
    if (calm()) return;
    const [x, z] = this.wayOf;
    const many = Math.round(4 + force * 12);
    for (let i = 0; i < many; i++) {
      const wide = (hash(i, 31) - 0.5) * 1.7;
      const fast = (1.3 + hash(i, 32) * 2.4) * (0.7 + force * 0.8);
      this.bits.push({ at, v: [(x - z * wide) * fast, (hash(i, 33) - 0.15) * 2.6 * (0.6 + force), (z + x * wide) * fast], born: t, lasts: 150 + hash(i, 34) * 190, size: 0.5 + force * 0.5, fig: chip(i % 3 ? 0xffe9a8 : 0xffffff, true), spin: 500, falls: 4 });
    }
  }

  hurt(id: string, n = 1, after = 0, back = false) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now() + after;
    l.hurt = t;
    l.force = forceOf(n);
    l.dir = back ? [-this.wayOf[0], -this.wayOf[1]] : this.wayOf;
    this.burst([l.a.at[0], l.a.at[1] + 0.5 + l.a.up, l.a.at[2]], coloursOf(l.a.fig, 4 + Math.min(14, n * 2)), 0.45 + l.force * 0.5, after);
    if (n >= 2) this.jolts.push({ t, by: l.force });
    this.wake(900 + after);
  }

  /** The last blow of the match has fallen on it: what it struck off flies, the whole world stands still with that in the air, and as it goes on
   * the fallen one goes over and lies there, those who fought for it drop after it, one by one, and the others jump. `ms`: how long the board waits for it. */
  fell(id: string, its: string[], others: string[], ms: number) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now(), whole = LAST_MS.flies + LAST_MS.still + LAST_MS.falls, flies = (ms * LAST_MS.flies) / whole, quiet = calm();
    l.down = t + (quiet ? LAST_HOLD : flies + 30);
    l.brief = !quiet;
    l.dir = [l.a.at[0] < this.places!.L.cx / U ? -1 : 1, 0]; // back into their own base: the sign of the last page stands before the lanes
    const from = ([x, , z]: P3) => Math.hypot(x - l.a.at[0], z - l.a.at[2]);
    const all = (ids: string[]) => ids.flatMap((k) => (k === id ? [] : this.live.get(k) ?? [])).sort((a, b) => from(a.a.at) - from(b.a.at));
    all(its).forEach((k, i) => { k.down = l.down! + 260 + i * 80; k.dir = this.wayOf; });
    all(others).forEach((k, i) => { k.cheers = l.down! + 420 + hash(i, 41) * 160; });
    this.jolts.push({ t, by: 1.1 });
    for (const f of this.flashes) f.lasts = Math.min(f.lasts, Math.max(1, t + flies - f.born)); // nothing glares in the stillness
    this.flashes.push({ at: [l.a.at[0], l.a.at[1] + 0.5, l.a.at[2] + 0.1], born: t, lasts: quiet ? 420 : flies, r: 2.1, col: [1, 0.93, 0.8], a: 1 });
    if (!quiet) {
      const [x, z] = this.wayOf;
      const phone = this.places?.phone, ring = phone ? 0.55 : 0.2; // there it flies towards the eye, and must not hide them
      coloursOf(l.a.fig, phone ? 16 : 30).forEach((hex, i) => { // of what they were made of, on the way the blow went
        const a = hash(i, 81) * 6.28, out = 0.3 + hash(i, 82) * 0.7, large = i % 4 === 0;
        this.bits.push({
          at: [l.a.at[0] + Math.cos(a) * ring, l.a.at[1] + 0.45 + hash(i, 83) * 0.7, l.a.at[2] + Math.sin(a) * ring], v: [(x * 1.6 + Math.cos(a)) * 2.6 * out, 1.4 + hash(i, 84) * 4.4, (z * 1.6 + Math.sin(a) * 0.7) * 2.6 * out],
          born: t, lasts: 620 + hash(i, 85) * 320, size: ((large ? 1.6 : 0.7) + hash(i, 86) * 0.7) * (phone ? 0.6 : 1), fig: chip(hex), spin: 420 * (hash(i, 87) - 0.3), falls: 13,
        });
      });
      this.hush = { from: performance.now() + flies, ms: (ms * LAST_MS.still) / whole };
    }
    this.dust(l.a.at, l.down + 480, 1.2);
    this.wake(3400);
  }

  /** Whoever this blow has killed goes over from the contact on, and does not stand up again until the board has it gone. */
  topples(id: string) {
    const l = this.live.get(id);
    if (!l || l.a.as === 'thing' || l.down !== undefined || l.act?.boom) return;
    l.down = Math.max(this.now(), l.hurt) + HOLD;
    l.killed = true;
    this.wake(900);
  }

  /** The step is over: whoever still has a place on the board stands (the move was taken back before they were gone). */
  rights() {
    for (const l of this.live.values()) if (l.killed && !l.gone) { l.down = l.killed = undefined; this.wake(200); }
  }

  /** A player falls, and has a Bed to wake in. */
  drop(id: string) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now();
    l.down = t + HOLD;
    l.dir = this.wayOf;
    this.jolts.push({ t, by: 1 });
    this.dust(l.a.at, t + HOLD + 480, 0.6);
    this.wake(1600);
  }

  /** And gets up out of it, which is gone with that. */
  wakes(id: string, bed?: P3, ms: number = WAKE_MS.whole) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now();
    l.down = undefined;
    if (bed && !calm()) [l.from, l.moved, l.takes, l.by] = [bed, t + ms, SLIDE, GOES]; // they stand where the Bed was for as long as one is close to it
    this.flashes.push({ at: [...(bed ?? l.a.at)].map((v, i) => v + (i === 1 ? 0.4 : 0)) as P3, born: t, lasts: 520, r: 1.7, col: [1, 0.86, 0.6], a: 0.9 });
    this.rise(id, [0xff8a90, 0xffd45a, 0xffffff]);
  }

  /** Something is about to happen there that everybody should see: the world goes up close to it. */
  near(at: P3, ms: number) {
    if (!this.places || calm()) return;
    const [left, top] = this.places.cam.project([at[0], at[1] + 0.3, at[2]]);
    this.onNear?.({ left, top, width: 0, height: 0 }, ms);
  }

  /** What somebody covers on the page who stands at `at`. */
  private covers({ fig, size, up }: Actor, at: P3): Box {
    const { wide, high } = extentOf(fig);
    return this.places!.round([at[0], at[1] + up, at[2]], wide * size, high * size);
  }

  /** The same of somebody who falls for good: they and whoever strikes them (`by`), as the two meet, are both seen whole. */
  nears(id: string, ms: number, by?: string, spot?: P3) {
    const a = this.live.get(id)?.a, striker = by && by !== id ? this.live.get(by)?.a : undefined;
    if (!a || !this.places || calm()) return;
    const all = [this.covers(a, a.at)];
    if (striker) all.push(this.covers(striker, stopsAt(striker.at, spot ?? a.at, this.live.get(by!)!.act?.blow)));
    this.onNear?.(around(...all), ms, 0.95);
  }

  /** A Bed breaks, and nobody wakes in it any more: its pieces fly, the whole world stands still with them in the air, and as it goes
   * on all who stand on the land turn to look. `ms`: how long the board waits for it. */
  breaks(at: P3, who: Who, ms: number) {
    const t = this.now(), flies = (ms * BED_MS.flies) / (BED_MS.flies + BED_MS.still);
    for (const [id, l] of this.live) if (l.a.as === 'thing' && l.gone && near(l.a.at, at)) this.live.delete(id);
    this.jolts.push({ t, by: 1.1 });
    this.flashes.push({ at: [at[0], at[1] + 0.3, at[2]], born: t, lasts: flies * 1.4, r: 1.5, col: [1, 0.9, 0.8], a: 0.9 });
    if (!calm()) {
      bedPieces(who, 36).forEach((hex, i) => {
        const a = hash(i, 71) * 6.28, out = 0.25 + hash(i, 72) * 0.75, r = 1.6 + out * 4.6, large = i % 4 === 0;
        this.bits.push({
          at: [at[0] + Math.cos(a) * 0.45 * out, at[1] + 0.12 + hash(i, 73) * 0.4, at[2] + Math.sin(a) * 0.36 * out], v: [Math.cos(a) * r, 1.8 + hash(i, 74) * 5.2, Math.sin(a) * r * 0.7],
          born: t, lasts: 640 + hash(i, 75) * 320, size: (large ? 1.9 : 0.8) + hash(i, 76) * (large ? 1 : 0.8), fig: chip(hex), spin: 420 * (hash(i, 77) - 0.3), falls: 13,
        });
      });
      this.dust(at, t, 1.2);
      this.hush = { from: performance.now() + flies, ms: ms - flies };
      for (const l of this.live.values()) if (l.a.as !== 'thing' && l.a.fade !== 0.55 && !l.down) l.looks = { at, t: t + flies + 20 + hash(l.a.at[0], l.a.at[2], 7) * 130, from: l.a.yaw, for: LOOKS_AT };
    }
    this.wake(1900);
  }

  /** Tells how far a figure is drawn from where it stands and how far from the left edge, and once that it is home again. */
  private tellAway(id: string, l: Live, at: P3, up: number, size: number, away: boolean) {
    if (!away && !l.away) return;
    l.away = away;
    const { a } = l;
    const { cam } = this.places!;
    const [x, y] = cam.project([at[0], at[1] + up + size / 2, at[2]]);
    const [hx, hy] = cam.project([a.at[0], a.at[1] + a.up + a.size / 2, a.at[2]]);
    this.onAway?.(id, away ? x - hx : 0, away ? y - hy : 0, x);
  }

  /** The match is over: who won it comes out of its lane to the front of the land, to a point of the page, as high there as `high`
   * makes a player, and stays. Told again, it only stands where that is now. */
  front(who: { id: string; x: number; y: number; high: number; there: boolean } | null) {
    for (const [id, l] of this.live) if (id !== who?.id) l.front = undefined;
    const l = who && this.live.get(who.id);
    if (l && this.places) {
      const { a } = l, { cam } = this.places, { eye } = cam, ray = cam.ray(who.x, who.y), tall = extentOf(a.fig).high / U;
      const d = (Math.hypot(...eye.map((v, i) => v - cam.target[i])) * (this.places.phone ? 0.7 : 0.6)) / Math.hypot(...ray); // nearer than any of the land
      const at: P3 = [eye[0] + ray[0] * d, eye[1] + ray[1] * d, eye[2] + ray[2] * d];
      const large = Math.max(0.84, Math.min(1.24, (tall * a.size) / 1.6)); // the largest stand over a player still, and the smallest are seen
      l.front = { at, size: (who.high * large) / (tall * cam.scaleAt(at)), yaw: this.places.yaw('foe') * (this.places.phone ? 1 : 0) + (who.x < this.places.w / 2 ? 24 : -24), t: l.front?.t ?? (who.there || calm() ? -1e6 : this.now() + FRONT.after) };
    }
    this.wake(1600);
  }

  /** The match is looked back at: they stand again. */
  stand() {
    for (const l of this.live.values()) l.down = l.cheers = undefined;
    this.wake(200);
  }

  /** What lies under the hand is copied to there with the next picture, before the land is seen larger. */
  ground(to: HTMLCanvasElement | null) {
    this.rock = to;
    this.wake(120);
  }

  /** Somebody digs: the pile jumps, and what it gives flies out of it and to where it is kept, a point of the page. */
  dig(id: string, at: P3, gives: string[], keeps: (stuff: string) => [number, number] | null) {
    const l = this.live.get(id);
    const t = this.now();
    if (l) l.act = { how: 'work', at: t, lasts: 460, hits: 160 };
    if (calm() || !this.places) return;
    gives.slice(0, 8).forEach((stuff, i) => {
      const a = hash(i, 5) * 6.28;
      const spot = keeps(stuff);
      this.bits.push({
        at: [at[0], at[1] + 0.55, at[2] + 0.2], v: [Math.cos(a) * 1.3, 4 + hash(i, 6), Math.sin(a) * 0.5 + 0.7], born: t + DUG.out + i * DUG.apart, lasts: DUG.up + DUG.home, size: 0.7, fig: cubeOf(stuff), spin: 200 + 200 * hash(i, 7), falls: 14,
        to: spot ? this.onPage(spot, at) : undefined,
      });
    });
    this.wake(1400);
  }

  /** Before a point of the page, over everything that stands between it and what lies at `at`. */
  private onPage([x, y]: [number, number], at: P3): P3 {
    const { eye, ray } = this.places!.cam, way = ray(x, y);
    const long = (Math.hypot(eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]) * 0.6) / Math.hypot(...way);
    return [eye[0] + way[0] * long, eye[1] + way[1] * long, eye[2] + way[2] * long];
  }

  /** What is stolen goes from its place on the page to the thief (`way`: `takes`), or from the thief to its place on the other side of the page (`brings`),
   * for so many ms in all. */
  steal(id: string, stuffs: string[], spot: [number, number], way: 'takes' | 'brings', ms: number) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now(), has = stuffs.slice(0, 6), one = Math.max(160, ms - (has.length - 1) * STOLEN);
    if (way === 'takes') l.act = { how: 'work', at: t + Math.max(0, ms - 240), lasts: 420, hits: 240 }; // it reaches for them
    if (calm() || !this.places) return this.wake(700);
    const { at, up, size } = l.a, hands: P3 = [at[0], at[1] + up + 0.95 * size, at[2] + 0.2], page = this.onPage(spot, at);
    has.forEach((stuff, i) => {
      const over: P3 = [hands[0] + (i - (has.length - 1) / 2) * 0.34, hands[1], hands[2]];
      this.shots.push({ fig: cubeOf(stuff), from: way === 'takes' ? page : over, to: way === 'takes' ? over : page, born: t + i * STOLEN, lasts: one, arc: 0.5, size: 0.85, spin: 260, page: way === 'takes' ? -PURSE : PURSE });
    });
    this.wake(ms + 700);
  }

  /** Something passes from somebody (its id), or from a card on the page (a point of it), to whom it is meant for, and is there after so many ms: a throw of
   * drops in the colours of what does it, or a thing (`fig`), and where it lands it splashes. */
  sends(from: string | [number, number], targets: string[], { colours, arc, fig }: Sent, ms: number) {
    const t = this.now(), by = typeof from === 'string' ? this.live.get(from) : undefined;
    if (!this.places || (typeof from === 'string' && !by)) return;
    if (by) {
      by.act = { how: 'work', at: t, lasts: ms + 160, hits: ms };
      const met = this.live.get(targets[0]);
      if (met && met !== by) by.looks = { at: met.a.at, t, from: by.yaw ?? by.a.yaw, for: LOOKS_AT };
    }
    for (const [k, id] of targets.entries()) {
      const l = this.live.get(id);
      if (!l) continue;
      const { at, up, size } = l.a, to: P3 = [at[0], at[1] + up + (l.a.as === 'thing' ? 0.3 : 0.55) * size, at[2] + 0.15];
      if (!calm()) {
        const starts: P3 = typeof from === 'string' ? [by!.a.at[0], by!.a.at[1] + by!.a.up + 0.9 * by!.a.size, by!.a.at[2] + 0.2] : this.onPage(from, at);
        const throws: Partial<Shot>[] = fig ? [{ fig, size: 1, spin: 420 }] : Array.from({ length: targets.length > 2 ? 5 : 9 }, (_, i) => ({
          fig: chip(colours[i % colours.length], true), size: 3.4 - i * 0.26, spin: 300,
          to: [to[0] + (hash(i, 81, k) - 0.5) * 0.4, to[1] + (hash(i, 82, k) - 0.5) * 0.5, to[2]] as P3, arc: arc * (0.75 + hash(i, 83, k) * 0.5),
        }));
        // the first is the largest, the others hang after it, and all are there together
        throws.forEach((one, i) => this.shots.push({ from: starts, to, born: t + i * 11, lasts: ms - i * 11, arc, ...(typeof from === 'string' ? {} : { page: -PURSE }), ...one } as Shot));
      }
      if (fig) continue; // what comes of that one is seen by itself
      this.flashes.push({ at: to, born: t + ms - 12, lasts: 260, r: 0.9 * Math.max(0.8, size), col: lin(colours[0]), a: 0.75 });
      this.burst([to[0], to[1] - 0.35, to[2]], Array.from({ length: 12 }, (_, i) => colours[i % colours.length]), 0.75, ms);
    }
    this.wake(ms + 900);
  }

  /** One breath of somebody goes to every light there is, and puts it out (`show` says when it is out). */
  gust(id: string, lights: string[], ms: number) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now(), { at, up, size } = l.a, mouth: P3 = [at[0], at[1] + up + 0.8 * size, at[2] + 0.2], leaves = ms * 0.36;
    l.act = { how: 'work', at: t, lasts: ms + 120, hits: ms };
    if (lights.length === 1 && this.live.has(lights[0])) l.looks = { at: this.live.get(lights[0])!.a.at, t, from: l.yaw ?? l.a.yaw, for: LOOKS_AT };
    this.flashes.push({ at: mouth, born: t, lasts: ms, r: 0.7 + 0.12 * lights.length, col: [0.5, 0.62, 0.9], a: 0.55 });
    if (!calm()) for (const light of lights) {
      const to = this.live.get(light)?.a;
      if (to) for (let i = 0; i < 5; i++) {
        this.shots.push({ fig: chip(i & 1 ? 0xdfe8ff : 0x9fb0dc, true), from: mouth, to: [to.at[0], to.at[1] + 0.75 * to.size, to.at[2] + 0.1], born: t + leaves + i * 16, lasts: ms - leaves - 40, arc: 0.12 + hash(i, 71) * 0.5, size: 1.5 - i * 0.18, spin: 400 });
      }
    }
    this.wake(ms + 700);
  }

  /** Fire out of one throat over all of these, which it reaches in the same moment, at the end of `ms`: she has come and roared before it. */
  breathes(id: string, at: string[], ms: number) {
    const l = this.live.get(id), all = at.flatMap((k) => this.live.get(k)?.a ?? []);
    if (!l || !all.length) return;
    const t = this.now(), leaves = ms * 0.68, { at: stands, up, size } = l.a, mouth: P3 = [stands[0], stands[1] + up + 0.85 * size, stands[2] + 0.2];
    const mid: P3 = [0, 1, 2].map((k) => all.reduce((sum, a) => sum + a.at[k], 0) / all.length) as P3;
    l.looks = { at: mid, t: t + leaves - 160, from: l.yaw ?? l.a.yaw, for: LOOKS_AT };
    this.jolts.push({ t: t + ms, by: 1.2 });
    this.flashes.push({ at: mouth, born: t + leaves - 60, lasts: ms - leaves + 120, r: 1.1, col: [1, 0.55, 0.25], a: 0.9 });
    for (const a of all) {
      const to: P3 = [a.at[0], a.at[1] + 0.4 * a.size, a.at[2] + 0.1];
      this.flashes.push({ at: to, born: t + ms - 12, lasts: 320, r: 0.95, col: [1, 0.62, 0.3], a: 0.6 });
      if (!calm()) for (let i = 0; i < 14; i++) {
        const born = t + leaves + i * 11;
        this.shots.push({ fig: chip([0xffd45a, 0xff8a2a, 0xe2412a][i % 3], true), from: mouth, to: [to[0] + (hash(i, 95) - 0.5) * 0.7, to[1] + (hash(i, 96) - 0.4) * 0.6, to[2]], born, lasts: t + ms - born, arc: 0.1 + hash(i, 97) * 0.5, size: 2.7 - i * 0.1, spin: 420, ...(i ? {} : { glow: [0.55, 0.26, 0.08] }) }); // one of them glows: with every third the whole base was one yellow patch
      }
    }
    this.wake(ms + 1300);
  }

  /** Whoever is pointed at, by figure or by numbers, stands out of those around it. */
  point(id: string | null) {
    if (this.pointed === id) return;
    this.pointed = id;
    this.wake(60);
  }

  /** Somebody uses its hands on what is before it. */
  uses(id: string, after: number) {
    const l = this.live.get(id);
    if (l) l.act = { how: 'work', at: this.now() + Math.max(0, after - 160), lasts: 420, hits: 160 };
    this.wake(after + 700);
  }

  /** Fire, frost, healing: small squares that rise. */
  rise(id: string, colours: number[]) {
    const l = this.live.get(id);
    if (!l) return;
    const t = this.now();
    if (!calm()) for (let i = 0; i < 12; i++) this.bits.push({ at: [l.a.at[0] + (hash(i, 1) - 0.5) * 0.7, l.a.at[1] + 0.1 + hash(i, 2) * 0.7, l.a.at[2] + 0.2], v: [0, 0.9 + hash(i, 3), 0], born: t + i * 28, lasts: 620, size: 0.9, fig: chip(colours[i % colours.length], true), spin: 90, falls: 0 });
    this.wake(1200);
  }

  /** The Bed somebody wakes in stands until they are up. */
  lingers(id: string, ms: number) {
    const l = this.live.get(id);
    if (l && !calm()) l.lingers = ms;
  }

  /** The ground takes it, once it goes, or it goes up and back to a hand: it is not dead. */
  leaves(id: string, way: 'down' | 'up') {
    const l = this.live.get(id);
    if (l) l.leaves = way;
  }

  private burst(at: P3, colours: number[], force: number, after = 0) {
    if (calm()) return;
    const t = this.now() + after;
    colours.forEach((hex, i) => {
      const a = hash(i, 11, colours.length) * 6.28;
      const r = 0.7 + hash(i, 12) * 1.5;
      this.bits.push({ at: [at[0] + Math.cos(a) * 0.25, at[1] + 0.15 + hash(i, 13) * 0.6, at[2] + Math.sin(a) * 0.2 + 0.1], v: [Math.cos(a) * r * force, (1.6 + hash(i, 14) * 2.2) * force, Math.sin(a) * r * force * 0.7], born: t, lasts: 560 + hash(i, 15) * 260, size: 0.8 + hash(i, 16) * 0.9, fig: chip(hex), spin: 360 * hash(i, 17), falls: 9 });
    });
  }

  close() {
    cancelAnimationFrame(this.frame);
    this.worker?.terminate();
    this.painter?.close();
    this.painter = null;
  }

  // ── every frame ──

  private wake(ms = 0) {
    this.busy = Math.max(ms >= 1e9 ? 0 : this.busy, this.now() + ms);
    if (!this.frame && this.painter) this.frame = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    this.frame = 0;
    const { painter } = this;
    if (!painter || !this.places) return;
    const t = this.now();
    const resting = t > this.busy && !this.held;
    if (!resting || painter.soft || t - this.last > 48) {
      const took = this.draw(t);
      // a machine that cannot keep up gets a smaller picture
      if (!painter.soft && !resting) {
        this.slow = took > 30 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
        if (this.slow > 14 && this.dpr > 0.8) { this.slow = 0; this.dpr *= 0.75; this.size(this.places); }
      }
    }
    if (t > this.busy && !this.held && (painter.soft || calm())) return; // (a picture may have asked for more: the land comes in parts)
    if (!document.hidden) this.frame = requestAnimationFrame(this.tick);
    else document.addEventListener('visibilitychange', () => this.wake(), { once: true });
  };

  private sky(t: number): Sky {
    const [a, b, since] = this.skies;
    return between(a, b, since ? ease(Math.min(1, (t - since) / 900)) : 1);
  }

  private where(l: Live, t: number): P3 {
    const k = (t - l.moved) / l.takes;
    return k >= 1 ? l.a.at : k <= 0 ? l.from : mix(l.from, l.a.at, along(l.by, k));
  }

  private draw(t: number): number {
    const { painter, places, view, land, canvas, dpr } = this;
    if (!painter || !places || !view) return 0;
    const wide = Math.round(places.w * dpr);
    const high = Math.round(places.h * dpr);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    const gap = t - this.last;
    this.last = t;
    if (this.lightsAt !== null && t >= this.lightsAt) { this.lightsAt = null; this.lightUp(); }
    if (painter.soft && this.shown !== this.lit && t - this.litAt > Stage.WAITS) this.shown = this.lit;
    this.backdrop((painter.soft && (this.shown ?? this.lit)) || view, places); // without a graphics card sky and figures wait for the land, or it was night over a land in daylight for three seconds (29 December 2026)
    if (!land || !this.litAt) return 0;
    const { soft } = painter;
    const seen = soft ? this.shown ?? this.lit! : view; // without a graphics card the light changes in one go, once the land has been painted in it
    const sky = soft ? SKY[seen.hour] : this.sky(t);
    const s = t / 1000;
    const night = sky.dark > 0.6;
    const ground: Item = { mesh: land.mesh, M: mat.move(0, -places.L.floor / U, -places.L.back / U) };
    const still = { items: [] as Item[], blobs: [] as Blob[], glows: [] as Glow[] };
    const stirs = { items: [] as Item[], blobs: [] as Blob[], glows: [] as Glow[] };
    let stands = '';
    let ghosts = '';
    let stirred = this.bits.length + this.shots.length + this.flashes.length > 0;
    const torches = seen.lamps.map((l) => [...l]);
    const pools: Mark[] = []; // light on the ground
    const flying: P3[] = []; // where a torch will burn that is still in the air
    const stays = calm();
    const quiet = soft || stays;
    const burns = Math.max(0, (sky.dark - 0.4) / 0.6); // eyes in the dark

    for (const [id, l] of this.live) {
      const { a } = l;
      let at = this.where(l, t);
      let how = a.how;
      let { fig } = a;
      let { size } = a;
      let yaw = a.yaw;
      let fade = a.fade ?? 1;
      let up = a.up;
      let tip = 0;
      let nod = 0;
      let rises = 0;
      const squash = [...(a.squash ?? [1, 1, 1])];
      /** So far down it lies, 0 to 1: over the way it was struck and along its lane, on the ground. Across, a body was longer than a lane is wide, and hung over its edge (29 December 2026). */
      const lays = (g: number) => {
        tip = (l.dir[0] < 0 ? 1 : -1) * g * 84;
        yaw *= 1 - 0.86 * g;
        up = a.up * (1 - g) + ((extentOf(fig).thick / 2 + 1) / U) * size * Math.sin((g * 84 * Math.PI) / 180);
      };
      const moving = t - l.moved < l.takes;
      if (moving && t >= l.moved && a.as !== 'thing') { how = 'walk'; up += Math.abs(Math.sin((t - l.moved) / 48)) * 0.06; }
      const age = t - l.born;
      let roars = 0;
      if (l.comes) {
        const c = comes(a.comes!, Math.min(1, age / l.comes.ms));
        up += c.up;
        at = [at[0] - Math.sign(yaw) * c.aside * (places.phone ? 0 : 1), at[1], at[2]];
        press(squash, c.press);
        roars = c.roar;
        if (roars > 0.1) how = 'roar';
        yaw += Math.sin(t / 19) * 2.6 * roars;
        if (c.open > 0) {
          stirs.items.push(...rubble(a.at, l.comes.lane, c.open, a.size, chip));
          stirs.blobs.push({ at: [a.at[0], a.at[1] + 0.014, a.at[2]], rx: 0.72 * a.size * c.open, rz: 0.52 * a.size * c.open, a: 0.96 });
          stirs.glows.push({ at: [a.at[0], a.at[1] + 0.2, a.at[2] + 0.1], r: 1.1 * a.size * c.open, col: l.comes.col, a: (0.5 + 0.2 * Math.sin(t / 31)) * c.open, near: 0.4 });
        }
        if (age >= l.comes.ms) l.comes = undefined;
      } else if (age < COMES) {
        const k = Math.max(0, age / COMES);
        if (a.as === 'monster') up -= (1 - ease(k)) * 1.6;
        else {
          up += Math.max(0, 1 - (k / LANDS) ** 2) * FROM(a.weight); // it falls, and the ground takes it
          if (k > LANDS) press(squash, Math.sin(((k - LANDS) / (1 - LANDS)) * Math.PI) * (0.07 + a.weight * 0.16));
          if (k < 0.15 && !(l.seen && age >= 0)) fade = Math.min(fade, k / 0.15);
        }
      }
      if (l.let) {
        const k = (t - l.let.t) / l.let.ms;
        if (k < 1 && l.let.over) {
          const { at: was, over } = l.let, [from, to, g] = k < HAS ? [was, over, (k / HAS) ** 2 * (3 - (2 * k) / HAS)] : [over, at, Math.max(0, (k - SETS) / (1 - SETS)) ** 2];
          at = mix(from, to, g);
          at[1] += Math.sin(g * Math.PI) * 0.35;
          size = l.let.size + (size - l.let.size) * k;
          yaw += (1 - k) * 220;
        } else if (k < 1 && l.let.thrown) { // it turns about its middle, and its flame goes round with it
          at = mix(l.let.at, at, k);
          size = l.let.size + (size - l.let.size) * k;
          const { high, fig: torch } = l.let.thrown, side = (yaw * Math.PI) / 180, [sx, sz] = [Math.cos(side), -Math.sin(side)];
          tip = (1 - k) * 360 * ((a.at[0] - l.let.at[0]) * sx + (a.at[2] - l.let.at[2]) * sz < 0 ? -1 : 1);
          fig = torch;
          const turned = (tip * Math.PI) / 180, half = 0.42 * size, [aside, up] = [-Math.sin(turned) * half, Math.cos(turned) * half];
          at = [at[0] - aside * sx, at[1] + Math.sin(k * Math.PI) * high + half - up, at[2] - aside * sz];
          stirs.glows.push({ at: [at[0] + aside * 2 * sx, at[1] + up * 2, at[2] + aside * 2 * sz + 0.05], r: 0.62, col: [1, 0.6, 0.25], a: 0.85 });
          flying.push(a.at);
        } else if (k < 1) { at = mix(l.let.at, at, k * k); size = l.let.size + (size - l.let.size) * k; how = 'held'; }
        else if (k < 1.7) press(squash, Math.sin(((k - 1) / 0.7) * Math.PI) * (0.08 + a.weight * 0.12));
        else l.let = undefined;
      }
      if (l.gone && t >= l.gone) {
        const k = (t - l.gone) / (a.as === 'thing' ? BREAKS : fallsFor(this.pace));
        if (k >= 1) { this.live.delete(id); continue; }
        if (l.leaves) up += rises = l.leaves === 'up' ? k * k * 1.8 : -ease(k) * 1.5;
        else if (a.as !== 'thing' && l.down === undefined) lays(Math.min(1, k / LIES) ** 2); // or it lies there already
        if (l.leaves !== 'down') fade = Math.min(fade, a.as === 'thing' ? 1 - k : l.killed && t < l.down! + TOPPLES ? 1 : (1 - k) / (1 - LIES)); // not before it lies there
      }
      if (l.act) {
        const { act } = l;
        const gone = Math.max(0, t - act.at);
        const stands = act.stands ?? HOLD;
        const over = act.how === 'work' ? act.lasts : act.hits + stands + (act.boom ? FUSE : BACK);
        if (gone >= over) l.act = undefined;
        else {
          how = act.how;
          const wind = Math.min(WIND_MS, act.hits * WIND);
          const w = Math.min(1, gone / wind); // drawing back
          const g = Math.max(0, Math.min(1, (gone - wind) / Math.max(1, act.hits - wind))); // going there
          const back = ease(Math.max(0, Math.min(1, (gone - act.hits - stands) / BACK)));
          const met = gone >= act.hits;
          if (act.to && !stays) {
            const { to, blow, from } = act;
            const home = at;
            const starts = from?.at ?? home;
            const away = Math.hypot(to[0] - starts[0], to[2] - starts[2]) || 1;
            const way: P3 = [(to[0] - starts[0]) / away, 0, (to[2] - starts[2]) / away];
            const stop = stopsAt(blow === 'blink' ? home : starts, to, blow);
            const drawn = (far: number): P3 => [starts[0] - way[0] * far * ease(w), starts[1], starts[2] - way[2] * far * ease(w)];
            /** Back by `far`, then there faster and faster, held, and home. */
            const go = (far: number, power = 2.4) => { at = met ? mix(stop, home, back) : mix(drawn(far), stop, g ** power); };
            if (from) size = from.size + (size - from.size) * (met ? 1 : g);
            const lean = (by: number) => { tip += (way[0] < 0 ? -1 : 1) * by * (met ? -(1 - back) : g > 0 ? -g : w * 0.7); }; // away from the blow, then into it
            const coil = met ? 0 : ease(w) * (1 - g);
            switch (blow) {
              case 'arrow': case 'fire': case 'snow': case 'beam': { // it stays where it is, and what it sends throws it back
                const kick = a.as === 'thing' ? 0 : g > 0 ? Math.max(0, 1 - (gone - wind) / 200) : -0.5 * ease(w);
                at = [starts[0] - way[0] * 0.16 * kick, starts[1], starts[2] - way[2] * 0.16 * kick];
                if (from) at = mix(starts, home, ease(Math.min(1, gone / act.hits)));
                press(squash, coil * 0.08);
                break;
              }
              case 'charge': go(0.34, 2); lean(9); press(squash, coil * 0.12); break;
              case 'slam': go(0.18, 1.6); up += met ? 0 : (ease(w) * 0.5 + Math.sin(g * Math.PI) * 0.9) * (from ? 0 : 1); lean(10); press(squash, coil * 0.1 + (met && back < 0.4 ? 0.2 * (1 - back / 0.4) : 0)); break;
              case 'swoop': go(0.3, 2.2); up += met ? Math.sin(back * Math.PI) * 0.6 : (ease(w) * 0.6 * (1 - g)) * (from ? 0 : 1); lean(8); break;
              case 'blink': // gone while it draws back, there when it hits
                at = met ? (back < 0.5 ? stop : home) : g > 0.55 ? stop : starts;
                fade = Math.min(fade, met ? Math.abs(back - 0.5) * 2 : g > 0.55 ? 1 : Math.max(0, 1 - w));
                break;
              case 'answer': { // a short blow back, from where it stands
                const far = 0.2 * (met ? 1 - back : g);
                at = [home[0] + way[0] * far, home[1], home[2] + way[2] * far];
                lean(9);
                break;
              }
              case 'blast': { at = mix(drawn(0.12), stop, g ** 1.5); const q = g > 0.6 ? 1 + (g - 0.6) * 0.8 : 1; squash[0] *= q; squash[1] *= q; squash[2] *= q; break; }
              default: go(0.24); lean(12); up += met ? Math.sin(back * Math.PI) * 0.12 : Math.sin(g * Math.PI) * 0.16; press(squash, coil * 0.11); if (g > 0 && g < 0.5) how = 'walk';
            }
          } else if (stays) { // with less motion nobody runs or jumps: the arm goes out, and what is hit goes red
          } else if (act.blow === 'blast') { // it stands where it is, and swells
            for (const i of [0, 1, 2]) squash[i] *= 1 + g * 0.34;
          } else up += Math.abs(Math.sin((gone / over) * Math.PI * 2)) * 0.1;
        }
      }
      if (l.looks) {
        const { from, nods, for: { turns, looks, back } } = l.looks, k = t - l.looks.t;
        if (nods !== undefined && k > nods && k < nods + NOD) nod = Math.sin(((k - nods) / NOD) * Math.PI);
        if (k > turns + looks + back || l.act?.to) l.looks = undefined;
        else if (k > 0) {
          const faces = yaw + ((Math.atan2(l.looks.at[0] - at[0], l.looks.at[2] - at[2]) * 180) / Math.PI - yaw) * 0.88;
          yaw = k < turns + looks ? from + (faces - from) * ease(Math.min(1, k / turns)) : faces + (yaw - faces) * ease((k - turns - looks) / back);
        }
      }
      l.yaw = yaw;
      const since = t - l.hurt;
      const swells = l.act?.blow === 'blast' && (t - l.act.at >= l.act.hits || Math.floor((t - l.act.at) / 60) % 2);
      const sore = 1 - Math.max(0, since - HOLD) / (a.as === 'thing' ? 70 : l.brief ? 30 : 240);
      const flash = swells ? BRIGHT(0.6) : since < 0 || sore <= 0 ? undefined : a.as === 'thing' ? BRIGHT(0.32 * sore) : SORE((0.5 + l.force * 0.35) * sore);
      const pointed = this.pointed === id && !l.gone && !this.held;
      if (since >= 0 && since < HOLD + GIVES && !quiet) { // the picture stands for a moment, and then it gives way
        const k = Math.max(0, (since - HOLD) / GIVES);
        const gives = Math.sin(Math.sqrt(k) * Math.PI) * (a.as === 'thing' ? 0.35 : 1);
        at = [at[0] + l.dir[0] * gives * (0.08 + l.force * 0.34), at[1], at[2] + l.dir[1] * gives * (0.08 + l.force * 0.34)];
        if (a.as !== 'thing') tip += (l.dir[0] < 0 ? 1 : -1) * gives * (4 + l.force * 14);
        press(squash, (since < HOLD ? 1 : 1 - k) * l.force * 0.14);
      }
      if (l.down) lays(Math.min(1, Math.max(0, (t - l.down) / (l.killed ? TOPPLES : SINKS))) ** 2.2); // slowly at first, and stays
      const joy = l.cheers === undefined ? -1 : (t - l.cheers) / 340;
      if (joy >= 0 && how === 'sit') how = 'stand';
      if (joy >= 0 && joy < 4 && !calm()) up += Math.abs(Math.sin(joy * Math.PI)) * (0.42 - a.weight * 0.16);
      const goesOut = l.front && Math.max(0, Math.min(1, (t - l.front.t) / FRONT.ms));
      if (l.front && goesOut) {
        const k = goesOut * goesOut * (3 - 2 * goesOut), leaps = Math.abs(Math.sin(goesOut * Math.PI * FRONT.leaps));
        at = mix(at, l.front.at, k);
        size += (l.front.size - size) * k;
        yaw += (l.front.yaw - yaw) * k;
        up = (a.up > 0.2 ? 0.16 * k : 0) + leaps * 0.3 * size * (1 - goesOut * 0.5) + rises * size;
        how = goesOut < 1 ? 'walk' : 'cheer';
        if (goesOut === 1 && !quiet) press(squash, Math.sin(Math.min(1, (t - l.front.t - FRONT.ms) / 260) * Math.PI) * (0.08 + a.weight * 0.1));
      }
      const hand = this.held?.id === id ? this.held : null;
      if (hand) {
        const { beside, far } = this.wish, p = hand.stays ? hand : beside ?? this.pointer!;
        const e = Math.min(1, gap / 70);
        const [dx, dy] = hand.stays || beside ? [0, 0] : [far && p.x > far.from ? -far.by : this.wish.dx ?? 0, this.wish.dy ?? 0];
        hand.dx += (dx - hand.dx) * e;
        hand.dy += (dy - hand.dy) * e;
        // it follows a little behind, and hangs back the more the faster it is taken along
        const after = quiet ? 1 : 1 - Math.exp(-gap / 38);
        const was = hand.px;
        hand.px += (p.x - hand.px) * after;
        hand.py += (p.y - hand.py) * after;
        if (!hand.stays) { hand.x = p.x; hand.y = p.y; }
        const pull = Math.max(-26, Math.min(26, ((hand.px - was) / Math.max(8, gap)) * 22));
        hand.lean += (pull - hand.lean) * Math.min(1, gap / 90);
        const { lean } = hand;
        const over = this.overPage(a, hand.px + hand.dx, hand.py + hand.dy);
        const lifted = quiet ? 1 : ease(Math.min(1, (t - hand.since) / LIFTS)); // it comes up off the ground, and is not there at once
        size += (over.size - size) * lifted;
        at = mix(at, over.at, lifted);
        up *= 1 - lifted;
        hand.at = at;
        hand.size = size;
        how = 'held';
        tip = -lean;
        yaw *= 1.05;
      }
      l.goes = l.act?.to ? at : undefined;
      this.tellAway(id, l, at, up, size, !!hand || !!l.let || !!l.act?.to);
      const goes = moving || !!l.comes || age < COMES || !!l.gone || !!l.act || !!l.looks || !!l.let || (l.down !== undefined && t - l.down < 700) || (joy < 4 && l.cheers !== undefined) || (!!l.front && t - l.front.t < FRONT.ms + 300) || (since >= 0 && since < HOLD + GIVES) || !!hand;
      const { items, blobs } = goes || a.fade === 0.55 ? stirs : still;
      if (goes) stirred = true;
      else if (items === stirs.items) ghosts += [id, at].join() + '|';
      else stands += [id, at, yaw, size, squash, a.tint, fade, how, up, tip, numberOf(a.fig), pointed].join() + '|';
      const float = a.fig.kind === 'float' || a.up > 0.2;
      const sways = !quiet || (soft && items === stirs.items && !calm());
      if (float && !hand && sways) up += Math.sin(s * 1.9 + a.at[0] * 3) * 0.035;
      const pose = { ...poseOf(a.fig, how, sways ? s + a.at[0] * 3 : 0) };
      if (float && pose.wingL && sways) this.beat(pose, s);
      if (nod) {
        const bows = (part: string, by: number) => { const [x = 0, ...yz] = pose[part]?.r ?? [0, 0, 0]; pose[part] = { ...pose[part], r: [x + by * nod, ...yz] }; };
        bows('body', 11);
        bows('head', 30);
      }
      if (tip) pose.root = { r: [pose.root?.r?.[0] ?? 0, pose.root?.r?.[1] ?? 0, tip], t: pose.root?.t };
      const air = !!hand || (((!!l.let && !l.let.thrown) || !!l.act?.from) && at[1] - a.at[1] > 0.4); // near the eye still, on its way out of the hand
      const drawn = fig.items([at[0], at[1] + up, at[2]], yaw, pose, { size, squash, tint: l.front ? undefined : a.tint, flash, fade: fade < 1 ? Math.max(0, fade) : undefined, lifted: air || !!goesOut, rim: a.as !== 'thing', edge: pointed ? POINTED : undefined });
      items.push(...drawn);
      const stares = Math.max(burns, roars);
      if (stares && a.as !== 'thing' && !l.down) for (const { vox, M } of drawn) for (const e of lightsOf(vox!)) {
        const eye = mat.apply(M, e.at.map((v) => v / U)), { cam } = places;
        const looks = M[8] * (cam.eye[0] - eye[0]) + M[9] * (cam.eye[1] - eye[1]) + M[10] * (cam.eye[2] - eye[2]); // seen from behind, it burns on the other side
        if (looks > 0) (items === still.items ? still : stirs).glows.push({ at: eye, r: (0.15 + Math.min(6, e.n) * 0.022) * size * (1 + roars * 0.7), col: lin(e.hex), a: 0.85 * stares * Math.min(1, fade * 1.4), near: 0.4 });
      }
      if (a.shadow && !l.gone && !air && !goesOut) blobs.push({ at: [at[0], at[1] + 0.012, at[2]], rx: a.shadow * (1 - Math.min(0.5, up * 0.4)), rz: a.shadow * 0.8, a: 0.52 * fade });
      if (air) blobs.push({ at: [a.at[0], a.at[1] + 0.012, a.at[2]], rx: 0.3, rz: 0.24, a: 0.4 });
    }
    // what flies about
    this.bits = this.bits.filter((b) => t < b.born + b.lasts);
    for (const b of this.bits) {
      const k = (t - b.born) / 1000;
      if (k < 0) continue;
      const flown = b.to ? Math.min(k, DUG.up / 1000) : k;
      let p: P3 = [b.at[0] + b.v[0] * flown, b.at[1] + b.v[1] * flown - (b.falls * flown * flown) / 2, b.at[2] + b.v[2] * flown];
      let size = b.size * Math.min(1, (b.lasts - (t - b.born)) / 180);
      if (b.to) {
        const go = Math.max(0, (k * 1000 - DUG.up) / DUG.home) ** 2;
        p = mix(p, b.to, go);
        size = b.size * (1 - 0.55 * go);
      }
      stirs.items.push(...b.fig.items(p, b.spin * k * 3, { root: { r: [b.spin * k * 2, 0, 0] } }, { size, lifted: !!b.to }));
    }
    this.shots = this.shots.filter((b) => t < b.born + b.lasts);
    for (const b of this.shots) {
      const k = (t - b.born) / b.lasts;
      if (k < 0) continue;
      const p = mix(b.from, b.to, k);
      p[1] += Math.sin(k * Math.PI) * b.arc;
      const flat = Math.hypot(b.to[0] - b.from[0], b.to[2] - b.from[2]);
      const rise = b.to[1] - b.from[1] + Math.cos(k * Math.PI) * Math.PI * b.arc;
      stirs.items.push(...b.fig.items(p, (Math.atan2(b.to[0] - b.from[0], b.to[2] - b.from[2]) * 180) / Math.PI, { root: { r: [b.spin ? b.spin * k : (-Math.atan2(rise, flat) * 180) / Math.PI, 0, 0] } }, { size: b.size * (!b.page ? 1 : b.page > 0 ? 1 - (1 - b.page) * k : -b.page + (1 + b.page) * k), lifted: !!b.page }));
      if (b.glow) stirs.glows.push({ at: p, r: 0.7 * b.size, col: b.glow, a: 0.7 });
    }
    this.flashes = this.flashes.filter((f) => t < f.born + f.lasts);
    for (const f of this.flashes) {
      const k = (t - f.born) / f.lasts;
      if (k >= 0) stirs.glows.push({ at: f.at, r: f.r * (0.6 + 0.4 * k), col: f.col, a: f.a * (1 - k) });
    }
    // lamps, lit squares, and who waits in the dark
    for (const [x, y, z] of view.lamps) if (!flying.some((p) => Math.hypot(p[0] - x, p[2] - z) < 0.4)) still.glows.push({ at: [x, y, z], r: night ? 1.15 : 0.45, col: [1, 0.55, 0.2], a: night ? 0.5 : 0.32 });
    if (night) for (const { at, lane } of view.pools) {
      const { L } = places;
      pools.push({ kind: 4, at: [at[0], at[1] + 0.02, at[2]], ux: [(L.tile / U / 2) * 1.06, 0, 0], uy: [0, 0, (-L.W[lane] / U / 2) * 1.06], col: [1, 0.5, 0.18], a: soft ? 0.34 : 0.2 });
    }
    for (const q of sky.dark > 0.5 || view.fog ? view.eyes : []) {
      const at = places.square('you', q);
      const k = (q * 3 + 1) % 4;
      const blink = !quiet && Math.sin(s * 0.9 + q * 2.1) > 0.97 ? 0.1 : 1;
      still.items.push(...eyeFig(k).items([at[0] + (hash(q, 1) - 0.5) * 0.25, at[1] + (places.phone ? 0.2 : 0.5) + hash(q, 2) * 0.18, at[2] - 0.05], (places.phone ? -84 : 6) + hash(q, 3) * 16, undefined, { squash: [1, blink, 1], size: places.phone ? 1.1 : 1 }));
      still.glows.push({ at: [at[0], at[1] + (places.phone ? 0.3 : 0.6), at[2]], r: places.phone ? 0.34 : 0.5, col: lin(LOOKS[k][0]), a: 0.28 });
      still.blobs.push({ at: [at[0], at[1] + 0.012, at[2]], rx: places.phone ? 0.36 : 0.64, rz: 0.66, a: 0.75 });
    }
    const pulse = quiet ? 1 : 0.86 + 0.14 * Math.sin(s * 5);
    const marks = this.marks.map((m) => (m.kind === 3 ? { ...m, a: m.a * (quiet ? 1 : 0.55 + 0.45 * Math.sin(s * 9 - m.at[0] * 5)) } : { ...m, a: m.a * pulse }));

    // the ground answers a blow by its size: for one point not at all
    this.jolts = this.jolts.filter((j) => t < j.t + 340);
    let sx = 0;
    let sy = 0;
    for (const { t: from, by } of this.jolts) {
      const k = (t - from) / 340;
      if (k < 0) continue;
      sx += Math.sin((t - from) / 13) * 0.0058 * by * (1 - k) ** 2;
      sy += Math.cos((t - from) / 17) * 0.0105 * by * (1 - k) ** 2;
    }
    const cam = (sx || sy) && !quiet ? { ...places.cam, VP: mat.mul(mat.move(sx, sy, 0), places.cam.VP) } : places.cam;
    const { L } = places;
    const lightOf = (of: View, sky: Sky, torches: number[][]) => ({ torches, sky, cave: of.caveLit ? 0.75 : 0, rim: sky.rimAmt > 0.02 ? { col: sky.rim, px: [Math.max(-1, Math.min(1, sky.sunDir[0] * 2)) * RIM * sky.rimAmt, 1.15 * RIM * sky.rimAmt] as [number, number] } : undefined });
    const light = lightOf(seen, sky, torches), lit = this.lit!;
    const done = painter.paint(soft
      ? [{ items: [ground], ...lightOf(lit, SKY[lit.hour], lit.lamps.map((l) => [...l])) }, { ...still, ...light, marks: pools }, { ...stirs, ...light, marks }]
      : [{ items: [ground, ...still.items, ...stirs.items], ...light, blobs: [...still.blobs, ...stirs.blobs], glows: [...still.glows, ...stirs.glows], marks: [...pools, ...marks] }], cam, {
      keep: soft ? [`${this.litAt}`, `${seen.hour}${stands}${JSON.stringify([pools, view.eyes])}`, stirred ? `${t}` : `${ghosts}${JSON.stringify(marks)}`] : undefined,
      shadowBox: places.phone ? { c: L.at(L.cx + 6, L.floor + 8, L.z[1] + 10), r: 6.4 } : { c: L.at(L.w / 2, L.floor + 12, L.back + 22), r: 8.2 + L.out / U },
      vol: { min: land.min, size: land.size }, volMix: this.litAt === 1 || soft ? 1 : ease(Math.min(1, (t - this.litAt) / 600)), time: quiet ? 0 : s, dpr, sunDir: soft ? SKY[lit.hour].sunDir : sky.sunDir,
      caveBox: [L.x0 / U, L.x1 / U, (L.z[2] - L.back) / U, 0], caveTop: (L.H[1] - L.floor) / U,
      hz: places.phone ? [0.42, 0, 0, (-0.42 * (L.mx + L.tile * 6 + L.lane + 1)) / U] : [0, 0, -0.62, 0.093],
    });
    if (this.rock) { // in the same picture: afterwards the browser has let go of it
      const from = Math.round(places.foot * dpr), to = this.rock, g = to.getContext?.('2d');
      if (g && high > from) { to.width = wide; to.height = high - from; g.drawImage(canvas, 0, from, wide, high - from, 0, 0, wide, high - from); }
      this.rock = null;
    }
    if (this.onStanding) { this.onStanding(); this.onStanding = null; }
    for (const l of this.live.values()) if (l.seen && t >= l.born) {
      if (done || t >= l.born + COMES) l.lies ??= painter.painted(); // before the land is painted only what stands still is
      if (l.lies?.()) l.seen();
      if (l.lies?.() && t >= l.born + COMES) l.seen = l.lies = undefined;
      else this.busy = Math.max(this.busy, t + 60);
    }
    if (!done) this.busy = Math.max(this.busy, t + 60);
    else {
      this.whole = true;
      if (this.shown !== this.lit) { this.shown = this.lit; this.busy = Math.max(this.busy, t + 60); } // the sky and all who stand there come after in the next picture
      if (this.onReady) { this.onReady(); this.onReady = null; }
      if (this.next) this.light(this.next);
    }
    return gap;
  }

  /** The sky stands behind the world on a canvas of its own; a new one comes through the old. */
  private backdrop(view: View, places: Places) {
    const key = [view.hour, view.station, places.w, places.h].join();
    if (key === this.skyKey) return;
    this.skyKey = key;
    this.sheet ^= 1;
    paintBackdrop(this.skyCanvas[this.sheet], view, places);
    this.skyCanvas[this.sheet].style.opacity = '1';
    this.skyCanvas[this.sheet ^ 1].style.opacity = '0';
  }

  private beat(pose: Record<string, { r?: number[]; t?: number[] }>, s: number) {
    const a = Math.sin(s * 5) * 16;
    if (pose.wingL?.r) pose.wingL = { r: [pose.wingL.r[0], pose.wingL.r[1], pose.wingL.r[2] - a] };
    if (pose.wingR?.r) pose.wingR = { r: [pose.wingR.r[0], pose.wingR.r[1], pose.wingR.r[2] + a] };
  }
}
