// The drawings of all sounds, fetched as the first of them is to be drawn: on a title that nobody has left yet at once, for its music is what one hears of it first, and else never beside what a page waits for (asked for so, 2026-12-24).
import { later } from "../../../../packages/shell/src/app/later.ts";
import { quiet } from "../../../../packages/shell/src/art/coming.ts";

const DRAWINGS = later(() => import("./drawings.ts"));
/** A press that was made before the script was here is done, and says that a page is waited for, within so long; they stand back so long at the most; and so long after the line failed they are asked for again, ms. */
const PRESSED = 250, LONGEST = 20_000, AGAIN = 5000;
const after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** Whether a page is waited for: the shell says so once it turns to it, and before that, while its script is on its way, the button of the title that was pressed. */
const waited = (): boolean => typeof document !== "undefined" && ("waits" in document.documentElement.dataset || document.querySelector(".hf-start[data-taken]") !== null);
let coming: Promise<typeof import("./drawings.ts")> | null = null;
/** They, however often the line fails: until then the game is quiet. */
export const late = (): Promise<typeof import("./drawings.ts")> => (coming ??= (async () => {
  await after(PRESSED);
  if (waited()) { const until = performance.now() + LONGEST; while (waited() && performance.now() < until) await after(PRESSED); await Promise.race([quiet(), after(Math.max(0, until - performance.now()))]); }
  while (!(await DRAWINGS.want())) await after(AGAIN);
  return DRAWINGS.now().it!;
})());
