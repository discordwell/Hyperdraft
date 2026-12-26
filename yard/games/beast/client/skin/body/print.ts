// SCP-914's Wrong Copy (../wrong_copy.ts) in his own body: him in toner grey, laid out of true. The sheet was dragged while
// he was printed, so his eyes and his grin run off to one side and start again (2026-12-24, as his body came out of a file).
// It has no fur of its own strands: the tufts his maker modelled stand on it.

import * as THREE from "three";
import { copyOf } from "../../../../../packages/shell/src/cinema/figure/copy.ts";
import { meshesOf, type Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import { sameBuild } from "./bones.ts";

/** Where the sheet slipped: from how high on him down to where, how far he is off to the side at the first and at the last of it, all in his heights. */
const SLIPS: readonly (readonly [from: number, to: number, first: number, last: number])[] = [
  [0.912, 0.838, 0, 0.052],
  [0.838, 0.792, -0.018, -0.012],
  [0.792, 0.735, 0.022, 0.03],
  [0.6, 0.545, 0, 0.03],
  [0.2, 0.165, 0, -0.026],
];
const slipped = (high: number): number => {
  for (const [from, to, first, last] of SLIPS) if (high <= from && high > to) return first + ((from - high) / (from - to)) * (last - first);
  return 0;
};

const printed = new WeakMap<Figure, Figure>();
/** His file as the copy is stood up of: the same bones and the same picture, its shape out of true, and nothing said of fur. */
export function printOf(file: Figure): Figure {
  const had = printed.get(file);
  if (had !== undefined) return had;
  const scene = copyOf(file);
  for (const mesh of meshesOf(scene)) {
    const { attributes, index } = mesh.geometry as THREE.BufferGeometry, shape = new THREE.BufferGeometry().setIndex(index), at = attributes["position"]!, moved = new Float32Array(at.count * 3), high = new Float32Array(at.count);
    for (const [name, one] of Object.entries(attributes)) if (name !== "_fur" && name !== "furOut") shape.setAttribute(name, one);
    for (let i = 0; i < at.count; i++) {
      high[i] = (at.getY(i) - file.low) / file.tall;
      moved.set([at.getX(i) + slipped(high[i]!) * file.tall, at.getY(i), at.getZ(i)], i * 3);
    }
    shape.setAttribute("position", new THREE.BufferAttribute(moved, 3));
    shape.setAttribute("high", new THREE.BufferAttribute(high, 1));
    mesh.geometry = shape;
  }
  const figure = { ...file, scene };
  sameBuild(file, figure);
  printed.set(file, figure);
  return figure;
}
