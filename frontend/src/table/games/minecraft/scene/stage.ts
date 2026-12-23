/**
 * The scene at work: it is told how things stand (`show`) and what happens (`play`), and moves everything from the one to
 * the other. It draws only while something moves; in between it breathes slowly, and on a machine without a graphics card
 * it rests.
 */
import type { Fig } from './folk.js';
import { poseOf } from './folk.js';
import { makePainter, type Blob, type Glow, type Item, type Mark, type Mesh, type P3, type Painter } from './gl.js';
import type { Places } from './places';
import { SKY, paintSky, type Sky } from './sky.js';
import { still } from './things.js';
import { cubeOf, type Actor, type Blow, type View } from './view';
import { FIRE, GLOW, METAL, U, Vox, hash, lin, mat } from './vox.js';

const SLIDE = 300; // ms, as the frame moves what lies over it

interface Live {
  a: Actor;
  from: P3;
  moved: number;
  born: number;
  /** Going: since when. */
  gone?: number;
  /** It goes into the ground, not over. */
  sinks?: boolean;
  act?: { how: 'strike' | 'work'; at: number; lasts: number; to?: P3; blow?: Blow };
  hurt: number;
}

/** How long a blow takes, and when in it the other is hit. */
const BLOWS: Record<Blow, [number, number]> = {
  slash: [440, 190], charge: [460, 230], slam: [560, 280], swoop: [540, 270], blink: [520, 210], blast: [600, 420], arrow: [460, 300], fire: [500, 330], snow: [500, 330], beam: [460, 130],
};
/** Something on its way from one to the other. */
interface Shot { fig: Fig; from: P3; to: P3; born: number; lasts: number; arc: number; size: number; spin: number; glow?: number[] }
interface Flash { at: P3; born: number; lasts: number; r: number; col: number[]; a: number }
interface Bit { at: P3; v: P3; born: number; lasts: number; size: number; fig: Fig; spin: number; falls: number }

const now = () => performance.now();
const ease = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const near = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.01;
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

const shot = (() => {
  const made = new Map<string, Fig>();
  const make: Record<string, () => Vox> = {
    arrow: () => new Vox(3, 3, 12).box(1, 1, 0, 1, 1, 11, 0x8b5a3a).box(1, 1, 10, 1, 1, 2, 0xe8edf4, METAL).box(0, 1, 0, 3, 1, 2, 0xf2ecdf).box(1, 0, 0, 1, 3, 2, 0xf2ecdf),
    fire: () => new Vox(6, 6, 6).ball(3, 3, 3, 3, 3, 3, (x, y, z) => (hash(x, y, z, 2) > 0.5 ? 0xffb63a : 0xff7a2a), FIRE),
    snow: () => new Vox(6, 6, 6).ball(3, 3, 3, 3, 3, 3, 0xf4fbff),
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
  return { ...b, sunDir: l(a.sunDir, b.sunDir), sunCol: l(a.sunCol, b.sunCol), skyUp: l(a.skyUp, b.skyUp), skySide: l(a.skySide, b.skySide), ground: l(a.ground, b.ground), haze: l(a.haze, b.haze), hazeAmt: m(a.hazeAmt, b.hazeAmt), dark: m(a.dark, b.dark), gain: m(a.gain, b.gain) };
}


type Told = { is: string; mesh?: { data: Uint8Array; quads: number }; min?: P3; size?: P3; light?: { w: number; h: number; d: number; out: Float32Array } };
let ahead: { phone: boolean; worker: Worker; told: Told[] } | null = null;
/** Builds the land for the next match, beside the page, while a deck is still being chosen. */
export function prepare(phone: boolean) {
  if (ahead?.phone === phone || typeof Worker === 'undefined') return;
  ahead?.worker.terminate();
  const worker = new Worker(new URL('./light.worker.js', import.meta.url), { type: 'module' });
  const told: Told[] = [];
  worker.onmessage = ({ data }) => told.push(data);
  worker.postMessage({ is: 'land', phone });
  ahead = { phone, worker, told };
}

const numbers = new WeakMap<Fig, number>();
let figures = 0;
const numberOf = (fig: Fig) => numbers.get(fig) ?? (numbers.set(fig, ++figures), figures);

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
  private asked: View[] = []; // whose light the worker still has to tell
  private lit: View | null = null; // whose light there is
  private next: { light: NonNullable<Told['light']>; view: View } | null = null; // and what comes after the land that is being painted
  private skyKey = '';
  private front = 0;
  private shake = 0;
  private busy = 0; // draw every frame until then
  private frame = 0;
  private last = 0;
  private slow = 0;
  private dpr = 1;
  private pointer: { x: number; y: number } | null = null;
  private held: { id: string; dx: number; dy: number; x: number; y: number } | null = null;
  private wish = { dx: 0, dy: 0 };
  private whole = false; // the land lies there in its present light
  /** Who stands on the land can be seen; the land itself is the painting of it until `onReady`. */
  onStanding: (() => void) | null = null;
  /** The world is there and lit. */
  onReady: (() => void) | null = null;

  constructor(private skyCanvas: [HTMLCanvasElement, HTMLCanvasElement], private canvas: HTMLCanvasElement) {
    this.painter = typeof WebGL2RenderingContext === 'undefined' ? null : makePainter(canvas);
    if (this.painter) this.dpr = this.painter.soft ? 1 : Math.min(1.75, window.devicePixelRatio || 1);
  }

  get works() { return !!this.painter; }

  size(places: Places) {
    const turned = this.places?.phone !== places.phone;
    this.places = places;
    this.skyKey = '';
    if (turned && this.painter) {
      this.worker?.terminate();
      this.land = null;
      this.lightKey = '';
      this.asked = [];
      this.next = null;
      this.live.clear();
      prepare(places.phone);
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
    this.litAt = this.litAt ? now() : 1;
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

  /** How things stand now. What was there before goes where it stands now, comes or leaves. */
  show(view: View) {
    const before = this.view;
    const t = now();
    this.view = view;
    const want = SKY[view.hour];
    if (!before) this.skies = [want, want, 0];
    else if (before.hour !== view.hour) this.skies = [this.sky(t), want, t];
    const ids = new Set(view.actors.map((a) => a.id));
    for (const a of view.actors) {
      const was = this.live.get(a.id);
      if (!was || was.gone) {
        this.live.set(a.id, { a, from: a.at, moved: 0, born: before && !a.fade ? t : -1e6, hurt: 0 });
      } else {
        if (!near(was.a.at, a.at)) { was.from = this.where(was, t); was.moved = t; }
        if (a.as === 'thing' && a.fig !== was.a.fig && !a.fade) was.hurt = Math.max(was.hurt, t - 1);
        was.a = a;
      }
    }
    for (const [id, l] of this.live) {
      if (ids.has(id) || l.gone) continue;
      if (l.a.fade === 0.55 || calm()) this.live.delete(id);
      else {
        l.gone = t;
        if (l.a.as === 'thing') this.burst(l.a.at, coloursOf(l.a.fig, 26), 1);
        else if (l.a.as === 'monster') this.burst(l.a.at, [...coloursOf(l.a.fig, 8), 0xe8e4f2, 0xcfc8e0, 0xb7aecb], 0.7);
      }
    }
    this.lightUp();
    this.wake(1000);
  }

  /** Places marked on the ground: where what you hold can go, and the way a blow takes. */
  mark(marks: Mark[]) {
    if (JSON.stringify(marks) === JSON.stringify(this.marks)) return;
    this.marks = marks;
    this.wake(200);
  }

  /** One of the figures goes with the pointer, a little off it while it hangs over something. */
  hold(id: string | null, pointer: { x: number; y: number } | null, dx = 0, dy = 0) {
    this.pointer = pointer;
    this.wish = { dx, dy };
    if (id !== this.held?.id) this.held = id && pointer ? { id, dx: 0, dy: 0, x: pointer.x, y: pointer.y } : null;
    this.wake(id ? 1e9 : 400);
  }

  /** One strikes another in its own way; without a target it swings where it stands. */
  strike(id: string, targets: string[], n = 1, blow: Blow = 'slash') {
    const by = this.live.get(id);
    const met = targets.map((k) => this.live.get(k)).find((l) => l && l !== by);
    const t = now();
    const [lasts, hits] = BLOWS[blow];
    if (by) by.act = { how: 'strike', at: t, lasts, to: met?.a.at, blow };
    if (by && met) {
      const from: P3 = [by.a.at[0], by.a.at[1] + by.a.up + 0.62, by.a.at[2] + 0.15];
      const to: P3 = [met.a.at[0], met.a.at[1] + met.a.up + 0.5, met.a.at[2] + 0.1];
      const fly = (what: string, over: Partial<Shot>) => this.shots.push({ fig: shot(what), from, to, born: t + 70, lasts: hits - 70, arc: 0.5, size: 1, spin: 0, ...over });
      if (blow === 'arrow') { fly('arrow', {}); fly('arrow', { born: t + 120, from: [from[0], from[1] + 0.12, from[2]], arc: 0.7 }); }
      if (blow === 'fire') for (const k of [0, 1, 2]) fly('fire', { born: t + 50 + k * 45, arc: 0.25 + k * 0.2, size: 1.1 - k * 0.25, spin: 500, glow: [1, 0.5, 0.15] });
      if (blow === 'snow') fly('snow', { arc: 0.9, size: 1.4, spin: 400 });
      if (blow === 'beam') for (let k = 0; k <= 12; k++) this.flashes.push({ at: mix(from, to, k / 12), born: t + 60, lasts: 240, r: 0.34, col: [0.55, 0.95, 1], a: 0.9 });
      if (blow === 'blast') this.boom(to, t + hits);
      else this.flashes.push({ at: to, born: t + hits - 20, lasts: 150, r: 0.55 + Math.min(0.5, n * 0.06), col: [1, 0.95, 0.8], a: 0.8 });
      if (blow === 'slam') { this.shake = t + hits; this.dust(met.a.at, t + hits); }
    }
    for (const k of targets) if (this.live.has(k)) this.hurt(k, n, hits);
    this.wake(lasts + 700);
  }

  /** What stands there is blown up. */
  blast(id: string) {
    const l = this.live.get(id);
    if (!l) return;
    this.boom([l.a.at[0], l.a.at[1] + 0.4, l.a.at[2] + 0.1], now());
    this.wake(1300);
  }

  private boom(at: P3, t: number) {
    this.shake = t;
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
  private dust(at: P3, t: number) {
    if (calm()) return;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.28;
      this.bits.push({ at: [at[0] + Math.cos(a) * 0.3, at[1] + 0.08, at[2] + Math.sin(a) * 0.25], v: [Math.cos(a) * 2, 0.5 + hash(i, 3) * 0.6, Math.sin(a) * 1.4], born: t, lasts: 420, size: 1.5, fig: chip(i & 1 ? 0xd8d0c0 : 0xb5ac9f), spin: 120, falls: 2 });
    }
  }

  hurt(id: string, n = 1, after = 0) {
    const l = this.live.get(id);
    if (!l) return;
    const t = now() + after;
    l.hurt = t;
    this.burst([l.a.at[0], l.a.at[1] + 0.5 + l.a.up, l.a.at[2]], coloursOf(l.a.fig, 6 + Math.min(8, n * 2)), 0.6, after);
    if (n >= 4) this.shake = t;
    this.wake(900 + after);
  }

  /** Somebody digs: the pile jumps and what it gives flies out of it. */
  dig(id: string, at: P3, gives: string[]) {
    const l = this.live.get(id);
    const t = now();
    if (l) l.act = { how: 'work', at: t, lasts: 460 };
    gives.slice(0, 8).forEach((stuff, i) => {
      const a = hash(i, 5) * 6.28;
      this.bits.push({ at: [at[0], at[1] + 0.55, at[2] + 0.2], v: [Math.cos(a) * 1.1, 3.4 + hash(i, 6), Math.sin(a) * 0.5 + 0.7], born: t + 160 + i * 45, lasts: 780, size: 0.62, fig: cubeOf(stuff), spin: 200 + 200 * hash(i, 7), falls: 8 });
    });
    this.wake(1400);
  }

  /** Fire, frost, healing: small squares that rise. */
  rise(id: string, colours: number[]) {
    const l = this.live.get(id);
    if (!l) return;
    const t = now();
    for (let i = 0; i < 12; i++) this.bits.push({ at: [l.a.at[0] + (hash(i, 1) - 0.5) * 0.7, l.a.at[1] + 0.1 + hash(i, 2) * 0.7, l.a.at[2] + 0.2], v: [0, 0.9 + hash(i, 3), 0], born: t + i * 28, lasts: 620, size: 0.9, fig: chip(colours[i % colours.length], true), spin: 90, falls: 0 });
    this.wake(1200);
  }

  /** The ground takes it, once it goes. */
  sink(id: string) {
    const l = this.live.get(id);
    if (l) l.sinks = true;
  }

  private burst(at: P3, colours: number[], force: number, after = 0) {
    if (calm()) return;
    const t = now() + after;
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
    this.busy = Math.max(ms >= 1e9 ? 0 : this.busy, now() + ms);
    if (!this.frame && this.painter) this.frame = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    this.frame = 0;
    const { painter } = this;
    if (!painter || !this.places) return;
    const t = now();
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
    const k = Math.min(1, (t - l.moved) / SLIDE);
    return k >= 1 ? l.a.at : mix(l.from, l.a.at, ease(k));
  }

  private draw(t: number): number {
    const { painter, places, view, land, canvas, dpr } = this;
    if (!painter || !places || !view) return 0;
    const wide = Math.round(places.w * dpr);
    const high = Math.round(places.h * dpr);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    const gap = t - this.last;
    this.last = t;
    this.backdrop(view, places);
    if (!land || !this.litAt) return 0;
    const { soft } = painter;
    const seen = soft ? this.lit! : view; // without a graphics card the light changes in one go, once it is worked out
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
    const quiet = soft || calm();

    for (const [id, l] of this.live) {
      const { a } = l;
      let at = this.where(l, t);
      let how = a.how;
      let { size } = a;
      let yaw = a.yaw;
      let fade = a.fade ?? 1;
      let up = a.up;
      let tip = 0;
      const squash = [...(a.squash ?? [1, 1, 1])];
      const moving = t - l.moved < SLIDE;
      if (moving && a.as !== 'thing') { how = 'walk'; up += Math.abs(Math.sin((t - l.moved) / 48)) * 0.06; }
      const age = t - l.born;
      if (age < 420) {
        const k = Math.max(0, age / 420);
        if (a.as === 'monster') up -= (1 - ease(k)) * 1.6;
        else { up += (1 - k) ** 2 * 1.1; if (k > 0.75) { const q = Math.sin((k - 0.75) * 4 * Math.PI) * 0.14; squash[1] *= 1 - q; squash[0] *= 1 + q; squash[2] *= 1 + q; } if (k < 0.2) fade = Math.min(fade, k * 5); }
      }
      if (l.gone) {
        const k = (t - l.gone) / (a.as === 'thing' ? 120 : 520);
        if (k >= 1) { this.live.delete(id); continue; }
        if (l.sinks) up -= ease(k) * 1.5;
        else if (a.as !== 'thing') tip = ease(Math.min(1, k * 1.6)) * 84;
        if (!l.sinks) fade = Math.min(fade, 1.4 - k * 1.4);
      }
      if (l.act) {
        const k = (t - l.act.at) / l.act.lasts;
        if (k >= 1) l.act = undefined;
        else {
          how = l.act.how;
          if (l.act.to) {
            const { to, blow } = l.act;
            const away = Math.hypot(to[0] - at[0], to[2] - at[2]);
            const stop = Math.max(0, 1 - 0.75 / Math.max(0.76, away));
            const meet = BLOWS[blow!][1] / l.act.lasts;
            const go = (part: number) => { at = mix(at, to, stop * part); };
            const back = ease(Math.min(1, Math.max(0, (k - meet - 0.08) / (0.92 - meet))));
            const there = k < meet ? k / meet : 1;
            switch (blow) {
              case 'arrow': case 'fire': case 'snow': case 'beam': // it stays where it is, and the shot throws it back a little
                at = [at[0] - Math.sign(to[0] - at[0]) * 0.12 * Math.sin(Math.min(1, k * 3) * Math.PI), at[1], at[2]];
                break;
              case 'charge': go(there < 0.35 ? -0.12 * Math.sin((there / 0.35) * Math.PI) : ((there - 0.35) / 0.65) ** 2 - back); break;
              case 'slam': go(there - back); up += Math.sin(there * Math.PI) * 1.15; if (k > meet && k < meet + 0.16) { squash[1] *= 0.78; squash[0] *= 1.15; } break;
              case 'swoop': go(there ** 2 - back); up += Math.sin(there * Math.PI) * 1.2 - (k > meet ? 0 : there * 0.3); break;
              case 'blink': go(k > meet * 0.5 && k < 0.78 ? 1 : 0); fade = Math.min(fade, k < meet * 0.5 ? 1 - k / (meet * 0.5) : k < meet ? 1 : k < 0.78 ? Math.max(0, 1 - (k - 0.66) / 0.12) : (k - 0.78) / 0.22); break;
              case 'blast': go(Math.min(1, there * 1.5)); if (there > 0.6) { const q = 1 + (there - 0.6) * 0.8; squash[0] *= q; squash[1] *= q; squash[2] *= q; } if (k >= meet) fade = 0; break;
              default: go(ease(there) - back); up += Math.sin(Math.min(1, k * 1.2) * Math.PI) * 0.22; if (there < 0.5) how = 'walk';
            }
          } else up += Math.abs(Math.sin(k * Math.PI * 2)) * 0.1;
        }
      }
      const since = t - l.hurt;
      const swells = l.act?.blow === 'blast' && l.act.to && Math.floor((t - l.act.at) / 60) % 2;
      const flash = swells ? 0.6 : since >= 0 && since < 130 ? 0.75 * (1 - since / 130) : 0;
      if (since >= 0 && since < 260) at = [at[0] + Math.sin(since / 18) * 0.05 * (1 - since / 260), at[1], at[2]];
      const hand = this.held?.id === id ? this.held : null;
      if (hand) {
        const p = this.pointer!;
        const e = Math.min(1, gap / 70);
        hand.dx += (this.wish.dx - hand.dx) * e;
        hand.dy += (this.wish.dy - hand.dy) * e;
        const lean = Math.max(-16, Math.min(16, (p.x - hand.x) * 0.9));
        hand.x = p.x;
        const ray = places.cam.ray(p.x + hand.dx, p.y + hand.dy);
        const { eye } = places.cam;
        const near0 = places.phone ? 0.78 : 0.8;
        const d = Math.hypot(eye[0] - a.at[0], eye[1] - a.at[1], eye[2] - a.at[2]) * near0;
        const len = Math.hypot(...ray);
        size *= near0 * 1.14;
        at = [eye[0] + (ray[0] / len) * d, eye[1] + (ray[1] / len) * d - 0.62 * size, eye[2] + (ray[2] / len) * d];
        up = 0;
        how = 'held';
        tip = -lean;
        yaw *= 1.05;
      }
      const goes = moving || age < 420 || !!l.gone || !!l.act || (since >= 0 && since < 260) || !!hand;
      const { items, blobs } = goes || a.fade === 0.55 ? stirs : still;
      if (goes) stirred = true;
      else if (items === stirs.items) ghosts += [id, a.at].join() + '|';
      else stands += [id, a.at, yaw, size, squash, a.tint, fade, how, up, numberOf(a.fig)].join() + '|';
      const float = a.fig.kind === 'float' || a.up > 0.2;
      const sways = !quiet || (soft && items === stirs.items && !calm());
      if (float && !hand && sways) up += Math.sin(s * 1.9 + a.at[0] * 3) * 0.035;
      const pose = { ...poseOf(a.fig, how, sways ? s + a.at[0] * 3 : 0) };
      if (float && pose.wingL && sways) this.beat(pose, s);
      if (tip) pose.root = { r: [pose.root?.r?.[0] ?? 0, pose.root?.r?.[1] ?? 0, tip], t: pose.root?.t };
      items.push(...a.fig.items([at[0], at[1] + up, at[2]], yaw, pose, { size, squash, tint: a.tint, flash, fade: fade < 1 ? Math.max(0, fade) : undefined }));
      if (a.shadow && !l.gone && !hand) blobs.push({ at: [at[0], at[1] + 0.012, at[2]], rx: a.shadow * (1 - Math.min(0.5, up * 0.4)), rz: a.shadow * 0.8, a: 0.52 * fade });
      if (hand) blobs.push({ at: [a.at[0], a.at[1] + 0.012, a.at[2]], rx: 0.3, rz: 0.24, a: 0.4 });
    }
    // what flies about
    this.bits = this.bits.filter((b) => t < b.born + b.lasts);
    for (const b of this.bits) {
      const k = (t - b.born) / 1000;
      if (k < 0) continue;
      const y = b.at[1] + b.v[1] * k - (b.falls * k * k) / 2;
      stirs.items.push(...b.fig.items([b.at[0] + b.v[0] * k, y, b.at[2] + b.v[2] * k], b.spin * k * 3, { root: { r: [b.spin * k * 2, 0, 0] } }, { size: b.size * Math.min(1, (b.lasts - (t - b.born)) / 180) }));
    }
    this.shots = this.shots.filter((b) => t < b.born + b.lasts);
    for (const b of this.shots) {
      const k = (t - b.born) / b.lasts;
      if (k < 0) continue;
      const p = mix(b.from, b.to, k);
      p[1] += Math.sin(k * Math.PI) * b.arc;
      const flat = Math.hypot(b.to[0] - b.from[0], b.to[2] - b.from[2]);
      const rise = b.to[1] - b.from[1] + Math.cos(k * Math.PI) * Math.PI * b.arc;
      stirs.items.push(...b.fig.items(p, (Math.atan2(b.to[0] - b.from[0], b.to[2] - b.from[2]) * 180) / Math.PI, { root: { r: [b.spin ? b.spin * k : (-Math.atan2(rise, flat) * 180) / Math.PI, 0, 0] } }, { size: b.size }));
      if (b.glow) stirs.glows.push({ at: p, r: 0.7 * b.size, col: b.glow, a: 0.7 });
    }
    this.flashes = this.flashes.filter((f) => t < f.born + f.lasts);
    for (const f of this.flashes) {
      const k = (t - f.born) / f.lasts;
      if (k >= 0) stirs.glows.push({ at: f.at, r: f.r * (0.6 + 0.4 * k), col: f.col, a: f.a * (1 - k) });
    }
    // lamps, lit squares, and who waits in the dark
    for (const [x, y, z] of view.lamps) still.glows.push({ at: [x, y, z], r: night ? 1.15 : 0.45, col: [1, 0.55, 0.2], a: night ? 0.5 : 0.32 });
    if (night) for (const { at, lane } of view.pools) {
      const { L } = places;
      pools.push({ kind: 4, at: [at[0], at[1] + 0.02, at[2]], ux: [(L.tile / U / 2) * 1.06, 0, 0], uy: [0, 0, (-L.W[lane] / U / 2) * 1.06], col: [1, 0.5, 0.18], a: soft ? 0.34 : 0.2 });
    }
    for (const q of sky.dark > 0.5 || view.fog ? view.eyes : []) {
      const at = places.square('you', q);
      const k = (q * 3 + 1) % 4;
      const blink = !quiet && Math.sin(s * 0.9 + q * 2.1) > 0.97 ? 0.1 : 1;
      still.items.push(...eyeFig(k).items([at[0] + (hash(q, 1) - 0.5) * 0.25, at[1] + 0.5 + hash(q, 2) * 0.18, at[2] - 0.05], (places.phone ? -84 : 6) + hash(q, 3) * 16, undefined, { squash: [1, blink, 1], size: places.phone ? 0.8 : 1 }));
      still.glows.push({ at: [at[0], at[1] + 0.6, at[2]], r: places.phone ? 0.34 : 0.5, col: lin(LOOKS[k][0]), a: 0.28 });
      still.blobs.push({ at: [at[0], at[1] + 0.012, at[2]], rx: places.phone ? 0.36 : 0.64, rz: 0.66, a: 0.75 });
    }
    const pulse = quiet ? 1 : 0.86 + 0.14 * Math.sin(s * 5);
    const marks = this.marks.map((m) => (m.kind === 3 ? { ...m, a: m.a * (quiet ? 1 : 0.55 + 0.45 * Math.sin(s * 9 - m.at[0] * 5)) } : { ...m, a: m.a * pulse }));

    const hit = t - this.shake;
    const cam = hit >= 0 && hit < 240 && !quiet ? { ...places.cam, VP: mat.mul(mat.move(Math.sin(hit / 13) * 0.0035 * (1 - hit / 240), Math.cos(hit / 17) * 0.006 * (1 - hit / 240), 0), places.cam.VP) } : places.cam;
    const { L } = places;
    const light = { torches, sky, cave: seen.caveLit ? 0.75 : 0 };
    const done = painter.paint(soft
      ? [{ items: [ground], ...light }, { ...still, ...light, marks: pools }, { ...stirs, ...light, marks }]
      : [{ items: [ground, ...still.items, ...stirs.items], ...light, blobs: [...still.blobs, ...stirs.blobs], glows: [...still.glows, ...stirs.glows], marks: [...pools, ...marks] }], cam, {
      keep: soft ? [`${this.litAt}`, `${stands}${JSON.stringify([pools, view.eyes])}`, stirred ? `${t}` : `${ghosts}${JSON.stringify(marks)}`] : undefined,
      shadowBox: places.phone ? { c: L.at(L.cx + 6, L.floor + 8, L.z[1] + 10), r: 6.4 } : { c: L.at(L.w / 2, L.floor + 12, L.back + 22), r: 8.2 },
      vol: { min: land.min, size: land.size }, volMix: this.litAt === 1 || soft ? 1 : ease(Math.min(1, (t - this.litAt) / 600)), time: quiet ? 0 : s, dpr, sunDir: sky.sunDir,
      caveBox: [L.x0 / U, L.x1 / U, (L.z[2] - L.back) / U, 0], caveTop: (L.H[1] - L.floor) / U,
      hz: places.phone ? [0.42, 0, 0, (-0.42 * (L.mx + L.tile * 6 + L.lane + 1)) / U] : [0, 0, -0.62, 0.093],
    });
    if (this.onStanding) { this.onStanding(); this.onStanding = null; }
    if (!done) this.busy = Math.max(this.busy, t + 60);
    else {
      this.whole = true;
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
    this.front ^= 1;
    const { w, h, phone } = places;
    const { x, y, r } = places.sun(view.station);
    const cloud = (list: number[][]) => list.map(([x, y, wide, seed]) => [x * w, y, wide, seed]);
    paintSky(this.skyCanvas[this.front], w, h, SKY[view.hour], {
      px: phone ? 3 : 4, horizon: phone ? h * 0.18 : h * 0.3, at: [x, y], r, far: phone ? 0.6 : 1,
      clouds: phone ? cloud([[0.05, 34, 110, 1], [0.64, 60, 130, 2]]) : cloud([[0.19, 38, 210, 1], [0.58, 20, 260, 2], [0.75, 86, 170, 3], [0.37, 96, 190, 4], [0.02, 24, 170, 5], [0.87, 28, 200, 7]]),
    });
    this.skyCanvas[this.front].style.opacity = '1';
    this.skyCanvas[this.front ^ 1].style.opacity = '0';
  }

  private beat(pose: Record<string, { r?: number[]; t?: number[] }>, s: number) {
    const a = Math.sin(s * 5) * 16;
    if (pose.wingL?.r) pose.wingL = { r: [pose.wingL.r[0], pose.wingL.r[1], pose.wingL.r[2] - a] };
    if (pose.wingR?.r) pose.wingR = { r: [pose.wingR.r[0], pose.wingR.r[1], pose.wingR.r[2] + a] };
  }
}
