// The King in gold, as the stage has him (2026-12-24, as asked: "When a piece comes off, it falls and stays lying for the
// rest of that turn, so that a hit which 'did nothing' is seen to have done something"). He is the King in his own hall, with
// his gate, his lamps and his Great Blow (king.ts); what is his alone is his gold: how much of it he has on, what flies off
// him, what lies about, and what goes back up. How much he has on goes by how much of the number on his breast is left. What
// he hangs on after his moves is new, so what has come off him lies there until it is all hung on him again, at a notch.

import { GOLD_CHIPS, GOLD_GILDS, GOLD_MS, GOLD_PATCHED } from "../gold-moves.ts";
import type { BossSeen } from "../plan.ts";
import { INK as I } from "../skin.tsx";
import { at, both, burst, clamp, corner, fall, goes, laid, onWay, out, part, put, sprite, still, type Body, type Doing, type Hall, type Laid, type Stands, type Way } from "./boss.ts";
import { modelOf, plain, tallOf } from "./cast.ts";
import { STILL, type Blow } from "./foes.ts";
import { COMES_OFF, GILT, LOOSE, fieldAt, loose, type Loose } from "./gilded.ts";
import { King } from "./king.ts";
import { poseAt, type Motion } from "./motions.ts";
import { chance, chip, type View } from "./pieces.ts";
import { Model, cached } from "./voxels.ts";

/** A piece by itself: from where on him (cells right of the middle of his feet, and up) to where on the floor (cells right, and toward us), and when it left. */
type Piece = { readonly what: Loose; readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly t0: number; readonly turns: number };
/** One on its way up to him. */
type Hung = { readonly what: Loose; readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly t0: number };

/** What every hit knocks off him, be it ever so small, one after another. */
const SMALL = ["plate", "coin", "tile", "ring", "coin", "tile"] as const satisfies readonly Loose[];
/** No more than so many lie about him. */
const MOST = 30;
/** So many go up as he hangs new gold on, and so many at the least as all of it is hung on him again, each so long (ms) on its way. */
const UP = { gilds: 7, patched: 11, ms: 330 } as const;
/** A piece that has come down is up once more, a little, for so long (ms). */
const BOUNCES = 150;

/** His fall from its start (ms): what is left of the gold comes off him, he stands there in his shirt, sits down in it, and his crown comes off. */
export const FALL = { gold: [180, 1000], sits: 1500, crown: [1700, 2320], all: 2600 } as const;
const SITS: Motion<Blow> = { keys: [
  [0, { ...STILL, tilt: 12, nod: 16 }], [.07, { tilt: 20, nod: 26, arm: 60, bend: -60 }, out], [.16, { tilt: -7, nod: -6 }], [.25, { tilt: 7, nod: 8 }], [.34, { tilt: -5 }], [.41, { tilt: 0, nod: -16, arm: 0, bend: 0 }],
  [.48, { nod: -22 }], [.52, { tilt: 8, nod: 12, low: 1, arm: 40, bend: -40 }, out], [.58, { low: 9, tilt: 3, nod: -14, arm: 0, bend: 0 }, fall], [.62, { low: 7, tilt: 0 }], [.7, { nod: -20 }], [1, { nod: -24, low: 7 }],
] };

const pictures = cached(160, key => {
  const [what, degrees, lies, k] = key.split(":"), m = new Model();
  loose(m, LOOSE[Number(what)]!, Number(degrees), lies === "1");
  return sprite(m, Number(k));
});
/** Where each lies of what is left of his gold about him in the end, in cells right of the middle of his feet and toward us, the furthest from us first. */
const HEAP: readonly (readonly [Loose, number, number])[] = [
  ["plate", -30, -.6], ["tile", 6, -.5], ["plate", 22, -.7], ["ring", -8, -.3], ["dish", -25, .1], ["dish", 25, .1], ["tile", -14, .15], ["plate", 36, .25], ["plate", -36, .3], ["ring", 14, .3], ["breast", 24, .55], ["tile", -20, .55], ["coin", 39, .6], ["crown", -31, .75], ["plate", 11, .8], ["tile", 46, .8], ["coin", -45, .8], ["ring", -11, .9], ["coin", -18, 1], ["tile", 30, 1], ["coin", 4, 1],
];
/** As his fall leaves him, for the pictures of a run (cut.ts), `k` cells to one of his own: an old man in his shirt who sits among all of it, bareheaded. */
export const undone = cached(4, key => {
  const k = Number(key), art = "enemy/delve_kinggold", foot = corner(art, k);
  const beside = ([what, x, near]: (typeof HEAP)[number]): Laid => { const m = new Model(); loose(m, what, 0, true); return { ...m.stand(false, k), u: Math.round(x*k), v: Math.round((1-near*6)*k) }; };
  return laid([...HEAP.filter(([,, near]) => near < .5).map(beside), { ...modelOf(`${art}+gold0bare`, "idle", poseAt(SITS, 1, 0, STILL)).stand(false, k), u: foot.x, v: foot.up }, ...HEAP.filter(([,, near]) => near >= .5).map(beside)]).raster;
});
const show = (v: View, what: Loose, degrees: number, lies: boolean, k: number, x: number, y: number) =>
  put(v, pictures([LOOSE.indexOf(what), lies ? 0 : ((Math.round(degrees/15)*15)%360+360)%360, lies ? 1 : 0, k].join(":")), x, y);

export class KingGold extends King {
  /** How many of his pieces he has on. */
  private on = still(0);
  private lying: Piece[] = [];
  private hung: Hung[] = [];
  /** So many have come off him in this fight: each flies another way. */
  private flown = 0;
  /** Where his breastplate is, off its place, and how much of his size it has there. */
  private breast: { readonly x: number; readonly y: number; readonly turn: number } | null = null;

  protected override clear() {
    super.clear();
    this.on = still(0);
    this.lying = [];
    this.hung = [];
    this.flown = 0;
    this.breast = null;
  }
  protected override shows(k: BossSeen, now: number, playing: boolean, fresh: boolean) {
    super.shows(k, now, playing, fresh);
    const on = k.gold?.on ?? 0;
    // While a replay plays, his gold comes and goes by its beats.
    if (fresh || (!playing && this.on.to !== on)) this.on = still(on);
  }

  override does(d: Doing) {
    super.does(d);
    const { move, t, n } = d;
    if (n === undefined) return;
    if (move === GOLD_CHIPS) this.knocks(n, t);
    if (move === GOLD_GILDS || move === GOLD_PATCHED) this.hangs(n, t, move === GOLD_PATCHED);
  }
  /** All but `is` of his pieces fly off him, and a small one whether or not one of those does. */
  private knocks(is: number, t: number) {
    const was = this.on.to;
    this.on = still(is);
    this.drops([SMALL[this.flown%SMALL.length]!, ...GILT.slice(GILT.length-was, GILT.length-is).flatMap(p => COMES_OFF[p])], t, 1);
  }
  private drops(all: readonly Loose[], t: number, wide: number) {
    for (const what of all) {
      const i = this.flown++, side = i%2 ? 1 : -1, big = what === "crown" || what === "dish" || what === "breast";
      this.lying.push({ what, from: [side*4+(chance(i, 1)-.5)*22, 16+chance(i, 2)*(big ? 24 : 30)], to: [side*(20+22*chance(i, 3))*wide, chance(i, 4)], t0: t+18*(all.indexOf(what)), turns: side*(1+Math.round(chance(i, 5)))*360 });
    }
    this.lying = this.lying.slice(-MOST);
  }
  /** New gold comes up from the floor behind him; or `again`, what lies about him goes up and is on him as it was. */
  private hangs(on: number, t: number, again: boolean) {
    const many = again ? UP.patched : UP.gilds, floor = again ? this.lying : [], ready = GOLD_MS.hangs-UP.ms;
    const from = [...floor.map(p => ({ what: p.what, from: p.to })), ...Array.from({ length: Math.max(0, many-floor.length) }, (_, i) => ({ what: SMALL[i%SMALL.length]!, from: [(i%2 ? 1 : -1)*(10+26*chance(i, 21)), -.4*chance(i, 22)] as const }))];
    this.hung = from.map((p, i) => ({ ...p, to: [(chance(i, 23)-.5)*26, 8+34*(i/from.length)], t0: t+ready*i/from.length }));
    if (again) this.lying = [];
    this.on = { ...goes(this.on, on, t, GOLD_MS.hangs-UP.ms), t0: t+UP.ms };
  }

  private wearing(now: number): number { return Math.round(at(this.on, now)); }
  override art(art: string, now: number): string { return `${plain(art)}+gold${this.wearing(now)}`; }
  /** The less he has on, the less of the floor he stands on. */
  override stands(height: number, gone: number, unit: number, now: number) { const on = this.wearing(now); return { ...super.stands(height, gone, unit, now), shade: on >= 6 ? 1 : on >= 4 ? .85 : on >= 2 ? .65 : .45 }; }
  override wears(body: Blow, x: number, y: number, cell: number, now: number) {
    const f = fieldAt(body, this.wearing(now));
    this.breast = { x: x+f.x*cell, y: y+f.y*cell, turn: f.turn };
  }
  override worn() { return this.breast; }
  override moving(now: number): boolean {
    return super.moving(now) || onWay(this.on, now) || this.hung.length > 0 || this.lying.some(p => now < p.t0+GOLD_MS.falls+BOUNCES);
  }
  override goesDown(body: Body, t: number) {
    super.goesDown(body, t);
    // What he still has on comes off him from the outside in.
    const left = GILT.slice(GILT.length-this.wearing(t)), each = (FALL.gold[1]-FALL.gold[0])/Math.max(1, left.length);
    left.forEach((p, i) => this.drops([...COMES_OFF[p], "coin", "ring"], t+FALL.gold[0]+i*each, 1.5));
  }

  /** What has come off him, on its way down and where it lies; and what is on its way up. */
  private pieces(v: View, home: number, y: number, height: number) {
    const k = Math.round(height/v.unit)/tallOf(`enemy/delve_kinggold`), c = k*v.unit, near = Math.min(6*k, (v.h-y)/v.unit-1)*v.unit;
    const place = ([u, up]: readonly [number, number]) => [home+u*c, y-up*c] as const, floor = ([u, toUs]: readonly [number, number]) => [home+u*c, y+toUs*near] as const;
    for (const [i, p] of [...this.lying.entries()].sort(([, a], [, b]) => a.to[1]-b.to[1])) {
      const u = (v.t-p.t0)/GOLD_MS.falls, [x0, y0] = place(p.from), [x1, y1] = floor(p.to);
      if (u < 0) continue;
      if (u < 1) {
        const x = x0+(x1-x0)*u, high = y0+(y1-y0)*u*u-9*c*4*u*(1-u);
        show(v, p.what, p.turns*u, false, k, x, high);
        if (u < .3) for (let j = 0; j < 4; j++) chip(v, j%2 ? I.lamp : I.gold, [x0+(chance(i, j)-.5)*18*c*(u*4), y0+(chance(i, j+5)-.5)*14*c*(u*4)], 1, 1-u*3);
      } else {
        const b = clamp((v.t-p.t0-GOLD_MS.falls)/BOUNCES);
        show(v, p.what, 0, true, k, x1, y1-Math.sin(Math.PI*b)*2.4*c);
      }
    }
    for (const [i, p] of this.hung.entries()) {
      const u = (v.t-p.t0)/UP.ms, [x0, y0] = p.from[1] < 0 ? place([p.from[0], 0]) : floor(p.from), [x1, y1] = place(p.to);
      if (u < 0) { if (p.from[1] >= 0) show(v, p.what, 0, true, k, x0, y0); continue; }
      if (u < 1) show(v, p.what, 360*u*(i%2 ? 1 : -1), false, k, x0+(x1-x0)*both(u), y0+(y1-y0)*out(u));
      burst(v, (v.t-p.t0-UP.ms*.9)/170, 60+i, 4, x1, y1, 7*c, 5*c, [I.lamp, I.gold]);
    }
    this.hung = this.hung.filter(p => v.t < p.t0+UP.ms+170);
  }
  override before(v: View, home: number, y: number, height: number) {
    super.before(v, home, y, height);
    this.pieces(v, home, y, height);
  }

  /** The gold comes off him piece by piece; a small old man in his shirt stands there, sits down in it, and his crown rolls away. */
  override fallen(v: Hall, stands: Stands, front: boolean) {
    const f = this.fell;
    if (f === null || !front) return;
    const e = v.t-f.t0, on = Math.ceil(this.wearing(f.t0)*(1-part(e, ...FALL.gold))), k = Math.round(f.height/v.unit)/tallOf(f.art), c = k*v.unit, steps = this.dims(v.t), bare = e >= FALL.crown[0];
    stands(`${plain(f.art)}+gold${on}${bare ? "bare" : ""}`, f.height, "idle", poseAt(SITS, clamp(e/FALL.all), 0, STILL), f.x, f.y, steps === 0 ? 0 : `eyes-${steps}`, f.y);
    this.pieces(v, f.x, f.y, f.height);
    burst(v, part(e, FALL.sits, FALL.sits+380), 71, 26, f.x, f.y+c, 46*c, 14*c, [I.gold, I.lamp, I.crown]);
    if (!bare) return;
    const u = part(e, ...FALL.crown), drop = fall(part(u, 0, .3)), hop = Math.sin(Math.PI*part(u, .3, .55)), rolls = out(part(u, .3, 1));
    show(v, "crown", 90*drop+360*rolls, u === 1, k, f.x-(8+9*drop+20*rolls)*c, f.y-(27*(1-drop)+5*hop-(u === 1 ? 1 : 0)+(u === 1 ? 0 : 4))*c);
  }
}
