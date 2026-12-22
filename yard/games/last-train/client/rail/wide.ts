// Wide open: the lever at its third notch (the train's `wide`), the engine's own moment, before the train runs. The night
// drops, the firebox door flies open at the boiler's back and fills the cab with light, fire stands out of the stack, and a
// crest of it goes out through the cab, over the coal and down the train, front to back; each carriage catches as the
// crest reaches it (scenery.ts passes on the cue each `light` is told with). The door stays open and the stack burns
// until the pass is over.
//
// It only happens: nothing of it is a state, so a frame that is not moving draws none of it.

import { Container, Graphics } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DRAW } from "../skin.tsx";
import type { Kit } from "./flames.ts";
import { Flames, Scorch, strip } from "./flames.ts";
import type { Light } from "./light.ts";
import type { Outlines } from "./outline.ts";
import { onStage } from "./outline.ts";
import type { Going, Standing } from "./parts.ts";
import { pool, seed } from "./smoke.ts";
import type { SmokeAtlas } from "./smoke-atlas.ts";

/** The night drops first; then the door, all at once; then the crest is out of the cab. */
const DOOR_MS = 110;
const CREST_MS = 190;
/** How long the crest takes to go one carriage's length on its own; with no next carriage lit it goes off the end. */
const LENGTH_MS = 120;
const SPENT_MS = 240;
/** With no word that the pass is over, it is over this long after the lever was thrown: longer than the longest train's pass. */
const MOST_MS = 30_000;
const SHUT_MS = 520;

/** The engine's drawing (char.engine.idle), in its px from its box's corner: its stack's mouth, its firebox door, its cab. */
const E = { w: 1535, h: 496, stack: { left: 196, right: 360, y: 14 }, door: { x: 770, top: 196, foot: 296 }, cab: { right: 1160, top: 120, floor: 298 }, coal: { x: 1345, y: 200 } } as const;

const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export class Wide {
  /** Behind the train: the light in the cab, seen between its posts, and the fire that comes out of the door. */
  readonly back = new Container();
  /** Over it: the light on whoever stands in the cab, the stack's fire, and the crest. */
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly atlas: SmokeAtlas;
  private readonly kit: Kit;
  private readonly cab = new Graphics();
  private readonly cast = new Graphics();
  private readonly door = new Graphics();
  private readonly inCab = new Container();
  private readonly atStack = new Container();
  private readonly onTop = new Container();
  private readonly beds = { jet: strip(0, 1, () => 0, -0.12), stack: strip(0, 1, () => 0, -0.1), crest: strip(-0.5, 1, () => 0, -0.3) };
  private readonly fires: { readonly jet: Flames; readonly stack: Flames; readonly crest: Flames };
  private readonly sparks;
  private lit: Scorch | null = null;
  private at = Number.NEGATIVE_INFINITY;
  private shut = Number.POSITIVE_INFINITY;
  /** The crest: where it is, the carriage it is going to, and when it was last sent on. */
  private x = Number.NaN;
  private y = 0;
  private to: FigureId | null = null;
  private sent = 0;
  private time = 0;
  /** How far open the door is this frame, for the engine's own drawing. */
  private open = 0;

  constructor(outlines: Outlines, atlas: SmokeAtlas, kit: Kit) {
    this.outlines = outlines;
    this.atlas = atlas;
    this.kit = kit;
    this.fires = { jet: new Flames(kit), stack: new Flames(kit), crest: new Flames(kit) };
    this.sparks = pool(70, atlas.spark);
    this.back.addChild(this.cab, this.inCab, this.door);
    this.front.addChild(this.cast, this.atStack, this.onTop, this.sparks.layer);
    this.back.visible = this.front.visible = false;
  }

  /** The lever is thrown. */
  start(clock: number): void {
    this.at = clock;
    this.shut = clock + MOST_MS;
    this.x = Number.NaN;
    this.to = null;
    this.sent = clock + CREST_MS;
  }

  /** `who` is set alight: the crest goes on to it. */
  light(who: FigureId, clock: number): void {
    if (!this.on(clock)) return;
    this.to = who;
    this.sent = clock;
  }

  /** The pass is over: the door shuts. */
  over(clock: number): void {
    this.shut = Math.min(this.shut, clock);
  }

  private on(clock: number): boolean {
    return clock - this.at >= 0 && clock < this.shut + SHUT_MS;
  }

  /** The light of the open door on the engine's own drawing, from the boiler's back to the tender's end, under its wheels' own. */
  dress(who: FigureId, engine: FigureId, art: string, under: Container, foot: { readonly x: number; readonly y: number }): void {
    if (who !== engine) return;
    const o = this.open > 0 ? this.outlines.of(art) : null;
    if (o === null) {
      if (this.lit?.mesh != null && !this.lit.mesh.destroyed) this.lit.mesh.visible = false;
      return;
    }
    this.lit ??= new Scorch(this.kit, o.art.texture);
    this.lit.on(under, this.kit.part(o, E.door.x / E.w, 1, 0.24), o.art.texture, foot.x, foot.y);
    this.lit.mesh!.visible = true;
    this.lit.set(o, 1.5 * this.open, 0, 0, 0, 0.92 + 0.08 * Math.sin(this.time * 19));
  }

  /** Returns how much deeper the night is for it, 0 to 1. */
  draw(g: Going, light: Light): number {
    const seen = g.moving && this.on(g.clock);
    this.back.visible = this.front.visible = seen;
    this.open = 0;
    if (!seen) return 0;
    this.time += (g.dt / 1000) * (1.2 + 0.5 * g.rush);
    const t = this.time;
    const age = g.clock - this.at;
    const shut = 1 - smooth((g.clock - this.shut) / SHUT_MS);
    const u = clamp((age - DOOR_MS) / 90);
    // The door flies past its stop and comes back: the first light is the most.
    const burst = Math.exp(-Math.max(0, age - DOOR_MS - 60) / 260);
    const open = smooth(u) * shut;
    const flicker = 0.9 + 0.07 * Math.sin(t * 17) + 0.05 * Math.sin(t * 41);
    this.open = open * (0.72 + 0.5 * burst) * flicker;
    const e = g.engine;
    const drawing = this.outlines.of(e.art);
    if (drawing === null) return 0;
    const k = e.h / E.h;
    const X = (x: number): number => onStage(drawing, e, E.h, x, 0).x;
    const Y = (y: number): number => onStage(drawing, e, E.h, 0, y).y;
    this.lights(X, Y, open, flicker);
    this.burns(g, X, Y, k, t, open, burst);
    if (age > CREST_MS) this.runs(g, X, Y, e, t, light);
    this.throws(X, Y, k, t, open, burst, g.rush);
    this.sparks.end();
    if (open > 0) {
      light.shine(X(980), 0.4 * e.h, open * flicker * (1 + 1.5 * burst), e.w * (0.5 + 0.5 * burst));
      light.shine(X(280), e.h, open * flicker * (0.45 + 0.9 * burst), e.w * (0.4 + 0.3 * burst));
    }
    return 0.62 * smooth(age / 90) * shut;
  }

  private lights(X: (x: number) => number, Y: (y: number) => number, open: number, flicker: number): void {
    const { door, cab } = E;
    const quad = (g: Graphics, points: readonly (readonly [number, number])[], ink: string, alpha: number): void => {
      g.poly(points.map(([x, y]) => ({ x: X(x), y: Y(y) }))).fill({ color: ink, alpha });
    };
    this.cab.clear();
    this.cast.clear();
    this.door.clear();
    if (open <= 0) return;
    // In the cab, behind its posts: the whole of it lit, and brighter nearer the door.
    quad(this.cab, [[door.x, cab.top - 10], [cab.right, cab.top - 10], [cab.right, cab.floor], [door.x, cab.floor]], DRAW.lamp, 0.55 * open);
    quad(this.cab, [[door.x, door.top - 40], [cab.right - 60, cab.top], [cab.right - 60, cab.floor], [door.x, cab.floor]], DRAW.lamp, 0.6 * open * flicker);
    quad(this.cab, [[door.x, door.top - 14], [cab.right - 170, cab.top + 40], [cab.right - 170, cab.floor], [door.x, cab.floor]], DRAW.white, 0.75 * open * flicker);
    // On whoever stands before it.
    quad(this.cast, [[door.x + 26, cab.top + 24], [cab.right - 40, cab.top + 24], [cab.right - 40, cab.floor], [door.x + 26, cab.floor]], DRAW.lamp, 0.2 * open * flicker);
    // The door, seen edge on: its mouth, white, and the iron of it swung back over the footplate.
    const wide = 30 * open;
    this.door.ellipse(X(door.x + 6), Y((door.top + door.foot) / 2), Math.abs(X(wide) - X(0)), (Y(door.foot) - Y(door.top)) / 2).fill({ color: DRAW.white });
  }

  private burns(g: Going, X: (x: number) => number, Y: (y: number) => number, k: number, t: number, open: number, burst: number): void {
    const { jet, stack } = this.fires;
    const { door } = E;
    // Out of the door, along the cab and out of its back.
    const tall = (door.foot - door.top) * k;
    jet.on(this.inCab, this.beds.jet);
    this.inCab.position.set(X(door.x), Y(door.top));
    this.inCab.rotation = Math.PI / 2;
    this.inCab.scale.set(tall);
    jet.set(t * 1.9, 0.3, open * (0.85 + 0.2 * burst), 0, 3 + 3.6 * burst, -0.1, 0.34, 0.34, 0, 0, 0.12 + 0.25 * burst);
    // And up out of the stack.
    const across = (E.stack.right - E.stack.left) * k;
    stack.on(this.atStack, this.beds.stack);
    this.atStack.position.set(X(E.stack.left), Y(E.stack.y));
    this.atStack.scale.set(across);
    stack.set(t * 1.7, 0.71, open * (0.9 + 0.15 * burst), 0, (1.6 + 1.5 * burst) * (1 - 0.2 * g.rush), 0.4 + 1.2 * g.rush, 0.4, 0.3, 0, 0, 0.16 + 0.28 * burst);
  }

  /** The crest: out of the cab, over the coal, and along the tops of the carriages as far as they are alight. */
  private runs(g: Going, X: (x: number) => number, Y: (y: number) => number, e: Standing, t: number, light: Light): void {
    const { crest } = this.fires;
    const s = this.to === null ? undefined : g.standing.find((x) => x.id === this.to);
    const o = s === undefined ? null : this.outlines.of(s.art);
    const length = s?.w ?? 0.36 * e.w;
    if (Number.isNaN(this.x)) {
      this.x = X(E.cab.right - 120);
      this.y = Y(E.cab.top + 90);
    }
    // To the middle of the carriage that has just caught, and on at its own pace until the next is told.
    const idle = g.clock - this.sent;
    const goal = s === undefined ? X(E.coal.x + 120) : s.x + 0.3 * s.w;
    this.x += Math.max(0, goal - this.x) * (1 - Math.exp(-g.dt / 34)) + (g.dt / LENGTH_MS) * length * 0.55;
    // Over what each carries, at its middle height, so it runs level and is not thrown about by every funnel.
    const over = s !== undefined && o !== null ? s.y - (s.h / (o.art.bottom - o.art.top)) * (o.tops.reduce((a, b) => a + b, 0) / o.tops.length) : Y(E.coal.y);
    this.y += (over - this.y) * (1 - Math.exp(-g.dt / 40));
    const spent = 1 - smooth((idle - SPENT_MS * 0.4) / SPENT_MS);
    const up = smooth((g.clock - this.at - CREST_MS) / 90) * spent;
    if (this.fires.crest.mesh !== null) this.fires.crest.mesh.visible = up > 0;
    crest.on(this.onTop, this.beds.crest);
    this.onTop.position.set(this.x, this.y);
    this.onTop.scale.set(length * 1.15);
    crest.set(t * 2.3, 0.52, 1.25 * up, 0, 0.46, 1.5, 0.62, 0.44, 1.7);
    light.shine(this.x, 0.5 * length, 1.5 * up, 0.8 * length);
    if (up <= 0) return;
    for (let i = 0; i < 16; i++) {
      const c = t * 3.1 + i / 16;
      const n = Math.floor(c);
      const v = c - n;
      const a = seed(n * 17 + i * 71);
      const b = seed(n * 29 + i * 43 + 3);
      this.sparks.put(this.atlas.spark, this.x + length * (0.7 * v + 0.5 * (a - 0.6)), this.y - length * (0.1 + (0.2 + 0.5 * b) * v * (1.4 - v)), length * (0.12 + 0.12 * b), length * 0.045, up * (1 - v) ** 0.7, -0.5 + 0.9 * v);
    }
  }

  /** Sparks out of the stack and the cab's back. */
  private throws(X: (x: number) => number, Y: (y: number) => number, k: number, t: number, open: number, burst: number, rush: number): void {
    for (let i = 0; i < 34; i++) {
      const stack = i % 3 !== 0;
      const c = t * (1.1 + 0.1 * (i % 5)) + i / 34;
      const n = Math.floor(c);
      const u = c - n;
      const a = seed(n * 13 + i * 37);
      const b = seed(n * 31 + i * 19 + 7);
      const far = (stack ? 260 + 620 * a : 300 + 500 * a) * (1 + 0.9 * rush) * u * (0.4 + 0.6 * u);
      const up = (stack ? 220 + 330 * b * (0.6 + burst) : 40 + 90 * b) * (1 - (1 - u) ** 2);
      const from = stack ? { x: 280 + 120 * (a - 0.5), y: E.stack.y } : { x: E.cab.right - 40, y: 160 + 90 * b };
      this.sparks.put(this.atlas.spark, X(from.x + far), Y(from.y - up), (52 + 40 * a) * k, (19 + 10 * b) * k, open * (1 - u ** 2) * (0.5 + 0.5 * Math.min(1, burst * 2 + rush)), Math.atan2(-(1 - u) * 1.2, 0.5 + u));
    }
  }

  /** It is over, now. */
  settle(): void {
    this.at = Number.NEGATIVE_INFINITY;
    this.shut = Number.NEGATIVE_INFINITY;
  }

  destroy(): void {
    for (const f of Object.values(this.fires)) f.destroy();
    this.lit?.destroy();
    for (const b of Object.values(this.beds)) b.destroy(true);
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
  }
}
