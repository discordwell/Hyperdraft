// What the King and his men carry off her course.

import { INK as I } from "../skin.tsx";
import type { Model } from "./voxels.ts";

/** What is carried off her course (`laden`, `laden-card`, `laden-block`), its lower left corner at the joint: the block, and on it her card, its face to her; or the one of them. */
export function load(m: Model, doing: string) {
  if (!doing.startsWith("laden")) return;
  const b = m.add.bind(m);
  if (doing !== "laden-card") b(I.stone, 0,0,0, 13,8,10, "rock");
  if (doing !== "laden-block") m.joint(0,doing === "laden" ? 8 : 3,0, () => {
    b(I.paper, 0,0,2, 12,16,2, "weave");
    b(I.slateLight, 0,0,4, 12,16,1, "bed", -2);
    b(I.azure, 1,6,1.4, 10,6,1, "glass");
    b(I.coat, 4,6,1, 4,4,1);
    b(I.text, 1,13.4,1.4, 7,1.2,1);
    b(I.text, 3,2.6,1.4, 6,1.2,1);
  });
}
