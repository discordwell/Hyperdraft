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

/** His head from its chin up, 14 wide, his beard hanging under it. `bare`: his crown is off; `shut`: his eyes are; `wide`: they are larger, for a head drawn small. */
export function kingsHead(m: Model, { bare = false, shut = false, wide = false }: { readonly bare?: boolean; readonly shut?: boolean; readonly wide?: boolean } = {}) {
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
    else b(I.gold, x,wide ? 3 : 4,-3, wide ? 3 : 2,wide ? 3 : 2,1, "glass");
  }
}
