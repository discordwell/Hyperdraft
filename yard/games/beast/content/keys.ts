// The probe pack's shared ids (the T4 architect, 2026-12-10): what the pack unit's things and relics, the map unit's
// cases and the forks unit's populations name each other by. Every key starts with the pack's prefix and carries no word
// of the title (LN12).

import type { CaseId, EnemyId, RelicId, StatusKey } from "../../../packages/core/src/index.ts";
import { caseId, enemyId, relicId } from "../../../packages/core/src/index.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { PREFIX } from "../mechanics/pen/cards.ts";

export { PREFIX };

/**
 * The simulation's eight kinds of thing (synthesis 14.1), at Act 1's size, as the pack unit writes them in
 * `content/things.ts`: nerve and strain a hall moth 8 and 6 (Safe); a chair 8 and 5 (Safe); a night guard 14 and 8
 * (Euclid); drain hands 10 and 7 (Euclid); a rat swarm 19 and 11 (Euclid); the thing with a thousand eyes 29 and 18
 * (Keter); the Hall Monitor 34 and 21 (Keter); the Counting Man 68 and 38 (Keter). Their hits are `sim.py`'s `FOES`.
 */
export const THING_KEYS = ["moth", "chair", "guard", "hands", "rats", "eyes", "monitor", "counting"] as const;
export type ThingKey = (typeof THING_KEYS)[number];
export const thingId = (k: ThingKey): EnemyId => enemyId(`${PREFIX}${k}`);

/**
 * The simulation's eight fights (14.1), by the story's Act 1 piece each is (story 7.1), as the map unit writes them in
 * `content/fights.ts` among Act 1's other pieces: three hall moths (the cold open *Hall Moths*); two night guards (*Two
 * Guards*); two drain hands and a moth (*The Drain*); two chairs and a night guard (*Two Chairs*); a rat swarm and a
 * moth (*The Drains*); the eyes and a moth (*A Thousand Eyes*, hard); the Hall Monitor and a guard (*The Hall
 * Monitor*, hard); the Counting Man and two moths (the boss). The forks unit's populations read these eight.
 */
export const FIGHT_KEYS = ["moths", "guards", "drain", "chairs", "drains", "eyes", "monitor", "boss"] as const;
export type FightKey = (typeof FIGHT_KEYS)[number];
export const fightId = (k: FightKey): CaseId => caseId(`${PREFIX}${k}`);
/** The eight fights' tiers: five plain, two hard, the boss. */
export const FIGHT_TIERS: Readonly<Record<FightKey, "normal" | "elite" | "boss">> = {
  moths: "normal", guards: "normal", drain: "normal", chairs: "normal", drains: "normal", eyes: "elite", monitor: "elite", boss: "boss",
};

/** The ten trophies of 7.3 and 5 as relics; the modules read the run's relics by these ids. */
export const trophyId = (k: TrophyKey): RelicId => relicId(`${PREFIX}${k}`);

/** The statuses the pen writes (7.5; `content/statuses.ts`): Shaken (deals less, core's `shakenBps`) and Riled (a burst's harder hit). */
export const SHAKEN: StatusKey = "shaken";
export const RILED: StatusKey = "riled";
/**
 * The Counting Man's count (T5 r1, F3; LN74): each move he counts on, and every hit after lands harder by the count.
 * Under the classic Grit key, so the turn search's leaf reads it as the hit bonus it is (sim eval.ts `statusValue`).
 */
export const COUNTED = "grit" as const satisfies StatusKey;
