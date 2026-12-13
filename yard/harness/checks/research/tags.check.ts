// T1's gate (ask T1-tools, 2026-12-10; DESIGN 2.2): every claim of the research tagged read, counted, inferred or
// judged, every citation resolved against the cited file's References table, no source named by an address, and the
// visual references measured, as many as the limit research.references, none failed. The research's own tools judged
// it by hand at the second and third games' T1; tags.py in yard/tools/research is the one copy now (run.ts).

import type { Check } from "../types.ts";
import { tagsVerdict } from "./run.ts";

const check: Check = {
  id: "research.tags",
  rows: ["L80", "L32"],
  level: "data",
  cls: "gate",
  stages: ["T1"],
  plants: ["research.untagged-claim", "research.unresolved-citation", "research.unknown-reader", "research.missing-cited-file", "research.short-references"],
  run: (_game, ctx) => tagsVerdict(check, ctx),
};

export default check;
