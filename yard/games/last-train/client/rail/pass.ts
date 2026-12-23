// The run of the train, seen car by car: as the turn's cars fire, a light goes from the engine down the couplings to
// each car in its turn, the car it reaches lights up and works, and stays lit behind it, while the ones still to come
// wait in a little shade. So the order the train fires in, and how far it has got, is seen without a word (beats.tsx:
// the cues `pass`, `next`, `car` and `ran`).
//
// The light sets out for a car as the one before it lands its blow or shows its number, so it is there as that car's turn
// comes. All of it goes by the stage's time, `t`: a car's second pass goes by faster, and Fast is faster still, and the
// light is there first in those too. (It went by the page's clock and set out as the car's turn came: in a fast pass the
// blow landed before the car that struck it was lit. Filmed, 2026-12-23.)

import { Container, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DRAW } from "../skin.tsx";
import type { Going, Standing } from "./parts.ts";

/** How long the light takes from one car to the next, and how a car's own light goes from its flare to its glow. */
const GO_MS = 130;
/** The light is at a carriage this share of the way into its cue at the latest, before what it throws leaves it. */
const THERE_BY = 0.3;
/** How long a blow stands before the light goes on from it. */
const LEAVES_MS = 40;
const FLARE_MS = 420;
const OUT_MS = 650;
/** A car still to come, against one at work. */
const WAITING = 0.74;

type Lit = { readonly at: number; readonly glow: Sprite };

function soft(size: number, paint: (g: CanvasRenderingContext2D) => void): Texture {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (g !== null) paint(g);
  return Texture.from(c);
}

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export class Pass {
  readonly back = new Container();
  readonly front = new Container();
  private readonly round = soft(128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, `${DRAW.white}ff`);
    r.addColorStop(0.35, `${DRAW.lamp}b0`);
    r.addColorStop(1, `${DRAW.lamp}00`);
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  private readonly spark = new Sprite(this.round);
  private readonly tail = new Sprite(this.round);
  private readonly lit = new Map<FigureId, Lit>();
  private readonly idle: Sprite[] = [];
  private on = false;
  private since = 0;
  private ended = Number.NEGATIVE_INFINITY;
  /** The car the light is at or going to, where it set off from, and how long it takes. */
  private to: { readonly who: FigureId; readonly from: FigureId; readonly at: number; readonly goes: number } | null = null;
  /** The car whose turn comes next, while the one before it is at work. */
  private coming: FigureId | null = null;

  constructor() {
    for (const s of [this.tail, this.spark]) {
      s.anchor.set(0.5);
      s.blendMode = "add";
      s.visible = false;
      this.front.addChild(s);
    }
  }

  start(t: number, engine: FigureId): void {
    this.clear();
    this.on = true;
    this.since = t;
    this.to ??= { who: engine, from: engine, at: t, goes: GO_MS };
  }

  /** `who` comes next: before the run's first car the light sets out from the `engine` at once, else when the car at work has `shown` its own. */
  next(t: number, who: FigureId, engine: FigureId): void {
    if (this.on) this.coming = who;
    else this.to = { who, from: engine, at: t, goes: GO_MS };
  }

  /** The car at work has landed its blow or shown its number. */
  shown(t: number): void {
    if (!this.on || this.coming === null) return;
    this.to = { who: this.coming, from: this.to?.who ?? this.coming, at: t + LEAVES_MS, goes: GO_MS };
    this.coming = null;
  }

  /** `who`'s turn, for `dur`: it is lit as the light gets there, which hurries if it set out late. */
  car(t: number, who: FigureId, dur: number): void {
    // One it is not on its way to (the first of a run nothing led up to) is lit at once, the light seen to come.
    if (this.to?.who !== who) {
      this.to = { who, from: this.to?.who ?? who, at: t - GO_MS / 2, goes: GO_MS };
      return this.light(who, t);
    }
    const at = Math.min(this.to.at, t), by = Math.max(t, Math.min(at + GO_MS, t + THERE_BY * dur));
    this.to = { ...this.to, at, goes: Math.max(1, Math.min(GO_MS, by - at)) };
    this.light(who, by);
  }

  ran(t: number): void {
    this.to = null;
    this.coming = null;
    if (!this.on) return;
    this.on = false;
    this.ended = t;
  }

  /**
   * How bright a vehicle is drawn while the pass goes by, against its own brightness `own`: one still to come in a
   * little shade, one the light has reached in full, a car Drag had stopped too (a highball runs it).
   */
  value(who: FigureId, t: number, own: number): number {
    const on = this.on ? smooth((t - this.since) / 160) : 1 - smooth((t - this.ended) / OUT_MS);
    const l = this.lit.get(who);
    const lit = l === undefined ? 0 : smooth((t - l.at + 60) / 60) * on;
    return (1 - (1 - WAITING) * on * (1 - lit)) * (1 + (1 / own - 1) * lit);
  }

  private light(who: FigureId, at: number): void {
    const was = this.lit.get(who);
    if (was !== undefined) return void this.lit.set(who, { at, glow: was.glow });
    let glow = this.idle.pop();
    if (glow === undefined) {
      glow = new Sprite(this.round);
      glow.anchor.set(0.5);
      glow.blendMode = "add";
      this.back.addChild(glow);
    }
    this.lit.set(who, { at, glow });
  }

  private clear(): void {
    for (const l of this.lit.values()) {
      l.glow.visible = false;
      this.idle.push(l.glow);
    }
    this.lit.clear();
  }

  draw(g: Going, t: number): void {
    const gone = this.on ? 0 : smooth((t - this.ended) / OUT_MS);
    if (!g.moving || (!this.on && gone >= 1)) {
      if (this.lit.size > 0) this.clear();
      if (!g.moving) this.to = null;
      if (this.to === null) {
        this.spark.visible = false;
        this.tail.visible = false;
        return;
      }
    }
    const at = (id: FigureId): Standing | undefined => g.standing.find((s) => s.id === id);
    for (const [who, l] of this.lit) {
      const s = at(who);
      const u = t - l.at;
      l.glow.visible = s !== undefined && u >= 0;
      if (s === undefined || u < 0) continue;
      const flare = 1 - smooth(u / FLARE_MS);
      // Round the car and over it, its foot on the rail: the ground keeps its own light.
      const h = s.h * (1.25 + 0.35 * flare);
      l.glow.position.set(s.x, g.rail + 8 * g.scale - h / 2);
      l.glow.setSize(s.w * (1.2 + 0.3 * flare), h);
      l.glow.alpha = (0.14 + 0.4 * flare) * (1 - gone);
    }
    const go = this.to;
    const a = go === null ? undefined : at(go.from);
    const b = go === null ? undefined : at(go.who);
    const u = go === null ? 1 : (t - go.at) / go.goes;
    // Once there it waits at the car's coupling until its turn comes.
    const waits = b !== undefined && u >= 1 && !this.lit.has(go!.who);
    const flying = a !== undefined && b !== undefined && a !== b && u >= 0 && u < 1;
    this.spark.visible = flying || waits;
    this.tail.visible = flying;
    // From the couplings' height, along the train's underside.
    const y = g.rail - 26 * g.scale;
    if (waits) {
      const large = (40 + 8 * Math.sin(t / 45)) * g.scale + 8;
      this.spark.position.set(b.x - b.w / 2, y);
      this.spark.setSize(large, large);
    }
    if (!flying) return;
    const x = a.x + (b.x - a.x) * u;
    this.spark.position.set(x, y);
    this.spark.setSize(46 * g.scale + 10, 46 * g.scale + 10);
    const from = a.x + (b.x - a.x) * Math.max(0, u - 0.55);
    this.tail.position.set((x + from) / 2, y);
    this.tail.setSize(Math.abs(x - from) + 40 * g.scale, 16 * g.scale + 6);
    this.tail.alpha = 0.8;
  }

  destroy(): void {
    this.round.destroy(true);
  }
}
