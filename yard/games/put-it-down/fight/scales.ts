// The two rows of what weighs on an end and what holds it, one under each end (board.tsx `Scale`), and how much room they take. Pure.

/** From one square to the next, in px, where there is room; and the least. */
export const PITCH = 26, LEAST = 12;
/** What is round a row, and between a row and the signs before it; and between the two ends' at the least. */
const ROUND = 20, BEFORE = 16, APART = 10;
/** So many dots are drawn at the most, unless as much weighs there: a deck can come to a strength of 39, and the row went over both ends of the page (12-28). */
const MANY = 16;
/** How many places a row has, how many dots stand in it, and how many more there are, which are said as a number in the last two places. */
export function dotsIn({ heavy, held, full }: { readonly heavy: number; readonly held: number; readonly full: number }): { readonly n: number; readonly dots: number; readonly more: number } {
  const n = Math.max(heavy, full, Math.min(held, MANY)), dots = held > n ? n - 2 : held;
  return { n, dots, more: held - dots };
}
/** A row: so many squares or dots, and before it a sign so wide, or none. */
export type RowOf = { readonly n: number; readonly sign: number };
/**
 * How far apart the squares of both stand, and how far in each end's row reaches with its sign. `room`: from the one's outer edge to the other's. Nine weights on each end was much in the
 * morning; in the afternoon there are fourteen, and what breaks next turn lay on the other's row (12-28).
 */
export function rowsIn(room: number, ends: readonly [RowOf, RowOf]): { readonly pitch: number; readonly wide: readonly [number, number] } {
  const besides = ends.map(({ sign }) => ROUND + (sign === 0 ? 0 : sign + BEFORE)), n = ends[0].n + ends[1].n;
  const pitch = Math.max(LEAST, Math.min(PITCH, (room - APART - besides[0]! - besides[1]!) / Math.max(1, n)));
  return { pitch, wide: [pitch * ends[0].n + besides[0]!, pitch * ends[1].n + besides[1]!] };
}
