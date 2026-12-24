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
//
// On the three acts (the unit run, G2, 2026-12-17; story 6.2: "it is in the queue at the front gate in Act 3"): a thing
// walked past in an earlier act waits at the fight of a later act that reads its flag, so a room walked past says where
// (the act's last fight, or the later fight by its name), the bar counts every hard room the run walked past, this act's
// and the earlier acts', and the act's last fight counts every thing it reads that the run's flags hold. A caller passes
// the game the observation is read against (acts.ts `gameAt`).
//
// The front gate reads them by its queue (A4, 2026-12-19; mechanics/cage/data.ts `CaseData.queue`, `queueOf`): a room
// that queues reads every Hard room's flag, and lets each thing in from the line, so it reads a flag as a slot that
// stands there only by it does.

import type { CaseDef, EnemySlot, Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, bossesOf, caseSlots } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { caseDataOf, queueOf } from "../mechanics/cage/data.ts";
import { WORN } from "../mechanics/cage/words.ts";

export type Behind = {
  /** The stops walked past that left something a later fight reads, or the game names, by id. */
  readonly left: readonly string[];
  /** Why each of them is marked: the flag it left is read by a later fight (`read`), or only named for the player. */
  readonly why: Readonly<Record<string, "read" | "named">>;
  /**
   * Where what each of them left waits, by stop id, for those a fight reads: `here` (this act's last fight, the act not
   * the run's last), or the fight that reads it by its case's name ("The Front Gate"), a later act's or the run's last.
   */
  readonly where: Readonly<Record<string, string>>;
  /** The hard rooms walked past in earlier acts that left something a fight reads or the game names: their flags held. */
  readonly earlier: number;
  /** The act's last fight and the enemies that wait there by what was left, by name; null when none waits. */
  readonly waits: { readonly stop: string; readonly enemies: readonly string[] } | null;
};

/** The act's last fight, where a thing walked past waits (`Behind.where`). */
export const HERE = "here";

/** A slot's thing by the name the fight gives it: its fixed cast name (core `CastRef`), else its enemy's. */
const slotName = (g: Game, slot: EnemySlot): string => (slot.cast?.cast === "fixed" ? slot.cast.name : (g.content.enemies[slot.enemy]?.name ?? String(slot.enemy)));

/** Whether a case reads a flag: an enemy slot there only by it (rule 105), or a queue that reads every Hard room's (the front gate). */
const reads = (g: Game, c: CaseDef, flag: string): boolean =>
  caseSlots(c).some((slot) => slot.ifFlag === flag) || (caseDataOf(g, c.id).queue === true && Object.values(g.content.map?.passed ?? {}).includes(flag as never));

/**
 * The enemies a case brings only by one of `flags`, by name: each slot there only with a flag (rule 105), then the queue
 * at the front gate, first in line first (`queueOf`).
 */
export function byFlags(g: Game, c: CaseDef, flags: ReadonlySet<string>): string[] {
  const slots = caseSlots(c).flatMap((slot) => (slot.ifFlag !== undefined && flags.has(slot.ifFlag) ? [slotName(g, slot)] : []));
  const queue = caseDataOf(g, c.id).queue === true ? queueOf(g, [...flags]).map((e) => g.content.enemies[e as never]?.name ?? e) : [];
  return [...slots, ...queue];
}

const NONE: Behind = { left: [], why: {}, where: {}, earlier: 0, waits: null };

/** What is read of a page to know its run's last fights: one with no `bosses` (a test's) is dealt the first of each act. */
type Dealt = { readonly run: { readonly act: number; readonly flags: readonly string[] }; readonly bosses?: readonly string[] };

/** The run's last act, at whose end the Doorman stands. */
export const lastActOf = (g: Game): number => Math.max(...g.content.acts.map((a) => a.act));

/** The case of an act's last fight, his own by default, as the core picks it between fights: of the boss this run was dealt, the first variant whose flags it holds, else the fallback. */
export function lastCaseOf(g: Game, o: Dealt, act: number = o.run.act): CaseDef | undefined {
  const held = new Set<string>(o.run.flags);
  const at = g.content.acts.findIndex((a) => a.act === act), def = g.content.acts[at];
  const boss = def === undefined ? undefined : (bossesOf(def).find((b) => b.fallback === o.bosses?.[at]) ?? def.boss);
  const kase = boss === undefined ? undefined : (boss.variants.find((v) => v.when.every((c) => c.cond === "flag" && held.has(c.flag) === c.set))?.case ?? boss.fallback);
  return kase === undefined ? undefined : g.content.cases[kase];
}

/**
 * Whether the Doorman fights this run without what it walked past (2026-12-24): in two of his three ways (content/act3/
 * ways.ts) nobody waits at his door, so no page says that anybody does.
 */
function comesAlone(g: Game, o: Dealt): boolean {
  const last = lastCaseOf(g, o, lastActOf(g));
  const data = last === undefined ? undefined : caseDataOf(g, last.id);
  return data?.gate !== undefined && data.queue !== true;
}

export function behindOf(g: Game, o: (Observation & Dealt) | null): Behind {
  const map = o?.run.map;
  const passed = g.content.map?.passed ?? {};
  if (o === null || map === undefined || Object.keys(passed).length === 0 || comesAlone(g, o)) return NONE;
  const cases = Object.values(g.content.cases) as CaseDef[];
  const held = new Set<string>(o.run.flags);
  const named = o.run.flagNames ?? {};
  const readers = (flag: string) => cases.filter((c) => reads(g, c, flag));
  const last = lastCaseOf(g, o);
  // The run's last fight is said by its name (the front gate), as a later act's is; an act's boss before it, as the boss.
  const runsLast = o.run.act === lastActOf(g);
  const why: Record<string, "read" | "named"> = {};
  const where: Record<string, string> = {};
  const left = map.stops.flatMap((s) => {
    if (s.been !== "passed" || s.name === undefined) return [];
    // This act's cases by the stop's name: the three acts' pieces may share a name, each act's under its own id.
    const mine = cases.flatMap((c) => (c.name === s.name && c.act === o.run.act && passed[c.id] !== undefined ? [passed[c.id]!] : [])).filter((f) => held.has(f));
    const read = mine.flatMap(readers);
    if (read.length > 0) {
      why[s.id] = "read";
      const here = last !== undefined && read.some((c) => c.id === last.id);
      where[s.id] = here && !runsLast ? HERE : here ? last.name : read[0]!.name;
    } else if (mine.some((f) => named[f] !== undefined)) why[s.id] = "named";
    return why[s.id] === undefined ? [] : [s.id];
  });
  // The earlier acts' hard rooms walked past: a flag of theirs the run holds, read by a fight or named for the player.
  const earlierCases = new Set(cases.filter((c) => c.act < o.run.act).map((c) => c.id as string));
  const earlier = Object.entries(passed).filter(([c, f]) => earlierCases.has(c) && held.has(f) && (named[f] !== undefined || readers(f).length > 0)).length;
  // Every thing the last fight brings by a flag the run holds, this act's and the earlier acts'.
  const stop = map.stops.find((s) => s.kind === LAST_STOP && s.been !== "taken");
  const enemies = last === undefined ? [] : byFlags(g, last, held);
  return { left, why, where, earlier, waits: stop === undefined || enemies.length === 0 ? null : { stop: stop.id, enemies } };
}

/** Names in a list a person would say: "A", "A and B", "A, B and C". */
const listOf = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]!}`);

/**
 * What a stop walked past says it left: where it waits, when a fight reads it (`where`: `HERE`, the act's last fight by
 * its kind's word `last`; else the Doorman's, in the same words as every page has for it: until 2026-12-23 it "waits at the Front Gate", one place by two names); else that it is loose ahead.
 */
export const leftSays = (where: string | null, last: string): string => (where === null ? `Walked past, and what was in it ${CLIMBS}.` : `Walked past, so it ${where === HERE ? `waits at the ${last}` : CLIMBS}.`);

/**
 * Where what got out of a Hard room walked past goes, as the game's flag for it says (each act's `FLAGS`: "it waits for
 * you with the Doorman", in every act; story 6.2). Regression (G2 r2 p0, the first-timer 4, 2026-12-17): every page said
 * it "waits further on", so a route plotted by the warning was weighed against nothing a player could name. A test holds
 * it to the flag's meaning. The words are the coordinator's (2026-12-22: "walk past it and it waits for you with the
 * Doorman"); until then it "goes on ahead of you to the front gate", which named the place and not the fight.
 */
export const CLIMBS = "waits for you with the Doorman";

/** What a Hard room open now says on its own door (grid.tsx `RoomOf`). */
export const WALK_PAST = `Walk past it, and it ${CLIMBS}.`;

/** What waits behind the Doorman's doors: every Hard room's thing the run walked past, in any act, in line (`queueOf`). */
export function behindHisDoors(g: Game, o: Dealt | null): readonly string[] {
  const gate = o === null ? undefined : lastCaseOf(g, o, lastActOf(g));
  return o === null || gate === undefined ? [] : byFlags(g, gate, new Set<string>(o.run.flags));
}

/** The plans of runs at whose end nobody waits for having been walked past (`comesAlone`): their Hard rooms leave nothing. */
const LEAVE_NOTHING = new WeakSet<MapFacts>();

/** The run's map with what its route left behind said on its stops (page.ts `MapStopFacts.left`, `.waits`). */
export function mapWithBehind(g: Game, map: MapFacts, o: Observation | null): MapFacts {
  if (o !== null && comesAlone(g, o)) {
    const plan = { ...map };
    LEAVE_NOTHING.add(plan);
    return plan;
  }
  const b = behindOf(g, o);
  if (b.left.length === 0 && b.waits === null) return map;
  const last = (map.kinds[LAST_STOP] ?? "last fight").toLowerCase();
  return {
    ...map,
    stops: map.stops.map((s) => ({
      ...s,
      ...(b.why[s.id] === undefined ? {} : { left: { says: leftSays(b.where[s.id] ?? null, last) } }),
      ...(b.waits?.stop === s.id ? { waits: { n: b.waits.enemies.length, says: `Waiting here too: ${listOf(b.waits.enemies)}.` } } : {}),
    })),
  };
}

/**
 * How many hard rooms the run walked past that left something a later fight reads or the game names, this act's and
 * the earlier acts', for the run bar (`data-value-of` `left-behind`), or null when none has: a count the bar shows once
 * there is one.
 */
export function behindCount(g: Game, o: Observation | null): number | null {
  const b = behindOf(g, o);
  const n = b.left.length + b.earlier;
  return n === 0 ? null : n;
}

/**
 * Whether the run has a fight after the one it is at or has just won: not over, and not at or past the last act's last
 * fight (its stop taken). Regression (the looker-rules, T7 r5, 2026-12-12): on the Counting Man's fight and its ending the
 * bar still said what got out "is waiting further on", and a forfeit lost there was "owed at your next fight".
 */
export function moreAhead(g: Game, o: Pick<Observation, "screen" | "run"> | null): boolean {
  if (o === null || o.screen.view === "over") return false;
    if (o.run.act < lastActOf(g)) return true;
  const map = o.run.map;
  return map === undefined || map.stops.some((s) => s.kind === LAST_STOP && s.been !== "taken");
}

/**
 * The run bar's tip on the hard rooms walked past: what got out of them waits further on while the run has a fight to
 * come (`moreAhead`), and is only said to have got out after that. Regression (the looker-screen, T7 r4, 2026-12-12): the
 * won ending's bar still said it "is waiting further on". `names`: who is behind his doors already (`behindHisDoors`).
 */
/** The kinds of stop whose fights leave something behind when walked past (content `MapRules.passed`): beast's Hard rooms. */
export function leavingKinds(g: Game, map: MapFacts): ReadonlySet<string> {
  if (LEAVE_NOTHING.has(map)) return new Set();
  const passed: Readonly<Record<string, unknown>> = g.content.map?.passed ?? {};
  const kinds = g.content.map?.kinds ?? {};
  return new Set(Object.entries(kinds).flatMap(([k, d]) => (d.does.does === "fight" && (d.does.cases ?? []).some((c) => passed[c as string] !== undefined) ? [k] : [])));
}

/** The stops reachable from `from` along the map's paths, `from` left out. */
function reachFrom(map: Pick<MapFacts, "paths">, from: string): ReadonlySet<string> {
  const out = new Set<string>();
  const todo = [from];
  while (todo.length > 0) {
    const at = todo.pop()!;
    for (const [a, b] of map.paths)
      if (a === at && !out.has(b)) {
        out.add(b);
        todo.push(b);
      }
  }
  return out;
}

/**
 * The stops ahead whose fight leaves something walked past (`leavingKinds`) that going to `to` puts out of reach: each is
 * reachable from where he stands and no longer from `to`, so the choice walks past it. Regression (G2 r1 p1, the
 * first-timer, 2026-12-17): choosing the shop at row 7 walked past two Hard rooms, and only the bar said so, after.
 */
export function walksPast(g: Game, map: MapFacts, to: string): readonly string[] {
  if (map.at === null) return [];
  const kinds = leavingKinds(g, map);
  const now = reachFrom(map, map.at);
  const then = reachFrom(map, to);
  return map.stops.flatMap((s) => (s.id !== to && kinds.has(s.kind) && s.been === undefined && now.has(s.id) && !then.has(s.id) ? [s.id] : []));
}

/** What choosing a way that walks past `n` such rooms says before it is taken, after what it holds. `after`: the room is such a one itself, so its own `WALK_PAST` is in these words too. */
export function walksPastLine(n: number, word: string, after = false): string {
  if (after) return `Going here walks past ${n === 1 ? "another" : `${n} others`}: what is in a room walked past ${CLIMBS}.`;
  const what = n === 1 ? `a ${word.toLowerCase()}` : `${n} ${word.toLowerCase()}s`;
  return `Going here walks past ${what}: what is in ${n === 1 ? "it" : "them"} ${CLIMBS}.`;
}

export function behindTip(n: number, ahead: boolean, names: readonly string[] = []): { readonly title: string; readonly line: string } {
  const what = `What was in ${n === 1 ? "it" : "them"} got out`;
  return { title: `Hard rooms walked past: ${n}`, line: ahead ? `${what}, and ${CLIMBS}${names.length === 0 ? "" : `, ${WORN}: ${listOf(names)}`}.` : `${what}.` };
}
