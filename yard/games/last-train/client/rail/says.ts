// What the train's own picture says of itself, by name, in the moment it is seen there: the stage knows when somebody
// lands and when her brakes go on, and no cue does. touch.ts has what each is heard by.

import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";

/** She pulls once more as a fight is won, for so long, before she brakes for what fell; said as she begins to. */
export const WINS = 380;
export const HALTS_HEARD = "train:halts";
/** Who fell last has the ground under him, by his picture's name; and so has what comes down after him, a boot or a post. */
export const landsHeard = (foe: string): string => `down:${foe}`;
export const BOOT_HEARD = "down:the-boot";
export const POST_HEARD = "down:the-post";

export const says = (id: string): void => sayTouch("back", { kind: "control", id });
