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
/** How high it goes, a share of her height; over how many px of the land the wind gets hold of it; and how thick it is as it leaves. */
const RISES = 0.75;
const LEANS = 90;
const THICK = 0.58;

/** One puff: which it is, how far her smoke and the land had gone as it left, where from, and how tall she was. */
type Puff = { readonly n: number; readonly gone: number; readonly way: number; readonly x: number; readonly y: number; readonly tall: number };

/** Px of the page that what she leaves behind at the row `y` goes by for one of the land's way. */
export const leftAt = (g: Pick<Going, "scale" | "rail" | "view">, y: number): number => g.scale * (1 + (DEPTH * (y - g.rail)) / (g.view.height - g.rail));

export class Funnels {
  private readonly smoke: ReturnType<typeof pool>;
  private readonly atlas: SmokeAtlas;
  private air: Puff[] = [];
  /** How far her smoke has gone, px of the land: by the land, and by the clock while that stands (smoke.ts `Flow`). */
  private gone = LONG;
  private way = 0;
  private still = true;
  /** Which puff is next; null while she gives none. */
  private next: number | null = null;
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
    this.next = null;
    this.came = false;
  }

  private puff(n: number, boat: Standing, gone: number, way: number): Puff {
    const [along, up] = MOUTHS[n % 2]!;
    return { n, gone, way, x: boat.x + along * boat.w, y: boat.y - up * boat.h, tall: boat.h };
  }

  /** `boat`: she as she is drawn now, null where there is none or she falls: what is in the air then goes its way. `comes`: she still gives her cloud. */
  draw(g: Going, boat: Standing | null, comes: boolean): void {
    const went = this.still || !g.moving ? 0 : Math.max(0, g.way - this.way);
    this.still = !g.moving;
    const by = g.moving && g.idles ? Math.max(went, IDLES * g.dt) : went;
    this.way = g.way;
    this.gone += by;
    const first = Math.floor(this.gone / EVERY) + 1;
    if (boat === null) {
      this.next = null;
      this.came = false;
      if (!g.moving) this.air = [];
    } else if (comes) this.came = true;
    else if (!g.moving || (this.next === null && !this.came)) {
      // The page opens on her, or stands still: she has been smoking all along.
      this.next = g.moving ? first : null;
      this.air = [];
      for (let n = first - Math.floor(LONG / EVERY); n < first; n++) this.air.push(this.puff(n, boat, n * EVERY, g.way - this.gone + n * EVERY));
    } else {
      this.next ??= first;
      for (; this.next * EVERY <= this.gone; this.next++) {
        const old = by === 0 ? 0 : (this.gone - this.next * EVERY) / by;
        this.air.push(this.puff(this.next, boat, this.next * EVERY, g.way - old * went));
      }
    }
    this.air = this.air.filter((p) => this.gone - p.gone < LONG);
    const rolls = this.atlas.smoke[g.act];
    for (const p of this.air) {
      const d = this.gone - p.gone, u = d / LONG;
      const out = g.way - p.way, up = d - out;
      const k = leftAt(g, p.y + MOUTHS[0][1] * p.tall);
      const a = seed(p.n + 2039);
      const x = p.x + k * (out - LEANS * (1 - Math.exp(-out / LEANS)) + 0.2 * up) + 0.02 * p.tall * Math.sin(p.n * 1.9 + d / 50) * Math.min(1, d / 90);
      const w = p.tall * (0.14 + 0.38 * u ** 0.8 + 0.05 * a);
      const y = p.y - 0.3 * w - p.tall * (RISES * (0.94 + 0.12 * a) * (1 - (1 - u) ** 2.4) + (0.16 * up) / LONG);
      const alpha = THICK * Math.min(1, d / 14) * (1 - u) ** 0.9;
      this.smoke.put(this.atlas.soot, x + 0.05 * w, y + 0.05 * w, w * 1.08, w * 0.8, alpha, -0.2);
      this.smoke.put(rolls[p.n % 3]!, x, y, w, w * 0.72, alpha * 0.7, 0.5 * (a - 0.5));
    }
    this.smoke.end();
  }

  destroy(): void {
    this.smoke.layer.destroy({ children: true });
  }
}
