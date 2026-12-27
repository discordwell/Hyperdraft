// The pack's fights, every act's (A4, the acts rough, 2026-12-18): act one's in act1/index.ts, act two's in
// act2/fights.ts, act three's in act3/fights.ts, each written and staged by its act's author and joined here. The probe
// pack's twenty keep their ids (`delve_fight_1` to `20`), so every frame, fixture, trace and measure that plays one still
// plays it (`--trace 7` is the Great Tor); each act's new fights take ids of their own.
//
// A fight is won by clearing the room: the course has no second way (secondWay false), so each case has no step
// (`beats: []`) and the room's clearing passes it at every tier (rule 181). A fight of two waves brings its second as
// the room is cleared (rule 180). Five bring it by a turn at the latest, if the room is not cleared first: the cold opens
// the King's Wolves and his Diggers on turn 2 (T5 r3), and, as asked on 2026-12-22, Stone Hounds on turn 2 and Miner,
// Hound and Mender (on Hard turn 2, as asked on 2026-12-24) and Shell and Eel on turn 3. Who waits is at the edge of the
// page from turn one, and nothing counts down. Each fight says its place on `mech.course` and the kind its noise wakes on
// `mech.noise`. Four fights of the King's Country and one of the King's Stair give a piece of the King's kit as they close
// (kit.ts), each marked on its map stop.

import type { CaseDef, CaseId } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import type { Place } from "../mechanics/types.ts";
import { ACT_ONE } from "./act1/index.ts";
import { ACT_TWO } from "./act2/index.ts";
import { ACT_THREE } from "./act3/act.ts";

/** A probe pack's fight's content id, by its number: `delve_fight_<n>`. */
export const fightId = (n: number): CaseId => caseId(`delve_fight_${n}`);

/** What each place is called on a fight's scene and as its act's title: the story's three acts (section 7). */
export const PLACE_NAMES: Readonly<Record<Place, string>> = { fell: "Down After the Miners", salt: "Where the Houses Go", hall: "The King's Country" };

/** Every act's cases, act by act. */
export const CASES: readonly CaseDef[] = [...ACT_ONE.cases, ...ACT_TWO.cases, ...ACT_THREE.cases];

/** Each act's cold opens, act by act: a run meets one of each act's, on its map's first row (map.ts). */
export const COLD_OPENS: readonly (readonly CaseId[])[] = [ACT_ONE.coldOpens, ACT_TWO.coldOpens, ACT_THREE.coldOpens];

/** Each act's middle fights, act by act: a run meets one of each act's, on the row of one every road runs through (map.ts). */
export const MIDDLES: readonly (readonly CaseId[])[] = [ACT_ONE.middles, ACT_TWO.middles, ACT_THREE.middles];

/** The lowest row of its act's map each case may stand on, where the act sets one (map.ts `caseRows`). */
export const CASE_ROWS: Readonly<Record<CaseId, number>> = { ...ACT_ONE.caseRows, ...ACT_THREE.caseRows };
