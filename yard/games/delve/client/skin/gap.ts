// A block burnt out between her and the foes (Burn That Bridge, 2026-12-24; its picture: "the middle of a row of blocks burns
// away into a dark gap; a wolf runs on air just past the edge; Wren, on the near side, blows out a match"). It takes from her
// match and burns while the rest of her row acts, gives way as the foes come, and closes up as her next turn starts. Each
// foe runs out over it at her, stands there, and goes down with the face he came with (as asked: "keep the wolf's face
// straight, that is the joke"); then he is up over its far edge and home. One whom the fall fells does not come up.
//
// Times are the stage's; the beats that start each part are beats.tsx's (`RUNS_OUT`, `FALLS_IN`, `CLOSES_UP`).

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DROPS, FALLS_FOR, HANGS_OVER } from "../foe-looks.ts";
import { INK as I } from "../skin.tsx";
import { STILL, type Blow } from "./foes.ts";
import { solid } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const both = (u: number) => u*u*(3-2*u);

/** It has caught over its whole width, and has given way, so long (ms) after it began to; and it is shut. */
const CATCHES = 260, GIVES = 190, SHUTS = 260;
/** He lies at the bottom, climbs out over the far edge, and is home. */
const LIES = 240, CLIMBS = 250, HOME = 320;
/** He sets out, and is over it as he comes to stand there (a share of his way there and the stand). */
const LANDS = 300;

/** A gap: its middle and its width on the stage, since when it burns, is open, and shuts. */
type Hole = { /** Which block of the course it is. */ readonly n: number; readonly x: number; readonly wide: number; readonly lit: number; opens: number; shuts: number; /** Two slabs of the floor that swing down under one foe and up again, and nothing burnt. */ readonly trap?: true };
/** A foe on his way into it: how far from his own place it is, from when he sets out or comes up in it, stands over it, and drops; and, felled there, that he stays. */
type Fall = { readonly into: Hole; readonly far: number; readonly edge: number; readonly t0: number; readonly runs: number; readonly again: boolean; drops: number; stays: boolean };

export class Gap {
  private holes: Hole[] = [];
  private readonly falls = new Map<FigureId, Fall>();
  /** Where on the stage each of them comes to stand. */
  private readonly stood = new Map<FigureId, number>();
  /** Who falls into this fight from over it, since when. */
  private readonly comes = new Map<FigureId, number>();

  clear() { this.holes = []; this.falls.clear(); this.comes.clear(); this.stood.clear(); }

  /** The floor opens under `who`, who stands at `x`, `wide` across, and he goes down as he stands (See You Downstairs, 2026-12-24). */
  trap(who: FigureId, x: number, wide: number, t: number) {
    const h: Hole = { n: -1, x, wide, lit: t, opens: t, shuts: t+HANGS_OVER+FALLS_FOR+90, trap: true };
    this.holes.push(h);
    this.falls.set(who, { into: h, far: 0, edge: 0, t0: t, runs: 0, again: false, drops: t+HANGS_OVER, stays: true });
  }
  /** `who`, whom she dropped in the fight before, falls into this one. */
  comesDown(who: FigureId, t: number) { this.comes.set(who, t); }
  /** He stands at `x` when he is down. */
  standsAt(who: FigureId, x: number) { if (this.comes.has(who)) this.stood.set(who, x); }

  /** Her match is at the block `n` at `t`. */
  lights(n: number, x: number, wide: number, t: number) { this.holes = [...this.holes.filter(h => h.trap === true || (h.n !== n && h.shuts === Infinity)), { n, x, wide, lit: t, opens: Infinity, shuts: Infinity }]; }
  /** The foes come, and it gives way, once it has burnt for as long as one of them needs to get to it. */
  opens(t: number) { for (const h of this.holes) if (h.opens === Infinity) h.opens = Math.max(t, h.lit+LANDS); }
  shuts(t: number) { for (const h of this.holes) h.shuts = Math.min(h.shuts, t); }

  /** `who`, whose place is `home`, runs out over the block `n` at `t` and stands there; `ms` until he falls. */
  runs(who: FigureId, n: number, home: number, t: number, ms: number) {
    const h = this.holes.find(o => o.n === n);
    if (h === undefined) return;
    this.opens(t);
    this.falls.set(who, { into: h, far: h.x-home, edge: Math.min(0, h.x+h.wide*.95-home), t0: t, runs: Math.min(LANDS, ms*.7), again: false, drops: t+ms, stays: false });
  }
  /** He falls at `t`. */
  drops(who: FigureId, t: number) {
    const f = this.falls.get(who);
    if (f !== undefined) f.drops = t;
  }
  /** He comes up in the middle of it, stands there as before, and falls once more, all in `ms` from `t`. */
  again(who: FigureId, t: number, ms: number) {
    const f = this.falls.get(who);
    if (f !== undefined) this.falls.set(who, { ...f, t0: t, runs: (ms-FALLS_FOR)*.6, again: true, drops: t+ms-FALLS_FOR });
  }
  /** Whether `who` is about it, and whether he is down in it now. */
  has(who: FigureId): boolean { return this.falls.has(who) || this.comes.has(who); }
  isIn(who: FigureId, t: number): boolean { return this.under(who, t) >= 1; }
  /** The fall was his last: he is not seen again. */
  keeps(who: FigureId) { const f = this.falls.get(who); if (f !== undefined) f.stays = true; }
  /** He has gone on to another thing. */
  frees(who: FigureId) { this.falls.delete(who); }
  prune(t: number, there: (who: FigureId) => boolean) {
    for (const [who, t0] of this.comes) if (t >= t0+DROPS.falls+DROPS.bends+420) this.comes.delete(who);
    for (const [who, f] of this.falls) if (!there(who) || (!f.stays && t >= f.drops+FALLS_FOR+LIES+CLIMBS+HOME)) this.falls.delete(who);
    if (this.holes.some(h => t >= h.shuts+SHUTS*1.6)) this.holes = this.holes.filter(h => t < h.shuts+SHUTS*1.6);
  }

  /** How much of him (0 to 1) is under the floor. */
  under(who: FigureId, t: number): number {
    const f = this.falls.get(who);
    if (f === undefined) return 0;
    if (t < f.drops) return f.again ? 1-clamp((t-f.t0)/f.runs)**.6 : 0;
    const down = clamp((t-f.drops)/FALLS_FOR)**2;
    return f.stays ? down : Math.min(down, 1-clamp((t-f.drops-FALLS_FOR-LIES)/(CLIMBS*.6)));
  }
  /** How far (px) he is from his own place, and how far over the floor. */
  off(who: FigureId, t: number, tall: number): { readonly x: number; readonly up: number } | null {
    const f = this.falls.get(who), from = this.comes.get(who);
    if (from !== undefined) return { x: 0, up: tall*3.2*(1-clamp((t-from)/DROPS.falls)**2) };
    if (f === undefined) return null;
    if (t < f.drops+FALLS_FOR+LIES || f.stays) return { x: f.again || t >= f.t0+f.runs ? f.far : f.far*clamp((t-f.t0)/f.runs)**1.4, up: 0 };
    const out = clamp((t-f.drops-FALLS_FOR-LIES)/CLIMBS), home = clamp((t-f.drops-FALLS_FOR-LIES-CLIMBS)/HOME);
    return { x: home > 0 ? f.edge*(1-both(home)) : f.far+(f.edge-f.far)*both(clamp((out-.4)/.6)), up: Math.sin(Math.PI*clamp((out-.35)/.65))*tall*.13 };
  }
  /** His body: his legs go while there is ground, or he thinks so; then nothing of him moves. */
  body(who: FigureId, t: number, gone: number): Blow | null {
    const f = this.falls.get(who), from = this.comes.get(who);
    // He comes down as straight as he went, and only his knees say how far it was.
    if (from !== undefined) return { ...STILL, low: 4*Math.sin(Math.PI*clamp((t-from-DROPS.falls)/DROPS.bends)) };
    if (f === undefined) return null;
    const walks = (much: number): Blow => ({ ...STILL, stride: much*Math.sin(gone*Math.PI/7) });
    if (!f.again && t < f.t0+f.runs) return { ...walks(36), tilt: -9*Math.min(1, (t-f.t0)/90) };
    const out = clamp((t-f.drops-FALLS_FOR-LIES)/CLIMBS);
    if (out <= 0 || f.stays) return STILL;
    return out < 1 ? { ...STILL, arm: 70*(1-out), low: 2*Math.sin(Math.PI*out), stride: 26*Math.sin(Math.PI*out) } : walks(28);
  }

  moving(t: number): boolean { return this.falls.size > 0 || this.comes.size > 0 || this.holes.some(h => t < h.opens+GIVES+900 || h.shuts < Infinity); }

  /** The gap and the fire in it, behind everybody. */
  draw(v: View) { for (const h of this.holes) if (v.t >= h.lit) (h.trap === true ? this.slabs(v, h) : this.one(v, h)); }
  /** The floor of it swung down in two halves, from the middle out, and up again. */
  private slabs(v: View, h: Hole) {
    const u = v.unit, open = clamp((v.t-h.opens)/70)*(1-both(clamp((v.t-h.shuts)/SHUTS))), half = Math.round(h.wide*.5/u), rows = Math.round(7*v.k), foot = Math.min(Math.round((v.h-v.floor)/u), Math.round(2.4*v.k));
    if (open <= 0) return;
    const at = (x: number, y: number, w: number, ink: string) => { if (w > 0) v.stamp(solid(ink), Math.round(h.x/u+x)*u, Math.round(v.floor/u+y)*u, w*u, u); };
    for (let y = -rows; y < foot; y++) {
      const lean = -Math.round((y+rows*.12)*.9), w = Math.round(half*open), deep = y+rows, cut = Math.round((rows+foot)*.4);
      at(lean-w, y, 2*w, deep < 2 ? I.slateDeep : deep < cut ? I.peat : I.soot);
      // What is left of each half stands on its end at its side: its edge is seen, and catches the light.
      at(lean-w-1, y, Math.max(1, Math.round(1.4*v.k)), I.slateLight);
      at(lean+w, y, 1, I.slateDeep);
    }
  }
  private one(v: View, h: Hole) {
    const u = v.unit, cell = v.k*v.unit, on = v.t-h.lit, open = both(clamp((v.t-h.opens)/GIVES)), shut = 1-both(clamp((v.t-h.shuts)/SHUTS));
    const caught = clamp(on/CATCHES), half = Math.round(h.wide*.5*(.25+.75*caught)*shut/u), rows = Math.round(8.5*v.k), foot = Math.min(Math.round((v.h-v.floor)/u), Math.round(1.6*v.k));
    const at = (x: number, y: number, w: number, high: number, ink: string, alpha = 1) => { if (w > 0) v.stamp(solid(ink), Math.round(h.x/u+x)*u, Math.round(v.floor/u+y)*u, w*u, high*u, alpha); };
    // Each row of it from its far edge to its near one, which stands farther left, as all the floor does.
    for (let y = -rows; y < foot; y++) {
      const lean = -Math.round((y+rows*.12)*.9), rag = (i: number) => Math.round((chance(31+i, Math.floor((y+rows)/2))-.5)*5);
      const left = -half+lean+rag(0), right = half+lean+rag(1), deep = y+rows;
      if (right <= left) continue;
      // Charred before it gives way; then the cut earth of its far side, and under that nothing.
      at(left, y, right-left, 1, I.soot, .35+.45*caught);
      if (open > 0) {
        const cut = Math.round(rows*.42), ink = deep < 2 ? I.bark : deep < cut ? I.peat : I.soot;
        at(left+1, y, right-left-2, 1, ink, open);
        if (deep >= cut) at(left+1, y, right-left-2, 1, I.soot, open);
      }
      // Its edges glow, less as time goes.
      const glows = clamp(1-(v.t-h.opens-300)/1600)*.7+.3, live = (i: number) => chance(Math.floor(v.t/110)+i, y+40) < .35+.5*glows;
      if (live(0)) at(left-1, y, 1, 1, live(2) ? I.flame : I.amber, glows*shut);
      if (live(1)) at(right, y, 1, 1, live(3) ? I.flame : I.amber, glows*shut);
    }
    if (shut < 1) {
      const s = clamp((v.t-h.shuts)/(SHUTS*1.6));
      for (let i = 0; i < 12; i++) chip(v, i%3 ? I.stone : I.slateLight, [h.x+(chance(5, i)-.5)*h.wide*(1.3-s*.6), v.floor-(4*s*(1-s)*(5+9*chance(6, i)))*cell], 1+Math.round(chance(7, i)), 1-s*s);
    }
    this.flames(v, h, on, open);
  }
  /** Tongues of it along the block, lower once it has given way, and gone soon after. */
  private flames(v: View, h: Hole, on: number, open: number) {
    const burns = clamp(on/CATCHES)*(1-open*.55)*clamp(1-(v.t-h.opens-GIVES)/420);
    if (burns <= 0) return;
    const u = v.unit, step = Math.floor(v.t/70), n = 7;
    for (let i = 0; i < n; i++) {
      const side = (i+.5)/n-.5, reach = clamp(on/CATCHES*1.6-Math.abs(side)*1.4), high = Math.round((9+8*chance(i, step))*v.k*burns*reach*(1-Math.abs(side)*.9));
      const x0 = h.x/u+side*h.wide/u*.95, base = v.floor/u-Math.round((i%3)*2.2*v.k);
      for (let y = 0; y < high; y++) {
        const w = Math.max(1, Math.round((1-y/high)*(3.4+chance(i, 3))*v.k*(y < high*.2 ? .8 : 1))), sway = Math.round(Math.sin(y*.5/v.k+step*1.3+i*2)*y/high*2.2*v.k);
        v.stamp(solid(y < high*.35 ? I.lamp : y < high*.68 ? I.flame : I.amber), Math.round(x0-w/2+sway)*u, Math.round(base-y)*u, w*u, u, .95);
      }
    }
    for (let i = 0; i < 9; i++) {
      const life = 620+300*chance(i, 1), s = ((v.t+i*137)%life)/life;
      if (on > s*life) chip(v, i%2 ? I.amber : I.flame, [h.x+(chance(i, 2)-.5)*h.wide+Math.sin(s*7+i)*3*u, v.floor-(6+24*s)*v.k*u], 1, burns*(1-s));
    }
  }
  /** What the fall of each throws up out of it, before everybody. */
  dust(v: View) {
    for (const [who, from] of this.comes) {
      const s = (v.t-from-DROPS.falls)/420, x = this.stood.get(who);
      if (s <= 0 || s >= 1 || x === undefined) continue;
      for (let i = 0; i < 16; i++) chip(v, i%3 === 0 ? I.peat : i%3 === 1 ? I.stone : I.slateLight, [x+(chance(i, 2)-.5)*(20+46*s)*v.k*v.unit, v.floor-4*s*(1-s)*(4+9*chance(i, 7))*v.k*v.unit], 1+Math.round(chance(i, 7)*2), 1-s**3);
    }
    for (const f of this.falls.values()) {
      const s = (v.t-f.drops-FALLS_FOR)/420, cell = v.k*v.unit, h = f.into;
      if (s <= 0 || s >= 1) continue;
      for (let i = 0; i < 16; i++) {
        const a = chance(i, 2)-.5, b = chance(i, 7);
        chip(v, i%4 === 0 ? I.amber : i%4 === 1 ? I.peat : i%4 === 2 ? I.stone : I.bark, [h.x+a*h.wide*(.7+.7*s), v.floor-(4*s*(1-s)*(8+13*b))*cell], 1+Math.round(b*2), 1-s**3);
      }
    }
  }
}
