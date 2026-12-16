// T1's gate (ask T1-tools, 2026-12-10; DESIGN 2.2): every claim of the research tagged read, counted, inferred or
// judged and no tag bare of what it rests on, every citation resolved against the cited file's References table, no
// source named by an address in any file of the folder, the list of what belongs to one work linted, and the visual
// references measured, as many as the limit research.references, none failed, as the reference script wrote them of
// their list. The research's own tools judged it by hand at the second and third games' T1; tags.py, belongs.py and
// refs.py in yard/tools/research are the one copy now (run.ts).

import type { Check } from "../types.ts";
import { tagsVerdict } from "./run.ts";

const check: Check = {
  id: "research.tags",
  rows: ["L80", "L32"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "the research's tags and sources" },
  stages: ["T1"],
  plants: [
    "research.untagged-claim",
    "research.unresolved-citation",
    "research.unknown-reader",
    "research.missing-cited-file",
    "research.short-references",
    "research.references-edited",
    "research.address-in-sources",
    "research.address-in-data",
    "research.bare-tag",
    "research.common-word-match",
    "research.owner-off-form",
    "research.carried-citation",
    "research.unjudged-name",
    "research.unheld-question",
  ],
  run: (_game, ctx) => tagsVerdict(check, ctx),
};

export default check;
