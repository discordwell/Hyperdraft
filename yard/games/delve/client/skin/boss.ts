// What a boss has of the stage besides his own body (2026-12-22, the coordinator: "Each of their moves a thing of its own
// that reads without a word: what he winds up, what it does to the course, to her, to him, and his fall"). Each boss is one
// of these (king.ts, mason.ts, tor.ts); what he does not say for himself he does as any other foe. All of it is drawn
// from the stage's own clock, and nothing here holds the replay.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { BossSeen } from "../plan.ts";
import type { Lighting } from "../skin.tsx";
import type { Stamp } from "./batch.ts";
import type { Blow } from "./foes.ts";
import { modelOf } from "./cast.ts";
import type { Edge } from "./remains.ts";
import { surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { Model, Raster, cached, type Standing } from "./voxels.ts";

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const part = (t: number, a: number, b: number) => clamp((t-a)/(b-a));
export const both = (u: number) => u*u*(3-2*u), out = (u: number) => 1-(1-u)**3, fall = (u: number) => u**2.2;

/** A thing on its way from one value to another. */
export type Way = { readonly from: number; readonly to: number; readonly t0: number; readonly ms: number };
export const still = (v: number): Way => ({ from: v, to: v, t0: 0, ms: 1 });
export const at = (w: Way, now: number) => w.from+(w.to-w.from)*clamp((now-w.t0)/w.ms);
export const goes = (w: Way, to: number, now: number, ms: number): Way => (to === w.to ? w : { from: at(w, now), to, t0: now, ms });
export const onWay = (w: Way, now: number): boolean => w.from !== w.to && now < w.t0+w.ms;

/** A thing by itself, and the cell of it that is put where it is stamped. */
export type Sprite = { readonly img: HTMLCanvasElement; readonly x: number; readonly y: number };
export const sprite = (m: Model, k = 1): Sprite => { const s = m.stand(false, k); return { img: surface(s.raster), x: s.x, y: s.raster.h-s.y }; };
export const put = (v: View, s: Sprite, x: number, y: number, alpha = 1) =>
  v.stamp(s.img, (Math.round(x/v.unit)-s.x)*v.unit, (Math.round(y/v.unit)-s.y)*v.unit, s.img.width*v.unit, s.img.height*v.unit, alpha);

/** A picture in one of several, and where its own corner is there, in cells from the left and up. */
export type Laid = Standing & { readonly u: number; readonly v: number };
/** Pictures laid over one another, the later over the earlier. */
export function laid(all: readonly Laid[]): Standing {
  const parts = all.map(p => ({ ...p, u: Math.round(p.u), v: Math.round(p.v) }));
  const left = Math.min(...parts.map(p => p.u-p.x)), foot = Math.min(...parts.map(p => p.v-p.y));
  const w = Math.max(...parts.map(p => p.u-p.x+p.raster.w))-left, h = Math.max(...parts.map(p => p.v-p.y+p.raster.h))-foot, r = new Raster(w, h);
  for (const p of parts) {
    const a = p.u-p.x-left, b = h-(p.v-p.y-foot)-p.raster.h;
    for (let j = 0; j < p.raster.h; j++) for (let i = 0; i < p.raster.w; i++) { const ink = p.raster.pixels[j*p.raster.w+i]!; if (ink !== "") r.pixels[(b+j)*w+a+i] = ink; }
  }
  return { raster: r, x: -left, y: -foot };
}

/** A thing turned so many degrees about its joint, in the plane of the stage. */
export const turned = (degrees: number, build: (m: Model) => void): Model => {
  const m = new Model(), a = degrees*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: [0,0,0], axes: [[c,s,0],[-s,c,0],[0,0,1]] }, () => build(m));
  return m;
};
const corners = cached(8, key => {
  const [art, k] = key.split(":"), s = modelOf(art!, "idle").stand(false, Number(k));
  return { x: s.x-s.raster.w/2, up: s.y };
});
/** Where a figure's model has its corner, in cells of the stage from the place it is stood by: `k` of them to one of its own. */
export const corner = (art: string, k: number) => corners(`${art}:${k}`);
/** Chips thrown up from (`x`, `y`) and down again, `s` of the way (0 to 1): so many, over so much of the floor, and so high (px). */
export function burst(v: View, s: number, seed: number, many: number, x: number, y: number, wide: number, high: number, inks: readonly string[]) {
  if (s > 0 && s < 1) for (let i = 0; i < many; i++) chip(v, inks[i%inks.length]!, [x+(chance(seed, i)-.5)*wide*(1+s), y-high*(.3+.7*chance(seed, i+40))*4*s*(1-s)], 1+Math.round(chance(seed, i+80)), 1);
}

/** The stage under a boss's things: where it is drawn, Wren's place on it and how tall she is, and the middle of each block of her course, how far down those begin and how wide one is. */
export type Hall = View & { readonly her: { readonly x: number; readonly y: number; readonly tall: number }; readonly spots: readonly number[]; readonly tread: { readonly y: number; readonly w: number } };
/** Where one lies on the page after the fight, told by the place his feet had as he stood (px), how tall he was there, and how the ground is cut off before him. */
export type Rests = { readonly x: number; readonly y: number; readonly height: number; readonly edge: Edge };
/** He comes to the size he has there in so many steps, for each is a picture of its own. */
const SIZES = 4;
/** How the stage would have a boss who draws himself (`draws`): his place, his height and the light on him, the rim of one pointed at, how far a blow has him lean, and whether nothing moves on this page. `over`: the page's picture over the course, where it has one. */
export type Drawn = { readonly hall: Hall; readonly over: Stamp | null; readonly home: number; readonly y: number; readonly height: number; readonly light: Lighting; readonly alpha: number; readonly edge: string | null; readonly tilt: number; readonly still: boolean; /** Where Wren is by now, out in her row or in her place. */ readonly wren: number };
/** Stands a figure on the stage, as the stage stands the others. */
export type Stands = (art: string, height: number, pose: string, body: Blow, x: number, y: number, light: Lighting, ground: number) => void;
export type Body = { readonly who: FigureId; readonly art: string; readonly x: number; readonly y: number; readonly height: number; /** Where Wren stands. */ readonly her: number };
/** One who comes in by a way of his own: where he is, how far off he still is (1 to 0), how he goes, and how much of his size he has there. */
export type Coming = { readonly x: number; readonly y: number; readonly far: number; readonly body: Blow | null; readonly size?: number; /** How much of him is to be seen (all of him, where it is not said). */ readonly alpha?: number };
/** How far (px) up a block of the course is thrown, and how far round, in degrees. */
export type Thrown = { readonly up: number; readonly turn: number };
/** A move of his: which, when each of its blows lands, when it begins and how long its beat is (to the first blow, where it has one), and where he and Wren stand (px). */
export type Doing = { readonly move: string; readonly lands: readonly number[]; readonly t: number; readonly dur: number; readonly from: number; readonly to: number; readonly spots: readonly number[]; /** The block it is about, from 0. */ readonly n?: number | undefined };
/** What he throws for each of his blows that land at `lands`, of a move begun at `t`: out of his hands at `first` of the way to the first of them, and at `next` of the way from one to the next. */
export const flights = (lands: readonly number[], t: number, first: number, next: number): { readonly t0: number; readonly t1: number }[] =>
  lands.map((t1, i) => ({ t0: i === 0 ? t+(t1-t)*first : lands[i-1]!+(t1-lands[i-1]!)*next, t1 }));

/** How far he is broken with so much of his health left (0 to 1): at two thirds of it, and at one (2026-12-23 the Great Tor, 2026-12-24 the others, as asked). */
export const brokenAt = (share: number): 0 | 1 | 2 => share <= 1/3 ? 2 : share <= 2/3 ? 1 : 0;
/** His picture so, whatever he had on him: as her last blow leaves him. */
export const BEATEN = "+worn-2";
/** What comes off him as he takes a step of it is in the air so long (ms). */
const COMES_OFF = 420;

/** He is in his new place after this (ms), as the line makes room. */
const YIELDS = 380;

/** A place along one who lies on the page beside the stage: where on the stage (px), and half as thick as he is there, in cells of his own. */
export type Lain = readonly [x: number, y: number, r: number];

/** One with nothing of his own stands in for the fight that has no boss. */
export class Boss {
  protected who: FigureId | null = null;
  /** How far (px) he still is from his place as the line makes room beside him. */
  private aside = still(0);
  protected fell: (Body & { readonly t0: number }) | null = null;
  /** Where the page after the fight has him lie, known from the Work that fells him on; null where it has nobody. */
  protected rests: Rests | null = null;
  /** The part of his fall (ms) in which it brings him there. */
  protected readonly thrown: readonly [number, number] = [0, 0];
  /** How long (ms) his fall takes. */
  protected readonly falls: number = 0;
  /** What flies off him as her blows wear him down a step, for one whose figure has the two steps (cast.ts `worn`). */
  protected readonly bits: readonly string[] = [];
  protected wear: { readonly to: 0 | 1 | 2; readonly t0: number } = { to: 0, t0: -Infinity };
  /** The ore of the fight is in him, and is dug out of him. */
  readonly holdsOre: boolean = false;

  /** The room is his: he stands in it, or has just gone down in it. */
  get here(): boolean { return this.who !== null; }
  is(who: FigureId): boolean { return this.who === who; }
  /** He is going down, or is down: he is drawn so and no more as he stood. */
  down(who: FigureId): boolean { return this.fell?.who === who; }

  protected clear() {
    this.who = this.fell = null;
    this.aside = still(0);
  }
  /** The page has him so: from nothing at once (`fresh`), or on from how he stands. */
  protected shows(_k: BossSeen, _now: number, _playing: boolean, _fresh: boolean) {}
  /**
   * `over`: the fight is, and nobody comes after him. Regression (a fresh reader, 2026-12-27): "He won't come up again." stood over an empty
   * hall, for the King was gone with the last of the replay, and that was the picture the way up began with.
   */
  seen(k: BossSeen | null, now: number, playing: boolean, jump: boolean, over: boolean): void {
    if (k === null) return void (playing || (over && this.fell !== null) || this.clear());
    // One who stands there again after his fall: that act was taken back.
    const fresh = jump || this.who !== k.who || (!playing && !k.felled && this.fell !== null);
    if (fresh) this.clear();
    this.who = k.who;
    const to = brokenAt(k.share);
    if (fresh || to !== this.wear.to) this.wear = { to, t0: fresh || !playing || to < this.wear.to ? -Infinity : now };
    this.shows(k, now, playing, fresh);
  }

  does(_: Doing) {}
  /** His blows at her from where he stands (`him`) land at `lands`; and whether he stays rooted there through them, whatever the director would have him lean. */
  strikes(_lands: readonly number[], _him: Body, _her: { readonly x: number; readonly y: number; readonly tall: number }, _unit: number) {}
  readonly rooted: boolean = false;
  /** The page has a new place for him, `off` px from where he is: he goes there, and his plate goes with him. */
  yields(off: number, t: number) { this.aside = { from: off+this.off(t), to: 0, t0: t, ms: YIELDS }; }
  off(now: number): number { return this.aside.from*(1-both(clamp((now-this.aside.t0)/this.aside.ms))); }
  /** He comes in himself, by a way of his own that takes so long, and whether he is still on it. */
  comesIn(_t: number, _ms: number) {}
  isComing(_who: string, _now: number): boolean { return false; }
  /** He comes up out of the ground at `x`, from `t` for `ms`; and whether he is on his way up still. */
  heaves(_t: number, _ms: number, _x: number) {}
  rises(_now: number): boolean { return false; }
  /** One of his comes in. */
  enters(_who: FigureId, _t: number, _dur: number) {}
  /** He goes down from where he stands. */
  goesDown(body: Body, t: number) { this.fell = { ...body, t0: t }; }
  /** The page after the fight has him lie there. */
  willRest(at: Rests | null, _unit: number) { this.rests = at; }
  /**
   * He as he goes down, by now. 2026-12-24, as asked: "He lies where he fell." He went down where he stood, and as the page
   * turned he lay lower and smaller, and the Mason on the other side of it.
   */
  protected goingTo(now: number): (Body & { readonly t0: number }) | null {
    const f = this.fell, to = this.rests;
    if (f === null || to === null) return f;
    const u = both(part(now-f.t0, ...this.thrown)), size = Math.ceil(u*SIZES)/SIZES;
    return { ...f, x: f.x+(to.x-f.x)*u, y: f.y+(to.y-f.y)*u, height: f.height+(to.height-f.height)*size };
  }
  /** Where he is on the stage as he goes down, for the number of the blow that felled him, and how wide; null for one who stands. */
  goesBy(who: string, now: number): { readonly x: number; readonly y: number; readonly w: number } | null {
    const f = this.fell?.who === who ? this.goingTo(now) : null;
    return f === null ? null : { x: f.x, y: f.y, w: f.height };
  }
  /** What of his the page drew beside the stage goes down with him from now on, and is drawn here (../adder.tsx `NeckOf`). */
  hasNeck(): boolean { return false; }
  /** He comes in by what the page draws of him beside the stage, and does not know yet how that lies; and he is told: from his end on, on the stage. */
  asksHowHeLies(): boolean { return false; }
  toldHowHeLies(_line: readonly Lain[]) {}
  moving(now: number): boolean { return onWay(this.aside, now) || (this.bits.length > 0 && now < this.wear.t0+COMES_OFF) || (this.fell !== null && now < this.fell.t0+this.falls); }

  /** His picture with what he has on him now. */
  art(art: string, _now: number): string { return art; }
  /** The same with the wear of the fight on it. */
  picture(art: string): string { return this.bits.length === 0 || this.wear.to === 0 ? art : `${art}+worn-${this.wear.to}`; }
  /** What comes off him flies from the upper half of him, away from her. */
  sheds(v: View, home: number, y: number, height: number) { if (this.bits.length > 0) burst(v, part(v.t, this.wear.t0, this.wear.t0+COMES_OFF), 200+this.wear.to, 18+12*this.wear.to, home+height*.1, y-height*.45, height*.6, height*.3, this.bits); }
  /** How tall he is, how far under the place the page has for his feet, `gone` px from his place, how much of him (0 to 1) is in the ground, and how wide his shadow is, of what his whole picture has. */
  stands(height: number, _gone: number, _unit: number, _now: number): { readonly height: number; readonly down: number; readonly under?: number; readonly shade?: number } { return { height, down: 0 }; }
  /** He is drawn now with his body so, `x` and `y` px off his place, `cell` px to a cell of his: for one who has a thing of the page's on him. And where that is now, off its place there and turned so many degrees. */
  wears(_body: Blow, _x: number, _y: number, _cell: number, _now: number) {}
  worn(): { readonly x: number; readonly y: number; readonly turn: number } | null { return null; }
  /** How far (px) his head is over where the page has it by now. */
  over(_height: number, _now: number): number { return 0; }
  /** How many steps darker a figure stands in his room that wears no lamp of its own, and how much of the dark lies over the page's ground under it. */
  dims(_now: number): number { return 0; }
  dusk(_now: number): number { return 0; }

  /** The light of his room, over the room as it is painted; and what of it he will need, painted one a call, so that no frame waits for it. */
  light(_v: Hall, _rw: number, _rh: number) {}
  paints(_v: Hall, _rw: number, _rh: number) {}
  /** Behind everybody, right before himself, and before everybody; he stands at `home`, his foot at `y`. */
  behind(_v: View, _home: number, _y: number, _height: number) {}
  beside(_v: View, _home: number, _y: number, _height: number) {}
  before(_v: View, _home: number, _y: number, _height: number) {}
  /** Where one of his is on the way in to its place at (`home`, `y`); null for one that stands. The page slides a figure in from the side for longer than that: it is `there` once that is over. */
  way(_who: FigureId, _home: number, _y: number, _v: View, _there: boolean, _height: number): Coming | null { return null; }
  /** How far (px) up one so tall is thrown that stands at `x`; and each block of the course. */
  tossed(_x: number, _height: number, _now: number): number { return 0; }
  shaken(_spots: readonly number[], _unit: number, _now: number): ReadonlyMap<number, Thrown> { return new Map(); }
  /** One who is no figure on two feet draws himself, and says where; null for one who stands as any other. */
  draws(_: Drawn): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null { return null; }
  /** He is behind everybody now. */
  isBehind(_now: number): boolean { return false; }
  /** His fall, where he stood: what of it is behind those who still stand, and before them. */
  fallen(_v: Hall, _stands: Stands, _front: boolean) {}
}
