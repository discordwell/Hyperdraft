// X4 check, a rough first cut of delve's T4 written only against the contract (not delve's real modules): the
// course's card data, kept by card id because a card def has no module data (A.2's CardDef.mech is not built).

/** The cards the course fires, by card key (content ids are `delve_<key>`). Width is the face's cost. */
export type Kind = "edge" | "move" | "stands" | "spike";
export type CourseCard = { readonly kind: Kind; readonly digs: boolean; readonly text: string };

export const COURSE_CARDS: Readonly<Record<string, CourseCard>> = {
  pick: { kind: "edge", digs: true, text: "Hit M. On the seam's face, dig D." },
  mattock: { kind: "edge", digs: true, text: "Hit 2M+2. On the seam's face, dig 2D." },
  chisel: { kind: "edge", digs: false, text: "Hit the farthest foe M. The next card gains a tier." },
  brace: { kind: "move", digs: false, text: "Guard M+1." },
  swing: { kind: "move", digs: false, text: "The next card fires twice." },
  grain: { kind: "move", digs: false, text: "Every card to the right gains a tier." },
  muffle: { kind: "move", digs: false, text: "Digs to the right make no noise this Work." },
  wall: { kind: "stands", digs: false, text: "Stands with health 2M; mends M each later fire. Hits on you strike walls first." },
  lamp: { kind: "stands", digs: false, text: "Stands. Every foe is lit." },
  hone: { kind: "stands", digs: false, text: "Stands. The next card gains a tier." },
  temper: { kind: "spike", digs: false, text: "Stands. At each Work: Temper +1; every edge fires that many tiers higher. Rings." },
};

/** Magnitude M and dig D by material: bare 0, slate 1, bluesilver 2, salt-iron 3, roots-metal 4, +10/+2 above. */
export function magnitude(t: number): number {
  const table = [3, 5, 8, 12, 24];
  return t < table.length ? table[Math.max(0, t)]! : 24 + 10 * (t - 4);
}
export function dig(t: number): number {
  const table = [1, 2, 3, 4, 7];
  return t < table.length ? table[Math.max(0, t)]! : 7 + 2 * (t - 4);
}

export const keyOf = (cardId: string): string => cardId.replace(/^delve_/, "");
