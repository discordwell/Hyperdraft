// The big ones that are iron, stone and brass (skin/big/forge.ts `upright`): the stage squeezes and shrinks whoever goes over it, and of
// the two they take the second alone.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeCast } from "../skin/cast.ts";

/** Where the stage has the middle of a figure over its feet, and how large it draws it, as shares of its height (packages/shell/src/cinema/stage.tsx). */
const MIDDLE = 0.53, UNIT = 0.92;
/** One of them on the stage, a height of 1 its own in the end, drawn `grow` times that on its way there and squeezed flatter by `squeeze`: how large it is, and how far over the floor it stands. */
function drawn(key: string, grow: number, squeeze: number): { readonly tall: number; readonly wide: number; readonly foot: number } {
  const { root, animate } = makeCast(key), group = new THREE.Group(), bob = new THREE.Group(), wide = (1 + 0.6 * squeeze) * grow, tall = (1 - squeeze) * grow;
  group.add(bob.add(root));
  animate(1, 0, 0);
  group.position.y = MIDDLE * tall;
  group.scale.set(UNIT * wide, UNIT * tall, UNIT);
  group.updateMatrixWorld(true);
  // Its own up and its own right as they are seen, for each of them stands turned a little.
  const e = root.children[0]!.children[0]!.matrixWorld.elements;
  return { tall: e[5]!, wide: e[0]!, foot: e[13]! };
}

// Regression (filmed, 2026-12-25): driven into a cage lower than they are, they were a third of their size within one picture and hung 85 to 125 px over the floor until they were in.
describe("one that is too heavy to be squeezed", () => {
  it("keeps the size the stage has it at, and its feet on the floor", () => {
    for (const key of ["enemy/beast_scp_173", "enemy/beast_a2_scp_914", "enemy/beast_a3_scp_079"]) for (const [grow, squeeze] of [[1.4, 0], [1.9, 0.12], [1, -0.08]] as const) {
      const rests = drawn(key, 1, 0);
      const now = drawn(key, grow, squeeze);
      expect(now.tall / rests.tall, `${key} ${grow} times, squeezed ${squeeze}: tall`).toBeCloseTo(grow, 3);
      expect(now.wide / rests.wide, `${key} ${grow} times, squeezed ${squeeze}: wide`).toBeCloseTo(grow, 3);
      // The foot of the picture grows with it, as everybody's does.
      expect(now.foot, `${key} ${grow} times, squeezed ${squeeze}`).toBeCloseTo(rests.foot * grow, 3);
    }
  });
});
