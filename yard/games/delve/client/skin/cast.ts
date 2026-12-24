// One coarse lattice per model. Poses move joints by whole cells, preserving
// the skin of every part. All foes face left. Reflect Wren in model space.
import { LIES, SLEEPS } from "../foe-looks.ts";
import { INK as I } from "../skin.tsx";
import { Model, cached } from "./voxels.ts";
import { adder } from "./adder.ts";
import { kingsHead } from "./kings-head.ts";
import { BLOW, FOE_BLOWS, STILL, type Blow, type BlowName } from "./foes.ts";
import { gilded } from "./gilded.ts";
import { poseAt } from "./motions.ts";
import { ROSE } from "./places/rose.ts";
import { tool, type Tool } from "./tools.ts";
import { asleep, badger } from "./badger.ts";
import { geode, halves } from "./geode.ts";
import { HOUSE_POSES, ruin, walker } from "./walker.ts";
import { HANGS, NAPE, braid, face } from "./wren.ts";

type Family = "person" | "stone" | "beast" | "bear" | "thaw" | "serpent" | "shell" | "crawler" | "house" | "toad";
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
  badger: animal("bear", I.slate, I.rime),
  thaw: animal("thaw", I.jade, I.ice),
  stone: animal("stone", I.slate, I.moss),
  pebble: animal("stone", I.stone, I.mantle),
  ringstone: animal("stone", I.slateDeep, I.ice),
  tor: animal("stone", I.granite, I.rootsMetal),
  geode: animal("stone", I.granite, I.lakeIron),
  noonman: person(I.furPale, I.mane, I.mask, "pick"),
  delver: person(I.tile, I.peat, I.furPale, "mattock"),
  delver2: person(I.tile, I.peat, I.furPale, "mattock"),
  eel: animal("serpent", I.water, I.ice),
  serpent: animal("serpent", I.jade, I.crown),
  adder: animal("serpent", I.jade, I.coal),
  shell: animal("shell", I.shellDeep, I.ash),
  crawler: animal("crawler", I.shell, I.moss),
  climber: animal("crawler", I.furPale, I.slate),
  toad: animal("toad", I.pine, I.furPale),
  watch: person(I.slate, I.iron, I.skin, "spear"),
  maren: person(I.apron, I.greyHair, I.skin, "maul"),
  hod: person(I.pack, I.furDeep, I.skin, "trowel"),
  foreman: person(I.oak, I.crown, I.furPale, "maul"),
  household: person(I.wine, I.brass, I.mask, "lamp"),
  tender: person(I.dress, I.beard, I.mask, "trowel"),
  tender2: person(I.wine, I.slate, I.mask, "staff"),
  hungry: animal("beast", I.folkDeep, I.amber),
  hound: animal("beast", I.slate, I.iron),
  thief: animal("beast", I.folk, I.lamp),
  stowe: person(I.mantleDeep, I.crown, I.slate, "staff"),
  kinggold: person(I.gold, I.crown, I.slate, "staff"),
  kinghouse: animal("house", ROSE.wall, ROSE.roof),
  toll: person(I.tile, I.oak, I.mask, "cudgel"),
  hornblower: person(I.copper, I.brass, I.mask, "horn"),
  bearer: person(I.iron, I.wine, I.mask, "shield"),
  hallminer: person(I.mantleDeep, I.slateDeep, I.mask, "pick"),
};

/** A foe's art key says what its own rule has it do now after a `+` (foe-looks.ts): `enemy/delve_shell+shut`. It is stood and sized as it is without. */
export const plain = (key: string) => key.split("+")[0]!;
const nameOf = (key: string) => plain(key).replace(/^enemy\//, "").replace(/^delve_/, "");
const look = (key: string) => cast[nameOf(key)] ?? cast["household"]!;
export const ownLook = (key: string) => Object.hasOwn(cast, nameOf(key));
export const familyOf = (key: string): Family => look(key).family;
/** What flies off it where it is struck. */
export function inksOf(key: string): readonly string[] {
  const l = look(key);
  return l.family === "person" ? [l.coat, l.hood, l.coat] : [l.hide, l.accent, l.hide];
}

const poses = ["idle", "attack", "contact", "hit", "recover", "defeat"] as const;
const unarmed = poses.filter(p => p !== "contact");
export const posesOf = (key: string) => ["person", "house"].includes(look(key).family) || ["tor", "adder", "badger", "geode", "toad", "serpent", "thaw", "shell", "hungry"].includes(nameOf(key)) ? poses : unarmed;

const FAMILY_BLOWS: Readonly<Record<Family, readonly [BlowName, BlowName]>> = {
  person: ["chop", "stand"], stone: ["slam", "stand"], beast: ["bite", "howl"], bear: ["maul", "roar"], thaw: ["gore", "roar"],
  serpent: ["lash", "stand"], shell: ["drop", "stand"], crawler: ["stab", "stand"], house: ["drop", "stand"], toad: ["gulp", "stand"],
};
/** How a foe strikes, and what it does when it strikes at no one (foes.ts). */
export const blowsOf = (key: string) => FOE_BLOWS[nameOf(key)] ?? FAMILY_BLOWS[look(key).family];

const DIGITS: Readonly<Record<number, readonly string[]>> = {
  1: ["....###....", "...####....", ".######....", ".######....", "....###....", "....###....", "....###....", "....###....", "....###....", "....###....", "....###....", "....###....", ".#########.", ".#########.", ".#########."],
  2: ["..#######..", ".#########.", "####...####", "###.....###", "........###", "........###", ".......###.", "......###..", ".....###...", "....###....", "...###.....", "..###......", "###########", "###########", "###########"],
  3: ["..#######..", ".#########.", "####...####", "###.....###", "........###", ".......####", "....######.", "....#####..", "....######.", ".......####", "........###", "###.....###", "####...####", ".#########.", "..#######.."],
  4: ["......####.", ".....#####.", ".....#####.", "....###.##.", "...###.###.", "...###.###.", "..###..###.", ".###...###.", "###....###.", "###########", "###########", "###########", ".......###.", ".......###.", ".......###."],
  5: ["###########", "###########", "###########", "###........", "###........", "########...", "##########.", "###....####", "........###", "........###", "........###", "###.....###", "####...####", ".#########.", "..#######.."],
};

/** How a foe holds itself while it does a thing of its own; one that has no row stands as ever. */
const DOING: Readonly<Record<string, Partial<Blow>>> = {
  horn: { arm: 104, hand: 0, tilt: 9, nod: 10 },
  hangs: { up: 6, nod: -22, tilt: -6 },
  // The Den Mother low and ready to snap. The Bear: its head comes up, it shows its teeth, and its front comes off the
  // ground; no higher than its number hangs.
  bristles: { low: 3, tilt: -7, nod: 6, jaw: 4, reach: -2, stride: 12 },
  gapes: { low: 1, nod: -4, jaw: 4, reach: -2 },
  cold: { nod: -6, jaw: 1 },
  "hears-1": { nod: 12, reach: -1, low: 1 },
  "hears-2": { tilt: 11, rise: -4, low: 3, jaw: 4, stride: 14 },
  "hears-3": { tilt: 26, nod: -14, rise: -6, reach: -2, low: 4, jaw: 6, stride: 34 },
  // He who waits with the boss, as her digs feed him (../digon.tsx): his mouth opens further with each.
  fed1: { jaw: 1, nod: 3 },
  fed2: { jaw: 2, nod: 5 },
  fed3: { jaw: 3, nod: 7 },
  fed4: { jaw: 4, nod: 9, low: 1 },
  fed5: { jaw: 5, nod: 11, low: 1 },
  fed6: { jaw: 6, nod: 13, low: 2 },
};
/** How long his teeth have grown on it, in cells over his own. */
const fedOf = (s: { readonly doing: string }): number => Number(/^fed(\d)$/.exec(s.doing)?.[1] ?? 0);
/** How often the Badger has been woken. */
const wokenOf = (s: { readonly doing: string }): number => Number(/^woken-(\d)$/.exec(s.doing)?.[1] ?? 0);
/** The most that can be seen of it. */
export const MOST_FED = 6;

/** Three poses of a strike, the recoil and the fall, for a picture; or a blow's body as it is on this frame, its eyes closed where it is `felled`. The shell moves the feet. */
function stance(pose: string, blow: Blow = STILL, key = "") {
  const doing = key.split("+")[1] ?? "", body = blow === STILL && pose === "idle" ? DOING[doing] : undefined;
  if (body !== undefined) blow = { ...STILL, ...body };
  if (blow !== STILL) return { ...blow, doing, strike: false, lift: blow.jaw >= 2, down: false, hit: pose === "felled" };
  const strike = pose === "contact", lift = pose === "attack", down = pose === "defeat", hit = pose === "hit";
  return {
    ...STILL,
    doing,
    strike, lift, down, hit,
    reach: strike ? -4 : hit ? 2 : lift ? 1 : pose === "recover" ? -1 : 0,
    rise: lift ? 3 : hit ? 1 : down ? -5 : strike ? -2 : 0,
  };
}
type Stance = ReturnType<typeof stance>;

/** What `build` adds, turned `deg` about (x, y) in the plane of the stage: above 0 what points at her goes up, and what stands tips back. */
function about(m: Model, x: number, y: number, deg: number, build: () => void) {
  if (deg === 0) return build();
  const a = -deg*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: [x,y,0], axes: [[c,s,0],[-s,c,0],[0,0,1]] }, () => m.joint(-x,-y,0,build));
}

/**
 * The iron-bound box on the Toll-taker's belt, a card of hers standing up in it for each he has; and, while there is one
 * in her hand he will take, his other hand held out for it, which goes to her hand and to the box as he takes it.
 */
function tollBox(m: Model, leg: number, s: Stance) {
  const b = m.add.bind(m), [, held = "0", asks] = /^box-(\d)(-asks)?$/.exec(s.doing) ?? [], n = Number(held), y = leg;
  b(I.wood, 3,y,-7, 13,6,5, "grain");
  b(I.oak, 2.5,y+6,n === 0 ? -7.5 : -3, 14,n === 0 ? 2 : 5,n === 0 ? 6 : 1.2, "grain");
  for (const x of [4,13]) {
    b(I.iron, x,y-.4,-7.6, 1.8,6.4,6, "steel");
    if (n === 0) b(I.iron, x,y+6,-8, 1.8,2.6,7, "steel");
  }
  b(I.brass, 7.5,y+2.4,-7.8, 4,3.6,1, "steel");
  b(I.coal, 9,y+3.2,-8.2, 1,1.8,1);
  for (let i = 0; i < n; i++) {
    // Side by side with a gap between, each second one a little higher, so that they can be counted.
    const back = i > 3, x = 3.4+(i%4)*3.4+(back ? 1 : 0), z = back ? -4 : -6.4, up = y+(back ? 9.6 : 4.6)+(i%2)*1.6;
    b(I.paper, x,up,z, 2.3,6,1, "weave", back ? -2 : 0);
    b([I.azure, I.scarf, I.crown, I.moss][i%4]!, x+.2,up+2.8,z-.5, 1.9,1.9,1);
  }
  if (asks === undefined) return;
  const x = -15+s.hand;
  b(I.tile, x+4,leg+3,-8, 12-Math.min(0,s.hand),4,4, "weave");
  b(I.ash, x+3,leg+2.6,-8.4, 1.6,4.8,4.8, "steel");
  b(I.furPale, x-2,leg+2.6,-9.4, 5.4,2,6.4, "hide");
  for (const z of [-9.6,-7.4,-5.2]) b(I.furPale, x-4.6,leg+3,z, 2.8,1.6,1.6, "hide");
  b(I.furPale, x,leg+4.4,-4.4, 2,2.8,1.6, "hide");
}

/** The Mason in his own fight (mason.ts): his great maul with so many cut stones bound to it, its head on the floor while he is about nothing; or his long bar in its stead. */
const MASONS = /^m(\d)(-bar)?$/;
/** That maul, from its grip up. */
export function maul(m: Model, stones: number) {
  const b = m.add.bind(m);
  b(I.oak, 0,-6,0, 2.4,20,2.4, "grain");
  b(I.hair, -.2,-4,-.2, 2.8,5,2.8, "hide");
  b(I.brass, -1.2,8.6,-1.2, 4.8,2.4,4.8, "steel");
  b(I.slateDeep, -6,11,-3, 14,8,8, "steel");
  for (const x of [-6.6,6]) b(I.iron, x,10.6,-3.6, 2.6,8.8,9.2, "steel");
  const cut = (x: number, y: number, z: number, w: number, h: number, d: number, i: number) => {
    b(i%2 ? I.stone : I.slateLight, x,y,z, w,h,d, "bed", i%2);
    b(I.brass, x+w*.4,y-.4,z-.4, 1.6,h+.8,d+.8, "steel");
  };
  if (stones > 0) cut(-5,19,-3.4, 12,5,9, 0);
  if (stones > 1) cut(-13,11,-3.4, 6.4,9,9, 1);
  if (stones > 2) cut(8.6,11,-3.4, 6.4,9,9, 2);
  if (stones > 3) cut(-8,24,-4, 18,5,10, 3);
}
/** How far up the maul is taken as its head stands on the floor: a stone under it lifts it. */
const mauled = (stones: number) => 6+(stones > 0 ? 5 : 0)+(stones > 3 ? 5 : 0);
/** His long bar, held by its middle. */
function longBar(m: Model) {
  m.add(I.iron, 0,-15,0, 2.2,40,2.2, "steel");
  m.add(I.ash, -.3,-3,-.3, 2.8,7,2.8, "weave");
  m.add(I.brass, -.6,20,-.6, 3.4,2,3.4, "steel");
  m.add(I.rime, -.5,25,0, 3.2,5,2.2, "steel");
  m.add(I.rime, .4,30,.4, 1.4,3,1.4, "steel");
}

/** The King's crown: on his head, and off it (king.ts). */
export function crown(m: Model) {
  m.add(I.crown, 0,0,0, 16,3,12, "steel");
  for (let i = 0; i < 4; i++) m.add(I.crown, i*4,3,0, 3,i%2 ? 5 : 3,4, "steel");
  m.add(I.rootsMetal, 5,1,-1, 3,4,2, "glass");
}

function miner(m: Model, id: string, p: Person, s: Stance, emptyHands: boolean) {
  const b = m.add.bind(m);
  const hero = id === "hero", king = id === "stowe", smith = id === "maren", elder = id === "tender2";
  const his = smith ? MASONS.exec(s.doing) : null, stones = Number(his?.[1] ?? 0), hauls = his !== null && his[2] === undefined;
  const kings = id === "delver2", digger = id === "delver" || kings, blind = id === "noonman" || digger;
  const toll = id === "toll", wide = king || smith || toll || id === "foreman" || digger;
  const mask = !blind && p.face === I.mask;
  // LN7. Masks and work clothes specific to each of the Hall's trades.
  const hearth = id === "household", tender = id === "tender", pipes = id === "hornblower", guard = id === "bearer";
  const size = king || guard || toll ? 14 : wide || hearth ? 12 : tender ? 8 : 10;
  const leg = (s.down ? 3 : pipes || id === "noonman" ? 14 : guard || hearth || toll ? 7 : hero ? 10 : smith ? 8 : 11)-s.low;
  const neck = leg + (king ? 16 : toll ? 15 : pipes || elder ? 14 : wide ? 12 : tender ? 9 : 10);
  const boot = wide ? 5 : 4;
  for (const x of [-1, size-boot+1]) about(m, x+boot/2,leg, x < 0 ? s.stride : -s.stride, () => {
    b(hearth || tender || pipes || guard ? I.furDeep : I.trouser, x,1,1, boot,leg,5, "weave");
    b(I.peat, x,0,-1, boot,4,7, "hide");
    b(I.oak, x,2,-1, boot,1,7, "grain");
    b(I.coal, x,0,-1, boot,1,7);
  });
  const arm = wide ? 5 : hero ? 3 : 4;
  /** What hangs from her side's shoulder: it is swung as one. */
  const swung = (build: () => void) => about(m, 0,neck-3, s.arm, build);
  about(m, size/2,leg, s.tilt, () => {
  if (king || elder) {
    b(p.coat, -1,1,3, size+2,neck,7, "weave");
    b(I.brass, -1,1,3, size+2,2,7, "steel");
  }
  if (hearth || pipes || elder || tender || smith) {
    const skirt = hearth || elder ? 3 : 2;
    b(p.coat,-skirt,3,0,size+2*skirt,leg+1,8,"weave");
    b(hearth || pipes ? I.ash : I.iron,-skirt,3,-1,size+2*skirt,2,9,"steel");
    if (smith || tender) b(smith ? I.furDeep : I.apron,1,4,-2,size-2,neck-6,2,"hide");
  }
  if (pipes) {
    // Graduated pipes rise from a leather rack behind the horn.
    for (let i=0;i<3;i++) {
      const h=20+4*i;
      b(I.brass,8+i*3,leg,7,2,h,3,"steel");
      b(I.gold,7+i*3,leg+h-2,6,4,3,5,"steel");
    }
    b(I.furDeep,8,leg+5,6,10,5,6,"hide");
  }
  if (guard) {
    b(I.slate,9,leg-1,0,12,9,9,"steel");
    b(I.brass,10,leg+6,-1,12,3,10,"steel");
    b(I.wine,-9,leg-5,-4,11,17,3,"weave");
    b(I.iron,-8,leg+11,-4,9,2,4,"steel");
  }
  if (hero || id === "hod") {
    b(I.pack, 4,leg+1,6, 10,10,5, "hide");
    b(I.oak, 10,leg+2,6, 4,2,6, "grain");
    b(hero ? I.ash : I.stone, 6,leg+11,6, 9,4,5, hero ? "weave" : "rock");
    b(hero ? I.peat : I.iron, 9,leg+11,6, 2,4,5);
  }
  const ore = Number(/^ore-(\d)$/.exec(s.doing)?.[1] ?? 0);
  if (ore > 0) {
    // What it has dug, in a creel on its back: a lump for each ore.
    b(I.furDeep, 9,leg+2,6, 11,9,8, "weave");
    b(I.wood, 8,leg+10,5, 13,2,10, "grain");
    for (let i=0;i<ore;i++) b(I.bluesilver, 9+(i%3)*4,leg+12+3*Math.floor(i/3),7+(i%2)*3, 4,4,4, "glass", i%3);
  }
  if (id === "watch") {
    // His lamp, on a short pole at his far shoulder: the block it lights is the course's (foe-things.tsx).
    b(I.oak, size+4,2,5, 2,neck+9,2, "grain");
    b(I.brass, size+1,neck+11,3, 8,2,6, "steel");
    b(I.lamp, size+2,neck+4,3, 6,7,5, "glass");
    b(I.brass, size+1,neck+3,3, 8,1,6, "steel");
  }
  if (kings) cloth(m, size+1,leg-5,5);
  if (id === "hod") for (let i=0;i<3;i++) {
    b(I.stone,9,leg+12+3*i,6,7,3,6,"rock",i);
    b(I.oak,13,leg+10,5,2,12,8,"grain");
  }
  b(p.coat, 0,leg,0, size,neck-leg,7, "weave");
  if (hero) b(p.coat, -1,leg-1,-1, size+2,3,9, "weave", 1);
  b(I.peat, 0,leg+2,-1, size,2,9, "hide");
  b(I.crown, 3,leg+2,-2, 3,2,1, "steel");
  for (let y = leg+5; y < neck; y += 3) b(I.brass, 4,y,-1, 1,1,1, "steel");

  if (toll) {
    // Stout: his belly goes before him, and his coat is let out over it.
    b(p.coat,-3,leg,-2,size+4,8,10,"weave");
    b(p.coat,-2,leg+8,-1,size+3,3,8,"weave");
    b(I.oak,-3,leg-1,-2,size+4,2,10,"hide");
    for (let i=0;i<2;i++) b(I.brass,1,leg+8+i*3,-2.6,1.8,1.8,1.4,"steel");
    tollBox(m, leg, s);
  }

  // Separate boots, gauntlets, cuffs, shoulder caps and the hand on the haft.
  const called = Number(/^calls-(\d)$/.exec(s.doing)?.[1] ?? 0);
  if (called > 0) {
    // The number he calls, chalked on a slate in his raised hand.
    b(p.coat, size,neck-7,2, arm+3,5,5, "weave");
    b(I.ash, size+arm+3,neck-7,1, 1,5,6, "steel");
    b(I.skin, size+arm+4,neck-8,0, 4,5,5, "hide");
    b(I.oak, size+1,neck-5,2, 15,19,2, "grain");
    b(I.key, size+2,neck-4,1, 13,17,1);
    (DIGITS[called] ?? []).forEach((row, y) => { for (const run of row.matchAll(/#+/g)) b(I.lamp, size+3+run.index,neck+11-y,0, run[0].length,1,1, "hide", 2); });
  } else about(m, size+arm/2,neck-1, s.arm*(king || his !== null ? 1 : .6), () => {
    b(p.coat, size,leg+5,1, arm,neck-leg-5,5, "weave");
    b(I.peat, size,leg+1,0, arm,4,5, "hide");
    b(king ? I.gold : I.ash, size,leg+5,0, arm,1,5, "steel");
    // The King's staff stands in this hand, so that it is seen whatever he has in his arm.
    if (king && !emptyHands) m.joint(size+arm-1,leg+2,-2, () => about(m, 1,0, s.wrist, () => tool(m, "royal")));
  });
  const gripX = (hero ? -6 : toll ? -10 : hauls ? -8 : -3) + s.reach + s.hand, gripY = leg + (p.item === "horn" ? 5 : toll ? 0 : 1) + s.rise;
  swung(() => {
    // An arm swung over the head is straight, and a little longer than one that hangs bent.
    const long = s.arm === 0 ? 0 : Math.min(0, s.rise);
    b(p.coat, -3,leg+2+long,1, arm,neck-leg-2-long,5, "weave");
    b(p.coat, Math.min(gripX,-1),gripY,0, 3-Math.min(gripX,-1),4,4, "weave");
  });
  if (king || smith || id === "watch" || id === "foreman") {
    for (const x of [-4, size-1]) {
      b(king ? I.mantle : I.granite, x,neck-3,0, 7,4,8, "steel");
      b(king ? I.crown : I.iron, x,neck-3,-1, 7,1,9, "steel");
    }
  }
  const scarf = hero ? I.scarf : king ? I.brass : mask ? I.mantle : I.copper;
  b(scarf, -1,neck-(hero ? 3 : 2),-1, size+2,hero ? 2 : 3,9, "weave");
  if (hero) {
    b(I.scarf, 9,neck-7,4, 7,3,3, "weave");
    b(I.scarf, 14,neck-11,4, 2,5,3, "weave");
  }
  m.joint(s.reach, neck + (s.down ? -2 : s.hit ? 1 : 0), 0, () => about(m, 5,0, s.nod-s.tilt*.6, () => {
    if (hero) {
      face(m, s.hit || s.down, 0);
      // A blow throws it forward over her shoulder, so her hit pose takes no more room behind her than her body does (table.tsx `HIT_REACH`).
      return s.hit ? braid(m, NAPE, 12, 18, 3) : braid(m, NAPE, ...HANGS);
    }
    if (king) return kingsHead(m, { bare: s.doing === "bare", shut: s.hit || s.down });
    const head = guard || digger ? 13 : tender ? 10 : 11;
    b(p.hood, -1,0,0, head,11,10, "weave");
    b(p.face, 0,0,-1, head-3,8,2, mask ? "rock" : "hide");
    if (hearth) {
      // The lintel of a little roof frames the hearth keeper's mask.
      for (let k=0;k<3;k++) b(I.copper,k*2-3,8+k*2,-2,15-k*4,2,13,"bed");
      b(I.lamp,3,9,-3,3,3,2,"glass");
    } else if (tender) {
      b(I.beard,-4,7,-3,16,3,14,"weave");
      b(I.copper,1,10,1,7,3,8,"weave");
      for (let i=0;i<3;i++) b(I.turfLit,9+i*2,1+i*2,3,3,6,4,"leaf");
    } else if (elder) {
      for (const x of [-1,7]) b(I.slate,x,10,1,4,7,7,"steel");
      b(I.brass,-1,9,0,12,2,10,"steel");
    } else if (pipes) {
      b(I.oak,-2,8,-2,13,2,12,"grain");
      b(I.ash,9,1,1,3,7,6,"hide");
      // At his lips, its mouth to her.
      if (s.doing === "horn") for (let j=0;j<6;j++) b(j%2 ? I.gold : I.brass,-3-2.6*j,.5+j*.5,-2-j*.3,2.8,2+j*1.5,2+j*.8,"steel",j === 5 ? 1 : 0);
    } else if (toll) {
      // The hat of his gate: a wide brim, a square crown, and its badge with a keyhole in it.
      b(I.oak,-5,8,-5,19,2,17,"hide");
      b(I.oak,-1,10,-1,11,6,10,"hide",-1);
      b(I.brass,-1.5,10,-1.5,12,2,11,"steel");
      b(I.gold,2,10,-2.6,5,6,1.4,"steel");
      b(I.coal,3.8,12.6,-3,1.6,1.6,1);
      b(I.coal,4.2,11,-3,.9,1.8,1);
      // Two chins.
      b(p.face,-1,-2,-2,11,3,4,"rock",-1);
    } else if (guard) {
      b(I.slateDeep,-3,6,-2,16,4,12,"steel");
      b(I.scarf,3,9,0,3,5,14,"weave");
      b(I.brass,3,0,-3,2,8,2,"steel");
    } else if (blind) {
      b(I.peat,-2,3,-2,head+1,3,12,"weave");
      if (id==="noonman") b(I.beard,-4,8,-3,17,2,15,"weave");
      else b(I.granite,-3,8,-2,16,5,12,"rock");
    }
    if (id === "hallminer" || id === "watch" || id === "foreman") {
      b(p.hood, -2,7,-2, 13,2,12, "steel");
      b(id === "hallminer" ? I.crown : I.iron, 3,7,-3, 3,4,3, "steel");
    }
    if (elder || smith || id === "foreman") {
      b(I.greyHair, 0,-3,-2, 8,5,3, "hide");
      b(I.beard, 2,-5,-2, 4,4,3, "hide");
    }
    if (mask) b(I.folkDeep, 0,3,-2, 8,3,1, "steel");
    for (const x of [0, 5]) {
      if (s.hit || s.down || blind) {
        b(I.key, x,4,-3, 3,1,1);
      } else if (mask) {
        b(I.litEye, x,4,-3, 2,2,1, "glass");
      } else {
        b(I.eye, x,3,-2, 3,2,1);
        b(I.key, x,3,-3, 2,3,1);
      }
    }
    b(mask ? I.slateDeep : I.furDeep, 2,1,-2, 2,1,1);
  }));
  if (s.doing.startsWith("laden")) {
    // What he carries off her course: the block, and on it the card, its face to her; or the one of them alone.
    if (s.doing !== "laden-card") b(I.stone, -14,leg-3,-9, 13,8,10, "rock");
    if (s.doing !== "laden-block") m.joint(0, s.doing === "laden" ? 0 : -5, 0, () => {
      b(I.paper, -14,leg+5,-7, 12,16,2, "weave");
      b(I.slateLight, -14,leg+5,-5, 12,16,1, "bed", -2);
      b(I.azure, -13,leg+11,-7.6, 10,6,1, "glass");
      b(I.coat, -10,leg+11,-8, 4,4,1);
      b(I.text, -13,leg+18.4,-7.6, 7,1.2,1);
      b(I.text, -11,leg+7.6,-7.6, 6,1.2,1);
    });
    b(p.coat, -6,leg+4,-8, 8,4,4, "weave");
    b(I.furDeep, -9,leg+3,-9, 5,4,4, "hide");
  }
  swung(() => {
    // The maul's head is down on the floor: its angle is told from there, and it slides up through his hand as it is.
    if (hauls && !emptyHands) m.joint(gripX, gripY+mauled(stones)*Math.max(0, 1-Math.abs(s.arm+s.wrist)/50), -3, () => about(m, 1,2, s.wrist-180, () => maul(m, stones)));
    else if (his !== null && !emptyHands) m.joint(gripX, gripY, -3, () => about(m, 1,2, s.wrist, () => longBar(m)));
    else if (!emptyHands && !king) m.joint(gripX, gripY, -3, () => about(m, 1,2, s.wrist, () => tool(m, p.item, hero ? I.slateLight : I.iron)));
    b(I.furDeep, gripX-1,gripY-1,-5, 4,4,4, "hide");
  });
  });
}

/** A beast's head, about the joint where its neck meets it. */
function muzzle(m: Model, id: string, p: Creature, s: Stance) {
  const b = m.add.bind(m);
  const bear = id === "bear", thaw = id === "thaw", dam = id === "dam", stone = id === "hound", rat = id === "gnawer", maw = id === "hungry";
  const grain = stone ? "rock" : "hide";
  const tall = maw ? 13 : bear ? 10 : 8;
  b(p.hide, 0,0,0, 10,tall,9, grain);
  const pricked = s.doing.startsWith("hears") ? 3 : 0;
  for (const x of [0,7]) {
    // The ear away from her, turned to what is behind it.
    if (x === 7 && s.doing === "ear") {
      b(p.hide, x+1,tall,1, 4,rat ? 1 : 2,4, grain);
      b(dam ? I.copper : I.mane, x+4,tall,1, 2,1,3);
      continue;
    }
    b(p.hide, x,tall,1, 4,(bear ? 2 : rat ? 1 : 3)+pricked,4, grain);
    b(dam ? I.copper : I.mane, x+1,tall,0, pricked ? 2 : 1,(bear ? 1 : 2)+pricked,1);
  }
  b(stone ? I.iron : p.accent, stone ? -8 : -4,0,-1, stone ? 12 : 8,4,6, grain);
  if (thaw) for (const x of [-4,2]) b(I.rime,x,-3,-2,2,7,2,"steel");
  if (rat) b(I.mane,5,7,0,5,5,5,"hide");
  if (maw) b(I.slateDeep,-6,-4,-1,14,3,10,"rock");
  b(I.coal, stone ? -9 : -5,3,-2, 3,2,5, grain);
  b(I.coal, -4,maw ? -2 : 1,-2, 9,maw ? 8 : s.lift ? 3 : 1,2);
  for (const x of [0,6]) {
    b(I.key, x, tall-4,-1, 3,3,2);
    if (!bear && !rat) b(I.mane, x-1,tall-1,-1, 5,1,2, grain);
    if (!s.hit && !s.down) b(dam || stone ? I.gold : I.eye, x,tall-4,-2, 2,1,1, "glass");
  }
  if (rat || maw || thaw || dam || s.lift) for (const x of [-3,2])
    b(I.rime, x,maw ? 1 : -1,-2, 2,maw ? 4 : 3,1);
  if (maw) b(I.lamp, -1,-1,-3, 2,4,2, "glass");
  const fed = fedOf(s);
  if (fed > 0) for (const x of [-4,2]) b(I.rime, x,1-fed,-3, 2,2+fed,2);
  if (s.jaw > 0) {
    // The gape: its dark, the lower jaw below it and the teeth that stand in that.
    b(I.coal, -4,-s.jaw,0, 9,s.jaw+1,5);
    b(p.accent, -4,-s.jaw-2,-1, 9,2,6, grain);
    for (const x of [-4,-1,2]) b(I.rime, x,-s.jaw,-2, 1,2+(fed>>1),1);
    // Its breath, ready to go out over the blocks.
    if (s.doing === "cold") for (const [x,y,z,w] of [[-9,-4,0,2],[-13,-7,2,3],[-17,-5,-1,2],[-10,-9,-2,2],[-20,-9,1,2],[-15,-11,0,1.5]] as const) b(w === 2 ? I.azure : I.ice, x,y,z, w,w,w, "glass");
  }
}

function beast(m: Model, id: string, p: Creature, s: Stance) {
  const b = m.add.bind(m);
  const bear = id === "bear", thaw = id === "thaw", dam = id === "dam", stone = id === "hound";
  const rat = id === "gnawer", sack = id === "thief", maw = id === "hungry";
  const grain = stone ? "rock" : "hide";
  const leg = Math.max(2, (s.down ? 2 : rat || thaw ? 4 : bear || sack ? 6 : stone ? 11 : 8)-s.low);
  const high = bear ? 14 : dam || maw ? 11 : rat || stone ? 6 : 8;
  const length = rat ? 12 : bear ? 21 : thaw ? 18 : sack ? 13 : stone ? 19 : 16;
  const foot = bear || thaw ? 5 : 3;
  // The hind legs stand under it; the rest of it is turned about their hips.
  const hip = length-foot/2, trunk = (build: () => void) => about(m, hip,leg+2, s.tilt, build);
  for (const x of [0, length-foot]) for (const z of [0,6]) (x === 0 ? trunk : (build: () => void) => build())(() => about(m, x+foot/2,leg+2, (x === 0 ? 1 : -1)*(z ? .65 : 1)*s.stride, () => {
    const a = z ? x-2 : x;
    b(p.hide, a,0,z, foot,leg+3,3, grain, z ? -4 : -1);
    b(stone ? I.slateDeep : p.accent, a-1,0,z, foot+1,2,4, grain, z ? -4 : 0);
    if (bear || thaw) for (let i = 0; i < 3; i++) b(I.rime, a-1+i*2,0,z-1, 1,2,1);
  }));
  trunk(() => {
  b(p.hide, -1,leg,0, length+1,high,9, grain);
  b(p.accent, 0,leg,0, length,2,5, grain, -2);
  b(stone ? I.slateDeep : I.mane, -2,leg,0, 6,high+2,10, grain);
  if (bear) {
    b(p.hide,1,leg+8,0,12,10,11,"hide");
    b(I.mane,0,leg+9,0,6,8,12,"hide");
    b(p.accent,3,leg+9,-1,4,2,2,"hide");
  }
  if (rat) {
    for (let i=0;i<5;i++) b(I.furDeep,length+i*2,leg+4-Math.min(3,i)*2,4,3,2,2,"hide");
  }
  if (dam) {
    for (let i=0;i<4;i++) b(p.accent,-3+i*3,leg+high-3,-1,3,9-i*2,10,"hide",i-2);
    // Her hackles, up along her back.
    if (s.doing === "bristles") for (let i=0;i<5;i++) b(i%2 ? I.mane : p.accent,1+i*3,leg+high,2, 2,5-Math.floor(i/2),5,"hide",i%2);
    b(p.hide,length,leg+3,4,5,4,4,"hide");
    b(p.accent,length+3,leg-1,4,4,5,4,"hide");
  }
  if (maw && s.doing === "reach") {
    // Its long hand, out along the floor to the light it will eat.
    b(p.hide,-24,leg+3,-3,21,3,3,"hide",1);
    b(I.mane,-7,leg+2,-3,5,6,4,"hide");
    b(p.hide,-27,leg-3,-4,4,8,5,"hide");
    for (const z of [-5,-2,1]) b(I.rime,-29,leg-5,z,3,3,1,"steel");
  }
  if (maw) {
    for (let j=0;j<3;j++) b(I.amber,9+j*3,leg+high,2,2,j*3+3,3,"glass");
    b(I.mane,-5,leg,0,6,high+7,11,"hide");
  }
  if (!bear && !sack && !rat && !dam && !thaw) {
    for (let i = 0; i < 3; i++) b(p.accent, 6+i*3,leg+4,-1, 1,3,1, grain, -1);
    b(p.hide, length,leg+high-3,2, 6,3,3, grain);
    b(p.accent, length+5,leg+high-5,2, 3,3,3, grain);
  }
  if (sack || thaw) {
    b(thaw ? I.ice : I.pack, 7,thaw ? 0 : leg+4,-1, 12,15,12, thaw ? "glass" : "weave");
    const lights = /^sack-(\d)$/.exec(s.doing)?.[1];
    if (lights === undefined) b(thaw ? I.rime : I.lamp, 10,leg+7,-1, 5,4,3, "glass");
    // Its mouth hangs open on the lights in it, a lump of glass each.
    else {
      b(I.soot, 9,leg+4,-1.4, 7,14,1);
      for (let i = 0; i < Number(lights); i++) b(I.flame, i%2 ? 13.2 : 9.4,leg+4.6+Math.floor(i/2)*4.6,-2, 2.2,2.8,1, "glass", 3);
    }
    if (sack) for (const x of [7,16]) b(I.wood,x,leg+4,-2,2,16,13,"grain");
  }
  if (thaw || stone) for (let i = 0; i < 4; i++)
    b(p.accent, 1+i*4,leg+high,2, 3,3+i%2*3,5, "glass");
  if (sack) b(I.ash, 11,leg+18,0, 4,3,5, "grain");
  m.joint((bear ? -9 : -7)+s.reach, leg+high-6+s.rise, 0, () => about(m, 7,3, s.nod, () => muzzle(m, id, p, s)));
  });
}

/** A stone her third card has split: its two halves part, and as it falls they lie away from each other. */
function riven(m: Model, p: Creature, s: Stance) {
  const b = m.add.bind(m), open = s.down ? 52 : 13;
  for (const side of [-1,1]) {
    const x = side < 0 ? -1 : 7, inner = side < 0 ? 4.4 : 6.6;
    about(m, side < 0 ? 0 : 12,0, side*open, () => {
      b(I.slateDeep, x+.5,0,0, 5,6,7, "bed");
      b(p.hide, x,6,0, 6,15,10, "bed");
      b(p.hide, side < 0 ? -4 : 12,14,1, 4,7,7, "rock", -1);
      b(I.slate, side < 0 ? -5 : 11,11,-1, 6,6,7, "rock");
      b(p.hide, x,18,-1, 6,8,10);
      b(I.slate, side < 0 ? -1 : 7,24,-3, 6,3,11, "bed");
      b(I.stone, x+.5,27,-2, 5,3,10);
      // Where it broke it is pale and rough.
      for (let i = 0; i < 7; i++) b(i%2 ? I.stone : I.slateLight, inner+(i%3 === 0 ? side*.8 : 0),6+i*3,1, 1.4,3,8, "rock");
      about(m, x+3,14, side*18, () => {
        b(I.paper, x-1,10,-5, 9,11,2, "weave");
        b(I.azure, x,15,-5.6, 7,4,1, "glass");
        b(I.text, x,19.4,-5.6, 5,1.2,1);
      });
    });
  }
  for (let i = 0; i < 4; i++) b(i%2 ? I.slate : I.stone, 1+i*3,0,-3+i%2*4, 2+i%2,2,2, "rock");
}

/**
 * The Great Tor in its own fight (tor.ts): so many boulders that have come to it, on its fists and then on its shoulders, so
 * many plates of slate up before it, and how far it is broken (2026-12-23): whole, cracked from its seam, and at last with
 * its light breaking out of it all over and a shoulder and half its snow gone.
 */
const TORS = /^r(\d)p(\d)c(\d)$/;
/** The cracks that run out from its seam: to which side, and how far up it each begins; the first two are there at the first break. */
const SPLITS = [[-1,14],[1,9],[-1,5],[1,16],[1,3],[-1,19]] as const;

function crag(m: Model, id: string, p: Creature, s: Stance) {
  if (s.doing === "split") return riven(m, p, s);
  const b = m.add.bind(m);
  const its = id === "tor" ? TORS.exec(s.doing) : null, boulders = Number(its?.[1] ?? 0), plates = Number(its?.[2] ?? 0), broken = Number(its?.[3] ?? 0);
  const boulder = (x: number, y: number, z: number, n: number) => {
    b(I.stone, x,y,z, n,n,n, "rock");
    b(I.turf, x-.4,y+n-2,z-.4, n+.8,2.4,n+.8, "leaf");
    b(I.moss, x+1,y+2,z-.5, 3,3,1, "leaf");
  };
  const tor = id === "tor", small = id === "pebble", ring = id === "ringstone";
  const w = tor ? 20 : small ? 11 : 12;
  const h = s.down ? 3 : tor ? 23 : small ? 7 : ring ? 25 : 15;
  const leg = Math.max(1, (s.down ? 1 : small ? 3 : 6)-s.low);
  for (const x of [0, w-5]) about(m, x+2.5,leg, x === 0 ? s.stride : -s.stride, () => b(I.slateDeep, x,0,0, 5,leg,7, "bed"));
  about(m, w/2,leg, s.tilt, () => {
  b(p.hide, 0,leg,0, w,h,10, "bed");
  for (const side of [-1,1]) {
    const x = side < 0 ? -4 : w;
    const hand = side < 0 ? s.reach : 0;
    about(m, x+2,leg+h-1, s.arm, () => {
      b(p.hide, x,leg+h-7,1, 4,7,7, "rock", -1);
      b(I.slate, x+hand-1,leg+h-10+s.rise,-1, 6,6,7, "rock");
      if (boulders > (side < 0 ? 0 : 1)) boulder(x+hand-(side < 0 ? 5 : 1),leg+h-14+s.rise,-3, 11);
      // A fist swung over its head is swung on an arm.
      if (s.arm !== 0) b(I.slate, x,leg+h-12,0, 4,6,6, "rock");
    });
    if (tor) {
      const off = broken > 1 && side > 0;
      b(I.stone, x-3,leg+h-4,0, off ? 7 : 10,off ? 6 : 10,12);
      if (!off) b(I.turf, x-3,leg+h+6,0, 10,2,12, "leaf");
      if (boulders > (side < 0 ? 2 : 3)) boulder(side < 0 ? x-10 : x+5,leg+h-3,1, 9);
    }
  }
  m.joint(s.reach, leg+h+(s.hit ? 1 : 0), 0, () => {
    b(p.hide, 0,-3,-1, w,8,10);
    b(I.coal, 0,-1,-2, w,4,3);
    b(I.slate, -1,3,-3, w+2,3,11, "bed");
    if (!s.down && !s.hit) for (const x of tor ? [3,13] : [3])
      b(tor || ring ? I.litEye : I.lamp, x,0,-3, 4,2,1, "glass");
    b(ring ? I.ice : small ? I.turf : I.stone, 1,6,-2, w-2,3,10);
    if (tor || ring) b(I.rime, 3,9,0, broken > 1 ? 6 : w-7,tor ? 4 : 2,7);
    if (ring) b(I.rime, 0,6,-2, 3,8,5);
  });
  for (let i = 0; i < Math.floor(h/3); i++) {
    const x = Math.floor(w/2) - 1 + (i%3 === 1 ? 2 : 0);
    b(p.accent, x,leg+i*3,-1, 3,3,1, tor ? "glass" : "leaf");
    if (tor) b(I.gold, x,leg+i*3,-1, 1,2,1, "glass");
    if (broken > 1) b(I.lamp, x+.5,leg+i*3+.4,-1.5, 2,2.4,1, "glass", 3);
  }
  for (const [side, up] of SPLITS.slice(0, [0,2,6][broken])) for (let j = 0; j < 4; j++) {
    const x = side < 0 ? 7-j*2.2 : 12+j*2.2, y = leg+up+[0,1.4,.8,2.4][j]!;
    b(I.coal, x-.4,y-.5,-.7, 3,2.4,1);
    b(j < 2 ? I.flame : p.accent, x,y,-1.2, 2.3,1.3,1, "glass", 2);
  }
  // The bluesilver in it, where its stone has worn off the vein: a run of it for each ore.
  const vein = Number(/^vein-(\d)$/.exec(s.doing)?.[1] ?? 0);
  for (let i = 0; i < vein; i++) {
    b(I.bluesilver, 0+i*3.6,leg+h-4-i*2.2,-1.6, 4,3,2, "glass", i%2 ? -1 : 0);
    b(I.azure, 1+i*3.6,leg+h-5-i*2.2,-1.4, 3,1.2,2, "glass");
  }
  if (vein > 0) {
    b(I.bluesilver, w-3,leg+h+6,-2.4, 4,4,5, "glass", 1);
    b(I.bluesilver, -4.6,leg+h-4,0, 2,4,4, "glass");
  }
  // Slate over its seam, course on course: the light of that is seen between them.
  for (let i = 0; i < plates; i++) {
    b(I.slate, i%2 ? 3 : 2,leg+.6+i*7.2,-4, w-5,6.2,3, "bed", i%2 ? 1 : 0);
    b(I.moss, i%2 ? 12 : 4,leg+5+i*7.2,-4.5, 4,2,1, "leaf");
  }
  // The cards stuck in it, each cut in at a slant, and a crack from each. The one the row will leave in it is not in yet: its edge alone is, and it has made no crack.
  const [, into = "0", next] = /^stuck-(\d)(-comes)?$/.exec(s.doing) ?? [], stuck = Number(into);
  for (let i = 0; i < stuck+(next === undefined ? 0 : 1); i++) {
    const comes = i === stuck, y = leg+h-5-6*i+(comes ? 3 : 0), x = (i%2 ? w-5 : -5)+(comes ? (i%2 ? 4 : -4) : 0);
    about(m, x+4,y+2, i%2 ? 24 : -24, () => {
      b(I.paper, x,y-1,-5, 9,11,2, "weave");
      b(I.azure, x+1,y+4,-5.6, 7,4,1, "glass");
      b(I.text, x+1,y+8.4,-5.6, 5,1.2,1);
    });
    if (comes) continue;
    b(I.coal, i%2 ? 3 : 4,y-3,-1.4, 5,1.4,1);
    b(I.coal, i%2 ? 2 : 8,y-6,-1.4, 1.4,4,1);
  }
  });
}

function lake(m: Model, id: string, p: Creature, s: Stance) {
  const b = m.add.bind(m);
  const royal = id === "serpent", shell = id === "shell", climber = id === "climber";
  // On the Shell-Beast's back (2026-12-24): its belly lies on what it rides, and all it holds on with hangs down that one's near side.
  const rides = climber && s.doing.startsWith("rides"), grabs = s.doing.endsWith("grab");
  if (p.family === "serpent") {
    const neck = s.down ? 2 : royal ? 23 : 14;
    b(p.hide, 3,0,0, 19,5,8, "hide", -2);
    b(p.accent, 18,2,0, 7,3,4, "steel");
    // The neck bends a little at every length of it, and the head goes where the last one points.
    const joints = Math.ceil(neck/4);
    const length = (i: number): void => {
      if (i >= neck) return head();
      const x = Math.min(i, neck-i);
      about(m, x+4,i+1, s.bend/joints, () => {
        b(p.hide, x,i,0, 8,6,7, "hide");
        b(p.accent, x,i,0, 2,4,3, "steel");
        b(royal ? I.crown : I.shell, x+8,i+3,2, 2,4,3, "steel");
        length(i+4);
      });
    };
    const head = () => m.joint(s.reach, neck+s.rise, 0, () => about(m, 2,1, s.nod, () => {
      b(p.hide,-7,2,0, 16,6,9, "hide");
      b(I.coal,-6,-1,0, 13,4,6);
      b(p.hide,-6,-3,0, 14,2,6);
      if (s.jaw > 0) {
        b(I.coal,-6,-1-s.jaw,0, 12,s.jaw+1,6);
        b(p.hide,-6,-3-s.jaw,0, 14,2,6);
      }
      const fed = fedOf(s);
      for (const j of [-6,-3,0,3]) b(I.beard, j,(s.lift ? 0 : -1)-fed,-1, fed > 2 ? 2 : 1,3+fed,1);
      if (royal) for (let j = 0; j < 3; j++) b(I.crown, j*3,8,1, 2,3+j,3, "steel");
      b(I.coal, 0,4,-1, 5,3,1);
      if (!s.hit && !s.down) b(I.litEye, 1,4,-1, 2,2,1, "glass");
    }));
    length(0);
    return;
  }
  const base = Math.max(1, (s.down ? 1 : shell ? (/^shut/.test(s.doing) ? 0 : 2) : rides ? 1 : climber ? 9 : 4)-s.low);
  // Its own thread, up out of the picture.
  if (s.doing === "hangs") b(I.ash, 9,base+7,4, .3,90,.3, "weave", 2);
  about(m, shell ? 18 : 14,base, s.tilt, () => {
  const shut = /^shut/.test(s.doing);
  if (shell) {
    if (!shut) b(I.jade,-3,0,0, 27,5,9, "hide");
    else {
      // Head and foot are in, and its lid is to.
      b(I.ash,1,base+1,1, 3,15,11, "bed");
      b(I.shellDeep,0,base+4,3, 1,9,7, "rock");
      b(I.ash,-.5,base+6,5, 1,5,3, "bed");
    }
    b(p.hide, 3,base+2,0, 17,17,12, "bed");
    for (let i = 0; i < 4; i++) b(I.shell, 4+i*4,base+19,2, 2,3,4, "rock");
    // Raised square whorl on the flank.
    for (const [x,y,w,h] of [[0,0,13,2],[0,0,2,13],[0,11,13,2],[11,4,2,8],[5,4,7,2],[5,4,2,5],[5,7,4,2]] as const)
      b(p.accent, 5+x,base+4+y,-1, w,h,2);
    // The rings it has grown, each a band round it that stands out over its back, from its lid to its tail.
    const rings = Number(/-(\d)$/.exec(s.doing)?.[1] ?? 0);
    for (let i = 0; i < rings; i++) b(I.crown, 3.4+i*2.9,base+1.4,-1.6, 1.5,21.4,15, "steel");
  } else {
    for (let j = 0; j < 3; j++) {
      const x = j*6;
      if (rides) {
        about(m, x+2,base+3, (j-1)*14, () => {
          b(p.accent, x,base-5,-2, 3,8,3, "hide", -1);
          b(p.accent, x-1,base-6,-3, 4,2,3);
        });
      } else for (const z of [0,6]) {
        about(m, x,base+2, (j === 1 ? -1 : 1)*(z ? -1 : 1)*s.stride, () => {
          b(p.accent, x-1,0,z, 2,base+2,3, "hide", z ? -4 : -1);
          b(p.accent, x-2,0,z, 2,2,3);
        });
      }
      b(p.hide, x,base,0, 6,8-j,9, "hide", j%2 ? -2 : 0);
      b(p.accent, x+2,base+7-j,1, 2,4-j,3, "leaf");
    }
    if (s.doing === "rides-grab") {
      // Up there it has no room over its head: the arm is out before it, over the one it rides, the hook on its way to her.
      b(p.hide, -21,base+7,6, 22,3,4, "hide", 1);
      b(p.accent, -13,base+6,5, 5,5,6, "hide");
      b(I.iron, -25,base+3,5, 4,8,5, "steel");
      b(I.rime, -23,base+1,5, 5,3,4, "steel");
    } else if (s.doing === "grab") {
      // Its long arm, straight up and over its own head, the hook hanging there: it clears the back of one that stands in front (2026-12-22).
      b(p.hide, -5,base+2,0, 3,22,4, "hide");
      b(p.hide, -12,base+22,0, 9,3,4, "hide", 1);
      b(p.accent, -7,base+20,-1, 6,6,6, "hide");
      b(I.iron, -14,base+14,-1, 4,11,5, "steel");
      b(I.rime, -12,base+12,-1, 5,3,4, "steel");
    }
    if (rides) for (const x of grabs ? [18] : [-5,18]) {
      b(p.hide, x,base-5,-1, 3,10,4, "hide");
      b(I.iron, x-(x < 0 ? 0 : 2),base-7,-2, 5,3,5, "steel");
    } else if (climber) for (const x of grabs ? [17] : [-6,17]) about(m, x+1,base+5, x < 0 ? s.arm : 0, () => {
      b(p.hide, x,1,0, 3,base+5,4, "hide");
      b(I.iron, x-2,0,-1, 5,3,5);
    });
  }
  if (!shut) m.joint(-6+s.reach, base+2+s.rise, 0, () => about(m, 7,2, s.nod, () => {
    b(I.deep, 0,0,0, 9,6,7, "hide");
    for (const x of [0,5]) {
      b(I.jade, x,3,0, 2,6,2);
      b(I.key, x-1,6,-1, 4,4,4);
      if (!s.hit && !s.down) b(climber ? I.gold : I.drip, x,7,-1, 2,2,1, "glass");
    }
    const fed = fedOf(s);
    b(I.beard, 0,-1-fed,0, 2,2+fed,2);
    if (fed > 0) b(I.beard, 4,-1-fed,0, 2,2+fed,2);
  }));
  });
}

/** What the gas is made of, and the skin it swells. */
const GAS = I.moss;
/**
 * The Gas Toad (2026-12-24), a cut-out for now: as wide as the tunnel, sitting at the row's end with its mouth open, the
 * sack under its chin as big as its gas is wide (`gas-3`: over three blocks).
 */
function squat(m: Model, p: Creature, s: Stance) {
  const b = m.add.bind(m), gas = Number(/^gas-(\d)$/.exec(s.doing)?.[1] ?? 0), low = s.down ? 5 : s.low;
  // The hind leg folded at its side, and the feet out before it.
  b(p.hide, 20,0,-3, 17,13-low/2,5, "hide", 1);
  b(p.hide, 14,0,-4, 21,3,7, "hide", -1);
  for (const z of [-3,9]) about(m, 8,10, s.stride*(z < 0 ? 1 : -.6), () => {
    b(p.hide, 5,0,z, 6,14-low,4, "hide", z < 0 ? 0 : -3);
    b(p.hide, 0,0,z-1, 10,2.6,6, "hide", z < 0 ? -1 : -4);
  });
  about(m, 26,4, s.tilt, () => {
    b(p.hide, 3,3-low/3,0, 34,13-low/2,13, "hide");
    b(p.hide, 5,16-low,1, 28,6,11, "hide", 1);
    b(p.hide, 9,22-low,2, 18,3,9, "hide", 2);
    b(p.accent, 3,3-low/3,-.6, 13,9-low/2,3, "hide", -2);
    // Warts along its back.
    for (const [x,y] of [[12,24],[18,25],[24,23],[30,20],[34,15],[27,17],[21,20]] as const) b(I.turf, x,y-low,1, 3,2.4,3, "leaf", 1);
    m.joint(s.reach, 14-low+s.rise, 0, () => about(m, 10,4, s.nod, () => {
      const gape = 2.4+s.jaw*.8;
      // The sack hangs from its jaw, and the more it holds the further it stands out towards her.
      const w = 7+2.6*gas, h = 4+2.5*gas;
      if (!s.down) b(gas === 0 ? p.accent : GAS, 7-w,1-gape-h,-1.4-gas*.5, w,h,8+gas, gas === 0 ? "hide" : "glass", gas === 0 ? -1 : 1);
      b(p.hide, -8,-gape,0, 20,2.6,12, "hide", -1);
      b(I.coal, -7,2-gape,.6, 16,gape,10);
      b(I.dress, -6,2-gape,.2, 11,1,8, "hide");
      b(p.hide, -9,2,0, 22,7,12, "hide");
      for (const z of [-1,8]) {
        b(p.hide, 0,8,z, 8,5,5, "hide", z < 0 ? 1 : -2);
        if (!s.hit && !s.down) { b(I.litEye, 0,9,z-.6, 5,3,4, "glass"); b(I.coal, 1,10,z-1, 3,1,1); }
      }
      b(I.coal, -9.4,6,2, 1,1.4,2);
    }));
  });
}

/** A beast's head by itself, on a neck that ends where its shoulders would begin: what it holds over a block of the course. */
export function headOf(m: Model, key: string, blow: Partial<Blow> = {}) {
  const id = nameOf(key), p = look(key) as Creature, s = stance("idle", { ...STILL, ...blow }, key);
  about(m, 7,3, s.nod, () => {
    m.add(id === "hound" ? I.slateDeep : I.mane, 5,-6,0, 7,13,10, id === "hound" ? "rock" : "hide");
    m.add(p.hide, 7,-9,1, 7,9,8, id === "hound" ? "rock" : "hide", -2);
    muzzle(m, id, p, s);
  });
}

/**
 * The King's cloth as it hangs in his hall (land.ts `hall`), on a pole: what tells his own digger from the meadow's
 * (2026-12-23, as asked: "one thing about him that says so (what a digger of the King's would carry, not a crown)").
 */
function cloth(m: Model, x: number, y: number, z: number) {
  const b = m.add.bind(m);
  b(I.oak, x+3,y,z+1, 2,27,2, "grain");
  b(I.oak, x-1,y+24,z, 11,2,2, "grain");
  b(I.mantle, x,y+6,z-.5, 9,18,1.5, "weave");
  b(I.gold, x+3.5,y+9,z-1.2, 2,12,1, "steel");
}

/** The earth one went down through. A Great Digger's mattock stands out of it by the haft, and the King's own has his cloth there too; the Badger has his claws and leaves nothing. */
function heap(m: Model, id: string) {
  const b = m.add.bind(m);
  b(I.peat, -8,0,-3, 30,4,12, "rock", 1);
  b(I.furDeep, -4,4,-1, 21,4,9, "rock");
  b(I.peat, 1,8,1, 11,3,6, "rock", 2);
  b(I.granite, -11,0,-5, 5,3,5, "rock", 2);
  b(I.granite, 18,3,-3, 5,3,5, "rock", 1);
  if (id === "badger") return;
  about(m, 8,8, -24, () => {
    b(I.oak, 7,6,3, 3,18,3, "grain");
    b(I.copper, 6.5,18,2.5, 4,5,4, "weave", 2);
  });
  if (id === "delver2") cloth(m, 14,2,4);
}

/** A whole figure, as part of a model. */
export function standIn(m: Model, key: string, pose: string, blow?: Blow) {
  const id = nameOf(key), p = look(key), lies = pose === "defeat" && key.endsWith(`+${LIES}`) && p.family === "person";
  const s = stance(lies ? "hit" : pose, blow, key);
  // One who lies there for the Mender is flat on his back, his feet to her.
  if (lies) return m.joint(-19,1,0, () => about(m, 13,0, 86, () => miner(m, id, p as Person, { ...s, reach: 0, rise: 0, arm: -34 }, true)));
  if (s.doing === "under") return heap(m, id);
  if (s.doing === SLEEPS) return asleep(m, about);
  if (id === "geode" && (pose === "defeat" || pose === "felled")) return halves(m, about);
  // On the stage it walks by itself (king-house.ts); these are its pictures anywhere else, where there is no WebGL too.
  if (p.family === "house") return pose === "defeat" ? ruin(m) : walker(m, HOUSE_POSES[pose]);
  if (id === "kinggold") {
    // With all his gold on him, or as many pieces of it as the stage says (king-gold.ts).
    const [, on, bare] = /^gold(\d)(bare)?$/.exec(s.doing) ?? [];
    return m.joint(0,s.up,0, () => gilded(m, pose === "defeat" ? { ...s, low: 7, nod: -20 } : s, on === undefined ? pose === "defeat" ? 0 : undefined : Number(on), { bare: bare !== undefined }));
  }
  about(m, 7,9, s.spin, () => m.joint(0,s.up,0, () => {
  if (id === "badger") badger(m, s, wokenOf(s), about);
  else if (id === "geode") geode(m, s, about);
  else if (p.family === "person") miner(m, id, p, s, pose === "empty" || (id !== "stowe" && s.doing.startsWith("laden")) || s.doing === "horn");
  else if (p.family === "stone") crag(m, id, p, s);
  else if (id === "adder") adder(m, s);
  else if (p.family === "serpent" || p.family === "crawler" || p.family === "shell") lake(m, id, p, s);
  else if (p.family === "toad") squat(m, p, s);
  else beast(m, id, p, s);
  }));
}

export function modelOf(key: string, pose: string, blow?: Blow) {
  const m = new Model();
  standIn(m, key, pose, blow);
  return m;
}

/** The Geode in a picture that does not move, each a moment of what it does on the stage (foes.ts): rocked back with its lid wide, on her with it shut, struck, and on its way home. */
const STOPS: Readonly<Record<string, readonly [blow: BlowName, at: number]>> = { attack: ["snap", .34], contact: ["snap", .5], hit: ["rock", .14], recover: ["snap", .76] };
/** A figure as its pictures have it, where the stage does not move it itself. */
function pictured(key: string, pose: string) {
  const stop = nameOf(key) === "geode" ? STOPS[pose] : undefined;
  return modelOf(key, pose, stop === undefined ? undefined : poseAt(BLOW[stop[0]], stop[1], 0, STILL));
}

const projection = cached(64, name => {
  const [key, pose] = name.split(":");
  return pictured(key!, pose!).project(key === "hero");
});
export const figure = (key: string, pose = "idle") => projection(`${key}:${pose}`);
/** How many cells a figure stands: every pose of it, and all it does, is drawn at the size this gives. */
export const tallOf = (key: string) => figure(plain(key)).h;
export function figureAspect(key: string) {
  const r = figure(plain(key));
  return r.w / r.h;
}

// The page owns the figure's slot. Build its parts at the required number
// of whole cells, then sample the skin in that grid. Never stretch a pose.
const fitted = cached(120, name => {
  const [key, pose, height] = name.split(":");
  return pictured(key!, pose!).project(key === "hero", Number(height)/tallOf(key!));
});
export const onGrid = (key: string, pose: string, cells: number) => fitted(`${key}:${pose}:${cells}`);
