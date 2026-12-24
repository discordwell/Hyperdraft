/**
 * Vigil. The war burns low behind everything, one long rose vigil lamp beneath a
 * bruised slate sky. Dust every surface with ash and cake the low edges in
 * mud. Let the underside fall into night. Catch only the backs of edges in
 * fire and let cold skylight pick out the tooth of wool, bruised
 * metal, old faces and wet stone. The cloth keeps its dye. Put the noise of war
 * in the distance and leave the wheel paths quiet. Only the gods cut through
 * this light, like a rent in the film, black inside and seared violet at the lip.
 */
export const P = {
  vigil: 0xff63aa, blush: 0xffbbd9, fill: 0xadcaff, flare: 0xe7faff, wick: 0xffcf77,
  fissure: 0x100b1b, violet: 0xb476ff, arc: 0xeddaff, ice: 0xf5ffff, ion: 0x9aceff,
  deep: 0x21262a, rubber: 0x383b3d, asphalt: 0x42484a, slate: 0x434d61, steel: 0x77899c,
  pewter: 0x989ca4, edge: 0xc0cfda, bone: 0xdcd5b6, linen: 0xada98c, wax: 0xefe9d2,
  teal: 0x376760, moss: 0x2a4741, stitch: 0x71968a, fleece: 0x879483,
  skin: 0xba8972, face: 0xe0ad8d, lip: 0x72434a, scar: 0x975946, hair: 0x2d2727,
  vellum: 0xdbceb9, ash: 0x747470, velvet: 0x242122, silk: 0x393535, silver: 0xbcc1c6,
  sulphur: 0xa49b53, ochre: 0x84703d, drab: 0x57594c, fern: 0x3f4239, khaki: 0x847f62,
  iron: 0x505862, shadow: 0x282d31, nickel: 0x757e80, brass: 0xc4a564, bronze: 0x927a53,
  tomb: 0x39332b, rubbed: 0x766b57, clay: 0x484139,
  blue: 0x384452, dusk: 0x232b36, alabaster: 0xd7d2bd, aged: 0xb9b7a9, boot: 0x433f3c,
  hide: 0x604d41, maple: 0xf1dc9d, wood: 0xc2985d, bark: 0x765234, gum: 0xe2c689, tyre: 0x272a2b,
  green: 0x556f3a, darkGreen: 0x36432f, lightGreen: 0x808864, stain: 0x5c4732, scrap: 0x6c6254,
  bruise: 0x7d7987, vein: 0x454452, horn: 0x413d44, purple: 0x35343c,
  stone: 0x434a51, steps: 0x606379, frost: 0x8897b0, mud: 0x59545b, war: 0x565565,
  chalk: 0x858780, tile: 0x476373, dome: 0x424b5d,
};
/** The undercity on the map: a hole torn in the street, lit from below, with its cords and its worn lip. */
export const POCKET = { lamp: "#7d1f26", dim: "#30121a", dark: "#0a0c10", rim: "#05060a", cord: "#6d3440", cordFar: "#43232c", shade: "#000000", lip: "#b9a37a" };
/** The red of a sign that forbids something: the undercity's people hang them. */
export const SIGN_RED = "#ec5a45";
/** The red of their health (the owner's sheet, 2026-12-24). */
export const THEIRS = "#e02c42";
export const css = (hex: number) => '#' + hex.toString(16).padStart(6, '0');
export function random(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
}

export type Step = 'asked' | 'beyond';
export const step: Step = 'asked';
/** The inks of what a turn costs her and of paper (the owner's sheet, 2026-12-24): what hurts her, her plaster, letters on paper and on dark. */
export const COSTS = {
  theirs: "#d01f35", theirsDeep: "#6f0d1f", rim: "#f0607c", under: "#46081a",
  hers: "#7cdcbc", hersDeep: "#0f5949", pad: "#dff6ee", outline: "#0d1118",
  bone: "#f1ebd8", ink: "#171b25", sheet: "#e9dfc6", steel: "#8797a6", grey: "#a9b8c8", slate: "#33465a",
  times: "#f2da85", gods: "#ceacff", shade: "9,11,16",
} as const;
