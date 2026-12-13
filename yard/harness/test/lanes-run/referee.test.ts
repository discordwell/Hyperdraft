// A several stage ends by its referee's lists (harness unit HW, gap 3). The fourth game's story (last-train T2,
// 2026-12-13) passed its registered checks with its referee's findings of the gate's own words unfixed (a character
// speaks after he is taken, in 208 of 1000 sampled runs) and its findings of tuning carried nowhere; the session filed
// each by hand as a late note (LN275 to LN278). Now: a finding of the gate is mended in the round (shapes/several.js) or,
// in a result from before, read as the round's open item; a finding of tuning is a late note at the stage it names when
// the stage ends; a reading for the owner is asked on the next stop page; one no stage can take is journaled with why
// and asked there too. On a scratch repository with a bare remote and the dry run's stub session.

import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import type { JournalRow } from "../../run/journal.ts";
import { ownerReadings } from "../../run/referee.ts";
import { readStop } from "../../stop/read.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

const GATE = "Buck speaks after he is taken: The Back Car plays as the train reaches row 10, before row 10's stop.";
const TUNING = "Act 3's pool holds one plain fight of each trouble mark, so a train built against one kind has one fight to pick.";
const DONE_STAGE = "The research's list of names misses a working musician's stage name.";
const NO_STAGE = "Seven lines read wrong when said aloud.";
const OWNER = "LN211 read as puns in names, not in every line: Act 3's titles carry them, its lines need not.";
const REFEREE = {
  role: "referee",
  name: "referee",
  report: "results/T2/r1/referee.md",
  found: [
    { what: GATE, worst: 2, of: "gate" },
    { what: TUNING, worst: 1, of: "tuning", stage: "T3" },
    { what: DONE_STAGE, worst: 1, of: "tuning", stage: "T1" },
    { what: NO_STAGE, worst: 1, of: "tuning" },
    { what: OWNER, worst: 1, of: "owner" },
  ],
};

const mergedT2 = (run: DryRun) => () => ofKind(run.journal(), "merge").some((r) => r.stage === "T2");

describe("a several stage whose referee found faults", () => {
  it("from a round launched before the shape mended them: its gate finding opens a look round; at its end the tuning is carried, the rest said", async () => {
    const run = new DryRun({ name: "a referee's lists, old shape", stops: [1], verdicts: {}, work: { "T2:1": { agents: [REFEREE] } } });
    made.push(run);
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T2"));
    const opened = run.state().stages["T2"]!;
    // Its registered checks passed, and the round is not closed on a finding of the gate's own words.
    expect(ofKind(run.journal(), "gate").find((r) => r.stage === "T2")).toMatchObject({ round: 1, blocking: [] });
    expect([opened.round, opened.role, opened.status]).toEqual([2, "look-fix", "ready"]);
    expect(opened.why).toBe(`1 defect still open: ${GATE}`);

    await drive(run, () => undefined, mergedT2(run));
    const t2 = run.state().stages["T2"]!;
    expect([t2.status, t2.round]).toEqual(["done", 2]);
    const notes = readLateNotes(run.dir);
    const carried = notes.filter((n) => n.rule.includes(TUNING));
    expect(carried.map((n) => [n.placed, n.by, n.rule])).toEqual([["T3", "maintainer", `T2's referee (round 1) found, for this stage: ${TUNING}`]]);
    expect(notes.some((n) => n.rule.includes(DONE_STAGE) || n.rule.includes(NO_STAGE) || n.rule.includes(OWNER) || n.rule.includes(GATE))).toBe(false);
    const j = run.journal();
    expect(ofKind(j, "referee").map((r) => [String(r.key).split("|")[0], r["why"] ?? r["placed"]])).toEqual([
      ["referee-carried", "T3"],
      ["referee-dropped", "the referee named T1, which is done and reads no late note again"],
      ["referee-dropped", "the referee named no stage for it"],
    ]);

    // The next stop page asks the owner reading, and each finding no stage could take.
    const read = ownerReadings(run.dir, j, "2026-01-01T00:00:00.000Z");
    expect(read.readings).toEqual([{ stage: "T2", round: 1, what: OWNER }]);
    expect(read.dropped.map((d) => d.what)).toEqual([`${DONE_STAGE} (not carried: the referee named T1, which is done and reads no late note again)`, `${NO_STAGE} (not carried: the referee named no stage for it)`]);
    const page = await readStop({ dir: run.dir, n: 1, now: run.now(), harness: null });
    const asked = [...page.questions.map((q) => q.ask), ...page.decided.map((d) => d.what)].join("\n");
    expect(asked).toContain(OWNER);
    expect(asked).toContain(DONE_STAGE);
    expect(asked).toContain(NO_STAGE);
  });

  it("from a round whose fixer mended them and whose second reader confirmed it: the stage passes in that round, its tuning carried once", async () => {
    const run = new DryRun({ name: "a referee's lists, mended", stops: [], verdicts: {}, work: { "T2:1": { agents: [REFEREE, { role: "fixer", name: "fixer" }, { role: "confirm", name: "confirm", open: [] }], gateTaken: true } } });
    made.push(run);
    await drive(run, () => undefined, mergedT2(run));
    const t2 = run.state().stages["T2"]!;
    expect([t2.status, t2.outcome, t2.round]).toEqual(["done", "passed", 1]);
    expect(readLateNotes(run.dir).filter((n) => n.rule.includes(TUNING)).map((n) => n.placed)).toEqual(["T3"]);
    // Advanced again: nothing is filed twice.
    await run.advance();
    expect(readLateNotes(run.dir).filter((n) => n.rule.includes(TUNING))).toHaveLength(1);
  });
});
