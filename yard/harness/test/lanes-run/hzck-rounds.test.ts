// The checker's plants for harness unit HZ (brief 5.46, LN377, LN378, LN381, LN382), on the dry run's scratch
// repository with a stand-in measure that writes what it made, as the real measures do (`making`):
// - the probes stage fails a band and a gate check at its first full measure, beside the slice. The slice and the first
//   stop end while the probes' gate measures; Act 1 waits on the probes. The probes' fix round is measured as changed
//   only; the gate check still failing holds the stage another round, again changed only; the band still failing is
//   carried to the tuning stage that owns it, named on STATUS.md, and the stage passes. The probes' rounds never send
//   the slice round;
// - a gate check that fails at every round still holds the probes, and its fix ladder ends in the probes' step back to
//   the mechanic, which sends the slice round.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import type { JournalRow } from "../../run/journal.ts";
import { MEASURES_HOLD } from "../../run/state.ts";
import { DryRun, step } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) r.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

/**
 * A stand-in measure that writes its result and the lab file the gate's runner reads (`making`, the measures' shape):
 * asked in full it says so; asked as changed only it says it made one arm and kept three. Held while `<go>` is missing.
 */
const STANDIN = `import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, lab, go, full] = process.argv.slice(2);
mkdirSync(dirname(lab), { recursive: true });
const making = full === "--full"
  ? { version: 1, mode: "full", whyAll: "no earlier result", made: [{ id: "a", why: "no earlier result" }, { id: "b", why: "no earlier result" }, { id: "c", why: "no earlier result" }, { id: "d", why: "no earlier result" }], stood: [], sample: null, replay: null, lines: ["census: all made"] }
  : { version: 1, mode: "changed", whyAll: null, made: [{ id: "a", why: "its own cards changed" }], stood: ["b", "c", "d"].map((id) => ({ id, on: "c0ffee", at: "2026-12-14T00:00:00.000Z", same: true })), sample: null, replay: null, lines: ["census: 1 of 4 made"] };
const done = () => { writeFileSync(lab, JSON.stringify({ tool: "discover:growth", making })); writeFileSync(out, JSON.stringify({ tool: "discover:growth" })); };
const t = setInterval(() => { if (!existsSync(dirname(lab))) process.exit(0); if (go === "-" || existsSync(go)) { clearInterval(t); done(); } }, 50);
`;

/**
 * The trunk's gate job: prints a spec whose one chunk runs the stand-in, with `--full` in its command when the runner
 * asked for it, as harness/jobs/gate.ts does; each call's arguments go to `<root>/gate-argv.log`.
 */
function plantMeasures(run: DryRun, held: boolean): { readonly go: string; readonly calls: () => readonly (readonly string[])[] } {
  const standin = join(run.root, "standin-growth.mjs");
  writeFileSync(standin, STANDIN);
  const go = held ? join(run.root, "growth.go") : "-";
  const log = join(run.root, "gate-argv.log");
  writeFileSync(log, "");
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  const chunk = { id: "growth", lab: "growth", cmd: [process.execPath, standin, "{out}", join(run.dir, "lab", "growth.json"), go] };
  writeFileSync(
    file,
    [
      `import { appendFileSync } from "node:fs";`,
      `const argv = process.argv.slice(2);`,
      `appendFileSync(${JSON.stringify(log)}, JSON.stringify(argv) + "\\n");`,
      `const full = argv.slice(0, argv.indexOf("--")).includes("--full");`,
      `const chunk = ${JSON.stringify(chunk)};`,
      `if (full) chunk.cmd = [...chunk.cmd, "--full"];`,
      `console.log(JSON.stringify({ what: "the gate's measures: growth", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [chunk], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 }));`,
      "",
    ].join("\n"),
  );
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in measure for the gate"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  const calls = () => readFileSync(log, "utf8").trim().split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as string[]);
  return { go, calls };
}

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 100));
  }
};

/** Steps the session; a step that waits with nothing to launch waits out each running gate job, as `yard wait` does. */
async function walk(run: DryRun, stopAt: () => boolean, onStep: () => void = () => undefined, maxSteps = 400): Promise<void> {
  for (let i = 0; i < maxSteps; i++) {
    const { out, launched } = await step(run, () => undefined, () => stopAt());
    onStep();
    if (stopAt()) return;
    if (out.standing !== "waiting" || launched.length > 0) continue;
    const s = run.state();
    const plans = Object.entries(s.stages).flatMap(([id, st]) => (st.hold === MEASURES_HOLD ? [readJobPlan(gateJobPlanFile(run.dir, id, st.round))] : [])).filter((p) => p !== null && jobAlive(p));
    if (plans.length === 0) throw new Error(`${run.script.name}: waiting with nothing to launch at ${run.now()}`);
    await until(() => plans.every((p) => !jobAlive(p!)));
  }
  throw new Error(`${run.script.name}: not done after ${maxSteps} steps`);
}

/** How each round's gate job of the probes was asked, from the journal's job rows. */
const asked = (run: DryRun): readonly string[] => {
  const jobs = ofKind(run.journal(), "gate").filter((r) => String(r.key).startsWith("measures|T5|"));
  return jobs.map((r) => `r${String(r.round)} ${String(r["asked"])}`);
};

describe("the probes beside the slice, a band and a gate check failing at the first full measure", () => {
  it("ends the slice and the first stop while the probes measure; one full measure; the gate check holds; the band is carried", async () => {
    const verdicts = {
      "balance.growth-pays": { "*": { state: "fail" as const, value: 3, evidence: "no way of taking cards pays" } },
      "fights.every-fight-ends": { "1": { state: "fail" as const, evidence: "a fight that never ends" }, "2": { state: "fail" as const, evidence: "a fight that never ends" }, "*": { state: "pass" as const } },
    };
    const run = new DryRun({ name: "the probes fail a band and a gate check", stops: [], verdicts, work: {} }, [], {
      checks: [
        { id: "balance.growth-pays", cls: "band", stage: "T5" },
        { id: "fights.every-fight-ends", cls: "gate", stage: "T5" },
      ],
    });
    made.push(run);
    const { go, calls } = plantMeasures(run, true);
    // Each step's statuses of the probes and the slice, to show the slice was not waiting on the probes.
    const seen: string[] = [];
    const see = () => {
      const s = run.state();
      seen.push(`T5 ${s.stages["T5"]!.status}${s.stages["T5"]!.hold === MEASURES_HOLD ? " measuring" : ""} / T7 ${s.stages["T7"]!.status}`);
    };
    try {
      // The first measure is held: the slice and the first stop end while it runs.
      await walk(run, () => run.state().stages["T8"]!.status === "done" || run.state().halt !== null, see);
      let s = run.state();
      expect(s.halt).toBeNull();
      // The slice ran and ended while the probes' first gate job measured.
      expect(seen.some((x) => /^T5 \w+ measuring \/ T7 (ready|running|gating)$/.test(x)) || seen.some((x) => /^T5 \w+ measuring \/ T7 done$/.test(x)), seen.join("; ")).toBe(true);
      expect([s.stages["T5"]!.status, s.stages["T7"]!.status, s.stages["T8"]!.status]).toEqual(["gating", "done", "done"]);
      expect(s.stages["T5"]!.hold).toBe(MEASURES_HOLD);
      await step(run, () => undefined);
      expect(run.state().stages["A1"]!.hold).toBe("needs T5");
      // STATUS.md says how the game is played now, in its first lines.
      const head = readFileSync(join(run.dir, "STATUS.md"), "utf8").split("\n").slice(0, 4).join("\n");
      expect(head).toMatch(/^Play now: /m);
      writeFileSync(go, "");
      await walk(run, () => run.state().stages["T5"]!.status === "done" || run.state().halt !== null);
      s = run.state();
      const t5 = s.stages["T5"]!;
      // Round 1 measured in full; the fix round and the gate check's round after it, changed only.
      expect(asked(run)).toEqual(["r1 full", "r2 changed", "r3 changed"]);
      // The gate job was told `--full` for round 1's job alone (its repeated calls within round 1 included).
      expect(calls().some((a) => a.includes("--full"))).toBe(true);
      expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T5").map((r) => r.round)).toEqual([2, 3]);
      // What each measure said it made is on the row and in the journal, never as fresh where it kept readings.
      expect(t5.measured?.full).toBe(1);
      expect(t5.measured?.reads.map((r) => [r.round, r.asked, r.told.map((t) => `${t.lab} ${t.mode} ${t.made}/${t.stood}`).join()])).toEqual([
        [1, "full", "growth full 4/0"],
        [2, "changed", "growth changed 1/3"],
        [3, "changed", "growth changed 1/3"],
      ]);
      // The band is carried to the first tuning stage, as a late note, and the stage passes, listed.
      expect([t5.status, t5.round, t5.outcome]).toEqual(["done", 3, "listed"]);
      expect(t5.carried?.map((c) => [c.check, c.cls, c.to])).toEqual([["balance.growth-pays", "band", "A6"]]);
      const notes = readLateNotes(run.dir).filter((n) => n.placed === "A6" && n.rule.includes("balance.growth-pays"));
      expect(notes.length).toBe(1);
      const status = readFileSync(join(run.dir, "STATUS.md"), "utf8");
      expect(status).toContain("## Measured gates");
      expect(status).toContain("## Carried, open: what a stage passed with, and the step backs the runner did not take");
      // Carried at the fix round's gate (round 2), where the gate check still held the probes in rounds (LN385).
      expect(status).toMatch(/T5 carried balance\.growth-pays \(band, round 2\) to A6 as late note/);
      // The stop page's open list reads the row's listed bands (stop/read.ts), each saying where it was carried.
      expect(t5.listed.bands).toEqual([expect.stringMatching(/^balance\.growth-pays: .*carried to A6$/)]);
      // The probes' rounds never sent the slice round.
      expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T7" || r.stage === "T8")).toEqual([]);
      expect(s.stages["T7"]!.round).toBe(1);
      expect(run.laneClashes).toEqual([]);
    } finally {
      writeFileSync(go, "");
    }
  });
});

describe("a gate check that never passes at the probes", () => {
  it("holds the probes round after round, all changed only, and the probes' step back to the mechanic sends the slice round", async () => {
    // Every round of the probes fails it; no other stage reads it.
    const verdicts = { "fights.every-fight-ends": { "*": { state: "fail" as const, evidence: "a fight that never ends" } } };
    const run = new DryRun({ name: "the probes' gate check never passes", stops: [], verdicts, work: {} }, [], {
      checks: [{ id: "fights.every-fight-ends", cls: "gate", stage: "T5" }],
    });
    made.push(run);
    const { calls } = plantMeasures(run, false);
    await walk(run, () => {
      const s = run.state();
      return s.halt !== null || ofKind(run.journal(), "stale").some((r) => r.stage === "T7") || s.stages["T7"]!.round > 1;
    });
    const s = run.state();
    const t7 = s.stages["T7"]!;
    // The step back to the mechanic sent the slice round (or the run halted at the probes' ceiling, which names why).
    const backs = run.journal().filter((r) => String(r.key ?? "").includes("back"));
    expect(s.halt === null ? t7.round : -1, JSON.stringify(backs.slice(-3))).toBe(2);
    // No round of the probes after its first measured in full.
    const fulls = ofKind(run.journal(), "gate").filter((r) => String(r.key).startsWith("measures|T5|") && r["asked"] === "full").map((r) => r.round);
    expect(fulls).toEqual([1]);
    expect(calls().length).toBeGreaterThan(1);
  });
});
