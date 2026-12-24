// What of a body is a cloth that somebody dyed, where its file has it in one mesh with his skin and his armour: the shell
// dyes the corners that say so (its cinema/figure/copy.ts, `cloth`), and the file is left as it was made. A Greedygut's
// bib is the Cook's red, by which he is told from Nibs, who is of his kind and nobody's man.

import type { Object3D } from 'three';
import { BufferAttribute, Mesh } from 'three';

/** An outline as he is seen from his front, in the file's own lengths. */
export type Outline = readonly (readonly [x: number, y: number])[];

/** The cloth is what stands furthest out before him there: so much of the depth, asked in squares so wide. */
const THICK = .13, SQUARE = .05;

function within(all: Outline, x: number, y: number): boolean {
  let is = false;
  for (let i = 0, j = all.length-1; i < all.length; j = i++) {
    const [ax, ay] = all[i]!, [bx, by] = all[j]!;
    if (ay > y !== by > y && x < (bx-ax)*(y-ay)/(by-ay)+ax) is = !is;
  }
  return is;
}

/** Marks the corners of `mesh` that are the cloth inside of `outline`, for every one who stands in the body. */
export function marksCloth(body: Object3D, mesh: string, outline: Outline): void {
  const it = body.getObjectByName(mesh);
  if (!(it instanceof Mesh)) return;
  const at = it.geometry.getAttribute('position'), front = new Map<string, number>(), inside: (string | null)[] = [];
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), square = within(outline, x, y) ? `${Math.floor(x/SQUARE)} ${Math.floor(y/SQUARE)}` : null;
    inside.push(square);
    if (square !== null) front.set(square, Math.max(front.get(square) ?? -Infinity, at.getZ(i)));
  }
  it.geometry.setAttribute('cloth', new BufferAttribute(Float32Array.from(inside, (square, i) => square !== null && at.getZ(i) > front.get(square)!-THICK ? 1 : 0), 1));
}
