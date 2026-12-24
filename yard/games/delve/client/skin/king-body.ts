// The King behind his men, from his crown to the hem of his mantle (king.ts has all he does with it).

import { INK as I } from "../skin.tsx";
import { about, type Stance } from "./joints.ts";
import { kingsHead } from "./kings-head.ts";
import { load } from "./taken.ts";
import { tool } from "./tools.ts";
import type { Model } from "./voxels.ts";

/** How far (degrees) out from his side he holds his staff. */
const AWAY = 62;
/** Tall, in a mantle that goes out to the floor, his staff held away from him. `empty`: it is out of his hand. */
export function king(m: Model, s: Stance, empty: boolean) {
  const hip = 13-s.low, neck = hip+20, b = m.add.bind(m), laden = s.doing.startsWith("laden");
  [0, 10].forEach((x, i) => about(m, x+3,hip, i ? -s.stride : s.stride, () => {
    b(I.trouser, x,2,1, 6,Math.max(1, hip-2),6, "weave");
    b(I.peat, x-1,0,-2, 7,4,10, "hide");
    b(I.crown, x-1,3,-2, 7,1,10, "steel");
    b(I.coal, x-1,0,-2, 7,1,10);
  }));
  about(m, 8,hip, s.tilt, () => {
    // His mantle, wider at each step down: it lies on the floor as his knees give.
    const drape = (ink: string, x: number, y: number, z: number, w: number, h: number, d: number) => { const foot = Math.max(1, y-s.low); b(ink, x,foot,z, w,Math.max(1, y+h-s.low-foot),d, "weave"); };
    drape(I.mantle, -8,1,6, 28,7,5);
    drape(I.mantle, -5,8,6, 24,8,5);
    drape(I.mantle, -2,16,6, 20,18,5);
    b(I.crown, -8.4,1,5.4, 29,2,6, "steel");
    drape(I.mantleDeep, 0,6,0, 16,9,8);
    b(I.mantleDeep, 0,hip+2,0, 16,18,8, "weave");
    b(I.crown, -.4,Math.max(1, hip-7),-.4, 17,1.6,9, "steel");
    b(I.peat, -.6,hip+3,-.8, 17,2.4,9.4, "hide");
    b(I.crown, 6,hip+3,-1.6, 4,3,1, "steel");
    // The fur on his shoulders.
    b(I.furPale, -5,neck-6,-1, 26,5,11, "hide");
    b(I.furPale, -2,neck-2,1, 20,2,8, "hide");
    for (const [x,z] of [[-3,-1.4],[15,-1.4],[18.4,-1.4],[21,4]] as const) b(I.mane, x,neck-4,z, 1.4,2.4,1, "hide");
    about(m, 19,neck-4, s.arm-AWAY, () => {
      b(I.mantleDeep, 17,neck-18,1, 5,14,6, "weave");
      b(I.crown, 16.6,neck-18,.6, 6,1.6,7, "steel");
      b(I.slate, 17,neck-21,1, 5,4,5, "rock");
      if (!empty) m.joint(18.6,neck-20,-1, () => about(m, 1,0, s.wrist+AWAY, () => tool(m, "royal")));
    });
    m.joint(1+s.reach,neck,0, () => about(m, 6,0, s.nod-s.tilt*.6, () => kingsHead(m, { bare: s.doing === "bare", shut: s.hit || s.down })));
    if (laden) m.joint(-17,hip-3,-9, () => load(m, s.doing));
    about(m, -1,neck-3, laden ? 48 : s.arm, () => {
      b(I.mantleDeep, -4,neck-16,-3, 5,13,6, "weave");
      b(I.crown, -4.4,neck-16,-3.4, 6,1.6,7, "steel");
      b(I.slate, -4+s.hand+s.reach,neck-19+s.rise,-3, 5,4,5, "rock");
    });
  });
}
