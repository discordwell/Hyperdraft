// The Mason's fight as the stage has it (2026-12-22, the coordinator: "Each of their moves a thing of its own that reads
// without a word: what he winds up, what it does to the course, to her, to him, and his fall"): the cut stones he binds to
// his maul as he rises, the wall of them at his feet that is his Guard, the course that comes along with his heave, the
// crack his Break sends through it to the seam, the Watch down his stair, and how he goes down that stair himself. All of
// it is drawn from the stage's own clock, and nothing here holds the replay.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { MASON_BREAKS, MASON_HAULS, MASON_RINGS, MASON_SPEARS } from "../foe-looks.ts";
import type { BossSeen } from "../plan.ts";
import { GROUND, INK as I } from "../skin.tsx";
import { BEATEN, Boss, both, burst, clamp, corner, fall, laid, out, part, put, sprite, turned, type Coming, type Doing, type Laid, type Stands, type Thrown } from "./boss.ts";
import { maul, modelOf, plain, tallOf } from "./cast.ts";
import { OWN_MOVES, STILL, type Blow } from "./foes.ts";
import { stairOf } from "./land.ts";
import { poseAt, type Motion } from "./motions.ts";
import { chance, chip, type View } from "./pieces.ts";
import type { Left } from "./remains.ts";
import { Model, cached } from "./voxels.ts";

/** How many stones are bound to his maul at so much Rise, and how many courses of the wall at his feet are up at so much Guard. */
const stonesAt = (rise: number) => rise <= 0 ? 0 : rise < 4 ? 1 : rise < 8 ? 2 : rise < 12 ? 3 : 4;
const coursesAt = (guard: number) => Math.min(3, Math.ceil(guard/8));
/** A stone is on its way to his maul so long (ms), a course of the wall on its way down, each a moment after the one before it; and a course that breaks is gone in so long. */
const FLIES = 340, LAYS = 200, NEXT = 90, BREAKS = 380;
/** He heaves through this part of his act, and the course goes with him. */
const HEAVE = [.34, .74] as const;
/** The crack is at the seam so long (ms) after his Break has landed; a block it goes under is up and down again, and the ore it shakes loose, in so long. */
const RUNS = 380, TOSSED = 260, ORE = 520;
/** His maul comes down on the floor so far (ms) into his ring for the Watch, and again; and the Watch is down the stair so long after he is called. */
const KNELLS = [340, 610] as const, RING = 420, COMES = 900;
/** He has his bar in hand until this long (ms) after its last thrust. */
const BAR = 620;

/** His fall from its start (ms): he reels and his maul flies up, he is up on his stair's landing, it comes down on him there, he is at the stair's foot, and on the floor; and the last of his stones lies. */
export const FALL = { flees: 220, landing: 700, maul: 980, foot: 1760, floor: 1980, stones: 2360, all: 2600 } as const;
/** He gathers speed so on his way down it, and strikes it so many times, at these ms, the last at its foot. */
const GATHERS = 1.25, STRIKES = 4;
export const BUMPS: readonly number[] = Array.from({ length: STRIKES }, (_, i) => Math.round(FALL.maul+(FALL.foot-FALL.maul)*((i+1)/STRIKES)**(1/GATHERS)));
/** How much smaller he is up on the landing. */
const FAR = .58;
/** How far up him a blow's number stands, of his height (../numbers.tsx `WOUND`). */
const MIDDLE = .56;
const REELS: Motion<Blow> = { keys: [[0,STILL],[.3,{tilt:26,nod:26,arm:150,stride:-30},out],[1,{tilt:16,nod:10,arm:110,stride:-20}]] };
const TEETERS: Motion<Blow> = { keys: [[0,{...STILL,low:5,tilt:-14,arm:40}],[.35,{low:0,tilt:12,arm:120,nod:20}],[.6,{tilt:-9,arm:166,nod:36,stride:10}],[1,{tilt:10,arm:174,nod:44,stride:-10}]] };
/** Doubled up, to go over and over. */
const BALL: Blow = { ...STILL, low: 4, tilt: -34, nod: -34, arm: 74, stride: 34 };
const FLAT: Blow = { ...STILL, nod: 14, arm: 128, stride: 18 };

const STONE = [I.slateLight, I.stone, I.slate] as const, SPARKS = [I.lamp, I.amber, I.rime] as const, EARTH = [GROUND.salt.lip, I.slateLight, GROUND.salt.top] as const;

/** A cut stone by itself, turned so many degrees; his maul with so many stones on it, about the middle of its head; and a lump of ore. */
const cut = (degrees: number): Model => turned(degrees, m => {
  m.add(I.slateLight, -4,-3,-3, 8,6,6, "bed");
  for (const x of [-2,1]) m.add(I.slate, x,-2,-3.6, 1,4,1, "bed");
});
const tooled = (stones: number, degrees: number): Model => turned(degrees, m => m.joint(-1,-15,-1, () => maul(m, stones)));
const block = cached(120, key => {
  const [degrees, k] = key.split(":").map(Number) as [number, number];
  return sprite(cut(degrees), k);
});
const loose = cached(40, key => {
  const [stones, degrees, k] = key.split(":").map(Number) as [number, number, number];
  return sprite(tooled(stones, degrees), k);
});
/** Five of his stones come down after him: so many ms before the last of them, and where each lies, in shares of his height right of his feet and nearer than they are; and how large they are of what he binds to his maul. */
const STONES = [390, 330, 200, 150, 0].map((early, i) => ({ early, x: -.42+.24*i, near: .05*(i%2) })), LARGE = .9;
/** A stone is drawn in sizes a tenth of a cell apart. */
const so = (cells: number): string => cells.toFixed(1);
/** So far (shares of his height) right of the foot of his stair he comes to rest, and so far under his feet's place his back is. */
const RESTS = .1, UNDER = .1;
/** Where his fall ends on a stage so wide (px), who is so tall. */
export const stairsFoot = ({ w, unit }: { readonly w: number; readonly unit: number }, tall: number): number => stairOf(Math.ceil(w/unit)).steps[0]!.x*unit+tall*RESTS;
/** What he has on him as he falls. */
const AS_HE_FALLS = `+m0${BEATEN}`;
/** As his fall leaves him, `k` cells to one of his own: flat on his back with nothing in his hands, and the stones that came down after him before him. */
const lying = (k: number): readonly Laid[] => {
  const art = "enemy/delve_maren", foot = corner(art, k), h = tallOf(art)*k;
  return [
    { ...modelOf(`${art}${AS_HE_FALLS}`, "empty", { ...FLAT, spin: 90 }).stand(false, k), u: foot.x, v: foot.up-UNDER*h },
    ...STONES.map(({ x, near }) => ({ ...cut(0).stand(false, Number(so(k*LARGE))), u: x*h, v: 3*k*LARGE-near*h })),
  ];
};
/** So for the room he was felled in (rock.ts), told by his feet's place; and with his maul apart from him for the pictures of a run (remains.ts `inRun`). */
export const felled = cached(6, (key): Left => {
  const { raster, x, y } = laid(lying(Number(key)));
  return { raster, x: raster.w/2, foot: 0, feet: { x, up: y } };
});
export const withMaul = cached(6, key => {
  const k = Number(key), h = tallOf("enemy/delve_maren")*k, s = tooled(0, -62).stand(false, k);
  return laid([...lying(k), { ...s, u: -.95*h, v: s.y-.1*h }]).raster;
});
const ore = cached(4, k => { const m = new Model(); m.add(I.bluesilver, -2.5,-2.5,-2.5, 5,5,5, "glass", 2); return sprite(m, Number(k)); });
/** So many courses of cut stone, laid in bond. */
const wall = cached(8, key => {
  const [n, k] = key.split(":").map(Number) as [number, number], m = new Model();
  for (let i = 0; i < n; i++) for (const x of i%2 ? [-10, -3.4, 5.4] : [-10, -1.4]) {
    const w = i%2 ? x === -3.4 ? 8.4 : 6.2 : 8.2;
    m.add((i+(x > -2 ? 1 : 0))%2 ? I.stone : I.slateLight, x,i*4.6,0, w,4.4,6, "bed", i%2);
    m.add(I.slate, x+w*.5,i*4.6+1,-.6, 1,2.6,1, "bed");
  }
  return sprite(m, k);
});
/** A lamp of his stair that is out, over the one the room is painted with; and one that flares. */
const lamp = cached(2, ink => { const m = new Model(); m.add(ink, 0,0,0, 3,3,3, "glass", ink === I.slateDeep ? -4 : 5); return sprite(m); });
const round = (degrees: number) => ((Math.round(degrees/15)*15)%360+360)%360;

/** Things that go on, one after another, to a new number: how many there are, and when the first of them set out. */
type Count = { readonly from: number; readonly to: number; readonly t0: number };
const none: Count = { from: 0, to: 0, t0: -Infinity };

export class Mason extends Boss {
  protected override readonly bits = [I.granite, I.iron, I.stone];
  private stones = none;
  /** Where he was drawn last as he falls, and how large, of what he stood. */
  private falling: { readonly x: number; readonly y: number; readonly size: number } | null = null;
  private courses = none;
  private hauled: { readonly t0: number; readonly ms: number } | null = null;
  private crack: { readonly t0: number; readonly from: number; readonly to: number } | null = null;
  private rung = -Infinity;
  private bar: { readonly t0: number; readonly t1: number } | null = null;
  private readonly comes = new Map<FigureId, { readonly t0: number; readonly home: number | null }>();
  protected override readonly falls = FALL.all;
  protected override readonly thrown = [FALL.maul, FALL.floor] as const;

  protected override clear() {
    super.clear();
    this.stones = this.courses = none;
    this.hauled = this.crack = this.bar = this.falling = null;
    this.rung = -Infinity;
    this.comes.clear();
  }
  protected override shows(k: BossSeen, now: number, _playing: boolean, fresh: boolean) {
    const count = (was: Count, to: number): Count => fresh ? { from: to, to, t0: -Infinity } : to === was.to ? was : { from: was.to, to, t0: now };
    this.stones = count(this.stones, stonesAt(k.rise));
    this.courses = count(this.courses, coursesAt(k.guard));
  }

  override does({ move, lands, t, dur, to, spots }: Doing) {
    if (move === MASON_HAULS) this.hauled = { t0: t, ms: dur/OWN_MOVES[MASON_HAULS]!.held };
    if (move === MASON_RINGS) this.rung = t;
    if (move === MASON_SPEARS) this.bar = { t0: t, t1: (lands.at(-1) ?? t+dur)+BAR };
    if (move === MASON_BREAKS) this.crack = { t0: t+dur, from: to, to: spots.at(-1) ?? to };
  }
  override enters(who: FigureId, t: number) { this.comes.set(who, { t0: t, home: null }); }

  override moving(now: number): boolean {
    return super.moving(now) || now < this.stones.t0+FLIES+4*NEXT || now < this.courses.t0+BREAKS+3*NEXT || now < this.rung+KNELLS[1]+RING || this.comes.size > 0
      || (this.hauled !== null && now < this.hauled.t0+this.hauled.ms) || (this.bar !== null && now < this.bar.t1) || (this.crack !== null && now < this.crack.t0+RUNS+ORE);
  }

  private barred(now: number): boolean { return this.bar !== null && now >= this.bar.t0 && now < this.bar.t1; }
  /** How many stones are bound to his maul by now: each as it gets there. */
  private bound(now: number): number {
    const { from, to, t0 } = this.stones;
    return to <= from ? to : from+Math.max(0, Math.min(to-from, Math.floor((now-t0-FLIES)/NEXT)+1));
  }
  override art(art: string, now: number): string { return `${plain(art)}+m${this.bound(now)}${this.barred(now) ? "-bar" : ""}`; }

  /** One cell of his, in the stage's. */
  private cell(height: number, unit: number) { return Math.max(1, Math.round(height/unit))/tallOf("enemy/delve_maren"); }

  /** His maul on its head, while he has the bar in hand. */
  override beside(v: View, home: number, y: number, height: number) {
    const k = this.cell(height, v.unit);
    if (this.barred(v.t)) put(v, loose(`${this.bound(v.t)}:180:${k}`), home-height*.2, y-height*.02-(4+(this.stones.to > 0 ? 5 : 0))*k*v.unit);
  }
  /** The wall before him, laid course on course and broken so. */
  override behind(v: View, home: number, y: number, height: number) {
    const k = this.cell(height, v.unit), { from, to, t0 } = this.courses, x = home-height*.52, foot = y-height*.02, high = 4.6*k*v.unit;
    const courses = to > from ? from+Math.max(0, Math.min(to-from, Math.floor((v.t-t0-LAYS)/NEXT)+1)) : to;
    if (courses > 0) put(v, wall(`${courses}:${k}`), x, foot);
    if (to > from) for (let i = courses; i < to; i++) {
      const u = part(v.t, t0+(i-from)*NEXT, t0+(i-from)*NEXT+LAYS);
      if (u > 0) for (const a of [-1,1]) put(v, block(`0:${k}`), x+a*4.4*k*v.unit, foot-(i+.6)*high-height*.34*(1-fall(u)));
    }
    if (to > from) for (let i = from; i < to; i++) burst(v, part(v.t, t0+(i-from)*NEXT+LAYS, t0+(i-from)*NEXT+LAYS+260), i, 8, x, foot-i*high, height*.4, height*.07, EARTH);
    // What a blow of hers knocks off it flies back over him.
    if (to < from) {
      const s = part(v.t, t0, t0+BREAKS);
      if (s > 0 && s < 1) for (let i = to; i < from; i++) for (const a of [0,1])
        put(v, block(`${round(-300*s*(1+a*.4))}:${k*.8}`), x+height*(.1+.3*a+.1*i)*s, foot-(i+.5)*high-height*(.24+.1*a)*4*s*(1-s)+(i+.5)*high*s*s);
      burst(v, s, from, 14, x, foot-to*high, height*.3, height*.16, STONE);
    }
  }

  override before(v: View, home: number, y: number, height: number) {
    const k = this.cell(height, v.unit), at = { x: home-height*.17, y: y+height*.03 };
    // Stones out of his yard, up over him and onto the maul.
    const { from, to, t0 } = this.stones;
    for (let i = from; i < to; i++) {
      const u = part(v.t, t0+(i-from)*NEXT, t0+(i-from)*NEXT+FLIES);
      if (u > 0 && u < 1) put(v, block(`${round(420*u)}:${k}`), home+height*(.62-.79*u), y-height*(.06+.9*4*u*(1-u)*.62));
      burst(v, part(v.t, t0+(i-from)*NEXT+FLIES, t0+(i-from)*NEXT+FLIES+260), i+20, 10, at.x, y-height*.12, height*.26, height*.12, SPARKS);
    }
    if (this.hauled !== null) this.drags(v, part(v.t, this.hauled.t0, this.hauled.t0+this.hauled.ms));
    for (const [n, t] of KNELLS.entries()) this.knell(v, part(v.t, this.rung+t, this.rung+t+RING), n, at.x, at.y, height);
    if (this.crack !== null) this.cracks(v, this.crack, y, height, k);
    for (const [who, c] of this.comes) if (c.home !== null && v.t > c.t0+COMES) {
      const s = part(v.t, c.t0+COMES, c.t0+COMES+280);
      burst(v, s, 60, 14, c.home, y, height*.4, height*.08, EARTH);
      if (s >= 1) this.comes.delete(who);
    }
  }
  /** Dust and grit run right along the foot of the stage, over the course, as he heaves. */
  private drags(v: View, u: number) {
    const s = part(u, HEAVE[0], HEAVE[1]+.16);
    if (s <= 0 || s >= 1) return;
    for (let i = 0; i < 34; i++) {
      const go = clamp(s*1.35-chance(31, i)*.35), x = v.w*(.03+.44*chance(32, i)+.12*both(go)), long = 2+Math.round(5*chance(33, i)*Math.sin(Math.PI*go)), up = (1+7*chance(34, i)*Math.sin(Math.PI*go))*v.unit;
      if (go > 0 && go < 1) for (let j = 0; j < long; j++) chip(v, EARTH[i%3]!, [x-j*v.unit, v.h-up], 1, 1-j/long*.6);
    }
  }
  /** His maul on the floor: sparks, a ring that goes out over it, and the lamps up his stair jump. */
  private knell(v: View, s: number, n: number, x: number, y: number, height: number) {
    if (s <= 0 || s >= 1) return;
    burst(v, s*1.4, 40+n, 16, x, y, height*.3, height*.2, SPARKS);
    const r = height*(.12+.62*out(s));
    for (let i = 0; i < 40; i++) {
      const a = i/40*2*Math.PI;
      chip(v, i%3 ? I.rime : I.lamp, [x+Math.cos(a)*r, y+Math.sin(a)*r*.3], 1, (1-s)*.9);
    }
    for (const l of stairOf(Math.ceil(v.w/v.unit)).lamps) {
      put(v, lamp(I.lamp), l.x*v.unit, v.h-l.up*v.unit, 1-s);
      for (let i = 0; i < 8; i++) chip(v, I.flame, [(l.x+2+Math.cos(i*Math.PI/4)*(3+3*s))*v.unit, v.h-(l.up+2.5+Math.sin(i*Math.PI/4)*(3+3*s))*v.unit], 1, 1-s);
    }
  }
  /** The floor cracks from where his Break came down to the seam, and ore jumps out of that. */
  private cracks(v: View, { t0, from, to }: NonNullable<Mason["crack"]>, y: number, height: number, k: number) {
    const since = v.t-t0, u = part(since, 0, RUNS), gone = part(since, RUNS+160, RUNS+ORE), many = Math.round((to-from)/(3*v.unit));
    if (since <= 0 || gone >= 1) return;
    const line = (i: number) => y+height*.07+(chance(71, i)-.5)*height*.07;
    for (let i = 0; i < many*u; i++) for (let j = 0; j < 3; j++) {
      const x = from+(i+j/3)*3*v.unit, a = line(i)+(line(i+1)-line(i))*j/3;
      chip(v, I.coal, [x, a], 2, 1-gone);
      if (i%2) chip(v, I.slateLight, [x, a-2*v.unit], 1, .8*(1-gone));
    }
    burst(v, part(since, 0, 340), 72, 22, from+height*.06, y, height*.5, height*.24, STONE);
    for (let i = 1; i < 6; i++) burst(v, part(since, RUNS*i/6, RUNS*i/6+260), 72+i, 7, from+(to-from)*i/6, y+height*.06, height*.16, height*.14, STONE);
    for (let i = 0; i < 4; i++) {
      const s = part(since, RUNS-60+i*50, RUNS+300+i*50);
      if (s > 0 && s < 1) put(v, ore(String(k)), to+(i-1.5)*height*(.04+.2*s), v.h-height*(.3+.1*chance(75, i))*4*s*(1-s)+height*.04);
    }
  }
  /** The course comes along with his heave; and each block his Break runs under is thrown up as it goes by. */
  override shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, Thrown> {
    const thrown = new Map<number, Thrown>(), { hauled, crack } = this;
    const heave = hauled === null ? 0 : part((now-hauled.t0)/hauled.ms, ...HEAVE), pull = Math.sin(Math.PI*heave);
    if (heave > 0 && heave < 1) spots.forEach((_, i) => thrown.set(i, { up: 1.2*unit*pull, turn: 3.4*pull }));
    if (crack !== null) spots.forEach((x, i) => {
      const s = part(now, crack.t0+RUNS*part(x, crack.from, crack.to), crack.t0+RUNS*part(x, crack.from, crack.to)+TOSSED);
      if (s > 0 && s < 1) thrown.set(i, { up: 3.4*unit*Math.sin(Math.PI*s), turn: (i%2 ? -1 : 1)*3*Math.sin(Math.PI*s) });
    });
    return thrown;
  }

  /** The Watch he rings for comes down the flight behind his stair to its landing, and off that to his place. */
  override way(who: FigureId, home: number, y: number, v: View, there: boolean): Coming | null {
    const c = this.comes.get(who);
    if (c === undefined || (v.t >= c.t0+COMES && there)) return null;
    if (c.home === null) this.comes.set(who, { ...c, home });
    const { flight, landing } = stairOf(Math.ceil(v.w/v.unit)), u = part(v.t, c.t0, c.t0+COMES), walk = part(u, 0, .5), leap = part(u, .5, 1);
    const top = flight[1]!, x = top.x+(landing.x-top.x)*walk, up = top.up+(landing.up-top.up)*walk, on = both(leap);
    if (leap <= 0) return { x: x*v.unit, y: v.h-up*v.unit, far: .4, size: .36+.04*walk, body: { ...STILL, stride: 30*Math.sin(v.t/38), tilt: -6 } };
    return { x: landing.x*v.unit+(home-landing.x*v.unit)*on, y: v.h-landing.up*v.unit+(y-(v.h-landing.up*v.unit))*fall(leap)-Math.sin(Math.PI*leap)*8*v.unit, far: .4*(1-leap), size: .4+.6*on, body: { ...STILL, arm: 40*(1-leap), tilt: 8-16*leap, stride: 34*Math.sin(Math.PI*leap), low: 4*part(leap, .86, 1) } };
  }

  /** He falls down his own stair: his maul goes up out of his hands as he flees onto it, comes down on him there, and he goes over and over to its foot, his stones after him and each lamp out that he goes by. */
  override fallen(v: View, stands: Stands, front: boolean) {
    const f = this.goingTo(v.t), to = this.rests;
    if (f === null) return;
    const e = v.t-f.t0, w = Math.ceil(v.w/v.unit), { steps, landing, lamps } = stairOf(w), k = this.cell(f.height, v.unit), stones = this.stones.to;
    const px = (p: { readonly x: number; readonly up: number }) => ({ x: p.x*v.unit, y: v.h-p.up*v.unit }), up = px(landing), foot = px(steps[0]!), rest = to ?? { x: stairsFoot(v, f.height), y: f.y };
    /** How large he is so far up his stair. */
    const size = (y: number) => 1-FAR*clamp((f.y-y)/(f.y-up.y));
    const rolls = part(e, FALL.maul, FALL.foot), down = rolls**GATHERS;
    if (!front) {
      for (const [i, l] of lamps.entries()) if (i < 3 && down >= 1-i*.42-.08) put(v, lamp(I.slateDeep), l.x*v.unit, v.h-l.up*v.unit);
      // His maul lies on the landing, on the step it broke.
      if (e >= FALL.maul) put(v, loose(`${stones}:195:${(k*.5).toFixed(2)}`), up.x+2*v.unit, up.y-3*v.unit);
    }
    // While he is on it he is behind whoever stands on the floor.
    if (front !== e >= FALL.foot) return;
    const flees = part(e, FALL.flees, FALL.landing), falls = part(e, FALL.foot, FALL.floor), empty = "empty", art = `${plain(f.art)}${AS_HE_FALLS}`, h = f.height;
    this.falling = { x: rest.x, y: rest.y, size: 1 };
    if (e < FALL.landing) {
      const x = f.x+h*.07*out(part(e, 0, FALL.flees)), y = f.y+(up.y-f.y)*flees-h*.3*Math.sin(Math.PI*flees)*(1-flees*.6);
      stands(art, h*size(y), empty, flees > 0 ? { ...STILL, tilt: 14-24*flees, arm: 110+40*Math.sin(v.t/40), stride: 34*Math.sin(v.t/36) } : poseAt(REELS, part(e, 0, FALL.flees), 0, STILL), x+(up.x-x)*both(flees), y, 0, f.y+(up.y-f.y)*flees);
      this.falling = { x: x+(up.x-x)*both(flees), y, size: size(y) };
      burst(v, part(e, FALL.flees, FALL.flees+260), 80, 12, f.x, f.y, h*.4, h*.08, EARTH);
    } else if (e < FALL.maul) {
      const u = part(e, FALL.landing, FALL.maul);
      stands(art, h*(1-FAR), empty, poseAt(TEETERS, u, 0, STILL), up.x, up.y, 0, up.y);
      this.falling = { ...up, size: 1-FAR };
      burst(v, u*1.3, 81, 8, up.x, up.y, h*.2, h*.05, EARTH);
    } else if (e < FALL.floor) {
      // Over and over, a bounce for every third step.
      const spin = -990*(down*.86+.14*falls), on = { x: up.x+(foot.x-up.x)*down, y: up.y+(foot.y-up.y)*down }, x = on.x+(rest.x-on.x)*falls, y = on.y+(rest.y-on.y)*fall(falls), s = size(y);
      const hop = Math.abs(Math.sin(down*STRIKES*Math.PI))*h*.09+Math.sin(Math.PI*falls)*h*.2;
      stands(art, h*s, empty, { ...BALL, spin }, x, y-hop-h*s*.2*(1-Math.cos(spin*Math.PI/180))/2, 0, y);
      this.falling = { x, y, size: s };
      for (let i = 0; i < 4; i++) burst(v, part(rolls, .1+i*.24, .4+i*.24), 82+i, 8, up.x+(foot.x-up.x)*(.2+i*.26), up.y+(foot.y-up.y)*(.2+i*.26), h*.2, h*.1, STONE);
    } else {
      const u = part(e, FALL.floor, FALL.floor+260), hop = Math.sin(Math.PI*u)*h*.06;
      stands(art, h, empty, { ...FLAT, spin: 90-10*Math.sin(Math.PI*u) }, rest.x, rest.y-hop+h*UNDER, 0, rest.y);
      burst(v, part(e, FALL.floor, FALL.floor+420), 90, 26, rest.x, rest.y, h*.9, h*.14, EARTH);
    }
    this.maulsWay(v, e, f, up, stones, k);
    // Five of his stones come down after him, and lie about him.
    for (const [i, { early, x: aside, near }] of STONES.entries()) {
      const t0 = FALL.stones-860-early, u = part(e, t0, t0+640), last = part(e, t0+640, t0+860), lies = { x: rest.x+h*aside, y: rest.y+h*near };
      if (u <= 0) continue;
      const x = up.x+(foot.x-up.x)*u, y = up.y+(foot.y-up.y)*u, s = size(y)*LARGE;
      put(v, block(`${round(540*u+180*last)}:${so(k*(s+(LARGE-s)*last))}`), x+(lies.x-x)*last, y+(lies.y-y)*fall(last)-Math.abs(Math.sin(u*(3+i%2)*Math.PI))*h*.07-3*k*s*v.unit-Math.sin(Math.PI*last)*h*.08);
    }
  }
  /** What he took goes up his stair with him and down it: it hung over the empty floor (filmed, 2026-12-24). He is smaller up there, so it comes nearer to his feet. */
  override goesBy(who: string, now: number) {
    const on = super.goesBy(who, now), by = this.falling;
    return on === null || by === null ? on : { ...on, x: by.x, y: by.y+(1-by.size)*on.w*MIDDLE };
  }
  /** Up out of his hands and out of sight, and down on the landing he stands on. */
  private maulsWay(v: View, e: number, f: { readonly x: number; readonly y: number; readonly height: number }, up: { readonly x: number; readonly y: number }, stones: number, k: number) {
    const u = part(e, 0, FALL.maul), h = f.height;
    if (u < 1) {
      const from = { x: f.x-h*.2, y: f.y-h*.3 }, top = -h*.25, rise = part(u, 0, .5), drop = part(u, .5, 1);
      put(v, loose(`${stones}:${round(180-900*u)}:${(k*(1-.5*u)).toFixed(1)}`), from.x+(up.x-from.x)*u, drop > 0 ? top+(up.y-4*v.unit-top)*fall(drop) : from.y+(top-from.y)*out(rise));
    }
    burst(v, part(e, FALL.maul, FALL.maul+380), 91, 24, up.x, up.y, h*.36, h*.18, [...STONE, ...SPARKS]);
  }
}
