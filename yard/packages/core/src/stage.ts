// Staging (rules 175 and 184; encounter v2 2.6): where the picture puts the
// people of an encounter, beat by beat. No rule reads it but those two; the
// screen draws it. The owner, 2026-12-04: "the characters will need to change
// their positions relative to what they're doing." Unit: protocol (U7).

import { markAt } from "./math.ts";
import type { CaseDef, CaseStepDef, Line, Mark, Person, Place } from "./content.ts";
import type { EnemyId, StepKey } from "./ids.ts";
import { caseSteps } from "./query.ts";

/** The latest value a beat up to `beat` sets, or the case's own: a beat that leaves a field out keeps the one before. */
function asOf<T>(def: CaseDef, beat: number, own: T, of: (b: CaseDef["beats"][number]) => T | undefined): T {
  let value = own;
  def.beats.forEach((b, i) => {
    const v = of(b);
    if (i <= beat && v !== undefined) value = v;
  });
  return value;
}

/** The picture while beat `beat` is open (or the last beat's, once every step has filled). */
export function placeAt(def: CaseDef, beat: number): Place {
  return asOf(def, beat < 0 ? def.beats.length - 1 : beat, def.place, (b) => b.place);
}

/** Rule 184: the bystanders while beat `beat` is open. */
export function peopleAt(def: CaseDef, beat: number): readonly Person[] {
  return asOf(def, beat < 0 ? def.beats.length - 1 : beat, def.people, (b) => b.people);
}

/**
 * Rule 184: the bystanders while beat `beat` is open, but those whose `until` step has filled (`filled`), who have left
 * the picture (the strikers, once Get the men out fills).
 */
export function peopleIn(def: CaseDef, beat: number, filled: (step: StepKey) => boolean): readonly Person[] {
  return peopleAt(def, beat).filter((p) => p.until === undefined || !filled(p.until));
}

/** A beat's own line, said as it opens. */
export function beatLine(def: CaseDef, beat: number): Line | null {
  return def.beats[beat]?.line ?? null;
}

/** Rule 175: a step's own line, said as it fills, from the case as written (a Rewrite keeps it, as it keeps the key). */
export function stepLine(def: CaseDef, key: StepKey): Line | null {
  return caseSteps(def).find((s) => s.key === key)?.line ?? null;
}

/** A step's spot and pose, from the case as written: a Rewrite changes the step's goals, never where Augie works it. */
export function stepStaging(def: CaseDef, key: StepKey): Pick<CaseStepDef, "at" | "pose" | "faces"> {
  if (key === NO_STEP && def.beats.length === 0) return NO_STEP_SPOT;
  const s = caseSteps(def).find((x) => x.key === key) ?? (key.startsWith("again") ? caseSteps(def).at(-1) : undefined); // TRIAL think:hers
  if (s === undefined) throw new Error(`no step ${key} in ${def.id}`);
  return s;
}

/** The hero's step in a case with no step (X4b; CaseDef.beats): none, and the hero stands at NO_STEP_SPOT. */
export const NO_STEP = "" as StepKey;

/** Where the hero stands in a case with no step: left of the middle, as a fight's first step stands, in the fight's pose. */
const NO_STEP_SPOT: Pick<CaseStepDef, "at" | "pose" | "faces"> = { at: markAt(2000), pose: "boot", faces: "right" };

/** Where Augie stands as a beat opens: at its first step (encounter v2 2.6). */
export function beatStart(def: CaseDef, beat: number): StepKey {
  const b = def.beats[beat < 0 ? def.beats.length - 1 : beat] ?? def.beats.at(-1); // TRIAL think:hers
  if (b === undefined) throw new Error(`no beat ${beat} in ${def.id}`);
  return b.steps[0].key;
}

/**
 * Where a wave is seen coming (rules 179, 184): the spot its figures wait at,
 * else the way into the picture it comes in by, else null for the right edge.
 * Its tell stands there, and its enemies walk in from there.
 */
export function waveMark(def: CaseDef, beat: number, wave: number): Mark | null {
  const w = def.waves[wave];
  if (w === undefined) return null;
  const way = placeAt(def, beat).ways.find((x) => x.id === w.via)?.at ?? null;
  if (w.waits === undefined) return way;
  // Who waits by a way comes in by it as it says.
  const comes = way === null || typeof way === "number" ? undefined : way.comes;
  return comes === undefined || typeof w.waits === "number" ? w.waits : { ...w.waits, comes };
}

/** One figure of a wave still to come, drawn where it waits (rule 184): its wave, its slot in the wave, and a fixed cast name (rule 146; one rolled from the cases closed is chosen as it comes in). */
export type WaitingSlot = { readonly wave: number; readonly slot: number; readonly enemy: EnemyId; readonly cast: string | null; readonly at: Mark };

/**
 * Rule 184: the figures that wait in the picture, in the case's order: each slot of each wave not yet in that waits
 * somewhere and that the wave brings (`slots`: engine/waves.ts waveSlotsAt, those fixed as its tell showed, ruling 24,
 * else those its flags let come).
 */
export function waitingSlots(def: CaseDef, came: readonly number[], slots: (wave: number) => readonly number[]): WaitingSlot[] {
  const out: WaitingSlot[] = [];
  def.waves.forEach((w, i) => {
    const at = w.waits;
    if (at === undefined || (came[i] ?? 0) > 0) return;
    for (const slot of slots(i)) {
      const e = w.enemies[slot]!;
      out.push({ wave: i, slot, enemy: e.enemy, cast: e.cast?.cast === "fixed" ? e.cast.name : null, at });
    }
  });
  return out;
}
