// The strikes a laid card's face shows and the strikes its hits make (A4 r2, LN446, LN447): read by the tests that hold
// the damage preview to the fight (preview-is-the-fight.test.tsx, later-fires.test.tsx).

import type { Struck } from "../../mechanics/course/forecast.ts";
import type { CourseOp } from "../../mechanics/types.ts";

/** The strikes a face's line shows, each "N×k" as k strikes of N ("12/18": one fire on every foe, one foe taking 18), sorted. */
export function shown(line: string): string[] {
  const out: string[] = [];
  for (const m of line.matchAll(/\{glyph:hit\}(\d+(?:\/\d+)*)(?:×(\d+))?/g)) for (let k = 0; k < Number(m[2] ?? 1); k++) out.push(m[1]!);
  return out.sort();
}

/**
 * The strikes a card's hits make, as a face must show them: each hit its own, or for a card whose first op that names
 * foes strikes every foe, one a fire with each amount it dealt in it once. Read off the hits, not the face.
 */
export function strikes(hits: readonly Struck[], ops: readonly CourseOp[]): string[] {
  const who = (ops.find((op) => "who" in op) as { readonly who?: string } | undefined)?.who;
  if (who !== "every") return hits.map((h) => `${h.amount}`).sort();
  const out: { fire: number; amounts: number[] }[] = [];
  for (const h of hits) {
    const last = out.at(-1);
    if (last !== undefined && h.fire >= 0 && last.fire === h.fire) {
      if (!last.amounts.includes(h.amount)) last.amounts.push(h.amount);
    } else out.push({ fire: h.fire, amounts: [h.amount] });
  }
  return out.map((x) => x.amounts.join("/")).sort();
}

