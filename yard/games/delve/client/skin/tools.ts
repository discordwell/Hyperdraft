import { INK as I } from "../skin.tsx";
import { Model } from "./voxels.ts";

export type Tool = "pick" | "maul" | "trowel" | "mattock" | "chisel" | "horn" | "shield" | "lamp" | "staff" | "spear"
  | "adze" | "bar" | "hatchet" | "auger" | "rod" | "hammer" | "cudgel" | "royal";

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
  } else if (kind === "spear") {
    b(I.oak, 0,-12,0, 2,27,2, "grain");
    b(I.brass, -1,14,-1, 4,2,4, "steel");
    b(iron, -1,16,0, 4,4,2, "steel");
    b(I.rime, 0,20,0, 2,4,2, "steel");
  } else if (kind === "royal") {
    // The King's staff, as tall as he is: a shod foot, and a lamp of the hall in a crown of its own.
    b(I.oak, 0,-11,0, 2,33,2, "grain");
    b(iron, -1,-12,-1, 4,3,4, "steel");
    for (const y of [2,16]) b(iron, -.5,y,-.5, 3,2,3, "steel");
    b(I.flame, -1,22,-1, 4,6,4, "glass");
    b(iron, -2,20,-2, 6,3,6, "steel");
    for (const [x,z] of [[-2,-2],[2.5,-2],[-2,2.5],[2.5,2.5]] as const) b(iron, x,23,z, 1.5,6,1.5, "steel");
    b(I.rootsMetal, 0,28,0, 2,3,2, "glass");
  } else if (kind === "cudgel") {
    // Thin where it is held and thick at its end, with two iron rings round that and a knot in the wood.
    b(I.wood, 0,-5,0, 3,8,3, "grain");
    b(I.bark, 0,-4,-.4, 3,4,3.8, "weave");
    b(I.oak, -1,3,-1, 5,5,5, "grain");
    b(I.oak, -2,8,-2, 7,7,7, "grain", -1);
    b(iron, -2.5,7,-2.5, 8,2,8, "steel");
    b(iron, -2.5,12,-2.5, 8,2,8, "steel");
    b(I.bark, -3,10,-1, 1,2,2, "grain");
  } else if (kind === "rod") {
    b(I.wood,0,-5,0, 2,9,2,"grain");
    for (const side of [-1,1]) for (let i = 1; i <= 4; i++)
      b(I.wood,i*2*side,i*2,0, 2,3,2,"grain");
    b(I.moss,8,11,0, 3,2,2,"leaf");
  } else if (kind === "bar") {
    b(iron,0,-5,0, 3,16,3,"steel");
    b(iron,1,10,0, 7,3,3,"steel");
    b(iron,6,8,0, 2,3,3,"steel");
    b(I.ash,0,2,0, 3,3,3,"weave");
    b(I.rime,-2,-6,0, 4,2,3,"steel");
  } else if (kind === "auger") {
    b(I.wood,-6,9,0, 14,3,3,"grain");
    b(I.brass,-1,8,0, 4,4,3,"steel");
    b(iron,0,-6,0, 2,14,2,"steel");
    for (let i = 0; i < 4; i++) {
      b(I.rime,-1,-4+i*3,-1, 2,2,3,"steel");
      b(iron,1,-3+i*3,-1, 2,2,3,"steel");
    }
  } else if (kind === "hammer" || kind === "hatchet" || kind === "adze") {
    b(I.wood,0,-4,0, 3,13,3,"grain");
    b(I.scarf,0,-4,0, 3,4,3,"weave");
    b(iron,-4,7,0, 10,4,4,"steel");
    b(I.brass,0,6,-1, 3,6,5,"steel");
    if (kind === "hammer") b(iron,-6,6,0, 4,6,4,"steel");
    if (kind === "hatchet") {
      b(iron,-6,4,0, 5,8,3,"steel");
      b(I.rime,-7,3,0, 2,10,3,"steel");
    }
    if (kind === "adze") {
      b(iron,-6,3,0, 3,7,4,"steel");
      b(I.rime,-7,2,0, 5,2,5,"steel");
    }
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
