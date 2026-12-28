// Another coat for the next of a trade: one more man in the same painting, in cloth of other colours. Only what he wears is
// dyed: his skin, his hair and what he carries stay as painted. The colours are those the same painter gave others. Where a
// trade is painted as several people (assets/acts `painted`, `mates`) each needs one only once they have all been.
//
// Regression (2026-12-24): one fell and the next of his trade was the same man with all his health, as if nobody had been struck.

/** One cloth: what is this hue (0 to 1 round the wheel, so far to each side), this strong and this light in the painting, and what it becomes: the hue, the strength (times what it was, and more by so much) and how much lighter. */
export type Dye = { readonly hue: readonly [at: number, wide: number]; readonly sat: readonly [from: number, to: number]; readonly light: readonly [from: number, to: number]; readonly to: readonly [hue: number, times: number, more: number, light: number] };

/** The most cloths a coat dyes. */
export const CLOTHS = 3;

const ANY = [-1, 2] as const;
/** Cloth of no colour, white to black. */
const GREY = { hue: [0, 0.6], sat: [-1, 0.2] } as const;

/** The other coats of a picture, by the id it is drawn as, in the order they are worn. */
const COATS: Readonly<Record<string, readonly (readonly Dye[])[]>> = {
  ragpicker: [
    [{ hue: [0.6, 0.09], sat: [0.35, 2], light: ANY, to: [0.03, 0.72, 0, 1.05] }, { ...GREY, light: [0.12, 0.5], to: [0.08, 1, 0.3, 0.95] }, { hue: [0.11, 0.035], sat: [0.16, 0.5], light: [0.6, 2], to: [0.09, 1, 0.16, 0.74] }],
    [{ hue: [0.6, 0.09], sat: [0.35, 2], light: ANY, to: [0.3, 0.5, 0, 0.95] }],
  ],
  pickpocket: [
    [{ hue: [0.46, 0.08], sat: [0.3, 2], light: ANY, to: [0.95, 0.72, 0, 1] }, { hue: [0.14, 0.03], sat: [0.6, 2], light: [0.5, 2], to: [0.6, 0.35, 0, 0.95] }],
    [{ hue: [0.46, 0.08], sat: [0.3, 2], light: ANY, to: [0.09, 0.85, 0, 1.1] }, { hue: [0.14, 0.03], sat: [0.6, 2], light: [0.5, 2], to: [0.99, 0.95, 0, 0.75] }],
  ],
  goon: [
    [{ hue: [0.99, 0.03], sat: [0.68, 2], light: ANY, to: [0.6, 0.7, 0, 0.6] }, { ...GREY, light: [0.1, 0.62], to: [0.07, 0.5, 0.42, 0.95] }, { hue: [0.05, 0.07], sat: [-1, 0.33], light: [0.62, 2], to: [0.58, 0.4, 0.16, 0.92] }],
    [{ hue: [0.99, 0.03], sat: [0.68, 2], light: ANY, to: [0.09, 0.8, 0, 0.7] }, { ...GREY, light: [0.1, 0.62], to: [0.6, 0.5, 0.36, 0.85] }, { hue: [0.05, 0.07], sat: [-1, 0.33], light: [0.62, 2], to: [0.12, 0.5, 0.3, 0.86] }],
  ],
  mugger: [
    [{ hue: [0, 0.025], sat: [0.68, 2], light: ANY, to: [0.37, 0.62, 0, 0.72] }, { hue: [0.12, 0.03], sat: [0.6, 2], light: [0.45, 2], to: [0.99, 0.95, 0, 0.8] }],
    [{ hue: [0, 0.025], sat: [0.68, 2], light: ANY, to: [0.61, 0.75, 0, 0.75] }, { hue: [0.12, 0.03], sat: [0.6, 2], light: [0.45, 2], to: [0.6, 0.12, 0, 0.7] }],
  ],
  torpedo: [
    [{ ...GREY, light: [0.2, 0.86], to: [0.07, 0.5, 0.4, 0.8] }],
    [{ ...GREY, light: [0.2, 0.86], to: [0.42, 0.5, 0.28, 0.66] }],
  ],
  precinct_dick: [
    [{ hue: [0.85, 0.1], sat: [0.3, 2], light: ANY, to: [0.09, 0.95, 0, 1.15] }],
    [{ hue: [0.85, 0.1], sat: [0.3, 2], light: ANY, to: [0.42, 0.6, 0, 0.95] }],
  ],
  flatfoot: [
    [{ hue: [0.61, 0.08], sat: [0.45, 2], light: ANY, to: [0.63, 0.72, 0, 0.55] }],
  ],
  bootlegger: [
    [{ hue: [0.05, 0.03], sat: [0.76, 2], light: [0, 0.68], to: [0.6, 0.6, 0, 0.9] }],
    [{ hue: [0.05, 0.03], sat: [0.76, 2], light: [0, 0.68], to: [0.27, 0.5, 0, 0.85] }],
  ],
  sandhog: [
    [{ hue: [0, 0.028], sat: [0.72, 2], light: ANY, to: [0.6, 0.75, 0, 0.8] }],
    [{ hue: [0, 0.028], sat: [0.72, 2], light: ANY, to: [0.38, 0.65, 0, 0.75] }],
  ],
  yard_bull: [
    [{ ...GREY, sat: [-1, 0.42], light: [-1, 0.8], to: [0.1, 0.3, 0.5, 1.75] }],
  ],
  lamplighter: [
    [{ hue: [0.9, 0.125], sat: [0.05, 2], light: ANY, to: [0.42, 0.9, 0.06, 0.86] }],
    [{ hue: [0.9, 0.125], sat: [0.05, 2], light: ANY, to: [0.61, 1, 0.12, 0.84] }],
  ],
  usher: [
    [{ hue: [0.86, 0.1], sat: [0.24, 2], light: ANY, to: [0.42, 0.8, 0, 0.95] }],
    [{ hue: [0.86, 0.1], sat: [0.24, 2], light: ANY, to: [0.62, 0.9, 0, 1] }],
  ],
  debtor: [
    [{ hue: [0.94, 0.06], sat: [0.35, 2], light: [0, 0.6], to: [0.6, 0.7, 0, 1] }],
  ],
  deep_shift: [
    [{ hue: [0.87, 0.07], sat: [0.18, 2], light: ANY, to: [0.03, 1.3, 0.2, 1.1] }],
    [{ hue: [0.87, 0.07], sat: [0.18, 2], light: ANY, to: [0.14, 0.9, 0.2, 1.3] }],
  ],
  repeater: [
    [{ hue: [0.27, 0.09], sat: [0.18, 2], light: ANY, to: [0.07, 1.1, 0.12, 0.85] }],
  ],
  diver: [
    [{ hue: [0.3, 0.13], sat: [0.18, 2], light: ANY, to: [0.6, 1.1, 0, 0.95] }],
    [{ hue: [0.3, 0.13], sat: [0.18, 2], light: ANY, to: [0.02, 1.1, 0.05, 0.95] }],
  ],
  store_clerk: [
    [{ hue: [0.9, 0.08], sat: [0.1, 2], light: ANY, to: [0.6, 1.3, 0.1, 0.9] }, { hue: [0.3, 0.12], sat: [0.18, 2], light: ANY, to: [0.03, 1, 0.2, 1.1] }],
  ],
  deputy: [
    [{ hue: [0, 0.035], sat: [0.26, 0.66], light: [-1, 0.44], to: [0.62, 0.6, 0, 0.9] }],
  ],
  special: [
    [{ hue: [0.19, 0.07], sat: [0.12, 0.5], light: [0.08, 0.66], to: [0.61, 1.4, 0.12, 0.85] }, { hue: [0.12, 0.025], sat: [0.55, 2], light: [0.5, 2], to: [0.4, 0.6, 0, 0.7] }],
  ],
  peacoat: [
    [{ hue: [0.6, 0.06], sat: [0.45, 2], light: ANY, to: [0.42, 0.72, 0, 0.72] }],
  ],
  somebodys_brother: [
    [{ hue: [0.93, 0.11], sat: [0.16, 2], light: ANY, to: [0.42, 0.75, 0, 0.95] }],
  ],
  the_bailiffs_mover: [
    [{ hue: [0.91, 0.1], sat: [0.34, 2], light: [0, 0.72], to: [0.6, 0.95, 0, 0.95] }],
  ],
  pallbearer: [
    [{ hue: [0.87, 0.08], sat: [0.16, 2], light: ANY, to: [0.42, 0.9, 0, 0.95] }],
  ],
  masked_guest: [
    [{ hue: [0.9, 0.08], sat: [0.18, 2], light: ANY, to: [0.62, 1.1, 0, 0.95] }],
    [{ hue: [0.9, 0.08], sat: [0.18, 2], light: ANY, to: [0.42, 0.9, 0, 0.95] }],
  ],
  picket_captain: [
    [{ hue: [0.2, 0.07], sat: [0.35, 2], light: [0, 0.7], to: [0.03, 1.1, 0, 1.15] }],
  ],
  chorister: [
    [{ hue: [0.33, 0.1], sat: [0.05, 2], light: ANY, to: [0.86, 1.4, 0.08, 0.8] }],
  ],
  mail_sorter: [
    [{ hue: [0.95, 0.05], sat: [0.14, 2], light: ANY, to: [0.6, 1, 0, 0.95] }],
  ],
  visitor_1: [
    [{ hue: [0.96, 0.05], sat: [0.45, 2], light: [0, 0.72], to: [0.62, 0.65, 0, 0.75] }],
  ],
  clinic_orderly: [
    [{ hue: [0.23, 0.08], sat: [0.04, 2], light: ANY, to: [0.6, 1.4, 0.08, 0.92] }],
  ],
};

/** The coat of the `nth` (from 0) to wear this picture in a fight: null as he is painted, for the first and where the picture has no other. */
export function coatOf(id: string, nth: number): readonly Dye[] | null {
  const coats = COATS[id];
  return coats === undefined || nth === 0 ? null : (coats[(nth % (coats.length + 1)) - 1] ?? null);
}

/** `dyed(c)` of a painting's colour (display values), by `uDyes`: for each cloth three vectors, the first empty for none. */
export const DYE_GLSL = `
vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x);
}
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}
uniform vec4 uDyes[${CLOTHS * 3}];
vec3 dyed(vec3 c) {
  vec3 h = rgb2hsv(c);
  for (int i = 0; i < ${CLOTHS}; i++) {
    vec4 from = uDyes[i * 3], light = uDyes[i * 3 + 1], to = uDyes[i * 3 + 2];
    if (from.y <= 0.0) break;
    float off = fract(h.x - from.x + 0.5) - 0.5;
    float k = (1.0 - smoothstep(from.y - 0.02, from.y + 0.02, abs(off))) * smoothstep(from.z - 0.06, from.z + 0.06, h.y) * (1.0 - smoothstep(from.w - 0.06, from.w + 0.06, h.y)) * smoothstep(light.x - 0.05, light.x + 0.05, h.z) * (1.0 - smoothstep(light.y - 0.05, light.y + 0.05, h.z));
    if (k > 0.0) return mix(c, hsv2rgb(vec3(fract(to.x + (from.y > 0.3 ? 0.0 : 0.5 * off) + 1.0), clamp(h.y * to.y + to.z, 0.0, 1.0), min(1.0, h.z * to.w))), k);
  }
  return c;
}
`;

/** A coat as `uDyes` takes it. */
export function dyesOf(coat: readonly Dye[] | null): readonly (readonly [number, number, number, number])[] {
  return Array.from({ length: CLOTHS }, (_, i) => coat?.[i]).flatMap((d) => (d === undefined ? [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]] as const : [[d.hue[0], d.hue[1], d.sat[0], d.sat[1]], [d.light[0], d.light[1], 0, 0], d.to] as const));
}
