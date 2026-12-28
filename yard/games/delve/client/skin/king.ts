// The King's fight as the stage has it (2026-12-22, the coordinator: "The King, the last fight of the game, must be the one
// people remember"): the slabs of the hall's floor that heave up under him as he rises, the lamps that go out round him and
// leave Wren her own, his Miners in the doors of the house fronts along the back wall, the Great Blow on its way through the floor, and how he goes
// down on one knee. All of it is drawn from the stage's own clock, and nothing here holds the replay.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { COMES, KING_CALLS, KING_CRASHES, KING_DARKENS, KING_HEAVES, KING_HELD, KING_SETS, KING_STANDS, slabsUnder } from "../foe-looks.ts";
import type { BossSeen } from "../plan.ts";
import { DARKER, GROUND, INK as I } from "../skin.tsx";
import { Boss, at, both, burst, clamp, corner, fall, flights, goes, laid, onWay, out, part, put, sprite, still, turned, type Body, type Coming, type Doing, type Hall, type Laid, type Stands, type Thrown } from "./boss.ts";
import { modelOf, onGrid, plain, tallOf } from "./cast.ts";
import { STAFF, STILL, type Blow } from "./foes.ts";
import { BAY, hallWall, posts as onlyPosts, type Lamps } from "./land.ts";
import { poseAt, type Motion } from "./motions.ts";
import { buried, solid, surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { crown } from "./kings-head.ts";
import { FREE, HIS_HALL } from "./places/hall.ts";
import { room } from "./rooms.ts";
import { tool } from "./tools.ts";
import { Model, Raster, cached } from "./voxels.ts";

/** The hall's lamps, and how long a slab takes to come up, the lamps to go out one after another, and to come on. */
const LAMPS = 3, HEAVES = 420, OUT = 420, ON = 360;
/** His rows stand in the doors so long (ms) as he calls. */
const CALLED = 1150;
/** How far through his wind-up the staff is down, and through the time from one blow of it to the next (foes.ts `crash`): the rest is the way through the floor. */
const DOWN = .6, AGAIN = .52;
/** He is so much of his size in his gate, and it shuts behind him from and by (ms after he starts to come). */
const GATE = { size: .6, shuts: [1700, 2150], wide: 20, tall: (x: number) => 34-4*Math.floor(Math.abs(Math.floor(x/5)+.5)) } as const;
/** A slab of the floor, and a block of the course, that the blow goes under is up and down again in so long (ms). */
const TOSSED = 260;
/** A Miner is out of his door and in his place no sooner than this (ms). */
const ENTERS = 460;
/**
 * An open door of a house front (places/hall.ts), in the stage's cells about its middle on the wall's foot: how far left and right it is
 * open, its sill and how high it is over that. A Miner in one is `miner` cells high and cut by its frame (as asked, 2026-12-24).
 */
const DOOR = { left: 7, right: 6, sill: -14, high: 37, miner: 31 } as const;
/** So long (ms) after one is in his door to be seen by his eyes alone he is seen himself, and so long before the row is gone he is not. */
const EYES = { first: 200, last: 150 } as const;
/** One of the row as he stands in his door: all of him, or his eyes alone. The doorway climbs to the left as everything of the lattice does. */
const inDoor = cached(2, what => {
  const r = onGrid("enemy/delve_hallminer", "idle", DOOR.miner), out = new Raster(DOOR.left+DOOR.right, DOOR.high+3), mid = Math.round(r.w/2);
  for (let i = 0; i < out.w; i++) for (let up = 0; up < out.h; up++) {
    const x = i-DOOR.left, ink = r.pixels[(r.h-up)*r.w+mid+x];
    if (what === "all" && ink && up+Math.floor(x/4) > 0) out.fill(i, up, 1, 1, ink);
  }
  for (const x of [-3, 0]) out.fill(DOOR.left+x, Math.round(DOOR.miner*.68), 2, 1, I.litEye);
  return out;
});

/** His fall from its start (ms): the staff leaves his hand, the slabs give way, his knee is on the floor, his crown comes off and lies still, and the lamps come on. */
export const FALL = { dark: [0, 480], staff: [110, 640], slabs: [240, 860], knee: 1080, crown: [1120, 2020], lamps: [1240, 2080], bright: [2080, 2450], all: 2600 } as const;
/** His staff springs up once from the floor and lies, so long after it struck it; and his crown meets the floor after so much of its way, again, and lies still: when that is. */
export const STAFF_SPRINGS = 170;
const CROWN = [.28, .5] as const;
export const CROWN_LANDS: readonly number[] = [...CROWN, 1].map(u => Math.round(FALL.crown[0]+(FALL.crown[1]-FALL.crown[0])*u));
const KNEEL: Motion<Blow> = { keys: [[0,STILL],[.035,{tilt:18,nod:20,arm:46,reach:2,stride:-14},out],[.11,{tilt:3,nod:2,arm:30,stride:8}],[.17,{tilt:9,nod:8,low:1}],[.24,{tilt:-3,nod:-4,low:0}],[.31,{tilt:4,nod:0,low:1,stride:4}],[.415,{low:8,tilt:-17,nod:-18,stride:46,arm:18,reach:-1},fall],[.45,{low:7,tilt:-13}],[.6,{nod:-30,tilt:-18}],[1,{nod:-30,tilt:-18,low:7,stride:46,arm:18}]] };

/** How many of his own cells he stands. */
const CELLS = () => tallOf("enemy/delve_stowe");

const stood = (m: Model, k = 1) => { const s = m.stand(false, k); return { r: s.raster, x: s.x, up: s.y }; };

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
/** His crown and his staff by themselves, each about its own middle, turned by so many degrees. */
const thing = (what: string, degrees: number): Model => turned(degrees, b => what === "crown" ? b.joint(-8.5,-9,-6, () => crown(b)) : b.joint(-1,-11,0, () => tool(b, "royal")));
const loose = cached(40, key => {
  const [what, degrees, k] = key.split(":");
  return sprite(thing(what!, Number(degrees)), Number(k));
});
/** As his fall leaves him, for the pictures of a run (cut.ts), `k` cells to one of his own: on one knee and bareheaded, his staff on the floor before him and his crown by his knee. */
export const kneeling = cached(4, key => {
  const k = Number(key), art = "enemy/delve_stowe", foot = corner(art, k), h = tallOf(art)*k;
  const beside = (what: string, x: number, up: number): Laid => ({ ...thing(what, what === "crown" ? 90 : -90).stand(false, k), u: Math.round(x*h), v: Math.round(up*h) });
  return laid([{ ...modelOf(`${art}+bare`, "empty", poseAt(KNEEL, 1, 0, STILL)).stand(false, k), u: foot.x, v: foot.up }, beside("staff", .16, .02), beside("crown", -.46, .11)]).raster;
});
const paver = cached(6, key => {
  const [ink, k] = key.split(":"), m = new Model(), w = Math.max(3, Math.round(9*Number(k)));
  m.add(ink!, -w/2,0,-w/2, w,Math.max(2, Math.round(w*.45)),w, "rock", 2);
  return sprite(m);
});

/** The hall with so many of its lamps out (`LAMPS`: all, and Wren's own is what is left), or, `BRIGHT`, with all of them on and their light reaching further: the stone itself is no lighter, or its last row would stand out against the ground under the stage. */
const BRIGHT = -1, SHADES = [0, 2, 3, 5] as const;
const halls = cached(6, key => {
  const [n, w, h, u, v] = key.split(":").map(Number) as [number, number, number, number, number];
  const lamps: Lamps = n === BRIGHT ? { burning: LAMPS, reach: 62 } : { burning: LAMPS-n, ...(n === LAMPS ? { hers: { u, v } } : {}) };
  return surface(room("hall", w, h, false, lamps, undefined, HIS_HALL), n === BRIGHT ? 0 : `lamps-${SHADES[n]!}`);
});

/** The hall's lamps on their posts by themselves. */
const posts = cached(4, key => {
  const [w, h, n] = key.split(":").map(Number) as [number, number, number];
  return surface(onlyPosts(w, h, { burning: LAMPS-n }), `lamps-${SHADES[n]!}`);
});

/** `high`: how high it throws the floor, of the Great Blow's; `only`: nothing past its two ends is thrown. */
type Wave = { readonly t0: number; readonly t1: number; readonly from: number; readonly to: number; readonly high?: number; readonly only?: true };
/** What comes up through a block of the course: at whose `x`, when, and how high. */
type Burst = { readonly x: number; readonly t: number; readonly high: number };
/** How long (ms) what is thrown up out of a block is in the air. */
const BURSTS = 460;

export class King extends Boss {
  private rose = still(0);
  private dark = still(0);
  /** How dark it was before the page's news. */
  private was = 0;
  private guarded = false;
  /** How much of the height the page keeps for him is his own. */
  private body = 1;
  private called: number | null = null;
  /** From when he comes in, and for how long. */
  private entry: { readonly t0: number; readonly ms: number } | null = null;
  private readonly calledIn = new Map<FigureId, { readonly t0: number; readonly t1: number }>();
  /** The doors one of the row has come out of since he called. */
  private readonly empty = new Set<number>();
  /** The Great Blow on its way through the floor to her, for each time his staff comes down. */
  private waves: Wave[] = [];
  /** What his staff brings up through a block. */
  private up: Burst | null = null;
  private painted = { key: "", n: 0 };
  /** On how many slabs he stood as he went down. */
  private stood = 0;
  protected override readonly falls = FALL.all;

  protected override clear() {
    super.clear();
    this.called = null;
    this.rose = this.dark = still(0);
    this.guarded = false;
    this.entry = null;
    this.calledIn.clear();
    this.empty.clear();
    this.waves = [];
    this.up = null;
  }

  override seen(k: BossSeen | null, now: number, playing: boolean, jump: boolean, over: boolean) {
    this.was = this.dark.to;
    super.seen(k, now, playing, jump, over);
  }
  /** While a replay plays, the lamps go out by his own move alone: his Miners give him Guard too. The blow that fells him breaks his Guard, and lights no lamp: he falls in the dark he stood in. */
  protected override shows(k: BossSeen, now: number, playing: boolean, fresh: boolean) {
    const guarded = k.guard > 0 || k.felled;
    this.body = k.body;
    if (fresh) {
      this.rose = still(slabsUnder(k.rise));
      this.dark = still(guarded ? playing ? this.was : LAMPS : 0);
    } else {
      this.rose = goes(this.rose, slabsUnder(k.rise), now, HEAVES);
      if (!guarded && (this.guarded || !playing)) this.dark = goes(this.dark, 0, now, ON);
      else if (guarded && !playing) this.dark = goes(this.dark, LAMPS, now, OUT);
    }
    this.guarded = guarded;
  }

  override does({ move, lands, t, dur, from, to, spots, n }: Doing) {
    const at = n === undefined ? undefined : spots[n];
    if (at !== undefined && (move === KING_HEAVES || move === KING_HELD)) {
      const up = t+dur*STAFF.up, held = move === KING_HELD;
      this.waves = [{ t0: t+dur*STAFF.drives, t1: up, from, to: at, high: .8, only: true }, ...(held ? [] : [{ t0: up, t1: t+dur, from: at, to, high: 1.1, only: true } as const])];
      this.up = { x: at, t: up, high: held ? .45 : 1 };
    }
    if (at !== undefined && move === KING_SETS) {
      const down = t+STAFF.sets*STAFF.down;
      this.waves = [{ t0: down, t1: down+170, from, to: at, high: .3, only: true }];
      this.up = { x: at, t: down+170, high: .22 };
    }
    if (move === KING_CALLS) {
      this.called = t;
      this.empty.clear();
    }
    if (move === KING_DARKENS) this.dark = { ...goes(this.dark, LAMPS, t, OUT), t0: t+Math.max(0, dur-OUT) };
    if (move === KING_CRASHES) this.waves = flights(lands, t, DOWN, AGAIN).map(w => ({ ...w, from, to }));
  }
  override comesIn(t: number, ms: number) { this.entry = { t0: t, ms }; }
  override isComing(who: string, now: number): boolean { return this.entry !== null && who === this.who && now < this.entry.t0+this.entry.ms; }
  /** One of his Miners comes in, from the door nearest to its place. */
  override enters(who: FigureId, t: number, dur: number) { this.calledIn.set(who, { t0: t, t1: t+Math.max(ENTERS, dur) }); }
  /** He goes down from where he stands. */
  override goesDown(body: Body, t: number) {
    super.goesDown(body, t);
    this.stood = at(this.rose, t);
  }

  override moving(now: number): boolean {
    return super.moving(now) || (this.entry !== null && now < this.entry.t0+this.entry.ms) || onWay(this.rose, now) || onWay(this.dark, now) || this.calledIn.size > 0 || this.waves.some(w => now < w.t1+2*TOSSED) || (this.up !== null && now < this.up.t+BURSTS) || (this.called !== null && now < this.called+CALLED);
  }

  /** How many of the hall's lamps are out now. */
  private lampsOut(now: number): number {
    if (this.fell === null) return at(this.dark, now);
    const e = now-this.fell.t0;
    return LAMPS*Math.max(clamp(at(this.dark, now)/LAMPS), part(e, ...FALL.dark))*(1-part(e, ...FALL.lamps));
  }
  /** How many steps darker a figure stands in it that wears no lamp of its own. */
  override dims(now: number): number { return Math.round(this.lampsOut(now)); }
  /** How much of the dark lies over the page's ground under the hall, whose floor it is: as much as over the hall. */
  override dusk(now: number): number {
    const n = this.lampsOut(now), whole = Math.floor(n), shade = SHADES[whole]!;
    return DARKER*(shade+(n-whole)*((SHADES[whole+1] ?? shade)-shade));
  }

  /** How tall he is, and how far under the place the page has for his feet: over it, on so many slabs, which he steps down from on his way to her (`gone`, px from his place). */
  override stands(height: number, gone: number, unit: number, now: number): { readonly height: number; readonly down: number; readonly shade?: number } {
    return { height: height*this.body, down: -at(this.rose, now)*this.slab(height, unit)*unit*(1-clamp(Math.abs(gone)/(height*.3))) };
  }
  /** How high a slab is, in the stage's cells. */
  private slab(height: number, unit: number) { return KING_STANDS.slab*height/unit; }
  /** How far (px) his head is over where the page has it by now: it is there once the slabs are up. */
  override over(height: number, now: number): number { return (at(this.rose, now)-this.rose.to)*KING_STANDS.slab*height; }

  /** The hall's light, over the hall as it is painted. */
  override light(v: Hall, rw: number, rh: number) {
    const n = this.lampsOut(v.t), whole = Math.floor(n), e = this.fell === null ? 0 : part(v.t-this.fell.t0, ...FALL.bright);
    const paint = (out: number, alpha: number) => v.stamp(this.hall(v, rw, rh, out), 0, v.h-rh*v.unit, rw*v.unit, rh*v.unit, alpha);
    if (whole > 0) paint(whole, 1);
    if (n > whole) paint(whole+1, n-whole);
    if (e > 0) paint(BRIGHT, e);
  }
  private hall(v: Hall, rw: number, rh: number, out: number) { return halls([out, rw, rh, Math.round(v.her.x/v.unit), Math.round((v.h-v.her.y)/v.unit)].join(":")); }
  /** Paints the halls he will need, one a call, so that no frame waits for one as the lamps go out. */
  override paints(v: Hall, rw: number, rh: number) {
    const key = `${rw}:${rh}`, n = this.painted.key === key ? this.painted.n : 0, next = [LAMPS, 1, 2, BRIGHT][n];
    if (next !== undefined) this.hall(v, rw, rh, next);
    this.painted = { key, n: n+1 };
  }

  /** The house fronts a stage so wide shows (places/hall.ts), each its door's middle across it (px), and where one stands in it. */
  private doorways(v: View) {
    const { from, foot } = hallWall(Math.ceil(v.w/v.unit), Math.ceil(v.h/v.unit));
    const middles = Array.from({ length: 11 }, (_, i) => i-5).filter(i => i !== 0 && i !== FREE).map(i => (from+i*BAY)*v.unit).filter(x => x > 0 && x < v.w);
    return { middles, y: v.h-(foot+DOOR.sill)*v.unit };
  }
  /** Behind everybody: the slabs he stands on at `home`, and his rows, dark in the doors with their eyes lit, while he calls. */
  override behind(v: View, home: number, y: number, height: number) {
    if (this.entry !== null) this.gate(v, v.t-this.entry.t0);
    const since = this.called === null ? CALLED : v.t-this.called;
    if (since < CALLED) {
      const { middles, y: foot } = this.doorways(v);
      for (const x of middles) {
        const from = Math.abs(x-home)/v.w*260;
        if (since < from || this.empty.has(x)) continue;
        const seen = since >= from+EYES.first && since < CALLED-EYES.last, r = inDoor(seen ? "all" : "eyes");
        v.stamp(surface(r, seen ? "eyes-4" : 0), (Math.round(x/v.unit)-DOOR.left)*v.unit, Math.round(foot/v.unit-r.h)*v.unit, r.w*v.unit, r.h*v.unit);
      }
    }
    // A foot in a door is behind the lamp posts.
    if (since < CALLED || this.calledIn.size > 0) v.stamp(posts([Math.ceil(v.w/v.unit), Math.ceil(v.h/v.unit), Math.floor(this.lampsOut(v.t))].join(":")), 0, v.h-Math.ceil(v.h/v.unit)*v.unit, Math.ceil(v.w/v.unit)*v.unit, Math.ceil(v.h/v.unit)*v.unit);
    this.floor(v, home, y, height, at(this.rose, v.t), v.t < this.rose.t0+this.rose.ms);
  }
  /** His gate `e` ms after he starts to come: its leaves go apart from the middle, there is light behind them, and it falls out over the sill; and they shut behind him. */
  private gate(v: View, e: number) {
    const open = both(part(e, 0, COMES.open))*(1-both(part(e, ...GATE.shuts))), half = open*GATE.wide, { from, foot } = hallWall(Math.ceil(v.w/v.unit), Math.ceil(v.h/v.unit)), u = v.unit;
    if (half < .5) return;
    for (let x = -GATE.wide; x < GATE.wide; x++) {
      const off = Math.abs(x+.5);
      if (off >= half) continue;
      const tall = GATE.tall(x), put = (ink: string, up: number, high: number, alpha = 1) => v.stamp(solid(ink), (from+x)*u, v.h-(foot+up+high)*u, u, high*u, alpha);
      if (off > half-1.5) { put(I.brass, 0, tall); continue; }
      put(I.soot, 0, tall);
      // The light behind him is lowest and strongest in the middle.
      for (const [high, alpha] of [[tall, .26], [Math.round(tall*.7), .3], [Math.round(tall*.4), .34]] as const) put(I.amber, 0, high, alpha*(1-off/GATE.wide*.7));
    }
    for (let i = 0; i < 9; i++) v.stamp(solid(I.lamp), (from-half-i)*u, v.h-(foot-i-1)*u, (2*half+2*i)*u, u, .2*open*(1-i/9));
  }
  /** So many slabs up out of the floor, and the dust of one on its way. */
  private floor(v: View, x: number, y: number, height: number, n: number, moves: boolean) {
    const most = Math.ceil(n-1e-6), high = this.slab(height, v.unit), foot = y;
    if (most > 0) {
      const s = slabs(`${most}:${high.toFixed(2)}:${(height*this.body/v.unit/CELLS()).toFixed(2)}`), under = Math.round((most-n)*high), seen = buried(s.r, under);
      v.stamp(surface(seen, this.dims(v.t) > 0 ? `eyes-${this.dims(v.t)}` : 0), (Math.round(x/v.unit)-s.x)*v.unit, (Math.round(foot/v.unit)-(s.r.h-s.up)+under)*v.unit, seen.w*v.unit, seen.h*v.unit);
    }
    if (moves) for (let i = 0; i < 18; i++) {
      const a = chance(5, i)-.5, s = (v.t/360+chance(6, i))%1;
      chip(v, i%3 ? GROUND.hall.lip : I.stone, [x+a*height*(.5+.5*s), foot-(.03+.12*chance(7, i))*height*4*s*(1-s)], 1+Math.round(chance(8, i)), 1);
    }
  }

  /** Where one of his Miners is on its way in, from its door to its place at (`home`, `y`), and how far off it still is (1 to 0); null for one that stands. The page slides a figure in from the side for longer than that: it is `there` once that is over. */
  override way(who: FigureId, home: number, y: number, v: View, there: boolean, height: number): Coming | null {
    if (who === this.who && this.entry !== null) return this.enter(home, y, v, v.t-this.entry.t0);
    const c = this.calledIn.get(who);
    if (c === undefined) return null;
    if (v.t >= c.t1 && there) {
      this.calledIn.delete(who);
      return null;
    }
    const { middles, y: foot } = this.doorways(v), from = middles.reduce((a, b) => Math.abs(b-home) < Math.abs(a-home) ? b : a, middles[0] ?? home), u = both(part(v.t, c.t0, c.t1));
    if (v.t >= c.t0) this.empty.add(from);
    // He is as large in his door as the row is.
    return { x: from+(home-from)*u, y: foot+(y-foot)*u, far: 1-u, size: 1-(1-DOOR.miner*v.unit/height)*(1-u), body: { ...STILL, stride: u < 1 ? 26*Math.sin(v.t/46) : 0, tilt: -6*(1-u) } };
  }

  /** Himself on his way: he stands in his gate as it opens, dark against its light, his staff comes down on the sill and he is lit, and he walks down the hall to his place and sets it down there. */
  private enter(home: number, y: number, v: View, e: number): Coming | null {
    if (e >= COMES.ms) {
      this.entry = null;
      return null;
    }
    const { from, foot } = hallWall(Math.ceil(v.w/v.unit), Math.ceil(v.h/v.unit)), x0 = from*v.unit, y0 = v.h-(foot-2)*v.unit;
    const u = both(part(e, COMES.goes, COMES.home)), lit = part(e, COMES.stands, COMES.stands+240), lifts = (t: number) => Math.sin(Math.PI*part(e, t-260, t+60));
    const walks = e > COMES.goes && e < COMES.home ? Math.sin(Math.PI*(e-COMES.goes)/COMES.step) : 0;
    return { x: x0+(home-x0)*u, y: y0+(y-y0)*u, far: Math.max(.001, (1-u)*(1-.85*lit)), size: GATE.size+(1-GATE.size)*u, alpha: part(e, COMES.open*.5, COMES.open*.85), body: { ...STILL, stride: 22*walks, tilt: -3*Math.abs(walks), arm: 26*(lifts(COMES.stands)+lifts(COMES.home)) } };
  }

  /** A blow on its way under the floor: it is thrown up slab by slab from his staff to her, or to the block it comes up through. */
  override before(v: View, _home: number, y: number, height: number) {
    this.bursts(v, y, height);
    if (this.waves.every(w => v.t >= w.t1+2*TOSSED)) this.waves = [];
    const k = (height*this.body/v.unit/CELLS()).toFixed(2), foot = y+height*.05;
    this.waves.forEach((w, n) => {
      const many = Math.max(w.only ? 2 : 6, Math.round(Math.abs(w.from-w.to)/(height*.13)));
      for (let i = 0; i <= many; i++) for (const row of [0, 1]) {
        const x = w.from+(w.to-w.from)*(i+row*.5)/many, s = this.since(w, x, v.t);
        if (s <= 0 || s >= 1) continue;
        const up = Math.sin(Math.PI*Math.min(1, s*1.15))*height*(w.high ?? 1)*(.13+.1*chance(n, i*2+row)), img = paver(`${i%2 ? GROUND.hall.top : GROUND.hall.course}:${k}`);
        if (up > 0) put(v, img, x, foot-up-(row ? height*.05 : 0));
        for (let j = 0; j < 3; j++) chip(v, j ? GROUND.hall.lip : I.stone, [x+(chance(i, j)-.5)*height*.2*(1+s), foot-height*(.08+.22*chance(i, j+7))*4*s*(1-s)], 1+Math.round(chance(i, j+3)), 1);
      }
    });
  }
  /** What comes up through a block: light first, and the slab in pieces after it. */
  private bursts(v: View, y: number, height: number) {
    if (this.up === null) return;
    const { x, t, high } = this.up, s = (v.t-t)/BURSTS, foot = y+height*.05;
    if (s >= 1) this.up = null;
    if (s <= 0 || s >= 1) return;
    burst(v, clamp(s*1.5), 11, Math.round(34*high), x, foot, height*.16, height*.62*high, [I.flame, I.amber, I.lamp]);
    burst(v, s, 12, Math.round(30*high), x, foot, height*.3, height*.42*high, [GROUND.hall.top, GROUND.hall.lip, I.stone, GROUND.hall.course]);
    const k = (height*this.body/v.unit/CELLS()).toFixed(2), img = paver(`${GROUND.hall.top}:${k}`);
    for (let i = 0; i < Math.round(6*high); i++) put(v, img, x+(chance(13, i)-.5)*height*.34*(.4+s), foot-height*(.3+.42*chance(14, i))*high*4*s*(1-s));
  }
  /** How far through its toss a slab at `x` is as the blow goes under it (0 to 1). */
  private since(w: Wave, x: number, now: number): number {
    const along = (x-w.from)/(w.to-w.from || 1);
    return w.only && (along < -.02 || along > 1.02) ? 0 : clamp((now-w.t0-(w.t1-w.t0)*along)/TOSSED);
  }
  /** How far (px) up one so tall is thrown that stands at `x`. */
  override tossed(x: number, height: number, now: number): number {
    return Math.max(0, ...this.waves.map(w => Math.sin(Math.PI*this.since(w, x, now))*height*.07*(w.high ?? 1)));
  }
  /** How far (px) up each block of the course is that the Great Blow goes under, and how far round, in degrees: what stands on it goes with it. */
  override shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, Thrown> {
    const thrown = new Map<number, Thrown>();
    for (const w of this.waves) spots.forEach((x, i) => {
      const s = this.since(w, x, now);
      if (s <= 0 || s >= 1) return;
      // Up, down, and once more a little.
      const up = s < .66 ? Math.sin(Math.PI*s/.66) : .3*Math.sin(Math.PI*(s-.66)/.34);
      // Of two blows under it the higher throws it; and highest of all the block one comes up through.
      const high = up*(w.high ?? 1)*(w.only && Math.abs(x-w.to) < 1 ? 1.6 : 1), was = thrown.get(i);
      if (was === undefined || was.up < high*3.2*unit) thrown.set(i, { up: high*3.2*unit, turn: (i%2 ? -1 : 1)*2.4*high });
    });
    return thrown;
  }

  /** He goes down on one knee where he stood, his staff out of his hand and his crown off his head. */
  override fallen(v: View, stands: Stands, front: boolean) {
    const f = this.fell;
    if (f === null || !front) return;
    const e = v.t-f.t0, high = this.slab(f.height, v.unit)*v.unit, k = Math.round(f.height*this.body/v.unit)/CELLS(), foot = f.y, steps = this.dims(v.t);
    // One slab after another gives way under him.
    const gone = part(e, ...FALL.slabs)*this.stood, left = this.stood-Math.floor(gone)-fall(gone%1), off = e >= FALL.crown[0], held = e < FALL.staff[0];
    this.floor(v, f.x, f.y, f.height, left, gone > 0 && left > 0);
    stands(off ? `${plain(f.art)}+bare` : held ? f.art : plain(f.art), f.height*this.body, held ? "idle" : "empty", poseAt(KNEEL, clamp(e/FALL.all), 0, STILL), f.x, foot-left*high, steps === 0 ? 0 : `eyes-${steps}`, foot);
    const show = (what: string, degrees: number, x: number, y: number) => put(v, loose(`${what}:${((Math.round(degrees/15)*15)%360+360)%360}:${k}`), x, y);
    const h = f.height;
    if (!held) {
      const u = part(e, ...FALL.staff), bounce = part(e, FALL.staff[1], FALL.staff[1]+STAFF_SPRINGS);
      show("staff", 10*Math.sin(Math.PI*bounce)-90*fall(u), f.x+h*(.2+.32*u), foot-h*(.34*(1-fall(u))+.03+.03*Math.sin(Math.PI*bounce)));
    }
    if (off) {
      // Off his bowed head, down, up a little, and it rolls and lies on its side.
      const u = part(e, ...FALL.crown), drop = fall(part(u, 0, CROWN[0])), hop = Math.sin(Math.PI*part(u, ...CROWN)), rolls = out(part(u, CROWN[0], 1));
      show("crown", 90*drop+360*rolls, f.x-h*(.2+.14*drop+.3*rolls), foot-h*(.56*(1-drop)+.1*hop+.06));
    }
    for (const [t0, many, wide] of [[FALL.knee, 22, .55], [CROWN_LANDS[0]!, 6, .1]] as const) {
      const s = part(e, t0, t0+340);
      if (s > 0 && s < 1) for (let i = 0; i < many; i++) chip(v, i%3 ? GROUND.hall.lip : I.stone, [f.x-(many === 6 ? h*.34 : 0)+(chance(i, 1)-.5)*h*wide*(1+s), foot-h*(.04+.14*chance(i, 2))*4*s*(1-s)], 1+Math.round(chance(i, 3)), 1);
    }
  }
}
