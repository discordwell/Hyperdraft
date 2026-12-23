// How loud everything is. A session as a player has it (title, story, map, three fights, a card after one, a shop, a boss
// with his entrance and his fall) stands at -20 LUFS, give or take 1.5, and its true peak under -1 dB, as in every game of
// the owner's (the lead, 2026-12-23). `gain.master` is what brings it there: a change to it leaves everything beside
// everything else as it is. What lies under a page is some 8 dB under a blow, a page some 5 under a fight, and only the
// greatest blows touch the ceiling.

import type { Mix } from "../../../../packages/shell/src/audio/pick.ts";
import { mixOf } from "../../../../packages/shell/src/audio/pick.ts";
import type { AudioMix } from "../../../../packages/shell/src/game.ts";

export const LEVELS = {
  busPeak: { effects: -10, ui: -15 },
  momentaryUnderPeak: 13,
  gain: { master: 4, music: 4 },
  crossfadeMs: 2600,
  ringOn: true,
} as const satisfies AudioMix;
export const MIX: Mix = mixOf(LEVELS);

/** The quieter a sound is meant, the more of it the music hides: each stands little more than half as far under the loudest as its own number says. */
export const levelOf = (level: number): number => (level < 0 ? level * 0.55 : level);
