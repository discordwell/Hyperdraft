// The sizes the render page shoots the composed screens and scenes at (LN526 (4) and (5)): the size grid's largest and
// smallest (`SIZE_GRID` in yard/harness/targets.ts), and 1280 x 720, where the fight's overlay draws its words smallest
// (its page is 966 high wider than 16:10, so 720 rows draw it at 0.745 of its size). T6 r4, the screen looker's
// finding 9; client/test/vigil.test.tsx holds this list to the grid.
export const SCREEN_SIZES = [[2560, 1440], [1024, 768], [1280, 720]] as const;

/** The sizes whose screens are shown for reading only: they set no line of the references, carry no mask, and add no scene. */
export const SHOWN_ONLY: readonly string[] = ["1280x720"];
