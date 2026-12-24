// The Great Tor's fight as the stage has it (2026-12-22, the coordinator: "Each of their moves a thing of its own that
// reads without a word: what he winds up, what it does to the course, to her, to him, and his fall"; "The Great Tor is the
// one every run meets, so its fall is worth the most"): the boulders that come to it as it rises, the plates of slate that
// are its Guard, the furrow it leaves as it rams, the rocks it hurls up that come down on the whole course, and how it
// cracks down the middle and comes apart into blocks, with a hole left where it stood. All of it is drawn from the stage's
// own clock, and nothing here holds the replay.

import { HEAVES, TOR_GATHERS, TOR_HAILS, TOR_RAMS, TOR_SLAMS, TOR_SNAPS } from "../foe-looks.ts";
import type { BossSeen } from "../plan.ts";
import { INK as I } from "../skin.tsx";
import { Boss, both, burst, clamp, corner, fall, flights, out, part, put, sprite, turned, type Body, type Doing, type Stands, type Thrown } from "./boss.ts";
import { plain, standIn, tallOf } from "./cast.ts";
import { STILL, type Blow } from "./foes.ts";
import { solid } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import type { Left } from "./remains.ts";
import { Model, Raster, cached } from "./voxels.ts";

/** How many boulders it has on it at so much Rise, and how many plates before it at so much Guard. */
const bouldersAt = (rise: number) => Math.min(4, Math.ceil(rise/2));
const platesAt = (guard: number) => Math.min(3, Math.ceil(guard/4));
/** How far it is broken with so much of its health left (0 to 1): at two thirds of it, and at one (2026-12-23). */
export const brokenAt = (share: number) => share <= 1/3 ? 2 : share <= 2/3 ? 1 : 0;
/** A boulder rolls to it and up so long (ms), a plate comes up out of the ground, each a moment after the one before; one that is struck off is gone in so long. */
const ROLLS = 460, COMES = 220, NEXT = 80, BREAKS = 400;
/** How long (ms) the ground jumps under a blow, a block of the course is up and down again, and a furrow lies open. */
const SHOCK = 260, TOSSED = 240, FURROW = 900;
/** How far through its wind-up its rocks are out of its hands, and through the time from one blow to the next. */
export const HURLED = .4;
const AGAIN = .46;

/** Its fall from its start (ms): the crack is down to the ground, its halves have leaned apart and give way, the last block lies, the hole is dark, the small one is at her feet, and its eye goes out. */
export const FALL = { cracked: 520, parts: 1020, dark: 1620, small: 2160, out: 2380, all: 2600 } as const;
/** How far (degrees) each half leans out as it gives way. */
const LEANS = 30;
const EARTH = [I.peat, I.turf, I.turfLit] as const, SHARDS = [I.slate, I.stone, I.granite] as const, GOLD = [I.flame, I.lamp, I.gold] as const;

/** Down through the middle of it, the edge of each half at so many cells up: it breaks as stone does. */
const BAND = 5, MIDDLE = 10;
const edge = (i: number) => MIDDLE+[-1.4,1.8,-2.6,.6,2.4,-1.8,1.2,-2.2,2,-.8,1.6][i%11]!;
/** One half of it (`side` -1 or 1) with so much on it, leaning so many degrees about its own foot, lit gold where it broke. */
const half = cached(40, key => {
  const [side, art, degrees, k] = key.split(":") as [string, string, string, string], left = side === "-1", foot = left ? 2 : 18;
  return sprite(turned(Number(degrees), m => m.joint(-foot,0,0, () => {
    for (let i = 0; i < 12; i++) {
      const y = i*BAND, x = edge(i);
      m.within([left ? -99 : x, left ? x : 99, i === 0 ? -99 : y, i === 11 ? 99 : y+BAND], [-foot,0], () => standIn(m, art, "idle"));
      if (i < 9) m.add(i%3 ? I.flame : I.lamp, left ? x-.4 : x-1, y,1, 1.4,BAND,8, "glass", 4);
    }
  })), Number(k));
});
type Kind = "rock" | "cap" | "slate" | "rime" | "boulder";
function cube(m: Model, kind: Kind, n: number) {
  const a = -n/2, b = m.add.bind(m);
  b(kind === "slate" ? I.slate : kind === "rime" ? I.rime : kind === "rock" ? I.granite : I.stone, a,a,a, n,n,n, kind === "rock" || kind === "slate" ? "bed" : "rock");
  if (kind === "cap" || kind === "boulder") b(I.turf, a-.3,n/2-1.6,a-.3, n+.6,2.2,n+.6, "leaf");
  if (kind === "boulder") b(I.moss, a-.4,a+1,a-.4, 3,3,3, "leaf");
}
/** A block of it by itself, turned about its own middle; and the small one with its eye in it, lit or not. */
const stone = cached(160, key => {
  const [kind, n, degrees, k] = key.split(":") as [Kind, string, string, string];
  return sprite(turned(Number(degrees), m => cube(m, kind, Number(n))), Number(k));
});
const small = cached(26, key => {
  const [lit, degrees, k] = key.split(":").map(Number) as [number, number, number];
  return sprite(head(lit === 1, degrees), k);
});
const head = (lit: boolean, degrees: number): Model => turned(degrees, m => {
  cube(m, "slate", 7);
  m.add(I.rime, -3.7,2.4,-3.7, 7.4,1.6,7.4, "rock");
  m.add(I.coal, -4,-1.6,-3, 1,3.6,6);
  m.add(I.coal, -3,-1.6,-4, 6,3.6,1);
  if (lit) for (const x of [-2,.6]) m.add(I.litEye, x,-.8,-4.4, 2,2,1, "glass", 3);
});
/** The hole it stood in, `n` eighths open: dark, with the turf broken off round it. */
const hole = cached(8, key => {
  const [n, k] = key.split(":").map(Number) as [number, number];
  return sprite(pit(n), k);
});
function pit(n: number): Model {
  const m = new Model(), w = 32*n/8, d = 17*n/8;
  m.add(I.peat, -w/2-1.5,-1,-d/2-1.5, w+3,1,d+3, "rock", 1);
  m.add(I.soot, -w/2,-.4,-d/2, w,.8,d, "bed", -9);
  for (let i = 0; i < 14; i++) {
    const a = i/14*2*Math.PI, x = Math.cos(a)*(w/2+1), z = Math.sin(a)*(d/2+1);
    m.add(i%3 ? I.turf : i%2 ? I.turfLit : I.peat, x-1.6,0,z-1.6, 3.2,1.2+1.6*chance(9, i),3.2, "leaf");
  }
  return m;
}
const round = (degrees: number) => ((Math.round(degrees/15)*15)%360+360)%360;

/** The blocks it comes apart into: where each was (cells out from its middle, and up), how large, of what, where it comes to rest, over how many of its sides it rolls there, how long (ms) after the first it goes, and how far (cells) before the line it stood on it lies. */
const BLOCKS: readonly (readonly [x: number, up: number, size: number, kind: Kind, to: number, sides: number, late: number, near: number])[] = [
  [-6,45,8,"rime",-29,3,0,-9], [6,45,8,"rock",27,3,20,-8], [-15,38,10,"cap",-46,3,0,1], [15,38,10,"cap",43,3,30,0],
  [-18,21,8,"slate",-60,4,30,4], [18,21,8,"slate",57,4,50,4], [-8,28,9,"rock",-24,2,60,1], [8,28,9,"rock",30,2,80,3],
  [-7,17,9,"slate",-35,2,110,7], [7,17,9,"rock",41,2,130,9], [-6,7,8,"rock",-20,1,150,9], [6,7,8,"slate",19,1,170,10],
];

/** Whose picture lies in pieces: the one that comes apart as it falls does not lie there as it stood. */
export const APART = "enemy/delve_tor";
/** The hole it stood in is so many cells right of its corner and up from it. */
const IN = { x: MIDDLE+4*.625, up: 2-MIDDLE*.25 } as const;
/** How it lies over so many of its sides. */
const lain = (side: number, sides: number) => round(-side*90*sides);
/** Before the rock there is less floor than on its meadow: how much of their way from the back to the front its blocks have there. */
const CLOSER = .4;
/**
 * What is left of it, for the room it was won in (rock.ts) and the pictures of a run (cut.ts): the hole it stood in and every
 * block where it came to rest, `k` cells to one of its own, the hole's middle over the picture's. Regression (a run filmed
 * 2026-12-23): it had come apart into stones, and on the next page it lay there whole, on its side.
 */
export const remains = cached(6, (key): Left => {
  const k = Number(key), own = corner(APART, k), front = Math.round(9*k), r = new Raster(Math.ceil(134*k), front+Math.ceil(16*k));
  const lay = (m: Model, x: number, up: number) => {
    const s = m.stand(false, k), left = Math.round(r.w/2+x*k)-s.x, foot = Math.round(front+up*k)-s.y;
    s.raster.pixels.forEach((ink, i) => { if (ink) r.fill(left+i%s.raster.w, foot+s.raster.h-1-Math.floor(i/s.raster.w), 1, 1, ink); });
  };
  lay(pit(8), 0, own.up/k+IN.up);
  for (const [x, , size, kind, to, sides, , near] of [...BLOCKS].sort((a, b) => a[7]-b[7])) lay(turned(lain(Math.sign(x), sides), m => cube(m, kind, size)), to, size/2-near*CLOSER);
  return { raster: r, x: r.w/2, foot: 0, feet: { x: r.w/2-own.x-IN.x*k, up: front } };
});
/** The small one off its head as it lies by her, its eyes out, and how far from her in shares of how tall the whole of it stood. */
export const lastOfIt = cached(4, key => head(false, 0).stand(false, Number(key)).raster);
export const BY_HER = .42;

type Count = { readonly from: number; readonly to: number; readonly t0: number };
const none: Count = { from: 0, to: 0, t0: -Infinity };
type Shower = { readonly t0: number; readonly t1: number; readonly from: number; readonly to: number; readonly over: number };

export class Tor extends Boss {
  private boulders = none;
  private plates = none;
  private breaks = none;
  /** The ground jumps from here, as a blow of its lands: so hard, of a slam. */
  private shocks: { readonly t0: number; readonly x: number; readonly hard: number }[] = [];
  private showers: Shower[] = [];
  private rams: { readonly t0: number; readonly t1: number; readonly from: number; readonly to: number } | null = null;
  private snaps: { readonly t0: number; readonly x: number } | null = null;
  private gathers = -Infinity;
  /** It comes up out of the ground from here, for so long (ms). */
  private rose: { readonly t0: number; readonly ms: number } | null = null;
  /** How far (px) it is from its place now, and how far it shakes as it comes up. */
  private gone = 0;
  private shakes = 0;
  protected override readonly falls = FALL.all;
  protected override readonly thrown = [FALL.parts-40, FALL.parts+300] as const;

  protected override clear() {
    super.clear();
    this.boulders = this.plates = this.breaks = none;
    this.shocks = [];
    this.showers = [];
    this.gone = 0;
    this.rams = this.snaps = this.rose = null;
    this.gathers = -Infinity;
  }
  /** Out of the meadow in three heaves, the ground jumping at each: the grass on its head, down to its eyes, and all of it. */
  override heaves(t: number, ms: number, x: number) {
    this.rose = { t0: t, ms };
    for (const [at, hard] of [[HEAVES.first, .4], [HEAVES.second, .6], [HEAVES.third, .7], [HEAVES.stands, 1]] as const) this.shocks.push({ t0: t+at*ms, x, hard });
  }
  override rises(now: number): boolean { return this.rose !== null && now < this.rose.t0+HEAVES.stands*this.rose.ms; }
  /** How much of it is in the ground still. */
  private buried(now: number): number {
    if (this.rose === null) return 0;
    const u = (now-this.rose.t0)/this.rose.ms, { first, second, third, stands } = HEAVES;
    return 1-.17*out(part(u, first, first+.16))-.33*out(part(u, second, second+.16))-.5*both(part(u, third, stands));
  }
  /** It shakes loose of the ground as it comes. */
  override off(now: number): number { return super.off(now)+(this.rises(now) ? Math.sin(now/17)*this.shakes*(this.buried(now) > 0 ? 1 : 0) : 0); }
  protected override shows(k: BossSeen, now: number, _playing: boolean, fresh: boolean) {
    const count = (was: Count, to: number): Count => fresh ? { from: to, to, t0: -Infinity } : to === was.to ? was : { from: was.to, to, t0: now };
    this.boulders = count(this.boulders, bouldersAt(k.rise));
    this.plates = count(this.plates, platesAt(k.guard));
    this.breaks = count(this.breaks, brokenAt(k.share));
  }

  override does({ move, lands, t, dur, from, to, spots }: Doing) {
    if (move === TOR_GATHERS) this.gathers = t;
    if (move === TOR_SNAPS) this.snaps = { t0: t+dur, x: to };
    if (lands.length === 0) return;
    if (move === TOR_SLAMS) this.shocks.push({ t0: t+dur, x: to, hard: 1 });
    if (move === TOR_RAMS) {
      this.rams = { t0: t+dur*.34, t1: t+dur, from, to };
      this.shocks.push({ t0: t+dur, x: to, hard: .7 });
    }
    if (move === TOR_HAILS) this.showers = flights(lands, t, HURLED, AGAIN).map(s => ({ ...s, from, to, over: Math.max(to, spots.at(-1) ?? to) }));
  }

  override moving(now: number): boolean {
    return super.moving(now) || now < this.boulders.t0+ROLLS+4*NEXT+BREAKS || now < this.plates.t0+BREAKS+3*NEXT || now < this.breaks.t0+BREAKS || this.shocks.some(s => now < s.t0+2*SHOCK) || this.showers.some(s => now < s.t1+2*TOSSED)
      || (this.rams !== null && now < this.rams.t1+FURROW) || (this.snaps !== null && now < this.snaps.t0+SHOCK) || now < this.gathers+700 || (this.rose !== null && now < this.rose.t0+this.rose.ms);
  }

  /** How many of `c` are there by now, each `ms` after it set out. */
  private there({ from, to, t0 }: Count, now: number, ms: number): number {
    return to <= from ? to : from+Math.max(0, Math.min(to-from, Math.floor((now-t0-ms)/NEXT)+1));
  }
  override art(art: string, now: number): string { return `${plain(art)}+r${this.there(this.boulders, now, ROLLS)}p${this.there(this.plates, now, COMES)}c${this.breaks.to}`; }
  override stands(height: number, gone: number, unit: number, now: number) {
    this.gone = gone;
    this.shakes = unit;
    return { height, down: 0, under: this.buried(now) };
  }
  private cell(height: number, unit: number) { return Math.max(1, Math.round(height/unit))/tallOf("enemy/delve_tor"); }

  /** The furrow it ploughs as it rams, under everybody. */
  override behind(v: View, home: number, y: number, height: number) {
    const r = this.rams;
    if (r === null || v.t < r.t0 || v.t >= r.t1+FURROW) return;
    const end = v.t < r.t1 ? home+this.gone-height*.2 : r.to+height*.2, many = Math.ceil((home-end)/(3*v.unit)), shut = part(v.t, r.t1+FURROW*.55, r.t1+FURROW);
    for (let i = 0; i < many; i++) {
      const x = end+i*3*v.unit, jog = (chance(51, i)-.5)*3, wide = 2+Math.round(2*chance(55, i));
      if (chance(52, i) < shut) continue;
      for (const row of [0, 1]) {
        chip(v, row ? I.soot : I.peat, [x+row*v.unit, y+(jog+2*row)*v.unit], wide);
        // The turf it turns up lies in lumps along both sides.
        if (chance(53, i+row*50) > .4) chip(v, i%3 ? I.turf : I.turfLit, [x+3*v.unit*chance(54, i+row*50), y+(jog-3+8*row+2*chance(56, i+row*50))*v.unit], 1+Math.round(2*chance(57, i+row*50)));
      }
    }
  }

  /** The plates that come up out of the ground before it, and go as they are struck off. */
  override beside(v: View, home: number, y: number, height: number) {
    const k = this.cell(height, v.unit), { from, to, t0 } = this.plates, x = home+this.gone;
    for (let i = from; i < to; i++) {
      const u = part(v.t, t0+(i-from)*NEXT, t0+(i-from)*NEXT+COMES);
      if (u > 0 && u < 1) put(v, stone(`slate:9:0:${k}`), x-height*.06, y-height*(.02+(.12+.13*i)*out(u)));
      burst(v, part(v.t, t0+(i-from)*NEXT, t0+(i-from)*NEXT+260), 10+i, 9, x-height*.06, y, height*.4, height*.09, EARTH);
    }
    if (to >= from) return;
    const s = part(v.t, t0, t0+BREAKS);
    if (s > 0 && s < 1) for (let i = to; i < from; i++) for (const a of [-1,1]) {
      const up = .16+.13*i;
      put(v, stone(`slate:6:${round(a*-320*s)}:${k}`), x-height*.06+a*height*(.1+.34*s), y-height*(up*(1-s*s)+.2*4*s*(1-s)));
    }
    burst(v, s, 14, 12, x-height*.06, y-height*.2, height*.4, height*.16, SHARDS);
  }

  override before(v: View, home: number, y: number, height: number) {
    const k = this.cell(height, v.unit);
    this.shocks = this.shocks.filter(s => v.t < s.t0+2*SHOCK);
    if (this.showers.every(s => v.t >= s.t1+2*TOSSED)) this.showers = [];
    this.steps(v, home, y, height);
    // It breaks open: stone off its face, and the light behind it.
    if (this.breaks.to > this.breaks.from) for (const [i, hues] of [SHARDS, GOLD].entries()) burst(v, part(v.t, this.breaks.t0, this.breaks.t0+BREAKS), 40+i, 16*this.breaks.to, home+this.gone, y-height*.5, height*.5, height*.24, hues);
    this.comeTo(v, home, y, height, k);
    // Turf and earth go up on both sides of what it comes down on, and out along the ground.
    for (const s of this.shocks) {
      const u = part(v.t, s.t0, s.t0+SHOCK*1.5);
      for (const side of [-1,1]) {
        burst(v, u, 60+side, Math.round(34*s.hard), s.x+side*height*(.16+.4*u), y, height*.4, height*.44*s.hard, EARTH);
        if (u > 0 && u < 1) for (let i = 0; i < Math.round(4*s.hard); i++) {
          const far = .2+.5*chance(63+side, i), high = .3+.35*chance(65+side, i);
          put(v, stone(`cap:${4+i%3}:${round(-side*400*u*(1+far))}:${k}`), s.x+side*height*(.1+far*u), y-height*(high*4*u*(1-u))*s.hard);
        }
      }
      for (let i = 0; i < 26; i++) {
        const go = out(u), dx = (i/25-.5)*2*height*(.2+1*go)*s.hard;
        if (u > 0 && u < 1) chip(v, i%2 ? I.turfLit : I.peat, [s.x+dx, y+height*.02-Math.abs(Math.sin(i*2.4))*height*.05*(1-u)], 2, 1-u);
      }
    }
    if (this.rams !== null) for (let i = 0; i < 5; i++) burst(v, part(v.t, this.rams.t0+i*50, this.rams.t0+i*50+240), 70+i, 9, home+(this.rams.to-home)*(i+.4)/5, y, height*.24, height*.16, EARTH);
    if (this.snaps !== null) burst(v, part(v.t, this.snaps.t0, this.snaps.t0+SHOCK), 80, 14, this.snaps.x+height*.16, y-height*.4, height*.3, height*.12, SHARDS);
    for (const [n, s] of this.showers.entries()) this.rains(v, s, n, y, height, k);
  }
  /** Dust at its feet as it goes. */
  private steps(v: View, home: number, y: number, height: number) {
    if (Math.abs(this.gone) < height*.05) return;
    for (let i = 0; i < 12; i++) {
      const s = (v.t/260+chance(6, i))%1;
      chip(v, EARTH[i%3]!, [home+this.gone+(chance(7, i)-.5)*height*(.4+.4*s), y-height*(.02+.07*chance(8, i))*4*s*(1-s)], 1+Math.round(chance(9, i)), 1);
    }
  }
  /** Boulders roll in over the grass from both sides of it, and jump up onto it. */
  private comeTo(v: View, home: number, y: number, height: number, k: number) {
    const { from, to, t0 } = this.boulders;
    for (let i = from; i < to; i++) {
      const side = i%2 ? 1 : -1, begun = t0+(i-from)*NEXT, u = part(v.t, begun, begun+ROLLS), rolls = part(u, 0, .66), jumps = part(u, .66, 1);
      if (u > 0 && u < 1) put(v, stone(`boulder:9:${round(side*430*u)}:${k}`), home+side*height*(1.1-.66*rolls-.12*jumps), y-height*(.07+(i > 1 ? .46 : .3)*jumps+.16*Math.sin(Math.PI*jumps)+.03*Math.abs(Math.sin(rolls*9))));
      burst(v, part(v.t, begun+ROLLS, begun+ROLLS+280), 20+i, 12, home+side*height*.32, y-height*(i > 1 ? .56 : .36), height*.24, height*.1, SHARDS);
      if (rolls > 0 && rolls < 1) for (let j = 0; j < 4; j++) chip(v, EARTH[j%3]!, [home+side*height*(1.16-.66*rolls+.05*j), y-height*.03*chance(Math.floor(v.t/50), j)], 1, 1);
    }
  }
  /** Rocks up out of its hands and out of sight, and down on her and on the whole course. */
  private rains(v: View, s: Shower, n: number, y: number, height: number, k: number) {
    for (let i = 0; i < 10; i++) {
      const late = i === 0 ? 0 : (chance(90+n, i)-.35)*120, u = part(v.t, s.t0+Math.min(0, late), s.t1+late), size = i === 0 ? 9 : 5+Math.round(3*chance(91+n, i));
      const lands = i === 0 ? s.to : v.w*.015+(s.over+height*.2-v.w*.015)*((i-1)+chance(92+n, i))/9, ground = i === 0 ? y-height*.5 : i%2 ? v.h+4*v.unit : y;
      if (u > 0 && u < 1) {
        const up = part(u, 0, .28), down = part(u, .34, 1), hands = s.from+height*(.1+.5*chance(93, i));
        const x = up < 1 ? hands+(lands-hands)*.18*up : lands+height*.3*(1-down), at = up < 1 ? y-height*.95+(-height*.3-(y-height*.95))*out(up) : -height*.2+(ground+height*.2)*down**1.5;
        put(v, stone(`${i%2 ? "rock" : "boulder"}:${size}:${round(-500*u+i*40)}:${k}`), x, at);
      }
      burst(v, part(v.t, s.t1+late, s.t1+late+230), 94+n*10+i, 7, lands, Math.min(v.h, ground), height*.18, height*.13, i%2 ? SHARDS : EARTH);
    }
  }
  /** Every block jumps as it slams, the nearest first; and each that a rock comes down on. */
  override shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, Thrown> {
    const thrown = new Map<number, Thrown>();
    const toss = (i: number, t0: number, high: number) => {
      const s = part(now, t0, t0+TOSSED);
      if (s > 0 && s < 1) thrown.set(i, { up: high*unit*Math.sin(Math.PI*s), turn: (i%2 ? -1 : 1)*high*.8*Math.sin(Math.PI*s) });
    };
    for (const s of this.shocks) spots.forEach((x, i) => toss(i, s.t0+Math.abs(x-s.x)*.35/unit*5, 3*s.hard));
    for (const [n, s] of this.showers.entries()) spots.forEach((_, i) => toss(i, s.t1+(i*37+n*61)%110, 2.6));
    if (this.fell !== null) spots.forEach((_, i) => toss(i, this.fell!.t0+FALL.parts+260+i*24, 2.4));
    return thrown;
  }

  /** It cracks down the middle, and gold light comes out of it; its halves lean apart and come down as blocks, which roll and lie; a hole goes on down into the dark where it stood, and a small one, its eyes lit, rolls to her feet and goes out. */
  override fallen(v: View, stands: Stands, front: boolean) {
    const f = this.goingTo(v.t);
    if (f === null) return;
    const e = v.t-f.t0, h = f.height, k = this.cell(h, v.unit), own = plain(f.art), foot = corner(own, k), art = `${own}+r${this.boulders.to}p0c2`;
    /** Where a cell of it is on the stage (px). */
    const px = (x: number, y: number, z = 0) => ({ x: f.x+(foot.x+(x+z*.625)*k)*v.unit, y: f.y-(foot.up+(y-x*.25+z*.5)*k)*v.unit });
    const middle = px(MIDDLE, 0, 4), gapes = part(e, FALL.cracked, FALL.parts), leans = LEANS*gapes**1.7;
    if (!front) return this.opens(v, e, f, middle, k);
    if (e < FALL.cracked) {
      const u = e/FALL.cracked, shakes = Math.sin(e/13)*(1+3.4*u);
      stands(art, h, "idle", { ...STILL, tilt: shakes+7*Math.sin(Math.PI*part(u, 0, .4)), arm: 26*u, low: 2*u } satisfies Blow, f.x+Math.sin(e/11)*v.unit*u, f.y, 0, f.y);
      this.splits(v, u, px);
    } else if (e < FALL.parts) for (const side of [-1,1]) {
      const at = px(side < 0 ? 2 : 18, 0);
      put(v, half(`${side}:${art}:${Math.round(-side*leans/2)*2}:${k}`), at.x+side*gapes*3*v.unit, at.y);
    }
    // Grit and moss come off it from the first.
    for (let i = 0; i < 16; i++) {
      const t0 = 90+i*62, s = part(e, t0, t0+340), x = middle.x+(chance(100, i)-.5)*h*.62;
      if (s > 0 && s < 1) chip(v, i%3 === 0 ? I.turfLit : SHARDS[i%3]!, [x, f.y-h*(.25+.55*chance(101, i))*(1-fall(s))], 1+Math.round(chance(102, i)), 1);
    }
    burst(v, part(e, FALL.parts-60, FALL.parts+260), 103, 40, middle.x, f.y-h*.36, h*1, h*.3, [...SHARDS, ...GOLD]);
    if (e < FALL.parts-40) return;
    // From the back to the front, each block from where it was in its half.
    const lean = LEANS*Math.PI/180, close = this.rests === null ? 1 : CLOSER;
    const boulders = Array.from({ length: this.boulders.to }, (_, i) => { const side = i%2 ? 1 : -1; return [side*(i > 1 ? 22 : 17), i > 1 ? 34 : 20, 10, "boulder", side*(70+i*5), 4, 20+i*20, 6-4*(i > 1 ? 1 : 0)] as const; });
    for (const [n, [x0, up0, size, kind, to, sides, late, near]] of [...BLOCKS, ...boulders].entries()) {
      const t0 = FALL.parts-40+late, side = Math.sign(x0), a = side*lean, x1 = side*8+(x0-side*8)*Math.cos(a)+up0*Math.sin(a), up1 = up0*Math.cos(a)-(x0-side*8)*Math.sin(a);
      const drops = part(e, t0, t0+190+up0*3.4), hops = part(e, t0+190+up0*3.4, t0+430+up0*3.4), rolls = part(e, t0+190, t0+520+Math.abs(to)*5), land = size/2;
      const x = x1+(to-x1)*(.45*drops+.55*out(rolls)), up = drops < 1 ? up1+(land-up1)*fall(drops) : land+Math.sin(Math.PI*hops)*(3+up0*.09)+size*.2*Math.abs(Math.sin(sides*Math.PI*rolls))*(1-hops);
      put(v, stone(`${kind}:${size}:${round(-side*(LEANS*(1-drops)+90*sides*(.4*drops+.6*out(rolls))))}:${k}`), middle.x+x*k*v.unit, f.y+(near*close-up)*k*v.unit);
      const down = t0+190+up0*3.4;
      burst(v, part(e, down, down+300), 110+n, 8, middle.x+(x1+(to-x1)*.6)*k*v.unit, f.y+near*close*k*v.unit, h*.24, h*.1, EARTH);
    }
    this.last(v, e, f, middle.x, k);
  }
  /** The crack, from its head to its foot, with the light that comes out of it. */
  private splits(v: View, u: number, px: (x: number, y: number, z?: number) => { readonly x: number; readonly y: number }) {
    const top = 46, down = part(u, .08, .86);
    for (let i = 0; i < top*down; i++) {
      const y = top-i, on = i/top, wide = 1+Math.round(2.4*clamp(down*1.5-on)), p = px(edge(Math.floor(y/BAND))+(y%BAND)/BAND*(edge(Math.floor(y/BAND)+1)-edge(Math.floor(y/BAND))), y, -4);
      chip(v, I.coal, [p.x-v.unit, p.y], wide+2);
      chip(v, i%4 ? I.flame : I.lamp, [p.x, p.y], wide);
      if (i%5 === 0) for (const side of [-1,1]) for (let j = 2; j < 2+9*clamp(down*1.6-on); j++) chip(v, GOLD[j%3]!, [p.x+side*j*2*v.unit, p.y-(chance(120, i)-.4)*j*1.6*v.unit], 1, .8-j*.07);
    }
  }
  /** Behind everybody: the light that stands in the gap between its halves and over the meadow, and goes down into the hole. */
  private opens(v: View, e: number, f: Body, middle: { readonly x: number; readonly y: number }, k: number) {
    const comes = part(e, FALL.cracked*.5, FALL.parts), goes = part(e, FALL.parts+60, FALL.dark), lit = both(comes)*(1-goes), h = f.height, opened = Math.ceil(8*out(part(e, FALL.parts-80, FALL.parts+320)));
    if (lit > 0) v.stamp(solid(I.flame), 0, 0, v.w, v.h, .13*lit);
    if (opened > 0) put(v, hole(`${opened}:${k}`), middle.x, middle.y);
    if (lit <= 0) return;
    // As it goes down it is narrower, and its head sinks.
    const head = v.h-(v.h-(-h*.1))*(1-goes**1.4), foot = middle.y-2*v.unit;
    for (const [wide, alpha] of [[.62,.16],[.42,.24],[.22,.42],[.09,.8]] as const) {
      const w = Math.max(1, Math.round(h*wide*comes*(1-.5*goes)/v.unit))*v.unit, y = Math.round(Math.max(0, Math.min(foot, head*(1+wide*.2)))/v.unit)*v.unit;
      if (y < foot) v.stamp(solid(wide < .1 ? I.lamp : I.flame), Math.round((middle.x-w/2)/v.unit)*v.unit, y, w, Math.round((foot-y)/v.unit)*v.unit, alpha*(.35+.65*lit));
    }
    for (let i = 0; i < 18; i++) {
      const s = (e/520+chance(130, i))%1;
      chip(v, GOLD[i%3]!, [middle.x+(chance(131, i)-.5)*h*.6*comes, foot-s*h*1.1*(1-goes)], 1+Math.round(chance(132, i)), lit*(1-s));
    }
  }
  /** The small one off its head comes down, hops, and rolls over the grass to her; there it looks at her, and its eyes go out. */
  private last(v: View, e: number, f: Body, from: number, k: number) {
    const t0 = FALL.parts, drops = part(e, t0, t0+300), rolls = part(e, t0+240, FALL.small), to = f.her+f.height*BY_HER, land = 3.5*k*v.unit, on = 1-(1-rolls)**1.8, ground = Math.min(f.y+f.height*.05, v.h-6*k*v.unit);
    const x = from+(to-from)*on, up = drops < 1 ? f.height*.72*(1-fall(drops)) : Math.abs(Math.sin(Math.PI*2.5*part(rolls, 0, .55)))*f.height*.16*(1-part(rolls, 0, .55)), sides = 8;
    const over = rolls >= 1 ? 6*Math.sin(3*Math.PI*part(e, FALL.small, FALL.small+240))*(1-part(e, FALL.small, FALL.small+240)) : 0;
    put(v, small(`${e < FALL.out ? 1 : 0}:${rolls < 1 ? round(90*sides*on) : ((Math.round(over/3)*3)%360+360)%360}:${k}`), x, ground-land-up);
    if (rolls > 0 && rolls < 1) for (let i = 0; i < 4; i++) chip(v, EARTH[i%3]!, [x+f.height*(.05+.04*i), ground-f.height*.03*chance(Math.floor(e/60), i)], 1, 1);
  }
}
