import { INK as I } from "../skin.tsx";
import { Model } from "./voxels.ts";

export type Tool = "pick" | "maul" | "trowel" | "mattock" | "chisel" | "horn" | "shield" | "lamp" | "staff";

// The hooked stone wedge has a short square counterweight, a bronze collar
// and a white cutting tooth. Its long handle passes through the slip socket.
export function tool(m: Model, kind: Tool, iron: string = I.iron) {
  const b = m.add.bind(m);
  if (kind === "shield") {
    b(I.slateDeep, -3,-6,0, 8,15,3, "steel");
    b(iron, -2,-5,0, 6,13,1, "steel");
    b(I.mantleDeep, -1,-5,0, 4,13,1, "weave");
    b(I.crown, 0,-3,-1, 2,9,1, "steel");
    b(I.brass,-2,0,-1, 6,3,1, "steel");
  } else if (kind === "horn") {
    for (let j = 0; j < 5; j++) b(j%2 ? I.gold : I.brass, -2*j, j, 0, 2, j+2, 3, "steel");
  } else if (kind === "lamp") {
    b(I.brass, -3,-3,0, 7,9,5, "steel");
    b(I.amber, -2,-2,-1, 5,7,5, "glass");
    b(I.lamp, -1,-1,-1, 3,5,1, "glass");
    b(I.bark, -1,6,1, 3,2,2, "grain");
  } else if (kind === "chisel" || kind === "trowel") {
    b(I.oak, 0,-3,0, 2,6,2, "grain");
    b(I.brass, -1,2,-1, 4,2,3, "steel");
    b(iron, -1,4,-1, 4,4,2, "steel");
    b(I.rime, kind === "chisel" ? -1 : 0,8,-1, kind === "chisel" ? 4 : 2,2,2, "steel");
  } else {
    b(I.oak, 0,-5,0, 2,15,2, "grain");
    b(I.ash, 0,-4,0, 1,13,1, "grain");
    b(I.hair, 0,-2,-1, 2,5,2, "hide");
    if (kind === "staff") {
      b(I.brass, -2,8,0, 6,2,3, "steel");
      b(I.lamp, -1,10,0, 4,5,3, "glass");
    } else {
      b(I.slateDeep, -4,7,0, 9,3,3, "steel");
      b(iron, -4,8,0, 9,2,3, "steel");
      if (kind === "maul" || kind === "mattock") {
        b(iron, -5,5,0, 4,6,4, "steel");
        b(I.beard, -5,6,0, 1,4,4, "steel");
        if (kind === "maul") b(iron, 3,5,0, 3,6,4, "steel");
      } else {
        b(iron, -6,6,0, 3,3,3, "steel");
        b(I.rime, -7,4,0, 2,3,2, "steel");
      }
      b(I.brass, 0,7,-1, 2,4,4, "steel");
      b(I.gold, 0,8,-1, 1,1,1);
    }
  }
}
