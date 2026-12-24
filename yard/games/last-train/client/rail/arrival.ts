// How an act's boss gets to his place beside the train (arrival.ts has the times; the page's board and his plates go by
// the same ones): his smoke rolls in over the caboose, then he comes up from behind it, each in his own way. A train
// steams up smoothly and passes a hand's breadth ahead before it settles into step; a town on wheels heaves itself on by
// one turn of its wheels at a time, and hers rattles at each; a rider overtakes and lets himself fall back, and so does a boat,
// showing off; a wagon on the road bounces past on its springs in a cloud of its own light, well ahead of its place, and lets
// itself fall back; and one that casts her train goes along under all of it, and slower the further on, and stands level as it
// says its line, its arm still to fold in (copies.ts). It is all how he rides about his place (`Carry`), so a press has him
// there without a jump.
//
// Every time here is the stage's, which his plates and his line wait by. Regression (a stranger's film, 2026-12-24): he
// went by the ride's own clock, which loses time where a frame takes longer than 100 ms, so on a slow machine his signs,
// his health and his line stood over an empty field for a second or more before he came.

import type { Texture } from "pixi.js";
import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Carry, SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import { aspectOf } from "../art.tsx";
import type { Comer } from "../arrival.ts";
import { CASTS_FROM, SETTLES_MS } from "../arrival.ts";
import { reachOf } from "../reach.ts";
import { DRAW } from "../skin.tsx";
import type { Going, Standing } from "./parts.ts";
import { pool, seed } from "./smoke.ts";
import type { SmokeAtlas } from "./smoke-atlas.ts";

/** How long a press takes to have him there, ms. */
const THERE_MS = 170;
/** Until this share of his way he is behind the page's edge. */
const SEEN = { train: 0.5, casts: CASTS_FROM, rides: 0.62, overtakes: 0.16, boat: 0.5, wagon: 0.5 } as const;
/** One who came this evening already is seen from the first. */
const SHORT_MS = 1500;
/** Until this share of the time he is still far enough off that his place may move. */
const SETTLES = 0.5;
/** The turns of a town's wheels that heave it on, on the beat they are heard at (audio/roll.ts `comes`): when each begins and ends, and how much of the way is left after it. */
const HEAVES = [
  { from: 0.53, to: 0.7, left: 0.52 },
  { from: 0.77, to: 0.9, left: 0.13 },
  { from: 0.93, to: 1, left: 0 },
] as const;

const clamp = (u: number): number => Math.max(0, Math.min(1, u));
const smooth = (u: number): number => clamp(u) ** 2 * (3 - 2 * clamp(u));

/** How much of the way is left at `v` of it, 1 to 0; under 0 he is ahead of his place. */
function left(how: Comer, v: number): number {
  switch (how) {
    case "town": {
      let from = 1;
      for (const h of HEAVES) {
        if (v < h.from) return from;
        if (v < h.to) return from + (h.left - from) * smooth((v - h.from) / (h.to - h.from));
        from = h.left;
      }
      return 0;
    }
    case "casts":
      return (1 - clamp((v - SEEN.casts) / (1 - SEEN.casts))) ** 1.5;
    case "rides": {
      const u = clamp((v - SEEN.rides) / (1 - SEEN.rides));
      return u < 0.58 ? 1 - 1.16 * (1 - (1 - u / 0.58) ** 2.4) : -0.16 * (1 - smooth((u - 0.58) / 0.42));
    }
    case "wagon": {
      const u = clamp((v - SEEN.wagon) / (1 - SEEN.wagon));
      return u < 0.6 ? 1 - 1.3 * (1 - (1 - u / 0.6) ** 2) : -0.3 * (1 - smooth((u - 0.6) / 0.4));
    }
    // The whole of his train goes by before him: fast, and then it is braked to her pace.
    case "overtakes": {
      const u = clamp((v - SEEN.overtakes) / (1 - SEEN.overtakes));
      return (1 - u) ** 1.7 - 0.006 * Math.sin(Math.PI * u ** 4);
    }
    case "boat": {
      const u = clamp((v - SEEN.boat) / (1 - SEEN.boat));
      return u < 0.6 ? 1 - 1.12 * (1 - (1 - u / 0.6) ** 2.3) : -0.12 * (1 - smooth((u - 0.6) / 0.4));
    }
    default: {
      const u = clamp((v - SEEN.train) / (1 - SEEN.train));
      return (1 - u) ** 2.3 - 0.022 * Math.sin(Math.PI * u ** 3);
    }
  }
}

/** A bank of smoke rolling in from behind over the caboose: so many billows, each this long out and back. */
const BANK = { billows: 11, every: 0.034, lasts: 0.4, from: 0.1 } as const;
/**
 * The bank before the Riverboat Queen is her own (a player's look, 2026-12-24: it stood over the caboose, and her two
 * funnels gave none): out of them as they come onto the page, one after the other and up into it, thick and then thinner
 * until she is level. Where each funnel's mouth is in her picture, shares of its width from her feet and of its height over
 * them; how many puffs, from when to when, shares of her way; and how long one lasts.
 */
const FUNNELS = { at: [[0.0094, 0.79], [0.0802, 0.79]], puffs: 44, from: 0.54, to: 1, lasts: 0.27 } as const;
/**
 * How far along the dust of a rider or a wagon is at `v` of his way, shares of the page's height and of his own way in: it comes on ahead
 * of him, and in with him behind his horse. Regression (films, 2026-12-24): it stood in one place for two seconds.
 */
const dustAt = (how: "rides" | "wagon", v: number, height: number, far: number): number => (0.18 - 0.5 * clamp((v - BANK.from) / (SEEN[how] - BANK.from))) * height - 0.8 * (1 - left(how, v)) * far;
/** From this share of its time on a billow is left behind with the land. */
const LEFT = 0.6;

type On = { readonly how: Comer; readonly who: ReadonlySet<FigureId>; readonly at: number; readonly ms: number; readonly far: number; ended: { readonly at: number; readonly left: number } | null };

export class Arrival {
  private on: On | null = null;
  private readonly smoke: ReturnType<typeof pool>;
  private readonly atlas: SmokeAtlas;
  /** Which heave of a town's the train has felt. */
  private felt = 0;

  constructor(atlas: SmokeAtlas) {
    this.atlas = atlas;
    this.smoke = pool((BANK.billows + FUNNELS.puffs) * 2, atlas.soot);
  }

  /** Drawn over the figures: he comes out from under it. */
  get front() {
    return this.smoke.layer;
  }

  /** The scene stands `foes`; those with `comes` are on their way, and once none has they are there. `before`: how long the train is that runs before them. */
  place(how: Comer | null, foes: readonly StageFigure[], view: SceneryView, clock: number, moving: boolean, before = 0): void {
    const due = foes.filter((f) => f.comes !== undefined);
    if (how === null || due.length === 0 || !moving) return this.there(clock);
    // Regression (a player's look, 2026-12-24): half its width was taken for what stands left of its feet, and the tip of
    // the Riverboat Queen's rake lay at the page's edge for the 3.5 s before she came.
    const first = Math.min(...due.map((f) => f.feet.x - reachOf(f.art, f.faces).left * f.height * aspectOf(f.art)));
    const who = new Set(due.map((f) => f.id));
    const far = view.right + 30 - first + before;
    // What is his comes to the scene after him, a step of the replay later, and moves his place: it is one coming. He who
    // is there has come, however long the scene goes on saying so.
    if (this.on !== null) {
      if (clock - this.on.at < SETTLES * this.on.ms) this.on = { ...this.on, who, far };
      return;
    }
    this.felt = 0;
    this.on = { how, who, at: clock, ms: Math.max(...due.map((f) => f.comes!)) + (how === "casts" ? 0 : SETTLES_MS), far, ended: null };
  }

  /** He is there now, from wherever he is. */
  private there(clock: number): void {
    const { on } = this;
    if (on === null || on.ended !== null) return;
    if (clock - on.at < on.ms) on.ended = { at: clock, left: this.leftAt(clock) };
  }

  clear(): void {
    this.on = null;
  }

  private share(clock: number): number {
    const { at, ms } = this.on!;
    const v = (clock - at) / ms;
    // Nobody waits for the smoke of one seen this evening already.
    return ms < SHORT_MS ? 0.5 + v / 2 : v;
  }

  private leftAt(clock: number): number {
    const { on } = this;
    if (on === null) return 0;
    if (on.ended !== null) return on.ended.left * (1 - smooth((clock - on.ended.at) / THERE_MS));
    return clock - on.at >= on.ms ? 0 : left(on.how, this.share(clock));
  }

  /**
   * How far the train's clock goes on in a frame that took `dt`, 100 ms at the most: while somebody comes, as far as the
   * stage's own time, by which his plates stand there. Regression (a player's look, 2026-12-24): where frames were slower,
   * the Riverboat Queen's bar, her bet and her line stood over an empty river for a second and a half before she came.
   */
  step(clock: number, dt: number, staged: number): number {
    const { on } = this;
    return on !== null && on.ended === null && clock - on.at < on.ms ? Math.max(dt, staged) : dt;
  }

  /** Whether `who` is on his way. */
  comes(who: FigureId, clock: number): boolean {
    const { on } = this;
    return on !== null && on.who.has(who) && (on.ended === null ? clock - on.at < on.ms : clock - on.ended.at < THERE_MS);
  }

  carry(base: Carry, clock: number): Carry {
    if (this.on === null) return base;
    const way = this.leftAt(clock);
    // A wagon rocks from one side to the other of the road, less and less as it draws up.
    const rocks = this.on.how === "wagon" && this.on.ended === null ? Math.min(1, 3 * Math.abs(way)) * Math.sin(clock / 95) : 0;
    return { ...base, dx: base.dx + way * this.on.far, dy: base.dy - 5 * Math.abs(rocks), turn: base.turn + 0.035 * rocks, past: true };
  }

  /** The heaves of a town's wheels since the last frame: the ground gives under each. */
  heaved(clock: number): boolean {
    if (this.on === null || this.on.how !== "town" || this.on.ended !== null) return false;
    const n = HEAVES.filter((h) => this.share(clock) >= h.from).length;
    const more = n > this.felt;
    this.felt = n;
    return more;
  }

  /** What her funnels give (`FUNNELS`): each puff goes up out of it, at first as fast as she goes, and is left behind with the land. */
  private puffs(on: On, boat: Standing, rolls: readonly Texture[], height: number, clock: number, over: number): void {
    const v = (clock - on.at) / on.ms;
    const now = this.leftAt(clock);
    for (let i = 0; i < FUNNELS.puffs; i++) {
      const born = FUNNELS.from + (FUNNELS.to - FUNNELS.from) * (i / FUNNELS.puffs) ** 1.3;
      const u = (v - born) / FUNNELS.lasts;
      if (u <= 0 || u >= 1) continue;
      const [mouth, a] = [FUNNELS.at[i % 2]!, seed(i + 1093)];
      const w = height * (0.06 + 0.15 * u ** 0.8 + 0.02 * a);
      const x = boat.x + mouth[0] * boat.w + (left(on.how, born) - now) * on.far * (1 - (1 - u) ** 3) + 0.27 * height * u ** 1.4;
      const y = boat.y - mouth[1] * boat.h - 0.3 * w - 0.27 * height * (1 - (1 - u) ** 1.7);
      const alpha = Math.min(1, 16 * u) * (1 - u) ** 0.9 * (1 - 0.5 * (i / FUNNELS.puffs) ** 2) * over;
      this.smoke.put(this.atlas.soot, x + 0.05 * w, y + 0.05 * w, w * 1.08, w * 0.8, alpha, -0.2);
      this.smoke.put(rolls[i % 3]!, x, y, w, w * 0.72, alpha * 0.5, 0.5 * (a - 0.5));
    }
  }

  /** `boat`: who comes by water, as she is drawn now. */
  draw(g: Going, height: number, clock: number, boat: Standing | null = null): void {
    const { on, smoke } = this;
    if (on !== null && g.moving && on.ms >= SHORT_MS) {
      const over = on.ended === null ? 1 : 1 - clamp((clock - on.ended.at) / (2 * THERE_MS));
      const rides = on.how === "rides" || on.how === "wagon" ? on.how : null;
      // Dust is of the ground it comes from; a wagon's is the steam of its organ, in the light of its great bottle.
      const rolls = rides === "wagon" ? this.atlas.steam : this.atlas.smoke[g.act];
      smoke.layer.tint = rides === "wagon" ? DRAW.lamp : rides === "rides" ? DRAW.wash : DRAW.white;
      for (let i = 0; i < BANK.billows; i++) {
        const v = (clock - on.at) / on.ms, born = BANK.from + i * BANK.every;
        const u = (v - born) / BANK.lasts;
        if (u <= 0 || u >= 1) continue;
        // It rolls in with the wind of him behind it, stands, and is left behind with the land.
        const [a, b] = [seed(i + 71), seed(i + 311)];
        const reach = (0.12 + 0.14 * a) * height * (rides !== null ? 1.5 : 1.7);
        const x = g.view.right + 0.09 * height - reach * Math.sin(Math.PI * Math.min(1, 1.12 * u)) + (rides !== null ? dustAt(rides, Math.min(v, born + LEFT * BANK.lasts), height, on.far) : 0) + 0.42 * height * Math.max(0, u - LEFT);
        // A rider's is the dust of the ground, under the rail; a train's stands over the caboose.
        const y = rides !== null ? g.rail + (0.2 + 0.12 * b) * height - 0.03 * height * u : g.rail - (0.05 + 0.17 * b) * height - 0.08 * height * u;
        const w = height * (0.14 + 0.13 * u + 0.05 * a) * (rides !== null ? 0.85 : 1);
        const alpha = Math.min(1, 6 * u) * Math.min(1, 3 * (1 - u)) * over;
        const roll = rolls[i % 3]!;
        if (rides === null) smoke.put(this.atlas.soot, x + 0.05 * w, y + 0.06 * w, w * 1.08, w * 0.76, alpha, -0.2);
        smoke.put(roll, x, y, w, w * 0.68, alpha * (rides !== null ? 0.75 : 0.5), 0.3 * (a - 0.5));
      }
      // She is let go of a moment before she is level: what is in the air by then goes up and is gone by itself.
      if (on.how === "boat" && boat !== null) this.puffs(on, boat, rolls, height, clock, Math.abs(on.ended?.left ?? 0) < 0.02 ? 1 : over);
    }
    smoke.end();
  }

  destroy(): void {
    this.smoke.layer.destroy({ children: true });
  }
}
