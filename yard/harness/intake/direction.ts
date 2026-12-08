// A direction from the owner (DESIGN 5.6; L138): "looser", "bolder", "harder", "less busy". It makes two builds: the
// asked step and one step beyond, both served. Intake restates which axis it read and why; the axis says what the
// step is measured on. The size of a step is not set here: it is what the breakers tell from the base, blind, in
// three runs (F4).

export type Axis = "swing" | "difficulty" | "pace" | "other";

/** 5.6's table: the owner's words for each axis, and the unit a step on it is measured in. */
export const AXES: Readonly<Record<Exclude<Axis, "other">, { readonly words: readonly RegExp[]; readonly unit: string }>> = {
  swing: { words: [/\bswing/i, /\bloose/i, /\btight/i, /\bbold/i, /\bwild/i, /\bspik/i], unit: "the share of wins that go off, and damage growth through a fight" },
  difficulty: { words: [/\beas(y|ier)\b/i, /\bhard(er)?\b/i, /\btough/i, /\bforgiving/i, /\bpunishing/i, /\bbrutal/i], unit: "the Hard win rate" },
  pace: { words: [/\bfast/i, /\bslow/i, /\bquick/i, /\bshort(er)?\b/i, /\blong(er)?\b/i], unit: "median turns" },
};

export type Direction = { readonly words: string; readonly axis: Axis; readonly unit: string; readonly why: string; readonly variants: readonly [string, string] };

const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "direction";

/**
 * Reads the axis from the owner's words. "Anything else" (5.6's last row) needs the check that moves: without one it
 * is an error, so no direction is built on a guessed axis.
 */
export function readDirection(words: string, given?: { readonly axis?: Axis; readonly check?: string }): Direction {
  const w = words.trim();
  if (w.length === 0) throw new Error("a direction needs the owner's words");
  // The variants are named by the owner's word for the direction: "a bit looser" builds looser-1 and looser-2.
  const word = (Object.values(AXES).flatMap((x) => x.words).map((re) => new RegExp(`${re.source}\\w*`, "i").exec(w)?.[0]).find(Boolean) ?? w).toLowerCase();
  const name = slug(word);
  const variants: readonly [string, string] = [`${name}-1`, `${name}-2`];
  if (given?.axis !== undefined && given.axis !== "other") return { words: w, axis: given.axis, unit: AXES[given.axis].unit, why: `the axis was given: ${given.axis}`, variants };
  const hits = (Object.keys(AXES) as Exclude<Axis, "other">[]).filter((a) => AXES[a].words.some((re) => re.test(w)));
  if (hits.length === 1 && given?.axis !== "other") {
    const a = hits[0]!;
    const word = AXES[a].words.map((re) => re.exec(w)?.[0]).find(Boolean)!;
    return { words: w, axis: a, unit: AXES[a].unit, why: `"${word}" is a word of the ${a} axis (DESIGN 5.6)`, variants };
  }
  if (given?.check) return { words: w, axis: "other", unit: `the check ${given.check}`, why: hits.length > 1 ? `the words touch ${hits.join(" and ")}; the check that moves was named` : "the words are on no axis of 5.6; the check that moves was named", variants };
  throw new Error(
    hits.length > 1
      ? `"${w}" touches ${hits.join(" and ")}: give the axis (--axis ${hits.join(" | --axis ")}) or the check that moves (--check <id>)`
      : `"${w}" is on no axis of DESIGN 5.6 (swing, difficulty, pace): name the check that moves (--check <id>)`,
  );
}
