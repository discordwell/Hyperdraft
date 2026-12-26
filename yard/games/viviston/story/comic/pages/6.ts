// Page 6. The long way: nine panels from high above, no words. Each row is one long picture, cut in three.
import type { Page, Panel } from "../../../client/comic/page.ts";

const W = 356, H = 489, STEP = 374, ROW = 1104;
const SEEN = [
  "From high above: the first four Melk come out from behind the crates. Over them the ship's hand has a red container off the quay.",
  "Twelve of them now, strung out, bent low. The hand carries the container across.",
  "One waves the others on. The hand lets the container down into the ship, slowly.",
  "There is nothing left to hide behind. They run. The hand comes up empty.",
  "One looks up at the ship as he runs. The hand is at a blue container.",
  "They have closed up. The hand stands still in the air, the blue container in its fingers.",
  "They slow down. The hand sets the blue container back on the quay.",
  "The foot of the ramp. The hand is not there.",
  "Two steps from the ramp the first of them have stopped. A shadow lies over all twelve, and its edge has the shape of four fingers.",
] as const;
const panel = (i: number): Panel => {
  const row = Math.floor(i / 3), on = i % 3;
  return { id: `6.${i + 1}`, box: [48 + on * (W + 18), 48 + row * (H + 18), W, H], picture: { of: `6-${row + 1}`, shows: [(on * STEP) / ROW, 0, W / ROW, 1] }, sees: SEEN[i]! };
};

export const PAGE_6: Page = { id: "6", comes: "deals", panels: Array.from({ length: 9 }, (_, i) => panel(i)), strips: [["6.1", "6.2", "6.3"], ["6.4", "6.5", "6.6"], ["6.7", "6.8", "6.9"]] };
