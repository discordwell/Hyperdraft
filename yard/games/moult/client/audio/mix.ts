// How loud everything is. Quiet: a blow is some 3 dB under what the shell gives a game that says nothing, the beds are
// under the blows, and nothing at all comes near the top.

import type { Mix } from "../../../../packages/shell/src/audio/pick.ts";
import { mixOf } from "../../../../packages/shell/src/audio/pick.ts";
import type { AudioMix } from "../../../../packages/shell/src/game.ts";

export const LEVELS = {
  busPeak: { effects: -13, ui: -18 },
  momentaryUnderPeak: 13,
  gain: { music: -5.5 },
  crossfadeMs: 2600,
  ringOn: true,
} as const satisfies AudioMix;
export const MIX: Mix = mixOf(LEVELS);
