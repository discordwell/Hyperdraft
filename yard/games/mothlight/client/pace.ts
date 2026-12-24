// How long the page's own moves take, by what the player asked for: fast has every one of them, shorter; none with motion
// off or at once.

import type { ShellState } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";

export const paceOf = ({ shell: { settings } }: { readonly shell: Pick<ShellState, "settings"> }): number =>
  levelOf(settings.motion) === "off" || settings.speed === "instant" ? 0 : settings.speed === "fast" ? 0.5 : 1;

/** How long a card a thief takes is on its way to its beak, at the plain speed: the bird has it from then on. */
export const TAKEN_MS = 540;
/** And how long the Sexton is at it with his spade before one is under the earth. */
export const BURIED_MS = 520;
