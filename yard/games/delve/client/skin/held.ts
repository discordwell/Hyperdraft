// What Wren holds while a card acts: the tools of tools.ts, and the things a card names that are no tool of hers at rest.
// Each stands on its grip, upright, its working side toward the foe (the model's left).

import { INK as I } from "../skin.tsx";
import { tool, type Tool } from "./tools.ts";
import type { Model } from "./voxels.ts";

export type Held = Tool | "stone" | "ore" | "wedge" | "whetstone" | "spade" | "door" | "timber" | "jar" | "moonstone" | "mirror"
  | "pail" | "bread" | "cloth" | "drill" | "iron" | "mallet" | "tally" | "sack" | "blade" | "coin" | "anvil" | "cart" | "hurdle" | "turf" | "spike" | "flask" | "slab" | "post" | "crest" | "plank" | "steps" | "barrow" | "gap" | "lump" | "match" | "bone";
export type Item = { readonly kind: Held; readonly size?: number; readonly ink?: string };

const TOOLS: ReadonlySet<string> = new Set<Tool>(["pick","maul","trowel","mattock","chisel","horn","shield","lamp","staff","spear","adze","bar","hatchet","hammer"]);

/** A light stands on her palm, so that it is over her hand and not before her face. */
const UNDER: ReadonlySet<Held> = new Set<Held>(["lamp", "jar", "moonstone"]);

type Thing = Exclude<Held, Exclude<Tool, "auger">>;
export function held(m: Model, { kind, size = 1, ink }: Item) {
  m.sized(size, () => m.joint(-1,UNDER.has(kind) ? 4 : 0,-1, () => TOOLS.has(kind) ? tool(m, kind as Tool, ink ?? I.iron) : thing(m, kind as Thing, ink)));
}

function thing(m: Model, kind: Thing, ink?: string) {
  const b = m.add.bind(m);
  switch (kind) {
    // Her auger the other way about from how she carries it (tools.ts): its bar in her hands and its bit before her.
    case "auger":
      b(I.wood,-7,-1,0, 16,3,3, "grain");
      b(I.brass,-1,1,0, 4,4,3, "steel");
      b(ink ?? I.iron,0,4,0, 2,14,2, "steel");
      for (let i = 0; i < 4; i++) {
        b(I.rime,-1,5+i*3,-1, 2,2,3, "steel");
        b(ink ?? I.iron,1,6+i*3,-1, 2,2,3, "steel");
      }
      return;
    case "stone":
      b(ink ?? I.stone,-4,-4,-3, 9,7,8);
      b(I.slateLight,-3,3,-2, 7,1,6);
      return;
    case "crest":
      b(I.oak,-3,-8,-6, 4,18,14, "grain");
      b(I.gold,-4,-9,-7, 2,2,16, "steel");
      b(I.gold,-4,9,-7, 2,2,16, "steel");
      b(I.gold,-4,-1,-6, 2,3,14, "steel");
      b(I.gold,-4,-7,0, 2,16,3, "steel");
      b(I.scarf,-5,-2,-1, 2,5,5, "glass");
      return;
    case "slab":
      b(ink ?? I.stone,-3,-9,-3, 7,20,8);
      b(ink ?? I.slateLight,-2,11,-2, 5,3,6);
      b(I.slateDeep,-4,-2,-2, 1,8,4);
      return;
    case "post":
      b(I.oak,-3,-12,-3, 7,26,7, "grain");
      for (const y of [-6,6]) b(I.iron,-4,y,-4, 9,3,9, "steel");
      return;
    case "plank":
      b(I.wood,-1,-12,-3, 3,26,7, "grain");
      return;
    case "turf":
      b(I.bark,-4,-4,-3, 9,5,8);
      b(I.turfLit,-4,1,-3, 9,2,8, "leaf");
      return;
    case "ore":
      b(I.slate,-3,-3,-2, 7,6,6);
      b(ink ?? I.bluesilver,-4,-1,-3, 4,4,4, "steel");
      b(ink ?? I.bluesilver,1,1,-2, 4,3,4, "steel");
      return;
    // Ore with no rock round it.
    case "lump":
      b(ink ?? I.bluesilver,-4,-4,-3, 8,8,8, "steel");
      b(I.rime,-4.6,1,-3.4, 3,3,3, "glass", 1);
      return;
    case "match":
      b(I.oak,0,-3,0, 1.4,13,1.4, "grain", 1);
      b(I.coal,-.4,10,-.4, 2.2,2.4,2.2, "rock", -2);
      // Lit, it burns in its ink; put out, it smokes in it.
      if (ink === I.mist) { b(I.mist,0,14,0, 1.4,3,1.4, "bed", 2); b(I.mist,-1.6,18,0, 1.6,3,1.4, "bed", 2); b(I.mist,.4,22,0, 1.4,2,1.4, "bed", 1); }
      else if (ink !== undefined) { b(I.amber,-1.8,11.4,-1.6, 5,4,4.6, "glass", 1); b(ink,-1,13,-2.4, 3.4,6,3.6, "glass", 2); b(I.lamp,-.2,12.6,-2.8, 1.8,3.4,2, "glass", 2); }
      return;
    case "bone":
      b(I.rime,-1.4,-8,-1.4, 3,17,3, "hide", 1);
      for (const y of [-10.4,7.4]) for (const x of [-3.4,.4]) b(I.rime,x,y,-1.6, 3.4,3.6,3.4, "hide", 1);
      return;
    case "wedge":
      for (let i = 0; i < 4; i++) b(i ? I.iron : I.brass, -2+i*.5,-3+i*4,-1, 6-i*1.3,4,5-i*.6, "steel");
      return;
    case "spike":
      b(I.brass,-1,6,-1, 5,2,5, "steel");
      for (let i = 0; i < 4; i++) b(I.iron, i*.5,-8+i*4,0, 3-i*.2,4,3, "steel");
      return;
    case "whetstone":
      b(I.slateDeep,-6,-2,-2, 14,4,5, "bed");
      b(I.slateLight,-6,2,-2, 14,1,5, "bed");
      return;
    case "blade":
      b(I.hair,0,-4,0, 2,5,2, "hide");
      b(ink ?? I.bluesilver,-1,1,0, 4,14,2, "steel");
      b(I.rime,-2,2,0, 1,12,1, "steel");
      return;
    case "spade":
      b(I.wood,0,-5,0, 2,15,2, "grain");
      b(ink ?? I.iron,-3,9,0, 8,9,2, "steel");
      b(I.rime,-2,17,0, 6,1,2, "steel");
      return;
    case "door":
      for (let i = 0; i < 4; i++) b(i%2 ? I.oak : I.wood, -2,-12,-7+i*4, 3,26,4, "grain", i%2);
      for (const y of [-8,7]) b(I.iron,-3,y,-7, 2,3,16, "steel");
      return;
    case "hurdle":
      for (const z of [-8,6]) b(I.bark,-1,-10,z, 3,20,3, "grain");
      for (let i = 0; i < 4; i++) b(i%2 ? I.wood : I.ash, -1,-7+i*5,-6, 2,3,13, "grain");
      return;
    case "timber":
      b(I.wood,-1,-14,-1, 5,30,5, "grain");
      b(I.ash,-5,14,-2, 13,4,7, "grain");
      return;
    case "jar":
      b(I.moss,-3,-4,-3, 8,9,8, "glass");
      b(I.lamp,-1,-2,-4, 4,5,2, "glass");
      b(I.oak,-2,5,-2, 6,2,6, "grain");
      return;
    case "moonstone":
      b(ink ?? I.ice,-4,-4,-3, 9,9,8, "glass");
      b(I.lamp,-2,-2,-4, 5,5,2, "glass");
      return;
    case "mirror":
      b(I.brass,-1,-9,-5, 3,19,13, "steel");
      b(I.ice,-2,-7,-3, 1,15,9, "glass");
      return;
    // Staves and two hoops, wide open, with a rope to carry it by (2026-12-24, as asked: a bucket and nothing else).
    case "pail":
      b(I.wood,-5,-10,-4, 12,9,10, "grain");
      for (const y of [-9,-4]) b(I.iron,-6,y,-5, 14,2,12, "steel");
      b(I.lamp,-4,-2,-3, 10,2,8, "glass");
      for (const x of [-5,6]) b(I.ash,x,-1,0, 1,3,1, "weave");
      b(I.ash,-5,2,0, 12,1,1, "weave");
      return;
    case "bread":
      b(I.wood,-4,-2,-2, 9,5,6, "hide");
      b(I.beard,-5,-1,-1, 2,4,5, "hide");
      return;
    case "flask":
      // Slim, with a long neck.
      b(I.mantle,-1,-6,-1, 4,9,4, "hide");
      b(I.mantle,0,3,0, 2,4,2, "hide",1);
      b(I.brass,-.5,7,-.5, 3,1.5,3, "steel");
      return;
    case "cloth":
      b(ink ?? I.folk,-6,-5,-1, 13,8,3, "weave");
      b(ink ?? I.folk,-4,-8,-1, 9,3,3, "weave", -1);
      return;
    case "sack":
      b(I.folk,-5,-9,-4, 12,11,9, "weave");
      b(I.ash,-2,2,-1, 6,3,4, "weave");
      return;
    case "drill":
      b(I.brass,-4,8,-3, 10,4,8, "steel");
      b(ink ?? I.copper,-2,-2,-1, 5,10,5, "steel");
      for (let i = 0; i < 5; i++) b(i%2 ? I.iron : I.rime, 0-(i%2),12+i*2,-(i%2), 2+2*(i%2),2,2+2*(i%2), "steel");
      return;
    case "iron":
      b(I.wood,0,-5,0, 2,8,2, "grain");
      b(I.iron,0,3,0, 2,10,2, "steel");
      b(ink ?? I.bluesilver,-5,11,0, 6,2,2, "steel");
      b(I.rime,-6,9,0, 2,4,2, "steel");
      return;
    case "mallet":
      b(I.wood,0,-5,0, 2,13,2, "grain");
      b(ink ?? I.gold,-6,7,-2, 14,7,7, "steel");
      b(I.lamp,-7,8,-1, 2,5,5, "glass");
      return;
    case "tally":
      b(I.wood,-5,-1,-1, 12,3,3, "grain");
      for (let i = 0; i < 4; i++) b(I.key,-4+i*3,1,-1, 1,1,3);
      return;
    case "coin":
      b(I.gold,-2,-2,0, 5,5,2, "steel");
      return;
    case "anvil":
      b(I.slateDeep,-4,-8,-3, 10,4,8, "steel");
      b(I.iron,-2,-4,-2, 6,3,6, "steel");
      b(I.iron,-8,-1,-3, 18,5,8, "steel");
      return;
    // Three steps up toward the foe.
    case "steps":
      for (const [i, step] of [I.slate, I.stone, I.crown].entries()) b(step,6-i*8,-9,-4, 8,6+i*6,9);
      return;
    case "barrow":
      b(I.wood,-9,-4,-5, 17,8,11, "grain");
      for (const z of [-5,5]) b(I.oak,-13,-6,z, 34,2,2, "grain");
      b(I.iron,-15,-10,-2, 7,7,4, "steel");
      b(I.stone,-7,4,-4, 8,5,8);
      b(I.slateLight,1,4,-3, 6,4,7);
      return;
    // Two blocks of the course with one gone from between them, and what goes over the gap.
    case "gap":
      for (const x of [-20,8]) {
        b(I.stone,x,-7,-6, 12,12,12);
        b(I.turf,x,5,-6, 12,2,12, "leaf");
      }
      for (let i = 0; i < 5; i++) b(I.flame,-9+i*4,10+[0,3,4,3,0][i]!,-3, 3,3,3, "glass");
      return;
    case "cart":
      b(I.oak,-8,-6,-5, 18,9,12, "grain");
      b(I.bluesilver,-5,3,-3, 6,3,6, "steel");
      b(I.slate,2,3,-2, 6,2,6);
      for (const x of [-6,5]) b(I.iron,x,-10,-6, 5,5,2, "steel");
  }
}
