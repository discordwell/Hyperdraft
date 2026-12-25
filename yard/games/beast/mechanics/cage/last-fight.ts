// What the last fight of an act says of itself, one thing in the same words wherever a map shows it (2026-12-24, as asked:
// the Doorman's paper, his stop and his picture at the end of the run's line had three): how its boss plays, and in the
// run's last act how the Doorman comes this time (content/act3/ways.ts); then who waits there for having been walked past.
// The page and the text game (tells.ts) read it here.

import type { CaseDef, EnemyDef, EnemySlot, Game, RunState } from "../../../../packages/core/src/index.ts";
import { bossCase, caseDef, caseSlots } from "../../../../packages/core/src/index.ts";
import { WAYS } from "../../content/act3/ways.ts";
import type { GateWay } from "../types.ts";
import { freeCards } from "./bag.ts";
import { caseDataOf, queueOf } from "./data.ts";
import { saysOf } from "./foes/index.ts";
import type { SignWords } from "./words.ts";
import { WORN, firstSentence, nameList } from "./words.ts";

/** The run's last act, at whose end the Doorman stands. */
export const lastActOf = (g: Game): number => Math.max(...g.content.acts.map((a) => a.act));

/** A slot's thing by the name the fight gives it: its fixed cast name (core `CastRef`), else its enemy's. */
const slotName = (g: Game, slot: EnemySlot): string => (slot.cast?.cast === "fixed" ? slot.cast.name : (g.content.enemies[slot.enemy]?.name ?? String(slot.enemy)));

/**
 * The boss of an act's last fight, `kase`, as his page names him: the thing of it that comes by no
 * flag (a thing let out of a hard room comes by its flag) and is a boss, else the first such thing, by its fixed cast name
 * or its enemy's, and its figure's art key. Null where the act has no last fight.
 */
export function bossOf(g: Game, kase: CaseDef | undefined): { readonly name: string; readonly figure: string } | null {
  if (kase === undefined) return null;
  const slots = caseSlots(kase).filter((slot) => slot.ifFlag === undefined);
  const slot = slots.find((x) => g.content.enemies[x.enemy]?.role === "boss") ?? slots[0];
  if (slot === undefined) return null;
  return { name: slot.cast?.cast === "fixed" ? slot.cast.name : (g.content.enemies[slot.enemy]?.name ?? ""), figure: `enemy/${slot.enemy}` };
}

/** How the Doorman comes in `kase`, or null in a fight that is not his. */
export const wayIn = (g: Game, kase: CaseDef | undefined): GateWay | null => ((of) => (of?.fight === "doorman" ? of.comes : null))(kase === undefined ? undefined : caseDataOf(g, kase.id).gate);

/** What he says of himself when pointed at. */
export function comesTip(g: Game, way: GateWay): SignWords {
  const free = freeCards(g);
  return { title: "Your last fight: the Doorman", line: `${WAYS[way].says}${free === null ? "" : ` He lets ${free} cards in free, and each one over makes every hit of his 1 harder.`}` };
}

/** What an act's last fight, `kase`, says when pointed at: the Doorman as he comes, else its boss and how it plays. Null in an act with no last fight. */
export function bossSays(g: Game, kase: CaseDef | undefined): SignWords | null {
  const way = wayIn(g, kase), boss = bossOf(g, kase);
  if (way !== null) return comesTip(g, way);
  if (boss === null) return null;
  const id = boss.figure.replace(/^enemy\//, "");
  const trait = (g.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[id]?.traits?.[0];
  return { title: `Boss: ${boss.name}`, line: saysOf(id, false) ?? (trait === undefined ? "" : firstSentence(trait.says)) };
}

// ---- who waits there ---------------------------------------------------------------------------------------------------

/**
 * Where what got out of a Hard room walked past goes, as the game's flag for it says (each act's `FLAGS`: "it waits for
 * you with the Doorman", in every act; story 6.2). Regression (G2 r2 p0, the first-timer 4, 2026-12-17): every page said
 * it "waits further on", so a route plotted by the warning was weighed against nothing a player could name. A test holds
 * it to the flag's meaning. The words are the coordinator's (2026-12-22: "walk past it and it waits for you with the
 * Doorman"); until then it "goes on ahead of you to the front gate", which named the place and not the fight.
 */
export const CLIMBS = "waits for you with the Doorman";

/** Whether a case reads a flag: an enemy slot there only by it (rule 105), or a queue that reads every Hard room's (the front gate). */
export const readsFlag = (g: Game, c: CaseDef, flag: string): boolean =>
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

/**
 * Whether the Doorman fights in `last` without what the run walked past (2026-12-24): in two of his three ways (content/act3/
 * ways.ts) nobody waits at his door, so nothing says that anybody does.
 */
export function comesAlone(g: Game, last: CaseDef | undefined): boolean {
  const data = last === undefined ? undefined : caseDataOf(g, last.id);
  return data?.gate !== undefined && data.queue !== true;
}

/** How many Hard rooms the run has walked past, in this act and before it, whose things wait for him; none where the Doorman comes alone. */
export function walkedPast(g: Game, run: RunState): number {
  const cases = g.content.cases as Readonly<Record<string, CaseDef>>;
  const left = Object.entries(g.content.map?.passed ?? {}).filter(([kase, flag]) => run.flags.includes(flag) && cases[kase]!.act <= run.act && Object.values(cases).some((c) => readsFlag(g, c, flag)));
  return left.length === 0 || comesAlone(g, caseDef(g.content, bossCase(g, { ...run, act: lastActOf(g) as RunState["act"] }))) ? 0 : left.length;
}

/**
 * What the hard rooms walked past come to, `n` of them: what got out of them waits further on while the run has a fight to
 * come (`ahead`), and is only said to have got out after that. Regression (the looker-screen, T7 r4, 2026-12-12): the
 * won ending's bar still said it "is waiting further on". `names`: who is behind his doors already (`byFlags`).
 */
export function behindTip(n: number, ahead: boolean, names: readonly string[] = []): SignWords {
  const what = `What was in ${n === 1 ? "it" : "them"} got out`;
  return { title: `Hard rooms walked past: ${n}`, line: ahead ? `${what}, and ${CLIMBS}${names.length === 0 ? "" : `, ${WORN}: ${nameList(names)}`}.` : `${what}.` };
}

// ---- what a way walks past ---------------------------------------------------------------------------------------------

/** What a Hard room open now says on its own door. */
export const WALK_PAST = `Walk past it, and it ${CLIMBS}.`;

/** What choosing a way that walks past `n` such rooms says before it is taken, after what it holds. `after`: the room is such a one itself, so its own `WALK_PAST` is in these words too. */
export function walksPastLine(n: number, word: string, after = false): string {
  if (after) return `Going here walks past ${n === 1 ? "another" : `${n} others`}: what is in a room walked past ${CLIMBS}.`;
  const what = n === 1 ? `a ${word.toLowerCase()}` : `${n} ${word.toLowerCase()}s`;
  return `Going here walks past ${what}: what is in ${n === 1 ? "it" : "them"} ${CLIMBS}.`;
}

/** What an open way says of the rooms it walks past, `n` of them: `itself` where it leads to such a room. Empty where it leaves none behind. */
export const wayPastLine = (n: number, word: string, itself: boolean): string => (n > 0 ? walksPastLine(n, word, itself) : itself ? WALK_PAST : "");

/** The kinds of stop whose fights leave something behind when walked past (content `MapRules.passed`): beast's Hard rooms. */
export function leavingKinds(g: Game): ReadonlySet<string> {
  const passed: Readonly<Record<string, unknown>> = g.content.map?.passed ?? {};
  const kinds = g.content.map?.kinds ?? {};
  return new Set(Object.entries(kinds).flatMap(([k, d]) => (d.does.does === "fight" && (d.does.cases ?? []).some((c) => passed[c as string] !== undefined) ? [k] : [])));
}

/** A map's ways, each from one stop to the next. */
type Ways = readonly (readonly [from: string, to: string])[];

/** The stops reachable from `from` along the map's ways, `from` left out. */
function reachFrom(ways: Ways, from: string): ReadonlySet<string> {
  const out = new Set<string>();
  const todo = [from];
  while (todo.length > 0) {
    const at = todo.pop()!;
    for (const [a, b] of ways)
      if (a === at && !out.has(b)) {
        out.add(b);
        todo.push(b);
      }
  }
  return out;
}

/**
 * Which of `stops` going from `at` to `to` puts out of reach: each is reachable from where he stands and no longer from
 * `to`, so the choice walks past it. Regression (G2 r1 p1, the first-timer, 2026-12-17): choosing the shop at row 7 walked
 * past two Hard rooms, and only the bar said so, after.
 */
export function putPast(ways: Ways, at: string, to: string, stops: readonly string[]): readonly string[] {
  const now = reachFrom(ways, at);
  const then = reachFrom(ways, to);
  return stops.filter((id) => id !== to && now.has(id) && !then.has(id));
}
