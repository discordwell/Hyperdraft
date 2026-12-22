// What stands, read now: every number is read where it is used from the floor as it is, statics and keepsakes with it.
// Nothing here changes anything. A guest is part of its host: `topOf` gives the creature she sees, and a creature's
// numbers are its own and its guests' together. "Biggest" and "smallest" are by power and toughness together; of two the
// same, the biggest is the one that joined first, the smallest the one that joined last.

import type { EncSim, EnemyState, EnemyUid } from "../../../../packages/core/src/index.ts";
import type { Colour, FallState, Follower, KeywordName, Was, Who } from "../types.ts";
import { unbuilt } from "../unbuilt.ts";

const no = (what: string, ...x: readonly unknown[]): never => unbuilt("kernel", `${what} ${x.length}`);

/** Every follower and guest, hosts first, in the order they joined. */
export function allMine(s: FallState): readonly Follower[] { return no("allMine", s); }
/** The follower or guest with this id, or null. */
export function byId(s: FallState, id: number): Follower | null { return no("byId", s, id); }
/** The creature this one is part of: its host, or itself. */
export function topOf(s: FallState, f: Follower): Follower { return no("topOf", s, f); }
export function powerOf(es: EncSim, s: FallState, f: Follower): number { return no("powerOf", es, s, f); }
/** Its whole toughness now, damage not taken off. */
export function toughnessOf(es: EncSim, s: FallState, f: Follower): number { return no("toughnessOf", es, s, f); }
/** What is left of it this round. At 0 it sinks. */
export function leftOf(es: EncSim, s: FallState, f: Follower): number { return no("leftOf", es, s, f); }
export function sizeOf(es: EncSim, s: FallState, f: Follower): number { return no("sizeOf", es, s, f); }
export function biggest(es: EncSim, s: FallState, but?: Follower | null): Follower | null { return no("biggest", es, s, but); }
export function smallest(es: EncSim, s: FallState, but?: Follower | null): Follower | null { return no("smallest", es, s, but); }
/** Whether it has the keyword now, its guests' and what the floor gives it counted (Orange Roughy, Siphonophore, a Rise for the turn). */
export function has(es: EncSim, s: FallState, f: Follower, kw: KeywordName): boolean { return no("has", es, s, f, kw); }
/** Its Gulp now, 0 without: its own, a guest's, a keepsake's, whichever is said to be. */
export function gulpOf(es: EncSim, s: FallState, f: Follower): number { return no("gulpOf", es, s, f); }
/** A static of this creature by name, its guests' counted; 0 where none has it. */
export function staticOf(es: EncSim, s: FallState, f: Follower, name: string): number { return no("staticOf", es, s, f, name); }
/** The most any follower, kept trick or keepsake of hers gives this static; 0 where none has it. */
export function anyStatic(es: EncSim, s: FallState, name: string): number { return no("anyStatic", es, s, name); }
/** How often it strikes this turn. */
export function strikesOf(es: EncSim, s: FallState, f: Follower): number { return no("strikesOf", es, s, f); }
/** Whether it may strike, eat or Act now: not new unless Quick, not tapped unless something lets it. */
export function ready(es: EncSim, s: FallState, f: Follower): boolean { return no("ready", es, s, f); }

// ---- the hunt's side
export function theHunter(es: EncSim): EnemyUid | null { return no("theHunter", es); }
export function isKin(es: EncSim, e: EnemyState): boolean { return no("isKin", es, e); }
export function kinPower(es: EncSim, s: FallState, e: EnemyState): number { return no("kinPower", es, s, e); }
/** The kin standing, biggest first; of two the same, the leftmost. */
export function kinBySize(es: EncSim, s: FallState): readonly EnemyState[] { return no("kinBySize", es, s); }
/** Whether a kin may block a strike now: untapped, not Dazzled, and it has not blocked this turn. */
export function canBlock(s: FallState, e: EnemyState): boolean { return no("canBlock", s, e); }

// ---- the rest
/** Her sources with her stones, and how many give a colour. */
export function sourcesOf(s: FallState, colour?: Colour): number { return no("sourcesOf", s, colour); }
/** A creature as it stands, kept for the lines that read one that has gone. */
export function wasOf(es: EncSim, s: FallState, who: Who): Was { return no("wasOf", es, s, who); }
