// What the Riverboat Queen's two funnels give for as long as she keeps up beside the train: small puffs, now out of the
// one and now out of the other, that go up, lean back in the wind the train makes and are left behind with the land. Thin,
// for they go over the last cars. The cloud she comes out of is arrival.ts's; this takes over from its last puffs as she
// stands level.
//
// Regression (a stranger's look, 2026-12-24): the cloud broke off as the hand was dealt, and both her funnels stood cold
// all through her fight while her wheel turned.

import { DEPTH } from "./land.ts";
import type { Going, Standing } from "./parts.ts";
import { BEAT, IDLES, pool, seed } from "./smoke.ts";
import type { SmokeAtlas } from "./smoke-atlas.ts";

/** Where the mouth of each funnel is in her picture, shares of its width from her feet and of its height over them. */
export const MOUTHS = [[0.0094, 0.79], [0.0802, 0.79]] as const;
/** A puff leaves one of them every so many px of the land, and is gone so many after. */
const EVERY = BEAT / 2;
const LONG = 560;
/** Px of the land a puff goes up over before the wind has it whole, and how high it goes, a share of her height. */
const LEANS = 60;
const RISES = 0.52;
/** So thick as she comes level, after the cloud, and for so many puffs; then so. */
const THICK = { first: 0.85, puffs: 14, then: 0.56 } as const;

/** One puff: which it is, how far her smoke and the land had gone as it left, where from, and how tall she was. */
type Puff = { readonly n: number; readonly gone: number; readonly way: number; readonly x: number; readonly y: number; readonly tall: number; readonly thick: number };

export class Funnels {
  private readonly smoke: ReturnType<typeof pool>;
  private readonly atlas: SmokeAtlas;
  private air: Puff[] = [];
  /** How far her smoke has gone, px of the land: by the land, and by the clock while that stands (smoke.ts `Flow`). */
  private gone = LONG;
  private way = 0;
  private still = true;
  /** Which puff is next, and which was the first after she came; null while she gives none. */
  private next = 0;
  private from: number | null = null;
  /** Whether she was seen to come. */
  private came = false;

  constructor(atlas: SmokeAtlas) {
    this.atlas = atlas;
    this.smoke = pool(2 * (Math.ceil(LONG / EVERY) + 2), atlas.soot);
  }

  get front() {
    return this.smoke.layer;
  }

  clear(): void {
    this.air = [];
    this.from = null;
    this.came = false;
  }

  private puff(n: number, boat: Standing, gone: number, way: number, thick: number): Puff {
    const [along, up] = MOUTHS[n % 2]!;
    return { n, gone, way, x: boat.x + along * boat.w, y: boat.y - up * boat.h, tall: boat.h, thick };
  }

  /** `boat`: she as she is drawn now, null where there is none or she falls: what is in the air then goes its way. `comes`: her cloud is still hers. */
  draw(g: Going, boat: Standing | null, comes: boolean): void {
    const went = this.still || !g.moving ? 0 : Math.max(0, g.way - this.way);
    this.still = !g.moving;
    const by = g.moving && g.idles ? Math.max(went, IDLES * g.dt) : went;
    this.way = g.way;
    this.gone += by;
    if (boat === null) {
      this.from = null;
      this.came = false;
      if (!g.moving) this.air = [];
    } else if (comes) this.came = true;
    else if (!g.moving || (this.from === null && !this.came)) {
      // The page opens on her, or stands still: she has been smoking all along.
      this.next = Math.floor(this.gone / EVERY) + 1;
      this.from = g.moving ? Number.NEGATIVE_INFINITY : null;
      this.air = [];
      for (let n = this.next - Math.floor(LONG / EVERY); n < this.next; n++) {
        const old = this.gone - n * EVERY;
        this.air.push(this.puff(n, boat, n * EVERY, g.way - old, THICK.then));
      }
    } else {
      if (this.from === null) this.from = this.next = Math.floor(this.gone / EVERY) + 1;
      for (; this.next * EVERY <= this.gone; this.next++) {
        const old = by === 0 ? 0 : (this.gone - this.next * EVERY) / by;
        const thick = THICK.then + (THICK.first - THICK.then) * Math.max(0, 1 - (this.next - this.from) / THICK.puffs);
        this.air.push(this.puff(this.next, boat, this.next * EVERY, g.way - old * went, thick));
      }
    }
    this.air = this.air.filter((p) => this.gone - p.gone < LONG);
    const rolls = this.atlas.smoke[g.act];
    for (const p of this.air) {
      const d = this.gone - p.gone, u = d / LONG;
      const out = g.way - p.way, up = d - out;
      // As fast as the water goes by where she sails.
      const k = g.scale * (1 + (DEPTH * (p.y + MOUTHS[0][1] * p.tall - g.rail)) / (g.view.height - g.rail));
      const a = seed(p.n + 2039);
      const x = p.x + k * (out - 0.6 * LEANS * (1 - Math.exp(-out / LEANS)) + 0.2 * up) + 0.02 * p.tall * Math.sin(p.n * 1.9 + d / 50) * Math.min(1, d / 90);
      const w = p.tall * (0.12 + 0.3 * u ** 0.75 + 0.04 * a);
      const y = p.y - 0.25 * w - p.tall * RISES * (0.92 + 0.16 * a) * (0.72 * (1 - Math.exp(-d / (1.6 * LEANS))) + 0.28 * u) - 0.16 * p.tall * (up / LONG);
      const alpha = p.thick * Math.min(1, d / 14) * (1 - u);
      this.smoke.put(this.atlas.soot, x + 0.05 * w, y + 0.05 * w, w * 1.08, w * 0.8, alpha, -0.2);
      this.smoke.put(rolls[p.n % 3]!, x, y, w, w * 0.72, alpha * 0.7, 0.5 * (a - 0.5));
    }
    this.smoke.end();
  }

  destroy(): void {
    this.smoke.layer.destroy({ children: true });
  }
}
