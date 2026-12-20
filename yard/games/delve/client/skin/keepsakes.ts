import { INK as I } from "../skin.tsx";
import { construction, implement } from "./equipment.ts";
import { Model } from "./voxels.ts";

export const objects = ["keystone","horn","bucket","sack","shield","cairn","line","wall","band","hone","fleece","bell","rod","lantern"] as const;
export type KeepsakeLook = typeof objects[number];

export function keepsake(kind: KeepsakeLook) {
  const m = new Model();
  const b = m.add.bind(m);
  switch (kind) {
    case "wall": return construction("wall");
    case "cairn": return construction("stands");
    case "shield": case "horn": case "rod": return implement(kind);
    case "lantern": return implement("lamp");
    case "hone": return construction("temper");
    case "keystone":
      for (let i = 0; i < 4; i++) b(I.bluesilver,-i,4*i,0, 8+2*i,4,5);
      b(I.gold,3,3,0, 2,11,1,"steel");
      break;
    case "bucket":
      b(I.iron,0,0,0, 14,11,10,"steel");
      b(I.slate,0,2,0, 14,2,10,"steel");
      b(I.moss,0,10,0, 14,1,10,"glass");
      for (const x of [0,12]) b(I.stone,x,11,3, 2,5,2,"steel");
      b(I.wood,0,15,3, 14,2,2,"grain");
      break;
    case "sack":
      b(I.folk,0,0,0, 12,12,9,"weave");
      b(I.ash,2,12,2, 8,4,5,"weave");
      b(I.oak,1,12,1, 10,2,7,"grain");
      b(I.lamp,3,7,0, 3,3,1,"glass");
      b(I.moss,7,4,0, 3,3,1,"glass");
      break;
    case "line":
      b(I.wood,0,0,0, 3,18,3,"grain");
      for (let j = 5; j < 14; j += 3) b(I.scarf,-1,j,-1,5,2,5,"weave");
      b(I.scarf,2,12,0, 12,1,1,"weave");
      b(I.scarf,13,6,0, 1,7,1,"weave");
      b(I.stone,11,2,0, 5,5,4);
      b(I.iron,12,0,0, 3,2,3);
      break;
    case "band":
      for (const n of [0,12]) {
        b(I.bluesilver,0,n,0,16,4,5,"steel");
        b(I.bluesilver,n,4,0,4,8,5,"steel");
      }
      break;
    case "fleece":
      for (const x of [0,5,10]) b(I.furPale,x,0,0,5,10+x%3,9,"hide");
      b(I.wood,6,0,-1,3,13,10,"hide");
      break;
    case "bell":
      b(I.gold,6,0,3,3,16,3,"steel");
      for (let j = 0; j < 3; j++) b(I.iron,2*j,2+j*4,j,15-4*j,4,10-2*j,"steel");
      b(I.scarf,1,5,-1,13,4,11,"weave");
  }
  return m.project();
}
