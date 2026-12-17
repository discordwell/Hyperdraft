// What a route left behind on a run travelled on a map (BRIEF 5.27, the owner's golden rule for a map: a route through
// the act is planned seeing every stop's kind ahead; HP's "Not built", 2026-12-10: the third game's hard room walked
// past comes back at the gate, and nothing on its map said so). Read from what the core already shows a player: each
// stop walked past (its `been`, and its case by the name the map gives it), whose case sets a flag as it is walked past
// (content `MapRules.passed`), held in the run's flags; and the act's last fight, chosen by the run's flags as the core
// chooses it, with each enemy that stands there only by one of them. The views say it on the map's stops (page.ts
// `MapStopFacts.left`, `.waits`) and count it in the run bar. Plain TypeScript with no page in it, so a game's tests read
// it with any pack.
//
// Beast's own (T7 pages unit, 2026-12-11): a flag the game names for the player (`FlagDef.name`, the observation's
// `run.flagNames`) is said too, though no fight of this act reads it yet. A Hard room walked past sets one ("The Hall
// Monitor, loose ahead"), and what was in it climbs ahead of him to the front gate (story 6.2, packet section 4: "A hard
// room left behind: a chalk arrow up beside it, and the bar's count"); the fight that reads it is the acts' content
// (ask T5-walked-hard). A flag a fight reads is said where it waits, as the template says it.

import type { CaseDef, Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseSlots } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";

export type Behind = {
  /** The stops walked past that left something a later fight reads, or the game names, by id. */
  readonly left: readonly string[];
  /** Why each of them is marked: the flag it left is read by a later fight (`read`), or only named for the player. */
  readonly why: Readonly<Record<string, "read" | "named">>;
  /** The act's last fight and the enemies that wait there by what was left, by name; null when none waits. */
  readonly waits: { readonly stop: string; readonly enemies: readonly string[] } | null;
};

/** The enemies a case brings only by one of `flags` (rule 105: an enemy slot there only with a flag), by name. */
const byFlags = (g: Game, c: CaseDef, flags: ReadonlySet<string>): string[] => caseSlots(c).flatMap((slot) => (slot.ifFlag !== undefined && flags.has(slot.ifFlag) ? [g.content.enemies[slot.enemy]?.name ?? String(slot.enemy)] : []));

const NONE: Behind = { left: [], why: {}, waits: null };

export function behindOf(g: Game, o: Observation | null): Behind {
  const map = o?.run.map;
  const passed = g.content.map?.passed ?? {};
  if (o === null || map === undefined || Object.keys(passed).length === 0) return NONE;
  const cases = Object.values(g.content.cases) as CaseDef[];
  const held = new Set<string>(o.run.flags);
  const named = o.run.flagNames ?? {};
  const read = (flag: string) => cases.some((c) => caseSlots(c).some((slot) => slot.ifFlag === flag));
  const flags = new Set<string>();
  const why: Record<string, "read" | "named"> = {};
  const left = map.stops.flatMap((s) => {
    if (s.been !== "passed" || s.name === undefined) return [];
    const mine = cases.flatMap((c) => (c.name === s.name && passed[c.id] !== undefined ? [passed[c.id]!] : [])).filter((f) => held.has(f));
    const reads = mine.filter(read);
    for (const f of reads) flags.add(f);
    if (reads.length > 0) why[s.id] = "read";
    else if (mine.some((f) => named[f] !== undefined)) why[s.id] = "named";
    return why[s.id] === undefined ? [] : [s.id];
  });
  // The act's last fight as the core picks it between fights: the first variant whose flags the run holds, else the fallback.
  const boss = g.content.acts.find((a) => a.act === o.run.act)?.boss;
  const kase = boss === undefined ? undefined : (boss.variants.find((v) => v.when.every((c) => c.cond === "flag" && held.has(c.flag) === c.set))?.case ?? boss.fallback);
  const last = map.stops.find((s) => s.kind === LAST_STOP && s.been !== "taken");
  const def = kase === undefined ? undefined : g.content.cases[kase];
  const enemies = def === undefined ? [] : byFlags(g, def, flags);
  return { left, why, waits: last === undefined || enemies.length === 0 ? null : { stop: last.id, enemies } };
}

/** Names in a list a person would say: "A", "A and B", "A, B and C". */
const listOf = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]!}`);

/** What a stop walked past says it left: where it waits, when a later fight of this act reads it; else that it is loose ahead. */
export const leftSays = (why: "read" | "named", last: string): string => (why === "read" ? `Walked past. It waits at the ${last}.` : "Walked past. What was in it is loose up ahead now.");

/** The run's map with what its route left behind said on its stops (page.ts `MapStopFacts.left`, `.waits`). */
export function mapWithBehind(g: Game, map: MapFacts, o: Observation | null): MapFacts {
  const b = behindOf(g, o);
  if (b.left.length === 0 && b.waits === null) return map;
  const last = (map.kinds[LAST_STOP] ?? "last fight").toLowerCase();
  return {
    ...map,
    stops: map.stops.map((s) => ({
      ...s,
      ...(b.why[s.id] === undefined ? {} : { left: { says: leftSays(b.why[s.id]!, last) } }),
      ...(b.waits?.stop === s.id ? { waits: { n: b.waits.enemies.length, says: `Waiting here too: ${listOf(b.waits.enemies)}.` } } : {}),
    })),
  };
}

/**
 * How many stops walked past left something a later fight reads or the game names, for the run bar (`data-value-of`
 * `left-behind`), or null when none has: a count the bar shows once there is one.
 */
export function behindCount(g: Game, o: Observation | null): number | null {
  const n = behindOf(g, o).left.length;
  return n === 0 ? null : n;
}

/**
 * Whether the run has a fight after the one it is at or has just won: not over, and not at or past the last act's last
 * fight (its stop taken). Regression (the looker-rules, T7 r5, 2026-12-12): on the Counting Man's fight and its ending the
 * bar still said what got out "is waiting further on", and a forfeit lost there was "owed at your next fight".
 */
export function moreAhead(g: Game, o: Pick<Observation, "screen" | "run"> | null): boolean {
  if (o === null || o.screen.view === "over") return false;
  const lastAct = Math.max(...g.content.acts.map((a) => a.act));
  if (o.run.act < lastAct) return true;
  const map = o.run.map;
  return map === undefined || map.stops.some((s) => s.kind === LAST_STOP && s.been !== "taken");
}

/**
 * The run bar's tip on the hard rooms walked past: what got out of them waits further on while the run has a fight to
 * come (`moreAhead`), and is only said to have got out after that. Regression (the looker-screen, T7 r4, 2026-12-12): the
 * won ending's bar still said it "is waiting further on".
 */
export function behindTip(n: number, ahead: boolean): { readonly title: string; readonly line: string } {
  const what = `What was in ${n === 1 ? "it" : "them"} got out`;
  return { title: `Hard rooms walked past: ${n}`, line: ahead ? `${what}, and is waiting further on.` : `${what}.` };
}
