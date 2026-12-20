// The scene makes sense (L78, the owner 2026-12-04: "the characters will need to change their positions relative to
// what they're doing ... it should still make sense"), read by model readers: on each fight page whose frame is tagged
// `staging`, two trusted readers say who acts, on whom, and who stands by, as the step's declared cast says
// (harness/readers/staging.ts). Advisory: it lists the pages the readers read otherwise, and blocks nothing; the
// reader stage writes the answers (`node harness/readers/stage.ts --game <id> --question staging`).

import type { Check } from "../types.ts";
import { STAGING_SIZE, declaredCast, stagingQuestion } from "../../readers/staging.ts";
import { noFacts, openFacts } from "./facts.ts";
import { readerVerdict } from "./readers-verdict.ts";

const check: Check = {
  id: "screen.staging",
  rows: ["L78"],
  level: "reader",
  cls: "advisory",
  holds: { stage: false, why: "a list of staging" },
  stages: ["G4", "J1", "F1", "F6"],
  plants: ["screen.staging-misread"],
  reads: ["facts"],
  least: () => 1,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const casts = [...got.set.pages()].flatMap((p) => (p.size === STAGING_SIZE && p.frame.tags.includes("staging") ? [declaredCast(p.facts)].filter((c) => c !== null) : []));
    if (casts.length === 0) return { check: check.id, state: "fail", examined: 0, stamp: ctx.stamp, entries: [{ path: `${got.set.dir}: no frame tagged staging declares its cast` }], evidence: "no staging page: the game declares no cast (FactsTable.staging) or tags no frame staging (advisory: a list)" };
    const v = readerVerdict(check.id, stagingQuestion(casts), ctx, got.set, { row: "L78", what: "the staging", pages: "staging pages", fix: "stand the figures where the step puts them" });
    // Advisory: the faults are its list.
    return { ...v, entries: (v.faults ?? []).map((f) => ({ path: `${f.path}: ${f.message}` })), faults: [], evidence: `${v.evidence} (advisory: a list, it blocks nothing)` };
  },
};

export default check;
