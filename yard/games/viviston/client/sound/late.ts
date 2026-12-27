// The drawings of all sounds, some 57 KB with the worker that makes their records: asked for with the first page, and beside whatever that waits for. They stood back for a page that was waited for, and then for the pictures of all pages ahead
// (2026-12-24, to have less beside the first of them): so whoever pressed Regular before the script was here and skipped the intro stood on a silent map for up to 18 s (measured 2026-12-27).
import { later } from "../../../../packages/shell/src/app/later.ts";
import { workshop } from "./workshop.ts";

const DRAWINGS = later(() => import("./drawings.ts"));
/** So long after the line failed they are asked for again, ms. */
const AGAIN = 5000;
let coming: Promise<typeof import("./drawings.ts")> | null = null;
/** They, however often the line fails: until then the game is quiet. */
export const late = (): Promise<typeof import("./drawings.ts")> => (coming ??= (async () => {
  workshop();
  while (!(await DRAWINGS.want())) await new Promise((done) => setTimeout(done, AGAIN));
  return DRAWINGS.now().it!;
})());
