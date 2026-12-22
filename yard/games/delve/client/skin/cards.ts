import type { KindKey } from "../../mechanics/course/kinds.ts";
import type { BuiltLook, Place } from "../shape.tsx";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { onGrid } from "./cast.ts";
import { construction, implement } from "./equipment.ts";
import { courseStone } from "./rooms.ts";
import { Model, Raster, cached, noise } from "./voxels.ts";
import { tool, type Tool } from "./tools.ts";

type ObjectName = Tool | BuiltLook | "monolith" | "ore" | "frost" | "forge" | "timber" | "chest" | "lantern" | "bunk" | "fire";
type Item = [Place, ObjectName | null, string?, ObjectName?];

// An illustration always carries the actual object. Leave abstract actions
// with their existing window mark, including the arrow for a far hit.
const items: Partial<Record<KindKey, Item>> = {
  pick: ["salt","pick"], mattock: ["hall","mattock"], chisel: ["fell","chisel",I.bluesilver,"ore"],
  brace: ["fell","shield"], wall: ["hall","wall"], lamp: ["salt","lamp"],
  cairn: ["fell","stands"], standing: ["fell","monolith"], waymark: ["fell","stands",I.iron,"lantern"],
  // A4 r3 (LN467, LN491): Wedge Cairn, from the models: a Cairn with the wedge it drives.
  wedgecairn: ["fell","stands",I.iron,"spike"],
  heaped: ["hall","stands",I.iron,"stands"], guide: ["salt","monolith",I.lamp,"stands"],
  foot: ["fell","wall-flat"], capstone: ["hall","monolith",I.crown],
  behindstones: ["fell","shield",I.stone,"stands"], landslide: ["fell","wall-flat",I.stone,"monolith"],
  behindwall: ["hall","wall",I.iron,"shield"], getbehind: ["fell","wall",I.iron,"shield"],
  fold: ["fell","wall",I.iron,"wall"], turf: ["fell","wall"], rampart: ["salt","wall",I.iron,"wall"],
  gatepost: ["hall","timber",I.wood,"wall"], rebuild: ["hall","trowel",I.iron,"wall-flat"],
  topple: ["hall","wall-flat"], prop: ["salt","timber"], door: ["hall","timber",I.wood,"shield"],
  sledge: ["hall","maul",I.stone], hammer: ["hall","hammer",I.iron], adze: ["fell","adze",I.bluesilver],
  hatchet: ["fell","hatchet"], crowbar: ["hall","bar",I.rootsMetal], bar: ["salt","bar"],
  anvil: ["hall","forge"], temper: ["hall","temper"], hone: ["salt","temper"],
  mark: ["hall","hammer",I.crown,"forge"], heirloom: ["hall","maul",I.crown],
  drawedge: ["fell","trowel",I.bluesilver], edgeonedge: ["salt","hatchet",I.iron,"trowel"],
  lightroom: ["hall","light-room"], pail: ["fell","light-room"], glowworm: ["fell","lantern"],
  niche: ["salt","lamp",I.lamp,"wall"], mirror: ["salt","monolith",I.ice],
  dazzle: ["salt","light-room"], noon: ["hall","lamp",I.lamp,"lamp"],
  cast: ["hall","staff"], ineyes: ["fell","staff",I.lamp,"lantern"],
  lode: ["salt","lode"], motherlode: ["hall","lode",I.rootsMetal,"lode"],
  tailings: ["hall","wall-flat",I.stone,"ore"], paydirt: ["hall","ore"], burst: ["salt","ore",I.iron,"lode"],
  auger: ["salt","auger"], gad: ["salt","hammer",I.iron,"chisel"], dowsing: ["fell","rod"],
  wedge: ["salt","spike"], featherplug: ["hall","spike",I.iron,"hammer"],
  drill: ["hall","auger",I.copper], scoring: ["hall","chisel",I.iron],
  drillline: ["salt","auger",I.bluesilver,"spike"], freezethaw: ["salt","frost"],
  // A4 r3 (LN465, LN491): Spalling Hammer, from the models: a copper-headed hammer and the wedge it drives.
  spalling: ["fell","hammer",I.copper,"spike"],
  split: ["salt","hammer",I.iron,"ore"], kit: ["hall","chest"], commission: ["hall","chest",I.gold,"hammer"],
  counterweight: ["salt","monolith",I.slate,"timber"], digin: ["fell","pick",I.stone,"wall-flat"],
  // ADDENDUM-12 part 2 (2026-12-19; LN538): Tansy's own cards, each the two things it joins (content/pool/trader.ts).
  throughstone: ["hall","stands",I.stone,"wall"], cairnhammer: ["salt","hammer",I.stone,"stands"],
  claimcairn: ["fell","stands",I.gold,"ore"], walling: ["hall","hammer",I.slate,"wall"],
  shalewall: ["salt","wall",I.slate,"spike"], mallet: ["hall","hammer",I.lamp,"lantern"],
  prospector: ["fell","lantern",I.gold,"ore"], flaws: ["salt","lantern",I.lamp,"spike"],
};

/**
 * The events' pictures (A4 r3, 2026-12-19; LN469, LN491: from the models, never a picture file), each a vignette of
 * the thing the event is about, by its art key `event/<id>` (content/events.ts).
 */
const EVENT_ITEMS: Readonly<Record<string, Item>> = {
  cottage: ["fell","wall-flat",I.stone,"forge"], seam: ["salt","ore",I.iron,"lamp"], bench: ["fell","stands",I.stone,"wall"],
  tinker: ["fell","chest",I.wood,"lantern"], well: ["fell","wall",I.gold,"rod"], chalk: ["salt","staff",I.iron,"ore"],
  camp: ["salt","timber",I.wood,"lantern"], cups: ["salt","chest",I.gold,"ore"], melt: ["hall","forge",I.iron,"pick"],
  table: ["hall","timber",I.wood,"lamp"], sky: ["hall","ore",I.rootsMetal,"lode"],
};

/** The bunk's nights (2026-12-22), by their art key `night/<id>` (client/bunk.tsx): the bunk under its lamp, the forge with room at its left for Keld, and the fire a card burns on. */
const NIGHT_ITEMS: Readonly<Record<string, Item>> = { "night/sleep": ["fell","bunk",I.iron,"lantern"], "night/sit": ["fell",null,I.iron,"forge"], "night/burn": ["fell","fire"] };

/** A foe she felled, on its card (content/bodies.ts), at any noise level: the foe lying where it fell. */
const BODY = /^card\/(delve_\w+?)_body(_\d+)?$/;
const felled = (key: string): Item | undefined => {
  const foe = BODY.exec(key)?.[1];
  return foe === undefined ? undefined : ["fell", `body:${foe}`];
};

const recipe = (key: string) => NIGHT_ITEMS[key] ?? felled(key) ?? (key.startsWith("event/") ? EVENT_ITEMS[key.slice("event/".length)] : items[key.replace(/^card\/delve_/, "") as KindKey]);
export const illustrated = (id: string) => recipe("card/" + id) !== undefined;

export function monolith(metal: string) {
  const m = new Model();
  m.add(I.slate,0,0,0,14,4,8);
  m.add(metal,3,4,1,8,15,6,"bed");
  m.add(I.turf,3,17,1,8,2,6,"leaf");
  m.add(I.slateDeep,6,7,0,2,8,1);
  m.add(I.amber,6,10,0,2,4,1,"glass");
  return m.project();
}

function object(name: ObjectName, place: Place, metal: string) {
  switch (name) {
    case "monolith": return monolith(metal);
    case "timber": {
      const m = new Model();
      for (const x of [0,12]) m.add(I.wood,x,0,0,4,15,4,"grain");
      m.add(I.ash,-2,14,0,20,4,5,"grain");
      m.add(I.brass,6,10,1,4,4,3,"steel");
      return m.project();
    }
    case "chest": {
      const m = new Model();
      m.add(I.wood,0,0,0,18,12,8,"grain");
      m.add(I.peat,0,7,0,18,2,8);
      for (const x of [2,14]) m.add(I.slate,x,0,0,2,13,9,"steel");
      m.add(I.gold,7,4,-1,4,5,2,"steel");
      return m.project();
    }
    case "bunk": {
      const m = new Model();
      for (const x of [0,20]) m.add(I.wood,x,0,0,2,9,8,"grain");
      m.add(I.oak,2,3,0,18,2,8,"grain");
      m.add(I.mist,2,5,0,18,2,8,"weave");
      m.add(I.mantle,7,6,-1,13,2,10,"weave");
      m.add(I.paper,2,7,1,5,2,6,"weave");
      return m.project();
    }
    case "fire": {
      const m = new Model();
      m.add(I.stone,-3,0,2,20,13,4,"bed");
      m.add(I.coal,0,0,1,14,10,1);
      for (const x of [1,7]) m.add(I.wood,x,0,0,6,2,2,"grain");
      m.add(I.amber,2,2,0,10,5,1,"glass");
      m.add(I.flame,4,2,-1,6,4,1,"glass");
      m.add(I.amber,6,7,0,3,2,1,"glass");
      return m.project();
    }
    case "forge": return forge();
    case "ore": case "frost": return courseStone({ place, face: place === "hall" ? "roots-metal" : "bluesilver", frozen: name === "frost" });
    case "wall": case "wall-flat": case "stands": case "lamp": case "light-room": case "lode": case "spike": case "temper":
      return construction(name,place);
    case "lantern": return implement("lamp");
    default: return name.startsWith("body:") ? onGrid(`enemy/${name.slice("body:".length)}`, "defeat", 26) : implement(name as Tool,metal);
  }
}

export function forge() {
  const m = new Model();
  m.add(I.stone,0,0,0,16,9,6,"bed");
  m.add(I.amber,4,0,0,8,6,1,"glass");
  m.add(I.flame,6,0,0,4,4,1,"glass");
  m.joint(10,10,0, () => tool(m,"hammer"));
  return m.project();
}

function stamp(r: Raster, obj: Raster, x: number) {
  const left = x - Math.floor(obj.w/2);
  r.fill(left,2,obj.w,2,I.coal);
  obj.pixels.forEach((ink, i) => {
    if (ink) r.fill(left + i%obj.w, 2 + obj.h - Math.floor(i/obj.w), 1, 1, ink);
  });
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
  if (second) stamp(r,object(second,place,metal),37);
  if (name !== null) stamp(r,object(name,place,metal),second ? 15 : 26);
  return r;
});
