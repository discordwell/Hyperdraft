// Loose Specimens: the Collector had one small daemon of each god behind glass, and the glass is broken. They still stand on
// the little round bases they were shown on, a brass label in front, and take those along wherever they go. The owner, 28 and
// 31 December 2026: nobody has a base in this game but what stands in his collection.

import * as T from 'three';
import type { Cast } from '../../../../../packages/shell/src/cinema/scene.tsx';
import { fileOf } from './files.ts';
import { CASE_THINGS } from './house-cuts.ts';
import { pane } from './pane.ts';

/** The place they stand in (../../spots.ts). */
export const SPECIMENS = 'empty';
/** How wide a base is and how high the sand on it lies, in the heights of whoever stands on it; and his label. */
const BASE = { wide: .66, sand: .062 } as const, LABEL = { wide: .15, high: .07 } as const;
/** What is left of their case, where across the stage it lies and how wide each piece is, in heights of the stage. */
const SHARDS: readonly (readonly [across: number, wide: number, turn: number])[] = [[.47, .13, .1], [.63, .09, 2.9], [.82, .15, -.2], [.94, .1, 3.3]];

export const specimenPictures = (): readonly string[] => { const url = fileOf('case-things'); return url === null ? [] : [url]; };
const thing = (cut: keyof typeof CASE_THINGS.cuts, order: number) => { const p = pane(specimenPictures()[0]!, CASE_THINGS); p.uniforms.grounded.value = 0; p.mesh.renderOrder = order; p.show(cut); return p; };
/** As wide and as high as it is asked to be. */
const fits = (cut: keyof typeof CASE_THINGS.cuts, wide: number, high: number): { readonly wide: number; readonly high: number } => { const [, , w, h] = CASE_THINGS.cuts[cut]; return { wide: wide*CASE_THINGS.unit/w, high: high*CASE_THINGS.unit/h }; };

/** One of them on his base: it is under his feet in everything he does. */
export function onBase(cast: Cast): Cast {
  const stands = cast.root.children[0];
  if (stands === undefined || specimenPictures().length === 0) return cast;
  const base = thing('base', -.4), label = thing('label', -.3);
  const [, , w, h] = CASE_THINGS.cuts.base;
  base.show('base', { ...fits('base', BASE.wide, BASE.wide*h/w), at: [0, -BASE.sand] });
  label.show('label', { ...fits('label', LABEL.wide, LABEL.high), at: [-.02, -BASE.sand-.006] });
  label.mesh.position.z = .001; stands.add(base.mesh, label.mesh); stands.position.y += BASE.sand*stands.scale.y;
  return cast;
}

/** What is left of the glass, on the floor. */
export function shards(floor: number): { readonly root: T.Object3D; fit(wide: number): void } {
  const root = new T.Group(), near = 5-2.1;
  const all = specimenPictures().length === 0 ? [] : SHARDS.map(([x, wide, turn], i) => { const p = thing('shard', 9+i*.1), [, , w, h] = CASE_THINGS.cuts.shard, k = wide*near*CASE_THINGS.unit/w; p.show('shard', { turn: 0, flip: turn > 1 }); p.mesh.scale.setScalar(k); p.mesh.position.set(0, (.5-floor)*near-.01*k*h/CASE_THINGS.unit, 2.1); root.add(p.mesh); return { p, x }; });
  return { root, fit(a) { for (const { p, x } of all) p.mesh.position.x = (x-.5)*a*near; } };
}
