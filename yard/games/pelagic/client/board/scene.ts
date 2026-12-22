// The fight in the water as it moves (the owner, 2026-12-21: "I want to make the mechanic something that a human will
// infer, without text, simply from how the visual elements work"): everyone swims to where the plan puts them, a kin that
// will defend swims up and throws its arm round its catch while the fish is still in the hand, a guard stops a current, the
// food jumps to the mouth that will eat it, the doomed go pale. When END TURN plays, the same things happen for good.
//
// State and motion only: what is where comes from the board (board.ts, the engine's answer) by stand.ts, what is drawn
// from draw.ts and cast.ts. Time is handed in, so a frozen page and a test step it by hand.

import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import type { OrderChoice, StrikeRef } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import type { Board, Fish, Kin } from "./board.ts";
import type { Measure, Pt, Way } from "./measure.ts";
import { TAU, along, clamp, inZone, lerp, reachX, smooth, swimway } from "./measure.ts";
import { WATER, armOf, heapAt, late, quick } from "./skin-paint.ts";
import type { Size } from "./size.ts";
import type { LaneWay, Spots } from "./stand.ts";
import { MAREN, attackers, atTable, crowded, fishSize, guardSpot, homes, hunterSize, kinSize, laneWays, postOf, shelter, station } from "./stand.ts";

/** The fish in the hand: where it is and the order it would take there. `stuck`: carried by a click, not a press. */
export type Hand = { readonly id: number; x: number; y: number; order: OrderChoice; side: 1 | -1; no: number; readonly since: number; readonly touch: boolean; readonly stuck: boolean };

type Pose = "tense" | "reach" | "coil" | "strike" | "hit" | "leave" | "dead" | "sleep";
type Goal = { x: number; y: number; rot: number; s: number; f: number; w: number; z: number; up: number; fade: number; beside: boolean } & Record<Pose, number>;

const still = (x: number, y: number): Goal => ({ x, y, rot: 0, s: 1, f: 1, w: 9, z: 3, up: 0, fade: 1, beside: false, tense: 0, reach: 0, coil: 0, strike: 0, hit: 0, leave: 0, dead: 0, sleep: 0 });

/** A value that follows its target like something in water: `w` how fast, `z` how damped (1 does not overshoot). */
type Moving = { v: Record<string, number> };
function follow<T extends Moving>(o: T, key: keyof T & string, to: number, w: number, dt: number, z = 1): void {
  const at = o as unknown as Record<string, number>;
  let x = at[key]!;
  let u = o.v[key] ?? 0;
  for (let left = dt; left > 0; left -= 0.012) {
    const h = Math.min(left, 0.012);
    u += (w * w * (to - x) - 2 * z * w * u) * h;
    x += u * h;
  }
  at[key] = x;
  o.v[key] = u;
}

export class Actor implements Moving {
  readonly id: FigureId;
  art: string;
  readonly side: "hers" | "hunt";
  size: Size;
  x: number;
  y: number;
  rot = 0;
  s = 1;
  f: number;
  tense = 0;
  reach = 0;
  coil = 0;
  strike = 0;
  hit = 0;
  leave = 0;
  dead = 0;
  sleep = 0;
  roll = 0;
  fresh = 0;
  fade = 1;
  up = 0;
  swell = 0;
  shake = 0;
  beside = 0;
  beat: number;
  readonly seed: number;
  gone = false;
  v: Record<string, number> = {};
  goal: Goal;
  play: Partial<Goal> | null = null;
  tween: { readonly x: number; readonly y: number; readonly rot: number; readonly to: { readonly x: number; readonly y: number; readonly rot?: number }; readonly at: number; readonly secs: number; readonly ease: (t: number) => number } | null = null;

  constructor(id: FigureId, art: string, side: "hers" | "hunt", size: Size, x: number, y: number, seed: number) {
    this.id = id;
    this.art = art;
    this.side = side;
    this.size = size;
    this.x = x;
    this.y = y;
    this.f = side === "hers" ? 1 : -1;
    this.seed = seed * TAU;
    this.beat = seed * 12;
    this.goal = still(x, y);
  }
  get w(): number { return this.size.w * this.s; }
  get h(): number { return this.size.h * this.s; }
}

export type Rope = Moving & { readonly kin: number; fish: number; t: number; on: boolean; wave: number; phase: number; taut: number; ring: number; snap: number; bend: number; at: number; back: boolean; from: Pt | null; tip: Pt | null; w: number };
export type LaneNow = Moving & { way: LaneWay; open: number; stop: number; past: number; surge: number; live: boolean; guarded: boolean; ink: number };
export type RunNow = Moving & { open: number; n: number; free: boolean; way: Way | null; end: Pt | null; from: number | null };
export type Place = Moving & { key: string; order: OrderChoice["kind"]; cx: number; cy: number; rx: number; ry: number; square: number; ok: boolean; over: boolean; lit: number; on: number };
export type Pearl = Moving & { x: number; y: number; r: number; readonly i: number; alpha: number; w: number; gone: boolean };
export type Bit = { readonly kind: "spark" | "bubble" | "ring"; x: number; y: number; vx: number; vy: number; readonly r: number; readonly life: number; age: number; readonly col?: string };
export type Drop = { readonly x: number; readonly y: number; readonly s: string; readonly good: boolean; age: number };

type Timer = { readonly at: number; readonly run: () => void };

const ofFish = (id: FigureId): number | null => (id.startsWith("f") ? Number(id.slice(1)) : null);
const ofFoe = (id: FigureId): number | null => (id.startsWith("e") ? Number(id.slice(1)) : null);
const sameKind = (a: OrderChoice, k: OrderChoice["kind"]): boolean => a.kind === k;

export class Scene {
  board: Board;
  m: Measure;
  spots: Spots;
  hand: Hand | null = null;
  hover: number | null = null;
  /** Which orders a fish may take now, by its id: asked of the page's legal ways. */
  may: (fish: number, order: OrderChoice) => boolean = () => false;
  /** Everything stands still but by its own tweens: motion off, or a frozen page. */
  calm = false;
  clock = 0;
  readonly actors = new Map<FigureId, Actor>();
  readonly lanes = new Map<StrikeRef, LaneNow>();
  readonly ropes = new Map<number, Rope>();
  readonly runs = new Map<number, RunNow>();
  readonly places = new Map<string, Place>();
  pearls: Pearl[] = [];
  bits: Bit[] = [];
  drops: Drop[] = [];
  lineup: number[] = [];
  /** What has already played out this turn. */
  readonly past = { attack: false, hunt: false, met: new Set<number>(), struck: new Set<number>(), fed: new Set<FigureId>(), tended: new Set<number>(), dead: new Set<FigureId>() };
  readonly mood: Moving & { hold: number; down: number; quake: number; dusk: number; moved: number; heap: number; two: boolean } = { v: {}, hold: 0, down: 0, quake: 0, dusk: 0, moved: 0, heap: 0, two: false };
  readonly nudge: { id: number | null; k: number; met: Pt | null } = { id: null, k: 0, met: null };
  /** When a hand was last on the stage; a new player's first turn stirs a fish if none comes. */
  touched = 0;
  begun = 0;
  private timers: Timer[] = [];
  private made = 0;
  private seeds = 0;
  private key = "";
  /** Where a card was let go, so the fish it brings swims from there. */
  enterFrom: Pt | null = null;

  constructor(board: Board, m: Measure, spots: Spots) {
    this.board = board;
    this.m = m;
    this.spots = spots;
    this.set(board, true);
  }

  private rand(): number {
    this.seeds = (this.seeds * 1103515245 + 12345) & 0x7fffffff;
    return this.seeds / 0x7fffffff;
  }

  // ---- the board changes ---------------------------------------------------------------------------------------------------

  /** Whether a fish still wears the bubble it came in: until it may be sent, and off it where it stands guard, which it may (a stranger took it there for a shield, 2026-12-22). */
  private bubbled(id: FigureId): boolean {
    const f = ofFish(id);
    const fish = f === null ? undefined : this.fish(f);
    return fish !== undefined && fish.fresh && (this.hand?.id === fish.id || fish.order.kind !== "g");
  }

  /** Takes a new board: who has come swims in, who has gone is let go of; a new turn is a clean one. `first`: a fresh stage. */
  set(board: Board, first = false): void {
    const was = this.board;
    const key = `${board.key}/${board.turn}/${board.playing ? "" : "p"}`;
    const turned = first || board.key !== was.key || board.turn !== was.turn || (was.playing && !board.playing);
    this.board = board;
    if (first || board.key !== was.key) {
      this.actors.clear();
      this.ropes.clear();
      this.lanes.clear();
      this.runs.clear();
      this.pearls = [];
      this.bits = [];
      this.drops = [];
      this.timers = [];
      this.lineup = [];
      this.begun = this.clock;
    }
    if (turned) {
      this.past.attack = false;
      this.past.hunt = false;
      for (const s of [this.past.met, this.past.struck, this.past.fed, this.past.tended, this.past.dead]) s.clear();
      this.timers = [];
      for (const a of this.actors.values()) {
        a.play = null;
        a.tween = null;
      }
      this.touched = this.clock;
    }
    this.key = key;
    this.sync(first || board.key !== was.key);
  }

  private sync(fresh: boolean): void {
    const { board: b, m } = this;
    const at = homes(b.kin, m);
    const add = (id: FigureId, art: string, side: "hers" | "hunt", size: Size, to: Pt, from: Pt): Actor => {
      const was = this.actors.get(id);
      // One that died in the turn that plays stays gone, however often the page draws the turn again.
      if (was !== undefined && was.art === art && (!was.gone || b.playing)) {
        was.size = size;
        return was;
      }
      const p = fresh || this.calm ? to : from;
      const a = new Actor(id, art, side, size, p.x, p.y, (this.actors.size * 0.618034 + 0.13) % 1);
      this.actors.set(id, a);
      return a;
    };
    add("hero", "maren", "hers", MAREN(), m.maren, m.maren);
    if (b.hunter !== null) add(b.hunter.fig, b.hunter.art, "hunt", hunterSize(b), m.hunter, { x: m.W + 260, y: m.hunter.y });
    b.fish.forEach((f, i) => {
      const spot = shelter(i, b.fish.length, m);
      const isNew = !this.actors.has(f.fig);
      const a = add(f.fig, f.art, "hers", fishSize(f), spot, this.enterFrom ?? { x: 120, y: m.H + 90 });
      if (isNew) {
        a.fresh = f.fresh ? 1 : 0;
        this.enterFrom = null;
      }
    });
    b.kin.forEach((k) => {
      const h = at.get(k.uid)!;
      const isNew = !this.actors.has(k.fig);
      const a = add(k.fig, k.art, "hunt", kinSize(k), h, { x: m.W + 140, y: h.y });
      if (isNew && k.tapped) {
        a.sleep = 1;
        a.rot = Math.PI / 2;
      }
    });
    const here = new Set<FigureId>(["hero", ...(b.hunter === null ? [] : [b.hunter.fig]), ...b.fish.map((f) => f.fig), ...b.kin.map((k) => k.fig)]);
    if (!b.playing) for (const id of [...this.actors.keys()]) if (!here.has(id)) this.actors.delete(id);
    // The food as it lies.
    const n = b.food.now;
    const live = this.pearls.filter((p) => !p.gone);
    if (!b.playing) {
      for (let i = live.length; i < n; i++) {
        const p = heapAt(i, n, 11);
        this.pearls.push({ v: {}, x: m.food.x + p.x, y: m.food.y + p.y - (fresh ? 0 : 60), r: fresh ? 11 : 1, i: this.made++, alpha: 1, w: 7, gone: false });
      }
      for (const p of live.slice(n)) p.gone = true;
    }
  }

  measure(m: Measure): void {
    const sx = m.W / this.m.W;
    const sy = m.H / this.m.H;
    this.m = m;
    for (const a of this.actors.values()) {
      a.x *= sx;
      a.y *= sy;
      a.tween = null;
    }
    for (const p of this.pearls) {
      p.x *= sx;
      p.y *= sy;
    }
    this.lanes.clear();
  }

  // ---- time ----------------------------------------------------------------------------------------------------------------

  /** Runs `run` in `secs` of the stage's own time. */
  private after(secs: number, run: () => void): void {
    this.timers.push({ at: this.clock + secs, run });
  }

  /** A moment on. */
  step(dt: number): void {
    this.clock += dt;
    const due = this.timers.filter((t) => t.at <= this.clock).sort((a, b) => a.at - b.at);
    this.timers = this.timers.filter((t) => t.at > this.clock);
    for (const t of due) t.run();
    this.direct();
    this.swim(dt);
    this.flow(dt);
  }

  /** Everyone where they belong at once: motion off, a frozen page, a skip. */
  settle(): void {
    for (const t of this.timers.splice(0).sort((a, b) => a.at - b.at)) t.run();
    this.timers = [];
    for (let i = 0; i < 3; i++) {
      this.direct();
      for (const a of this.actors.values()) {
        const g = a.play === null ? a.goal : { ...a.goal, ...a.play };
        a.tween = null;
        a.v = {};
        Object.assign(a, { x: g.x, y: g.y, rot: g.rot, s: g.s, f: g.f, up: g.up, coil: g.coil, strike: g.strike, hit: g.hit, leave: g.leave, tense: g.tense, reach: g.reach, dead: g.dead, sleep: g.sleep, roll: g.dead > 0 && a.side === "hers" ? 1 : 0, fade: a.gone ? 0 : g.fade, swell: 0, shake: 0, beside: g.beside ? 1 : 0 });
        a.fresh = this.bubbled(a.id) && !a.gone ? 1 : 0;
      }
      this.flow(2);
      this.flow(2);
    }
    this.bits = [];
    this.drops = [];
    this.mood.quake = 0;
  }

  /** Whether anything but the idle breath is under way. */
  moving(): boolean {
    if (this.timers.length > 0 || this.hand !== null || this.drops.length > 0) return true;
    for (const a of this.actors.values()) if (a.tween !== null || a.play !== null || (!a.gone && Math.hypot(a.x - a.goal.x, a.y - a.goal.y) > 14)) return true;
    for (const r of this.ropes.values()) if (!r.on) return true;
    return false;
  }

  /** Whether each figure of the board stands near its place. */
  placed(): boolean {
    for (const a of this.actors.values()) if (!a.gone && Math.hypot(a.x - a.goal.x, a.y - a.goal.y) > 26) return false;
    return true;
  }

  fish = (id: number): Fish | undefined => this.board.fish.find((f) => f.id === id);
  kin = (uid: number): Kin | undefined => this.board.kin.find((k) => k.uid === uid);
  actor = (id: FigureId): Actor | undefined => this.actors.get(id);

  private glide(a: Actor, to: { x: number; y: number; rot?: number }, secs: number, ease: (t: number) => number = (t) => t * t * (3 - 2 * t)): void {
    if (this.calm) {
      Object.assign(a, to);
      return;
    }
    a.tween = { x: a.x, y: a.y, rot: a.rot, to, at: this.clock, secs: Math.max(0.01, secs), ease };
  }

  private burst(x: number, y: number, col: string, n = 14, v = 260): void {
    if (this.calm) return;
    for (let i = 0; i < n; i++) {
      const t = this.rand() * TAU;
      const s = v * (0.4 + 0.8 * this.rand());
      this.bits.push({ kind: "spark", x, y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, r: 4.5, life: 0.4 + 0.2 * this.rand(), age: 0, col });
    }
  }
  private fizz(x: number, y: number, n = 8): void {
    if (this.calm) return;
    for (let i = 0; i < n; i++) this.bits.push({ kind: "bubble", x: x + (this.rand() - 0.5) * 40, y: y + (this.rand() - 0.5) * 26, vx: (this.rand() - 0.5) * 60, vy: -40 - 60 * this.rand(), r: 2.5 + 4 * this.rand(), life: 1.2, age: 0 });
  }
  private drop(x: number, y: number, n: number, good: boolean): void {
    this.drops.push({ x, y, s: `−${n}`, good, age: 0 });
  }

  // ---- what happens for good: the turn's beats ---------------------------------------------------------------------------------

  /** A beat of the replay, `secs` long at the speed it plays. */
  play(b: Beat, secs: number): void {
    switch (b.beat) {
      case "own":
        this.own(b, secs);
        return;
      case "attack": {
        const a = this.actor(b.who);
        if (a === undefined) return;
        a.play = { coil: 1 };
        this.after(Math.max(0.05, secs * 0.6), () => (a.play = { strike: 1 }));
        this.after(secs + 0.24, () => (a.play = null));
        return;
      }
      case "hit": {
        const a = this.actor(b.who);
        if (a === undefined) return;
        this.thrown(a, a.side === "hers" ? -1 : 1);
        this.burst(a.x + a.f * a.w * 0.2, a.y, WATER.flash, 10 + 2 * Math.min(10, b.amount), 300);
        this.mood.quake = Math.max(this.mood.quake, 0.25 + Math.min(0.6, b.amount * 0.06));
        return;
      }
      case "defeat":
        this.die(b.who, b.how === "flee");
        return;
      case "guard":
      case "heal":
      case "status": {
        const a = this.actor(b.who);
        if (a !== undefined) a.swell = 0.14;
        return;
      }
      case "pose": {
        const a = this.actor(b.who);
        if (a !== undefined && b.who === FIG.hero) {
          a.play = { coil: 0.5 };
          this.after(0.16, () => (a.play = { strike: 0.7 }));
          this.after(0.4, () => (a.play = null));
        }
        return;
      }
      default:
        return;
    }
  }

  private own(b: Extract<Beat, { readonly beat: "own" }>, secs: number): void {
    const a = this.actor(b.who);
    if (a === undefined) return;
    const at = b.to === undefined ? undefined : this.actor(b.to);
    const n = b.n ?? 0;
    const { m } = this;
    switch (b.move) {
      case "eat": {
        if (!this.past.fed.has(b.who)) {
          const mine = this.claimed(b.who);
          mine.forEach((p, i) => this.after(this.calm ? 0 : i * 0.09, () => {
            p.gone = true;
            p.alpha = 0.9;
            a.swell = 0.17;
            this.fizz(p.x, p.y, 2);
          }));
        } else for (let i = 0; i < n; i++) { const p = this.pearls.find((q) => !q.gone); if (p !== undefined) p.gone = true; }
        this.past.fed.add(b.who);
        a.play = { strike: 0.7 };
        this.after(Math.min(0.2, secs), () => (a.play = null));
        return;
      }
      case "lunge": {
        const kin = b.to === undefined ? null : ofFoe(b.to);
        const id = ofFish(b.who);
        if (at === undefined || id === null) return;
        const held = kin !== null && kin !== this.board.hunter?.uid;
        a.play = { coil: 1 };
        this.glide(a, { x: a.x - 24, y: a.y }, secs * 0.42);
        const M = { x: lerp(a.x, at.x, 0.6), y: lerp(a.y, at.y, 0.6) };
        this.after(secs * 0.42, () => {
          a.play = { strike: 1, coil: 0 };
          if (held) {
            at.play = { strike: 1 };
            this.glide(a, { x: M.x - 60, y: M.y }, secs * 0.56, quick);
            this.glide(at, { x: M.x + 64, y: M.y }, secs * 0.56, quick);
          } else {
            const run = this.runs.get(id)?.end ?? { x: m.hunter.x - at.w * 0.42, y: m.hunter.y + 14 };
            this.glide(a, { x: run.x - 48, y: run.y, rot: 0 }, secs * 0.56, quick);
          }
        });
        return;
      }
      case "land": {
        const id = ofFish(b.who);
        if (id === null || at === undefined) return;
        const kin = ofFoe(at.id)!;
        if (kin !== this.board.hunter?.uid) {
          this.ropes.delete(kin);
          this.past.met.add(kin);
          this.burst((a.x + at.x) / 2, (a.y + at.y) / 2, WATER.flash, 16, 320);
          this.fizz((a.x + at.x) / 2, (a.y + at.y) / 2);
          this.mood.quake = Math.max(this.mood.quake, 0.4);
          this.thrown(a, -1);
          this.thrown(at, 1);
        } else {
          this.past.met.add(-id);
          if (n > 0) this.wound(at, a.x + 60, a.y - 22, n, false);
          this.after(0.12, () => (a.play = null));
        }
        return;
      }
      case "die":
      case "fell":
        this.die(b.who, false);
        return;
      case "shed":
        this.after(this.calm ? 0 : 0.46, () => this.shed(a.x, a.y, n));
        return;
      case "hunt":
        this.past.hunt = true;
        this.past.attack = true;
        return;
      case "tend": {
        const id = ofFish(b.who);
        if (id !== null) this.past.tended.add(id);
        for (let i = 0; i < n; i++) this.after(this.calm ? 0 : i * 0.1, () => {
          a.swell = -0.12;
          this.shed(a.x, a.y - 6, 1);
        });
        return;
      }
      case "wind": {
        // It goes home first if it has been away defending, draws back, then the blow runs down its lane.
        const uid = ofFoe(b.who);
        const l = [...this.lanes.values()].find((q) => q.way.lane.foe === uid);
        const home = { x: a.goal.x, y: a.goal.y };
        const far = Math.hypot(a.x - home.x, a.y - home.y) > 40;
        if (far) this.glide(a, home, secs * 0.36);
        this.after(far ? secs * 0.36 : 0, () => {
          a.play = { coil: 1, strike: 0 };
          this.glide(a, { x: a.x + 28, y: a.y - 4 }, secs * 0.24);
        });
        this.after(secs * (far ? 0.6 : 0.36), () => {
          a.play = { strike: 1, coil: 0 };
          if (l === undefined) return;
          const land = clamp(l.stop, 60, l.way.way.len);
          const end = along(l.way.way, land);
          const t0 = this.clock;
          const run = secs * (far ? 0.38 : 0.5);
          l.surge = 0;
          const tick = (): void => {
            const u = clamp((this.clock - t0) / run);
            l.surge = land * u * u;
            if (u < 1) this.after(0.012, tick);
          };
          tick();
          if (uid === this.board.hunter?.uid) this.glide(a, { x: a.x - 130, y: a.y + 38, rot: -0.12 }, run, quick);
          else this.glide(a, { x: end.x + a.w * 0.62, y: end.y, rot: Math.atan2(-end.dy, -end.dx) }, run, quick);
        });
        return;
      }
      case "struck": {
        // `who` takes `n` of the strike `to` throws: a guard before her, or Maren herself.
        const uid = b.to === undefined ? null : ofFoe(b.to);
        const l = [...this.lanes.values()].find((q) => q.way.lane.foe === uid);
        if (l !== undefined) l.surge = -1;
        if (b.who === FIG.hero) {
          const end = l === undefined ? { x: m.maren.x + 120, y: m.maren.y } : along(l.way.way, l.way.way.len);
          if (n > 0) this.wound(a, end.x + 26, end.y - 22, n, true);
        } else {
          this.burst(a.x + a.w * 0.4, a.y, WATER.flash, 10);
          this.mood.quake = Math.max(this.mood.quake, 0.3);
          this.thrown(a, -0.8);
          if (at !== undefined && uid !== this.board.hunter?.uid) this.thrown(at, 1);
        }
        return;
      }
      case "home": {
        const uid = ofFoe(b.who);
        if (uid !== null) this.past.struck.add(uid);
        a.play = null;
        if (!a.gone) this.glide(a, { x: a.goal.x, y: a.goal.y }, Math.max(0.12, secs));
        return;
      }
      case "over": {
        const uid = ofFoe(b.who);
        if (uid !== null) this.past.struck.add(uid);
        return;
      }
      case "grow":
        a.swell = 0.26;
        this.fizz(a.x, a.y, 14);
        return;
      default:
        return;
    }
  }

  /** A blow on a life: the number flies, the body is thrown, the water shakes. */
  private wound(a: Actor, x: number, y: number, n: number, hers: boolean): void {
    this.drop(x, y, n, !hers);
    this.burst(x, y, hers ? WATER.hers : WATER.theirs, 12 + n * 2, 320);
    this.mood.quake = Math.max(this.mood.quake, 0.3 + Math.min(1, n * 0.1));
    this.thrown(a, hers ? -0.5 : 0.7);
  }

  private thrown(a: Actor, dir: number): void {
    a.play = { ...(a.play ?? {}), hit: 1 };
    a.shake = this.calm ? 0 : 1;
    if (!this.calm) a.v["x"] = 620 * dir;
    a.tween = null;
    this.after(0.17, () => (a.play = a.gone ? a.play : null));
  }

  /** The dead turn over, sink, and are food. */
  private die(id: FigureId, flees: boolean): void {
    const a = this.actor(id);
    if (a === undefined || a.gone || this.past.dead.has(id)) return;
    this.past.dead.add(id);
    if (flees || id === this.board.hunter?.fig) {
      a.play = { dead: flees ? 0 : 1, leave: flees ? 0 : 1, f: flees ? 1 : -1, tense: 0, reach: 0, hit: 0 };
      this.glide(a, { x: this.m.W + 420, y: a.y - (flees ? 0 : 60) }, 0.9, quick);
      this.after(0.9, () => (a.gone = true));
      return;
    }
    a.play = { dead: 1, fade: 1, tense: 0, reach: 0, hit: 0 };
    this.fizz(a.x, a.y, 6);
    this.glide(a, { x: lerp(a.x, this.m.food.x, 0.2), y: this.m.food.y - 34, rot: a.rot + (a.side === "hers" ? -0.3 : -0.6) }, 0.46, quick);
    this.after(this.calm ? 0 : 0.46, () => {
      a.gone = true;
      this.fizz(a.x, a.y, 9);
    });
  }

  /** `n` food into the water at a place, to fall on the heap. */
  shed(x: number, y: number, n: number): void {
    for (let j = 0; j < n; j++) this.pearls.push({ v: {}, x: x + (j - (n - 1) / 2) * 20, y: y + 8, r: 2, i: this.made++, alpha: 1, w: 6, gone: false });
  }

  // ---- where everyone should be --------------------------------------------------------------------------------------------------

  /** A foe has eaten or grown: it is bigger for it. */
  private big = (n: number): number => 1 + 0.04 * Math.min(6, n);

  private direct(): void {
    const { board: b, m, hand, past } = this;
    const at = homes(b.kin, m);
    const ways = laneWays(b.lanes, at, m, hunterSize(b));
    for (const [ref, way] of ways) {
      const was = this.lanes.get(ref);
      if (was === undefined) this.lanes.set(ref, { v: {}, way, open: 0, stop: way.way.len, past: 0, surge: -1, live: false, guarded: false, ink: 0 });
      else was.way = way;
    }
    for (const [ref, l] of this.lanes) if (!ways.has(ref) && (l.open < 0.03 || this.calm)) this.lanes.delete(ref);

    // The line of defenders keeps its order while a fish is moved about; it untangles when the fish rests or is let go.
    const holdOf = new Map<number, number>();
    const heldBy = new Map<number, number>();
    if (!past.attack) for (const k of b.kin) if (k.holds !== null && !past.met.has(k.uid)) {
      holdOf.set(k.uid, k.holds.fish);
      heldBy.set(k.holds.fish, k.uid);
    }
    const pack = b.fish.filter((f) => sameKind(f.order, "s"));
    const packed = attackers(pack, this.spots, m, hand?.id ?? null);
    const yOf = (fish: number): number => (hand?.id === fish ? hand.y : (packed.get(fish)?.y ?? this.actor(FIG.follower(fish))?.y ?? 0));
    const line = this.lineup.filter((k) => holdOf.has(k));
    for (const k of holdOf.keys()) if (!line.includes(k)) {
      const y = yOf(holdOf.get(k)!);
      const i = line.findIndex((o) => yOf(holdOf.get(o)!) > y);
      line.splice(i < 0 ? line.length : i, 0, k);
    }
    const lifted = hand === null ? undefined : this.actor(FIG.follower(hand.id));
    if (lifted !== undefined && Math.hypot(lifted.v["x"] ?? 0, lifted.v["y"] ?? 0) > 60) this.mood.moved = this.clock;
    const rested = hand === null || (this.clock - this.mood.moved > 0.32 && this.clock - hand.since > 0.6);
    // Two change places only when their catches are plainly the other way up, or a bobbing fish would have them swap for ever.
    if (!b.playing && rested) for (let i = 0; i + 1 < line.length; i++) if (yOf(holdOf.get(line[i]!)!) > yOf(holdOf.get(line[i + 1]!)!) + 18) [line[i], line[i + 1]] = [line[i + 1]!, line[i]!];
    this.lineup = line;

    const waiting = b.fish.filter((f) => sameKind(f.order, "w") && f.id !== hand?.id && f.pulled === null);
    const table = atTable(b.fish, this.spots, m);
    // On a fight's first turn, if no hand comes, a waiting fish stirs toward where it could go: the top one up to the
    // attack zone, or the bottom one out to the lanes where all have just come, so none swims over another's numbers.
    const stirs = waiting.find((f) => !f.fresh) ?? waiting.at(-1);
    const idle = b.planning && hand === null && b.turn === 1 && this.hover === null && !this.calm && b.fish.every((f) => sameKind(f.order, "w")) ? this.clock - this.touched - 2.4 : -1;
    // Reached for as it stirs, it stays where the pointer met it: it never slips out from under a hand that comes for it.
    if (this.nudge.id === null || this.nudge.id !== this.hover || hand !== null || !b.planning) {
      Object.assign(this.nudge, { id: null, k: 0, met: null });
    } else {
      const a = this.actor(FIG.follower(this.nudge.id));
      this.nudge.met ??= a === undefined ? null : { x: a.x, y: a.y };
    }
    if (idle > 0 && stirs !== undefined) {
      this.nudge.id = stirs.id;
      this.nudge.k = Math.sin(Math.PI * smooth(0, 2.2, idle % 3.6)) ** 1.2;
    }
    const mouth = { x: m.hunter.x - 120, y: m.hunter.y + 26 };

    for (const f of b.fish) {
      const c = this.actor(f.fig);
      if (c === undefined) continue;
      const mine = hand?.id === f.id;
      const doomed = f.dies !== null;
      const g = { ...still(c.x, c.y), dead: doomed ? 1 : 0 };
      const kind = f.order.kind;
      const post = mine ? null : postOf(b, f);
      if (kind === "w" && !mine && post === null) {
        Object.assign(g, shelter(waiting.indexOf(f), waiting.length, m), { s: 0.88, z: 1, w: 7 });
        if (this.hover === f.id && b.planning) {
          g.s = 0.98;
          g.x += 8;
        }
        if (this.nudge.id === f.id) {
          const { k } = this.nudge;
          const to = f.fresh ? { x: 520, y: m.maren.y + 150 } : { x: 268, y: m.zone.b - 34 };
          g.s += 0.1 * k;
          // On a phone it only leans that way: a finger gives no sign that it comes, and must find it where it was seen.
          const far = m.phone ? 0.34 : 0.88;
          g.x = lerp(g.x, to.x, far * k);
          g.y = lerp(g.y, to.y, far * k);
          g.rot = (f.fresh ? 0 : -0.24) * k;
          if (this.nudge.met !== null) Object.assign(g, this.nudge.met);
          if (k > 0.25) g.z = 5;
        }
      }
      if (kind === "s") {
        Object.assign(g, mine ? {} : (packed.get(f.id) ?? inZone(m, { x: 0.5, y: 0.5 })), { z: 4, tense: 1 });
        const by = heldBy.get(f.id);
        const toward = by === undefined ? mouth : (this.actor(FIG.foe(by)) ?? mouth);
        g.rot = clamp(Math.atan2(toward.y - c.y, toward.x - c.x), -0.5, 0.5) * 0.8 + 0.06;
        // It strains at the line, or is eager to be off.
        if (!mine && !this.calm) g.x += by !== undefined ? 5 * Math.max(0, Math.sin(this.clock * 5 + c.seed)) ** 3 : 7 * Math.max(0, Math.sin(this.clock * 3.4 + c.seed));
        g.beside = pack.length > 3;
      }
      if (post !== null) {
        const l = this.lanes.get(post.ref);
        if (l !== undefined) {
          const s = guardSpot(l.way, post.j, post.n, m);
          Object.assign(g, { x: s.x, y: s.y, rot: s.rot, z: 3, s: 1.05, tense: l.way.lane.comes ? 1 : 0, beside: this.lanes.size > 1 || post.n > 1 });
        }
      }
      if (kind === "e" || kind === "t") {
        const s = table.get(f.id);
        if (s !== undefined) {
          Object.assign(g, mine ? {} : { x: s.x, y: s.y }, { f: kind === "e" ? -s.side : 1, z: 6 });
          const peck = this.calm ? 0 : 0.1 * Math.sin(this.clock * 4.4 + c.seed);
          g.rot = kind === "e" ? (mine ? (c.x < m.food.x ? 1 : -1) : -s.side) * (0.52 + peck) : (this.calm ? 0 : 0.1 * Math.sin(this.clock * 2 + c.seed));
          if (mine) g.f = c.x < m.food.x ? 1 : -1;
          if (!mine && kind === "t") g.y -= 14;
        }
      }
      if (mine && hand !== null) {
        const by = heldBy.get(f.id);
        const k = by === undefined ? undefined : this.actor(FIG.foe(by));
        g.x = hand.x;
        g.y = hand.y;
        // Over the two green buttons it hangs above the one it would be let go on, so its picture is read (a stranger could not, 2026-12-22).
        if (this.mood.two && (kind === "e" || kind === "t")) {
          g.y -= 66 * clamp(this.mood.down);
          g.beside = true;
        }
        g.w = 62;
        g.z = 9;
        g.up = 1;
        g.s = kind === "w" ? 1 : 1.12;
        if (k !== undefined && this.ropes.get(by!)?.on === true) {
          const d = Math.hypot(k.x - g.x, k.y - g.y) || 1;
          g.x += ((k.x - g.x) / d) * Math.min(16, d * 0.03);
          g.y += ((k.y - g.y) / d) * Math.min(16, d * 0.03);
        }
        if (kind === "w") {
          const v = c.v["x"] ?? 0;
          g.f = v < -260 ? -1 : v > 120 ? 1 : c.goal.f;
          g.rot = clamp((c.v["y"] ?? 0) / 2600, -0.4, 0.4) * (g.f < 0 ? -1 : 1);
        }
        if (hand.no > 0) g.rot += 0.16 * Math.sin(this.clock * 17) * hand.no;
      } else if (doomed) {
        if (!this.calm) g.y += 4 * Math.sin(this.clock * 1.7 + c.seed);
        g.rot = g.rot * 0.4 + (this.calm ? 0.1 : 0.16 * Math.sin(this.clock * 1.1 + c.seed));
        g.tense = 0;
      }
      if (doomed && mine) {
        g.tense = 0;
        g.rot = 0.12 * Math.sin(this.clock * 2);
      }
      if (f.tapped && !b.playing) {
        g.sleep = 1;
        g.rot = Math.PI / 2;
      }
      if (f.ate > 0 && !past.fed.has(f.fig)) g.s *= 1 + 0.05 * Math.min(4, f.ate);
      g.s *= this.big(f.view.bites);
      c.goal = g;
    }

    const spread = crowded(pack.length - (pack.some((f) => f.id === hand?.id) ? 1 : 0), line.length);
    const strikers = b.kin.filter((k) => k.does === "strike" || k.does === "hidden").length;
    for (const k of b.kin) {
      const c = this.actor(k.fig);
      const h = at.get(k.uid);
      if (c === undefined || h === undefined) continue;
      const doomed = k.dies !== null;
      const holding = holdOf.get(k.uid);
      const spent = past.struck.has(k.uid) || (k.does === "eat" && past.fed.has(k.fig));
      const g = { ...still(h.x, h.y), f: -1, dead: doomed ? 1 : 0, w: 8, z: 2 };
      const sway = (hz: number, by: number): number => (this.calm ? 0 : by * Math.sin(this.clock * hz + c.seed));
      if ((k.tapped && !past.hunt) || (spent && !doomed)) {
        g.rot = Math.PI / 2;
        g.sleep = 1;
        g.s = strikers > 3 && k.does === "strike" ? 0.72 : 0.94;
        g.beside = strikers > 3 && k.does === "strike";
        g.dead = 0;
        if (spent) g.x += 20;
      } else if (holding !== undefined) {
        const f = this.actor(FIG.follower(holding));
        const i = line.indexOf(k.uid);
        const row = !spread ? null : hand?.id === holding ? hand.y : (packed.get(holding)?.y ?? null);
        const s = station(i, line.length, m, row);
        Object.assign(g, s, { w: 10.5, z: 4, reach: 1, beside: spread && line.length > 1 });
        if (f !== undefined) {
          g.rot = armOf(k.art) === "thread" ? 0 : -clamp(Math.atan2(f.y - s.y, s.x - f.x), -0.45, 0.45) * 0.85;
          if (this.ropes.get(k.uid)?.on === true) {
            const d = Math.hypot(f.x - s.x, f.y - s.y) || 1;
            const tug = clamp((d - 330) / 500) * 18;
            g.x += ((f.x - s.x) / d) * tug;
            g.y += ((f.y - s.y) / d) * tug;
          }
        }
      } else if (k.does === "strike" || k.does === "hidden") {
        const p = this.lanes.get(k.uid)?.way.way.pts[0];
        g.rot = p === undefined ? 0 : Math.atan2(-p.dy, -p.dx) * 0.8;
        g.tense = 1;
        g.beside = this.lanes.size > 4;
        g.x += sway(3.1, 4);
      } else if (k.does === "eat") g.rot = -0.5 - (this.calm ? 0 : 0.08 * Math.sin(this.clock * 4 + c.seed));
      else if (k.grabbed) g.rot = -0.12 + sway(2.4, 0.05);
      // Whoever could still defend watches the fish in the hand.
      if (hand !== null && k.view.canBlock && holding === undefined && !doomed && k.does !== "strike" && this.fish(hand.id)?.fresh !== true) {
        g.rot -= clamp((hand.y - g.y) / 900, -0.3, 0.3) * 0.8;
        g.s = 1.04;
      }
      if (doomed && !spent) {
        g.tense = 0;
        g.reach = 0;
        g.rot += holding !== undefined ? -0.22 : -0.9;
        g.y += sway(1.6, 4);
      }
      g.s *= this.big(k.view.bites);
      if (k.ate > 0 && !past.fed.has(k.fig)) g.s *= 1 + 0.04 * Math.min(4, k.ate);
      c.goal = g;
    }

    const M = this.actor(FIG.hero);
    if (M !== undefined) M.goal = { ...still(m.maren.x, m.maren.y), w: 6, z: 2, hit: b.verdict === "dies" && !b.playing ? 0.5 : 0 };
    const h = b.hunter;
    const H = h === null ? undefined : this.actor(h.fig);
    if (h !== null && H !== undefined) {
      const loses = !b.playing && h.after < h.hp;
      const felled = h.dies;
      H.goal = { ...still(m.hunter.x + (loses && !this.calm ? 12 + 5 * Math.sin(this.clock * 7) : 0), m.hunter.y), f: -1, rot: loses ? 0.02 : 0.1, w: 6, z: 2, tense: (h.does === "strike" || h.does === "hidden") && !felled ? 1 : 0, dead: felled ? 1 : 0 };
      if (felled) {
        H.goal.rot = -0.5 + (this.calm ? 0 : 0.05 * Math.sin(this.clock * 1.3));
        H.goal.y += 14;
      }
    }
  }

  private swim(dt: number): void {
    for (const a of this.actors.values()) {
      if (a.gone) {
        a.goal = { ...a.goal, x: a.x, y: a.y, rot: a.rot };
        a.play = { dead: 1, fade: 0 };
      }
      const g: Goal = a.play === null ? a.goal : { ...a.goal, ...a.play };
      if (a.tween !== null) {
        const q = a.tween;
        const t = clamp((this.clock - q.at) / q.secs);
        const e = q.ease(t);
        const ox = a.x;
        const oy = a.y;
        a.x = lerp(q.x, q.to.x, e);
        a.y = lerp(q.y, q.to.y, e);
        if (q.to.rot !== undefined) {
          a.rot = lerp(q.rot, q.to.rot, e);
          a.v["rot"] = 0;
        } else follow(a, "rot", g.rot, 14, dt);
        a.v["x"] = dt > 0 ? clamp((a.x - ox) / dt, -2600, 2600) : 0;
        a.v["y"] = dt > 0 ? clamp((a.y - oy) / dt, -2600, 2600) : 0;
        if (t >= 1) {
          a.tween = null;
          a.v["x"] *= 0.15;
          a.v["y"] *= 0.15;
        }
      } else {
        follow(a, "x", g.x, g.w, dt);
        follow(a, "y", g.y, g.w, dt);
        follow(a, "rot", g.rot, this.hand !== null && a.id === FIG.follower(this.hand.id) ? 16 : 10, dt);
      }
      follow(a, "s", g.s, 13, dt, 0.7);
      follow(a, "f", g.f, 17, dt);
      follow(a, "up", g.up, 14, dt);
      for (const k of ["coil", "strike", "hit", "leave"] as const) follow(a, k, g[k], k === "hit" ? 24 : 18, dt);
      const acting = a.coil + a.strike + a.hit > 0.3;
      follow(a, "tense", acting ? 0 : g.tense, 16, dt);
      follow(a, "reach", acting ? 0 : g.reach, 16, dt);
      follow(a, "dead", g.dead, 12, dt);
      follow(a, "sleep", g.sleep, 9, dt);
      follow(a, "roll", g.dead > 0 && a.side === "hers" ? 1 : 0, 11, dt, 0.75);
      follow(a, "fade", g.fade, 7, dt);
      follow(a, "swell", 0, 9, dt, 0.45);
      follow(a, "shake", 0, 9, dt);
      follow(a, "beside", g.beside ? 1 : 0, 12, dt);
      const fresh = this.bubbled(a.id) && !a.gone;
      if (!fresh && a.fresh > 0.9) this.fizz(a.x, a.y, 14);
      follow(a, "fresh", fresh ? 1 : 0, 14, dt);
      a.beat += dt * (1 + Math.hypot(a.v["x"] ?? 0, a.v["y"] ?? 0) * 0.008) * (a.sleep > 0.5 ? 0.4 : 1);
      if (a.dead > 0.6 && !this.calm && this.rand() < dt * 2.2) this.bits.push({ kind: "bubble", x: a.x + (this.rand() - 0.5) * a.w * 0.5, y: a.y - 6, vx: 0, vy: -26 - 22 * this.rand(), r: 2 + 3.5 * this.rand(), life: 1.5, age: 0 });
    }
  }

  // ---- lines, lanes, food: what moves besides the animals ---------------------------------------------------------------------------

  /** Where a kin's line leaves it. */
  mouth(a: Actor): Pt {
    const kind = armOf(a.art);
    if (kind === "thread") return { x: a.x + (a.reach > 0.3 ? -36 : 8) * a.s, y: a.y + (a.reach > 0.3 ? 0.42 : 0.36) * a.h };
    const out = 1 - a.reach;
    const d = kind === "feeler" ? lerp(0.42, 0.3, out) : lerp(0.5, 0.26, out);
    const lift = kind === "feeler" ? lerp(-0.4, -0.14, out) * a.h * 0.5 : 8;
    const c = Math.cos(a.rot);
    const s = Math.sin(a.rot);
    return { x: a.x + (a.f * d * a.w * c - lift * s), y: a.y + (a.f * d * a.w * s + lift * c) };
  }

  /** Where a line takes hold of a creature, and how far round it goes. */
  collar(a: Actor): Pt & { readonly rx: number; readonly ry: number } {
    const round = a.w < a.h * 1.35;
    const off = round ? 0 : 0.13;
    const c = Math.cos(a.rot);
    const s = Math.sin(a.rot);
    return { x: a.x + a.f * off * a.w * c, y: a.y + a.f * off * a.w * s, rx: round ? 8 : 9, ry: round ? Math.min(24, a.h * 0.25) : Math.min(46, a.h * 0.5 + 3) };
  }

  private claimed(id: FigureId): Pearl[] {
    const loose = this.pearls.filter((p) => !p.gone);
    const claims = this.claims();
    const stay = Math.max(0, loose.length - claims.length);
    return loose.filter((_, i) => i >= stay && claims[loose.length - 1 - i]?.id === id);
  }

  /** The food spoken for, a bite at a time in the order it will be eaten: hers, then the hunt's. */
  private claims(): { readonly id: FigureId; readonly i: number }[] {
    const { board: b, past } = this;
    const out: { id: FigureId; i: number }[] = [];
    const take = (id: FigureId, n: number): void => {
      if (!past.fed.has(id)) for (let i = 0; i < n; i++) out.push({ id, i });
    };
    for (const f of b.fish) if (f.order.kind === "e") take(f.fig, f.ate);
    for (const f of b.fish) if (f.order.kind !== "e") take(f.fig, f.ate);
    for (const k of b.kin) take(k.fig, k.ate);
    if (b.hunter !== null) take(b.hunter.fig, b.hunter.ate);
    return out;
  }

  private flow(dt: number): void {
    const { board: b, m, hand, past } = this;
    const want = new Map<number, number>();
    if (!past.attack) for (const k of b.kin) if (k.holds !== null && !past.met.has(k.uid)) want.set(k.uid, k.holds.fish);
    // Each defender's line: it flies out, snaps on, pulls taut and holds; it lets go, or goes over to another. It stays on
    // its catch wherever in the zone that is moved (the owner, 2026-12-21: "Move the attacker around in the attack zone and
    // the interception line stays").
    for (const [kin, fish] of want) {
      let r = this.ropes.get(kin);
      if (r === undefined) this.ropes.set(kin, (r = { v: {}, kin, fish, t: this.calm ? 1 : -1.1, on: false, wave: 26, phase: 0, taut: 0, ring: 0, snap: 0, bend: 0, at: 0.5, back: false, from: null, tip: null, w: 8 }));
      if (r.fish !== fish || r.back) Object.assign(r, { from: r.tip, fish, t: 0, on: false, wave: 24, taut: 0, back: false, ring: 0 });
    }
    for (const [kin, r] of this.ropes) {
      const k = this.actor(FIG.foe(kin));
      const f = this.actor(FIG.follower(r.fish));
      if (k === undefined || k.gone) {
        this.ropes.delete(kin);
        continue;
      }
      const A = this.mouth(k);
      if (!want.has(kin) && !r.back) Object.assign(r, { back: true, t: 0, from: r.tip ?? A, on: false });
      r.phase += dt * 19;
      if (r.back) {
        r.t += dt / 0.2;
        const e = clamp(r.t) ** 2;
        r.tip = { x: lerp(r.from!.x, A.x, e), y: lerp(r.from!.y, A.y, e) + 26 * Math.sin(Math.PI * e) };
        follow(r, "ring", 0, 24, dt);
        r.wave = 16;
        if (r.t >= 1 || this.calm) this.ropes.delete(kin);
        continue;
      }
      if (f === undefined) {
        this.ropes.delete(kin);
        continue;
      }
      const B = this.collar(f);
      if (!r.on) {
        r.t += dt / 0.2;
        if (r.t < 0) {
          r.tip = A;
          continue;
        }
        const e = late(r.t);
        const O = r.from ?? A;
        r.tip = { x: lerp(O.x, B.x, e), y: lerp(O.y, B.y, e) - 30 * Math.sin(Math.PI * e) };
        if (r.t >= 1) {
          Object.assign(r, { on: true, snap: 1, wave: this.calm ? 0 : 15, from: null });
          if (!b.playing && !this.calm) {
            f.v["x"] = (f.v["x"] ?? 0) + 420;
            k.v["x"] = (k.v["x"] ?? 0) - 90;
            for (let i = 0; i < 9; i++) {
              const t = this.rand() * TAU;
              this.bits.push({ kind: "spark", x: B.x, y: B.y, vx: Math.cos(t) * 150, vy: Math.sin(t) * 150, r: 3, life: 0.35, age: 0 });
            }
          }
        }
      } else {
        r.tip = { x: B.x, y: B.y };
        // It sings a little while it is pulled about.
        follow(r, "wave", hand?.id === r.fish ? Math.min(7, Math.hypot(f.v["x"] ?? 0, f.v["y"] ?? 0) / 130) : 0, 11, dt);
      }
      // Let go, it goes round another attacker that lies in its way, over or under, whichever is nearer. In the hand it is
      // the plainest thing on the stage: one straight line.
      let bend = 0;
      let by = 0.5;
      if (r.on && hand?.id !== r.fish) for (const q of b.fish) if (q.id !== r.fish && q.order.kind === "s") {
        const c = this.actor(q.fig);
        if (c === undefined) continue;
        const u = (c.x - A.x) / (r.tip.x - A.x || 1);
        if (u < 0.12 || u > 0.94) continue;
        const gap = c.h * 0.5 + 9;
        const off = lerp(A.y, r.tip.y, u) - c.y;
        if (Math.abs(off) < gap) {
          const to = (off < 0 ? -gap : gap) - off;
          if (Math.abs(to) > Math.abs(bend)) {
            bend = to;
            by = clamp(u, 0.25, 0.8);
          }
        }
      }
      r.at = bend !== 0 ? lerp(r.at, by, Math.min(1, dt * 12)) : r.at;
      follow(r, "bend", bend, 13, dt);
      follow(r, "ring", r.on ? 1 : 0, 20, dt, 0.55);
      follow(r, "snap", 0, 6, dt);
      follow(r, "taut", r.on ? 1 : 0, 9, dt);
    }

    // Each strike's lane opens, shuts, and is stopped by whoever stands in it.
    const shownNow = new Set(b.lanes.map((l) => l.ref));
    for (const [ref, l] of this.lanes) {
      const { lane, way } = l.way;
      l.live = lane.comes && shownNow.has(ref) && !past.struck.has(lane.foe) && b.verdict !== "wins";
      follow(l, "open", l.live ? 1 : 0, 8, dt);
      const guards = b.fish.filter((f) => postOf(b, f)?.ref === ref && hand?.id !== f.id).map((f) => ({ f, j: postOf(b, f)!.j })).sort((x, y) => x.j - y.j);
      const inHand = hand !== null && sameKind(hand.order, "g") && hand.order.guards === ref;
      const first = guards.length === 0 && !inHand ? undefined : this.nearest(l, [...guards.map((g) => g.f.fig), ...(inHand ? [FIG.follower(hand.id)] : [])]);
      const to = b.ink === "stops" ? way.len * 0.62 : first === undefined ? way.len : clamp(reachX(way, first.x + first.w * 0.46), 40, way.len);
      follow(l, "stop", to, 16, dt);
      l.guarded = first !== undefined;
      // Through: what is left of it runs on past them.
      follow(l, "past", l.guarded && lane.reaches > 0 && b.ink !== "stops" ? 1 : 0, 10, dt);
      follow(l, "ink", b.ink === null || lane.hidden ? 0 : 1, 7, dt);
    }

    // Each clear run at the hunter. An attacker someone will hold goes for him too, until the line snaps on and cuts it off.
    const free = new Map<number, { readonly n: number; readonly free: boolean; readonly from: number | null }>();
    if (!past.attack) for (const f of b.fish) {
      if (f.strike === null || past.met.has(-f.id)) continue;
      const by = [...want].find(([, fish]) => fish === f.id)?.[0];
      if (by === undefined) {
        if (f.strike.at === "h" && f.strike.n > 0) free.set(f.id, { n: f.strike.n, free: true, from: null });
      } else if (this.ropes.get(by)?.on !== true) {
        if (!b.playing) free.set(f.id, { n: f.strike.n, free: false, from: null });
      } else if (f.past > 0) free.set(f.id, { n: f.past, free: true, from: by });
    }
    for (const [id, r] of free) {
      const run = this.runs.get(id);
      if (run === undefined) this.runs.set(id, { v: {}, open: 0, way: null, end: null, ...r });
      else Object.assign(run, r);
    }
    for (const [id, r] of this.runs) {
      const on = free.has(id);
      follow(r, "open", on ? 1 : 0, on ? 9 : 15, dt);
      if (!on) r.free = false;
      if (!on && (r.open < 0.02 || this.calm)) this.runs.delete(id);
    }
    const H = b.hunter === null ? undefined : this.actor(b.hunter.fig);
    const ids = [...this.runs.keys()].sort((p, q) => (this.actor(FIG.follower(p))?.y ?? 0) - (this.actor(FIG.follower(q))?.y ?? 0));
    ids.forEach((id, i) => {
      const r = this.runs.get(id)!;
      const from = r.from === null ? this.actor(FIG.follower(id)) : this.actor(FIG.foe(r.from));
      if (from === undefined) return;
      const S = r.from === null ? { x: from.x + from.w * 0.5, y: from.y + from.w * 0.5 * Math.sin(from.rot) } : { x: from.x + from.w * 0.46, y: from.y };
      const E = { x: m.hunter.x - (H?.size.w ?? 300) * 0.38, y: m.hunter.y + 14 + (i - (ids.length - 1) / 2) * 34 };
      const d = E.x - S.x;
      r.way = swimway(S, { x: S.x + d * 0.36, y: S.y }, { x: E.x - d * 0.42, y: E.y }, E);
      r.end = E;
    });

    // The food: what nobody takes lies in the heap; what will be eaten hangs at the mouth that will eat it.
    const claims = this.claims();
    const loose = this.pearls.filter((p) => !p.gone);
    const stay = Math.max(0, loose.length - claims.length);
    const pull = hand !== null && this.may(hand.id, { kind: "e" }) ? hand : null;
    this.mood.heap = stay;
    loose.forEach((p, i) => {
      let to: Pt;
      if (i < stay) {
        const q = heapAt(i, stay, 11);
        let x = m.food.x + q.x;
        let y = m.food.y + q.y;
        if (pull !== null) {
          const d = Math.hypot(pull.x - x, pull.y - y) || 1;
          const s = this.mood.hold * 34 * Math.exp(-((d / 330) ** 2)) * (1 + 0.5 * Math.sin(i * 2.1));
          x += ((pull.x - x) / d) * s;
          y += ((pull.y - y) / d) * s + this.mood.hold * 3 * Math.sin(this.clock * 4 + i * 1.7);
        }
        to = { x, y };
      } else {
        const c = claims[loose.length - 1 - i]!;
        const e = this.actor(c.id);
        const q = e === undefined ? m.food : e.side === "hers" ? { x: e.x + e.f * e.w * 0.4 * Math.cos(e.rot), y: e.y + e.f * e.w * 0.4 * Math.sin(e.rot) } : this.mouth(e);
        const t = this.calm ? 0 : this.clock;
        to = { x: q.x + (c.i % 2 === 1 ? 13 : -7) + 9 * Math.floor(c.i / 2) + 3 * Math.sin(t * 5 + i), y: q.y + (c.i % 2 === 1 ? 9 : 13) + 3 * Math.cos(t * 4 + i) };
      }
      follow(p, "x", to.x, p.w, dt, 0.8);
      follow(p, "y", to.y, p.w, dt, 0.8);
      follow(p, "r", 11, 10, dt, 0.6);
    });
    for (const p of this.pearls) if (p.gone) {
      p.alpha -= dt * 7;
      p.r *= Math.max(0, 1 - dt * 6);
    }
    this.pearls = this.pearls.filter((p) => !p.gone || p.alpha > 0.03);

    this.light(dt);

    for (const x of this.bits) {
      x.age += dt;
      x.x += x.vx * dt;
      x.y += x.vy * dt;
      x.vx *= 1 - Math.min(1, 2.4 * dt);
      if (x.kind === "bubble") x.x += Math.sin(x.age * 5 + x.r) * 9 * dt;
    }
    this.bits = this.bits.filter((x) => x.age < x.life);
    for (const d of this.drops) d.age += dt;
    this.drops = this.drops.filter((d) => d.age < 1.1);
  }

  /** Of these figures, the one a lane's strike meets first. */
  private nearest(l: LaneNow, ids: readonly FigureId[]): Actor | undefined {
    return ids.flatMap((id) => this.actor(id) ?? []).sort((a, z) => reachX(l.way.way, a.x) - reachX(l.way.way, z.x))[0];
  }

  /** Where a fish may go: lit while one is held, more faintly under the pointer or as one stirs. */
  private light(dt: number): void {
    const { board: b, m, hand } = this;
    const who = hand?.id ?? this.hover ?? this.nudge.id;
    const faint = hand !== null ? 1 : this.hover !== null ? 0.46 : 0.72 * this.nudge.k;
    const f = who === null || !b.planning ? undefined : this.fish(who);
    const may = (o: OrderChoice): boolean => f !== undefined && (sameKind(f.order, o.kind) && f.order.guards === o.guards ? true : this.may(f.id, o));
    const on = hand?.order ?? null;
    type P = Pick<Place, "key" | "order" | "cx" | "cy" | "rx" | "ry" | "square" | "ok" | "over">;
    const list: P[] = [
      { key: "s", order: "s", cx: m.zone.cx, cy: m.zone.cy, rx: (m.zone.r - m.zone.l) / 2, ry: (m.zone.b - m.zone.t) / 2, square: 3.4, ok: may({ kind: "s" }), over: on?.kind === "s" },
      { key: "w", order: "w", cx: m.wait.x, cy: m.wait.y, rx: m.wait.rx, ry: m.wait.ry, square: 2.6, ok: f !== undefined && (hand !== null || f.order.kind !== "w"), over: on?.kind === "w" },
      { key: "bed", order: "e", cx: m.food.x, cy: m.food.y - 16, rx: 268, ry: 54, square: 2.4, ok: may({ kind: "e" }) || may({ kind: "t" }), over: on?.kind === "e" || on?.kind === "t" },
    ];
    for (const [ref, l] of this.lanes) {
      if (l.way.lane.hidden) continue;
      const n = b.fish.filter((x) => x.id !== hand?.id && postOf(b, x)?.ref === ref).length;
      const q = guardSpot(l.way, n, n + 1, m);
      list.push({ key: `g>${ref}`, order: "g", cx: q.x, cy: q.y, rx: 74, ry: l.way.rows > 4 ? 30 : 38, square: 2.2, ok: may({ kind: "g", guards: ref }) && (l.live || (on?.kind === "g" && on.guards === ref)), over: on?.kind === "g" && on.guards === ref });
    }
    const some = list.some((q) => q.over && q.ok);
    for (const s of list) {
      let p = this.places.get(s.key);
      if (p === undefined) this.places.set(s.key, (p = { v: {}, lit: 0, on: 0, ...s }));
      else Object.assign(p, s);
      follow(p, "lit", s.ok && b.planning ? faint * (hand !== null && !s.over && some ? 0.66 : 1) : 0, 12, dt);
      follow(p, "on", s.over ? 1 : 0, 14, dt);
    }
    for (const k of [...this.places.keys()]) if (!list.some((s) => s.key === k)) this.places.delete(k);
    follow(this.mood, "hold", hand !== null ? 1 : 0, 10, dt);
    const two = hand !== null && may({ kind: "e" }) && may({ kind: "t" });
    follow(this.mood, "down", two && hand !== null ? (hand.stuck ? 1 : 0) + (hand.stuck ? 0 : 1) * smooth(m.bed.t - 250, m.bed.t - 90, hand.y) * smooth(m.bed.r + 200, m.bed.r - 60, hand.x) : 0, 13, dt, 0.72);
    this.mood.two = two;
    follow(this.mood, "quake", 0, this.calm ? 60 : 8, dt);
    follow(this.mood, "dusk", b.verdict === "dies" ? 1 : 0, 4, dt);
    if (hand !== null && hand.no > 0) hand.no = Math.max(0, hand.no - dt * 2.4);
  }
}
