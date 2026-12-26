// One name for each foe through its fight (ADDENDUM-16 item 2, 2026-12-20): the course's lines, the log, each foe's plate
// and its figure's hover read it here. Owned by the T4 unit "course".
//
// Regression (the Mac, hosting f3793bc54): the log read "Starving Wolf takes 5. Starving Wolf 2 snaps back at you." of one
// wolf. The course named a foe with its number always; the log numbered it only while a twin stood on the step's pages, so
// a wolf whose twin had fallen lost its number in the middle of the fight; the plates and hovers never numbered one.

import type { EncounterState, Game } from "../../../../packages/core/src/index.ts";

/** A wall that fell off the King's house (foes/kinghouse.ts). */
export const PIECE = "Piece of the House";

/** A foe that came into a fight: its uid (its place in the order the foes came, from 1), its kind and its cast name. */
export type Came = { readonly uid: number; readonly enemy: string; readonly cast: string | null };

/** A foe that came into a fight, with the one name the engine's lines give it from first to last (`foeNames`), and that name without its number. */
export type FoeName = Came & { readonly name: string; readonly kind: string };

/** A foe as a page names it (`namesNow`): `name` is the page's own, `line` the engine's. */
export type FoeNow = FoeName & { readonly line: string };

/**
 * The kind of the foe a core origin names (core state.ts `EnemyState.origin`): a case slot (`s1`), a wave's slot (`w0s1`,
 * `w0r2s1` when the wave came again), or an arrival (`t3p/delve_wolf#0`, core encounter.ts `arrivalOrigin`). Null for
 * one it cannot read.
 */
function kindAt(g: Game, caseId: string, origin: string): string | null {
  const kase = g.content.cases[caseId as keyof Game["content"]["cases"]];
  const slot = /^s(\d+)$/.exec(origin);
  if (slot !== null) return kase?.enemies[Number(slot[1])]?.enemy ?? null;
  const wave = /^w(\d+)(?:r\d+)?s(\d+)$/.exec(origin);
  if (wave !== null) return [...(kase?.waves ?? []), ...(kase?.hardWaves ?? [])][Number(wave[1])]?.enemies[Number(wave[2])]?.enemy ?? null;
  return /^[^/]+\/(.+)#\d+$/.exec(origin)?.[1] ?? null;
}

/** Every foe that has come into the fight, the fallen with them, in the order they came. */
export function cameIn(g: Game, enc: Pick<EncounterState, "caseId" | "arrived" | "enemies">): Came[] {
  return enc.arrived.flatMap((origin, i) => {
    const uid = i + 1;
    const now = enc.enemies.find((e) => (e.uid as number) === uid);
    const enemy = now?.enemy ?? kindAt(g, enc.caseId, origin);
    return enemy === null ? [] : [{ uid, enemy, cast: now?.cast ?? null }];
  });
}

/**
 * Each foe's name for the whole of its fight, from its first line to its last: its cast name or its kind's, with its
 * number where it has a twin: its place among those of its name, in the order they came. A kind the fight as written
 * brings twice or more (its room and its waves) numbers every foe of it from the fight's first line, the one standing
 * alone included, so two that stand together read "Starving Wolf 1" and "Starving Wolf 2" and neither is renamed when
 * the other comes or falls. A foe no line of the fight foresees (a summons, the noise's arrival) is numbered when a foe
 * of its name came in before it. No foe is ever renamed. Chosen by the A16 agent as the rule a player reads most easily
 * (ADDENDUM-16 item 2). Regression (a first-time player, 2026-12-22): the number was a foe's place among all that came,
 * so the first Crawler to come in behind a Stair Watch was Crawler 2.
 */
export function foeNames(g: Game, caseId: string, came: readonly Came[]): FoeName[] {
  const kase = g.content.cases[caseId as keyof Game["content"]["cases"]];
  const written = new Map<string, number>();
  for (const slot of [...(kase?.enemies ?? []), ...(kase?.waves ?? []).flatMap((w) => w.enemies)]) written.set(slot.enemy, (written.get(slot.enemy) ?? 0) + 1);
  const shown = (c: Came): string => c.cast ?? g.content.enemies[c.enemy as keyof Game["content"]["enemies"]]?.name ?? c.enemy;
  return came.map((c) => {
    const name = shown(c);
    const twin = (written.get(c.enemy) ?? 0) > 1 || came.some((d) => d.uid < c.uid && shown(d) === name);
    return { ...c, kind: name, name: twin ? `${name} ${1 + came.filter((d) => d.uid < c.uid && shown(d) === name).length}` : name };
  });
}

/**
 * Each foe as the page names it: with a number only while two of its kind stand, its place among them from the left (as
 * asked, 2026-12-23: "A foe has a number only while two of his kind stand, counted from the left"). `standing`: the uids
 * that stand, from the left.
 */
export function namesNow(all: readonly FoeName[], standing: readonly number[]): FoeNow[] {
  const kindOf = new Map(all.map((f) => [f.uid, f.kind]));
  return all.map((f) => {
    const twins = standing.filter((uid) => kindOf.get(uid) === f.kind);
    return { ...f, line: f.name, name: twins.length > 1 && twins.includes(f.uid) ? `${f.kind} ${twins.indexOf(f.uid) + 1}` : f.kind };
  });
}

/**
 * What the lines of one step call each foe, by the engine's name for it: as the page before the step did, though a twin
 * falls on the way, so one foe has one name in them; and one that comes in on the way takes its kind's next number.
 */
export function namesInStep(before: readonly FoeNow[], standing: readonly number[], all: readonly FoeName[]): ReadonlyMap<string, string> {
  const was = new Map(before.map((f) => [f.uid, f.name]));
  const stood = (kind: string): number => before.filter((f) => f.kind === kind && standing.includes(f.uid)).length;
  const comes = all.filter((f) => !was.has(f.uid));
  return new Map(
    all.map((f) => {
      const twins = comes.filter((x) => x.kind === f.kind);
      const said = was.get(f.uid) ?? (stood(f.kind) + twins.length > 1 ? `${f.kind} ${stood(f.kind) + 1 + twins.findIndex((x) => x.uid === f.uid)}` : f.kind);
      return [f.name, said];
    }),
  );
}

/** A line with each foe's name as `names` has it; "a Starving Wolf", said of a kind, stays. */
export function renamed(line: string, names: ReadonlyMap<string, string>): string {
  const from = [...names].flatMap(([a, b]) => (a === b ? [] : [a])).sort((a, b) => b.length - a.length);
  if (from.length === 0) return line;
  const any = new RegExp(`(?<!\\b[Aa]n? )\\b(?:${from.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b(?! \\d)`, "g");
  return line.replace(any, (x) => names.get(x) ?? x);
}

/** Each foe of an encounter by its one name for the fight. */
export function namesIn(g: Game, enc: Pick<EncounterState, "caseId" | "arrived" | "enemies">): FoeName[] {
  return foeNames(g, enc.caseId, cameIn(g, enc));
}

/**
 * A foe as the text's list of those who stand names it (protocol names.ts): its place among all that came, where a
 * twin of its name stands. One that has fallen keeps the name of the log; null for one that has not come in.
 */
export function foeListed(g: Game, enc: Pick<EncounterState, "caseId" | "arrived" | "enemies">, foe: number): string | null {
  const name = (e: { readonly cast?: string | null; readonly enemy: string }): string => e.cast ?? g.content.enemies[e.enemy as keyof typeof g.content.enemies]?.name ?? e.enemy;
  const e = enc.enemies.find((x) => (x.uid as number) === foe);
  if (e === undefined) return namesIn(g, enc).find((f) => f.uid === foe)?.name ?? null;
  return enc.enemies.some((x) => x.uid !== e.uid && name(x) === name(e)) ? `${name(e)} ${foe}` : name(e);
}
