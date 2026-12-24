// How three bosses come to their fight (2026-12-24, as asked: they slid in as standing pictures): the Badger up out of the
// earth, the Toad in two hops, and the Geode rolls. None of them takes longer than their walk did, the turn goes on under it
// as it did, and a press has them stand.

import { Boss, both, fall, out, part, type Thrown } from "./boss.ts";
import { HAFT } from "./geode.ts";
import { STILL, type Blow } from "./foes.ts";
import { poseAt, type Motion } from "./motions.ts";

/** He is in his place and still (ms after he set out), and his plate is there. */
export const COMES = { ms: 860, plate: 440 } as const;
const at = (ms: number) => ms/COMES.ms;

/** The Badger: the ground breaks up and is thrown off him, he is out of it, comes down on his forepaws, and the hole closes under him. */
export const DIGS_UP = { breaks: 90, out: 380, paws: 540, closes: 760 } as const;
const REARS: Motion<Blow> = { keys: [
  [0, { tilt: 44, nod: 26, arm: 70 }], [at(250), { tilt: 40, nod: 30, arm: 110, stride: 20, jaw: 5 }, out], [at(390), { tilt: 24, nod: 14, arm: 60, stride: 10, up: 3 }],
  [at(DIGS_UP.paws), { tilt: -5, nod: -16, arm: -8, low: 3, jaw: 2, stride: 0, up: 0 }, fall], [at(680), { tilt: 3, nod: 8, low: 0, arm: 0, jaw: 1 }], [1, STILL],
] };
export const digsUp = (e: number): { readonly body: Blow; readonly under: number; readonly open: number } => ({
  body: poseAt(REARS, at(e), 0, STILL), under: 1-out(part(e, DIGS_UP.breaks, DIGS_UP.out)), open: e < DIGS_UP.paws ? part(e, 0, DIGS_UP.breaks) : 1-part(e, DIGS_UP.paws, DIGS_UP.closes),
});

/** The Toad: when each hop leaves the ground and is down on it, how much of the way (1 to 0) it has to go before and after it, and how high it goes, in cells: at 1728 by 934 the picture ends some eight cells over its head as it stands. */
export const HOPS = [{ from: -40, lands: 290, far: [1, .46], high: 7 }, { from: 370, lands: 670, far: [.46, 0], high: 8 }] as const;
const HOPPING: Motion<Blow> = { keys: [
  [0, { stride: 40, tilt: 6 }], [at(180), { stride: 20, tilt: -4 }], [at(290), { stride: -10, tilt: -9, low: 0 }, fall], [at(330), { low: 6, tilt: -3, nod: -8, stride: 0, jaw: 3 }, out], [at(370), { low: 4, tilt: 1 }],
  [at(440), { low: 0, stride: 46, tilt: 3, nod: 0, jaw: 0 }, out], [at(560), { stride: 22, tilt: -3 }], [at(670), { stride: -12, tilt: -10 }, fall], [at(715), { low: 7, tilt: -3, nod: -10, stride: 0, jaw: 4 }, out], [at(790), { low: -1, tilt: 1, nod: 3, jaw: 0 }], [1, STILL],
] };
export function hopsIn(e: number): { readonly body: Blow; readonly far: number } {
  const [one, two] = HOPS, h = e < one.lands ? one : two, u = part(e, h.from, h.lands);
  return { body: { ...poseAt(HOPPING, at(e), 0, STILL), up: h.high*4*u*(1-u) }, far: h.far[0]+(h.far[1]-h.far[0])*u };
}

/** The Geode rolls: it goes up over the haft that hangs out of its flank, and tips down off it on the stones it lies on. Then its lid comes open on its ore. */
export const ROLLS = { over: 470, down: 640, rocks: 760, opens: 690 } as const;
/** For every degree it turns it goes so far, in cells. */
const ROUND = 25*Math.PI/180;
export function rollsIn(e: number, far: number): { readonly degrees: number; readonly far: number; readonly tilt: number } {
  const all = far/ROUND, left = Math.min(all, HAFT.at-8);
  const degrees = e < ROLLS.over ? left+(all-left)*(1-part(e, 0, ROLLS.over)**.9) : left*(1-fall(part(e, ROLLS.over, ROLLS.down)));
  return { degrees, far: degrees*ROUND, tilt: e < ROLLS.down ? 0 : -6*Math.sin(Math.PI*2*both(part(e, ROLLS.down, COMES.ms)))*(1-part(e, ROLLS.down, COMES.ms)) };
}

/** So long (ms) a block of her course is in the air as something heavy comes down by it, and the next one goes up so much later for every cell between. */
const JOLT = { ms: 240, later: 1.5 } as const;
/** The blocks jump as it comes down at `x`, the nearest first. */
export function jolts(thrown: Map<number, Thrown>, spots: readonly number[], x: number, t0: number, high: number, unit: number, now: number) {
  for (const [i, at] of spots.entries()) {
    const s = part(now, t0+Math.abs(at-x)/unit*JOLT.later, t0+Math.abs(at-x)/unit*JOLT.later+JOLT.ms);
    if (s > 0 && s < 1) thrown.set(i, { up: high*unit*Math.sin(Math.PI*s), turn: (i%2 ? -1 : 1)*high*.7*Math.sin(Math.PI*s) });
  }
}

/** A boss that comes in so. */
export class Comer extends Boss {
  private came = -Infinity;
  protected override clear() {
    super.clear();
    this.came = -Infinity;
  }
  override comesIn(t: number) { this.came = t; }
  /** How long (ms) he has been on his way; null for one who stands. */
  protected since(now: number): number | null { return now < this.came+COMES.ms ? now-this.came : null; }
  override rises(now: number): boolean { return now < this.came+COMES.plate; }
  override moving(now: number): boolean { return super.moving(now) || this.since(now) !== null; }
}
