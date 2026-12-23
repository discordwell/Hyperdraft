// How loud everything is. A session as a player has it (title, map, fights, a reward, a shop) stands at some -21 LUFS,
// where games in a browser are played (2026-12-23, the lead: -22 to -19, and nothing over -1). What lies under a page is
// some 8 dB under a blow, a page some 5 under a fight, and only the greatest blows touch the ceiling.

import type { Mix } from "../../../../packages/shell/src/audio/pick.ts";
import { mixOf } from "../../../../packages/shell/src/audio/pick.ts";
import type { AudioMix } from "../../../../packages/shell/src/game.ts";

export const LEVELS = {
  busPeak: { effects: -10, ui: -15 },
  momentaryUnderPeak: 13,
  gain: { music: 4 },
  crossfadeMs: 2600,
  ringOn: true,
} as const satisfies AudioMix;
export const MIX: Mix = mixOf(LEVELS);

/** The quieter a sound is meant, the more of it the music hides: each stands little more than half as far under the loudest as its own number says. */
export const levelOf = (level: number): number => (level < 0 ? level * 0.55 : level);
