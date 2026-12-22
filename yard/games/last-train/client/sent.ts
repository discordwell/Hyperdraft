// How large the page is sent this game's pictures (the shell's art/sent.ts; ADDENDUM of 2026-12-22, his line of 60 to 90
// KB a second): twice what they stand at in his window, 1728 by 934 at twice the pixels, where the box's 900 px are 1868.
// A figure's number is how tall its idle's painted part stands, from the heights the layout gives (layout.tsx): a foe
// `FOE` of the height, the Devil riding `RIDER` times it, the train at most `ENGINE_MOST`, and a car as long as `CAR` of
// the engine, 245 px tall at the train's largest (measured with the shell's gfx/drawn.ts).

import type { SentTable } from "../../../packages/shell/src/art/sent.ts";
import { ENGINE_MOST, FOE, RIDER } from "./layout.tsx";

/** The box's height on his screen, in its own pixels. */
const HIS = 1868;

export const sent: SentTable = {
  "char.": { tall: Math.ceil(HIS * FOE) },
  "char.devil": { tall: Math.ceil(HIS * FOE * RIDER) },
  "char.engine.": { tall: Math.ceil(HIS * ENGINE_MOST) },
  "char.car_": { tall: 260 },
  // The bare carriage of the desk, as long as a laid one.
  flatcar: { across: 510 },
  // The Devil at his desk, in the introduction's second picture, stands two thirds of it.
  "char.villain": { tall: 840 },
  "logo.": { across: 700 },
  "logo.last_train": { across: 1480 },
};
