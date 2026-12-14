// A band that fails only on the harness's own reading opens no round (harness unit HW, gap 1). The third game's T5,
// 2026-12-13: every gate check passed and one band, content.counts-explained, failed on two faults the fixer filed as
// asks to the harness (the counts reading had no move for money, and its plain player played a reader before the cards
// it reads). The runner opened round 6, then offered round 7, band rounds no lane could pass. Now an item names the band
// beside its asks to the harness; a failed band whose every open fault is such holds the stage at its gate, says which
// asks it waits on, and the first advance after the last is answered reads the gate again with no round spent. On a
// scratch repository with a bare remote and the dry run's stub session (no agent and no model call runs).

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { closeAsk } from "../../cmd/ask.ts";
import type { JournalRow } from "../../run/journal.ts";
import { ASKS_HOLD } from "../../run/state.ts";
import { DryRun, digest, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
/** The band reads right only once the harness is mended on the trunk: until then it fails, as the counts reading did. */
const MENDED = "harness/mended-reading.txt";
const BAND = "dry.t1-band";
const ASK = { id: "T1-count-money", from: "gameplay", to: "harness", status: "open", what: "the counts reading has no move for money" };
// It names the band's one fault (the dry run's scripted verdict, dryrun/registry.ts) by its code: a band is held only
// when every fault it read is named by an item that waits on the harness (HW-NH3).
const HARNESS_ITEM = { what: "a count that pays shows nothing: the reading has no move for money", worst: 2, ask: [ASK.id], band: BAND, fault: ["dry.scripted"] };

function fileAsks(run: DryRun, asks: readonly Record<string, string>[]): void {
  writeFileSync(join(run.dir, "asks.jsonl"), asks.map((a) => JSON.stringify(a)).join("\n") + "\n");
}

/** The harness mended on the trunk, after the stage's lane branched from it. */
function mendHarness(run: DryRun): void {
  writeFileSync(join(run.lanes.repo, "yard", MENDED), "the reading mended\n");
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: the reading mended"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
}

const gatedT1 = (run: DryRun) => () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1");

describe("a band whose every open fault waits on asks to the harness", () => {
  it("holds the stage at its gate with no round, names the asks, and is read again once they are answered", async () => {
    const run = new DryRun({ name: "a band on the harness", stops: [], verdicts: { [BAND]: { "*": { state: "pass", needs: MENDED } } }, work: { "T1:1": { open: [HARNESS_ITEM] } } });
    made.push(run);
    fileAsks(run, [ASK]);
    const fails: string[] = [];
    const out = await drive(run, (ok, what) => void (ok || fails.push(what)), gatedT1(run));
    expect(fails).toEqual([]);
    const held = run.state().stages["T1"]!;
    expect([held.status, held.hold, held.round, held.loop.band, held.loop.fix, held.loop.look]).toEqual(["gating", ASKS_HOLD, 1, 0, 0, 0]);
    expect(held.waitsOn).toMatchObject({ round: 1, bands: [BAND], asks: [ASK.id] });
    const j = run.journal();
    expect(j.some((r) => r.key === "round|T1|r2")).toBe(false);
    expect(j.find((r) => r.key === "held-asks|T1|r1")).toMatchObject({ bands: [BAND], asks: [ASK.id] });
    expect(out.lines.join("\n")).toContain(`T1 waits on the harness: band ${BAND} fails only on faults the harness's reading makes, so no round is opened`);
    expect(out.lines.join("\n")).toContain(`Asks: ${ASK.id}.`);
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain(`| T1 | gating | 1 | first |`);
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain(`the harness: ${ASK.id} (${BAND})`);

    // Advanced again with the ask still open: nothing moves.
    const before = digest(run.dir);
    await run.advance();
    expect(digest(run.dir)).toBe(before);

    // The harness mended on the trunk and the ask answered: the next advance reads the gate again, by itself.
    mendHarness(run);
    closeAsk(run.dir, ASK.id, "closed", "harness HW", "the reading has a move for money", run.now());
    const again = await run.advance();
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.loop.band, t1.hold, t1.waitsOn ?? null]).toEqual(["done", "passed", 1, 0, null, null]);
    const j2 = run.journal();
    expect(j2.some((r) => r.key === "round|T1|r2")).toBe(false);
    expect(j2.some((r) => String(r.key).startsWith("answered|T1|r1|answered-"))).toBe(true);
    expect(ofKind(j2, "gate").filter((r) => r.stage === "T1" && String(r.key).startsWith("gate|T1|r1")).map((r) => r["bands"])).toEqual([[BAND], []]);
    expect(ofKind(j2, "merge").filter((r) => r.stage === "T1")).toMatchObject([{ round: 1 }]);
    expect(again.launches.map((l) => l.stage)).toContain("T2");
  });

  it("still opens a band round where the band also has a fault of the lane's own", async () => {
    const own = { what: "the starter's numbers miss the line", worst: 2, ask: [], band: BAND };
    const run = new DryRun({ name: "a band on the harness and the lane", stops: [], verdicts: { [BAND]: { "*": { state: "pass", needs: MENDED } } }, work: { "T1:1": { open: [HARNESS_ITEM, own] } } });
    made.push(run);
    fileAsks(run, [ASK]);
    await drive(run, () => undefined, gatedT1(run));
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.round, t1.role, t1.loop.band, t1.hold]).toEqual(["ready", 2, "band", 1, null]);
    expect(t1.why).toContain(own.what);
  });

  it("is the lane's to name: a band beside an ask to a lane is one defect an item, and fails the round", async () => {
    const toLane = { ...ASK, id: "T1-a-lane", to: "graphics" };
    const run = new DryRun({ name: "a band beside a lane's ask", stops: [], verdicts: { [BAND]: { "*": { state: "pass", needs: MENDED } } }, work: { "T1:1": { open: [{ ...HARNESS_ITEM, ask: [toLane.id] }] } } });
    made.push(run);
    fileAsks(run, [toLane]);
    await drive(run, () => undefined, gatedT1(run));
    const t1 = run.state().stages["T1"]!;
    expect([t1.round, t1.loop.fix]).toEqual([2, 1]);
    expect(t1.why).toContain("names both asks and a band: one defect an item, unless every ask is to the harness");
  });
});

// The third game's T5 stands at round 7, a band round opened by round 6's gate on a band whose faults its fixer filed as
// asks to the harness (the shape before an item could name both). Once the harness is mended, a regate gives the band
// round back and reads round 6's gate again; before, it was refused as "not a fix round".
describe("a band round opened on the harness's reading", () => {
  it("is given back by a regate once the harness is mended, and the gate read again", async () => {
    const run = new DryRun({ name: "a band round given back", stops: [], verdicts: { [BAND]: { "*": { state: "pass", needs: MENDED } } }, work: {} });
    made.push(run);
    await drive(run, () => undefined, gatedT1(run));
    const opened = run.state().stages["T1"]!;
    expect([opened.round, opened.role, opened.status, opened.loop.band]).toEqual([2, "band", "ready", 1]);
    mendHarness(run);
    const out = await run.advance({ regate: { stage: "T1", why: "the band's reading mended on the trunk" } });
    expect(out.lines[0]).toMatch(/^regated T1: round 1's gate read again \(the band's reading mended on the trunk\); T1 is done \(passed\), with no round spent$/);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.round, t1.loop.band]).toEqual(["done", 1, 0]);
  });
});
