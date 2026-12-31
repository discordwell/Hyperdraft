// Every city has greys of its own (main, 30 December 2026): ice in Salt Lake City, fog and pines in Raleigh, soot and rust in
// Pittsburgh, a violet night in Austin, brick in the mist in Boston, white marble in Washington. All that is painted or drawn of a
// place gets them, its street, its bed, its map and every room, so a room two cities share belongs to the one he is in. Whatever has
// a colour keeps it: a lawn that is mown, a traffic light, Tess's bus. The small towns of the first act stay as drab as they are.

/** From the darkest to the lightest. */
type Ramp = readonly [string, string, string, string, string, string];
const TONES: Readonly<Record<string, Ramp>> = {
  saltlake: ["#2c3642", "#43515f", "#6f8292", "#9fb2c0", "#cddbe3", "#f4f9fa"],
  raleigh: ["#28302d", "#3b4742", "#67716a", "#959b90", "#c3c4b4", "#efecd9"],
  pittsburgh: ["#1b191b", "#2d282a", "#54494a", "#7f6f6a", "#ad9a8b", "#dfcfb6"],
  austin: ["#1e1a2e", "#322a47", "#5d4c6c", "#8d7484", "#c9a596", "#f6dfb2"],
  boston: ["#363238", "#4b4247", "#75646a", "#99888a", "#bbb0b0", "#dedcdc"],
  washington: ["#3a3d42", "#5d6063", "#8e8f8b", "#b7b5aa", "#dedaca", "#fdfaec"],
  // The Frontier: nearly black and white with a touch of green; a clear blue; fired clay.
  openrange: ["#171a19", "#292d2b", "#58605b", "#8f9890", "#ccd2ca", "#f5f7f1"],
  grandtotal: ["#14233a", "#203a5e", "#3d679e", "#78a3cd", "#b6d2ea", "#f1f7fc"],
  careful: ["#30201f", "#4b302c", "#86574b", "#b88674", "#dfb9a3", "#f8e6d6"],
};
/** The ground a page's words and choices stand on: light letters are read on it, and a black box is still seen. */
const GROUNDS: Readonly<Record<string, string>> = { saltlake: "#4f6377", raleigh: "#505d55", pittsburgh: "#574b4a", austin: "#54456a", boston: "#645459", washington: "#626569", openrange: "#4a534e", grandtotal: "#34588a", careful: "#6b4a42" };
/** The ground of the pages in a city; undefined where the city has no greys of its own, and it is the skin's. */
export const groundOf = (city: string): string | undefined => GROUNDS[city];
/** How light a grey is that becomes each of them. */
const AT = [0.13, 0.21, 0.36, 0.52, 0.7, 0.88] as const;
/** So far apart may red, green and blue lie in what counts as grey, and from here on it is a colour and stays. */
const GREY = 26, COLOUR = 44;

const rgb = (hex: string): readonly [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as readonly [number, number, number];
const tables = new Map<string, Uint8ClampedArray>();
/** In a room people stand, with pale numbers over their heads: nothing in it is lighter than they can bear. */
const LID = { from: 0.44, keeps: 0.5 } as const;
/** For each of 256 greys, what it becomes in this city, on its streets or in a room. */
function tableOf(city: string, room: boolean): Uint8ClampedArray | undefined {
  const name = `${city} ${room}`, ramp = TONES[city], had = tables.get(name);
  if (ramp === undefined || had !== undefined) return had;
  const inks = ramp.map(rgb), table = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const full = i / 255, light = room && full > LID.from ? LID.from + (full - LID.from) * LID.keeps : full, n = Math.max(0, Math.min(AT.length - 2, AT.findLastIndex((x) => x <= light))), k = Math.max(0, Math.min(1, (light - AT[n]!) / (AT[n + 1]! - AT[n]!)));
    for (const c of [0, 1, 2]) table[i * 3 + c] = inks[n]![c]! + (inks[n + 1]![c]! - inks[n]![c]!) * k;
  }
  tables.set(name, table);
  return table;
}
export const hasTone = (city: string | undefined): boolean => city !== undefined && TONES[city] !== undefined;

/** Gives pixels (RGBA, four numbers each) the greys of a city, in their place; false where it has none of its own. */
export function regrey(d: Uint8ClampedArray, city: string | undefined, room = false): boolean {
  const table = city === undefined ? undefined : tableOf(city, room);
  if (table === undefined) return false;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const r = d[i]!, g = d[i + 1]!, b = d[i + 2]!, apart = Math.max(r, g, b) - Math.min(r, g, b);
    if (apart >= COLOUR) continue;
    const at = Math.round(r * 0.3 + g * 0.59 + b * 0.11) * 3, k = apart <= GREY ? 1 : (COLOUR - apart) / (COLOUR - GREY);
    d[i] = r + (table[at]! - r) * k;
    d[i + 1] = g + (table[at + 1]! - g) * k;
    d[i + 2] = b + (table[at + 2]! - b) * k;
  }
  return true;
}
