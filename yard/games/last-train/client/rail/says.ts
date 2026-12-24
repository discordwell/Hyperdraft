// What the train's own picture says of itself, by name, in the moment it is seen there: the stage knows when somebody
// lands and when her brakes go on, and no cue does. touch.ts has what each is heard by.

import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";

/** A fight is won, and she pulls her last before her brakes go on (travel.ts `WINS`). */
export const HALTS_HEARD = "train:halts";
/** Who fell last has the ground under him, by his picture's name; and so has the boot that comes down after him. */
export const landsHeard = (foe: string): string => `down:${foe}`;
export const BOOT_HEARD = "down:the-boot";

export const says = (id: string): void => sayTouch("back", { kind: "control", id });
