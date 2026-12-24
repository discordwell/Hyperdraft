// The King's head, as every figure of him has it: behind his men (cast.ts), at the window of his house (walker.ts), and over
// his gold (gilded.ts).

import { INK as I } from "../skin.tsx";
import type { Model } from "./voxels.ts";

/** His crown: on his head, and off it (king.ts). */
export function crown(m: Model) {
  m.add(I.crown, 0,0,0, 16,3,12, "steel");
  for (let i = 0; i < 4; i++) m.add(I.crown, i*4,3,0, 3,i%2 ? 5 : 3,4, "steel");
  m.add(I.rootsMetal, 5,1,-1, 3,4,2, "glass");
}

/** His head from its chin up, 14 wide, his beard hanging under it. `bare`: his crown is off; `shut`: his eyes are. */
export function kingsHead(m: Model, { bare = false, shut = false }: { readonly bare?: boolean; readonly shut?: boolean } = {}) {
  const b = m.add.bind(m);
  b(I.slateDeep, -1,0,0, 14,11,10, "rock");
  b(I.slate, 0,0,-1, 11,8,2, "rock");
  if (bare) b(I.greyHair, -1,9,0, 14,3,10, "hide");
  else m.joint(-2,9,-1, () => crown(m));
  for (let j = 0; j < 5; j++) b(I.beard, j*2,-4-(j%3)*2,-2, 2,7+(j%3)*2,4, "hide", j%2 ? -2 : 0);
  b(I.slateDeep, -1,6,-2, 13,2,4);
  b(I.coal, 0,3,-2, 10,3,1);
  b(I.iron, 4,2,-3, 2,4,3);
  for (const x of [0, 7]) {
    if (shut) b(I.key, x,4,-3, 3,1,1);
    else b(I.gold, x,4,-3, 2,2,1, "glass");
  }
}

/** The same head in fewer cells, 9 wide about its middle, for where it is seen small: each of its features is a whole cell or two. */
export function kingsFace(m: Model, { shut = false }: { readonly shut?: boolean } = {}) {
  const b = m.add.bind(m);
  b(I.slateDeep, -4.5,0,0, 9,8,6, "rock");
  b(I.slate, -4.5,0,-1, 8,7,1, "rock");
  b(I.crown, -5.5,7,-1.6, 11,2,8, "steel");
  for (let i = 0; i < 4; i++) b(I.crown, -5.5+i*3,9,-1.6, 2,i%2 ? 3 : 2,3, "steel");
  b(I.rootsMetal, -2,7,-2.4, 2,2,1, "glass");
  for (let j = 0; j < 4; j++) b(I.beard, -4+j*2,j%2 ? -4 : -2,-2, 2,j%2 ? 6 : 4,2, "hide", j%2 ? -1 : 0);
  b(I.coal, -4.5,3,-1.6, 8,3,1);
  for (const x of [-4, 1]) b(shut ? I.slate : I.gold, x,3.2,-2.4, 2,shut ? 1 : 2,1, "hide");
  b(I.iron, -1.4,2,-2.6, 2,3,1.6, "steel");
}
