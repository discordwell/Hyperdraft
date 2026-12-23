// The probe pack's shared ids (the T4 architect, round 2, 2026-12-13): what the pack unit's things, statuses and relics,
// the map unit's cases and the forks unit's populations name each other by. Every key starts with the pack's prefix and
// carries no word of the title (LN12).

import type { CaseId, EnemyId, RelicId, StatusKey } from "../../../packages/core/src/index.ts";
import { caseId, enemyId, relicId } from "../../../packages/core/src/index.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { PREFIX } from "../mechanics/cage/cards.ts";

export { PREFIX };

/**
 * The simulation's eight kinds of thing (synthesis 16.1), at Act 1's size, as the pack unit writes them in
 * `content/things.ts`: nerve and push a hall moth 8 and 4, a chair 8 and 3 (Safe); a night guard 14 and 5, drain hands
 * 10 and 4, a rat swarm 19 and 2 (Euclid); the thing with a thousand eyes 29 and 11, the Hall Monitor 34 and 13, the
 * boss 68 and 23 (Keter). Their hits are `sim.py`'s `FOES` (v0.5's less a fifth); the boss hits 6, 8, 4 twice and 14,
 * and counts 1 each move (`mech.cage.counts`). The boss was the Counting Man; since A4 r3 he is the Grey Man (LN701,
 * LN716: in his place, at his size), key `grey`.
 */
export const THING_KEYS = ["moth", "chair", "guard", "hands", "rats", "eyes", "monitor", "grey"] as const;
export type ThingKey = (typeof THING_KEYS)[number];
export const thingId = (k: ThingKey): EnemyId => enemyId(`${PREFIX}${k}`);

/**
 * The simulation's eight fights (16.1), by the story's Act 1 piece each is (story 7.1), as the map unit writes them in
 * `content/fights.ts` among Act 1's other pieces: three hall moths (the cold open *Hall Moths*); two night guards (*Two
 * Guards*); two drain hands and a moth (*The Drain*); two chairs and a night guard (*Two Chairs*); a rat swarm and a
 * moth (*The Drains*); the eyes and a moth (*A Thousand Eyes*, hard); the Hall Monitor and a guard (*The Hall
 * Monitor*, hard); the Grey Man (the boss), who stood with two moths until 2026-12-22. The forks unit's populations read
 * these eight. Since A4 r3 the two Hard fights are the probe's own, kept for the forks unit and the tests that play them,
 * and no map deals them: Act 1's Hard rooms are famous SCPs (LN703; content/act1/index.ts, kind `probe`).
 */
export const FIGHT_KEYS = ["moths", "guards", "drain", "chairs", "drains", "eyes", "monitor", "boss"] as const;
export type FightKey = (typeof FIGHT_KEYS)[number];
export const fightId = (k: FightKey): CaseId => caseId(`${PREFIX}${k}`);
/** The eight fights' tiers: five plain, two hard, the boss. */
export const FIGHT_TIERS: Readonly<Record<FightKey, "normal" | "elite" | "boss">> = {
  moths: "normal", guards: "normal", drain: "normal", chairs: "normal", drains: "normal", eyes: "elite", monitor: "elite", boss: "boss",
};

const trophyIds = new Map<TrophyKey, RelicId>();
/**
 * The fifteen trophies of 3.1, 3.2, 6 and 8.4 as relics; the modules read the run's relics by these ids. Each id's spelling
 * is checked once and the id kept: a page asks for them two thousand times, for every clause of every card (2026-12-23).
 */
export function trophyId(k: TrophyKey): RelicId {
  let id = trophyIds.get(k);
  if (id === undefined) trophyIds.set(k, (id = relicId(`${PREFIX}${k}`)));
  return id;
}

/**
 * The statuses the cage writes (8.5; `content/statuses.ts`): Cornered (core `hitBonus`, never ticks: stacks sized from
 * the thing's shown hit for each time it got out, gone with it when it is caged), Starstruck (core `dealsLess` at the
 * content's `shakenBps`, its next hit a quarter softer: one move) and the boss's count (core `hitBonus`, never
 * ticks; under the classic Grit key, so the turn search's leaf reads it as the hit bonus it is, sim eval.ts
 * `statusValue`) and what the Doorman makes of the bag (core `hitBonus`, never ticks; mechanics/cage/bag.ts). Spooked, a
 * prize and Hiding are the cage's marks, not statuses (types.ts `CageState`).
 */
export const CORNERED: StatusKey = "cornered";
export const STARSTRUCK: StatusKey = "starstruck";
export const COUNTED = "grit" as const satisfies StatusKey;
export const BAG: StatusKey = "bag";
