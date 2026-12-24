// Cows aboard (the train's `cows`, by card, and `cab`). A carriage's first two stand at its ends, clear of the card's
// picture over it, the next along its deck before what it carries; six or more are a crowd, on the deck, on the roof and
// looking over it from behind, and no count is drawn. Each has her own coat, nods at her own pace, and looks out.
//
// Where a cow should be is read from the train as it is placed; how she gets there is hers: she leaps up from beside the
// line, and when her carriage goes she is thrown up and comes down on the next one, or bounds along the train to the cab.
// The rules tell a carriage's going before they tell where its cows went, so they are told where to leap as it goes
// (`leap`): when a whole train burns up they bound down it a carriage ahead of the fire. One with nowhere to land hangs in
// the air, her legs going, for as long as that takes. A frame that is not moving draws every cow where she stands.

import { Container, Geometry, GlProgram, Mesh, Shader, UniformGroup } from "pixi.js";
import { again } from "../../../../packages/shell/src/art/again.ts";
import { inTurn } from "../../../../packages/shell/src/art/coming.ts";
import type { ArtTable, FigureId } from "../../../../packages/shell/src/game.ts";
import { loadPose } from "../../../../packages/shell/src/stage/actors.ts";
import type { CowSheet } from "./cow-cuts.ts";
import { CELL, FOOT, TALL, cowSheet } from "./cow-cuts.ts";
import { DRAW } from "../skin.tsx";
import { vec3 } from "./ink.ts";
import type { Outline, Outlines } from "./outline.ts";
import { onStage, topAt } from "./outline.ts";
import type { Aboard, Going, Standing } from "./parts.ts";
import { seed } from "./smoke.ts";

/** Where a cow stands on a carriage: how far along it, and on what: its top, its deck before the load, or behind it. */
type Seat = { readonly u: number; readonly on: "top" | "deck" | "behind" };
const SEATS: readonly Seat[] = [
  { u: 0.14, on: "top" },
  { u: 0.85, on: "top" },
  { u: 0.52, on: "deck" },
  { u: 0.31, on: "deck" },
  { u: 0.72, on: "deck" },
  { u: 0.27, on: "behind" },
  { u: 0.7, on: "behind" },
  { u: 0.04, on: "deck" },
  { u: 0.95, on: "deck" },
];
/** How tall the engine is painted. */
const ENGINE_TALL = 496;
/** The coats in the order they come aboard, so no two alike stand together. */
const COATS = [0, 1, 4, 2, 3] as const;
/** Where one stands in the cab: in px of the engine's drawing (char.engine.idle) from its corner, and whether the engine is before her. */
const CAB: readonly { readonly x: number; readonly y: number; readonly behind: boolean }[] = [
  { x: 1099, y: 296, behind: true },
  { x: 1346, y: 290, behind: true },
  { x: 832, y: 296, behind: true },
  { x: 994, y: 74, behind: false },
  { x: 1446, y: 306, behind: true },
  { x: 1234, y: 312, behind: true },
  { x: 840, y: 78, behind: false },
];
/** From this many on, a crowd. */
const CROWD = 6;
/** How many are drawn for `n` aboard, with `seats` to stand in. */
const drawn = (n: number, seats: number): number => (n >= CROWD ? seats : Math.min(n, seats));

/** A cow's height on the stage at the train's largest size (Daisy's own), and the least she is ever drawn. */
const TALL_PX = 60;
const LEAST_PX = 25;
/** A leap from the ground; one thrown from her carriage; and each bound along the train to one further off. */
const LEAP_MS = 520;
const THROWN_MS = 430;
const BOUND_MS = 170;
/** And one from a carriage that goes to the next: as long as that one has left, if it goes too (beats.tsx `BURN_UP_MS`). */
const FLEE_MS = 270;
/** Several come up one after another. */
const AFTER_MS = 80;
/** How long one with nowhere to land hangs in the air before she falls behind. */
const HANG_MS = 1100;
const FALL_MS = 700;
const LAND_MS = 420;

type Air = { readonly since: number; readonly ms: number; readonly x: number; readonly y: number; readonly bounds: number; readonly high: number; readonly rolls: number };
type Cow = {
  readonly kind: number;
  readonly own: number;
  /** Where she is on the stage, as last drawn. */
  x: number;
  y: number;
  air: Air | null;
  landed: number;
};
type Herd = { who: FigureId | null; readonly cows: Cow[]; readonly before: Drove; bumped: number };
/** The cab's herd, beside the carriages' by their cards. */
const IN_CAB = -1;

const clamp = (u: number): number => (u < 0 ? 0 : u > 1 ? 1 : u);
const TURN = Math.PI * 2;

/** How a cow holds herself: her turn and her head's (degrees), how squat, how far her legs are drawn up, how they run. */
type Pose = { turn: number; head: number; squat: number; tuck: number; run: number; lean: number; wave: number; wind: number };
const POSE: Pose = { turn: 0, head: 0, squat: 0, tuck: 0, run: 0, lean: 0, wave: 0, wind: 0 };

const VERTEX = `#version 300 es
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vUV = aUV;
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 vUV;
out vec4 finalColor;
uniform sampler2D uHerd;
uniform vec4 uWorldColorAlpha;
uniform vec4 uColor;
// How much of a fire's light is on them.
uniform float uLit;
void main() {
  vec4 c = texture(uHerd, vUV);
  // A carriage that sits a run out is drawn in the dark, and a dark cow is no cow: they take a third of its shade.
  vec3 shade = mix(vec3(1.0), uColor.rgb, 0.33);
  finalColor = vec4(c.rgb * shade * mix(vec3(1.0), ${vec3(DRAW.lamp)}, uLit), c.a) * uWorldColorAlpha.a;
}`;

const COLS = 9;
const ROWS = 8;

/** Up to `most` cows drawn in one go, each a sheet of paint that bends: her neck, her legs, her tail. */
class Drove {
  private readonly most: number;
  private readonly sheet: () => CowSheet | null;
  private readonly at: Float32Array;
  private readonly uv: Float32Array;
  private readonly geometry: Geometry;
  private readonly light = new UniformGroup({ uLit: { value: 0, type: "f32" } });
  private shader: Shader | null = null;
  private mesh: Mesh<Geometry, Shader> | null = null;
  private n = 0;
  private was = 0;

  constructor(most: number, sheet: () => CowSheet | null) {
    this.most = most;
    this.sheet = sheet;
    this.at = new Float32Array(most * COLS * ROWS * 2);
    this.uv = new Float32Array(most * COLS * ROWS * 2);
    const index = new Uint16Array(most * (COLS - 1) * (ROWS - 1) * 6);
    let i = 0;
    for (let c = 0; c < most; c++)
      for (let r = 0; r < ROWS - 1; r++)
        for (let k = 0; k < COLS - 1; k++) {
          const a = c * COLS * ROWS + r * COLS + k;
          index.set([a, a + 1, a + COLS, a + 1, a + COLS + 1, a + COLS], i);
          i += 6;
        }
    this.geometry = new Geometry({ attributes: { aPosition: { buffer: this.at, format: "float32x2" }, aUV: { buffer: this.uv, format: "float32x2" } }, indexBuffer: index });
  }

  /** Drawn in `parent`, at (x, y) in it. A figure's layer goes with the figure, so what was in it is made anew. */
  on(parent: Container, x = 0, y = 0): void {
    const sheet = this.sheet();
    if (sheet === null) return;
    const { source } = sheet.texture;
    this.shader ??= new Shader({ glProgram: GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: "train-cows" }), resources: { light: this.light, uHerd: source, uHerdSampler: source.style } });
    if (this.mesh === null || this.mesh.destroyed) this.mesh = new Mesh({ geometry: this.geometry, shader: this.shader });
    if (this.mesh.parent !== parent) parent.addChild(this.mesh);
    this.mesh.position.set(x, y);
  }

  /** A cow of `kind` with her feet at (x, y), `tall` high. */
  cow(kind: number, x: number, y: number, tall: number, p: Pose): void {
    const sheet = this.sheet();
    if (this.n >= this.most || sheet === null) return;
    const { u, v, neck, dock } = sheet.kinds[kind % sheet.kinds.length]!;
    const k = tall / TALL;
    const foot = FOOT - CELL.top;
    const belly = foot - 108;
    const c = Math.cos((p.turn * Math.PI) / 180);
    const s = Math.sin((p.turn * Math.PI) / 180);
    const hc = Math.cos((p.head * Math.PI) / 180);
    const hs = Math.sin((p.head * Math.PI) / 180);
    const wide = 1 + 0.5 * p.squat;
    const high = 1 - p.squat;
    let i = this.n * COLS * ROWS * 2;
    for (let r = 0; r < ROWS; r++)
      for (let q = 0; q < COLS; q++) {
        const cx = (q / (COLS - 1)) * CELL.w;
        const cy = (r / (ROWS - 1)) * CELL.h;
        let px = cx;
        let py = cy;
        // The head turns at the neck, more the further up and out it is; the ears and the hair stream from it.
        const w = clamp(((neck[0] - cx) * 0.4 + (neck[1] - cy) * 0.92) / 62);
        if (w > 0) {
          const dx = cx - neck[0];
          const dy = cy - neck[1];
          px += w * (dx * hc - dy * hs - dx);
          py += w * (dx * hs + dy * hc - dy);
          if (dx > -20) py += Math.sin(p.wave * 1.7 + cx * 0.04) * 3.5 * p.wind * clamp((dx + 20) / 60);
        }
        const t = clamp((cx - dock + 6) / 120);
        if (t > 0 && cy < belly) py += Math.sin(p.wave - t * 3.6) * 15 * p.wind * t - 6 * t * p.wind;
        // Drawn up, the fore legs go forward and the hind legs back; running, they swap.
        const leg = clamp((cy - belly) / 100);
        if (leg > 0) {
          const side = cx < CELL.mid ? -1 : 1;
          py -= leg * p.tuck * 46;
          px += leg * (side * p.tuck * 40 + p.run * 34 * Math.sin((cx / CELL.w) * 15 + p.wave * 2));
        }
        px = (px - CELL.mid) * wide;
        py = (py - foot) * high;
        px -= py * p.lean;
        this.at[i] = x + k * (px * c - (py + 150) * s);
        this.at[i + 1] = y + k * (px * s + (py + 150) * c - 150);
        this.uv[i] = u + (q / (COLS - 1)) * sheet.cell.u;
        this.uv[i + 1] = v + (r / (ROWS - 1)) * sheet.cell.v;
        i += 2;
      }
    this.n++;
  }

  /** The light of a fire on all of them, 0 to 1. */
  lit(by: number): void {
    this.light.uniforms.uLit = by;
    this.light.update();
  }

  /** This frame's cows are all in: those of the frame before that are not are folded away. */
  end(): void {
    const { n, was } = this;
    this.was = n;
    this.n = 0;
    if (this.mesh !== null && !this.mesh.destroyed) this.mesh.visible = n > 0;
    if (n === 0 && was === 0) return;
    const size = COLS * ROWS * 2;
    if (n < was) this.at.fill(0, n * size, was * size);
    this.geometry.getBuffer("aPosition").update();
    this.geometry.getBuffer("aUV").update();
  }

  destroy(): void {
    if (this.mesh !== null && !this.mesh.destroyed) this.mesh.destroy();
    this.mesh = null;
    this.shader?.destroy();
    this.geometry.destroy(true);
  }
}

export class Cows {
  /** Behind the train: in the cab and the tender, and looking over a load. Over it: whoever is in the air. */
  readonly back = new Container();
  readonly front = new Container();
  /** Once their painting is in and cut. */
  readonly ready: Promise<void>;
  /** Has it come now, for cows that are aboard. */
  private wantsThem = (): void => {};
  private readonly outlines: Outlines;
  private readonly herds = new Map<number, Herd>();
  /** Thrown up, and told of no place to land yet. */
  private adrift: Cow[] = [];
  /** The carriage the ones adrift leap for, and since when. */
  private heading: { readonly who: FigureId; readonly at: number } | null = null;
  private sheet: CowSheet | null = null;
  private gone = false;
  private askNoMore = (): void => {};
  private readonly behind: Drove;
  private readonly above: Drove;
  private made = 0;

  constructor(art: ArtTable, outlines: Outlines) {
    this.outlines = outlines;
    const sheet = (): CowSheet | null => this.sheet;
    this.behind = new Drove(40, sheet);
    this.above = new Drove(48, sheet);
    const url = art.figure("herd", "idle");
    // Until then it comes in its turn (next.ts). Regression (a first visit filmed on the owner's line, 2026-12-24): 62 KB of
    // cows nobody had yet came before the first fight's foes.
    this.ready = new Promise<void>((go) => {
      this.wantsThem = go;
      if (url === null) go();
      else this.askNoMore = inTurn(url, go);
    }).then(() => (this.gone ? undefined : this.paint(art)));
  }

  /** The herd's painting, asked for again where the line refused it. */
  private async paint(art: ArtTable): Promise<void> {
    const p = await loadPose(art, "herd", "idle");
    if (this.gone) return;
    if (p !== null) return void (this.sheet = cowSheet(p.texture.source.resource as HTMLCanvasElement));
    const url = art.figure("herd", "idle");
    if (url !== null) this.askNoMore = again(url, () => void this.paint(art));
  }

  /** Who is aboard now. `now`: each stands where she should, with no leap (a page opened on a fight, motion off). */
  place(aboard: Aboard, clock: number, now: boolean): void {
    const want = new Map<number, { readonly who: FigureId | null; readonly n: number }>();
    for (const l of aboard.loads) if (l.cows > 0) want.set(l.card, { who: l.who, n: drawn(l.cows, SEATS.length) });
    if (aboard.cab > 0) want.set(IN_CAB, { who: null, n: drawn(aboard.cab, CAB.length) });
    if (want.size > 0) this.wantsThem();
    const loose = this.adrift;
    for (const [card, h] of [...this.herds]) {
      const w = want.get(card);
      if (w !== undefined) h.who = w.who;
      loose.push(...h.cows.splice(w?.n ?? 0));
      if (w === undefined) {
        h.before.destroy();
        this.herds.delete(card);
      }
    }
    for (const [card, w] of want) {
      let h = this.herds.get(card);
      if (h === undefined) {
        h = { who: w.who, cows: [], before: new Drove(SEATS.length, () => this.sheet), bumped: Number.NEGATIVE_INFINITY };
        this.herds.set(card, h);
      }
      for (let i = 0; h.cows.length < w.n; i++) {
        const back = loose.shift();
        const c = back ?? this.calve();
        if (now) c.air = null;
        else if (back !== undefined) c.air = { since: clock + i * 25, ms: THROWN_MS, x: c.x, y: c.y, bounds: 0, high: 0.8 + 0.5 * c.own, rolls: c.own > 0.45 ? 1 : 0 };
        else c.air = { since: clock + i * AFTER_MS, ms: LEAP_MS, x: Number.NaN, y: Number.NaN, bounds: 1, high: 0.75, rolls: 0 };
        h.cows.push(c);
      }
    }
    this.adrift = now ? [] : loose;
    for (const c of this.adrift) if (c.air === null || c.air.bounds >= 0) c.air = { since: clock, ms: HANG_MS, x: c.x, y: c.y, bounds: -1, high: 1.1 + 0.5 * c.own, rolls: 0 };
  }

  /** A carriage goes: whoever is on it leaps for `who`'s, or straight up with none to go to. Told before the train without it is placed. */
  leap(who: FigureId | null, clock: number): void {
    this.heading = who === null ? null : { who, at: clock };
    for (const c of this.adrift) c.air = { since: clock, ms: HANG_MS, x: c.x, y: c.y, bounds: -1, high: 0.9 + 0.5 * c.own, rolls: 0 };
  }

  private calve(): Cow {
    const i = this.made++;
    return { kind: COATS[i % COATS.length]!, own: seed(i * 31 + 5), x: 0, y: 0, air: null, landed: Number.NEGATIVE_INFINITY };
  }

  /** How many are drawn: on a card's carriage, or in all. */
  count(card?: number): number {
    if (card !== undefined) return this.herds.get(card)?.cows.length ?? 0;
    return this.adrift.length + [...this.herds.values()].reduce((n, h) => n + h.cows.length, 0);
  }

  /** The cows before `who`'s own drawing, in its figure's layer: `layer` is in the drawing's px, its foot at `foot`. */
  dress(who: FigureId, layer: Container, foot: { readonly x: number; readonly y: number }): void {
    for (const h of this.herds.values()) if (h.who === who) h.before.on(layer, foot.x, foot.y);
  }

  /** `hot`: how far gone the fire under a card's cows is, 0 for none to 1. */
  draw(g: Going, hot: (card: number) => number): void {
    if (this.sheet === null) return;
    this.behind.on(this.back);
    this.above.on(this.front);
    const tall = Math.max(LEAST_PX, TALL_PX * g.scale);
    for (const [card, h] of this.herds) {
      if (card === IN_CAB) this.inCab(h, g);
      else {
        const s = g.standing.find((x) => x.id === h.who);
        const o = s === undefined ? null : this.outlines.of(s.art);
        if (s !== undefined && o !== null) this.onCar(h, s, o, g, tall, hot(card));
      }
      h.before.end();
    }
    this.hang(g, tall);
    this.behind.end();
    this.above.end();
  }

  private onCar(h: Herd, s: Standing, o: Outline, g: Going, tall: number, hot: number): void {
    const k = s.h / (o.art.bottom - o.art.top);
    const c = Math.cos(s.turn);
    const n = Math.sin(s.turn);
    const size = h.cows.length > 5 ? tall * 0.9 : tall;
    h.before.lit(0.45 * hot);
    // From the far side to the near: over the load, on its top, on the deck from the back of it to the front.
    const order = h.cows.map((_, i) => i).sort((a, b) => depth(SEATS[a]!) - depth(SEATS[b]!));
    for (const i of order) {
      const cow = h.cows[i]!;
      const seat = SEATS[i]!;
      const x = o.left + seat.u * o.long;
      const high = seat.on === "deck" ? o.deck * 0.7 : standAt(o, seat.u) - (seat.on === "behind" ? (0.56 * size) / k : 0);
      const sx = s.x + k * (x * c + high * n);
      const sy = s.y + k * (x * n - high * c);
      if (this.flies(cow, h, g, sx, sy, size)) continue;
      const p = this.stands(cow, h, g, hot);
      const hop = hot > 0 && g.moving ? Math.abs(Math.sin(g.clock / 95 + cow.own * TURN)) * (0.05 + 0.1 * hot) * size : 0;
      if (hop > 0) p.tuck = (0.3 + 0.4 * hot) * Math.abs(Math.sin(g.clock / 95 + cow.own * TURN));
      cow.x = sx;
      cow.y = sy - hop;
      if (seat.on === "behind") this.behind.cow(cow.kind, sx, sy - hop, size, p);
      else h.before.cow(cow.kind, x, -high - hop / k, size / k, p);
    }
  }

  private inCab(h: Herd, g: Going): void {
    const e = g.engine;
    const o = this.outlines.of(e.art);
    if (o === null) return;
    const size = 0.31 * e.h;
    h.cows.forEach((cow, i) => {
      const seat = CAB[i]!;
      const { x, y } = onStage(o, e, ENGINE_TALL, seat.x, seat.y);
      if (this.flies(cow, h, g, x, y, size)) return;
      cow.x = x;
      cow.y = y;
      (seat.behind ? this.behind : this.above).cow(cow.kind, x, y, size, this.stands(cow, h, g, 0));
    });
  }

  /** A cow where she stands: she rides the rail's joints, nods, now and then throws her head up, and her tail streams. */
  private stands(cow: Cow, h: Herd, g: Going, hot: number): Pose {
    const p = POSE;
    const { own } = cow;
    p.turn = p.run = p.tuck = p.squat = 0;
    p.head = 9 * own - 5;
    p.lean = 0;
    p.wave = own * TURN;
    p.wind = 0.6;
    if (!g.moving) return p;
    const t = g.clock / 1000;
    const spell = t / (4.4 + 3.2 * own) + own * 5;
    const toss = clamp((spell - Math.floor(spell)) / 0.15);
    p.head += 4.5 * Math.sin(t * (2.4 + 1.3 * own) + own * 20) + (toss < 1 ? 17 * Math.sin(toss * Math.PI) : 0) - 7 * g.rush;
    p.squat = 0.028 * Math.sin(t * 9.5 + own * 30) * (1 + g.rush);
    p.turn = 1.6 * Math.sin(t * 4.1 + own * 11);
    p.lean = 0.12 * g.rush;
    p.wave = t * (7 + 9 * g.rush + 5 * hot) + own * TURN;
    p.wind = 0.8 + 0.5 * g.rush;
    // She lands, and squats, and is up again; the others feel it.
    const since = g.clock - cow.landed;
    if (since < LAND_MS) p.squat += 0.46 * Math.exp(-since / 95) * Math.cos(since / 42);
    else if (g.clock - h.bumped < 200) p.squat -= 0.1 * Math.sin(((g.clock - h.bumped) / 200) * Math.PI);
    return p;
  }

  /** Draws a cow on her way to where she will stand, (x, y); false once she is there. */
  private flies(cow: Cow, h: Herd, g: Going, x: number, y: number, size: number): boolean {
    let a = cow.air;
    if (a === null) return false;
    if (!g.moving) {
      cow.air = null;
      return false;
    }
    // From the ground she comes up beside her carriage; along the train she takes a bound for every carriage she passes.
    if (Number.isNaN(a.x)) a = cow.air = { ...a, x: x + size * (0.7 + 0.5 * cow.own), y: g.rail + 34 * g.scale + 0.5 * size };
    else if (a.bounds === 0) {
      const bounds = Math.max(1, Math.min(7, Math.round(Math.abs(x - a.x) / Math.max(60, 215 * g.scale))));
      a = cow.air = { ...a, bounds, ms: a.ms + BOUND_MS * (bounds - 1), high: bounds > 1 ? 0.7 : a.high, rolls: bounds > 1 ? 0 : a.rolls };
    }
    const u = (g.clock - a.since) / a.ms;
    if (u >= 1) {
      cow.air = null;
      cow.landed = g.clock;
      h.bumped = g.clock;
      return false;
    }
    if (u < 0) {
      // Not yet: one thrown from her carriage is seen where she was, one still to come up is not seen.
      if (a.ms === LEAP_MS) return true;
      cow.x = a.x;
      cow.y = a.y;
    } else {
      // She hangs a little at the top.
      const w = u + (a.bounds === 1 ? 0.09 * Math.sin(u * TURN) : 0);
      cow.x = a.x + (x - a.x) * w;
      // One going along the train is down on its decks by her first bound.
      const down = a.bounds > 1 ? 1 - (1 - w) ** 5 : w;
      cow.y = a.y + (y - a.y) * down - a.high * size * Math.abs(Math.sin(w * Math.PI * a.bounds)) - Math.max(0, a.y - y) * 0.32 * Math.sin(w * Math.PI);
    }
    const p = this.inAir(cow, g);
    const v = clamp(u);
    const step = (v * a.bounds) % 1;
    p.tuck = Math.sin(step * Math.PI);
    p.turn = 22 * Math.cos(step * Math.PI) + 360 * a.rolls * v * v * (3 - 2 * v);
    this.above.cow(cow.kind, cow.x, cow.y, size, p);
    return true;
  }

  private inAir(cow: Cow, g: Going): Pose {
    const p = POSE;
    p.squat = p.lean = 0;
    p.run = 0.35;
    p.head = 8;
    p.wave = g.clock / 48 + cow.own * TURN;
    p.wind = 1.5;
    return p;
  }

  /** Those with nowhere to land yet: up, hanging there at a run, and at last down and left behind. */
  private hang(g: Going, tall: number): void {
    const to = this.heading === null ? undefined : g.standing.find((s) => s.id === this.heading!.who);
    const o = to === undefined ? null : this.outlines.of(to.art);
    for (let i = this.adrift.length - 1; i >= 0; i--) {
      const cow = this.adrift[i]!;
      const a = cow.air!;
      const t = g.clock - a.since;
      if (!g.moving || t > HANG_MS + FALL_MS) {
        this.adrift.splice(i, 1);
        continue;
      }
      if (to !== undefined && o !== null) {
        // Down on its load and at a run there, spread along it.
        const u = clamp(t / FLEE_MS);
        const seat = 0.12 + 0.76 * cow.own;
        const k = to.h / (o.art.bottom - o.art.top);
        cow.x = a.x + (to.x + k * (o.left + seat * o.long) - a.x) * u;
        cow.y = a.y + (to.y - k * standAt(o, seat) - a.y) * u - a.high * tall * Math.sin(u * Math.PI) - (u < 1 ? 0 : 0.18 * tall * Math.abs(Math.sin(g.clock / 70 + cow.own * TURN)));
        const p = this.inAir(cow, g);
        p.run = 1;
        p.tuck = 0.2 + 0.8 * Math.sin(u * Math.PI);
        p.turn = u < 1 ? 24 * Math.cos(u * Math.PI) : 0;
        this.above.cow(cow.kind, cow.x, cow.y, tall, p);
        continue;
      }
      const fall = Math.max(0, t - HANG_MS) / FALL_MS;
      cow.x = a.x + g.speed * g.scale * Math.max(0, t - HANG_MS) * 0.9;
      cow.y = a.y - a.high * tall * (1 - Math.exp(-t / 95)) + fall * fall * (g.rail - a.y + 5 * tall);
      const p = this.inAir(cow, g);
      p.run = 1;
      p.tuck = 0.25;
      p.turn = 7 * Math.sin(g.clock / 130 + cow.own * 9) - 30 * fall;
      this.above.cow(cow.kind, cow.x, cow.y, tall, p);
    }
  }

  /** Whoever was in the air is where she was going, now. */
  settle(): void {
    this.adrift = [];
    this.heading = null;
    for (const h of this.herds.values()) for (const c of h.cows) c.air = null;
  }

  /** Nobody is aboard: the fight is over. */
  clear(): void {
    this.adrift = [];
    this.heading = null;
    for (const h of this.herds.values()) h.before.destroy();
    this.herds.clear();
  }

  destroy(): void {
    this.gone = true;
    this.askNoMore();
    this.clear();
    this.behind.destroy();
    this.above.destroy();
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
    this.sheet?.destroy();
    this.sheet = null;
  }
}

/** What a cow at `u` stands on: the second highest of what is under her, so no handle or lever holds her up. */
const standAt = (o: Outline, u: number): number => [-0.06, -0.03, 0, 0.03, 0.06].map((d) => topAt(o, u + d)).sort((a, b) => b - a)[1]!;

/** How near a seat is to the eye. */
const depth = (s: Seat): number => (s.on === "behind" ? 0 : s.on === "top" ? 1 : 2) + (1 - s.u) * 0.5;
