// The Gas Toad's fall (2026-12-24): the blow lands, it swells up once more, and then all the gas it still holds goes out of
// its mouth, up and away over nobody, and it goes flat with it. What is left lies there, an empty skin. It is over by then:
// nothing catches that gas and it hits nobody. Drawn from the stage's own clock; nothing here holds the replay.

import { GAS_MOST } from "../foe-looks.ts";
import { INK as I, tone } from "../skin.tsx";
import { Boss, both, corner, fall, out, part, put, type Body, type Hall, type Sprite, type Stands } from "./boss.ts";
import { plain, tallOf } from "./cast.ts";
import { surface } from "./paint.ts";
import { chance, chip } from "./pieces.ts";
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
const built = (e: number, gas: number, k: number): Standing => { const m = new Model(); skin(m, skinAt(e, gas)); return m.stand(false, k); };
const seen = (s: Standing): Sprite => ({ img: surface(s.raster), x: s.x, y: s.raster.h-s.y });
const still = cached(3, k => seen(built(FALL.all, 0, Number(k))));
/** What is left of it, for the room it was felled in (rock.ts) and the pictures of a run (cut.ts), `k` cells to one of its own. */
export const emptied = cached(6, (k): Standing => built(FALL.all, 0, Number(k)));

/** Its gas, light and dark, as it goes: from its mouth up, wider and thinner, and gone. */
const PUFFS = [I.moss, tone(I.moss, 3), tone(I.moss, -3)] as const, LIVES = 800;

export class Toad extends Boss {
  protected override readonly falls = FALL.all;
  protected override readonly thrown = [0, FALL.full] as const;
  /** How many blocks of gas its sack held as it was felled: none where its own gas has just gone off. */
  private held = 0;

  override goesDown(body: Body, t: number) {
    super.goesDown(body, t);
    this.held = Math.min(GAS_MOST, Number(/\+gas-(\d)/.exec(body.art)?.[1] ?? 0));
  }
  override moving(now: number): boolean { return super.moving(now) || (this.fell !== null && now < this.fell.t0+FALL.last[1]+LIVES); }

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
