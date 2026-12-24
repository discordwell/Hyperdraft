// How large the page is sent this game's pictures (the shell's art/sent.ts; ADDENDUM of 2026-12-22, his line of 60 to 90
// KB a second): twice what they stand at in his window, 1728 by 934 at twice the pixels, where the box's 900 px are 1868.
// A figure's number is how tall its idle's painted part stands, from the heights the layout gives (layout.tsx): a foe
// `FOE` of the height, and a car as long as `CAR` of the engine, 245 px tall at the train's largest in a fight (measured
// with the shell's gfx/drawn.ts).

import type { SentTable } from "../../../packages/shell/src/art/sent.ts";
import { FOE } from "./layout.tsx";

/** The box's height on his screen, in its own pixels. */
const HIS = 1868;

export const sent: SentTable = {
  "char.": { tall: Math.ceil(HIS * FOE) },
  // On the title and the new-run page (front.ts) the engine, the caboose and, on HARD, the Devil stand larger than they are painted.
  "char.devil": { tall: 858 },
  "char.engine.": { tall: 496 },
  "char.car_": { tall: 260 },
  "char.car_caboose": { tall: 410 },
  // Buck in the grass of the last page (ends.ts).
  "char.ox": { tall: 690 },
  // The bare carriage of the desk, as long as a laid one.
  flatcar: { across: 510 },
  // The Devil on the page a lost run ends on.
  "char.villain": { tall: 840 },
  "logo.": { across: 700 },
  "logo.last_train": { across: 1480 },
};
