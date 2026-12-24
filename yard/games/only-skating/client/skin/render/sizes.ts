// The sizes the render page shoots the composed screens and scenes at (LN526 (4) and (5)): the size grid's largest and
// smallest (`SIZE_GRID` in yard/harness/targets.ts), and 1280 x 720, where the fight's overlay draws its words smallest
// (its page is 966 high wider than 16:10, so 720 rows draw it at 0.745 of its size). T6 r4, the screen looker's
// finding 9; client/test/vigil.test.tsx holds this list to the grid.
export const SCREEN_SIZES = [[2560, 1440], [1024, 768], [1280, 720]] as const;

/** The sizes whose screens are shown for reading only: they set no line of the references, carry no mask, and add no scene. */
export const SHOWN_ONLY: readonly string[] = ["1280x720"];

/**
 * The proof of her changes at the fight's size (T6 r5, the referee's finding 2): Scuff at the height she stands in a
 * composed fight at 1024 x 768, in the pose she rides in, once on each ground she is seen against there (the slate
 * behind her in Acts 1 to 3, the Last Park's lit concrete). On each row, left to right: unblessed, the changes of spin and
 * grind, unblessed again in the middle (the measure's own check, where the print's darkened corners differ most from
 * the first), the changes of flip and hands, then all four. The figures stand a whole number of pixels apart and clear of
 * each other's hands, so two of them differ only where their changes do: the picture is wider than the screen for it.
 * A ground is given in the stage's own terms: it renders as about (60, 89, 126) and (118, 113, 134), what the kept
 * screens show behind her.
 */
export const CHANGES_AT_FIGHT = {
  id: "panel.changes_fight",
  width: 1536,
  height: 768,
  pitch: 216,
  grounds: [0x859fbb, 0xb5b2c0],
  sets: [[], ["spin"], ["grind"], [], ["flip"], ["hands"], ["spin", "grind", "flip", "hands"]],
} as const;
