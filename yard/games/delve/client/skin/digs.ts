// The room after a fight, where she may dig on (../digon.tsx; 2026-12-22, the coordinator: "look once at the whole thing in
// motion on a desk ... and mend what is stiff"). The dig was a small flat pick beside the words, before a wall of rock that
// nobody touched, and what it woke ran into a black half circle that came from nowhere. Now Wren digs with her own blow, and
// what hears her comes out of the dark way in the far wall, looks at her, and goes on ahead. Since 2026-12-23 the room is the
// won fight's own (../slabs.tsx): she strikes the rock behind the last foe open, and digs on in the ground at her feet.

import { INK as I } from "../skin.tsx";
import { Actor, reachOf, type Ground } from "./actor.ts";
import type { Stamp } from "./batch.ts";
import { tallOf } from "./cast.ts";
import { moveOf } from "./acts.ts";
import { MOTIONS, poseAt } from "./motions.ts";
import { drawFigure, solid } from "./paint.ts";
import { chance, chip, drawPieces, type View } from "./pieces.ts";
import { standWren } from "./stage.ts";
import { REST, headOf } from "./wren.ts";

/** How many cells high the pages' scenes are painted (theatre.tsx). */
export const ROWS = 168;

/** One dig on, in slow moves of the shell's (`--t-slow`) from the press: the blow lands, eyes open in the dark, it is out and looks at her, it turns, it is gone. */
export const DIG = { blow: 1.2, heard: 1.5, comes: 2.4, out: 3.5, turns: 4.6, gone: 6.6 } as const;

/** Where things stand in the room, in its cells, `unit` px each: her own place, the rock before her, the middle of the dark way, the floor. */
export type DigRoom = {
  readonly w: number;
  readonly home: number;
  readonly face: number;
  readonly hole: number;
  readonly floor: number;
  readonly unit: number;
  readonly rows: number;
  /** Her model's cells are so many of them. */
  readonly k: number;
  /** The far wall's foot is so far up from the floor. */
  readonly sill: number;
};
/** Her pick's point is this far before her as it lands. */
export const REACH = 23;
/** The eyes of what heard her are so far up in the dark way at the most. */
const EYES = 26;

/** Her blow at the forge there: with her hammer, on what lies on the stone before her. */
const STRIKES = "delve_hammer";
/** Where the hammer's head comes down, in the room's cells. */
export function struckAt(room: DigRoom): { readonly x: number; readonly y: number } {
  const move = moveOf(STRIKES), lands = headOf(poseAt(MOTIONS[move.motion], .5), move.length), { k } = room;
  return { x: room.home+reachOf(move)*k, y: room.floor-lands.y*k };
}
/** How long its sparks fly, ms. */
const SPARKS = 480;
/** The rock stands when so much of her swing at it is over. */
const RISEN = .8;
/** And the chips of rock off her pick. */
const CHIPS = 520;

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const both = (u: number) => u*u*(3-2*u);

type Woken = { readonly t0: number; readonly slow: number; readonly seed: number };

/** Draws a thing turned round about the line `x`. */
export type Turned = (x: number) => Stamp;

export class DigScene {
  private readonly actor: Actor;
  private woken: Woken | null = null;
  private digs = 0;
  private strikes = { from: -Infinity, blow: -Infinity };
  private broke = { from: -Infinity, blow: -Infinity };
  private stands = { from: -Infinity, by: -Infinity };
  private goes: { readonly t0: number; readonly ms: number } | null = null;
  readonly room: DigRoom;
  constructor(room: DigRoom) {
    this.room = room;
    const { face, home, k } = room, tall = tallOf("hero")*k;
    // The actor finds the face from the last two blocks of a course (`Actor.face`).
    const ground: Ground = { home, tall, cell: k, spots: [face-13.2*k, face-3.2*k], foe: () => null, foes: () => [] };
    this.actor = new Actor(ground);
  }

  /** She turns to the rock behind the last foe and strikes it, the blow `lead` ms after `t`. `rises`: it comes up out of the ground as she swings. */
  breaks(t: number, lead: number, rises: boolean) {
    if (rises) this.stands = { from: t, by: t+lead*RISEN };
    this.actor.begin("delve_pick", { spot: null, lead, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null }, t, null);
    this.broke = { from: t, blow: t+lead };
    this.digs++;
  }

  /** How much of the rock's way up is done at `t`, 0 to 1. */
  risen(t: number): number { return t >= this.stands.by ? 1 : clamp((t-this.stands.from)/(this.stands.by-this.stands.from)); }

  /** Whether the rock is open at `t`: from her blow on. */
  open(t: number): boolean { return t >= this.broke.blow; }

  /** She goes out by the dark way, over `ms`. */
  leaves(t: number, ms: number) { this.goes = { t0: t, ms }; }

  /** She digs out one more. */
  dig(t: number, slow: number, digs: number, metal: string) {
    this.actor.begin("delve_pick", { spot: null, lead: DIG.blow*slow, on: [], blows: [], digs, metal, nth: 1, stood: false, then: null }, t, null);
    this.woken = { t0: t, slow, seed: ++this.digs };
  }

  /** She strikes what lies on the stone, the blow `lead` ms after `t`. */
  strike(t: number, lead: number) {
    this.actor.begin(STRIKES, { spot: null, lead, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null }, t, null);
    this.strikes = { from: t, blow: t+lead };
    this.digs++;
  }

  moving(t: number): boolean { return this.actor.moving(t) || t < this.strikes.blow+SPARKS || t < this.broke.blow+CHIPS || (this.goes !== null && t < this.goes.t0+this.goes.ms) || (this.woken !== null && t < this.woken.t0+DIG.gone*this.woken.slow); }

  /** Everything at `t`; `still` with nobody about anything. `who`: the art of what her noise wakes. */
  draw(stamp: Stamp, turned: Turned, t: number, see: { readonly ink: string; readonly who: string }, still: boolean) {
    const { room, actor } = this, { floor, k } = room, v: View = { stamp, w: room.w, h: room.rows, unit: 1, k, floor, t };
    const run = still ? null : this.woken, since = run === null ? Infinity : (t-run.t0)/run.slow;
    if (run !== null) this.wakes(stamp, turned, since, see.who);
    const acting = !still && actor.busy(t), sway = still ? 0 : Math.round(Math.sin(t/900)*4)/4;
    const p = acting ? actor.body(t) : { ...REST, lean: sway, s1: REST.s1+sway*5, s2: REST.s2-sway*9 };
    // Her blow at the rock goes over her shoulder, a dig on to the ground at her feet.
    const at = actor.act(t)?.at ?? 1, course = this.broke.from > (run?.t0 ?? -Infinity) ? 8 : run === null ? 0 : -16;
    const forges = run === null || this.strikes.from > run.t0, w = !acting || forges ? 0 : at < .5 ? both(clamp((at-.2)/.3)) : 1-both(clamp((at-.62)/.3)), d = course*w;
    const out = this.goes === null || still ? 0 : clamp((t-this.goes.t0)/this.goes.ms), stride = out > 0 ? Math.sin(out*Math.PI*5) : 0;
    if (out < 1) standWren(stamp, { ...p, ...(out > 0 ? { lean: p.lean+6, bx: p.bx-stride*6, fx: p.fx+stride*6 } : {}), hy: p.hy+d*.7, gy: p.gy+d*.7, lean: p.lean-d*.9, y: p.y+Math.min(0, d)*.35 }, actor.hands(t), (acting ? actor.x(t) : room.home)+(room.hole-room.home)*out, floor-room.sill*out, v, out > .8 ? -4 : 0);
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
      chip(v, i%3 === 0 ? see.ink : i%2 ? I.slate : I.slateLight, [room.face-(12+a*40)*s*k, floor-((34+b*40)*s-190*s*s)*k], i%3 === 0 ? 3 : 2, 1-(chips/CHIPS)**3);
    }
  }

  /** What flies off the rock `s` ms after her blow opens it. */
  private cracks(v: View, s: number) {
    if (s < 0 || s >= CHIPS) return;
    const { face, floor, k } = this.room, u = s/1000;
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

  /** What heard her: its eyes in the dark way, then itself, out as far as the light and still a moment, then round and away past the page's side. */
  private wakes(stamp: Stamp, turned: Turned, since: number, who: string) {
    const { hole: x0, floor, w, k, sill } = this.room, back = floor-sill+3, tall = tallOf(who)*k;
    if (since < DIG.heard || since >= DIG.gone) return;
    if (since < DIG.comes+.2) {
      const shut = since > DIG.heard+.5 && since < DIG.heard+.6, up = Math.round(Math.min(EYES, tall*.72));
      if (!shut) for (const x of [-4, 1]) stamp(solid(I.lamp), x0+x, back-up, 2, 2);
    }
    if (since < DIG.comes) return;
    const out = both(clamp((since-DIG.comes)/(DIG.out-DIG.comes))), away = clamp((since-DIG.turns)/(DIG.gone-DIG.turns)), goes = away**1.5;
    const x = Math.round(x0-out*7+goes*(w+24-x0)), y = Math.round(back+out*(sill-7)), step = out < 1 || away > 0 ? Math.abs(Math.sin(since*(away > 0 ? 7 : 5)))*(away > 0 ? 3 : 1.5) : 0;
    const light = Math.round((out-1)*8);
    drawFigure(away > 0 ? turned(x) : stamp, who, "idle", x, y, tall, 1, light, clamp((since-DIG.comes)*5), Math.round(step), y);
  }
}
