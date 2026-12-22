// The King's fight as the stage has it (2026-12-22, the coordinator: "The King, the last fight of the game, must be the one
// people remember"): the slabs of the hall's floor that heave up under him as he rises, the lamps that go out round him and
// leave Wren her own, his Miners in the niches of the back wall, the Great Blow on its way through the floor, and how he goes
// down on one knee. All of it is drawn from the stage's own clock, and nothing here holds the replay.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { KING_CALLS, KING_CRASHES, KING_DARKENS, KING_STANDS, slabsUnder } from "../foe-looks.ts";
import type { KingSeen } from "../plan.ts";
import { DARKER, GROUND, INK as I, type Lighting } from "../skin.tsx";
import { crown, plain } from "./cast.ts";
import { STILL, type Blow } from "./foes.ts";
import { BAY, hallWall, posts as onlyPosts, type Lamps } from "./land.ts";
import { poseAt, type Motion } from "./motions.ts";
import { buried, drawFigure, surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { room } from "./rooms.ts";
import { tool } from "./tools.ts";
import { Model, cached } from "./voxels.ts";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const part = (t: number, a: number, b: number) => clamp((t-a)/(b-a));
const both = (u: number) => u*u*(3-2*u), out = (u: number) => 1-(1-u)**3, fall = (u: number) => u**2.2;

/** A thing on its way from one value to another. */
type Way = { readonly from: number; readonly to: number; readonly t0: number; readonly ms: number };
const still = (v: number): Way => ({ from: v, to: v, t0: 0, ms: 1 });
const at = (w: Way, now: number) => w.from+(w.to-w.from)*clamp((now-w.t0)/w.ms);
const goes = (w: Way, to: number, now: number, ms: number): Way => (to === w.to ? w : { from: at(w, now), to, t0: now, ms });

/** The hall's lamps, and how long a slab takes to come up, the lamps to go out one after another, and to come on. */
const LAMPS = 3, HEAVES = 420, OUT = 420, ON = 360;
/** His rows stand in their niches so long (ms) as he calls. */
const CALLED = 1150;
/** How far through his wind-up the staff is down, and through the time from one blow of it to the next (foes.ts `crash`): the rest is the way through the floor. */
const DOWN = .6, AGAIN = .52;
/** A slab of the floor, and a block of the course, that the blow goes under is up and down again in so long (ms). */
const TOSSED = 260;
/** A Miner is out of his niche and in his place no sooner than this (ms). */
const ENTERS = 460;
/** He is in his new place after this (ms), as the line makes room. */
const YIELDS = 380;
/** How tall a Hall Miner is beside him. */
const MINER = .79;

/** His fall from its start (ms): the staff leaves his hand, the slabs give way, his knee is on the floor, his crown comes off and lies still, and the lamps come on. */
const FALL = { dark: [0, 480], staff: [110, 640], slabs: [240, 860], knee: 1080, crown: [1120, 2020], lamps: [1240, 2080], bright: [2080, 2450], all: 2600 } as const;
const KNEEL: Motion<Blow> = { keys: [[0,STILL],[.035,{tilt:18,nod:20,arm:46,reach:2,stride:-14},out],[.11,{tilt:3,nod:2,arm:30,stride:8}],[.17,{tilt:9,nod:8,low:1}],[.24,{tilt:-3,nod:-4,low:0}],[.31,{tilt:4,nod:0,low:1,stride:4}],[.415,{low:8,tilt:-17,nod:-18,stride:46,arm:18,reach:-1},fall],[.45,{low:7,tilt:-13}],[.6,{nod:-30,tilt:-18}],[1,{nod:-30,tilt:-18,low:7,stride:46,arm:18}]] };

type Sprite = { readonly img: HTMLCanvasElement; readonly x: number; readonly y: number };
const stood = (m: Model, k = 1) => { const s = m.stand(false, k); return { r: s.raster, x: s.x, up: s.y }; };
const sprite = (m: Model): Sprite => { const s = stood(m); return { img: surface(s.r), x: s.x, y: s.r.h-s.up }; };

/** `n` slabs of the floor, `tall` cells each or one less, the least at the top; `k` cells of the stage to one of his. */
const slabs = cached(24, key => {
  const [n, tall, k] = key.split(":").map(Number) as [number, number, number], m = new Model();
  for (let i = 0; i < n; i++) {
    const w = Math.round((21+i*2.2)*k), d = Math.round((13+i*1.4)*k), x = -Math.round(w/2), y = Math.round((n-1-i)*tall), high = Math.round((n-i)*tall)-y, z = 2-Math.round(d/2);
    m.add(i%2 ? GROUND.hall.lip : GROUND.hall.course, x,y,z, w,high,d, "bed", i%2 ? 1 : 0);
    // A gold line let into each, so that they can be counted.
    m.add(I.crown, x+1,y+high-2,z-1, w-2,1,1, "steel");
    m.add(I.crown, x+w,y+high-2,z+1, 1,1,d-2, "steel");
  }
  return stood(m);
});
const turned = (degrees: number, build: (m: Model) => void) => {
  const m = new Model(), a = degrees*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: [0,0,0], axes: [[c,s,0],[-s,c,0],[0,0,1]] }, () => build(m));
  return m;
};
/** His crown and his staff by themselves, each about its own middle, turned by so many degrees. */
const loose = cached(40, key => {
  const [what, degrees, k] = key.split(":"), m = turned(Number(degrees), b => what === "crown" ? b.joint(-8,-4,-6, () => crown(b)) : b.joint(-1,-8,0, () => tool(b, "royal"))), s = m.stand(false, Number(k));
  return { img: surface(s.raster), x: s.x, y: s.raster.h-s.y };
});
const paver = cached(6, key => {
  const [ink, k] = key.split(":"), m = new Model(), w = Math.max(3, Math.round(9*Number(k)));
  m.add(ink!, -w/2,0,-w/2, w,Math.max(2, Math.round(w*.45)),w, "rock", 2);
  return sprite(m);
});

/** The hall with so many of its lamps out (`LAMPS`: all, and Wren's own is what is left), or, `BRIGHT`, with all of them on and brighter than they were. */
const BRIGHT = -1, SHADES = [0, 2, 3, 5] as const;
const halls = cached(6, key => {
  const [n, w, h, u, v] = key.split(":").map(Number) as [number, number, number, number, number];
  const lamps: Lamps = n === BRIGHT ? { burning: LAMPS, reach: 62 } : { burning: LAMPS-n, ...(n === LAMPS ? { hers: { u, v } } : {}) };
  return surface(room("hall", w, h, false, lamps), n === BRIGHT ? 1 : `lamps-${SHADES[n]!}`);
});

/** The hall's lamps on their posts by themselves. */
const posts = cached(4, key => {
  const [w, h, n] = key.split(":").map(Number) as [number, number, number];
  return surface(onlyPosts(w, h, { burning: LAMPS-n }), `lamps-${SHADES[n]!}`);
});

/** The stage under the King's things: where it is drawn, and Wren's place on it. */
export type Hall = View & { readonly her: { readonly x: number; readonly y: number } };
/** Stands a figure on the stage, as the stage stands the others. */
export type Stands = (art: string, height: number, pose: string, body: Blow, x: number, y: number, light: Lighting, ground: number) => void;
type Body = { readonly who: FigureId; readonly art: string; readonly x: number; readonly y: number; readonly height: number };
type Wave = { readonly t0: number; readonly t1: number; readonly from: number; readonly to: number };

export class King {
  private who: FigureId | null = null;
  private rose = still(0);
  /** How far (px) he still is from his place as the line makes room beside him. */
  private aside = still(0);
  private dark = still(0);
  private guarded = false;
  /** How much of the height the page keeps for him is his own. */
  private body = 1;
  private called: number | null = null;
  private readonly comes = new Map<FigureId, { readonly t0: number; readonly t1: number }>();
  /** The Great Blow on its way through the floor to her, for each time his staff comes down. */
  private waves: Wave[] = [];
  private toLand = 0;
  private painted = { key: "", n: 0 };
  private fell: (Body & { readonly t0: number; readonly slabs: number }) | null = null;

  /** The hall is his: he stands in it, or has just gone down in it. */
  get here(): boolean { return this.who !== null; }
  is(who: FigureId): boolean { return this.who === who; }
  /** He is going down, or is down: he is drawn so and no more as he stood. */
  down(who: FigureId): boolean { return this.fell?.who === who; }

  private clear() {
    this.who = this.called = this.fell = null;
    this.rose = this.dark = this.aside = still(0);
    this.guarded = false;
    this.comes.clear();
    this.waves = [];
    this.toLand = 0;
  }

  /** The page has him so. While a replay plays, the lamps go out by his own move alone: his Miners give him Guard too. */
  seen(k: KingSeen | null, now: number, playing: boolean, jump: boolean) {
    if (k === null) return void (playing || this.clear());
    this.body = k.body;
    if (jump || this.who !== k.who) {
      const dark = k.guarded ? playing ? this.dark.to : LAMPS : 0;
      this.clear();
      this.who = k.who;
      this.rose = still(slabsUnder(k.rise));
      this.dark = still(dark);
    } else {
      this.rose = goes(this.rose, slabsUnder(k.rise), now, HEAVES);
      if (!k.guarded && (this.guarded || !playing)) this.dark = goes(this.dark, 0, now, ON);
      else if (k.guarded && !playing) this.dark = goes(this.dark, LAMPS, now, OUT);
    }
    this.guarded = k.guarded;
  }

  /** He makes a move of his, whose first of `hits` blows lands at `t+dur`; `from` and `to`, his own place and Wren's. */
  does(move: string, hits: number, t: number, dur: number, from: number, to: number) {
    this.toLand = 0;
    if (move === KING_CALLS) this.called = t;
    if (move === KING_DARKENS) this.dark = { ...goes(this.dark, LAMPS, t, OUT), t0: t+Math.max(0, dur-OUT) };
    if (move !== KING_CRASHES || hits === 0) return;
    this.waves = [{ t0: t+dur*DOWN, t1: t+dur, from, to }];
    this.toLand = hits-1;
  }
  /** A blow has landed on Wren, and the next is due `dur` after it. */
  landed(t: number, dur: number) {
    const last = this.waves.at(-1);
    if (this.toLand === 0 || last === undefined) return;
    this.toLand--;
    this.waves.push({ ...last, t0: t+dur*AGAIN, t1: t+dur });
  }
  /** The page has a new place for him, `off` px from where he is: he goes there on his slabs, and his plate goes with him. */
  yields(off: number, t: number) { this.aside = { from: off+this.off(t), to: 0, t0: t, ms: YIELDS }; }
  off(now: number): number { return this.aside.from*(1-both(clamp((now-this.aside.t0)/this.aside.ms))); }

  /** One of his Miners comes in, from the niche nearest to its place. */
  enters(who: FigureId, t: number, dur: number) { this.comes.set(who, { t0: t, t1: t+Math.max(ENTERS, dur) }); }
  /** He goes down from where he stands. */
  kneels(body: Body, t: number) { this.fell = { ...body, t0: t, slabs: at(this.rose, t) }; }

  moving(now: number): boolean {
    return [this.rose, this.dark, this.aside].some(w => w.from !== w.to && now < w.t0+w.ms) || this.comes.size > 0 || this.waves.some(w => now < w.t1+2*TOSSED)
      || (this.called !== null && now < this.called+CALLED) || (this.fell !== null && now < this.fell.t0+FALL.all);
  }

  /** How many of the hall's lamps are out now. */
  private lampsOut(now: number): number {
    if (this.fell === null) return at(this.dark, now);
    const e = now-this.fell.t0;
    return LAMPS*Math.max(clamp(at(this.dark, now)/LAMPS), part(e, ...FALL.dark))*(1-part(e, ...FALL.lamps));
  }
  /** How many steps darker a figure stands in it that wears no lamp of its own. */
  dims(now: number): number { return Math.round(this.lampsOut(now)); }
  /** How much of the dark lies over the page's ground under the hall, whose floor it is: as much as over the hall. */
  dusk(now: number): number {
    const n = this.lampsOut(now), whole = Math.floor(n), shade = SHADES[whole]!;
    return DARKER*(shade+(n-whole)*((SHADES[whole+1] ?? shade)-shade));
  }

  /** How tall he is, and how far under the place the page has for his feet: over it, on so many slabs, which he steps down from on his way to her (`gone`, px from his place). */
  stands(height: number, gone: number, unit: number, now: number): { readonly height: number; readonly down: number } {
    return { height: height*this.body, down: -at(this.rose, now)*this.slab(height, unit)*unit*(1-clamp(Math.abs(gone)/(height*.3))) };
  }
  /** How high a slab is, in the stage's cells. */
  private slab(height: number, unit: number) { return KING_STANDS.slab*height/unit; }
  /** How far (px) his head is over where the page has it by now: it is there once the slabs are up. */
  over(height: number, now: number): number { return (at(this.rose, now)-this.rose.to)*KING_STANDS.slab*height; }

  /** The hall's light, over the hall as it is painted. */
  light(v: Hall, rw: number, rh: number) {
    const n = this.lampsOut(v.t), whole = Math.floor(n), e = this.fell === null ? 0 : part(v.t-this.fell.t0, ...FALL.bright);
    const paint = (out: number, alpha: number) => v.stamp(this.hall(v, rw, rh, out), 0, v.h-rh*v.unit, rw*v.unit, rh*v.unit, alpha);
    if (whole > 0) paint(whole, 1);
    if (n > whole) paint(whole+1, n-whole);
    if (e > 0) paint(BRIGHT, e);
  }
  private hall(v: Hall, rw: number, rh: number, out: number) { return halls([out, rw, rh, Math.round(v.her.x/v.unit), Math.round((v.h-v.her.y)/v.unit)].join(":")); }
  /** Paints the halls he will need, one a call, so that no frame waits for one as the lamps go out. */
  paints(v: Hall, rw: number, rh: number) {
    const key = `${rw}:${rh}`, n = this.painted.key === key ? this.painted.n : 0, next = [LAMPS, 1, 2, BRIGHT][n];
    if (next !== undefined) this.hall(v, rw, rh, next);
    this.painted = { key, n: n+1 };
  }

  /** The niches a stage so wide shows, each its middle across it (px), and where one stands in it. */
  private niches(v: View) {
    const { from, foot } = hallWall(Math.ceil(v.w/v.unit), Math.ceil(v.h/v.unit));
    const middles = Array.from({ length: 11 }, (_, i) => i-5).filter(i => i !== 0).map(i => (from+i*BAY)*v.unit).filter(x => x > 0 && x < v.w);
    return { middles, y: v.h-(foot-4)*v.unit };
  }
  /** Behind everybody: the slabs he stands on at `home`, and his rows, dark in their niches with their eyes lit, while he calls. */
  behind(v: View, home: number, y: number, height: number) {
    const since = this.called === null ? CALLED : v.t-this.called;
    if (since < CALLED) {
      const { middles, y: foot } = this.niches(v);
      for (const x of middles) {
        const late = Math.abs(x-home)/v.w*260, alpha = part(since, late, late+140)*(1-part(since, CALLED-260, CALLED));
        if (alpha > 0) drawFigure(v.stamp, "enemy/delve_hallminer", "idle", x, foot, height*MINER, v.unit, "eyes-8", alpha);
      }
    }
    // A foot in a niche is behind the lamp posts.
    if (since < CALLED || this.comes.size > 0) v.stamp(posts([Math.ceil(v.w/v.unit), Math.ceil(v.h/v.unit), Math.floor(this.lampsOut(v.t))].join(":")), 0, v.h-Math.ceil(v.h/v.unit)*v.unit, Math.ceil(v.w/v.unit)*v.unit, Math.ceil(v.h/v.unit)*v.unit);
    this.floor(v, home, y, height, at(this.rose, v.t), v.t < this.rose.t0+this.rose.ms);
  }
  /** So many slabs up out of the floor, and the dust of one on its way. */
  private floor(v: View, x: number, y: number, height: number, n: number, moves: boolean) {
    const most = Math.ceil(n-1e-6), high = this.slab(height, v.unit), foot = y;
    if (most > 0) {
      const s = slabs(`${most}:${high.toFixed(2)}:${(height*this.body/v.unit/50).toFixed(2)}`), under = Math.round((most-n)*high), seen = buried(s.r, under);
      v.stamp(surface(seen, this.dims(v.t) > 0 ? `eyes-${this.dims(v.t)}` : 0), (Math.round(x/v.unit)-s.x)*v.unit, (Math.round(foot/v.unit)-(s.r.h-s.up)+under)*v.unit, seen.w*v.unit, seen.h*v.unit);
    }
    if (moves) for (let i = 0; i < 18; i++) {
      const a = chance(5, i)-.5, s = (v.t/360+chance(6, i))%1;
      chip(v, i%3 ? GROUND.hall.lip : I.stone, [x+a*height*(.5+.5*s), foot-(.03+.12*chance(7, i))*height*4*s*(1-s)], 1+Math.round(chance(8, i)), 1);
    }
  }

  /** Where one of his Miners is on its way in, from its niche to its place at (`home`, `y`), and how far off it still is (1 to 0); null for one that stands. The page slides a figure in from the side for longer than that: it is `there` once that is over. */
  way(who: FigureId, home: number, y: number, v: View, there: boolean): { readonly x: number; readonly y: number; readonly far: number; readonly body: Blow } | null {
    const c = this.comes.get(who);
    if (c === undefined) return null;
    if (v.t >= c.t1 && there) {
      this.comes.delete(who);
      return null;
    }
    const { middles, y: foot } = this.niches(v), from = middles.reduce((a, b) => Math.abs(b-home) < Math.abs(a-home) ? b : a, middles[0] ?? home), u = both(part(v.t, c.t0, c.t1));
    return { x: from+(home-from)*u, y: foot+(y-foot)*u, far: 1-u, body: { ...STILL, stride: u < 1 ? 26*Math.sin(v.t/46) : 0, tilt: -6*(1-u) } };
  }

  /** The Great Blow on its way: the floor is thrown up slab by slab from his staff to her. */
  quake(v: View, height: number, y: number) {
    this.waves = this.waves.filter(w => v.t < w.t1+2*TOSSED);
    const k = (height*this.body/v.unit/50).toFixed(2), foot = y+height*.05;
    this.waves.forEach((w, n) => {
      const many = Math.max(6, Math.round(Math.abs(w.from-w.to)/(height*.13)));
      for (let i = 0; i <= many; i++) for (const row of [0, 1]) {
        const x = w.from+(w.to-w.from)*(i+row*.5)/many, s = this.since(w, x, v.t);
        if (s <= 0 || s >= 1) continue;
        const up = Math.sin(Math.PI*Math.min(1, s*1.15))*height*(.13+.1*chance(n, i*2+row)), img = paver(`${i%2 ? GROUND.hall.top : GROUND.hall.course}:${k}`);
        if (up > 0) v.stamp(img.img, (Math.round(x/v.unit)-img.x)*v.unit, (Math.round((foot-up-(row ? height*.05 : 0))/v.unit)-img.y)*v.unit, img.img.width*v.unit, img.img.height*v.unit);
        for (let j = 0; j < 3; j++) chip(v, j ? GROUND.hall.lip : I.stone, [x+(chance(i, j)-.5)*height*.2*(1+s), foot-height*(.08+.22*chance(i, j+7))*4*s*(1-s)], 1+Math.round(chance(i, j+3)), 1);
      }
    });
  }
  /** How far through its toss a slab at `x` is as the blow goes under it (0 to 1). */
  private since(w: Wave, x: number, now: number): number { return clamp((now-w.t0-(w.t1-w.t0)*(x-w.from)/(w.to-w.from || 1))/TOSSED); }
  /** How far (px) up one so tall is thrown that stands at `x`. */
  tossed(x: number, height: number, now: number): number {
    return Math.max(0, ...this.waves.map(w => Math.sin(Math.PI*this.since(w, x, now))*height*.07));
  }
  /** How far (px) up each block of the course is that the Great Blow goes under, and how far round, in degrees: what stands on it goes with it. */
  shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, { readonly up: number; readonly turn: number }> {
    const thrown = new Map<number, { readonly up: number; readonly turn: number }>();
    for (const w of this.waves) spots.forEach((x, i) => {
      const s = this.since(w, x, now);
      if (s <= 0 || s >= 1) return;
      // Up, down, and once more a little.
      const up = s < .66 ? Math.sin(Math.PI*s/.66) : .3*Math.sin(Math.PI*(s-.66)/.34);
      thrown.set(i, { up: up*3.2*unit, turn: (i%2 ? -1 : 1)*2.4*up });
    });
    return thrown;
  }

  /** He goes down on one knee where he stood, his staff out of his hand and his crown off his head. */
  kneeling(v: View, stands: Stands) {
    const f = this.fell;
    if (f === null) return;
    const e = v.t-f.t0, high = this.slab(f.height, v.unit)*v.unit, k = Math.round(f.height*this.body/v.unit)/50, foot = f.y, steps = this.dims(v.t);
    // One slab after another gives way under him.
    const gone = part(e, ...FALL.slabs)*f.slabs, left = f.slabs-Math.floor(gone)-fall(gone%1), off = e >= FALL.crown[0], held = e < FALL.staff[0];
    this.floor(v, f.x, f.y, f.height, left, gone > 0 && left > 0);
    stands(off ? `${plain(f.art)}+bare` : held ? f.art : plain(f.art), f.height*this.body, held ? "idle" : "empty", poseAt(KNEEL, clamp(e/FALL.all), 0, STILL), f.x, foot-left*high, steps === 0 ? 0 : `eyes-${steps}`, foot);
    const show = (what: string, degrees: number, x: number, y: number) => {
      const s = loose(`${what}:${((Math.round(degrees/15)*15)%360+360)%360}:${k}`);
      v.stamp(s.img, (Math.round(x/v.unit)-s.x)*v.unit, (Math.round(y/v.unit)-s.y)*v.unit, s.img.width*v.unit, s.img.height*v.unit);
    };
    const h = f.height;
    if (!held) {
      const u = part(e, ...FALL.staff), bounce = part(e, FALL.staff[1], FALL.staff[1]+170);
      show("staff", 10*Math.sin(Math.PI*bounce)-90*fall(u), f.x+h*(.2+.32*u), foot-h*(.34*(1-fall(u))+.03+.03*Math.sin(Math.PI*bounce)));
    }
    if (off) {
      // Off his bowed head, down, up a little, and it rolls and lies on its side.
      const u = part(e, ...FALL.crown), drop = fall(part(u, 0, .28)), hop = Math.sin(Math.PI*part(u, .28, .5)), rolls = out(part(u, .28, 1));
      show("crown", 90*drop+360*rolls, f.x-h*(.2+.14*drop+.3*rolls), foot-h*(.56*(1-drop)+.1*hop+.06));
    }
    for (const [t0, many, wide] of [[FALL.knee, 22, .55], [FALL.crown[0]+(FALL.crown[1]-FALL.crown[0])*.28, 6, .1]] as const) {
      const s = part(e, t0, t0+340);
      if (s > 0 && s < 1) for (let i = 0; i < many; i++) chip(v, i%3 ? GROUND.hall.lip : I.stone, [f.x-(many === 6 ? h*.34 : 0)+(chance(i, 1)-.5)*h*wide*(1+s), foot-h*(.04+.14*chance(i, 2))*4*s*(1-s)], 1+Math.round(chance(i, 3)), 1);
    }
  }
}
