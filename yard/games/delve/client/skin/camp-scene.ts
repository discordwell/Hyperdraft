// Wren at the old camp as she takes what she chose there (2026-12-24; ../place-times.ts has its times): the pan off its
// hook and into her hands, or herself into the bedroll, and it is night. Drawn over the place's painting (wayside.ts), in
// its own texels.

import { INK as I } from "../skin.tsx";
import { DUG, STAYS, type Camp } from "../place-times.ts";
import { Actor } from "./actor.ts";
import type { Stamp } from "./batch.ts";
import type { Rooms } from "./bunkhouse.ts";
import { tallOf } from "./cast.ts";
import { land } from "./land.ts";
import { solid, surface } from "./paint.ts";
import { standWren } from "./stage.ts";
import { cached } from "./voxels.ts";
import { campSpots, pan } from "./wayside.ts";
import { REST, between, type Body, type Hands } from "./wren.ts";

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const both = (u: number) => u*u*(3-2*u);
const part = (t: number, from: number, to: number) => clamp((t-from)/(to-from));

const BARE: Hands = { lead: null, off: null };
/** She stands this far before the hook, and before the middle of the bedroll. */
const FROM_HOOK = 17, FROM_BED = 24;
/** Up at the hook with both hands, and with the pan down before her. */
const REACHES: Body = { ...REST, yaw: 58, look: 66, lean: 8, nod: -10, y: 2, hx: 15, hy: 32, hz: -1, gx: 13, gy: 27, gz: -6, fx: 4, ft: 14, bx: -3, bt: 28 };
const HOLDS: Body = { ...REST, yaw: 40, look: 34, lean: -4, nod: 4, hx: 13, hy: 21, hz: -2, gx: 10, gy: 16, gz: -7, fx: 2, bx: -2 };
/** On her back along the bedroll, her feet the lower. She turns about her hips: they are on it once where she stands is so far under it. */
const SINKS = 20;
const LIES: Body = { ...REST, roll: -72, yaw: 30, look: 30, fx: 5, bx: 3, fy: 3, by: 2, hx: 12, hy: 21, gx: -11, gy: 20, s1: -30, s2: 30, shut: 1 };
/** How dark the night over the camp is, and how long it takes to go. */
const NIGHT = { deep: .86, goes: 240 } as const;

/** The pan by itself, as it hangs there, its handle's end at the picture's top. */
const hung = cached(4, key => {
  const u = Number(key), r = land(Math.ceil(24*u), Math.ceil(21*u), Math.ceil(4*u));
  pan((a, b, c, w, h, d, ink, grain = "grain", light = 0) => r.box((a-13)*u, (b-3)*u, c*u, w*u, h*u, d*u, ink, grain, light, Math.round(a+b+c)));
  return r.contact();
});

/** Where the pan is once she has it, in texels: its middle. */
export function panAt(w: number, h: number, rooms: Rooms): { readonly x: number; readonly y: number } {
  const { hook, unit } = campSpots(w, h, rooms);
  return { x: hook.x+HOLDS.hx-REACHES.hx, y: hook.y+13*unit-(HOLDS.hy-REACHES.hy) };
}

export class CampScene {
  private readonly actor: Actor;
  private readonly spots: ReturnType<typeof campSpots>;
  private readonly floor: number;
  private came = false;
  readonly does: Camp;
  readonly w: number;
  readonly h: number;

  constructor(does: Camp, w: number, h: number, rooms: Rooms) {
    this.does = does;
    this.w = w;
    this.h = h;
    this.spots = campSpots(w, h, rooms);
    const home = does === "pan" ? this.spots.hook.x-FROM_HOOK : this.spots.bed.x-FROM_BED;
    this.floor = Math.round(this.spots.floor(does === "pan" ? 1 : 0, home));
    this.actor = new Actor({ home, tall: tallOf("hero"), cell: 1, spots: [], foe: () => null, foes: () => [] });
  }

  /** Whether there is anything left to draw at `t`, ms at Normal from the press. */
  over(t: number) { return t > DUG[this.does].ends+(this.does === "pan" ? STAYS.ms+STAYS.goes : NIGHT.goes); }

  draw(stamp: Stamp, t: number) {
    if (!this.came) this.actor.comes(-14, 0, DUG[this.does].by);
    this.came = true;
    if (this.does === "pan") this.takes(stamp, t);
    else this.sleeps(stamp, t);
  }

  private takes(stamp: Stamp, t: number) {
    const { by, takes, ends } = DUG.pan, { hook, unit } = this.spots, x = this.actor.x(t), alpha = 1-part(t, ends+STAYS.ms, ends+STAYS.ms+STAYS.goes);
    const body = t < by ? this.actor.body(t) : t < takes ? between(REST, REACHES, both(part(t, by, takes))) : between(REACHES, HOLDS, both(part(t, takes, ends)));
    standWren(stamp, body, BARE, x, this.floor, { unit: 1, k: 1 }, 0, alpha);
    if (t < takes) return;
    // It goes with her hand from where it hung.
    const image = surface(hung(String(unit)));
    stamp(image, Math.round(hook.x+body.hx-REACHES.hx-image.width/2), Math.round(hook.y-(body.hy-REACHES.hy)), image.width, image.height, alpha);
  }

  private sleeps(stamp: Stamp, t: number) {
    const { by, lies, ends } = DUG[this.does as "slept" | "bitten"], { bed } = this.spots, u = part(t, by, lies);
    if (t < ends) {
      const body = u === 0 ? this.actor.body(t) : between(REST, { ...LIES, shut: u > .7 ? 1 : 0 }, both(clamp(u*1.15)));
      const x = this.actor.x(t)+FROM_BED*u, y = this.floor+(bed.y+SINKS-this.floor)*u-14*Math.sin(Math.PI*u);
      standWren(stamp, body, BARE, x, y, { unit: 1, k: 1 }, 0, 1, u === 0 ? undefined : this.floor);
    }
    const dark = t < ends ? part(t, lies, ends-60) : 1-part(t, ends, ends+NIGHT.goes);
    if (dark > 0) stamp(solid(I.coal), 0, 0, this.w, this.h, NIGHT.deep*dark);
  }
}
