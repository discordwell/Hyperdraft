// What lives on the title (2026-12-23): Wren breathes before the shut gate, and now and then something knocks behind it.
// Its bars jump, dust comes down, and she looks round. Drawn a pixel to a cell over the painted scene (theatre.tsx).

import type { Painted } from "../../../../packages/shell/src/art/coming.ts";
import { INK as I } from "../skin.tsx";
import { LEAVES } from "../her-times.ts";
import type { Stamp } from "./batch.ts";
import { tallOf } from "./cast.ts";
import { SHADE, flat, solid, surface } from "./paint.ts";
import { standWren, wrenOn } from "./stage.ts";
import { noise, type Raster } from "./voxels.ts";
import { entrance, titleHero } from "./world.ts";
import { REST, between, type Body } from "./wren.ts";
import { Actor } from "./actor.ts";

/** When it first knocks and how often after that; the blows of one knock, from its first (ms), how long the bars are up at each, and how long ahead its sound is asked for. */
export const KNOCK = { first: 3200, every: 9000, blows: [0, 340], up: 90, ahead: 150 } as const;
/** She looks round this long after it, for so long, her head and her chest turned so far (degrees); a turn takes so long. */
const LOOKS = { after: 260, ms: 1900, head: 104, chest: 26, turn: 170 } as const;
/** The dust under the gate's arch: how many bits, how far they lie to each side of its middle, and how they fall. */
const DUST = { bits: 32, half: 42, ms: 1100, from: .24, falls: .42 } as const;
/** How long a breath takes, and how often and how long she blinks. */
const BREATH = 3400, BLINK = { every: 4700, ms: 130 } as const;
const HANDS = { lead: { kind: "pick" }, off: null } as const;
const ease = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v*v*(3-2*v); };

/** How long ago the last knock began, `t` ms after the page came; null before the first. */
export const knockedFor = (t: number): number | null => t < KNOCK.first ? null : (t-KNOCK.first)%KNOCK.every;
/** How many knocks there have been. */
export const knocksBy = (t: number): number => t < KNOCK.first ? 0 : 1+Math.floor((t-KNOCK.first)/KNOCK.every);

/** Her body `t` ms after the page came, in steps coarse enough that most of them are the one before. */
function bodyAt(t: number): Body {
  const breath = Math.round(2*(1-Math.cos(2*Math.PI*t/BREATH)))/4, since = knockedFor(t);
  const looks = since === null ? 0 : Math.round(8*Math.min(ease((since-LOOKS.after)/LOOKS.turn), ease((LOOKS.after+LOOKS.ms-since)/LOOKS.turn)))/8;
  const stands: Body = { ...REST, y: -.8*breath, bag: .8*breath, hy: REST.hy-.4*breath, s2: REST.s2-8*breath, shut: t%BLINK.every > BLINK.every-BLINK.ms && looks === 0 ? 1 : 0 };
  return between(stands, { ...stands, look: LOOKS.head, twist: LOOKS.chest }, looks);
}

/** How she stands in a scene `w` by `h` cells. */
const stands = (w: number, h: number) => [w*titleHero.x, h*titleHero.y, { unit: 1, k: Math.round(h*titleHero.height)/tallOf("hero") }] as const;

/** The title at its first moment, as `TitleLife` draws it then over the scene, made with no canvas: what the page shows before its script (theatre.tsx `Descent`). */
export function titleStill(w: number, h: number): Painted {
  const { r, box, s, under } = wrenOn(bodyAt(0), HANDS, ...stands(w, h));
  return flat(entrance(w, h), [{ r: s, ...under, alpha: SHADE }, { r, ...box, alpha: 1 }]);
}

/** Of a scene, what is another as the gate's bars are up: the page behind NEW RUN has the title's scene too. */
const gates = new WeakMap<Raster, Raster>();

export class TitleLife {
  private readonly w: number;
  private readonly h: number;
  private readonly scene: Raster;
  private shown = "";
  /** `scene`: the picture it is drawn over (world.ts `entrance`). */
  constructor(w: number, h: number, scene: Raster) {
    this.scene = scene;
    this.w = w;
    this.h = h;
  }

  get isReady(): boolean {
    return gates.has(this.scene);
  }
  /** What is another as the bars are up, once `paints` has painted the scene so (ground.ts `gate`). */
  ready(paints = () => entrance(this.w, this.h, 1)): Raster {
    const had = gates.get(this.scene);
    if (had !== undefined) return had;
    const up = paints();
    this.scene.pixels.forEach((ink, i) => { if (up.pixels[i] === ink) up.pixels[i] = ""; });
    gates.set(this.scene, up);
    return up;
  }

  /** Her way out of it (`LEAVES`), once she has set out. */
  private way: Actor | null = null;

  /** Draws the moment `t` with `stamp` where it is another than the last, after `clear`. `lively` false: she stands. `left`: how long ago she set out, or null. */
  draw(stamp: Stamp, clear: () => void, t: number, lively: boolean, left: number | null = null) {
    const { w, h } = this, since = left ?? (lively ? knockedFor(t) : null), body = lively ? bodyAt(t) : REST;
    const up = since !== null && KNOCK.blows.some(b => since >= b && since < b+KNOCK.up), dust = since !== null && since < KNOCK.blows.at(-1)!+DUST.ms;
    const key = JSON.stringify([body, up, dust ? Math.floor(since/50) : null, left]);
    if (key === this.shown) return;
    this.shown = key;
    clear();
    if (up) stamp(surface(this.ready()), 0, 0, w, h);
    if (dust) for (const [n, blow] of KNOCK.blows.entries()) for (let i = 0; i < DUST.bits/2; i++) {
      const seed = noise(i, n, 23), u = (since-blow-seed%180)/(DUST.ms-180);
      if (u <= 0 || u >= 1) continue;
      const x = w*titleHero.x-DUST.half+seed%(2*DUST.half), size = 1+(seed>>5)%3;
      stamp(solid(seed%3 ? I.slateLight : I.mist), Math.round(x+(seed>>3)%5*u), Math.round(h*(DUST.from+(seed>>7)%7/100+DUST.falls*u*u)), size, size);
    }
    const [x, y, view] = stands(w, h);
    if (left === null) return void standWren(stamp, body, HANDS, x, y, view);
    if (this.way === null) {
      const { k } = view, home = x+LEAVES.far*k;
      this.way = new Actor({ home, tall: tallOf("hero")*k, cell: k, spots: [], foe: () => null, foes: () => [] });
      this.way.comes(x, 0, LEAVES.ms);
    }
    standWren(stamp, this.way.body(Math.min(left, LEAVES.ms)), HANDS, this.way.x(left), y, view);
  }
}
