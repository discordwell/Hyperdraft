// The drawings of all sounds, fetched as the first of them is to be drawn: on a title that nobody has left yet at once, for its music is what one hears of it first, and else never beside what a page waits for (asked for so, 2026-12-24).
import { later } from "../../../../packages/shell/src/app/later.ts";
import { quiet } from "../../../../packages/shell/src/art/coming.ts";

const DRAWINGS = later(() => import("./drawings.ts"));
/** A press that was made before the script was here is done, and says that a page is waited for, within so long; they stand back so long at the most; and so long after the line failed they are asked for again, ms. */
const PRESSED = 250, LONGEST = 20_000, AGAIN = 5000;
const after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
let coming: Promise<typeof import("./drawings.ts")> | null = null;
/** They, however often the line fails: until then the game is quiet. */
export const late = (): Promise<typeof import("./drawings.ts")> => (coming ??= (async () => {
  await after(PRESSED); if (typeof document !== "undefined" && "waits" in document.documentElement.dataset) await Promise.race([quiet(), after(LONGEST)]);
  while (!(await DRAWINGS.want())) await after(AGAIN);
  return DRAWINGS.now().it!;
})());
