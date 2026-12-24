// What a route left behind on a run travelled on a map (BRIEF 5.27, the owner's golden rule for a map: a route through
// the act is planned seeing every stop's kind ahead; HP's "Not built", 2026-12-10: the third game's hard room walked
// past comes back at the gate, and nothing on its map said so). Read from what the core already shows a player: each
// stop walked past (its `been`, and its case by the name the map gives it), whose case sets a flag as it is walked past
// (content `MapRules.passed`) that a fight of the game reads (an enemy there only with the flag), held in the run's
// flags; and the act's last fight, chosen by the run's flags as the core chooses it, with each enemy that stands there
// only by one of them. The views say it on the map's stops (page.ts `MapStopFacts.left`, `.waits`) and count it in the
// run bar. Plain TypeScript with no page in it, so a game's tests read it with any pack.

import type { CaseDef, Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseSlots } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";

export type Behind = {
  /** The stops walked past that left something a later fight reads, by id. */
  readonly left: readonly string[];
  /** The act's last fight and the enemies that wait there by what was left, by name; null when none waits. */
  readonly waits: { readonly stop: string; readonly enemies: readonly string[] } | null;
};

/** The enemies a case brings only by one of `flags` (rule 105: an enemy slot there only with a flag), by name. */
const byFlags = (g: Game, c: CaseDef, flags: ReadonlySet<string>): string[] => caseSlots(c).flatMap((slot) => (slot.ifFlag !== undefined && flags.has(slot.ifFlag) ? [g.content.enemies[slot.enemy]?.name ?? String(slot.enemy)] : []));

export function behindOf(g: Game, o: Observation | null): Behind {
  const map = o?.run.map;
  const passed = g.content.map?.passed ?? {};
  if (o === null || map === undefined || Object.keys(passed).length === 0) return { left: [], waits: null };
  const cases = Object.values(g.content.cases) as CaseDef[];
  const held = new Set<string>(o.run.flags);
  const read = (flag: string) => cases.some((c) => caseSlots(c).some((slot) => slot.ifFlag === flag));
  const flags = new Set<string>();
  const left = map.stops.flatMap((s) => {
    if (s.been !== "passed" || s.name === undefined) return [];
    const mine = cases.flatMap((c) => (c.name === s.name && passed[c.id] !== undefined ? [passed[c.id]!] : [])).filter((f) => held.has(f) && read(f));
    for (const f of mine) flags.add(f);
    return mine.length > 0 ? [s.id] : [];
  });
  // The act's last fight as the core picks it between fights: the first variant whose flags the run holds, else the fallback.
  const boss = g.content.acts.find((a) => a.act === o.run.act)?.boss;
  const kase = boss === undefined ? undefined : (boss.variants.find((v) => v.when.every((c) => c.cond === "flag" && held.has(c.flag) === c.set))?.case ?? boss.fallback);
  const last = map.stops.find((s) => s.kind === LAST_STOP && s.been !== "taken");
  const def = kase === undefined ? undefined : g.content.cases[kase];
  const enemies = def === undefined ? [] : byFlags(g, def, flags);
  return { left, waits: last === undefined || enemies.length === 0 ? null : { stop: last.id, enemies } };
}

/** Names in a list a person would say: "A", "A and B", "A, B and C". */
const listOf = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]!}`);

/** The run's map with what its route left behind said on its stops (page.ts `MapStopFacts.left`, `.waits`). */
export function mapWithBehind(g: Game, map: MapFacts, o: Observation | null): MapFacts {
  const b = behindOf(g, o);
  if (b.left.length === 0 && b.waits === null) return map;
  const last = map.kinds[LAST_STOP] ?? "last fight";
  return {
    ...map,
    stops: map.stops.map((s) => ({
      ...s,
      ...(b.left.includes(s.id) ? { left: { says: `Walked past: it waits at the ${last}.` } } : {}),
      ...(b.waits?.stop === s.id ? { waits: { n: b.waits.enemies.length, says: `Waiting here too: ${listOf(b.waits.enemies)}.` } } : {}),
    })),
  };
}

/**
 * How many stops walked past left something a later fight reads, for the run bar (`data-value-of` `left-behind`), or
 * null when none has: a count the bar shows once there is one.
 */
export function behindCount(g: Game, o: Observation | null): number | null {
  const n = behindOf(g, o).left.length;
  return n === 0 ? null : n;
}
