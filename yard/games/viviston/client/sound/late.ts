// The drawings of all sounds, fetched as the first of them is to be drawn, and never beside what the page waits for: they are heard some time after a page is seen (asked for so, 2026-12-24).
import { later } from "../../../../packages/shell/src/app/later.ts";
import { quiet } from "../../../../packages/shell/src/art/coming.ts";

const DRAWINGS = later(() => import("./drawings.ts"));
/** So long they stand back at the most, and so long after the line failed they are asked for again, ms. */
const LONGEST = 20_000, AGAIN = 5000;
const after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
let coming: Promise<typeof import("./drawings.ts")> | null = null;
/** They, however often the line fails: until then the game is quiet. */
export const late = (): Promise<typeof import("./drawings.ts")> => (coming ??= (async () => {
  await Promise.race([quiet(), after(LONGEST)]);
  while (!(await DRAWINGS.want())) await after(AGAIN);
  return DRAWINGS.now().it!;
})());
