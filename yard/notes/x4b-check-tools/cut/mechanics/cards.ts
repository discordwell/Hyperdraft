// X4b check: the X4 check's rough cut of delve's course (yard/notes/x4-check-tools/delve-cut), brought onto the
// contract as X4b left it, using only docs/yard/harness/X4-contract.md and yard/notes/harness-X4.md's steps. A card's
// course data is now on the card itself (`mech.course`, X4b's module data on content), which `course.check` holds;
// a card's tier is its material (X4b's `Tuning.starterTier` starts the starter at slate).

import type { CardDef, Game, Json, MechFault } from "../../../packages/core/src/index.ts";

export type Kind = "edge" | "move" | "stands" | "spike";
/** A card's course data, `mech.course` on its definition. */
export type CourseCard = { readonly key: string; readonly kind: Kind; readonly digs: boolean };

const KINDS: readonly Kind[] = ["edge", "move", "stands", "spike"];

/** The card's course data, or null for a card the course does not fire (junk, or no `mech.course`). */
export function courseCard(def: CardDef): CourseCard | null {
  if (def.type === "junk") return null;
  const d = def.mech?.["course"] as { key?: Json; kind?: Json; digs?: Json } | undefined;
  if (d === undefined || typeof d.key !== "string" || !KINDS.includes(d.kind as Kind) || typeof d.digs !== "boolean") return null;
  return { key: d.key, kind: d.kind as Kind, digs: d.digs };
}

/** `course.check`'s part on cards: every card that is not junk carries course data that parses. */
export function cardFaults(game: Game): MechFault[] {
  const out: MechFault[] = [];
  for (const def of Object.values(game.content.cards)) {
    if (def.type === "junk") continue;
    if (courseCard(def) === null) out.push({ code: "card", path: `cards.${def.id}.mech.course`, message: `${def.name} has no course data the course reads` });
    else if (def.base.cost > 8) out.push({ code: "width", path: `cards.${def.id}`, message: `${def.name} is wider than any course` });
    else if (TEXT[courseCard(def)!.key] === undefined) out.push({ code: "words", path: `cards.${def.id}.mech.course.key`, message: `${def.name}'s key has no words` });
  }
  return out;
}

/** Magnitude M and dig D by material (the instance tier): bare 0, slate 1, bluesilver 2, salt-iron 3, roots-metal 4, +10/+2 above. */
export function magnitude(t: number): number {
  const table = [3, 5, 8, 12, 24];
  return t < table.length ? table[Math.max(0, t)]! : 24 + 10 * (t - 4);
}
export function dig(t: number): number {
  const table = [1, 2, 3, 4, 7];
  return t < table.length ? table[Math.max(0, t)]! : 7 + 2 * (t - 4);
}

export const MATERIAL = ["bare", "slate", "bluesilver", "salt-iron", "roots-metal"];
export const materialName = (t: number): string => MATERIAL[t] ?? `roots-metal+${t - 4}`;

/** Each card's words, with its numbers at a tier (synthesis section 3). */
const TEXT: Readonly<Record<string, (m: number, d: number) => string>> = {
  pick: (m, d) => `Hit ${m}. On the seam's face, dig ${d}.`,
  mattock: (m, d) => `Hit ${2 * m + 2}. On the seam's face, dig ${2 * d}.`,
  chisel: (m) => `Hit the farthest foe ${m}. The next card gains a tier.`,
  brace: (m) => `Guard ${m + 1}.`,
  swing: () => "The next card fires twice.",
  grain: () => "Every card to the right gains a tier.",
  muffle: () => "Digs to the right make no noise this Work.",
  wall: (m) => `Stands with health ${2 * m}; mends ${m} each later fire. Hits on you strike walls first.`,
  lamp: () => "Stands. Every foe is lit.",
  hone: () => "Stands. The next card gains a tier.",
  temper: () => "Stands. At each Work: Temper +1; every edge fires that many tiers higher. Rings.",
};

/** The course's words for a card it fires, at a tier (X4b `cardText`); null for a card it does not fire. */
export function courseWords(def: CardDef, tier: number): string | null {
  const c = courseCard(def);
  if (c === null || def.type === "junk") return null;
  const text = TEXT[c.key];
  if (text === undefined) return null;
  return `${materialName(tier)}, width ${def.base.cost}: ${text(magnitude(tier), dig(tier))}`;
}
