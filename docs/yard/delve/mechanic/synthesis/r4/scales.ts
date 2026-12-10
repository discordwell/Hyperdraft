// T3 r4: the stand-in for the course module's `scales` member (the contract's, LN57), with the toppling card stated
// and Drive Home's count named by the rule under measure (DRIVE_READS in the environment).
//   node packages/discover/bin/routes.ts --game delve --scales <this file>#scales --runs 0 --workers 2
type Op = { readonly op: string; readonly count?: string };
type Course = { readonly kind?: string; readonly ops?: readonly Op[]; readonly spike?: { readonly grows: number } };
const DRIVE = process.env["DRIVE_READS"] ?? "course:fires before it this Work";
export function scales(_game: unknown, card: { readonly mech?: { readonly course?: Course } }): string[] {
  const c = card.mech?.course;
  if (c === undefined) return [];
  const out: string[] = [];
  for (const op of c.ops ?? []) {
    if (op.op === "follow") out.push(DRIVE);
    if (op.op === "hitPer" && op.count === "oreDug") out.push("course:ore dug this fight");
    if (op.op === "topple") out.push("course:health of the walls to its left");
  }
  if (c.spike !== undefined && c.spike.grows > 0) out.push("turns");
  return out;
}
