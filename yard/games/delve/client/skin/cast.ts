// One coarse lattice per model. Poses move joints by whole cells, preserving
// the skin of every part. All foes face left. Reflect Wren in model space.
import { INK as I } from "../skin.tsx";
import { Model, cached } from "./voxels.ts";
import { tool, type Tool } from "./tools.ts";

type Family = "person" | "stone" | "beast" | "bear" | "thaw" | "serpent" | "shell" | "crawler";
type Person = { family: "person"; coat: string; hood: string; face: string; item: Tool };
type Creature = { family: Exclude<Family, "person">; hide: string; accent: string };
const person = (coat: string, hood: string, face: string, item: Tool): Person => ({ family: "person", coat, hood, face, item });
const animal = (family: Creature["family"], hide: string, accent: string): Creature => ({ family, hide, accent });
const cast: Record<string, Person | Creature> = {
  hero: person(I.coat, I.hair, I.skin, "pick"),
  wolf: animal("beast", I.fur, I.furPale),
  dam: animal("beast", I.furDeep, I.ash),
  gnawer: animal("beast", I.ash, I.furPale),
  bear: animal("bear", I.furDeep, I.furPale),
  thaw: animal("thaw", I.jade, I.ice),
  stone: animal("stone", I.slate, I.moss),
  pebble: animal("stone", I.stone, I.mantle),
  ringstone: animal("stone", I.slateDeep, I.ice),
  tor: animal("stone", I.granite, I.rootsMetal),
  noonman: person(I.furPale, I.mane, I.mask, "pick"),
  delver: person(I.tile, I.peat, I.furPale, "mattock"),
  eel: animal("serpent", I.water, I.ice),
  serpent: animal("serpent", I.jade, I.crown),
  shell: animal("shell", I.shellDeep, I.ash),
  crawler: animal("crawler", I.shell, I.moss),
  climber: animal("crawler", I.furPale, I.slate),
  watch: person(I.slate, I.iron, I.skin, "maul"),
  maren: person(I.apron, I.greyHair, I.skin, "maul"),
  hod: person(I.pack, I.furDeep, I.skin, "trowel"),
  foreman: person(I.oak, I.crown, I.furPale, "maul"),
  household: person(I.folk, I.mantle, I.mask, "maul"),
  tender: person(I.dress, I.mantle, I.mask, "trowel"),
  tender2: person(I.wine, I.mantleDeep, I.mask, "staff"),
  hungry: animal("beast", I.folkDeep, I.amber),
  hound: animal("beast", I.slate, I.iron),
  thief: animal("beast", I.folk, I.lamp),
  stowe: person(I.mantleDeep, I.crown, I.slate, "staff"),
  hornblower: person(I.oak, I.mantle, I.mask, "horn"),
  bearer: person(I.iron, I.mantle, I.mask, "shield"),
  hallminer: person(I.mantleDeep, I.slateDeep, I.mask, "pick"),
};

const nameOf = (key: string) => key.replace(/^enemy\//, "").replace(/^delve_/, "");
const look = (key: string) => cast[nameOf(key)] ?? cast["household"]!;
export const ownLook = (key: string) => Object.hasOwn(cast, nameOf(key));
export const familyOf = (key: string): Family => look(key).family;

const poses = ["idle", "attack", "contact", "hit", "recover", "defeat"] as const;
const unarmed = poses.filter(p => p !== "contact");
export const posesOf = (key: string) => look(key).family === "person" || ["tor", "serpent", "thaw", "shell", "hungry"].includes(nameOf(key)) ? poses : unarmed;

/** Three poses of a strike, the recoil and the fall. The shell moves the feet. */
function stance(pose: string) {
  const strike = pose === "contact", lift = pose === "attack", down = pose === "defeat", hit = pose === "hit";
  return {
    strike, lift, down, hit,
    reach: strike ? -4 : hit ? 2 : lift ? 1 : pose === "recover" ? -1 : 0,
    rise: lift ? 3 : hit ? 1 : down ? -5 : strike ? -2 : 0,
  };
}
type Stance = ReturnType<typeof stance>;

function miner(m: Model, id: string, p: Person, s: Stance) {
  const b = m.add.bind(m);
  const hero = id === "hero", king = id === "stowe", smith = id === "maren", elder = id === "tender2";
  const blind = id === "noonman" || id === "delver";
  const wide = king || smith || id === "foreman" || id === "delver";
  const mask = !blind && p.face === I.mask;
  const size = king ? 14 : wide ? 12 : 10;
  const leg = s.down ? 3 : king ? 11 : hero ? 10 : 11;
  const neck = leg + (king ? 16 : wide ? 12 : 10);
  const boot = wide ? 5 : 4;
  for (const x of [-1, size-boot+1]) {
    b(I.trouser, x,1,1, boot,leg,5, "weave");
    b(I.peat, x,0,-1, boot,4,7, "hide");
    b(I.oak, x,2,-1, boot,1,7, "grain");
    b(I.coal, x,0,-1, boot,1,7);
  }
  if (king || elder) {
    b(p.coat, -1,1,3, size+2,neck,7, "weave");
    b(I.brass, -1,1,3, size+2,2,7, "steel");
  }
  if (hero || id === "hod") {
    b(I.pack, 4,leg+1,6, 10,10,5, "hide");
    b(I.oak, 10,leg+2,6, 4,2,6, "grain");
    b(hero ? I.ash : I.stone, 6,leg+11,6, 9,4,5, hero ? "weave" : "rock");
    b(hero ? I.peat : I.iron, 9,leg+11,6, 2,4,5);
  }
  b(p.coat, 0,leg,0, size,neck-leg,7, "weave");
  b(I.peat, 0,leg+2,-1, size,2,9, "hide");
  b(I.crown, 3,leg+2,-2, 3,2,1, "steel");
  for (let y = leg+5; y < neck; y += 3) b(I.brass, 4,y,-1, 1,1,1, "steel");

  // Separate boots, gauntlets, cuffs, shoulder caps and the hand on the haft.
  const arm = wide ? 5 : 4;
  b(p.coat, size,leg+5,1, arm,neck-leg-5,5, "weave");
  b(I.peat, size,leg+1,0, arm,4,5, "hide");
  b(king ? I.gold : I.ash, size,leg+5,0, arm,1,5, "steel");
  const gripX = (hero ? -6 : -3) + s.reach, gripY = leg + (p.item === "horn" ? 5 : 1) + s.rise;
  b(p.coat, -3,leg+2,1, arm,neck-leg-2,5, "weave");
  b(p.coat, gripX,gripY,0, 3-gripX,4,4, "weave");
  if (king || smith || id === "watch" || id === "foreman") {
    for (const x of [-4, size-1]) {
      b(king ? I.mantle : I.granite, x,neck-3,0, 7,4,8, "steel");
      b(king ? I.crown : I.iron, x,neck-3,-1, 7,1,9, "steel");
    }
  }
  const scarf = hero ? I.scarf : king ? I.brass : mask ? I.mantle : I.copper;
  b(scarf, -1,neck-2,-1, size+2,3,9, "weave");
  if (hero) {
    b(I.scarf, 8,neck-1,4, 8,3,3, "weave");
    b(I.scarf, 15,neck-3,4, 2,3,3, "weave");
  }
  m.joint(s.reach, neck + (s.down ? -2 : s.hit ? 1 : 0), 0, () => {
    const head = king ? 14 : 11;
    b(p.hood, -1,0,0, head,11,hero ? 8 : 10, hero ? "hide" : "weave");
    b(p.face, 0,0,-1, head-3,8,2, mask || king ? "rock" : "hide");
    if (hero) {
      b(I.hair, -1,7,-2, 5,2,2, "hide");
      b(I.hair, 6,6,-2, 3,3,2, "hide");
      b(I.hair, 8,1,-1, 2,6,3, "hide");
      b(I.wood, -1,9,-1, 11,1,11, "grain");
      b(I.brass, 1,8,-2, 5,4,3, "steel");
      b(I.lamp, 2,9,-3, 3,2,1, "glass");
      b(I.gold, 10,3,1, 1,2,2, "steel");
    }
    if (id === "hallminer" || id === "watch" || id === "foreman") {
      b(p.hood, -2,7,-2, 13,2,12, "steel");
      b(id === "hallminer" ? I.crown : I.iron, 3,7,-3, 3,4,3, "steel");
    }
    if (elder || smith || id === "foreman") {
      b(I.greyHair, 0,-3,-2, 8,5,3, "hide");
      b(I.beard, 2,-5,-2, 4,4,3, "hide");
    }
    if (king) {
      b(I.slateDeep, -1,0,0, head,10,10);
      b(I.crown, -2,9,-1, 16,3,12, "steel");
      for (let i = 0; i < 4; i++) b(I.crown, -2+i*4,12,-1, 3,i%2 ? 5 : 3,4, "steel");
      b(I.rootsMetal, 3,10,-2, 3,4,2, "glass");
      for (let j = 0; j < 5; j++) b(I.beard, j*2,-4-(j%3)*2,-2, 2,7+(j%3)*2,4, "hide", j%2 ? -2 : 0);
      b(I.slateDeep, -1,6,-2, 13,2,4);
      b(I.coal, 0,3,-2, 10,3,1);
      b(I.iron, 4,2,-3, 2,4,3);
    }
    if (mask) b(I.folkDeep, 0,3,-2, 8,3,1, "steel");
    for (const x of [0, king ? 7 : 5]) {
      if (s.hit || s.down || blind) {
        b(I.key, x,4,-3, 3,1,1);
      } else if (king || mask) {
        b(king ? I.gold : I.litEye, x,4,-3, 2,2,1, "glass");
      } else {
        b(I.eye, x,3,-2, 3,2,1);
        b(I.key, x,3,-3, 2,hero ? 2 : 3,1);
      }
    }
    if (!king) b(mask ? I.slateDeep : I.furDeep, 2,1,-2, 2,1,1);
  });
  m.joint(gripX, gripY, -3, () => tool(m, p.item, hero ? I.slateLight : king ? I.crown : I.iron));
  b(I.furDeep, gripX-1,gripY-1,-5, 4,4,4, "hide");
}

function beast(m: Model, id: string, p: Creature, s: Stance) {
  const b = m.add.bind(m);
  const bear = id === "bear", thaw = id === "thaw", dam = id === "dam", stone = id === "hound";
  const rat = id === "gnawer", sack = id === "thief", maw = id === "hungry";
  const grain = stone ? "rock" : "hide";
  const leg = s.down ? 2 : rat ? 4 : bear ? 6 : 8;
  const high = bear || dam ? 11 : rat ? 6 : 8;
  const length = rat ? 11 : 16;
  const foot = bear || thaw ? 5 : 3;
  for (const x of [0, length-foot]) for (const z of [0,6]) {
    const a = z ? x-2 : x;
    b(p.hide, a,0,z, foot,leg+3,3, grain, z ? -4 : -1);
    b(stone ? I.slateDeep : p.accent, a-1,0,z, foot+1,2,4, grain, z ? -4 : 0);
    if (bear || thaw) for (let i = 0; i < 3; i++) b(I.rime, a-1+i*2,0,z-1, 1,2,1);
  }
  b(p.hide, -1,leg,0, length+1,high,9, grain);
  b(p.accent, 0,leg,0, length,2,5, grain, -2);
  b(stone ? I.slateDeep : I.mane, -2,leg,0, 6,high+2,10, grain);
  if (!bear && !sack && !rat) {
    for (let i = 0; i < 3; i++) b(p.accent, 6+i*3,leg+4,-1, 1,3,1, grain, -1);
    b(p.hide, length,leg+high-3,2, 6,3,3, grain);
    b(p.accent, length+5,leg+high-5,2, 3,3,3, grain);
  }
  if (sack || thaw) {
    b(thaw ? I.ice : I.pack, 7,thaw ? 0 : leg+4,-1, 12,15,12, thaw ? "glass" : "weave");
    b(thaw ? I.rime : I.lamp, 10,leg+7,-1, 6,4,3, "glass");
  }
  if (thaw || stone) for (let i = 0; i < 4; i++)
    b(p.accent, 1+i*4,leg+high,2, 3,3+i%2*3,5, "glass");
  if (sack) b(I.ash, 11,leg+18,0, 4,3,5, "grain");
  m.joint(-7+s.reach, leg+high-6+s.rise, 0, () => {
    const tall = maw ? 13 : bear ? 10 : 8;
    b(p.hide, 0,0,0, 10,tall,9, grain);
    for (const x of [0,7]) {
      b(p.hide, x,tall,1, 4,bear ? 2 : rat ? 1 : 3,4, grain);
      b(dam ? I.copper : I.mane, x+1,tall,0, 1,bear ? 1 : 2,1);
    }
    b(stone ? I.iron : p.accent, -4,0,-1, 8,4,6, grain);
    b(I.coal, -5,3,-2, 3,2,5, grain);
    b(I.coal, -4,maw ? -2 : 1,-2, 9,maw ? 8 : s.lift ? 3 : 1,2);
    for (const x of [0,6]) {
      b(I.key, x, tall-4,-1, 3,3,2);
      if (!bear && !rat) b(I.mane, x-1,tall-1,-1, 5,1,2, grain);
      if (!s.hit && !s.down) b(dam || stone ? I.gold : I.eye, x,tall-4,-2, 2,1,1, "glass");
    }
    if (rat || maw || thaw || dam || s.lift) for (const x of [-3,2])
      b(I.rime, x,maw ? 1 : -1,-2, 2,maw ? 4 : 3,1);
    if (maw) b(I.lamp, -1,-1,-3, 2,4,2, "glass");
  });
}

function crag(m: Model, id: string, p: Creature, s: Stance) {
  const b = m.add.bind(m);
  const tor = id === "tor", small = id === "pebble", ring = id === "ringstone";
  const w = tor ? 20 : small ? 11 : 12;
  const h = s.down ? 3 : tor ? 23 : small ? 7 : ring ? 25 : 15;
  const leg = s.down ? 1 : small ? 3 : 6;
  for (const x of [0, w-5]) b(I.slateDeep, x,0,0, 5,leg,7, "bed");
  b(p.hide, 0,leg,0, w,h,10, "bed");
  for (const side of [-1,1]) {
    const x = side < 0 ? -4 : w;
    const hand = side < 0 ? s.reach : 0;
    b(p.hide, x,leg+h-7,1, 4,7,7, "rock", -1);
    b(I.slate, x+hand-1,leg+h-10+s.rise,-1, 6,6,7, "rock");
    if (tor) {
      b(I.stone, x-3,leg+h-4,0, 10,10,12);
      b(I.turf, x-3,leg+h+6,0, 10,2,12, "leaf");
    }
  }
  m.joint(s.reach, leg+h+(s.hit ? 1 : 0), 0, () => {
    b(p.hide, 0,-3,-1, w,8,10);
    b(I.coal, 0,-1,-2, w,4,3);
    b(I.slate, -1,3,-3, w+2,3,11, "bed");
    if (!s.down && !s.hit) for (const x of tor ? [3,13] : [3])
      b(tor || ring ? I.litEye : I.lamp, x,0,-3, 4,2,1, "glass");
    b(ring ? I.ice : small ? I.turf : I.stone, 1,6,-2, w-2,3,10);
    if (tor || ring) b(I.rime, 3,9,0, w-7,tor ? 4 : 2,7);
    if (ring) b(I.rime, 0,6,-2, 3,8,5);
  });
  for (let i = 0; i < Math.floor(h/3); i++) {
    const x = Math.floor(w/2) - 1 + (i%3 === 1 ? 2 : 0);
    b(p.accent, x,leg+i*3,-1, 3,3,1, tor ? "glass" : "leaf");
    if (tor) b(I.gold, x,leg+i*3,-1, 1,2,1, "glass");
  }
}

function lake(m: Model, id: string, p: Creature, s: Stance) {
  const b = m.add.bind(m);
  const royal = id === "serpent", shell = id === "shell", climber = id === "climber";
  if (p.family === "serpent") {
    const neck = s.down ? 2 : royal ? 23 : 14;
    b(p.hide, 3,0,0, 19,5,8, "hide", -2);
    b(p.accent, 18,2,0, 7,3,4, "steel");
    for (let i = 0; i < neck; i += 4) {
      const x = Math.min(i, neck-i);
      b(p.hide, x,i,0, 8,6,7, "hide");
      b(p.accent, x,i,0, 2,4,3, "steel");
      b(royal ? I.crown : I.shell, x+8,i+3,2, 2,4,3, "steel");
    }
    m.joint(s.reach, neck+s.rise, 0, () => {
      b(p.hide,-7,2,0, 16,6,9, "hide");
      b(I.coal,-6,-1,0, 13,4,6);
      b(p.hide,-6,-3,0, 14,2,6);
      for (const j of [-6,-3,0,3]) b(I.beard, j,s.lift ? 0 : -1,-1, 1,3,1);
      if (royal) for (let j = 0; j < 3; j++) b(I.crown, j*3,8,1, 2,3+j,3, "steel");
      b(I.coal, 0,4,-1, 5,3,1);
      if (!s.hit && !s.down) b(I.litEye, 1,4,-1, 2,2,1, "glass");
    });
    return;
  }
  const base = s.down ? 1 : shell ? 2 : climber ? 9 : 4;
  if (shell) {
    b(I.jade,-3,0,0, 27,5,9, "hide");
    b(p.hide, 3,base+2,0, 17,17,12, "bed");
    for (let i = 0; i < 4; i++) b(I.shell, 4+i*4,base+19,2, 2,3,4, "rock");
    // Raised square whorl on the flank.
    for (const [x,y,w,h] of [[0,0,13,2],[0,0,2,13],[0,11,13,2],[11,4,2,8],[5,4,7,2],[5,4,2,5],[5,7,4,2]] as const)
      b(p.accent, 5+x,base+4+y,-1, w,h,2);
  } else {
    for (let j = 0; j < 3; j++) {
      const x = j*6;
      for (const z of [0,6]) {
        b(p.accent, x-1,0,z, 2,base+2,3, "hide", z ? -4 : -1);
        b(p.accent, x-2,0,z, 2,2,3);
      }
      b(p.hide, x,base,0, 6,8-j,9, "hide", j%2 ? -2 : 0);
      b(p.accent, x+2,base+7-j,1, 2,4-j,3, "leaf");
    }
    if (climber) for (const x of [-6,17]) {
      b(p.hide, x,1,0, 3,base+5,4, "hide");
      b(I.iron, x-2,0,-1, 5,3,5);
    }
  }
  m.joint(-6+s.reach, base+2+s.rise, 0, () => {
    b(I.deep, 0,0,0, 9,6,7, "hide");
    for (const x of [0,5]) {
      b(I.jade, x,3,0, 2,6,2);
      b(I.key, x-1,6,-1, 4,4,4);
      if (!s.hit && !s.down) b(climber ? I.gold : I.drip, x,7,-1, 2,2,1, "glass");
    }
    b(I.beard, 0,-1,0, 2,2,2);
  });
}

export function modelOf(key: string, pose: string) {
  const m = new Model();
  const id = nameOf(key), p = look(key), s = stance(pose);
  if (p.family === "person") miner(m, id, p, s);
  else if (p.family === "stone") crag(m, id, p, s);
  else if (p.family === "serpent" || p.family === "crawler" || p.family === "shell") lake(m, id, p, s);
  else beast(m, id, p, s);
  return m;
}

const projection = cached(64, name => {
  const [key, pose] = name.split(":");
  return modelOf(key!, pose!).project(key === "hero");
});
export const figure = (key: string, pose = "idle") => projection(`${key}:${pose}`);
export function figureAspect(key: string) {
  const r = figure(key);
  return r.w / r.h;
}

// The page owns the figure's slot. Build its parts at the required number
// of whole cells, then sample the skin in that grid. Never stretch a pose.
const fitted = cached(120, name => {
  const [key, pose, height] = name.split(":");
  return modelOf(key!, pose!).project(key === "hero", Number(height)/figure(key!).h);
});
export const onGrid = (key: string, pose: string, cells: number) => fitted(`${key}:${pose}:${cells}`);
