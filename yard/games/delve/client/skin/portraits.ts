import { INK as I } from "../skin.tsx";
import { cached, Model } from "./voxels.ts";
import { tool } from "./tools.ts";

// The two shopkeepers look in toward the wares. Marl keeps his measuring
// pole. Their busts stop at the apron, just under the hand holding the tool.
export function villager(who: string, standing = false) {
  const smith = who === "smith", trader = who === "trader", tinker = who === "tinker";
  const m = new Model();
  const b = m.add.bind(m);
  const hair = smith ? I.greyHair : trader ? I.hair : tinker ? I.furDeep : I.beard;
  const cloth = smith ? I.dress : trader ? I.mantleDeep : tinker ? I.hot : I.wood;
  b(cloth,0,0,0,15,12,8,"weave");
  b(smith ? I.apron : trader ? I.pack : I.oak,1,0,-1,11,10,1,"hide");
  b(cloth,13,3,0,6,9,6,"weave");
  b(I.paperDim,13,3,-1,6,3,7,"weave");
  b(I.skin,14,0,0,4,3,4,"hide");
  b(trader ? I.amber : I.brass,0,10,-1,14,2,9,"weave");
  b(hair,0,12,0,14,13,11,"hide");
  b(I.skin,0,12,-1,11,10,2,"hide");
  b(hair,0,21,-2,5,3,2,"hide");
  b(hair,9,19,-2,3,6,3,"hide");
  for (const x of [1,7]) {
    b(I.eye,x,16,-2,3,3,1);
    b(I.key,x,16,-3,2,3,1);
    b(hair,x,20,-2,3,1,2,"hide");
  }
  b(I.furDeep,4,13,-2,3,1,1);
  if (smith) {
    b(I.iron,7,24,4,7,5,5,"hide");
    b(I.brass,7,24,4,7,1,5,"steel");
    b(I.copper,0,15,-3,4,1,1,"steel");
    b(I.copper,6,15,-3,5,1,1,"steel");
  } else if (trader) {
    b(I.scarf,-2,22,-1,18,3,13,"weave");
    b(I.dress,1,24,0,13,4,11,"weave");
    b(I.gold,12,15,0,2,3,2,"steel");
    b(I.crown,4,9,-2,3,3,1,"steel");
  } else if (tinker) {
    // His hat, and the pack on his back. On it hang the two things that hang on his rail (wayside.ts; 2026-12-24, as asked: things of his trade): a sieve for gold, and heads of tools on a wire.
    b(I.pack,-4,22,-3,22,3,16,"weave");
    b(I.pack,1,25,1,12,5,9,"weave");
    b(I.gold,1,25,0,12,2,1,"steel");
    b(I.oak,19,-2,2,11,17,8,"hide");
    b(I.scarf,18,15,1,13,5,10,"weave");
    for (const [x,y,w,h] of [[23,7,4,8],[22,8,6,6],[21,9,8,4]] as const) b(I.wood,x,y,0,w,h,2,"grain",2);
    for (const [x,y,w,h] of [[23,8,4,6],[22,9,6,4]] as const) b(I.slateDeep,x,y,-1,w,h,1,"steel",-4);
    for (const x of [23,26]) b(I.iron,x,8,-2,1,6,1,"steel");
    for (const y of [9,12]) b(I.iron,22,y,-2,6,1,1,"steel");
    for (const [x,y] of [[24,8],[24,10]] as const) b(I.gold,x,y,-2,2,1,1,"glass",2);
    b(I.ash,24.5,-5,-1,1,12,1,"steel",2);
    b(I.stone,24,3,-2,2,3,2,"steel",-3);
    for (const [x,y,w] of [[21,4,3],[26,4,3],[19,3,2],[29,3,2]] as const) b(I.iron,x,y,-2,w,1,2,"steel",1);
    b(I.stone,22,-4,-2,6,2,2,"steel",-3);
    for (const x of [20,28]) b(I.iron,x,-5,-3,2,4,3,"steel",1);
  } else {
    b(I.greyHair,0,9,-2,10,5,1,"hide");
    b(I.beard,2,7,-3,6,5,2,"hide");
    b(I.oak,-2,22,-2,18,3,14,"grain");
  }
  m.joint(-4,4,0,() => tool(m, smith ? "hammer" : trader || tinker ? "lamp" : "staff", I.slateLight));
  b(I.skin,-5,2,-1,5,4,4,"hide");
  if (standing) for (const x of [1,9]) {
    b(cloth,x,-9,1,5,9,6,"weave");
    b(I.peat,x,-10,-1,5,4,8,"hide");
  }
  return m;
}
export const host = cached(3, who => villager(who).project(true));
