// Page 6 the other way (`?page=6a`), to be compared with 6.ts: nine panels, no words. For eight of them one camera that does not move, high on the station's mast;
// the ship and her crane are background, and only the party and the crane change. The ninth looks straight down.
//
// The owner, 2026-12-26: "I want it so that the cargo crane & ship is sort of in the background; the shot looks like it's
// just establishing the size of the ship vs. the boarding party, then you notice that oh it's a hand and that hand is going
// to smack them like flies". So nobody is shown the hand, and nobody sees one of hers on any page before 6.7.
import type { Page, Panel } from "../../../client/comic/page.ts";

const W = 356, H = 489;
/** Read out, it is told as it is seen: a crane until its fingers can be counted. */
const SEEN = [
  "From high up: a long, empty quay, and at its far end a ship so large that both her ends are out of the picture. A crane on her back lowers a box. Close to us the first four Melk come out from behind the crates.",
  "Twelve of them now, strung out, bent low. Behind them the crane turns back, empty.",
  "One waves the others on. The crane takes the next box off the pile.",
  "The middle of the quay, and nothing to hide behind. They run. The crane carries its box across.",
  "One holds his helmet and looks up at how high the ship is. The crane sets the box down.",
  "They have closed up, small already. The crane turns back empty, and out over the quay.",
  "The ramp is near. What hangs from the crane over the quay has opened: four fingers and a thumb.",
  "A few steps to go, and nobody looks up. A hand lies flat in the air above them, palm down, quite still.",
  "Straight down: twelve small people at the foot of the ramp. They have stopped, and all of them look up at us. A shadow lies over them all; where it ends, it ends in four round fingertips.",
] as const;
const panel = (i: number): Panel => ({
  id: `6.${i + 1}`, box: [48 + (i % 3) * (W + 18), 48 + Math.floor(i / 3) * (H + 18), W, H], sees: SEEN[i]!,
  picture: i === 8 ? { of: "6a-down" } : { of: "6a-plate", lays: [{ put: `6a-crane-${i + 1}` }, { put: `6a-party-${i + 1}` }, ...(i === 0 ? [] : [{ put: "6a-crates" }])] },
});

export const PAGE_6A: Page = { id: "6a", comes: "deals", panels: Array.from({ length: 9 }, (_, i) => panel(i)), strips: [["6.1", "6.2", "6.3"], ["6.4", "6.5", "6.6"], ["6.7", "6.8", "6.9"]] };
