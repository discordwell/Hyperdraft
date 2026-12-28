import type * as THREE from 'three';
import { step } from '../big/forge.ts';

// For those who throw something at the Beast from where they stand in the row (2026-12-26): when each throw lands, and how far away he is.
const { min, max } = Math;

/** How long before it lands the stage has the first of them set out (packages/shell/src/stage/weight.ts `ACT_LEAD`), in seconds. */
const SETS_OUT = .105;
/**
 * When each throw of one who throws from his place lands. The stage tells such a blow by next to nothing: about a tenth as the first is on
 * its way, and .45 without a break from the moment the second lands till one more could have after the last (read off the page, 2026-12-26).
 * So the first is known by its setting out, the second by its landing, and the rest are counted from there for as long as he is held in it.
 */
export class Throws {
  /** How many have landed or are on their way, and seconds since the last of them landed, below 0 before it. */
  many = 0;
  since = 9;
  private apart: number; private off = 9; private kept = false;
  private readonly usual: number; private readonly from: number; private readonly to: number;
  /** `usual`: seconds from one that lands to the next; `from`, `to`: from when till when before it lands his arm goes out for the first, which is sooner the longer what he throws is on its way. */
  constructor(usual: number, from = .075, to = -.005) { this.apart = this.usual = usual; this.from = -from; this.to = -to; }
  at(blow: number, dt: number): void {
    this.since += dt;
    this.off = blow > .02 ? 0 : this.off + dt;
    if (blow > .02 && this.many === 0) { this.many = 1; this.since = -SETS_OUT; this.kept = false; this.apart = this.usual; }
    if (this.many === 0) return;
    if (blow > .4 && !this.kept) { this.kept = true; if (this.since > .06) { this.apart = max(.1, min(.34, this.since)); this.many++; this.since = 0; } }
    else if (blow > .4 && this.since >= this.apart) { this.since -= this.apart; this.many++; }
    if (this.off > .25) this.many = 0;
  }
  /** How far his arm is out, 1 as one lands; it is drawn halfway back for the next. */
  get out(): number {
    if (this.many === 0) return 0;
    const back = step(.055, .115, this.since), next = this.kept ? step(this.apart - .055, this.apart, this.since) : 0;
    return max(step(this.from, this.to, this.since) * (1 - back), next);
  }
  /** How far he is in it at all. */
  get goes(): number { return this.many === 0 ? 0 : (this.many === 1 ? step(-SETS_OUT, -.05, this.since) : 1) * (1 - step(.30, .55, this.since)); }
}

/** The Beast in the room `body` stands in, or null where he is not. For the moment a throw sets out: it looks through the room. */
function him(body: THREE.Object3D): THREE.Object3D | null {
  let room = body; while (room.parent !== null) room = room.parent;
  let is: THREE.Object3D | null = null; room.traverse(o => { if (is === null && (o.name === 'hero' || o.name.startsWith('hero/'))) is = o; });
  return is;
}
/** How far before one who throws the Beast stands, in the figure's own measure, less `front`, what there is of the Beast before his middle; `none` where there is no Beast. */
export function toHim(body: THREE.Object3D, front: number, none: number): number {
  const is = him(body);
  if (is === null) return none;
  const { elements: b } = body.matrixWorld, { elements: a } = is.matrixWorld;
  return max(none * .6, (b[12]! - a[12]!) / (Math.hypot(b[4]!, b[5]!, b[6]!) || 1) - front);
}
/** Puts `at` before the Beast's chest, in the room's own measure; false where there is no Beast. */
export function onHim(body: THREE.Object3D, at: THREE.Vector3): boolean {
  const is = him(body);
  if (is === null) return false;
  const { elements: a } = is.matrixWorld, tall = Math.hypot(a[4]!, a[5]!, a[6]!);
  at.set(a[12]! + .04 * tall, a[13]! - .02 * tall, a[14]! + .5 * tall);
  return true;
}
