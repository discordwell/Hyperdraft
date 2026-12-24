// Somebody who stands on a foe that is drawn in code and gives the order for its blows (bodies.ts `ABOARD`). It goes, rocks
// and falls as it does without him; he stays on his feet on it, answers for both, and comes to sit on what of it is up as it goes over.

import { Group, MathUtils, Object3D, Vector3 } from 'three';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';
import { liesAfter, type Falls } from '../../../../packages/shell/src/cinema/figure/falls.ts';
import { BOOT, DIE } from './below/names.ts';

/** Where his feet are on it, and where he will sit once it lies: two things of its own by these names, moved with it. */
export const DECK = 'deck', PERCH = 'perch';
/** From when until when of its end he is off its deck and on his way down on to that; it strikes the ground then. */
export type Goes = { readonly from: number; readonly lies: number; /** All of its end, ms. */ readonly ms: number };
/** How far he is thrown up on the way, and how high whoever sits so has his seat over his soles, in his heights. */
const TOSSED = .16, SEAT = .245;
/** Where the mouth of his trumpet is as he blows it at her, from his soles, in his heights: his blast leaves there, though it sets out as he swings it round. */
const BLOWN = { ahead: .42, up: .71 };

/** `ground`: where his soles are in his own root; `high`: how tall he is, in the same units. */
export function aboard(under: Cast, him: Cast, { ground, high, falls, goes }: { readonly ground: number; readonly high: number; readonly falls: Falls; readonly goes: Goes }): Cast {
  const place = new Group(), { root } = under, deck = root.getObjectByName(DECK)!, perch = root.getObjectByName(PERCH)!;
  him.root.position.y = -ground;
  place.add(him.root);
  root.add(place);
  const sits = liesAfter(falls), on = new Vector3(), to = new Vector3();
  const at = (it: Object3D, out: Vector3) => root.worldToLocal(it.getWorldPosition(out));
  let dead = false, blows = false;
  return {
    ...under,
    manned: true,
    tip: (out) => (blows ? place.localToWorld(out.set(-BLOWN.ahead*high, BLOWN.up*high, 0)) : null),
    animate(time, attack, hit, act, told) {
      const went = under.animate(time, attack, hit, act, told);
      dead ||= act?.name === DIE;
      const end = act?.name === DIE ? act.at : +dead, { from, lies, ms } = goes;
      root.updateWorldMatrix(true, false);
      at(deck, on);
      if (end > from) {
        const by = Math.min(1, (end-from)/(lies-from));
        at(perch, to).y -= SEAT*high;
        on.lerp(to, by*by*(3-2*by)).y += TOSSED*high*Math.sin(Math.PI*by);
      }
      place.position.copy(on);
      // He is only carried about by it, and strikes nobody he would have to go to.
      const { swing, ready } = told ?? {}, stands = { struck: null, walked: null };
      blows = !dead && swing?.with === BOOT;
      if (dead) him.animate(time, 0, end < from ? 1-MathUtils.smoothstep(end, 0, from)*.4 : 0, null, end < from ? stands : { ...stands, felled: { ms: end < lies ? sits*(end-from)/(lies-from) : sits+(end-lies)*ms, left: 1 } });
      else him.animate(time, 0, swing ? 0 : hit, null, { ...stands, ...(ready === undefined ? {} : { ready }), ...(swing === undefined ? {} : { swing: { ...swing, went: 0, gone: 0 } }) });
      return went;
    },
  };
}
