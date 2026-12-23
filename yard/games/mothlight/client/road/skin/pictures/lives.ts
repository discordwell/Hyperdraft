// What of a painting can live once it is painted: where Pip's lantern hangs, the lamps and the fires, the stars, and the
// light broken on the water. `Paint` notes them as it draws and the picture carries them, so no page keeps a list of its
// own; the page moves them over the painting (living.ts, deeds.tsx). All in the picture's own px, 1728 by 898.

export type Light = { readonly x: number; readonly y: number; readonly h: number };
export type Lives = {
  /** Where the sea begins. */
  readonly horizon: number;
  /** Where only a part of it is painted, a ship over the picture of a shore: from the left, from the top, wide, high. */
  readonly part?: readonly [x: number, y: number, w: number, h: number];
  /** Pip as he stands, and the flame in his hand. */
  pip: { readonly x: number; readonly y: number; readonly h: number; readonly lamp: { readonly x: number; readonly y: number } } | null;
  /** The feet of flames in the open, and of those behind a lantern's glass; his is with him (figure.ts). */
  readonly fires: Light[];
  readonly lamps: Light[];
  readonly stars: { readonly x: number; readonly y: number; readonly r: number }[];
  /** Sparks off a fire, and dust in a beam. */
  readonly motes: { readonly x: number; readonly y: number; readonly r: number; readonly color: string }[];
  /** Streaks of light on the water. */
  readonly glints: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly color: string }[];
};

const round = (_: string, v: unknown): unknown => (typeof v === "number" ? Math.round(v * 10) / 10 : v);
/** What `Paint` puts into its picture, and what the page reads out of it. */
export const carried = (lives: Lives): string => `<metadata>${JSON.stringify(lives, round)}</metadata>`;
export function livesOf(svg: string): Lives | null {
  const said = /<metadata>(\{.*?\})<\/metadata>/.exec(svg)?.[1];
  return said === undefined ? null : JSON.parse(said) as Lives;
}
