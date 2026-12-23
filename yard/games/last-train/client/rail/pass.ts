// The run of the train, seen car by car: as the turn's cars fire, a light goes from the engine down the couplings to
// each car in its turn, the car it reaches lights up and works, and stays lit behind it, while the ones still to come
// wait in a little shade. So the order the train fires in, and how far it has got, is seen without a word (beats.tsx:
// the cues `pass`, `car` and `ran`).

import { Container, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DRAW } from "../skin.tsx";
import type { Going, Standing } from "./parts.ts";

/** How long the light takes from one car to the next, and how a car's own light goes from its flare to its glow. */
/** The pass is a stage event. It reaches the next carriage in about two 30 fps frames. */
export const GO_MS = 50;
const FLARE_MS = 420;
const OUT_MS = 650;
/** A car still to come, against one at work. */
const WAITING = 0.74;

type Lit = { readonly at: number; readonly glow: Sprite };
type Run = { readonly from: FigureId; readonly who: FigureId; readonly at: number };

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
  /** The short stage-time runs in flight. Keeping them as a queue prevents a fast repeat from erasing its predecessor. */
  private runs: Run[] = [];

  constructor() {
    for (const s of [this.tail, this.spark]) {
      s.anchor.set(0.5);
      s.blendMode = "add";
      s.visible = false;
      this.front.addChild(s);
    }
  }

  start(clock: number, engine: FigureId): void {
    this.reset();
    this.on = true;
    this.since = clock;
    this.runs = [{ who: engine, from: engine, at: clock }];
  }

  car(clock: number, who: FigureId): void {
    const from = this.runs.at(-1)?.who ?? who;
    this.runs.push({ who, from, at: clock });
    this.light(who, clock + GO_MS);
  }

  ran(clock: number): void {
    if (!this.on) return;
    this.on = false;
    this.ended = clock;
  }

  /**
   * How bright a vehicle is drawn while the pass goes by, against its own brightness `own`: one still to come in a
   * little shade, one the light has reached in full, a car Drag had stopped too (a highball runs it).
   */
  value(who: FigureId, clock: number, own: number): number {
    const on = this.on ? smooth((clock - this.since) / 160) : 1 - smooth((clock - this.ended) / OUT_MS);
    const l = this.lit.get(who);
    const lit = l === undefined ? 0 : smooth((clock - l.at) / 90) * on;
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

  private reset(): void {
    for (const l of this.lit.values()) {
      l.glow.visible = false;
      this.idle.push(l.glow);
    }
    this.lit.clear();
    this.runs = [];
  }

  clear(): void {
    this.on = false;
    this.ended = Number.NEGATIVE_INFINITY;
    this.reset();
    this.spark.visible = false;
    this.tail.visible = false;
  }

  draw(g: Going): void {
    const t = g.stage ?? g.clock;
    const gone = this.on ? 0 : smooth((t - this.ended) / OUT_MS);
    if (!g.moving || (!this.on && gone >= 1)) {
      if (this.lit.size > 0) this.clear();
      this.spark.visible = false;
      this.tail.visible = false;
      return;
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
    for (let i = this.runs.length - 1; i >= 0; i--) if (t - this.runs[i]!.at >= GO_MS + 30) this.runs.splice(i, 1);
    const go = this.runs.findLast((run) => t >= run.at && t < run.at + GO_MS);
    const a = go === undefined ? undefined : at(go.from);
    const b = go === undefined ? undefined : at(go.who);
    const u = go === undefined ? 1 : (t - go.at) / GO_MS;
    const flying = a !== undefined && b !== undefined && a !== b && u >= 0 && u < 1;
    this.spark.visible = flying;
    this.tail.visible = flying;
    if (!flying) return;
    // From the couplings' height, along the train's underside.
    const y = g.rail - 26 * g.scale;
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
