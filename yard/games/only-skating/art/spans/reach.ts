// How far a foe whose body is out of a file (client/bodies.ts) reaches either side of his feet as he stands and breathes, in
// shares of his height as the layout has it: off the file, all of him but the hundredth part that lies furthest out (a
// feeler, a muzzle, the end of a pole), which may lie over whoever stands next to him.

import { Vector3 } from "three";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { stand } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { Body } from "../../client/bodies.ts";
import { BODIES, STRIKES, WHOSE } from "../../client/bodies.ts";
import { DRAWN_SHARE } from "../../client/shape.tsx";

export type Reach = { readonly left: number; readonly right: number };
/** Every foe with a body of his own; not her, whom the figure drawn in code poses. */
export const FOES: readonly string[] = Object.entries(WHOSE).flatMap(([foe, as]) => ("posed" in BODIES[as!.body] ? [] : [foe]));

/** How he is turned to the one who plays, degrees (client/skin/theatre.tsx). */
const TURN = -33;
export function reachOf(foe: string, figure: Figure): Reach {
  const as = WHOSE[foe]!, body: Body = BODIES[as.body];
  if (body.posed) throw new Error(`${foe} is posed by another figure`);
  // Those of a kind stand a little differently, one after another: what they take between them.
  const each = [0, 1, 2, 3].map(() => {
    const cast = stand(figure, { height: as.tall / DRAWN_SHARE, ground: 0, turn: TURN, falls: body.falls, goes: body.goes, strikes: STRIKES, looks: body.looks, without: as.without, swells: as.swells });
    cast.animate(1.6, 0, 0, null, { struck: null, walked: null });
    settle(cast.root);
    const at = new Vector3(), xs = meshesOf(cast.root).flatMap((mesh) => Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => cornerOf(mesh, i, at).x)).sort((a, b) => a - b), out = Math.floor(xs.length / 100);
    return [-xs[out]!, xs.at(-1 - out)!] as const;
  });
  const [left, right] = [0, 1].map((side) => each.reduce((sum, x) => sum + Math.max(0, x[side]!), 0) / each.length) as [number, number];
  const share = (x: number): number => Math.round(x * DRAWN_SHARE * 100) / 100;
  return { left: share(left), right: share(right) };
}
