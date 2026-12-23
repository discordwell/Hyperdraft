// The pictures of the events and of the bunk's nights. A card's is a still of its own act (still.ts).

import type { BuiltLook, FelledLook, Place } from "../shape.tsx";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { construction, implement } from "./equipment.ts";
import { keepsake } from "./keepsakes.ts";
import { villager } from "./portraits.ts";
import { courseStone } from "./rooms.ts";
import { Model, Raster, cached, noise } from "./voxels.ts";
import { tool, type Tool } from "./tools.ts";

type ObjectName = Tool | Exclude<BuiltLook, FelledLook> | "ore" | "forge" | "box" | "heavypack" | "lantern" | "bunk" | "fire"
  | "tinker" | "rubble" | "anvil" | "bench" | "well" | "pail" | "arrow" | "bedroll" | "pan" | "cups" | "table" | "painting" | "ladder";
type Item = [Place, ObjectName | null, string?, ObjectName?];

/**
 * The events' pictures (A4 r3, 2026-12-19; LN469, LN491: from the models, never a picture file), each a vignette of
 * the thing the event is about, by its art key `event/<id>` (content/events.ts).
 */
const EVENT_ITEMS: Readonly<Record<string, Item>> = {
  cottage: ["fell","rubble",I.iron,"anvil"], seam: ["salt","ore",I.iron,"lamp"], bench: ["fell","bench",I.iron,"wall"],
  tinker: ["fell","box",I.iron,"tinker"], well: ["fell","well",I.iron,"pail"], chalk: ["salt","arrow"],
  camp: ["salt","bedroll",I.iron,"pan"], cups: ["salt","cups",I.iron,"tinker"], melt: ["hall","forge",I.iron,"pick"],
  table: ["hall","table",I.iron,"painting"], sky: ["hall","ladder",I.iron,"pick"],
};

/** The bunk's nights (2026-12-22), by their art key `night/<id>` (client/bunk.tsx): the bunk under its lamp, the forge with room at its left for Keld, and the fire a card burns on. */
const NIGHT_ITEMS: Readonly<Record<string, Item>> = { "night/sleep": ["fell","bunk",I.iron,"lantern"], "night/sit": ["fell",null,I.iron,"forge"], "night/burn": ["fell","fire"] };

const recipe = (key: string) => NIGHT_ITEMS[key] ?? EVENT_ITEMS[key.slice("event/".length)];

export function monolith(metal: string) {
  const m = new Model();
  m.add(I.slate,0,0,0,14,4,8);
  m.add(metal,3,4,1,8,15,6,"bed");
  m.add(I.turf,3,17,1,8,2,6,"leaf");
  m.add(I.slateDeep,6,7,0,2,8,1);
  m.add(I.amber,6,10,0,2,4,1,"glass");
  return m.project();
}

function object(name: ObjectName, place: Place, metal: string, scale = 1) {
  switch (name) {
    case "bunk": {
      const m = new Model();
      for (const x of [0,20]) m.add(I.wood,x,0,0,2,9,8,"grain");
      m.add(I.oak,2,3,0,18,2,8,"grain");
      m.add(I.mist,2,5,0,18,2,8,"weave");
      m.add(I.mantle,7,6,-1,13,2,10,"weave");
      m.add(I.paper,2,7,1,5,2,6,"weave");
      return m.project(false,scale);
    }
    case "fire": {
      const m = new Model();
      m.add(I.stone,-3,0,2,20,13,4,"bed");
      m.add(I.coal,0,0,1,14,10,1);
      for (const x of [1,7]) m.add(I.wood,x,0,0,6,2,2,"grain");
      m.add(I.amber,2,2,0,10,5,1,"glass");
      m.add(I.flame,4,2,-1,6,4,1,"glass");
      m.add(I.amber,6,7,0,3,2,1,"glass");
      return m.project(false,scale);
    }
    // Keld's cottage as the giant left it: its stones flat, its roof on top of them and its door on its side.
    case "rubble": {
      const m = new Model();
      for (const [x,z,w,h] of [[0,0,6,4],[6,2,6,6],[12,0,6,3],[3,7,7,7],[10,8,7,5]] as const) m.add(x%2 ? I.slateLight : I.stone,x,0,z,w,h,6,"bed");
      for (let i = 0; i < 4; i++) m.add(i%2 ? I.scarf : I.dress,2+3*i,7+i,5-i%2,4,2,8,"grain");
      m.add(I.wood,0,0,-4,9,2,4,"grain");
      return m.project(false,scale);
    }
    case "anvil": {
      const m = new Model();
      m.add(I.slateDeep,0,0,0,10,3,6,"steel");
      m.add(I.slateDeep,3,3,1,4,4,4,"steel");
      m.add(I.iron,-1,7,1,13,4,4,"steel");
      m.add(I.iron,-4,8,2,3,3,2,"steel");
      m.add(I.iron,-6,9,2,2,2,2,"steel");
      return m.project(false,scale);
    }
    case "bench": {
      const m = new Model();
      for (const x of [0,14]) for (const z of [0,6]) m.add(I.wood,x,0,z,3,5,2,"grain");
      m.add(I.oak,-1,5,-1,19,2,10,"grain");
      for (const [i,w] of [11,8,4].entries()) m.add(i%2 ? I.stone : I.slateLight,3+2*i,7+3*i,1,w,3,6-i,"bed");
      return m.project(false,scale);
    }
    case "well": {
      const m = new Model();
      for (const [z,d,w] of [[0,2,4],[2,2,7],[4,6,9],[10,2,7],[12,2,4]] as const) m.add(z%4 ? I.stone : I.slateLight,9-w,0,z,2*w,5,d,"bed");
      for (const [z,d,w] of [[2,2,4],[4,6,7],[10,2,4]] as const) m.add(I.soot,9-w,5,z,2*w,.5,d,"rock",-8);
      for (const [x,z] of [[5,5],[10,4],[8,8],[13,7]] as const) m.add(I.gold,x,5.5,z,2,.5,2,"glass",2);
      for (const x of [0,16]) m.add(I.wood,x,3,6,2,10,2,"grain");
      m.add(I.oak,-2,13,6,22,2,2,"grain");
      m.add(I.ash,8,9,6,2,4,2,"weave");
      return m.project(false,scale);
    }
    // Its pail, as dry as the well.
    case "pail": {
      const m = new Model();
      m.add(I.wood,0,0,0,9,8,7,"grain");
      for (const y of [1,6]) m.add(I.iron,0,y,-1,9,1,8,"steel");
      m.add(I.soot,1,8,1,7,.5,5,"rock",-8);
      for (const x of [0,8]) m.add(I.iron,x,8,3,1,4,1,"steel");
      m.add(I.iron,0,12,3,9,1,1,"steel");
      return m.project(false,scale);
    }
    case "box": case "heavypack": return keepsake(name,.7*scale)!;
    // The tinker, on his feet beside what he sells or plays for.
    case "tinker": return villager("tinker",true).project(false,.5*scale);
    // Marl's arrow, pointing down, and a line of his writing under it.
    case "arrow": {
      const m = new Model();
      m.add(I.slateDeep,0,0,0,28,15,5,"bed");
      m.add(I.eye,13,7,-1,3,7,1,"rock");
      for (let i = 0; i < 4; i++) m.add(I.eye,14-i,4+i,-1,1+2*i,1,1,"rock");
      for (const [x,w] of [[3,4],[8,2],[11,6],[18,3],[22,3]] as const) m.add(I.eye,x,1,-1,w,1,1,"rock");
      return m.project(false,scale);
    }
    case "bedroll": {
      const m = new Model();
      m.add(I.pack,0,0,0,17,2,9,"weave");
      m.add(I.scarf,6,2,-1,12,2,11,"weave");
      m.add(I.furPale,0,2,1,5,3,7,"hide");
      return m.project(false,scale);
    }
    // The pan on the ash of a fire long cold, and the lamp with no light in it.
    case "pan": {
      const m = new Model();
      for (const x of [0,6]) m.add(I.stone,x,0,0,4,3,6);
      m.add(I.slateLight,0,3,0,11,2,7,"steel");
      m.add(I.soot,1,5,1,9,.5,5,"rock",-8);
      m.add(I.slateLight,4,4,-5,2,1,5,"steel");
      m.add(I.brass,14,0,2,5,2,5,"steel");
      m.add(I.wine,14,2,2,5,6,5,"glass",-3);
      m.add(I.brass,14,8,2,5,2,5,"steel");
      return m.project(false,scale);
    }
    // Two cups and one stone, as the odds are 1 in 2 (content/events.ts `cups`): one is up, and the stone is under it.
    case "cups": {
      const m = new Model();
      m.add(I.oak,0,0,0,32,3,9,"grain");
      m.add(I.dress,0,1,-1,32,1,1,"weave");
      m.add(I.bluesilver,21,3,1,4,3,4,"glass");
      for (const [x,y] of [[5,3],[19,8]] as const) {
        m.add(I.brass,x,y,0,8,2,7,"steel");
        m.add(I.gold,x+.5,y+2,.5,7,3,6,"steel");
        m.add(I.gold,x+1,y+5,1,6,2,5,"steel");
      }
      return m.project(false,scale);
    }
    case "table": {
      const m = new Model();
      for (const x of [1,15]) for (const z of [0,6]) m.add(I.wood,x,0,z,2,7,2,"grain");
      m.add(I.paper,0,6,0,18,2,9,"weave");
      m.add(I.paper,0,4,-1,18,4,1,"weave",-1);
      for (const x of [1,12]) m.add(I.iron,x,8,1,5,1,5,"steel");
      m.add(I.wood,6,8,3,6,3,4,"hide");
      for (const x of [6,16]) m.add(I.gold,x,8,0,2,3,2,"steel");
      return m.project(false,scale);
    }
    // The blue sky somebody painted, on the wall over the table.
    case "painting": {
      const m = new Model();
      m.add(I.gold,0,8,0,16,12,2,"steel");
      m.add(I.ice,2,10,-1,12,8,1,"rock");
      m.add(I.paper,3,14,-2,5,2,1);
      m.add(I.paper,8,12,-2,4,1,1);
      m.add(I.turfLit,2,10,-2,12,1,1);
      return m.project(false,scale);
    }
    case "ladder": {
      const m = new Model();
      for (const x of [0,7]) m.add(I.wood,x,0,0,2,18,2,"grain");
      for (const y of [2,6,10,14]) m.add(I.ash,1,y,0,7,2,1,"grain");
      return m.project(false,scale);
    }
    case "forge": return forge(scale);
    case "ore": return courseStone({ place, face: place === "hall" ? "roots-metal" : "bluesilver", frozen: false });
    case "wall": case "wall-flat": case "turf": case "turf-flat": case "hurdle": case "stands": case "lamp": case "light-room": case "lode": case "fault": case "spike": case "temper":
      return construction(name,place);
    case "lantern": return implement("lamp");
    default: return implement(name,metal);
  }
}

export function forge(scale = 1) {
  const m = new Model();
  m.add(I.stone,0,0,0,16,9,6,"bed");
  m.add(I.amber,4,0,0,8,6,1,"glass");
  m.add(I.flame,6,0,0,4,4,1,"glass");
  m.joint(10,10,0, () => tool(m,"hammer"));
  return m.project(false,scale);
}

/** What an event is about, `scale` times as large as in its picture: one thing, or two side by side. */
export function eventThings(id: string, scale: number): readonly Raster[] {
  const [place, name, metal = I.iron, second] = EVENT_ITEMS[id] ?? ["fell","arrow"];
  return [name, second].flatMap((x) => (x == null ? [] : [object(x,place,metal,scale)]));
}

/** Stands `obj` on the ground, in its shadow, or hangs it `y` up the wall. */
function stamp(r: Raster, obj: Raster, x: number, y = 0) {
  const left = x - Math.floor(obj.w/2);
  if (y === 0) r.fill(left,2,obj.w,2,I.coal);
  obj.pixels.forEach((ink, i) => {
    if (ink) r.fill(left + i%obj.w, y + 2 + obj.h - Math.floor(i/obj.w), 1, 1, ink);
  });
}

/** The stone sky of the Old Country, low enough to touch, and the stars of ore in it. */
function lowSky(r: Raster) {
  for (let i = 0; i < 13; i++) {
    const h = 9 + noise(i,9)%4;
    r.box(i*4,r.h-h,0, 4,h,4, I.tile,"bed",0,i);
    r.fill(i*4,r.h-h,4,1,I.wine);
  }
  for (const [x,y] of [[5,21],[24,20],[33,23],[46,21]] as const) {
    for (const [w,h] of [[5,1],[3,3],[1,5]] as const) r.fill(x-(w-1)/2,y-(h-1)/2,w,h,I.rootsMetal);
    r.fill(x-1,y,3,1,I.lamp);
    r.fill(x,y-1,1,3,I.lamp);
  }
}

// Use a short, quiet slice of the landscape. The object takes almost the
// entire height of the window even when the shell shows a small hand.
export const vignette = cached(64, key => {
  const [place, name, metal = I.iron, second] = recipe(key) ?? ["fell","ore"];
  const r = new Raster(52,26);
  const g = GROUND[place];
  r.fill(0,0,r.w,r.h,g.sky);
  r.fill(0,0,r.w,17,g.far);
  for (let i = 0; i < 13; i++) {
    const h = noise(i,3)%6 + 6;
    r.box(i*4,0,0, 4,h,4, g.top,"bed",-6,i);
    if (i%3 === 0) r.fill(i*4,21+noise(i)%4,1,1,place === "hall" ? I.amber : I.cloud);
  }
  r.fill(0,0,r.w,5,tone(g.course,-4));
  r.fill(0,0,r.w,2,g.lip);
  if (key === "event/sky") lowSky(r);
  if (second === "painting") stamp(r,object(second,place,metal),38,8);
  if (name !== null) stamp(r,object(name,place,metal),second ? 15 : 26);
  if (second && second !== "painting") stamp(r,object(second,place,metal),second === "tinker" ? 41 : 37);
  return r;
});
