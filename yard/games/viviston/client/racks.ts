// Where her racks are along her, and what colour the container in each of them is. It draws nothing and needs no ship.

export const boxPart = (i: number): string => `box:${i}`;
/** Where along her a rack is, 0 the bow. She lies with her bow to the right, so the bar's first rack is her last. */
export const along = (rack: number, racks: number): number => 0.83 - (0.66 * (rack + 0.5)) / racks;

const SLOTS = 16;
/** Which of her sixteen berths each container lies in, and the colour of that berth: both as the ship has them (`racksOf`, `PAINT` and `PAINTS` in `ship/plan.ts`). */
const BERTHS = ["#3f67b0", "#6f7c33", "#a9333a", "#d9a02b", "#3f67b0", "#d9a02b", "#d9a02b", "#3f67b0", "#6f7c33", "#a9333a", "#3f67b0", "#d9a02b", "#d9a02b", "#3f67b0", "#a9333a", "#6f7c33"] as const;
/** Which of the six paints this is: the first six berths have one each. The picture of such a container is `art/box/<number>.webp`. */
export const paintNumber = (paint: string): number => BERTHS.findIndex((p) => p === paint);
/** The colour of the container in this rack, so that it has one colour on her side, in the bar and wherever else it is drawn. */
export function boxPaint(rack: number, racks = SLOTS): string {
  const free = new Set(Array.from({ length: SLOTS }, (_, i) => i));
  // More than sixteen are not drawn on her.
  let at = rack % SLOTS;
  for (let i = 0; i <= rack && rack < SLOTS; i++) {
    const want = Math.round(((along(i, racks) - 0.17) / 0.66) * SLOTS - 0.5);
    at = [...free].reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
    free.delete(at);
  }
  return BERTHS[at] as string;
}
