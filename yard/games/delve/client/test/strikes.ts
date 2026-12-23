// The strikes a laid card's face shows and the strikes its hits make (A4 r2, LN446, LN447): read by the tests that hold
// the damage preview to the fight (preview-is-the-fight.test.tsx, later-fires.test.tsx).

import type { Struck } from "../../mechanics/course/forecast.ts";
import type { CourseOp } from "../../mechanics/types.ts";

/** The strikes a face's line shows, each "N×k" as k strikes of N ("12/18": one fire on every foe, one foe taking 18), sorted. A hit of 0 is a card that says it does nothing (Burst the Vein with no ore dug): no strike. */
export function shown(line: string): string[] {
  const out: string[] = [];
  for (const m of line.matchAll(/\{glyph:hit\}(\d+(?:\/\d+)*)(?:×(\d+))?/g)) if (m[1] !== "0") for (let k = 0; k < Number(m[2] ?? 1); k++) out.push(m[1]!);
  return out.sort();
}

/**
 * The strikes a card's hits make, as a face must show them: each hit its own, or for a card whose first op that names
 * foes strikes every foe, as many a fire as the most hits one foe takes in it, the k-th holding each amount a foe's k-th
 * hit dealt once (A4 carry, 2026-12-19: Hail of Stones strikes every foe twice a fire). Read off the hits, not the face.
 */
export function strikes(hits: readonly Struck[], ops: readonly CourseOp[]): string[] {
  const who = (ops.flatMap((op) => (op.op === "spendOre" ? op.then : [op])).find((op) => "who" in op) as { readonly who?: string } | undefined)?.who;
  if (who !== "every") return hits.map((h) => `${h.amount}`).sort();
  const runs: Struck[][] = [];
  for (const h of hits) {
    const last = runs.at(-1);
    if (last !== undefined && last[0]!.fire === h.fire) last.push(h);
    else runs.push([h]);
  }
  const out: string[] = [];
  for (const run of runs) {
    const byFoe = new Map<number, number[]>();
    for (const h of run) byFoe.set(h.foe, [...(byFoe.get(h.foe) ?? []), h.amount]);
    const most = Math.max(...[...byFoe.values()].map((a) => a.length));
    for (let k = 0; k < most; k++) out.push([...new Set([...byFoe.values()].flatMap((a) => (k < a.length ? [a[k]!] : [])))].join("/"));
  }
  return out.sort();
}

/** For each fire, the most hits one foe takes in it (a fire of Hail of Stones: two), summed over the fires. */
export function strikesOnOneFoe(hits: readonly Struck[]): number {
  const n = new Map<string, number>();
  for (const h of hits) n.set(`${h.fire} ${h.foe}`, (n.get(`${h.fire} ${h.foe}`) ?? 0) + 1);
  const most = new Map<number, number>();
  for (const [key, k] of n) {
    const fire = Number(key.split(" ")[0]);
    most.set(fire, Math.max(most.get(fire) ?? 0, k));
  }
  return [...most.values()].reduce((a, b) => a + b, 0);
}

