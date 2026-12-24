// The Gas Toad's fall (2026-12-24): the blow lands, it swells up once more, and then all the gas it still holds goes out of
// its mouth, up and away over nobody, and it goes flat with it. What is left lies there, an empty skin. It is over by then:
// nothing catches that gas and it hits nobody. Drawn from the stage's own clock; nothing here holds the replay.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { GAS_CATCHES, GAS_MOST, GAS_SCORCHES } from "../foe-looks.ts";
import { INK as I, tone } from "../skin.tsx";
import { both, burst, corner, fall, out, part, put, type Body, type Coming, type Doing, type Drawn, type Hall, type Sprite, type Stands, type Thrown } from "./boss.ts";
import { Comer, HOPS, hopsIn, jolts } from "./boss-comes.ts";
import { plain, tallOf } from "./cast.ts";
import { gasFire, lastsFor, type GasFire } from "./gas-fire.ts";
import { surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { Model, Raster, cached, type Grain, type Standing } from "./voxels.ts";

/** Its fall from its start (ms): the blow has it back, it is swollen up, the most of it is out, its last breath, and it lies still. */
export const FALL = { back: 170, full: 420, flat: 1480, last: [1600, 1880], all: 2050 } as const;
/** It is so flat in the end, of what it stood. */
const FLAT = .17;

/** It as it stands on the stage (cast.ts `squat`), each part as high as `f` of that and as wide as that gives; its mouth `gape` cells open, and `gas` blocks of gas in its sack. */
type Skin = { readonly f: number; readonly gape: number; readonly gas: number; readonly back: number };
const MID = [18, 5] as const;
function skin(m: Model, { f, gape, gas, back }: Skin) {
  // What is not in its height any more is on the ground round it.
  const wide = 1+(1-f)*.2, deep = 1+(1-f)*.45;
  const b = (ink: string, x: number, y: number, z: number, w: number, h: number, d: number, grain: Grain = "hide", light = 0, own = f) =>
    m.add(ink, MID[0]+back+(x-MID[0])*wide,y*f,MID[1]+(z-MID[1])*deep, w*wide,Math.max(1, h*own),d*deep, grain, light);
  b(I.pine, 20,0,-3, 17,13,5, "hide", 1);
  b(I.pine, 14,0,-4, 21,3,7, "hide", -1);
  for (const z of [-3,9]) { b(I.pine, 5,0,z, 6,14,4, "hide", z < 0 ? 0 : -3); b(I.pine, -4*(1-f),0,z-1, 10,2.6,6, "hide", z < 0 ? -1 : -4); }
  b(I.pine, 3,3,0, 34,13,13);
  b(I.pine, 5,16,1, 28,6,11, "hide", 1);
  b(I.pine, 9,22,2, 18,3,9, "hide", 2);
  b(I.furPale, 3,3,-.6, 13,9,3, "hide", -2);
  for (const [x,y] of [[12,24],[18,25],[24,23],[30,20],[34,15],[27,17],[21,20]] as const) b(I.turf, x,y,1, 3,2.4,3, "leaf", 1, Math.max(f, .5));
  // Its head sinks with the rest, its jaw on the ground at last and its eyes shut.
  const w = 7+2.6*gas, h = 4+2.5*gas;
  b(gas < .2 ? I.furPale : I.moss, 7-w,Math.max(0, 15-gape-h),-1.4-gas*.5, w,h,8+gas, gas < .2 ? "hide" : "glass", gas < .2 ? -1 : 1);
  b(I.pine, -8,14-gape,0, 20,2.6,12, "hide", -1);
  b(I.coal, -7,16-gape,.6, 16,gape,10);
  b(I.dress, -6,16-gape,.2, 11,1,8);
  b(I.pine, -9,16,0, 22,7,12);
  for (const z of [-1,8]) b(I.pine, 0,22,z, 8,5,5, "hide", z < 0 ? 1 : -2, Math.max(f, .45));
  b(I.coal, -9.4,20,2, 1,1.4,2);
}

/** How it is `e` ms in, that held `gas` blocks of gas as it was struck. */
function skinAt(e: number, gas: number): Skin {
  const swells = out(part(e, FALL.back, FALL.full)), goes = part(e, FALL.full, FALL.flat), shakes = goes > 0 && goes < 1 ? .035*Math.sin(e/27)*(1-goes) : 0;
  const last = Math.sin(Math.PI*part(e, ...FALL.last));
  return {
    f: 1+.14*swells-(1.14-FLAT)*both(goes)+shakes+.05*last, back: 3*Math.sin(Math.PI*part(e, 0, FALL.full)),
    gape: 2.4+7*both(part(e, FALL.full-60, FALL.full+90))*(1-part(e, FALL.flat-260, FALL.flat))+3*last, gas: gas === 0 ? 0 : (gas+swells)*(1-fall(part(e, FALL.full, FALL.flat-300))),
  };
}
/** The middle of its sack with `gas` blocks in it as it stands (cast.ts `squat`), in its own cells from its corner. */
const sackOf = (gas: number): readonly [number, number] => [7-(7+2.6*gas)/2, 12.6-(4+2.5*gas)/2];
const built = (e: number, gas: number, k: number): Standing => { const m = new Model(); skin(m, skinAt(e, gas)); return m.stand(false, k); };
const seen = (s: Standing): Sprite => ({ img: surface(s.raster), x: s.x, y: s.raster.h-s.y });
const still = cached(3, k => seen(built(FALL.all, 0, Number(k))));
/** What is left of it, for the room it was felled in (rock.ts) and the pictures of a run (cut.ts), `k` cells to one of its own. */
export const emptied = cached(6, (k): Standing => built(FALL.all, 0, Number(k)));

/** Its gas, light and dark, as it goes: from its mouth up, wider and thinner, and gone. */
const PUFFS = [I.moss, tone(I.moss, 3), tone(I.moss, -3)] as const, LIVES = 800;

/** What goes up from the floor as it comes down on it. */
const DUST = [I.stone, I.granite, I.mist] as const;

export class Toad extends Comer {
  protected override readonly bits = [I.pine, I.turf, I.moss];
  protected override readonly falls = FALL.all;
  protected override readonly thrown = [0, FALL.full] as const;
  /** How many blocks of gas its sack held as it was felled: none where its own gas has just gone off. */
  private held = 0;
  /** Its gas as it goes off, and how it was last drawn, by which that is. */
  private fire: GasFire | null = null;
  private last: Drawn | null = null;

  protected override clear() {
    super.clear();
    this.fire = null;
  }
  override does({ move, n, t, dur }: Doing) {
    if (move === GAS_SCORCHES && this.fire !== null) this.fire = { ...this.fire, hers: t };
    if (move !== GAS_CATCHES || n === undefined) return;
    this.fire = this.fire?.t0 === t ? { ...this.fire, blocks: [...this.fire.blocks, n] } : { t0: t, ms: dur, blocks: [n], hers: null, spent: false };
  }
  /** The page has its sack empty from where the gas is lit: it is full till the fire is in it, and swells as that comes. */
  override art(art: string, now: number): string {
    const f = this.fire;
    if (f === null || now >= f.t0+f.ms || art !== plain(art)) return art;
    return `${art}+gas-${Math.min(GAS_MOST, f.blocks.length+(now < f.t0+f.ms*.75 ? 0 : 1))}`;
  }
  /** It comes to its fight in two hops, from outside the picture; and how far (px) it has to come. */
  private far = 0;
  override way(who: FigureId, home: number, y: number, v: View, _there: boolean, height: number): Coming | null {
    const e = who === this.who ? this.since(v.t) : null;
    if (e === null) return null;
    this.far = v.w+30*this.cell(height, v.unit)*v.unit-home;
    const { far, body } = hopsIn(e);
    return { x: home+far*this.far, y, far: 0, body };
  }
  /** Her blocks jump as it comes down. */
  override shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, Thrown> {
    const thrown = new Map<number, Thrown>(), e = this.since(now);
    if (e !== null && this.last !== null) for (const [n, h] of HOPS.entries()) jolts(thrown, spots, this.last.home+h.far[1]*this.far, now-e+h.lands, 1.2+.8*n, unit, now);
    return thrown;
  }
  private cell(height: number, unit: number) { return Math.max(1, Math.round(height/unit))/tallOf("enemy/delve_toad"); }
  override draws(d: Drawn): null {
    this.last = d;
    return null;
  }
  override before(v: View, home: number, y: number, height: number) {
    const f = this.fire, e = this.since(v.t);
    if (e !== null) for (const [n, h] of HOPS.entries()) for (const side of [-1,1]) burst(v, part(e, h.lands-10, h.lands+260), 160+2*n+side, 14, home+h.far[1]*this.far+side*height*.42, y, height*.5, height*.2, DUST);
    if (f === null || this.last === null || v.t >= f.t0+lastsFor(f)) return;
    const k = this.cell(height, v.unit), foot = corner("enemy/delve_toad", k), [x, up] = sackOf(f.blocks.length);
    gasFire({ ...this.last.hall, t: v.t }, this.last.over, f, { x: home+(foot.x+x*k)*v.unit, y: y+(-foot.up-up*k)*v.unit }, this.last.wren);
  }

  override goesDown(body: Body, t: number) {
    super.goesDown(body, t);
    if (this.fire !== null) this.fire = { ...this.fire, spent: true };
    this.held = Math.min(GAS_MOST, Number(/\+gas-(\d)/.exec(body.art)?.[1] ?? 0));
  }
  override moving(now: number): boolean { return super.moving(now) || (this.fire !== null && now < this.fire.t0+lastsFor(this.fire)) || (this.fell !== null && now < this.fell.t0+FALL.last[1]+LIVES); }

  override fallen(v: Hall, _stands: Stands, front: boolean) {
    const f = this.goingTo(v.t);
    if (f === null || !front) return;
    const e = v.t-f.t0, k = Math.max(1, Math.round(f.height/v.unit))/tallOf(f.art), c = k*v.unit, foot = corner(plain(f.art), k), home = f.x+foot.x*v.unit, floor = f.y-foot.up*v.unit;
    put(v, e >= FALL.all ? still(String(k)) : seen(built(e, this.held, k)), home, floor);
    const many = this.held === 0 ? 7 : 12+8*this.held;
    for (let i = 0; i < many+5; i++) {
      const last = i >= many, t0 = last ? FALL.last[0]+60*(i-many) : FALL.full+(FALL.flat-FALL.full-160)*i/many, u = part(e, t0, t0+LIVES);
      if (u <= 0 || u >= 1) continue;
      // Its mouth comes down with it as it goes flat.
      const mouth = 17*Math.max(FLAT, skinAt(t0, this.held).f), side = chance(191, i)-.5, big = Math.round((last ? 2 : 3)+5*out(u)*(.6+.4*chance(192, i)));
      const x = home-(9+13*out(u)-(6+22*chance(193, i))*u*u+10*side*u)*c, y = floor-(mouth+3+(last ? 26 : 50)*u**1.3*(.7+.6*chance(194, i)))*c;
      chip(v, PUFFS[i%3]!, [x-big*v.unit/2, y-big*v.unit/2], big, .62*(1-u)**.8);
    }
  }
}
