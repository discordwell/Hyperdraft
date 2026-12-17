// A stage's end refused by the machine, not by its work (HC, 2026-12-08). The second game's ends were refused for a loop
// past its budget while other runs' long simulations held the machine, and each refusal opened a fix round whose agents
// revised work that was not at fault. Now an end refused by the machine alone (a loop still running at its hard stop on
// a machine loaded at the bench's cap, or past the wait for the worker lock a budget forgives) holds the stage at its gate and is
// read again at the next advance (harness unit HX); a gate whose checks examined nothing halts the run with the one
// command that reads the gate again. Neither opens a round. On a scratch repository with a bare remote and the dry run's
// stub session.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { bench } from "../../run/bench.ts";
import type { JournalRow } from "../../run/journal.ts";
import { LANES } from "../../run/lanes.ts";
import { MACHINE_HOLD } from "../../run/state.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const held = (run: DryRun) => run.journal().some((r) => r.event === "gate" && String(r.key).startsWith("machine-hold|T1|"));
const loops = (budget: number) => Object.fromEntries(LANES.map((l) => [l, { cmd: ["node", "loop.mjs"], budget, what: `the ${l} loop` }]));

describe("a stage's end refused by the machine", () => {
  // Harness unit HX, gap 1: the machine's own refusal halted the run, and the session read the gate again by hand (the
  // sixth game's T3, five times). Now it holds the stage at its gate, halts nothing, and the next advance reads its end
  // again by itself.
  it("holds the stage at its gate, opens no fix round, halts nothing, and merges at the next advance once the machine is free", async () => {
    const run = new DryRun({ name: "the machine at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    // The machine: every loop stands waiting for the worker lock past the wait its budget forgives, and is still
    // running at its hard stop.
    run.lanes.config({ loops: loops(0.4), lockWaitCap: 1 });
    run.lanes.loop("lockwait 2500 60000");
    const fails: string[] = [];
    const out = await drive(run, (ok, what) => void (ok || fails.push(what)), () => held(run));
    expect(fails).toEqual([]);
    const st = run.state();
    expect(st.halt).toBeNull();
    expect(out.lines.join("\n")).toMatch(/T1's checks passed, and the machine refused its end \(machine\.lock-wait, at [^)]*\), so no round is opened: `pnpm yard advance --game probe` reads its end again by itself from /);
    const t1 = st.stages["T1"]!;
    expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", MACHINE_HOLD, 1, 0]);
    expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T1")).toEqual([]);

    // The machine is free: the next advance reads the end again and merges, with no round spent and no command.
    run.lanes.config({ loops: loops(20) });
    run.lanes.loop("pass");
    run.hours += 1;
    await run.advance();
    const after = run.state();
    expect(after.halt).toBeNull();
    expect([after.stages["T1"]!.status, after.stages["T1"]!.round, after.stages["T1"]!.loop.fix]).toEqual(["done", 1, 0]);
    expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T1")).toEqual([]);
    expect((await run.advance()).launches.map((l) => l.stage)).toContain("T2");
  });

  // HC check (2026-12-08): the halt was planted through `advance` only by a wait for the worker lock. A loop still
  // running at its hard stop on a machine loaded at the bench's cap is the other machine fault a stage's end reads.
  it("a loaded bench at the cap holds the stage the same way and opens no fix round", async () => {
    const run = new DryRun({ name: "a loaded bench at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    // The bench reads ten times slower than its kept best: the scale is capped at 2.
    const file = join(run.root, "fast.json");
    const load = { total: 12, own: 0, outside: 12, ownProcs: 0 };
    await bench({ roots: [], threads: 1, units: 200_000, file, load });
    const kept = JSON.parse(readFileSync(file, "utf8")) as { best: number };
    writeFileSync(file, JSON.stringify({ ...kept, best: kept.best * 10 }));
    run.lanes.config({ loops: loops(0.2), bench: { threads: 1, units: 200_000, file, load } });
    run.lanes.loop("sleep");
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => held(run));
    expect(fails).toEqual([]);
    const st = run.state();
    expect(st.halt).toBeNull();
    const end = JSON.parse(readFileSync(join(run.dir, "results", "T1", "r1", "machine.json"), "utf8")) as { faults: { code: string }[] };
    expect(end.faults.map((f) => f.code)).toEqual(["machine.loaded"]);
    const t1 = st.stages["T1"]!;
    expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", MACHINE_HOLD, 1, 0]);
    expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T1")).toEqual([]);
  });

  // HH-A (the HG check's finding 1, 2026-12-09): the second game's slice gate read every screen gate "examined 0" on
  // facts written before the gate's merge, and opened a round on nothing the stage did. A gate whose checks examined
  // nothing for a record the gate could not make holds the stage at its gate the same way.
  it("a gate whose checks examined nothing halts the run the same way, opens no round, and merges on the regate", async () => {
    // The record and the command that makes it, as records.ts and loops/made.ts say them (gap 6 of harness unit HU).
    const said = "the gate could not make the frame facts for the tree it gates: it was made by other code (yard/loops/facts.ts and what it imports: 0123456789ab, now 456789abcdef): `pnpm gfx --game probe` makes it again";
    const why = `nothing examined: ${said}`;
    const run = new DryRun({ name: "records not made at T1's gate", stops: [], verdicts: { "dry.t1": { "1": { state: "fail", examined: 0, code: "verdict.nothing-examined", evidence: why } } }, work: {} });
    made.push(run);
    run.lanes.loop("pass");
    const fails: string[] = [];
    const out = await drive(run, (ok, what) => void (ok || fails.push(what)), (o) => o.standing === "halted");
    expect(fails).toEqual([]);
    const st = run.state();
    expect(st.halt).toMatchObject({ reason: "machine", stage: "T1", round: 1 });
    expect(st.halt!.message).toContain(`A record its gates read is not this tree's, and the gate could not make it again: ${said}. No fix round is opened, since the work was not at fault.`);
    expect(st.halt!.message).not.toContain("dry.t1");
    expect(out.lines.join("\n")).toContain('Once the records can be made: pnpm yard advance --game probe --regate T1 --why "<what mended the records>"');
    expect([st.stages["T1"]!.status, st.stages["T1"]!.round, st.stages["T1"]!.loop.fix]).toEqual(["gating", 1, 0]);
    expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T1")).toEqual([]);

    // The records can be made: the gate reads them, and merges with no round spent.
    writeFileSync(run.scriptFile, JSON.stringify({ "dry.t1": { "*": { state: "pass" } } }));
    const again = await run.advance({ regate: { stage: "T1", why: "the browser starts again" } });
    expect(again.lines[0]).toBe("regated T1: round 1's gate read again (the browser starts again); T1 is done (passed), with no round spent");
    expect([run.state().halt, run.state().stages["T1"]!.loop.fix]).toEqual([null, 0]);
  });

  // HU-a's class E (the HU check's "Not held" 8): the second game's slice failed screen.harder-way on a pay the harness
  // could not read and was sent round again (T7 r10, 2026-12-11), though no lane could mend a reading the harness lacks.
  // A gate whose checks met only what the harness cannot read holds the stage the same way, and says what.
  it("a gate whose checks cannot read what the game declares halts the run, opens no round, and merges on the regate", async () => {
    const why = "nothing examined: the harness cannot read the pay a module states at a map's stop (MapStopFacts.modules): screen.harder-way counts a stop's reward and gold alone";
    const run = new DryRun({ name: "a declaration not read at T1's gate", stops: [], verdicts: { "dry.t1": { "1": { state: "fail", examined: 0, code: "verdict.harness-unread", evidence: why } } }, work: {} });
    made.push(run);
    run.lanes.loop("pass");
    const fails: string[] = [];
    const out = await drive(run, (ok, what) => void (ok || fails.push(what)), (o) => o.standing === "halted");
    expect(fails).toEqual([]);
    const st = run.state();
    expect(st.halt).toMatchObject({ reason: "machine", stage: "T1", round: 1 });
    expect(st.halt!.message).toContain(`Its gates met what the game declares and the harness cannot read: ${why.replace(/^nothing examined: /, "")}. No fix round is opened, since no lane can mend a reading the harness lacks.`);
    expect(out.lines.join("\n")).toContain('Once the harness reads it: pnpm yard advance --game probe --regate T1 --why "<what mended the harness>"');
    expect([st.stages["T1"]!.status, st.stages["T1"]!.round, st.stages["T1"]!.loop.fix]).toEqual(["gating", 1, 0]);
    expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T1")).toEqual([]);
    writeFileSync(run.scriptFile, JSON.stringify({ "dry.t1": { "*": { state: "pass" } } }));
    const again = await run.advance({ regate: { stage: "T1", why: "screen.harder-way reads a module's pay" } });
    expect(again.lines[0]).toBe("regated T1: round 1's gate read again (screen.harder-way reads a module's pay); T1 is done (passed), with no round spent");
  });

  it("a stage end the work refused still opens a fix round", async () => {
    const run = new DryRun({ name: "the work at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.loop("fail");
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    expect(fails).toEqual([]);
    const st = run.state();
    expect(st.halt).toBeNull();
    expect([st.stages["T1"]!.round, st.stages["T1"]!.role]).toEqual([2, "gap-briefs"]);
  });
});
