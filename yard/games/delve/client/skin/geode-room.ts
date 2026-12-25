// The Geode's fight as the stage has it besides its body (2026-12-24, as asked with the boss: what is left in it "flies at
// you"): each ore it has left goes up out of its mouth, over her walls and down on her, and is gone from it as it goes; its
// lid comes down on her; ore grows in it again; and felled, its lid flies off it, and both halves lie open and bare. All of
// it is drawn from the stage's own clock, and nothing here holds the replay.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { GEODE_FILLS, GEODE_SNAPS, GEODE_THROWS } from "../foe-looks.ts";
import { INK as I } from "../skin.tsx";
import { BEATEN, burst, corner, fall, flights, out, part, put, sprite, turned, type Coming, type Doing, type Stands, type Thrown } from "./boss.ts";
import { Comer, ROLLS, jolts, rollsIn } from "./boss-comes.ts";
import { plain, tallOf } from "./cast.ts";
import { STILL, type Blow } from "./foes.ts";
import { BESIDE, itsBowl, itsLid, onePoint } from "./geode.ts";
import { chance, chip, type View } from "./pieces.ts";
import { about } from "./walker.ts";
import { Model, cached } from "./voxels.ts";

/** How far through its wind-up its first ore is out of it, and through the time from one blow to the next. */
const OUT = .62, AGAIN = .15;
/** How long (ms) the course jumps as its lid comes down, what flies off a blow is in the air, and one ore comes up after another. */
const TOSSED = 240, CHIPS = 260, GROWS = 55;
/** Rolling it is drawn anew for every so many degrees, and come to rest it shows one ore after another so fast (ms). */
const TURNS = 6, SHOWS = 14;
/** Its fall from its start (ms): its lid is off, lies on its back beside it, and has done rocking. */
export const FALL = { off: 260, lies: 760, still: 1150, all: 1400 } as const;
const ORE = [I.lakeIron, I.cloud, I.mist] as const, SHARDS = [I.granite, I.stone, I.mist] as const;

const EVERY = 15, round = (degrees: number) => ((Math.round(degrees/EVERY)*EVERY)%360+360)%360;
/** One ore of it, turned so far; its lid by itself; and its bowl. */
const ore = cached(60, key => {
  const [degrees, k] = key.split(":").map(Number) as [number, number];
  return sprite(turned(degrees, m => onePoint(m, 15)), k);
});
const lid = cached(30, key => {
  const [degrees, k] = key.split(":").map(Number) as [number, number];
  return sprite(turned(degrees, itsLid), k);
});
const bowl = cached(12, key => {
  const [tilt, k] = key.split(":").map(Number) as [number, number], m = new Model();
  itsBowl(m, about, tilt);
  return sprite(m, k);
});

type Flies = { readonly t0: number; readonly t1: number; readonly to: number };

export class Geode extends Comer {
  protected override readonly bits = [I.granite, I.stone, I.mist];
  private flies: readonly Flies[] = [];
  /** Its lid comes down on her: when, and where she stands. */
  private snaps: { readonly t0: number; readonly x: number } | null = null;
  /** Ore grows in it from here. */
  private grew = -Infinity;
  protected override readonly falls = FALL.all;
  protected override readonly thrown = [0, FALL.off] as const;
  override readonly holdsOre = true;

  protected override clear() {
    super.clear();
    this.flies = [];
    this.snaps = null;
    this.grew = -Infinity;
  }
  override does({ move, lands, t, to }: Doing) {
    if (move === GEODE_THROWS) this.flies = flights(lands, t, OUT, AGAIN).map(f => ({ ...f, to }));
    if (move === GEODE_SNAPS && lands.length > 0) this.snaps = { t0: lands[0]!, x: to };
    if (move === GEODE_FILLS) {
      this.flies = [];
      this.grew = t;
    }
  }
  override moving(now: number): boolean {
    return super.moving(now) || this.flies.some(f => now < f.t1+CHIPS) || (this.snaps !== null && now < this.snaps.t0+TOSSED+CHIPS) || now < this.grew+GROWS*16;
  }
  /** It comes to its fight rolling, from outside the picture; and how far that is, in cells. */
  private far = 0;
  override way(who: FigureId, home: number, y: number, v: View, _there: boolean, height: number): Coming | null {
    const e = who === this.who ? this.since(v.t) : null;
    if (e === null) return null;
    const c = this.cell(height, v.unit)*v.unit;
    this.far = (v.w-home)/c+30;
    const { far, tilt } = rollsIn(e, this.far);
    return { x: home+far*c, y, far: 0, body: { ...STILL, tilt, jaw: -2*(1-part(e, ROLLS.opens, ROLLS.opens+80)) } };
  }
  /** What has flown is no longer in it, and what grows comes up one after another. */
  override art(art: string, now: number): string {
    const e = this.since(now);
    if (e !== null && e < ROLLS.down) return `${plain(art)}+rolls-${Math.round(rollsIn(e, this.far).degrees/TURNS)*TURNS}`;
    // Come down on her, its lid is down until its new ore has it up again.
    if (this.snaps !== null && now >= this.snaps.t0 && this.grew < this.snaps.t0) return `${plain(art)}+shut`;
    const held = /\+ore-(\d+)-(\d+)$/.exec(art);
    if (held === null) return art;
    const gone = this.flies.filter(f => now >= f.t0).length, grown = e === null ? Math.floor((now-this.grew)/GROWS)+1 : Math.floor((e-ROLLS.opens)/SHOWS);
    const left = (n: string): number => Math.max(0, Math.min(Number(n)-gone, grown));
    return `${plain(art)}+ore-${left(held[1]!)}-${left(held[2]!)}`;
  }
  private cell(height: number, unit: number) { return Math.max(1, Math.round(height/unit))/tallOf("enemy/delve_geode"); }

  override before(v: View, home: number, y: number, height: number) {
    const k = this.cell(height, v.unit), mouth = y-height*.62, e = this.since(v.t);
    if (e !== null) {
      burst(v, part(e, ROLLS.over-170, ROLLS.over+90), 100, 10, home+rollsIn(ROLLS.over-170, this.far).far*k*v.unit, y, height*.4, height*.16, SHARDS);
      for (const side of [-1,1]) burst(v, part(e, ROLLS.down-10, ROLLS.down+CHIPS), 102+side, 18, home+side*height*.3, y, height*.5, height*.26, SHARDS);
    }
    for (const [i, f] of this.flies.entries()) {
      const u = part(v.t, f.t0, f.t1), at = (s: number) => ({ x: home-height*.1+(f.to-home+height*.1)*s, y: mouth+(y-height*.38-mouth)*s-height*(.34+.1*chance(3, i))*4*s*(1-s) });
      if (u > 0 && u < 1) {
        const a = at(u), b = at(Math.min(1, u+.03));
        // Its point goes first.
        put(v, ore(`${round(Math.atan2(-(b.y-a.y), b.x-a.x)*180/Math.PI-90)}:${k}`), a.x, a.y);
        for (let j = 1; j < 5; j++) { const p = at(Math.max(0, u-.035*j)); chip(v, ORE[j%2]!, [p.x, p.y], 1, .8-.16*j); }
      }
      burst(v, part(v.t, f.t0, f.t0+CHIPS), 20+i, 6, home-height*.1, mouth, height*.24, height*.14, ORE);
      burst(v, part(v.t, f.t1, f.t1+CHIPS), 40+i, 12, f.to, y-height*.34, height*.34, height*.2, ORE);
    }
    if (this.snaps !== null) for (const side of [-1,1]) burst(v, part(v.t, this.snaps.t0, this.snaps.t0+CHIPS*1.3), 60+side, 16, this.snaps.x+side*height*.16, y, height*.4, height*.24, SHARDS);
  }
  /** The nearest blocks jump as its lid comes down. */
  override shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, Thrown> {
    const thrown = new Map<number, Thrown>(), toss = (i: number, t0: number, high: number) => {
      const s = part(now, t0, t0+TOSSED);
      if (s > 0 && s < 1) thrown.set(i, { up: high*unit*Math.sin(Math.PI*s), turn: (i%2 ? -1 : 1)*high*.7*Math.sin(Math.PI*s) });
    };
    const e = this.since(now);
    if (e !== null) jolts(thrown, spots, spots.at(-1) ?? 0, now-e+ROLLS.down, 2, unit, now);
    if (this.snaps !== null) for (const [i, x] of spots.entries()) toss(i, this.snaps.t0+Math.abs(x-this.snaps.x)*.3/unit*5, 2);
    if (this.fell !== null) for (const [i] of spots.entries()) toss(i, this.fell.t0+FALL.lies+(spots.length-i)*24, 1.6);
    return thrown;
  }

  /** The blow has it rock back, its lid goes up and over off it, and comes down on its back beside it; its bowl settles, bare. */
  override fallen(v: View, stands: Stands, front: boolean) {
    const f = this.goingTo(v.t);
    if (f === null || !front) return;
    const e = v.t-f.t0, h = f.height, k = this.cell(h, v.unit), foot = corner("enemy/delve_geode", k), px = (x: number, up: number) => ({ x: f.x+(foot.x+x*k)*v.unit, y: f.y-(foot.up+up*k)*v.unit });
    if (e < FALL.off) {
      const u = e/FALL.off;
      return stands(`enemy/delve_geode+open${BEATEN}`, h, "idle", { ...STILL, tilt: 12*out(u)+Math.sin(e/12)*2, jaw: 2*u } satisfies Blow, f.x, f.y, 0, f.y);
    }
    const flies = part(e, FALL.off, FALL.lies), rocks = part(e, FALL.lies, FALL.still), tips = 12*(1-out(part(e, FALL.off, FALL.lies)))+Math.sin(rocks*Math.PI*2)*3*(1-rocks);
    const base = px(0, 0);
    put(v, bowl(`${Math.round(tips/3)*3}:${k}`), base.x, base.y);
    // Over the way its hinge had it, till it lies hollow side up; and it rocks on its back.
    const degrees = flies < 1 ? -66-114*flies : -180+Math.sin(rocks*Math.PI*3)*14*(1-rocks), at = px(18+(BESIDE.x-18)*out(flies), 36+34*4*flies*(1-flies)*.45-(36-BESIDE.up)*fall(flies));
    put(v, lid(`${flies < 1 ? round(degrees) : ((Math.round(degrees/5)*5)%360+360)%360}:${k}`), at.x, at.y);
    burst(v, part(e, FALL.off-40, FALL.off+300), 80, 22, px(-10, 0).x, f.y-h*.5, h*.7, h*.36, [...ORE, ...SHARDS]);
    burst(v, part(e, FALL.lies, FALL.lies+320), 81, 16, px(BESIDE.x, 0).x, f.y, h*.5, h*.14, SHARDS);
    // The bare stone of it glints once, where its ore was.
    for (let i = 0; i < 7; i++) {
      const s = part(e, FALL.lies+60*i, FALL.lies+60*i+260);
      if (s > 0 && s < 1) { const p = px(-12+24*chance(90, i), 10+8*chance(91, i)); chip(v, I.cloud, [p.x, p.y], 1+Math.round(Math.sin(Math.PI*s)), Math.sin(Math.PI*s)); }
    }
  }
}
