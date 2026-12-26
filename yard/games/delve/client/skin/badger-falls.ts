// The Badger's fall (2026-12-24): the blow has him up on his hind legs, the ground he has dug out gives way under them, and
// he goes over backward into his own hole. All the earth he threw out of it comes down on him, and what is left is a mound
// with his nose and his claws out of it. Drawn from the stage's own clock; nothing here holds the replay.
//
// All else he does (he digs in, strikes) he does as any other foe of the page. Woken he throws the earth off him (badger-wakes.ts).

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { SLEEPS, WOKEN_UP } from "../foe-looks.ts";
import { INK as I } from "../skin.tsx";
import { BEATEN, burst, corner, part, put, sprite, turned, type Body, type Coming, type Doing, type Hall, type Rests, type Sprite, type Stands, type Thrown } from "./boss.ts";
import { SHED_MS, sheds } from "./badger-wakes.ts";
import { Comer, DIGS_UP, digsUp } from "./boss-comes.ts";
import { modelOf, plain, tallOf } from "./cast.ts";
import { STILL, type Blow } from "./foes.ts";
import { poseAt, type Motion } from "./motions.ts";
import { surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { Model, Raster, cached } from "./voxels.ts";

/** His fall from its start (ms): he is up on his hind legs, the ground opens under him and gives, his back is in the hole, the first and the last of the earth is on him, his paw goes down, and he lies still. */
export const FALL = { rears: 230, opens: 330, gives: 470, lands: 860, first: 1010, last: 1690, still: 2050, all: 2200 } as const;
const clamp = (x: number) => Math.min(1, Math.max(0, x)), share = (ms: number) => ms/FALL.all, out = (u: number) => 1-(1-u)**3, fall = (u: number) => u**2.2;

/** His body on the way: thrown up, a moment of it on two legs, and over. In the hole his forepaws dig on, each time less. */
const GOES: Motion<Blow> = { keys: [
  [0, { tilt: 14, nod: 24, jaw: 4, arm: 0, stride: 0, spin: 0, low: 1 }],
  [share(FALL.rears), { tilt: 104, nod: -30, jaw: 6, arm: -20, stride: 24, low: 0, spin: 4 }, out],
  [share(FALL.gives), { tilt: 112, nod: -4, jaw: 5, arm: 50, stride: -10, spin: 14 }],
  [share(FALL.lands), { tilt: 30, nod: 20, jaw: 4, arm: 10, stride: 50, spin: 166 }, fall],
  [share(FALL.lands+90), { tilt: 16, nod: -24, jaw: 3, spin: 158 }],
  [share(FALL.first+80), { arm: -30, stride: 26, spin: 162, nod: -34, jaw: 3 }],
  [share(1270), { arm: 34, stride: 40, nod: -26 }], [share(1420), { arm: -20, stride: 26, nod: -38 }], [share(1600), { arm: 16, stride: 36, nod: -32, jaw: 2 }],
  [share(1760), { arm: -8, stride: 30, nod: -40 }], [share(FALL.still), { arm: -64, stride: 74, nod: -30, jaw: 0, tilt: 10, spin: 162 }, fall],
] };
/** His claws dig at the air (ms). */
export const DIGS = [1180, 1330, 1510] as const;
/** Where the middle of his trunk is by then, in his own cells: up over his hind legs, and down on his back in the middle of the hole. */
const WAY: readonly (readonly [ms: number, x: number, up: number])[] = [[0, 17.4, 19.7], [FALL.rears, 20, 28], [FALL.gives, 23, 27], [660, 25, 19], [FALL.lands, 15, 3], [FALL.lands+90, 15, 6], [FALL.first, 15, 4.5], [FALL.last, 15, 1], [FALL.all, 15, 1]];
const wayAt = (e: number): readonly [number, number] => {
  const i = Math.max(1, WAY.findIndex(w => w[0] >= e)), a = WAY[i-1]!, b = WAY[i]!, u = clamp((e-a[0])/(b[0]-a[0]));
  return [a[1]+(b[1]-a[1])*u, a[2]+(b[2]-a[2])*u];
};
const about = ([x, y]: readonly [number, number], [a, b]: readonly [number, number], degrees: number): readonly [number, number] => {
  const c = Math.cos(degrees*Math.PI/180), s = Math.sin(degrees*Math.PI/180);
  return [a+(x-a)*c+(y-b)*s, b-(x-a)*s+(y-b)*c];
};
/** Where the middle of his trunk is in a pose, as badger.ts has it on his hind legs and cast.ts turns all of him over. */
const trunkIn = (s: Blow): readonly [number, number] => about(about([16, 18-s.low], [28, 9-s.low], s.tilt*.6), [7, 9], s.spin);

/** The middle of the hole over his place, and half of how wide it is, in cells. */
const MID = 14, HALF = 27;
/** The lattice's floor falls to the right as it is seen: how much what is to lie level rises there. */
const level = (x: number) => (x-MID)/4;
const EARTH = [I.peat, I.furDeep, I.peat, I.hair] as const;

/** The hole `open` of the way (0 to 1): its dark and its far rim; and its near one, which he is behind. */
function hole(m: Model, open: number) {
  const n = 13, w = 2*HALF*open/n;
  for (let i = 0; i < n; i++) {
    const u = (i+.5)/n*2-1, x = MID+HALF*open*u-w/2, deep = 15*open*Math.sqrt(1-u*u);
    m.add(I.soot, x,level(x)-.6,9-deep*.75, w+.6,.6,deep*1.5, "bed", -9);
    m.add(EARTH[i%4]!, x,level(x)-1,9+deep*.75, w+.6,2.4+2.6*open*chance(3, i),3.4, "rock", -2);
  }
}
/** Earth clod on clod, none of them straight over the one under it: `rows` of it from the back to the front, each so high over the middle of the hole. */
function heap(m: Model, open: number, rows: readonly (readonly [z: number, high: number, least: number])[]) {
  const many = 14, w = 2*HALF*open/many;
  for (const [row, [z, over, least]] of rows.entries()) for (let i = 0; i < many; i++) {
    const u = (i+.5+(row%2)*.4)/many*2-1, bow = Math.sqrt(Math.max(0, 1-u*u)), x = MID+HALF*open*u-w/2, high = least*(1+chance(5, i))+over*bow+3*chance(7+row, i)*(over > 0 ? 1 : 0);
    for (let y = 0, j = 0; y < high; j++) {
      const h = Math.min(3+2*chance(11+row, i*7+j), high-y+.6);
      m.add(EARTH[Math.floor(4*chance(13+row, i*5+j*3))]!, x+(chance(17+row, i*3+j)-.5)*2.4,level(x)-1+y,9+(z-9)*bow*open-chance(19, i+j)*1.6, w+.4,h,4.4, "rock", Math.floor(3*chance(23+row, i+j*5))-1);
      y += h;
    }
  }
}

type Pic = { readonly raster: Raster; readonly x: number; readonly y: number };
const lay = (r: Raster, p: Pic, x: number, y: number, over: (x: number, y: number) => boolean = () => true) =>
  p.raster.pixels.forEach((ink, i) => {
    if (ink === "") return;
    const a = x-p.x+i%p.raster.w, b = y-p.y+p.raster.h-1-Math.floor(i/p.raster.w);
    if (over(a-x, b-y)) r.fill(a, b, 1, 1, ink);
  });

const built = (build: (m: Model) => void, k: number): Pic => { const m = new Model(); build(m); return m.stand(false, k); };
const behind = cached(8, key => { const [open, k] = key.split(":").map(Number) as [number, number]; return built(m => hole(m, open/4), k); });
const rim = cached(8, key => { const [open, k] = key.split(":").map(Number) as [number, number]; return built(m => heap(m, open/4, [[-3, 0, 1.6]]), k); });
/** All the earth that comes down on him, as it lies there in the end. */
const mound = cached(3, k => built(m => heap(m, 1, [[11, 9, 0], [4, 15, 0], [-3, 9.5, 1.6]]), Number(k)));

/** So much of the picture is left and right of his place, over it and under it, in his own cells. */
const ROOM = { left: 46, right: 66, up: 62, down: 16 } as const;
/** All of it `e` ms in, `k` cells to one of his own: he is behind the near rim, and what of him is under it is not to be seen. `slept`: he lay in his hole, which was open. */
function fallsAt(e: number, art: string, k: number, slept: boolean): Pic {
  const r = new Raster(Math.ceil((ROOM.left+ROOM.right)*k), Math.ceil((ROOM.up+ROOM.down)*k)), x = Math.round(ROOM.left*k), y = Math.round(ROOM.down*k);
  const quarters = slept ? 4 : Math.round(4*out(clamp((e-FALL.opens)/300))), open = quarters/4, down = clamp((e-FALL.first)/(FALL.last-FALL.first));
  const pose = poseAt(GOES, Math.min(1, e/FALL.all), 0, STILL), [dx, up] = wayAt(e).map((v, i) => Math.round((v-trunkIn(pose)[i]!)*k)) as [number, number];
  if (open > 0) lay(r, behind(`${quarters}:${k}`), x, y);
  // How far a cell is across the hole (-1 to 1), and its near edge there: he is not to be seen under it.
  const across = (a: number) => (a/k-MID-2)/(HALF*open+4), near = (a: number) => { const u = across(a); return Math.abs(u) >= 1 ? 0 : -5.5*open*Math.sqrt(1-u*u)*k; };
  lay(r, modelOf(e < FALL.gives ? art : `${plain(art)}${BEATEN}`, e < FALL.rears ? "idle" : "felled", pose).stand(false, k), x+dx, y+up, (a, b) => open === 0 || b+up > near(a+dx));
  if (open > 0) lay(r, rim(`${quarters}:${k}`), x, y);
  // It comes from both ends of the hole and closes over the middle of him.
  if (down > 0) lay(r, mound(String(k)), x, y, (a, b) => (b/k+9)/30 < clamp(1.5*down-.5*(1-Math.abs(across(a))))+(chance(Math.floor(a/(3*k)), Math.floor(b/(3*k)))-.5)*.16*(down < 1 ? 1 : 0));
  return { raster: r, x, y };
}

/** A lump of the earth by itself, so many cells through and turned so many degrees. */
const clod = cached(60, key => {
  const [n, degrees, k] = key.split(":").map(Number) as [number, number, number];
  return sprite(turned(degrees, m => { m.add(EARTH[n%4]!, -n/2,-n/2,-n/2, n,n,n, "rock"); m.add(EARTH[(n+1)%4]!, -n/2-.8,-n/2+1,-n/2-.8, n*.6,n*.6,n*.6, "rock", 1); }), k);
});
/** The lumps his weight throws up out of the hole: from where (cells from its middle), to where on him, how high they go, how large, and when each is down (0: the first of the earth on him, 1: the last). */
const LUMPS = Array.from({ length: 13 }, (_, i) => ({ from: (i%2 ? 1 : -1)*HALF*(.55+.5*chance(31, i)), to: (chance(32, i)-.5)*HALF*1.5, high: 30+22*chance(33, i), size: 4+Math.round(3*chance(34, i)), down: i/12 }));
/** How long (ms) a lump is on the ground before the dust of it is gone. */
const DUST = 260;
const lies = cached(3, key => { const [k, art] = key.split(":") as [string, string]; return seen(fallsAt(FALL.all, art, Number(k), false)); });
const seen = (p: Pic): Sprite => ({ img: surface(p.raster), x: p.x, y: p.raster.h-p.y });
/** The hole he slept in, behind him and before him. */
const bed = cached(2, k => [seen(behind(`4:${k}`)), seen(rim(`4:${k}`))] as const);

/** As he is woken the hole closes a quarter in so long (ms). */
const CLOSES = 70;

/** What is left of him, for the room he was felled in (rock.ts) and the pictures of a run (cut.ts): the mound he lies under, its middle over the picture's and its foot at the picture's, `k` cells to one of his own. */
export const grave = cached(6, (key): Pic => {
  const k = Number(key), p = fallsAt(FALL.all, "enemy/delve_badger", k, false), { w, h, pixels } = p.raster, mid = p.x+Math.round((MID+1)*k), wide = Math.ceil(33*k), foot = p.y-Math.ceil(9*k), r = new Raster(2*wide, Math.ceil(40*k));
  pixels.forEach((ink, i) => { const x = i%w-mid+wide, y = h-1-Math.floor(i/w)-foot; if (ink !== "" && x >= 0 && x < r.w && y >= 0 && y < r.h) r.fill(x, y, 1, 1, ink); });
  return { raster: r, x: wide-Math.round((MID+1)*k), y: Math.ceil(9*k) };
});

export class Badger extends Comer {
  protected override readonly bits = [I.slate, I.coal, I.rime];
  protected override readonly falls = FALL.all;
  protected override readonly thrown = [0, FALL.opens] as const;
  private cell = 0;
  override stands(height: number, gone: number, unit: number, now: number) {
    this.cell = Math.max(1, Math.round(height/unit))/tallOf("enemy/delve_badger");
    const e = this.since(now);
    return { ...super.stands(height, gone, unit, now), under: e === null ? 0 : digsUp(e).under };
  }
  /** Struck dead in his sleep he goes up out of his hole as himself: asleep his picture has the earth round him in it, which went up with him. */
  private slept = false;
  /** When he was woken. */
  private woken = -Infinity;
  protected override clear() {
    super.clear();
    this.woken = -Infinity;
  }
  override does({ move, t }: Doing) { if (move === WOKEN_UP) this.woken = t; }
  override moving(now: number): boolean { return super.moving(now) || now < this.woken+SHED_MS; }
  /** He comes to his fight up out of whole ground. */
  override way(who: FigureId, home: number, y: number, v: View): Coming | null {
    const e = who === this.who ? this.since(v.t) : null;
    return e === null ? null : { x: home, y, far: 0, body: digsUp(e).body };
  }
  private shed(v: View, home: number, y: number, front: boolean) {
    const came = this.since(v.t), e = came === null ? v.t-this.woken : came-DIGS_UP.breaks+30, art = "enemy/delve_badger", foot = corner(art, this.cell);
    if (e < SHED_MS && this.cell > 0) sheds(v, e, home+foot.x*v.unit, y-foot.up*v.unit, this.cell, front, came === null);
  }
  override behind(v: View, home: number, y: number) {
    const came = this.since(v.t), open = came === null ? 4-Math.floor((v.t-this.woken)/CLOSES) : Math.round(4*digsUp(came).open), foot = corner("enemy/delve_badger", this.cell || 1);
    if (this.cell > 0 && open > 0 && open <= 4) put(v, seen(behind(`${open}:${this.cell}`)), home+foot.x*v.unit, y-foot.up*v.unit);
    this.shed(v, home, y, false);
  }
  override before(v: View, home: number, y: number) {
    const came = this.since(v.t), open = came === null ? 0 : Math.round(4*digsUp(came).open), foot = corner("enemy/delve_badger", this.cell || 1), x = home+foot.x*v.unit, floor = y-foot.up*v.unit, c = this.cell*v.unit;
    if (this.cell > 0 && open > 0) put(v, seen(rim(`${open}:${this.cell}`)), x, floor);
    if (came !== null) burst(v, part(came, DIGS_UP.breaks-60, DIGS_UP.breaks+330), 150, 40, x+(MID+1)*c, floor, 50*c, 26*c, EARTH);
    this.shed(v, home, y, true);
  }
  override goesDown(body: Body, t: number) {
    const parts = body.art.split("+");
    this.slept = parts.includes(SLEEPS);
    super.goesDown({ ...body, art: `${parts.filter((x) => x !== SLEEPS).join("+")}${BEATEN}` }, t);
  }

  /** The earth takes longer to draw than his fall has for a frame, so it is drawn while he still stands: as large as he is, and as he will lie. */
  override paints() { if (this.cell > 0) mound(String(this.cell)); }
  override willRest(at: Rests | null, unit: number) {
    super.willRest(at, unit);
    if (at !== null) mound(String(Math.max(1, Math.round(at.height/unit))/tallOf("enemy/delve_badger")));
  }

  /** Her blocks jump as his back meets the ground, the nearest first. */
  override shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, Thrown> {
    const f = this.fell, thrown = new Map<number, Thrown>();
    if (f !== null) for (const [i, x] of spots.entries()) {
      const t0 = f.t0+FALL.lands+Math.abs(x-f.x)*.3/unit*4, s = part(now, t0, t0+240);
      if (s > 0 && s < 1) thrown.set(i, { up: 2*unit*Math.sin(Math.PI*s), turn: (i%2 ? -1 : 1)*1.4*Math.sin(Math.PI*s) });
    }
    return thrown;
  }

  override fallen(v: Hall, stands: Stands, front: boolean) {
    const f = this.goingTo(v.t);
    if (f === null || !front) return;
    const e = v.t-f.t0, k = Math.max(1, Math.round(f.height/v.unit))/tallOf(f.art), c = k*v.unit, foot = corner(plain(f.art), k);
    const home = f.x+foot.x*v.unit, floor = f.y-foot.up*v.unit, mid = home+(MID+1)*c;
    if (e < FALL.opens) {
      const pose = poseAt(GOES, e/FALL.all, 0, STILL), [x, up] = wayAt(e), [a, b] = trunkIn(pose);
      // His claws are over the near rim till he is up.
      const lift = this.slept ? 5*(1-(e/FALL.opens)**3) : 0;
      if (this.slept) put(v, bed(String(k))[0], home, floor);
      stands(f.art, f.height, e < FALL.rears ? "idle" : "felled", pose, f.x+(x-a)*c, f.y-(up-b+lift)*c, 0, f.y);
      if (this.slept) put(v, bed(String(k))[1], home, floor);
    } else put(v, e >= FALL.still ? lies(`${k}:${f.art}`) : seen(fallsAt(e, f.art, k, this.slept)), home, floor);
    // The ground breaks in under him, and all of it goes up as his back meets the bottom of the hole.
    burst(v, part(e, FALL.opens, FALL.opens+340), 140, 26, mid, floor, 46*c, 15*c, EARTH);
    burst(v, part(e, FALL.lands, FALL.lands+420), 141, 60, mid, floor, 58*c, 34*c, EARTH);
    if (e > FALL.lands && e < FALL.lands+380) for (let i = 0; i < 22; i++) {
      const s = part(e, FALL.lands, FALL.lands+380), side = i%2 ? 1 : -1;
      chip(v, EARTH[i%4]!, [mid+side*c*(HALF+(14+18*chance(142, i))*(1-(1-s)**3)), floor-3*c*chance(143, i)*(1-s)], 2, 1-s);
    }
    for (const [i, l] of LUMPS.entries()) {
      const t0 = FALL.lands+i*9, t1 = FALL.first+l.down*(FALL.last-FALL.first), u = part(e, t0, t1), lands = 12*Math.sqrt(1-(l.to/HALF)**2);
      const x = mid+(l.from+(l.to-l.from)*u)*c, y = floor-(lands*u+4*l.high*u*(1-u))*c;
      if (u > 0 && u < 1) put(v, clod(`${l.size}:${(Math.round((i%2 ? 1 : -1)*320*u/20)*20+360)%360}:${k}`), x, y);
      burst(v, part(e, t1, t1+DUST), 150+i, 6, mid+l.to*c, floor-lands*c, 13*c, 7*c, EARTH);
    }
    // Each time his claws dig, a little of it flies.
    for (const [i, t] of DIGS.entries()) burst(v, part(e, t, t+200), 170+i, 8-2*i, mid+15*c, floor-17*c, 10*c, 8*c, EARTH);
    // And when he lies still, one more lump comes down off the top of it to her side.
    const u = part(e, FALL.last+90, FALL.all), over = -Math.PI/2*(1-(1-u)**1.6);
    if (u > 0) put(v, clod(`5:${(Math.round(-400*u/20)*20+720)%360}:${k}`), mid+(HALF+7)*Math.sin(over)*c, floor-(16*Math.cos(over)+2.4)*c);
  }
}
