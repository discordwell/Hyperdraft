// The King's head, as every figure of him has it: behind his men (king-body.ts), at the window of his house (walker.ts),
// and over his gold (gilded.ts). As asked, 2026-12-24: "The King is one person everywhere: his crown with three points,
// the beard and the staff".

import { INK as I } from "../skin.tsx";
import { about } from "./joints.ts";
import type { Model } from "./voxels.ts";

/** His crown: a band, and three points that stand well apart, the outer ones leaning out. On his head, and off it (king.ts). */
export function crown(m: Model) {
  const b = m.add.bind(m);
  b(I.crown, 0,0,0, 17,4,12, "steel");
  b(I.gold, -.4,0,-.4, 18,1.2,13, "steel");
  for (const [x, z, high, leans] of [[-.6,0,12,-16],[6.6,3,15,0],[13.6,5,12,17]] as const) about(m, x+1.8,4, leans, () => {
    b(I.crown, x,3,z, 4,high*.6,3.6, "steel");
    b(I.crown, x+.9,3+high*.5,z+.6, 2.6,high*.5,2.4, "steel");
    b(I.gold, x+.5,2+high,z+.2, 3.4,3.2,3.2, "glass");
  });
  b(I.rootsMetal, 6.4,.6,-1.4, 4,4,2, "glass");
}

/** The locks of his beard, from the far one to the near: left edge, width, top and foot from his chin, and how far before him. */
const LOCKS = [[7.4,3.6,2,-6,-3.4],[3.6,3.8,2,-11,-4],[-.2,3.8,2,-16,-4.6],[-4,3.8,1,-20,-5.2],[-7.6,3.6,-5,-23,-5.6],[-10.8,3.2,-12,-25,-5.8]] as const;
/** His head from its chin up, 14 wide, and his beard: out before him like a ship's bow, and down to his belt. `bare`: his crown is off; `shut`: his eyes are. */
export function kingsHead(m: Model, { bare = false, shut = false }: { readonly bare?: boolean; readonly shut?: boolean } = {}) {
  const b = m.add.bind(m);
  b(I.slateDeep, -1,0,0, 14,11,10, "rock");
  b(I.slate, 0,0,-1.4, 11,8,2, "rock");
  if (bare) b(I.greyHair, -1.4,9,0, 14.8,3,10.4, "hide");
  else m.joint(-2.4,9,-1.4, () => crown(m));
  b(I.greyHair, 11,-3,1, 4,12,9, "hide");
  b(I.slateDeep, -1.4,6,-2.4, 14,2.4,4);
  b(I.coal, 0,3,-2, 10,3,1);
  b(I.slate, 3.4,1,-4, 3,5,3, "rock", 1);
  for (const x of [0, 7]) {
    if (shut) b(I.key, x,4,-3, 3,1,1);
    else b(I.gold, x,4,-3, 2.4,2,1, "glass");
  }
  LOCKS.forEach(([x, w, top, foot, z], i) => {
    b(I.beard, x,foot,z, w,top-foot,5, "hide", i%2 ? 0 : -1);
    b(I.paper, x+.5,foot-1.6,z+.6, w-1,2,3.4, "hide");
  });
  b(I.beard, -4,1,-4.6, 15,2.6,4, "hide", 1);
}

/** The same head in fewer cells, 9 wide about its middle, for where it is seen small: each of its features is a whole cell or two. */
export function kingsFace(m: Model, { shut = false }: { readonly shut?: boolean } = {}) {
  const b = m.add.bind(m);
  b(I.slateDeep, -4.5,0,0, 9,8,6, "rock");
  b(I.slate, -4.5,0,-1, 8,7,1, "rock");
  b(I.crown, -5.5,7,-1.6, 11,2,8, "steel");
  for (const [x, high] of [[-5.5,4],[-1,6],[3.5,4]] as const) b(I.crown, x,9,-1.6, 2,high,3, "steel");
  b(I.rootsMetal, -1,7,-2.4, 2,2,1, "glass");
  for (const [x, top, foot] of [[2,1,-3],[0,1,-5],[-2,1,-8],[-4,1,-10],[-6,-3,-11]] as const) b(I.beard, x,foot,-2.4, 2,top-foot,2, "hide", x%4 ? 0 : -1);
  b(I.coal, -4.5,3,-1.6, 8,3,1);
  for (const x of [-4, 1]) b(shut ? I.slate : I.gold, x,3.2,-2.4, 2,shut ? 1 : 2,1, "hide");
  b(I.slate, -1.4,2,-2.6, 2,3,1.6, "rock", 1);
}
