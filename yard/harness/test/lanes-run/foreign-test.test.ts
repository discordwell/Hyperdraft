// A failing test that is not the game's holds its stage's end and spends no round (harness unit HW, gap 5). The third
// game's T3 ended on 2026-12-13, `pnpm game` at the merged head failed `harness/intake/test/apply.test.ts` (a list of
// brief lines pinned by hand, which a new every-game row broke), and the runner opened round 6 of the game, which no
// round of the game could mend. Now the end reads which test failed and whose it is: a test of the harness or of
// another game holds the stage with the test named and no round; one of the game's own is a fix round's, as before. On
// a scratch repository with a bare remote and the dry run's stub session.

import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { failingTests, testIsGames } from "../../run/stage.ts";
import type { JournalRow } from "../../run/journal.ts";
import { TEST_HOLD } from "../../run/state.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const APPLY = "intake, stop page, restart job|harness/intake/test/vitest.config.ts|apply.test.ts|N5's edits to other units' files, applied in a mirror > a G4 brief carries only the brief lines bound to G4";

describe("a stage end whose loop fails on a test", () => {
  it("that is the harness's: holds the stage with the test named and no round, and is read again once the trunk mends it", async () => {
    const run = new DryRun({ name: "a harness test red", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.loop(`fail-test|${APPLY}`);
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", TEST_HOLD, 1, 0]);
    expect(run.journal().some((r) => r.key === "round|T1|r2")).toBe(false);
    const halt = run.state().halt!.message;
    expect(halt).toContain("its end was refused for a failing test that is not probe's");
    expect(halt).toContain("yard/harness/intake/test/apply.test.ts > N5's edits to other units' files, applied in a mirror > a G4 brief carries only the brief lines bound to G4 (intake, stop page, restart job)");
    expect(halt).toContain("No fix round is opened");

    // The trunk mends the test: the regate merges the stage with no round spent.
    run.lanes.loop("pass");
    const out = await run.advance({ regate: { stage: "T1", why: "the intake test reads its lines from the ledger" } });
    expect(out.lines[0]).toMatch(/^regated T1: round 1's gate read again .*; T1 is done \(passed\), with no round spent$/);
  });

  it("that is the game's own: a fix round, as before", async () => {
    const run = new DryRun({ name: "a game's test red", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.loop("fail-test|fast tests||games/probe/test/rules.test.ts|a rule keeps its order");
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    const t1 = run.state().stages["T1"]!;
    expect([t1.round, t1.loop.fix, t1.hold]).toEqual([2, 1, null]);
    expect(ofKind(run.journal(), "gate").find((r) => r.stage === "T1")).toMatchObject({ blocking: ["run.stage-end"] });
  });
});

describe("whose a failing test is", () => {
  const out = (step: string, config: string | null, line: string) => `FAIL ${step} (1.0 s): x\n\n---- ${step} failed: node_modules/.bin/vitest run${config ? ` --config ${config}` : ""}\n${line}\nAssertionError: no\n`;

  it("reads the file against its step's config folder, then yard/, and the test's name", () => {
    const exists = (p: string) => p === "yard/harness/intake/test/apply.test.ts" || p === "yard/packages/sim/test/a.test.ts";
    expect(failingTests(out("intake", "harness/intake/test/vitest.config.ts", " FAIL  apply.test.ts > a > b"), exists)).toEqual([{ step: "intake", file: "yard/harness/intake/test/apply.test.ts", test: "a > b" }]);
    expect(failingTests(out("fast tests", null, " FAIL  |game| packages/sim/test/a.test.ts > c"), exists)).toEqual([{ step: "fast tests", file: "yard/packages/sim/test/a.test.ts", test: "c" }]);
    // A failed step that names no test and no file cannot be told by its file.
    expect(failingTests("FAIL tsc games/x (3.0 s): error\n\n---- tsc games/x failed: node_modules/.bin/tsc -p games/x\nerror TS2304\n", exists)).toBeNull();
    // A compile step is told by the files its errors name (the HW check, 2026-12-13: the harness's own typecheck red at a
    // merged head read as the game's, and opened a fix round no lane could mend).
    const tsc = failingTests("FAIL tsc packages/core (3.0 s): error\n\n---- tsc packages/core failed: node_modules/.bin/tsc -p packages/core\npackages/core/src/mechanic.ts(372,3): error TS2304: Cannot find name 'CountMov'.\npackages/core/src/mechanic.ts(373,9): error TS2304: Cannot find name 'CountMov'.\n", exists);
    expect(tsc).toEqual([{ step: "tsc packages/core", file: "yard/packages/core/src/mechanic.ts", test: "" }]);
    expect(testIsGames(tsc![0]!, "probe", ["yard/games/probe/**"])).toBe(false);
    const own = failingTests("---- tsc games/probe failed: node_modules/.bin/tsc -p games/probe\ngames/probe/content/cards.ts(12,5): error TS2322: Type 'string' is not assignable to type 'number'.\n", exists);
    expect(testIsGames(own![0]!, "probe", [])).toBe(true);
  });

  it("is the game's under its folders, its lanes' paths, or where its failure names the game's folder", () => {
    const t = (file: string, test = "x") => ({ step: "s", file, test });
    expect(testIsGames(t("yard/games/probe/test/a.test.ts"), "probe", [])).toBe(true);
    expect(testIsGames(t("docs/yard/probe/x.test.ts"), "probe", [])).toBe(true);
    expect(testIsGames(t("yard/games/probe-client/a.test.ts"), "probe", ["yard/games/probe-client/**"])).toBe(true);
    expect(testIsGames(t("yard/harness/intake/test/apply.test.ts"), "probe", ["yard/games/probe/**"])).toBe(false);
    expect(testIsGames(t("yard/games/stub/test/a.test.ts"), "probe", ["yard/games/probe/**"])).toBe(false);
    expect(testIsGames(t("yard/packages/shell/test/every-game.test.ts", "draws games/probe/client"), "probe", [])).toBe(true);
  });

  // Harness unit HX, gap 1: the sixth game's T3 end failed the harness's stuck-chunk test under load; the gameplay lane
  // declares packages/discover for every game, so it was read as the game's and opened a round, though the stage had
  // changed only its own folders.
  it("in a path every game's lane declares, is the stage's only when the stage changed shared code", () => {
    const stuck = { step: "fast tests", file: "yard/packages/discover/test/stuck-chunk.test.ts", test: "a stuck chunk is stopped" };
    const declared = ["yard/games/only-skating/**", "yard/packages/discover/**", "yard/packages/core/**"];
    expect(testIsGames(stuck, "only-skating", declared)).toBe(true);
    expect(testIsGames(stuck, "only-skating", declared, ["yard/games/only-skating/players/mechanic.ts", "docs/yard/only-skating/mechanic/page.md", "yard/runs/only-skating/journal.jsonl"])).toBe(false);
    expect(testIsGames(stuck, "only-skating", declared, ["yard/games/only-skating/players/mechanic.ts", "yard/packages/core/src/mechanic.ts"])).toBe(true);
    // A test under the game's own folders stays the game's whatever the stage changed.
    expect(testIsGames({ ...stuck, file: "yard/games/only-skating/test/a.test.ts" }, "only-skating", declared, [])).toBe(true);
  });
});
