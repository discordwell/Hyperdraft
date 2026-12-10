// A stand-in for the second game's course module's `scales` member, the contract member the scaling measure asks for
// (harness unit HJ-A; yard/notes/harness-HJ-a.md): what each card's course data reads, from the module's own vocabulary
// (games/delve/mechanics/types.ts CourseOp, SpikeData). Not in the game: the checker puts the member in core's contract,
// and the game's lane writes the course module's own, reading its parsed data (course/data.ts) the same way.
//
//   pnpm discover:routes --game delve --scales notes/harness-HJ-a/delve-scales.ts#scales

type Op = { readonly op: string; readonly count?: string };
type Course = { readonly kind?: string; readonly ops?: readonly Op[]; readonly spike?: { readonly grows: number } };

export function scales(_game: unknown, card: { readonly mech?: { readonly course?: Course } }): string[] {
  const c = card.mech?.course;
  if (c === undefined) return [];
  const out: string[] = [];
  for (const op of c.ops ?? []) {
    // Drive Home: its size again for each fire before it this Work.
    if (op.op === "follow") out.push("course:fires before it this Work");
    // Burst the Vein: the ore dug this fight.
    if (op.op === "hitPer" && op.count === "oreDug") out.push("course:ore dug this fight");
  }
  // A spike adds to its own number at every Work with no top: what it does grows with the Works that pass.
  if (c.spike !== undefined && c.spike.grows > 0) out.push("turns");
  return out;
}
