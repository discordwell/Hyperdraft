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
export type DigRoom = { readonly w: number; readonly home: number; readonly face: number; readonly hole: number; readonly floor: number };
/** Her pick's point is this far before her as it lands. */
const REACH = 23;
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
  const move = moveOf(STRIKES), lands = headOf(poseAt(MOTIONS[move.motion], .5), move.length);
  return { x: room.home+reachOf(move), y: room.floor-lands.y };
}
/** How long its sparks fly, ms. */
const SPARKS = 480;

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
  readonly room: DigRoom;
  constructor(room: DigRoom) {
    this.room = room;
    const tall = tallOf("hero"), { face, home } = room;
    // The actor finds the face from the last two blocks of a course (`Actor.face`).
    const ground: Ground = { home, tall, cell: 1, spots: [face-13.2, face-3.2], foe: () => null, foes: () => [] };
    this.actor = new Actor(ground);
  }

  /** She comes in by the page's left side. */
  comes(t: number, slow: number) { this.actor.comes(-16, t, COMES_IN*slow); }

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

  moving(t: number): boolean { return this.actor.moving(t) || t < this.strikes.blow+SPARKS || (this.woken !== null && t < this.woken.t0+DIG.gone*this.woken.slow); }

  /** Everything at `t`; `still` with nobody about anything. `who`: the art of what her noise wakes. */
  draw(stamp: Stamp, turned: Turned, t: number, see: { readonly made: number; readonly of: number; readonly ink: string; readonly who: string; readonly fallen?: string | null }, still: boolean) {
    const { room, actor } = this, { floor } = room, v: View = { stamp, w: room.w, h: ROWS, unit: 1, k: 1, floor, t };
    const run = still ? null : this.woken, since = run === null ? Infinity : (t-run.t0)/run.slow;
    stamp(hole("hole"), Math.round(room.hole-HOLE.w/2-3), floor-SILL-HOLE.h-4, HOLE.w+6, HOLE.h+4);
    const broken = since >= DIG.blow, made = broken ? see.made : Math.min(see.made, run!.made-1);
    const jolt = broken && since < DIG.blow+.4 ? (Math.floor(since*12)%2 ? 1 : -1) : 0;
    put(v, openFace(see.ink, made, see.of), [room.face+2+jolt, floor-6]);
    if (see.fallen !== undefined && see.fallen !== null) drawFigure(stamp, `${see.fallen}+lies`, "defeat", room.face+38, floor, tallOf(see.fallen), 1, "lamps-3", .95, 0, floor);
    if (run !== null) this.wakes(stamp, turned, since, see.who);
    const acting = !still && actor.busy(t), sway = still ? 0 : Math.round(Math.sin(t/900)*4)/4;
    const p = acting ? actor.body(t) : { ...REST, lean: sway, s1: REST.s1+sway*5, s2: REST.s2-sway*9 };
    // Her blow goes to the course she is at: the top one is over her shoulder, the last at her feet.
    const at = actor.act(t)?.at ?? 1, course = run === null ? 0 : (see.of-run.made+.5)*COURSE_UP-16;
    const forges = run === null || this.strikes.from > run.t0, w = !acting || forges ? 0 : at < .5 ? both(clamp((at-.2)/.3)) : 1-both(clamp((at-.62)/.3)), d = course*w;
    standWren(stamp, { ...p, hy: p.hy+d*.7, gy: p.gy+d*.7, lean: p.lean-d*.9, y: p.y+Math.min(0, d)*.35 }, actor.hands(t), acting ? actor.x(t) : room.home, floor, v);
    if (!still) this.sparks(v, t-this.strikes.blow);
    if (still || run === null) return;
    if (!forges) {
      drawPieces(v, actor, "front");
      drawPieces(v, actor, "over");
    }
    const chips = (since-DIG.blow)*run.slow;
    if (chips >= 0 && chips < 520) for (let i = 0; i < 12; i++) {
      const a = chance(run.seed, i), b = chance(run.seed, i+30), s = chips/1000;
      chip(v, i%3 === 0 ? see.ink : i%2 ? I.slate : I.slateLight, [room.face-(12+a*40)*s, floor-(see.of-run.made+.5)*COURSE_UP-(34+b*40)*s+190*s*s], i%3 === 0 ? 3 : 2, 1-(chips/520)**3);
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
    const { hole: x0, floor, w } = this.room, back = floor-SILL+3, tall = tallOf(who);
    if (since < DIG.heard || since >= DIG.gone) return;
    if (since < DIG.comes+.2) {
      const shut = since > DIG.heard+.5 && since < DIG.heard+.6, up = Math.round(Math.min(HOLE.h*.62, tall*.72));
      if (!shut) for (const x of [-4, 1]) stamp(solid(I.lamp), x0+x, back-up, 2, 2);
    }
    if (since < DIG.comes) return;
    const out = both(clamp((since-DIG.comes)/(DIG.out-DIG.comes))), away = clamp((since-DIG.turns)/(DIG.gone-DIG.turns)), goes = away**1.5;
    const x = Math.round(x0-out*7+goes*(w+24-x0)), y = Math.round(back+out*(SILL-7)), step = out < 1 || away > 0 ? Math.abs(Math.sin(since*(away > 0 ? 7 : 5)))*(away > 0 ? 3 : 1.5) : 0;
    const light = Math.round((out-1)*8);
    drawFigure(away > 0 ? turned(x) : stamp, who, "idle", x, y, tall, 1, light, clamp((since-DIG.comes)*5), Math.round(step), y);
  }
}
