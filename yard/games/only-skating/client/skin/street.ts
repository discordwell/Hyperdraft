import type { Object3D } from 'three';

/**
 * The street goes by under her as she pushes off to ride on: what is near by more than what is far, as she leans into it,
 * and it is back where it was while they come for her. The stage draws her and the place in turn, so her push is told
 * here by the one and read by the other.
 */
const GOES = { far: .2, ms: 230, back: 760 } as const;
let pushed: number | null = null;
/** She has pushed off: when, in stage ms, as her move began. */
export const pushesOffAt = (began: number): void => { pushed = began; };

/** How far of its way the street is, `ms` after her push. */
export function goneBy(ms: number): number {
  if (ms <= 0 || ms >= GOES.ms+GOES.back) return 0;
  const out = Math.min(1, ms/GOES.ms), home = Math.max(0, ms-GOES.ms)/GOES.back;
  return (1-(1-out)**2)*(1-home*home*(3-2*home));
}

type World = { readonly root: Object3D; animate(time: number, ...says: never[]): void };
/** The place, with her push in it. */
export function withStreet<W extends World>(world: W): W {
  const rest = world.root.position.x;
  return { ...world, animate(time: number, ...says: never[]): void {
    world.animate(time, ...says);
    world.root.position.x = rest-(pushed === null || time === 0 ? 0 : GOES.far*goneBy(time*1000-pushed));
  } };
}
