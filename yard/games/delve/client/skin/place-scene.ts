// Wren at the flattened cottage as she digs there (2026-12-23; ../place-times.ts has its times): at the anvil with her pick,
// or with the money tin in her hands, which she shakes and sets down, or which the heap comes down on. Drawn over the
// place's painting (wayside.ts), in its own texels.

import { INK as I } from "../skin.tsx";
import { COSTS, DUG, STAYS, type Heap } from "../place-times.ts";
import { Actor, reachOf } from "./actor.ts";
import { moveOf } from "./acts.ts";
import type { Stamp } from "./batch.ts";
import type { Rooms } from "./bunkhouse.ts";
import { tallOf } from "./cast.ts";
import { land } from "./land.ts";
import { MOTIONS, poseAt } from "./motions.ts";
import { surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { standWren } from "./stage.ts";
import { cached } from "./voxels.ts";
import { digSpots, tin } from "./wayside.ts";
import { REST, between, type Body, type Hands } from "./wren.ts";

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const both = (u: number) => u*u*(3-2*u);
const part = (t: number, from: number, to: number) => clamp((t-from)/(to-from));

const STRIKES = "delve_pick";
const BARE: Hands = { lead: null, off: null };
/** She stands this far before the tin, so that it comes out into her hands. */
const FROM_TIN = 25;
/** Bent to it with both hands, and holding it up before her (motions.ts `stack`). */
const BENT = poseAt(MOTIONS.stack, 0), HOLDS: Body = { ...poseAt(MOTIONS.stack, .5), hy: 31, gy: 31 };
/** Her foot in both hands, on the other. */
const HOPS: Body = { ...REST, yaw: 40, look: 30, lean: -10, nod: -12, fx: 7, fy: 10, ft: 24, hx: 9, hy: 13, gx: 6, gy: 11, gz: -6, shut: 1 };

/** The tin as it is in the painting, shut, its foot's middle at the picture's foot. */
const shut = cached(4, key => {
  const u = Number(key), r = land(Math.ceil(24*u), Math.ceil(20*u), Math.ceil(4*u));
  tin((a, b, c, w, h, d, ink, grain = "grain", light = 0) => r.box((a-8.5)*u, b*u, c*u, w*u, h*u, d*u, ink, grain, light, Math.round(a+b+c)), false);
  return r.contact();
});
const LUMPS = [I.stone, I.slateLight, I.granite] as const;
const lump = cached(12, key => {
  const [n, size] = key.split(" ").map(Number) as [number, number], r = land(2*size+4, 2*size+4, Math.ceil(size/2));
  r.box(-size*.75, 0, 0, size, size*.8, size*.8, LUMPS[n]!, "rock", 0, n);
  return r.contact();
});

/** Where she digs in the place's painting, `w` by `h` texels: her feet, and how tall she stands. */
export function digsAt(dug: Heap, w: number, h: number, rooms: Rooms): { readonly x: number; readonly y: number; readonly tall: number } {
  const { anvil, tin: at, floor } = digSpots(w, h, rooms), x = dug === "anvil" ? anvil.x-reachOf(moveOf(STRIKES)) : at.x-FROM_TIN;
  return { x, y: Math.round(floor(dug === "anvil" ? 0 : 1, x)), tall: tallOf("hero") };
}

export class DigScene {
  private readonly actor: Actor;
  private readonly spots: ReturnType<typeof digSpots>;
  private readonly todo: { readonly at: number; readonly does: () => void }[];
  readonly dug: Heap;
  readonly w: number;
  readonly h: number;
  private readonly floor: number;

  constructor(dug: Heap, w: number, h: number, rooms: Rooms) {
    this.dug = dug;
    this.w = w;
    this.h = h;
    this.spots = digSpots(w, h, rooms);
    const { x: home, y } = digsAt(dug, w, h, rooms);
    this.floor = y;
    this.actor = new Actor({ home, tall: tallOf("hero"), cell: 1, spots: [], foe: () => null, foes: () => [] });
    const { by } = DUG[dug];
    this.todo = [
      { at: 0, does: () => this.actor.comes(-14, 0, by) },
      ...(dug === "anvil" ? DUG.anvil.blows.map((blow, i) => {
        const from = i === 0 ? by : DUG.anvil.blows[i-1]!+50;
        return { at: from, does: () => this.actor.begin(STRIKES, { spot: null, lead: blow-from, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null }, from, null) };
      }).concat({ at: DUG.anvil.ends+COSTS.anvil, does: () => this.actor.struck(DUG.anvil.ends+COSTS.anvil, true) }) : []),
    ];
  }

  /** Whether there is anything left to draw at `t`, ms at Normal from the press. */
  over(t: number) { return t > DUG[this.dug].ends+STAYS.ms+STAYS.goes; }

  draw(stamp: Stamp, t: number) {
    while (this.todo[0] !== undefined && this.todo[0].at <= t) this.todo.shift()!.does();
    const { ends } = DUG[this.dug], alpha = 1-part(t, ends+STAYS.ms, ends+STAYS.ms+STAYS.goes), { floor } = this;
    const v: View = { stamp, w: this.w, h: this.h, unit: 1, k: 1, floor, t };
    if (this.dug === "anvil") {
      standWren(stamp, this.actor.busy(t) ? this.actor.body(t) : REST, this.actor.hands(t), this.actor.x(t), floor, { unit: 1, k: 1 }, 0, alpha);
      DUG.anvil.blows.forEach((blow, i) => this.thrown(v, t-blow, i));
      return;
    }
    const x = this.actor.x(t), body = this.holds(t), falls = this.dug === "stones" && t > ends ? Math.abs(Math.sin((t-ends)/95)) * 5 * (1-part(t, ends, ends+STAYS.ms)) : 0;
    standWren(stamp, body, BARE, x, floor-falls, { unit: 1, k: 1 }, 0, alpha, floor);
    this.carried(stamp, t, x, body);
    if (this.dug === "tin") this.glints(v, t-ends);
    else this.slide(v, t, x);
  }

  /** How she stands with the tin: bent to it, up with it, shaking it, and down with it again; or with her foot in her hands. */
  private holds(t: number): Body {
    const { by, takes, up, shakes } = DUG.tin, { sets, down, ends } = DUG.tin;
    if (t < by) return this.actor.body(t);
    if (t < takes) return between(REST, BENT, both(part(t, by, takes)));
    if (t < up) return between(BENT, HOLDS, both(part(t, takes+60, up)));
    if (this.dug === "stones" && t >= DUG.stones.ends) return between(HOPS, REST, both(part(t, DUG.stones.ends+STAYS.ms-260, DUG.stones.ends+STAYS.ms)));
    if (this.dug === "stones" && t >= DUG.stones.slides) return between(HOLDS, { ...HOLDS, look: -10, nod: -16, lean: -8 }, both(part(t, DUG.stones.slides, DUG.stones.slides+140)));
    if (this.dug === "tin" && t >= sets) return between(between(HOLDS, BENT, both(part(t, sets, down))), REST, both(part(t, ends+60, ends+300)));
    const s = this.shaken(t, shakes);
    return { ...HOLDS, hx: HOLDS.hx+s*6, gx: HOLDS.gx+s*6, hy: HOLDS.hy-Math.abs(s)*4, gy: HOLDS.gy-Math.abs(s)*4, lean: HOLDS.lean+s*9, twist: s*14 };
  }
  /** How far to one side it is at a shake, -1 to 1: out hard, and back. */
  private shaken(t: number, shakes: readonly number[]) {
    const i = shakes.findLastIndex((at) => t >= at-70);
    if (i < 0) return 0;
    const u = (t-shakes[i]!)/70;
    return (i%2 ? -1 : 1)*(u < 0 ? both(1+u) : Math.max(0, 1-u));
  }

  /** The tin on its way: out of the heap into her hands, and with them. */
  private carried(stamp: Stamp, t: number, x: number, body: Body) {
    const { takes, up, sets, down, ends } = DUG.tin, { tin: from, sets: to, unit } = this.spots;
    if (t < takes || t >= DUG[this.dug].ends) return;
    const hand = { x: x+body.x+(body.hx+body.gx)/2+7, y: this.floor-body.y-(body.hy+body.gy)/2+4 };
    const out = both(part(t, takes, up)), set = this.dug === "tin" ? both(part(t, sets, down)) : 0, drops = this.dug === "stones" ? part(t, DUG.stones.slides+60, DUG.stones.ends-60)**2 : 0;
    const at = { x: from.x+(hand.x-from.x)*out, y: from.y+(hand.y-from.y)*out-10*Math.sin(Math.PI*out) };
    const px = at.x+(to.x-at.x)*Math.max(set, drops), py = at.y+(to.y-at.y)*Math.max(set, drops);
    // It jumps a little before the lid goes.
    const rattles = this.dug === "tin" && t > down+40 && t < ends ? Math.floor(t/30)%2 : 0;
    const image = surface(shut(String(unit)));
    stamp(image, Math.round(px-image.width/2), Math.round(py-image.height+4*unit)-rattles, image.width, image.height);
  }

  /** What leaps out as the lid goes back; the rest of the coins go to her purse (../won.tsx). */
  private glints(v: View, s: number) {
    if (s < 0 || s > 620) return;
    const { x, y } = this.spots.sets, u = s/1000;
    for (let i = 0; i < 20; i++) {
      const a = (chance(3, i)-.5)*120, b = 70+chance(9, i)*70;
      chip(v, i%3 ? I.gold : I.lamp, [x+a*u, y-12-b*u+230*u*u], i%3 === 0 ? 3 : 2, 1-(s/620)**3);
    }
  }

  /** Stones and dust off the heap `s` ms after a blow. */
  private thrown(v: View, s: number, blow: number) {
    const long = 520;
    if (s < 0 || s >= long) return;
    const { x, y } = this.spots.anvil, u = s/1000, n = blow === 2 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const image = surface(lump(`${(i+blow)%3} ${5+(i+blow)%3*2}`)), side = i%2 ? 1 : -1;
      const a = side*(38+chance(blow+3, i)*60), b = 70+chance(blow+11, i)*50;
      v.stamp(image, Math.round(x+a*u-image.width/2), Math.round(y+6-b*u+300*u*u-image.height/2), image.width, image.height, 1-part(s, long-120, long));
    }
    this.dust(v, x, y+8, s, 40+blow);
  }

  /** The heap comes down: stones over her and beside her, the last of them on her foot. */
  private slide(v: View, t: number, x: number) {
    const { slides, ends } = DUG.stones, { tin: heap } = this.spots, { floor } = this;
    for (let i = 0; i < 8; i++) {
      const lands = i === 7 ? ends : slides+170+i*24, from = lands-(i === 7 ? 250 : 190), u = (t-from)/(lands-from);
      if (u < 0 || t >= ends+40) continue;
      const image = surface(lump(`${i%3} ${i === 7 ? 14 : 7+i%3*3}`)), to = i === 7 ? x+9 : heap.x-16+chance(21, i)*34, a = clamp(u);
      const px = heap.x-4+i%3*6+(to-heap.x+4-i%3*6)*a, py = heap.y-22+(floor+2-heap.y+22)*a*a-(i === 7 ? 26 : 8)*Math.sin(Math.PI*a);
      v.stamp(image, Math.round(px-image.width/2), Math.round(py-image.height*.8), image.width, image.height);
      if (t >= lands) this.dust(v, to, floor, t-lands, 60+i);
    }
    this.dust(v, x+9, floor, t-ends, 90);
  }

  private dust(v: View, x: number, y: number, s: number, seed: number) {
    if (s < 0 || s >= 420) return;
    const u = s/420;
    for (let i = 0; i < 9; i++) chip(v, i%2 ? I.mist : I.ash, [x+(chance(seed, i)-.5)*(18+46*u), y-(2+chance(seed+5, i)*14)*u], 3-Math.floor(u*2), .75*(1-u));
  }
}
