// Every place there is to fight in, once: who is met there, what a blow throws up off its floor, and the colour of the plain ground
// under its picture. A place says something of whoever stands in it. No ordinary place has more than two fights, so none is seen a third
// time in an act (a road deals no fight twice while there is another), and a boss's place is seen with the boss and never before: until
// 2026-12-29 seventeen fights of the first act stood in one wood, and the Upholsterer's street had been walked through five times.
// Its picture is book/pic/<name>.webp (tools/plates.mjs), its field the act's (book/Leaf.tsx `fieldOf`), what falls there Falls.tsx's.

type Ink = readonly [r: number, g: number, b: number, a: number];
/** What lies about there, to be thrown up off it: leaves, which turn over as they come down, or crumbs. */
export type Litter = { readonly leaf: boolean; readonly bits: readonly Ink[] };
type Place = { readonly fights: readonly string[]; readonly litter?: Litter; /** The plain ground at the foot of its picture, on which words are read: dark, whatever its colour is. */ readonly foot?: string };

const ink = (hex: string, a = 1): Ink => [1, 3, 5].map((i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 100) / 100).concat(a) as unknown as Ink;
const leaves = (...of: string[]): Litter => ({ leaf: true, bits: of.map((c) => ink(c)) }), crumbs = (...of: string[]): Litter => ({ leaf: false, bits: of.map((c) => ink(c)) });

const BEECH = leaves("#8c5c2e", "#704726", "#a37340", "#5c4029", "#b38c59"), STONE = crumbs("#bdb39e", "#998f7d", "#dbd1bd");

export const ACT1: Readonly<Record<string, Place>> = {
  // The keeper of the wood has left his gate open.
  gate: { fights: ["a1_watchman", "a1_waiting"], litter: leaves("#4f7a45", "#3a5c34", "#6d8f4c"), foot: "#46391f" },
  "hanger-wood": { fights: ["a1_trapjaw"], litter: BEECH },
  // Whoever eats snails goes where the snails eat.
  mushrooms: { fights: ["a1_bitten"], litter: crumbs("#e8d2ac", "#b05e30", "#7c8a4c"), foot: "#35401f" },
  ford: { fights: ["a1_flies"], litter: { leaf: false, bits: [ink("#a9c3d2", 0.85), ink("#6f93ad", 0.8), ink("#c4b89c")] }, foot: "#2f4450" },
  // They come out when it rains.
  hilltop: { fights: ["a1_longface"], litter: crumbs("#8d9c62", "#6a7a48", "#b9c4c4"), foot: "#3c4a35" },
  // The dealer has run away from his load, and somebody is helping himself.
  cart: { fights: ["a1_seam"], litter: crumbs("#ece2cc", "#c9bda2", "#5e8c7a"), foot: "#46442f" },
  // What a Corpse-carrier has on its back it has from the pismires' door.
  anthill: { fights: ["a1_pismires", "a1_heap"], litter: crumbs("#c49452", "#8a5c33", "#dcb877"), foot: "#463420" },
  charcoal: { fights: ["a1_tempers", "a1_nest"], litter: crumbs("#302e32", "#55504e", "#141316"), foot: "#2b292b" },
  // What the Sextons bury, and those who live on it.
  burial: { fights: ["a1_sextons", "a1_widow"], litter: crumbs("#4a3a2c", "#6a523c", "#7a8c54"), foot: "#38291d" },
  // Keds sit in the bracken and wait for whatever comes by.
  bracken: { fights: ["a1_keds", "a1_diggers"], litter: leaves("#a9803f", "#7c5a2c", "#8aa048"), foot: "#40461f" },
  "sand-pit": { fights: ["a1_antlion"], litter: crumbs("#d1b580", "#b39461", "#e0c999") },
  log: { fights: ["a1_slater"], litter: crumbs("#b06e3a", "#7a4524", "#d2935a"), foot: "#3c2417" },
  yard: { fights: ["a1_annis"], litter: crumbs("#d9b06a", "#b98c4a", "#a66030"), foot: "#4a371d" },
  "fallen-oak": { fights: ["a1_stag"], litter: crumbs("#736657", "#54473b", "#998c78") },
  "chalk-hole": { fights: ["a1_wallfish"], litter: crumbs("#e6e3d9", "#c2bfb5", "#999487") },
  "hollow-beech": { fights: ["a1_hornet"], litter: BEECH },
  // A groove as wide as the ball.
  lane: { fights: ["a1_dor"], litter: crumbs("#b6864e", "#7a5433", "#d2a86c"), foot: "#3f2d1b" },
  // Under a stone, under the roots.
  roots: { fights: ["a1_forty"], litter: crumbs("#5c4634", "#3a2c24", "#8d7355"), foot: "#2a1f19" },
};
export const ACT2: Readonly<Record<string, Place>> = {
  "hasp-street": { fights: ["a2_men", "a2_door"], litter: STONE },
  "hasp-stair": { fights: ["a2_corners", "a2_locks"], litter: crumbs("#998770", "#756654", "#b8a891") },
  // The mattresses are out on the lines because of what is in them.
  linen: { fights: ["a2_chinches", "a2_clutch"], litter: STONE, foot: "#3a3f49" },
  // Between two houses, where the vermin goes about.
  inwall: { fights: ["a2_cavity"], litter: crumbs("#d6ceba", "#8a6c4a", "#5c4630"), foot: "#33261d" },
  cellar: { fights: ["a2_cellar", "a2_beetles"], litter: { leaf: false, bits: [ink("#9dbdb8", 0.85), ink("#6f938e", 0.8), ink("#78877f")] }, foot: "#26393a" },
  // One pane is broken from the inside, and the Thumb-splitter is out of it.
  tanks: { fights: ["a2_thumb", "a2_tank"], litter: { leaf: false, bits: [ink("#c4e2d8", 0.85), ink("#8fc0b2", 0.8), ink("#a9b0a4")] }, foot: "#23423c" },
  // By way of the skylight.
  roofs: { fights: ["a2_drill"], litter: crumbs("#b99a63", "#a5683f", "#8b8f98"), foot: "#463828" },
  attic: { fights: ["a2_deathwatch", "a2_panels"], litter: crumbs("#e6cd98", "#c39a5c", "#8a643a"), foot: "#3f2b1a" },
  shellshop: { fights: ["a2_queue"], litter: STONE, foot: "#2c4442" },
  // The hotel's front, which the Robber goes up at night.
  "hasp-front": { fights: ["a2_robber"], litter: STONE },
  "hasp-kitchen": { fights: ["a2_victualler"], litter: { leaf: false, bits: [ink("#ccdee6", 0.85), ink("#a8bfc9", 0.8), ink("#858f94")] } },
  // Between 8 and 10.
  landing: { fights: ["a2_nine"], litter: crumbs("#c9a548", "#8f6a3c", "#6d7598"), foot: "#262f4f" },
  leafloft: { fights: ["a2_upholsterer"], litter: leaves("#7ba04f", "#5c803c", "#a6c176"), foot: "#46351f" },
  luggage: { fights: ["a2_porter"], litter: crumbs("#a8774a", "#6d4e33", "#d2bd92"), foot: "#3f3429" },
};
export const ACT3: Readonly<Record<string, Place>> = {
  // Out on the King's back whatever lives there.
  "king-back": { fights: ["a3_seam", "a3_back"], litter: STONE },
  "king-stairs": { fights: ["a3_corridor"], litter: STONE },
  battery: { fights: ["a3_battery", "a3_embrasure"], litter: STONE, foot: "#27345e" },
  // Built on to the King's side.
  barber: { fights: ["a3_chair", "a3_stall"], litter: crumbs("#eef0e6", "#8fb8b0", "#4f61a0"), foot: "#2f403e" },
  // Between his legs.
  underking: { fights: ["a3_coursers", "a3_kennels"], litter: crumbs("#d6b566", "#b08f46", "#e8d299"), foot: "#46381c" },
  table: { fights: ["a3_table", "a3_vinegar"], litter: crumbs("#8a6a4c", "#efe7d2", "#5c4332"), foot: "#2f211b" },
  // In the gap between his old shell and the new one.
  seam: { fights: ["a3_passage"], litter: { leaf: false, bits: [ink("#ccd68a", 0.9), ink("#aab566", 0.85), ink("#ece8d8")] }, foot: "#3a3d22" },
  petitions: { fights: ["a3_petitions"], litter: crumbs("#efe3c2", "#d8c79b", "#4f61a0"), foot: "#33241a" },
  mouth: { fights: ["a3_tongue"], litter: crumbs("#b2924f", "#8a6e38", "#d3b877"), foot: "#3b2f1a" },
  oldshells: { fights: ["a3_nineteen"], litter: crumbs("#c9bb98", "#8d7f66", "#5e7fa0"), foot: "#38322a" },
  nursery: { fights: ["a3_aubrey"], litter: crumbs("#e8c878", "#f0e6cc", "#b58d4e"), foot: "#4a371d" },
  ring: { fights: ["a3_boxer"], litter: crumbs("#d8bb84", "#b99a63", "#ead6a9"), foot: "#46371f" },
  dowager: { fights: ["a3_dowager"], litter: crumbs("#b8a9cc", "#8d7fa6", "#e6dccf"), foot: "#2d2338" },
  "king-door": { fights: ["a3_loy", "a3_loy_you", "a3_loy_squire"], litter: STONE },
};

const ACTS = [ACT1, ACT2, ACT3] as const, ALL: Readonly<Record<string, Place>> = { ...ACT1, ...ACT2, ...ACT3 };
const BY_FIGHT: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(ALL).flatMap(([name, p]) => p.fights.map((f) => [f, `ground/${name}`])));
const nameOf = (ground: string | null | undefined): string => (ground ?? "").replace(/^ground\//, ""), of = (ground: string | null | undefined): Place | undefined => ALL[nameOf(ground)];

/** The ground a fight is on, by its id. */
export const placeOf = (fight: string): string | undefined => BY_FIGHT[fight];
/** The act a ground belongs to, or 0. */
export const actOf = (ground: string | null): number => ACTS.findIndex((places) => nameOf(ground) in places) + 1;
/** The grounds of an act, whoever is met first there first. */
export const placesIn = (act: number): readonly string[] => Object.keys(ACTS[act - 1] ?? ACT1).map((name) => `ground/${name}`);
export const litterOf = (ground: string | undefined): Litter => of(ground)?.litter ?? BEECH;
/** The green that a wood has there, a little deeper. */
const GREEN = "#3f4a28";
/** The plain ground at the foot of a fight's picture: words are read on it (AtFeet.tsx). */
export const footOf = (ground: string | null): string => of(ground)?.foot ?? GREEN;
