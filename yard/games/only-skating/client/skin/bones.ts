import * as T from 'three';
import { P } from './palette.ts';
import { both, egg, rod, plate, group, type Pt } from './materials.ts';

const alloy = P.tomb, enamel = P.rubbed;
function spar(p: T.Object3D, a: Pt, b: Pt, r: number) {
  rod(p, alloy, a, b, r, r*.71, 8);
  egg(p, alloy, ...a, r*1.4, r*1.34, r*1.45);
  rod(p, enamel, [a[0], a[1], a[2]+r*.84], [b[0], b[1], b[2]+r*.6], r*.29, r*.21, 6);
}

export function skeletalLimb(p: T.Group, arm: boolean, lower: boolean) {
  const g = group(p);
  const r = arm ? 1.41 : 1.84;
  egg(g, P.iron, 0, 0, 0, r*1.76);
  for (const d of both) {
    const offset = lower ? 1.47 : 1;
    spar(g, [d*offset, 1, 0], [d*offset*.72, 20, 0], d<0 ? r*.64 : r);
    rod(g, P.brass, [d*offset, 2, 0], [d*offset, 3, 0], r*1.32);
  }
  if (!arm) {
    plate(g, alloy, [[-2.6, 1], [0, -3], [2.6, 1], [1.82, 4], [0, 6], [-1.82, 4]], 2, .88);
    rod(g, enamel, [0, 4, 3], [0, 16, 1.83], .48, .23);
  }
  return g;
}
