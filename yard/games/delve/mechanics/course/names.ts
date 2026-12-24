// One name for each foe through its fight (ADDENDUM-16 item 2, 2026-12-20): the course's lines, the log, each foe's plate
// and its figure's hover read it here. Owned by the T4 unit "course".
//
// Regression (the Mac, hosting f3793bc54): the log read "Starving Wolf takes 5. Starving Wolf 2 snaps back at you." of one
// wolf. The course named a foe with its number always; the log numbered it only while a twin stood on the step's pages, so
// a wolf whose twin had fallen lost its number in the middle of the fight; the plates and hovers never numbered one.

import type { EncounterState, Game } from "../../../../packages/core/src/index.ts";

/** A foe that came into a fight: its uid (its place in the order the foes came, from 1), its kind and its cast name. */
export type Came = { readonly uid: number; readonly enemy: string; readonly cast: string | null };

/** A foe that came into a fight, with the one name it keeps there (`foeNames`). */
export type FoeName = Came & { readonly name: string };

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
    return { ...c, name: twin ? `${name} ${1 + came.filter((d) => d.uid < c.uid && shown(d) === name).length}` : name };
  });
}

/** Each foe of an encounter by its one name for the fight. */
export function namesIn(g: Game, enc: Pick<EncounterState, "caseId" | "arrived" | "enemies">): FoeName[] {
  return foeNames(g, enc.caseId, cameIn(g, enc));
}
