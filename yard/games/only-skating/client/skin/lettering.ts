// Where words stand on a set, so that nothing is chalked over them (chalk.ts): every hand that writes on one says so here.

import * as T from 'three';

const NAME = 'lettering';
/** Words in this space, `w` wide and `h` high about a point: nothing is drawn by it. */
export function lettered(p: T.Object3D, x: number, y: number, z: number, w: number, h: number): void {
  const o = new T.Object3D(); o.name = NAME; o.position.set(x, y, z); o.scale.set(w/2, h/2, 1); p.add(o);
}
/** The four corners of all that is written there to be read, in the world. */
export function writing(root: T.Object3D): T.Vector3[][] {
  const all: T.Vector3[][] = [];
  root.traverseVisible((o) => { if (o.name === NAME) all.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new T.Vector3(x, y, 0).applyMatrix4(o.matrixWorld))); });
  return all;
}
