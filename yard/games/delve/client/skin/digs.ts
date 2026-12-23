// The room after a fight, where she may dig on (../digon.tsx; 2026-12-22, the coordinator: "look once at the whole thing in
// motion on a desk ... and mend what is stiff"). The dig was a small flat pick beside the words, before a wall of rock that
// nobody touched, and what it woke ran into a black half circle that came from nowhere. Now Wren comes in and stands at the
// face, digs it out from the top with her own blow, and what hears her comes out of its hole in the far wall, looks at her,
// and goes on ahead. All of it is drawn in the room's own cells, `ROWS` of them down the page.

import { INK as I, tone } from "../skin.tsx";
import { Actor, reachOf, type Ground } from "./actor.ts";
import type { Stamp } from "./batch.ts";
import { tallOf } from "./cast.ts";
import { moveOf } from "./acts.ts";
import { MOTIONS, poseAt } from "./motions.ts";
import { drawFigure, solid, surface } from "./paint.ts";
import { COURSE_UP, chance, chip, drawPieces, openFace, put, type View } from "./pieces.ts";
import { standWren } from "./stage.ts";
import { Raster, cached } from "./voxels.ts";
import { REST, headOf } from "./wren.ts";

/** How many cells high the page's scenes are painted (theatre.tsx). */
export const ROWS = 168;

/** One dig on, in slow moves of the shell's (`--t-slow`) from the press: the blow lands, eyes open in the dark, it is out and looks at her, it turns, it is gone. */
export const DIG = { blow: 1.2, heard: 1.5, comes: 2.4, out: 3.5, turns: 4.6, gone: 6.6 } as const;
/** Her way in as the page opens, in the same. */
const COMES_IN = 2.4;

/** Where things stand in the room, in its cells: her own place, the face before her, the hole, the floor. */
export type DigRoom = {
  readonly w: number;
  readonly home: number;
  readonly face: number;
  readonly hole: number;
  readonly floor: number;
  /** After a fight won (../slabs.tsx): the room is the fight's own, so its cells are the fight's (`unit` px each, `rows` down it) and her model's are `k` of them; the far wall's foot is `sill` up from the floor; and she digs on in the ground at her feet, with no stack of rock before her. */
  readonly won?: { readonly unit: number; readonly rows: number; readonly k: number; readonly sill: number };
};
/** Her pick's point is this far before her as it lands. */
export const REACH = 23;
/** The least room at a side of the page: she, the face, and the lamp by the wall. */
const LEAST = 58;
const HOLE = { w: 38, h: 29 } as const;

/** The room of a page `w` by `h` px whose own things take `taken` px across its middle; null where they leave her none. */
export function digRoom(w: number, h: number, taken: number): DigRoom | null {
  const cells = Math.round(ROWS*w/h), free = Math.floor((cells-taken*ROWS/h)/2);
  if (free < LEAST) return null;
  const face = free-21, side = cells-free;
  return { w: cells, home: face-REACH, face, hole: side+Math.round(Math.min(free*.42, free-19-HOLE.w/2)), floor: 137 };
}

/** The foot of the far wall is this far up from the floor she stands on. */
const SILL = 17;

const hole = cached(2, () => {
  const r = new Raster(HOLE.w+6, HOLE.h+4), mid = r.w/2;
  // The stones round it, then the dark, darkest at its back.
  const arch = (half: number, high: number, ink: string) => {
    for (let y = 0; y < high; y++) {
      const u = Math.max(0, (y-high*.45)/(high*.55)), wide = Math.round(half*Math.sqrt(1-u*u*.86)/2)*2;
      r.fill(mid-wide, y, wide*2, 1, ink);
    }
  };
  arch(HOLE.w/2+2, HOLE.h+3, tone(I.slate, -3));
  arch(HOLE.w/2, HOLE.h, I.coal);
  for (const [x, y] of [[-20, 4], [-20, 12], [-12, 27], [5, 29], [18, 9], [18, 2]] as const) r.fill(mid+x, y, 3, 3, I.slate);
  return surface(r);
});

/** Her blow at the forge there: with her hammer, on what lies on the stone before her. */
const STRIKES = "delve_hammer";
/** Where the hammer's head comes down, in the room's cells. */
export function struckAt(room: DigRoom): { readonly x: number; readonly y: number } {
  const move = moveOf(STRIKES), lands = headOf(poseAt(MOTIONS[move.motion], .5), move.length), k = room.won?.k ?? 1;
  return { x: room.home+reachOf(move)*k, y: room.floor-lands.y*k };
}
/** How long its sparks fly, ms. */
const SPARKS = 480;
/** And the chips of rock off her pick. */
const CHIPS = 520;

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const both = (u: number) => u*u*(3-2*u);

type Woken = { readonly t0: number; readonly slow: number; readonly made: number; readonly seed: number };

/** Draws a thing turned round about the line `x`. */
export type Turned = (x: number) => Stamp;

export class DigScene {
  private readonly actor: Actor;
  private woken: Woken | null = null;
  private digs = 0;
  private strikes = { from: -Infinity, blow: -Infinity };
  private broke = { from: -Infinity, blow: -Infinity };
  private goes: { readonly t0: number; readonly ms: number } | null = null;
  readonly room: DigRoom;
  constructor(room: DigRoom) {
    this.room = room;
    const { face, home } = room, k = room.won?.k ?? 1, tall = tallOf("hero")*k;
    // The actor finds the face from the last two blocks of a course (`Actor.face`).
    const ground: Ground = { home, tall, cell: k, spots: [face-13.2*k, face-3.2*k], foe: () => null, foes: () => [] };
    this.actor = new Actor(ground);
  }

  /** She comes in by the page's left side. */
  comes(t: number, slow: number) { this.actor.comes(-16, t, COMES_IN*slow); }

  /** She turns to the rock behind the last foe and strikes it, the blow `lead` ms after `t`. */
  breaks(t: number, lead: number) {
    this.actor.begin("delve_pick", { spot: null, lead, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null }, t, null);
    this.broke = { from: t, blow: t+lead };
    this.digs++;
  }

  /** Whether the rock is open at `t`: from her blow on. */
  open(t: number): boolean { return t >= this.broke.blow; }

  /** She goes out by the dark way, over `ms`. */
  leaves(t: number, ms: number) { this.goes = { t0: t, ms }; }

  /** She digs out one more: `made` are out once it is done. */
  dig(t: number, slow: number, made: number, digs: number, metal: string) {
    this.actor.begin("delve_pick", { spot: null, lead: DIG.blow*slow, on: [], blows: [], digs, metal, nth: 1, stood: false, then: null }, t, null);
    this.woken = { t0: t, slow, made, seed: ++this.digs };
  }

  /** She strikes what lies on the stone, the blow `lead` ms after `t`. */
  strike(t: number, lead: number) {
    this.actor.begin(STRIKES, { spot: null, lead, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null }, t, null);
    this.strikes = { from: t, blow: t+lead };
    this.digs++;
  }

  moving(t: number): boolean { return this.actor.moving(t) || t < this.strikes.blow+SPARKS || t < this.broke.blow+CHIPS || (this.goes !== null && t < this.goes.t0+this.goes.ms) || (this.woken !== null && t < this.woken.t0+DIG.gone*this.woken.slow); }

  /** Everything at `t`; `still` with nobody about anything. `who`: the art of what her noise wakes. */
  draw(stamp: Stamp, turned: Turned, t: number, see: { readonly made: number; readonly of: number; readonly ink: string; readonly who: string }, still: boolean) {
    const { room, actor } = this, { floor, won } = room, k = won?.k ?? 1, v: View = { stamp, w: room.w, h: won?.rows ?? ROWS, unit: 1, k, floor, t };
    const run = still ? null : this.woken, since = run === null ? Infinity : (t-run.t0)/run.slow;
    if (won === undefined) stamp(hole("hole"), Math.round(room.hole-HOLE.w/2-3), floor-SILL-HOLE.h-4, HOLE.w+6, HOLE.h+4);
    const broken = since >= DIG.blow, made = broken ? see.made : Math.min(see.made, run!.made-1);
    const jolt = broken && since < DIG.blow+.4 ? (Math.floor(since*12)%2 ? 1 : -1) : 0;
    if (won === undefined) put(v, openFace(see.ink, made, see.of), [room.face+2+jolt, floor-6]);
    if (run !== null) this.wakes(stamp, turned, since, see.who);
    const acting = !still && actor.busy(t), sway = still ? 0 : Math.round(Math.sin(t/900)*4)/4;
    const p = acting ? actor.body(t) : { ...REST, lean: sway, s1: REST.s1+sway*5, s2: REST.s2-sway*9 };
    // Her blow goes to the course she is at: the top one is over her shoulder, the last at her feet.
    const at = actor.act(t)?.at ?? 1, course = this.broke.from > (run?.t0 ?? -Infinity) ? 8 : run === null ? 0 : (won === undefined ? see.of-run.made+.5 : 0)*COURSE_UP-16;
    const forges = run === null || this.strikes.from > run.t0, w = !acting || forges ? 0 : at < .5 ? both(clamp((at-.2)/.3)) : 1-both(clamp((at-.62)/.3)), d = course*w;
    const out = this.goes === null || still ? 0 : clamp((t-this.goes.t0)/this.goes.ms), stride = out > 0 ? Math.sin(out*Math.PI*5) : 0;
    if (out < 1) standWren(stamp, { ...p, ...(out > 0 ? { lean: p.lean+6, bx: p.bx-stride*6, fx: p.fx+stride*6 } : {}), hy: p.hy+d*.7, gy: p.gy+d*.7, lean: p.lean-d*.9, y: p.y+Math.min(0, d)*.35 }, actor.hands(t), (acting ? actor.x(t) : room.home)+(room.hole-room.home)*out, floor-(won?.sill ?? 0)*out, v, out > .8 ? -4 : 0);
    if (!still) this.sparks(v, t-this.strikes.blow);
    if (!still) this.cracks(v, t-this.broke.blow);
    if (still || run === null) return;
    if (!forges) {
      drawPieces(v, actor, "front");
      drawPieces(v, actor, "over");
    }
    const chips = (since-DIG.blow)*run.slow;
    if (chips >= 0 && chips < CHIPS) for (let i = 0; i < 12; i++) {
      const a = chance(run.seed, i), b = chance(run.seed, i+30), s = chips/1000;
      chip(v, i%3 === 0 ? see.ink : i%2 ? I.slate : I.slateLight, [room.face-(12+a*40)*s*k, floor-((won === undefined ? see.of-run.made+.5 : 0)*COURSE_UP+(34+b*40)*s-190*s*s)*k], i%3 === 0 ? 3 : 2, 1-(chips/CHIPS)**3);
    }
  }

  /** What flies off the rock `s` ms after her blow opens it. */
  private cracks(v: View, s: number) {
    if (s < 0 || s >= CHIPS) return;
    const { face, floor, won } = this.room, k = won?.k ?? 1, u = s/1000;
    for (let i = 0; i < 18; i++) {
      const a = chance(this.digs, i), b = chance(this.digs+5, i);
      chip(v, [I.stone, I.slateLight, I.slate][i%3]!, [face+(a-.6)*110*u*k, floor-(26+(20+b*70)*u-210*u*u)*k], i%3 === 0 ? 4 : 2, 1-(s/CHIPS)**3);
    }
  }

  /** What flies off the stone `s` ms after her hammer's blow. */
  private sparks(v: View, s: number) {
    if (s < 0 || s >= SPARKS) return;
    const { x, y } = struckAt(this.room), u = s/1000;
    for (let i = 0; i < 22; i++) {
      const a = (chance(this.digs, i)-.6)*150, b = 45+chance(this.digs+7, i)*85;
      chip(v, [I.flame, I.amber, I.lamp][i%3]!, [x+a*u, y-1-b*u+190*u*u], i%4 === 0 ? 2 : 1, 1-(s/SPARKS)**3);
    }
  }

  /** What heard her: its eyes in the hole, then itself, out as far as the light and still a moment, then round and away past the page's side. */
  private wakes(stamp: Stamp, turned: Turned, since: number, who: string) {
    const { hole: x0, floor, w, won } = this.room, sill = won?.sill ?? SILL, back = floor-sill+3, tall = tallOf(who)*(won?.k ?? 1);
    if (since < DIG.heard || since >= DIG.gone) return;
    if (since < DIG.comes+.2) {
      const shut = since > DIG.heard+.5 && since < DIG.heard+.6, up = Math.round(Math.min(HOLE.h*.62, tall*.72));
      if (!shut) for (const x of [-4, 1]) stamp(solid(I.lamp), x0+x, back-up, 2, 2);
    }
    if (since < DIG.comes) return;
    const out = both(clamp((since-DIG.comes)/(DIG.out-DIG.comes))), away = clamp((since-DIG.turns)/(DIG.gone-DIG.turns)), goes = away**1.5;
    const x = Math.round(x0-out*7+goes*(w+24-x0)), y = Math.round(back+out*(sill-7)), step = out < 1 || away > 0 ? Math.abs(Math.sin(since*(away > 0 ? 7 : 5)))*(away > 0 ? 3 : 1.5) : 0;
    const light = Math.round((out-1)*8);
    drawFigure(away > 0 ? turned(x) : stamp, who, "idle", x, y, tall, 1, light, clamp((since-DIG.comes)*5), Math.round(step), y);
  }
}
