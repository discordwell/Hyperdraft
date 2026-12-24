// The pot a Greedygut wears for a helmet, down over his brow: the kitchen's, and the first thing seen of him at the size he
// has on a phone's map. Regression (played by somebody new at 844 by 390, 2026-12-24): one page after a bald giant with a
// red scarf had said "I'm not going to eat you", the same bald giant with a red bib stood on five stops of the map, and he
// was taken for Nibs. It is hung on the bone of his head, so it goes with him in the fight and in every picture of him.

import * as T from 'three';
import { soot } from './materials.ts';

/** In his file's lengths, he 2.4 high: how wide the pot is at its mouth and its bottom, how high, its iron, its lip; where its mouth's middle is on him, and how far it is tipped to the front and to the side, degrees. */
const POT = { mouth: .372, bottom: .335, high: .4, thick: .02, lip: .03, at: [-.135, 2.135, -.035], tips: [13, 0, 5] } as const;
/** Its two ears stand out so far, and are of wire so thick. */
const EAR = { r: .085, wire: .024, low: .17 } as const;
const IRON = 0x6d7886;

/** Hung on `body`'s head, where it has one. */
export function wearsPot(body: T.Object3D): void {
  const head = body.getObjectByName('crown');
  if (head === undefined) return;
  const { mouth, bottom, high, thick, lip } = POT, round = .09;
  // Upside down: from the middle of its bottom, over the edge, down to the lip and up inside.
  const wall: [number, number][] = [[0, high], [bottom-round, high], [bottom-round*.35, high-round*.18], [bottom, high-round], [mouth-.012, lip*1.6], [mouth+lip*.7, lip*1.3], [mouth+lip, lip*.5], [mouth+lip*.7, -lip*.1], [mouth, 0], [mouth-thick, lip], [bottom-thick, high-round], [0, high-thick]];
  const grain = soot().clone();
  grain.repeat.set(3, 1.4);
  const iron = new T.MeshStandardMaterial({ color: IRON, metalness: .55, roughness: .62, map: grain, roughnessMap: grain, bumpMap: grain, bumpScale: 1.6, side: T.DoubleSide });
  const pot = new T.Group(), part = (shape: T.BufferGeometry): T.Mesh => {
    const mesh = new T.Mesh(shape, iron);
    // What stands on him is no cloth of his, and takes no dye (the shell's cinema/figure/copy.ts, by its name).
    mesh.name = 'head-pot';
    mesh.castShadow = mesh.receiveShadow = true;
    pot.add(mesh);
    return mesh;
  };
  part(new T.LatheGeometry(wall.map(([x, y]) => new T.Vector2(x, y)), 40));
  for (const side of [-1, 1]) {
    const ear = part(new T.TorusGeometry(EAR.r, EAR.wire, 8, 20, Math.PI));
    ear.rotation.set(Math.PI/2, 0, side*-Math.PI/2);
    ear.position.set(side*(mouth-.02), EAR.low, 0);
  }
  body.updateWorldMatrix(true, true);
  pot.position.set(...POT.at);
  pot.rotation.set(...(POT.tips.map(d => d*Math.PI/180) as [number, number, number]));
  body.add(pot);
  pot.updateWorldMatrix(true, true);
  head.attach(pot);
}
