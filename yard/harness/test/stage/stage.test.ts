// N2's check (BUILD.md wave 3), on scratch repositories in the OS temp folder:
//
//   - a planted stage that raises a word target, edits the anchor and moves the release pin is refused on all three
//   - a stage that leaves a process fails its end
//   - a dirty lane refuses `stage start`
//   - run twice, `stage end` leaves the same state
//   - a rejected push is retried, and a hung push ends with its fault code
//   - each unit's result is a checkpoint commit
//
// and the rest of DESIGN 2.3's step 1 (a shrink with no reason, a secret, an unlisted late note), the merge that
// conflicts, the loop over its budget, pictures and the art store's token, a stage of several lanes, and the owner's
// standing rules for git. No test creates a worktree, branch, remote or push in the repository it runs from.

import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { bench } from "../../run/bench.ts";
import { globRe, keptBy, secretsIn } from "../../run/guard.ts";
import { readAsks, updateAsk } from "../../run/asks.ts";
import { appendJournal } from "../../run/journal.ts";
import { commonDir, readRecord, refuseNever } from "../../run/lanes.ts";
import { startedDir } from "../../run/reap.ts";
import { checkpoint, dropStage, endStage, laneLines, loopFor, loopSaid, machineOnly, movePin, onlyRunFolders, processesUnder, stagePaths, startStage, statedOnly, trunkIntoHeld, withStageEnd } from "../../run/stage.ts";
import { readVerdicts } from "../../run/state.ts";
import type { VerdictFile } from "../../run/verdict.ts";
import { LIMITS } from "../../targets.ts";
import { CONFIG_DIR, type Scratch, leave, run, scratch, snapshot, write } from "./scratch.ts";

const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const HERE = resolve(YARD, "..");

const made: Scratch[] = [];
const fresh = (): Scratch => {
  const s = scratch();
  made.push(s);
  return s;
};
const at = (s: Scratch, stage: string) => ({ repo: s.repo, game: s.game, stage });
const end = (s: Scratch, stage: string, runs: string | null = null) => endStage({ ...at(s, stage), runs });
const codes = (faults: readonly { code: string }[]) => faults.map((f) => f.code);
const yard = (args: readonly string[]) => {
  const r = spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), ...args], { cwd: YARD, encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const unit = (s: Scratch, stage: string, name: string, paths: readonly string[], shrinks?: readonly (readonly [string, string])[]) =>
  checkpoint({ ...at(s, stage), unit: name, paths, ...(shrinks ? { shrinks } : {}) });
const sha = (cwd: string, rev: string) => run(cwd, ["rev-parse", rev]).trim();
/** A stage end's words for a loop's hard stop (LIMITS loop.hard-stop) on a budget of `budget` s, scaled from `base`. */
const hardStop = (budget: number, base = budget): string => {
  const n = LIMITS["loop.hard-stop"].value;
  return `its hard stop of ${Math.round(budget * n * 10) / 10} s, ${n} times its budget of ${budget === base ? `${base} s` : `${budget} s (${base} s, scaled for the machine's load outside this stage)`}`;
};
/** `text` as a pattern that matches it literally. */
const literally = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const gone = async (pid: number) => {
  for (let i = 0; i < 40; i++) {
    try {
      process.kill(pid, 0);
    } catch {
      return;
    }
    await sleep(100);
  }
  throw new Error(`process ${pid} is still there`);
};
const kill = async (pid: number | undefined) => {
  if (pid === undefined) return;
  try {
    process.kill(-pid, "SIGKILL");
  } catch {
    // gone
  }
  await gone(pid);
};

// The repository these tests run from: they must leave its worktrees, its `yard/` branches and its remotes as they were.
const here = () => ({
  // each worktree's path and branch, not its head: other sessions commit in their own worktrees while these tests run
  worktrees: run(HERE, ["worktree", "list", "--porcelain"]).split("\n").filter((l) => !l.startsWith("HEAD ")).join("\n"),
  branches: run(HERE, ["for-each-ref", "--format=%(refname)", "refs/heads/yard/"]),
  remotes: run(HERE, ["remote", "-v"]),
});
let before: ReturnType<typeof here>;
beforeAll(() => {
  before = here();
});
afterAll(() => {
  for (const s of made) s.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
  expect(here()).toEqual(before);
});

describe("stage end refuses", () => {
  it("a planted stage that raises a word target, edits the anchor and moves the release pin, on all three, writing nothing", async () => {
    const s = fresh();
    expect(startStage(at(s, "G4")).ok).toBe(true);
    const wt = s.lanes["graphics"]!;
    write(wt, "yard/packages/client/src/shared/hooks/words.ts", "export const MAX_AT_REST = 45;\n");
    write(wt, "yard/packages/content-anchor/src/index.ts", "export const anchor = { grit: 99 };\n");
    const pin = JSON.parse(readFileSync(join(wt, "yard/games/demo/release.json"), "utf8")) as Record<string, unknown>;
    write(wt, "yard/games/demo/release.json", JSON.stringify({ ...pin, commit: sha(s.repo, "main") }));
    // The plant goes around its checkpoints: an agent committed by hand.
    run(wt, ["add", "-A"]);
    run(wt, ["commit", "-qm", "a stage that went around its checkpoints"]);
    const was = snapshot(s);
    const r = await end(s, "G4");
    expect(r.state).toBe("refused");
    const on = (p: string) => r.faults.filter((f) => f.path === p).map((f) => f.code).sort();
    expect(on("yard/packages/client/src/shared/hooks/words.ts")).toEqual(["check-file"]);
    expect(on("yard/packages/content-anchor/src/index.ts")).toEqual(["check-file", "path.outside"]);
    expect(on("yard/games/demo/release.json")).toEqual(["path.outside", "pin.moved"]);
    expect(r.faults).toHaveLength(5);
    expect(snapshot(s)).toBe(was);
    // Run twice: the same answer, and still nothing written.
    const again = await end(s, "G4");
    expect(again.faults).toEqual(r.faults);
    expect(snapshot(s)).toBe(was);
    expect(sha(s.remote, "main")).toBe(sha(s.repo, "main"));
  });

  // The integrator's plant (wave 3a): the guard read only a rename's new path, so a check file moved aside, or another
  // lane's file moved into this one, left the diff unrefused. Git reports a moved file once, as a rename.
  it("a rename by the old path too: a check file moved aside, and another lane's file moved in", async () => {
    const s = fresh();
    startStage(at(s, "G4"));
    const g = s.lanes["graphics"]!;
    run(g, ["mv", "yard/packages/client/src/shared/hooks/words.ts", "yard/packages/client/src/shared/hooks/words-old.ts"]);
    expect(unit(s, "G4", "words", ["yard/packages/client/src/shared/hooks"]).ok).toBe(true);
    const r = await end(s, "G4");
    expect(r.state).toBe("refused");
    expect(r.faults.map((f) => [f.code, f.path])).toEqual([["check-file", "yard/packages/client/src/shared/hooks/words.ts"]]);

    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    run(wt, ["mv", "yard/packages/client/src/app.ts", "yard/packages/sim/src/app.ts"]);
    run(wt, ["commit", "-qm", "a stage that moved another lane's file into its own"]);
    const a = await end(s, "A3");
    expect(a.state).toBe("refused");
    expect(a.faults.map((f) => [f.code, f.path])).toEqual([["path.outside", "yard/packages/client/src/app.ts"]]);
  });

  it("lets a harness: stage change check files, and F7 move the pin only with the owner's yes", async () => {
    const s = fresh();
    expect(startStage(at(s, "harness:fix-words")).ok).toBe(true);
    write(s.lanes["harness"]!, "yard/packages/client/src/shared/hooks/words.ts", "export const MAX_AT_REST = 32;\n");
    expect(unit(s, "harness:fix-words", "words", ["yard/packages/client/src/shared/hooks/words.ts"]).commit).not.toBeNull();
    const h = await end(s, "harness:fix-words");
    expect(h.state, JSON.stringify(h.faults)).toBe("merged");
    expect(h.checkFiles).toEqual(["yard/packages/client/src/shared/hooks/words.ts"]);
    expect(h.lines.join("\n")).toMatch(/selftest: not built yet/);

    expect(startStage(at(s, "F7")).ok).toBe(true);
    const head = sha(s.repo, "main");
    write(s.lanes["gameplay"]!, "yard/games/demo/release.json", JSON.stringify({ commit: head, moved: "2026-12-07T00:00:00.000Z" }));
    expect(unit(s, "F7", "pin by hand", ["yard/games/demo/release.json"]).ok).toBe(true);
    const no = await end(s, "F7");
    expect(no.state).toBe("refused");
    expect(codes(no.faults)).toEqual(["pin.no-yes"]);
    expect(() => movePin({ ...at(s, "A3"), commit: head, said: "yes" })).toThrow(/only F7/);
    expect(movePin({ ...at(s, "F7"), commit: head, said: "yes, put it on the shelf" }).ok).toBe(true);
    const yes = await end(s, "F7");
    expect(yes.state, JSON.stringify(yes.faults)).toBe("merged");
    const pin = JSON.parse(run(s.repo, ["show", "main:yard/games/demo/release.json"])) as { commit: string; yes: { said: string } };
    expect(pin.commit).toBe(head);
    expect(pin.yes.said).toBe("yes, put it on the shelf");
  });

  it("a source file shrunk by more than half with no stated reason (P11), and takes a reason stated in a checkpoint", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/core/src/engine.ts", 'export * from "./loader.ts";\n');
    unit(s, "A3", "shim", ["yard/packages/core/src/engine.ts"]);
    const r = await end(s, "A3");
    expect(r.faults.map((f) => [f.code, f.path])).toEqual([["diff.shrink", "yard/packages/core/src/engine.ts"]]);
    expect(r.faults[0]!.message).toMatch(/from 40 to 1 lines/);
    const why = unit(s, "A3", "shim", ["yard/packages/core/src/engine.ts"], [["yard/packages/core/src/engine.ts", "the rules moved to loader.ts, whole"]]);
    expect(why.commit).not.toBeNull();
    expect((await end(s, "A3")).state).toBe("merged");
  });

  // The HU check's "Not held" 2 (2026-12-11): its plant cut a content table of 60 lines to 5; as table.ts the end held
  // it, and as table.json it merged unsaid. A data table is held as a source file is.
  it("a data table shrunk by more than half with no stated reason, as a source file is (P11)", async () => {
    const s = fresh();
    write(s.repo, "yard/games/demo/content/table.json", `${JSON.stringify(Array.from({ length: 58 }, (_, i) => ({ id: i })), null, 0).replace(/},/g, "},\n")}\n`);
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo's table"]);
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/games/demo/content/table.json", '[{"id":0}]\n');
    expect(unit(s, "A3", "table", ["yard/games/demo/content/table.json"]).unstated?.map((f) => f.code)).toEqual(["diff.shrink"]);
    const r = await end(s, "A3");
    expect([r.state, r.faults.map((f) => [f.code, f.path])]).toEqual(["refused", [["diff.shrink", "yard/games/demo/content/table.json"]]]);
    expect(statedOnly(r)).toBe(true);
    unit(s, "A3", "reasons", ["yard/games/demo/content/table.json"], [["yard/games/demo/content/table.json", "the table moved into the pack's cards"]]);
    expect((await end(s, "A3")).state).toBe("merged");
  });

  // LN192 (2026-12-12): the owner sent the third game back to its research and mechanic and said its story, style and
  // look stand. A stage his send-back keeps names the finding that made each part of its result it changes false, as a
  // shrink states its reason: its end holds the change that names none, and opens no round.
  it("a stage whose result the owner said stands names the finding for each part it changes", async () => {
    const s = fresh();
    const runs = mkdtempSync(join(tmpdir(), "yard-kept-runs-"));
    try {
      write(s.repo, "yard/games/demo/content/story.ts", "export const story = 'the cellar';\n");
      run(s.repo, ["add", "-A"]);
      run(s.repo, ["commit", "-qm", "the demo's story"]);
      const journal = (row: Record<string, unknown>) => appendFileSync(join(runs, "demo", "journal.jsonl"), `${JSON.stringify(row)}\n`);
      mkdirSync(join(runs, "demo"), { recursive: true });
      journal({ at: "2026-12-12T00:00:00.000Z", key: "step-back|1", event: "step-back", by: "the owner", to: ["T3"], keep: ["A3"], notes: ["LN192"] });
      expect(keptBy(join(runs, "demo"), "A3")).toEqual({ rows: ["LN192"], at: "2026-12-12T00:00:00.000Z" });
      expect(keptBy(join(runs, "demo"), "A4")).toBeNull();
      startStage(at(s, "A3"));
      write(s.lanes["gameplay"]!, "yard/games/demo/content/story.ts", "export const story = 'the cellar, and its pen';\n");
      write(s.lanes["gameplay"]!, "yard/games/demo/content/pen.ts", "export const pen = 1;\n");
      unit(s, "A3", "follows", ["yard/games/demo/content"]);
      const r = await end(s, "A3", runs);
      expect([r.state, r.faults.map((f) => [f.code, f.path])]).toEqual(["refused", [["kept.changed", "yard/games/demo/content/story.ts"]]]);
      expect(r.faults[0]!.message).toContain('which the owner said stands (LN192); `pnpm yard stage checkpoint A3 --game demo --unit reasons --path yard/games/demo/content/story.ts --kept yard/games/demo/content/story.ts="<the finding that made it false>"`');
      expect(statedOnly(r)).toBe(true);
      checkpoint({ ...at(s, "A3"), unit: "reasons", paths: ["yard/games/demo/content/story.ts"], kept: [["yard/games/demo/content/story.ts", "the mechanic drafted fresh at T3 keeps its beasts in a pen"]] });
      expect((await end(s, "A3", runs)).state).toBe("merged");
      // A later send-back to the stage itself: its result no longer stands.
      journal({ at: "2026-12-13T00:00:00.000Z", key: "step-back|2", event: "step-back", by: "the owner", to: ["A3"], keep: [], notes: ["LN300"] });
      expect(keptBy(join(runs, "demo"), "A3")).toBeNull();
    } finally {
      rmSync(runs, { recursive: true, force: true });
    }
  });

  // Ask A1-doc-forge-prop (2026-12-12): two sentences of the second game's mechanic document no longer said what the
  // game does, and no lane after the theme phase could write the document. A later stage amends it for a finding it
  // names, held as a shrink's reason is: the end holds an amendment that names none, and opens no round.
  it("a stage after the theme amends the game's documents for a finding it names", async () => {
    const s = fresh();
    write(s.repo, "docs/yard/demo/mechanic/synthesis.md", "# The mechanic\n\nThe forge works one whole piece a visit.\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo's mechanic document"]);
    startStage(at(s, "A3"));
    const doc = "docs/yard/demo/mechanic/synthesis.md";
    expect(stagePaths(at(s, "A3"))).toContain("docs/yard/demo");
    write(s.lanes["gameplay"]!, doc, "# The mechanic\n\nThe forge raises while the ore lasts.\n");
    expect(unit(s, "A3", "forge", [doc]).ok).toBe(true);
    const r = await end(s, "A3");
    expect([r.state, r.faults.map((f) => [f.code, f.path])]).toEqual(["refused", [["docs.amend-unsaid", doc]]]);
    expect(r.faults[0]!.message).toContain(`\`pnpm yard stage checkpoint A3 --game demo --unit reasons --path ${doc} --amends ${doc}="<the finding that made it false>"\` names it`);
    expect(statedOnly(r)).toBe(true);
    checkpoint({ ...at(s, "A3"), unit: "reasons", paths: [doc], amends: [[doc, "one raise a visit was measured against the expert and the forge raises while the ore lasts (rule course.forge)"]] });
    expect((await end(s, "A3")).state).toBe("merged");
  });

  // The slice runs beside the probes (LN381, 2026-12-14), both theme stages: it writes its style folder whole and amends
  // any other document only for a finding it names, so the two never write one document at once.
  it("the slice writes its style folder whole and amends the mechanic document only for a finding it names", async () => {
    const s = fresh();
    write(s.repo, "docs/yard/demo/mechanic/synthesis.md", "# The mechanic\n\nThe forge works one whole piece a visit.\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo's mechanic document"]);
    startStage(at(s, "T7"));
    const packet = "docs/yard/demo/style/packet-print.md";
    const doc = "docs/yard/demo/mechanic/synthesis.md";
    write(s.lanes["graphics"]!, packet, "# The packet\n\nInk on cream.\n");
    write(s.lanes["graphics"]!, doc, "# The mechanic\n\nThe forge raises while the ore lasts.\n");
    expect(unit(s, "T7", "slice", [packet, doc]).ok).toBe(true);
    const r = await end(s, "T7");
    expect([r.state, r.faults.map((f) => [f.code, f.path])]).toEqual(["refused", [["docs.amend-unsaid", doc]]]);
    checkpoint({ ...at(s, "T7"), unit: "reasons", paths: [doc], amends: [[doc, "the slice's forge raises while the ore lasts, as the rules hold"]] });
    expect((await end(s, "T7")).state).toBe("merged");
  });

  it("a diff that adds a key or a token, and never repeats what it found", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const token = `ghp_${"a1B2".repeat(9)}`;
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/conf.ts", ['export const server = "203.0.114.9";', `export const key = "${token}";`, ""].join("\n"));
    unit(s, "A3", "conf", ["yard/packages/sim/src/conf.ts"]);
    const r = await end(s, "A3");
    expect(r.faults.map((f) => [f.code, f.path])).toEqual([["secret.token", "yard/packages/sim/src/conf.ts:2"]]);
    expect(JSON.stringify(r)).not.toContain(token);
  });

  // The owner, 2026-12-08: the scan for addresses, mail addresses, home folders and machine names is unneeded. It had
  // failed delve's research stage on a picture's title (a clock time read as an IP address). Keys and tokens stay.
  it("reads only keys and tokens: an address, a mail address, a home folder or a file's dotted time is no fault", () => {
    for (const line of ['"title": "File:Screenshot 2023.02.09 - 16.11.00.50.png"', 'export const server = "203.0.114.9";', "mail someone@somewhere.io", 'const notes = "/Users/someone/notes";', 'const v = "1.2.3";'])
      expect(secretsIn(line), line).toEqual([]);
    expect(secretsIn("-----BEGIN OPENSSH PRIVATE KEY-----").map((x) => x.code)).toEqual(["secret.private-key"]);
  });

  it("while a late-note row is unlisted by a round launched after it was written (1.4)", async () => {
    const s = fresh();
    const runs = join(s.root, "runs");
    const dir = join(runs, "demo");
    const row = (id: string, at: string, rule: string) => `## ${id}\n- at: ${at}\n- by: owner\n- rule: ${rule}\n`;
    // L902 is written while the round is out, after its agents' last read: the next round carries it (N6).
    write(runs, "demo/late-notes.md", ["# Late notes: demo", "", row("L900", "2026-12-07T00:00:00.000Z", "no timer"), row("L901", "2026-12-07T00:01:00.000Z", "ten drinks"), row("L902", "2026-12-07T00:45:00.000Z", "added after the last read")].join("\n"));
    const part = (p: number, started: string, back: string, notes: unknown) => {
      write(runs, `demo/results/A3/r1/p${p}.json`, JSON.stringify(notes));
      appendJournal(dir, [
        { at: started, key: `started|A3|r1|p${p}|wf${p}`, event: "started", stage: "A3", round: 1, part: p, work: p === 0 ? "several" : "author", run: `wf${p}` },
        { at: back, key: `result|A3|r1|p${p}`, event: "result", stage: "A3", round: 1, part: p, work: p === 0 ? "several" : "author", result: `results/A3/r1/p${p}.json` },
      ]);
    };
    part(0, "2026-12-07T00:30:00.000Z", "2026-12-07T01:00:00.000Z", { late_notes: [{ id: "L900", status: "taken", by: [] }] });
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/timer.ts", "export const timer = null;\n");
    unit(s, "A3", "timer", ["yard/packages/sim/src"]);
    const r = await end(s, "A3", runs);
    expect(r.faults.map((f) => [f.code, f.message.split(" ")[1]])).toEqual([["late-note.unlisted", "L901"]]);
    part(1, "2026-12-07T01:10:00.000Z", "2026-12-07T02:00:00.000Z", { agents: [{ late_notes: [{ id: "L901", status: "not mine", how: "the gameplay lane has no drinks" }] }] });
    // Part 1 was launched after L902 was written and lists it nowhere: the round owes it.
    expect(codes((await end(s, "A3", runs)).faults)).toEqual(["late-note.unlisted"]);
    write(runs, "demo/results/A3/r1/p1.json", JSON.stringify({ agents: [{ late_notes: [{ id: "L901", status: "not mine" }, { id: "L902", status: "taken" }] }] }));
    expect((await end(s, "A3", runs)).state).toBe("merged");
  });
});

describe("processes", () => {
  it("a stage that leaves a process fails its end, and ends once the process is gone", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/serve.ts", "export const serve = 1;\n");
    unit(s, "A3", "serve", ["yard/packages/sim/src/serve.ts"]);
    const inLane = leave(s, join(s.lanes["gameplay"]!, "yard"), []);
    const naming = leave(s, s.root, [join(s.lanes["gameplay"]!, "yard/packages/sim/src/serve.ts")]);
    await sleep(300);
    const r = await end(s, "A3");
    expect(r.state).toBe("refused");
    expect(r.faults.filter((f) => f.code === "process.left").map((f) => f.path).sort()).toEqual([`pid ${inLane.pid}`, `pid ${naming.pid}`].sort());
    expect(r.faults.find((f) => f.path === `pid ${naming.pid}`)!.message).toMatch(/<gameplay lane>.*names the lane in its command/);
    expect(JSON.stringify(r)).not.toContain(s.root);
    await kill(inLane.pid);
    await kill(naming.pid);
    const ok = await end(s, "A3");
    expect(ok.state, JSON.stringify(ok.faults)).toBe("merged");
  });

  it("a loop still running at its hard stop fails the end, read twice, and leaves no process of its own", async () => {
    const s = fresh();
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 0.2, what: "the slow loop" } } });
    s.loop("sleep");
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/slow.ts", "export const slow = 1;\n");
    unit(s, "A3", "slow", ["yard/packages/sim/src/slow.ts"]);
    const r = await end(s, "A3");
    expect(r.state).toBe("failed");
    expect(codes(r.faults)).toEqual(["loop.over-budget"]);
    expect(r.faults[0]!.message).toBe(`the slow loop ran at the merged head past ${hardStop(0.2)}, and was stopped, read twice (L86)`);
    expect(r.lines).toContain(`the slow loop: ran past ${hardStop(0.2)}, on a machine the bench did not read as loaded past its cap; read once more`);
    expect(processesUnder([s.lanes["gameplay"]!], [])).toEqual([]);
    expect(sha(s.repo, "main")).not.toBe(sha(s.lanes["gameplay"]!, "HEAD"));
  });
});

// 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end. Last
// Train's T5 and the Beast's A1 failed their ends three times that day with their loops green when run to the end.
describe("a loop past its budget", () => {
  const slowStage = (s: Scratch, name: string) => {
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, `yard/packages/sim/src/${name}.ts`, `export const ${name} = 1;\n`);
    unit(s, "A3", name, [`yard/packages/sim/src/${name}.ts`]);
  };
  const CARRIED = /^the slow loop: green in [\d.]+ s at \w{12}, past its budget of 1 s: carried as slow, not a fault of the stage's$/;

  it("ends green and merges, says so in one line, and asks the harness once while the ask is open", async () => {
    const s = fresh();
    const runs = join(s.root, "runs");
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 1, what: "the slow loop" } } });
    s.loop("wait 2500");
    slowStage(s, "first");
    const r = await end(s, "A3", runs);
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.faults).toEqual([]);
    expect(r.lines.filter((l) => CARRIED.test(l))).toHaveLength(1);
    expect(r.lines.join("\n")).not.toMatch(/within 1 s/);
    const asks = readAsks(join(runs, "demo"));
    expect(asks.map((x) => [x.id, x.from, x.to, x.status, x.path])).toEqual([["A3-loop-slow", "stage end", "harness", "open", "yard/harness/targets.ts"]]);
    expect(asks[0]!.what).toMatch(/^demo's A3 end carried as slow, not a fault of the stage's: the slow loop green in [\d.]+ s at \w{12}, past its budget of 1 s\./);
    expect(Object.keys(JSON.parse(readFileSync(join(runs, "demo", "asks.jsonl"), "utf8").trim()) as object)).toEqual(["id", "from", "to", "what", "path", "status", "at"]);

    // A second end of the stage, as slow, while the ask is open: no second row.
    slowStage(s, "second");
    const again = await end(s, "A3", runs);
    expect(again.state, JSON.stringify(again.faults)).toBe("merged");
    expect(again.lines.filter((l) => CARRIED.test(l))).toHaveLength(1);
    expect(readAsks(join(runs, "demo")).map((x) => x.id)).toEqual(["A3-loop-slow"]);

    // Once the harness closed it, a slow end asks again under an id of its own.
    updateAsk(join(runs, "demo"), "A3-loop-slow", (x) => ({ ...x, status: "closed", by: "harness", how: "the budget is set from a measure" }));
    slowStage(s, "third");
    expect((await end(s, "A3", runs)).state).toBe("merged");
    expect(readAsks(join(runs, "demo")).map((x) => [x.id, x.status])).toEqual([["A3-loop-slow", "closed"], ["A3-loop-slow-2", "open"]]);
  });

  it("ends red and fails the end as a failed loop, and asks nothing", async () => {
    const s = fresh();
    const runs = join(s.root, "runs");
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 1, what: "the slow loop" } } });
    s.loop("fail-after 2500");
    slowStage(s, "red");
    const r = await end(s, "A3", runs);
    expect(r.state).toBe("failed");
    expect(codes(r.faults)).toEqual(["loop.failed"]);
    expect(r.faults[0]!.message).toMatch(/^the slow loop failed at the merged head \(exit 1\)/);
    expect(r.lines.join("\n")).not.toMatch(/carried as slow/);
    expect(readAsks(join(runs, "demo"))).toEqual([]);
    expect(sha(s.repo, "main")).not.toBe(sha(s.lanes["gameplay"]!, "HEAD"));
  });
});

// The bench before the loop (BUILD.md N4a, DESIGN 2.5, L86): the budget is scaled for the machine's load outside the
// stage's own lanes (other games' jobs among it since harness unit HX), at most 2 times. The machine is made to read slow (the bench's best speed set ten times above what it can do)
// and the load split is given; the loop's own tests take 4.5 s against a budget of 3 s, or never end.
describe("the bench before the loop", () => {
  // The memory a test means: the machine these tests run on may itself be short of it.
  const ROOM = { pressure: 1, swapUsedMb: 0, swapTotalMb: 0 };
  const slowMachine = async (s: Scratch, load: { total: number; own: number; outside: number; ownProcs: number }, memory: { pressure: number | null; swapUsedMb: number | null; swapTotalMb: number | null } = ROOM, budget = 3) => {
    const file = join(s.root, "fast.json");
    await bench({ roots: [], threads: 1, units: 200_000, file, load, memory });
    const kept = JSON.parse(readFileSync(file, "utf8")) as { best: number };
    writeFileSync(file, JSON.stringify({ ...kept, best: kept.best * 10 }));
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget, what: "the loop" } }, bench: { threads: 1, units: 200_000, file, load, memory } });
    s.loop("wait 4500");
  };
  const slowStage = (s: Scratch) => {
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/slow.ts", "export const slow = 1;\n");
    unit(s, "A3", "slow", ["yard/packages/sim/src/slow.ts"]);
  };

  // 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end.
  it("a loop slowed by its own tests, on a machine its own lanes load, earns no longer budget: ended green past it, it is carried as slow", async () => {
    const s = fresh();
    await slowMachine(s, { total: 12, own: 12, outside: 0, ownProcs: 9 });
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.lines.join("\n")).toMatch(/the loop: the bench: .* times slower\nthe loop: budget scale: 1\.00 \(0% of the busy cores are from outside\)/);
    expect(r.lines.join("\n")).toMatch(/\nthe loop: green in [\d.]+ s at \w+, past its budget of 3 s: carried as slow, not a fault of the stage's\n/);
    expect(processesUnder([s.lanes["gameplay"]!], [])).toEqual([]);
  });

  it("the same loop, with the machine loaded from outside, runs within its budget scaled by at most 2, and merges", async () => {
    const s = fresh();
    await slowMachine(s, { total: 12, own: 0, outside: 12, ownProcs: 0 });
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.lines.join("\n")).toMatch(/budget scale: 2\.00 \(100% of the busy cores are from outside; capped at 2\)/);
    expect(r.lines.join("\n")).toMatch(/the loop: green in [\d.]+ s at \w+, within 6 s \(3 s, scaled for the machine's load outside this stage\)/);
  });

  // HC (2026-12-08): a loop past its budget on a machine others loaded sent the stage to a fix round, whose agents
  // revised work that was not at fault. Such an end is the machine's: its fault says so, and `advance` halts on it.
  it("a loop still running at the hard stop of its scaled budget on a machine loaded from outside at the cap is the machine's fault", async () => {
    const s = fresh();
    await slowMachine(s, { total: 12, own: 0, outside: 12, ownProcs: 0 }, ROOM, 0.2);
    s.loop("sleep");
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state).toBe("failed");
    expect(codes(r.faults)).toEqual(["machine.loaded"]);
    expect(r.faults[0]!.message).toMatch(new RegExp(`^the loop ran at the merged head past ${literally(hardStop(0.4, 0.2))}, and was stopped, while the bench read .*the machine's fault, not the stage's$`));
    expect(r.lines.join("\n")).not.toMatch(/read once more/);
    expect(machineOnly(r)).toBe(true);
    expect(processesUnder([s.lanes["gameplay"]!], [])).toEqual([]);
  });

  // 2026-12-12: a system process held 48 GB, swap was full and the system's pressure level read "warning". The bench's
  // workload pages nothing, so it read a scale of 1.04, the third game's research stage's loop ran past four times its
  // budget, and the stage was held at fault. Short of memory by the system's own report, the end is the machine's.
  it("a loop still running at its hard stop on a machine its system reports as short of memory is the machine's fault", async () => {
    const s = fresh();
    await slowMachine(s, { total: 12, own: 12, outside: 0, ownProcs: 9 }, { pressure: 2, swapUsedMb: 38899, swapTotalMb: 39936 }, 0.2);
    s.loop("sleep");
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state).toBe("failed");
    expect(codes(r.faults)).toEqual(["machine.memory"]);
    expect(r.faults[0]!.message).toContain(`ran at the merged head past ${hardStop(0.2)}, and was stopped, on a machine its system reported as short of memory before the loop began (the memory: the system's pressure level is warning (2), swap 38.0 of 39.0 GB in use): the machine's fault, not the stage's`);
    expect(machineOnly(r)).toBe(true);
    expect(r.lines.join("\n")).toMatch(/the loop: the memory: the system's pressure level is warning/);
  });

  it("a loop still running at its hard stop that waited for the worker lock past the wait a budget forgives is the machine's fault", async () => {
    const s = fresh();
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 0.4, what: "the loop" } }, lockWaitCap: 1 });
    s.loop("lockwait 2500 60000");
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state).toBe("failed");
    expect(codes(r.faults)).toEqual(["machine.lock-wait"]);
    expect(r.faults[0]!.message).toMatch(new RegExp(`past ${literally(hardStop(0.4))}, with 1 s more spent waiting for the machine's worker lock, which the budget does not count, and was stopped, after waiting [\\d.]+ s for the machine's worker lock, past the 1 s a budget forgives`));
    // Under the forgiven wait, the same work that never ends is the loop's own.
    const t = fresh();
    t.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 0.2, what: "the loop" } }, lockWaitCap: 5 });
    t.loop("lockwait 500 60000");
    slowStage(t);
    const own = await end(t, "A3");
    expect(codes(own.faults)).toEqual(["loop.over-budget"]);
    expect(machineOnly(own)).toBe(false);
  });

  it("a failed loop's fault names its failed steps, not the lines of a step that waited for the worker lock", () => {
    const err = Array.from({ length: 5 }, () => "worker lock: fast tests waits for slots (wants 7, holds 2); 8 of 8 held: pid 1 sim runs 3").join("\n");
    const out = "ok   typecheck core (4.0 s)\nFAIL harness tests (31.2 s): Test Files 1 failed | 15 passed (16)\nok   wiki check (2.0 s)\n\n---- harness tests failed: vitest run\n AssertionError: expected 1 to be 2\n\npnpm game: 1 of 30 steps FAILED in 90.0 s";
    expect(loopSaid({ out, err })).toBe("FAIL harness tests (31.2 s): Test Files 1 failed | 15 passed (16)");
    // with no step named, the end of the output without the waiting lines
    expect(loopSaid({ out: "", err: `${err}\nError: cannot find module x` })).toBe("Error: cannot find module x");
  });

  // 2026-12-08: a stage's end stopped its loop at its budget twice while the loop's test step stood waiting for the
  // machine's worker lock, which long sims of other runs held. Waiting on the lock is not the loop's work.
  it("a loop's wait for the machine's worker lock is not counted in its budget, and its own work still is", async () => {
    const s = fresh();
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 2, what: "the loop" } } });
    s.loop("lockwait 3000 500");
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.lines.join("\n")).toMatch(/the loop: green in [\d.]+ s at \w+, within 2 s, with [\d.]+ s more spent waiting for the machine's worker lock, which the budget does not count/);

    // Its own work past its budget, with the wait not counted: carried as slow.
    const t = fresh();
    t.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 2, what: "the loop" } } });
    t.loop("lockwait 1500 4000");
    slowStage(t);
    const slow = await end(t, "A3");
    expect(slow.state, JSON.stringify(slow.faults)).toBe("merged");
    expect(slow.lines.join("\n")).toMatch(/the loop: green in [\d.]+ s at \w+, past its budget of 2 s, with [\d.]+ s more spent waiting for the machine's worker lock, which the budget does not count: carried as slow, not a fault of the stage's/);
    expect(processesUnder([t.lanes["gameplay"]!], [])).toEqual([]);
  });

  // A step run again alone (loops/steps.ts rerunUnderLoad) asks whether the machine failed the loop, not how fast it is.
  it("a loop's runs of a step again alone are not counted in its budget, and it is not carried as slow for them", async () => {
    const s = fresh();
    const runs = join(s.root, "runs");
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 2, what: "the loop" } } });
    s.loop("alone 2500 300");
    slowStage(s);
    const r = await end(s, "A3", runs);
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.lines.join("\n")).toMatch(/the loop: green in [\d.]+ s at \w+, within 2 s, with [\d.]+ s more spent running failed tests again alone, which the budget does not count/);
    expect(readAsks(join(runs, "demo"))).toEqual([]);
  });

  // 2026-12-09: the lock's patience started a loop's tests on two workers where it asked for six; they took 113 s
  // against 119 s of budget and the stage's end failed for the machine's sharing.
  it("a loop whose step ran on fewer workers than it asked for has its budget stretched by that much, and no more", async () => {
    const s = fresh();
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 2, what: "the loop" } } });
    s.loop("thin 6 2 4000");
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.lines.join("\n")).toMatch(/the loop: green in [\d.]+ s at \w+, within 2 s, the budget stretched 3 times for a step that ran on that many times fewer workers/);

    // Past the stretched budget, it ends green: carried as slow.
    const t = fresh();
    t.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 2, what: "the loop" } } });
    t.loop("thin 6 3 6000");
    slowStage(t);
    const slow = await end(t, "A3");
    expect(slow.state, JSON.stringify(slow.faults)).toBe("merged");
    expect(slow.lines.join("\n")).toMatch(/the loop: green in [\d.]+ s at \w+, past its budget of 2 s, the budget stretched 2 times for a step that ran on that many times fewer workers than it asked for: carried as slow, not a fault of the stage's/);
  });

  it("a loop still running at its hard stop, stretched for fewer workers, and on fewer workers again when read twice is the machine's fault", async () => {
    const s = fresh();
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 0.4, what: "the loop" } } });
    s.loop("thin 3 2 60000");
    slowStage(s);
    const r = await end(s, "A3");
    expect(r.state).toBe("failed");
    // The lock did not grant what it asked for: the machine's fault and no round's (harness unit HX, gap 1).
    expect(codes(r.faults)).toEqual(["machine.lock-grant"]);
    expect(r.faults[0]!.message).toMatch(new RegExp(`past ${literally(hardStop(0.4))}, the budget stretched 1\\.5 times .*, and was stopped, read twice, and the second time a step still ran on 1\\.5 times fewer workers than it asked for`));
    expect(machineOnly(r)).toBe(true);
    expect(processesUnder([s.lanes["gameplay"]!], [])).toEqual([]);
  });

  it("a play copy's build a killed end left running is stopped by the next end, which leaves no record", async () => {
    const s = fresh();
    slowStage(s);
    s.loop("pass");
    // What a killed end leaves: the rebuild's record, written by its shell before the command ran, and the rebuild.
    const dir = startedDir(join(commonDir(s.repo), "yard"), s.game, "A3");
    mkdirSync(dir, { recursive: true });
    const record = join(dir, "play.1.1.1.pid");
    const left = spawn("/bin/sh", ["-c", 'echo $$ > "$0"; exec "$@"', record, process.execPath, "-e", "setTimeout(() => {}, 120000)"], { cwd: s.root, detached: true, stdio: "ignore" });
    left.unref();
    s.procs.push(left);
    for (let i = 0; i < 50 && !existsSync(record); i++) await sleep(100);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.lines.join("\n")).toMatch(/stopped 1 process a killed stage end left running \(recorded by A3 \(play\)\)/);
    await gone(left.pid!);
    // A3 is no stop's: its end builds no copy (a stop's copy: play-copy.test.ts).
    expect(r.lines.join("\n")).not.toMatch(/play copy/);
    expect(readdirSync(dir)).toEqual([]);
  });
});

describe("stage start", () => {
  it("refuses a dirty lane and makes no branch; starts once the lane is clean; holds a lane for one stage", () => {
    const s = fresh();
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/sim/src/stray.ts", "export const stray = 1;\n");
    write(wt, "yard/packages/core/src/engine.ts", "changed\n");
    const r = startStage(at(s, "A3"));
    expect(r.ok).toBe(false);
    expect(r.faults.map((f) => [f.code, f.path]).sort()).toEqual([
      ["lane.dirty", "gameplay:yard/packages/core/src/engine.ts"],
      ["lane.dirty", "gameplay:yard/packages/sim/src/stray.ts"],
    ]);
    expect(run(s.repo, ["for-each-ref", "refs/heads/yard/"]).trim()).toBe("");
    expect(readRecord(s.repo, "demo", "gameplay")?.state).toBe("free");
    const cli = yard(["stage", "start", "A3", "--game", "demo", "--repo", s.repo]);
    expect(cli.code).toBe(1);
    expect(cli.err).toMatch(/lane\.dirty/);
    // The test cleans the lane; the runner never does.
    rmSync(join(wt, "yard/packages/sim/src/stray.ts"));
    writeFileSync(join(wt, "yard/packages/core/src/engine.ts"), run(s.repo, ["show", "main:yard/packages/core/src/engine.ts"]));
    expect(startStage(at(s, "A3")).ok).toBe(true);
    expect(run(wt, ["symbolic-ref", "--short", "HEAD"]).trim()).toBe("yard/demo/A3");
    expect(startStage(at(s, "A3")).lines[0]).toMatch(/already holds/);
    expect(codes(startStage(at(s, "A4")).faults)).toEqual(["lane.held"]);
  });

  it("holds every lane of a stage of several, works in the graphics lane when it holds it, and moves them all to the trunk at its end", async () => {
    const s = fresh();
    expect(startStage(at(s, "J1")).ok).toBe(true);
    for (const l of ["gameplay", "graphics", "words"]) expect(readRecord(s.repo, "demo", l as "gameplay")).toMatchObject({ state: "held", stage: "J1", primary: "graphics" });
    expect(codes(startStage(at(s, "G4")).faults)).toEqual(["lane.held"]);
    write(s.lanes["gameplay"]!, "yard/packages/client/src/stray.ts", "x\n");
    write(s.lanes["graphics"]!, "yard/packages/client/src/app.ts", "export const app = 2;\n");
    expect(unit(s, "J1", "app", ["yard/packages/client/src/app.ts"]).ok).toBe(true);
    expect(codes((await end(s, "J1")).faults)).toEqual(["lane.dirty"]);
    rmSync(join(s.lanes["gameplay"]!, "yard/packages/client/src/stray.ts"));
    const r = await end(s, "J1");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    for (const l of ["gameplay", "graphics", "words"]) {
      expect(sha(s.lanes[l]!, "HEAD")).toBe(r.merged);
      expect(readRecord(s.repo, "demo", l as "gameplay")?.state).toBe("free");
    }
  });

  // HC check (2026-12-08): `yard new` makes the lanes sparse, and only the graphics lane's checkout holds the game's art
  // run. A stage of several lanes worked in its first, the gameplay lane, so once the trunk held the art run, the gate's
  // checkpoint of the stage's paths (the art run's among them) threw in `git add` at J1, F1 and F6, and `advance` with it.
  it("a stage of several lanes, on sparse lanes, works where the art run is checked out, and commits its pictures", async () => {
    const s = fresh();
    write(s.repo, "art-runs/yard-demo/final/print/hero.png", "a picture\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo game's art run"]);
    run(s.repo, ["push", "-q", "origin", "main"]);
    for (const l of ["gameplay", "words", "harness"]) run(s.lanes[l]!, ["sparse-checkout", "set", "--cone", "yard"]);
    run(s.lanes["graphics"]!, ["sparse-checkout", "set", "--cone", "yard", "art-runs/yard-demo"]);
    for (const stage of ["F1", "J1"]) {
      expect(startStage(at(s, stage)).ok).toBe(true);
      const wt = s.lanes["graphics"]!;
      expect(existsSync(join(wt, "art-runs/yard-demo/final/print/hero.png"))).toBe(true);
      write(wt, `art-runs/yard-demo/final/print/${stage}.png`, "a new picture\n");
      write(wt, `yard/games/demo/content/${stage}.ts`, "export const later = 1;\n");
      const c = unit(s, stage, "the round", stagePaths(at(s, stage)));
      expect([...c.files].sort()).toEqual([`art-runs/yard-demo/final/print/${stage}.png`, `yard/games/demo/content/${stage}.ts`]);
      const r = await end(s, stage);
      expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    }
  });
});

describe("stage end", () => {
  it("leaves the same state when run twice, failed at the loop or merged; leaves the trunk checkout's own files alone", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/twice.ts", "export const twice = 1;\n");
    unit(s, "A3", "twice", ["yard/packages/sim/src/twice.ts"]);
    write(s.repo, "yard/packages/wiki/src/other.ts", "export const other = 1;\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "another lane's merge"]);
    write(s.repo, "notes-in-progress.md", "the session's own notes\n");
    s.loop("fail");
    const f1 = await end(s, "A3");
    expect(f1.state).toBe("failed");
    expect(codes(f1.faults)).toEqual(["loop.failed"]);
    const failed = snapshot(s);
    expect(codes((await end(s, "A3")).faults)).toEqual(["loop.failed"]);
    expect(snapshot(s)).toBe(failed);

    s.loop("pass");
    const m1 = await end(s, "A3");
    expect(m1.state, JSON.stringify(m1.faults)).toBe("merged");
    expect(m1.pushed).toBe(true);
    expect(sha(s.repo, "main")).toBe(m1.merged);
    expect(sha(s.remote, "main")).toBe(m1.merged);
    expect(readFileSync(join(s.repo, "yard/packages/sim/src/twice.ts"), "utf8")).toBe("export const twice = 1;\n");
    expect(existsSync(join(s.repo, "notes-in-progress.md"))).toBe(true);
    expect(run(s.repo, ["for-each-ref", "refs/heads/yard/"]).trim()).toBe("");
    const merged = snapshot(s);
    const m2 = await end(s, "A3");
    expect(m2).toMatchObject({ state: "merged", merged: m1.merged, pushed: true, faults: [] });
    expect(snapshot(s)).toBe(merged);
  });

  it("fetches, merges and retries a rejected push, and that is not a failed stage", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/mine.ts", "export const mine = 1;\n");
    unit(s, "A3", "mine", ["yard/packages/sim/src/mine.ts"]);
    s.loop(`race ${s.remote} ${join(s.root, "other")} ${join(s.root, "raced")}`);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.pushed).toBe(true);
    expect(r.faults).toEqual([]);
    expect(r.lines.join("\n")).toMatch(/push rejected \(try 1 of 3\)/);
    expect(sha(s.remote, "main")).toBe(r.merged);
    expect(sha(s.repo, "main")).toBe(r.merged);
    for (const f of ["yard/packages/sim/raced.ts", "yard/packages/sim/src/mine.ts"]) expect(run(s.repo, ["cat-file", "-t", `main:${f}`]).trim()).toBe("blob");
  });

  it("ends a hung push at its time limit with its fault code, leaves none of its processes, and pushes when run again", async () => {
    const s = fresh();
    s.config({ push: { limit: 2, tries: 3 } });
    const hook = join(s.remote, "hooks", "pre-receive");
    // A marker no other command line holds, so the process table is read for the hook's process and nothing else.
    const marker = `n2-hung-${randomUUID()}`;
    writeFileSync(hook, `#!/bin/sh\nexec "${process.execPath}" -e "setTimeout(() => {}, 60000)" ${marker}\n`);
    chmodSync(hook, 0o755);
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/hung.ts", "export const hung = 1;\n");
    unit(s, "A3", "hung", ["yard/packages/sim/src/hung.ts"]);
    const was = sha(s.remote, "main");
    const cli = yard(["stage", "end", "A3", "--game", "demo", "--repo", s.repo, "--json"]);
    expect(cli.code, cli.err).toBe(3);
    const r = JSON.parse(cli.out) as { state: string; merged: string; pushed: boolean; faults: { code: string }[] };
    expect(r).toMatchObject({ state: "merged", pushed: false });
    expect(codes(r.faults)).toEqual(["push.hung"]);
    expect(sha(s.repo, "main")).toBe(r.merged);
    expect(sha(s.remote, "main")).toBe(was);
    expect(spawnSync("ps", ["-axww", "-o", "command="], { encoding: "utf8" }).stdout).not.toContain(marker);
    rmSync(hook);
    const again = await end(s, "A3");
    expect(again).toMatchObject({ state: "merged", merged: r.merged, pushed: true, faults: [] });
    expect(sha(s.remote, "main")).toBe(r.merged);
  });

  it("renews the art store's token before a push that carries pictures, and pushes none without a way to", async () => {
    const s = fresh();
    s.config({ renew: null });
    startStage(at(s, "G3"));
    write(s.lanes["graphics"]!, "yard/games/demo/art/hero.png", "not really a picture");
    unit(s, "G3", "hero", ["yard/games/demo/art"]);
    const was = sha(s.remote, "main");
    const r = await end(s, "G3");
    expect(r).toMatchObject({ state: "merged", pushed: false });
    expect(codes(r.faults)).toEqual(["push.no-renew"]);
    expect(sha(s.remote, "main")).toBe(was);
    const marker = join(s.root, "renewed");
    s.config({ renew: ["node", "-e", `require("node:fs").writeFileSync(${JSON.stringify(marker)}, "renewed")`] });
    const again = await end(s, "G3");
    expect(again).toMatchObject({ state: "merged", pushed: true });
    expect(existsSync(marker)).toBe(true);
    expect(sha(s.remote, "main")).toBe(r.merged);
  });

  // The HD dry run (2026-12-09): lanes that named no `renew` never pushed once a picture was in the trunk, though the
  // repository held its own helper. Absent from lanes.json, the renewal is the repository's helper for its remote.
  it("renews with the repository's own helper when lanes.json names no renewal, and names how to set one when it has none", async () => {
    const s = fresh();
    const marker = join(s.root, "helper-ran");
    write(s.repo, "infra/giftless/scripts/issue-token.sh", `#!/bin/sh\necho "$@" > ${JSON.stringify(marker)}\n`);
    chmodSync(join(s.repo, "infra/giftless/scripts/issue-token.sh"), 0o755);
    run(s.repo, ["add", "infra"]);
    run(s.repo, ["commit", "-qm", "the repository's art store helper"]);
    startStage(at(s, "G3"));
    write(s.lanes["graphics"]!, "yard/games/demo/art/hero.png", "not really a picture");
    unit(s, "G3", "hero", ["yard/games/demo/art"]);
    const r = await end(s, "G3");
    expect(r).toMatchObject({ state: "merged", pushed: true });
    expect(readFileSync(marker, "utf8")).toMatch(/^--install \S+\/remote\n$/);
    expect(laneLines(s.repo).at(-1)).toMatch(/^renew +\S+issue-token\.sh --install \S+ \(the repository's own helper\)$/);
    // Said never: no push of pictures, and the fault says how to name one.
    s.config({ renew: null });
    startStage(at(s, "G3"));
    write(s.lanes["graphics"]!, "yard/games/demo/art/villain.png", "not really a picture");
    unit(s, "G3", "villain", ["yard/games/demo/art"]);
    const r2 = await end(s, "G3");
    expect(codes(r2.faults)).toEqual(["push.no-renew"]);
    expect(r2.faults[0]!.message).toContain("pnpm yard stage lanes --renew");
  });

  it("undoes a merge of the trunk that conflicts, and leaves the lane as it was", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/core/src/engine.ts", readFileSync(join(wt, "yard/packages/core/src/engine.ts"), "utf8").replace("rule0 = 0", "rule0 = 100"));
    unit(s, "A3", "rule", ["yard/packages/core/src/engine.ts"]);
    const head = sha(wt, "HEAD");
    write(s.repo, "yard/packages/core/src/engine.ts", readFileSync(join(s.repo, "yard/packages/core/src/engine.ts"), "utf8").replace("rule0 = 0", "rule0 = 7"));
    run(s.repo, ["commit", "-qam", "the trunk changes the same rule"]);
    const r = await end(s, "A3");
    expect(r.state).toBe("failed");
    expect(r.faults.map((f) => [f.code, f.path])).toEqual([["merge.conflict", "yard/packages/core/src/engine.ts"]]);
    expect(sha(wt, "HEAD")).toBe(head);
    expect(spawnSync("git", ["rev-parse", "-q", "--verify", "MERGE_HEAD"], { cwd: wt }).status).not.toBe(0);
    expect(run(wt, ["status", "--porcelain"])).toBe("");
  });
});

// Regression (HB, 2026-12-08): a lane held from an earlier round ran the harness it branched with, so a fix on the trunk
// reached the second game's style stage only by a merge by hand, three times. `advance` now merges the trunk into the
// lane before each launch and at each gate (cmd/advance.ts), through `trunkIntoHeld`.
describe("the trunk into a held lane", () => {
  const trunkCommit = (s: Scratch, path: string, text: string) => {
    write(s.repo, path, text);
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", `the harness: ${path}`]);
  };

  it("merges a clean lane under the end's own subject, and says it holds the trunk the second time", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    trunkCommit(s, "yard/harness/fixed.txt", "the fix\n");
    const before = sha(wt, "HEAD");
    const m = await trunkIntoHeld(at(s, "A3"));
    expect(m).toEqual({ kind: "merged", from: before, to: sha(wt, "HEAD") });
    expect(readFileSync(join(wt, "yard/harness/fixed.txt"), "utf8")).toBe("the fix\n");
    expect(run(wt, ["log", "-1", "--format=%s"]).trim()).toBe("merge(demo A3): the trunk into the lane");
    expect(run(wt, ["rev-parse", "--abbrev-ref", "HEAD"]).trim()).toBe("yard/demo/A3");
    expect(await trunkIntoHeld(at(s, "A3"))).toEqual({ kind: "current" });
  });

  // 2026-12-09: the trunk gained a workspace package (the client shell); a held lane took the merge, its installed
  // packages stayed as they were, and its stage's end failed its loop's typechecks twice.
  it("installs the lane's packages when the merge moved a package file, and only then", async () => {
    const s = fresh();
    s.config({ install: [process.execPath, "-e", "const fs=require('fs');fs.mkdirSync('runs',{recursive:true});fs.appendFileSync('runs/installed.txt','x')"] });
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    const installed = join(wt, "yard/runs/installed.txt");
    trunkCommit(s, "yard/harness/fixed.txt", "the fix\n");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    expect(existsSync(installed)).toBe(false);
    trunkCommit(s, "yard/packages/shell/package.json", '{ "name": "@yard/shell" }\n');
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    expect(readFileSync(installed, "utf8")).toBe("x");
    expect(await trunkIntoHeld(at(s, "A3"))).toEqual({ kind: "current" });
    expect(readFileSync(installed, "utf8")).toBe("x");
  });

  // 2026-12-10 (T1-lane-deps): the third game's words lane was installed before the trunk gained the shell package, then
  // moved to the trunk at its stage's start with nothing installed; 11 of its loop's 35 steps failed on an unchanged tree.
  const LOCKED = "const fs=require('fs');fs.mkdirSync('node_modules/.pnpm',{recursive:true});fs.copyFileSync('pnpm-lock.yaml','node_modules/.pnpm/lock.yaml');fs.mkdirSync('runs',{recursive:true});fs.appendFileSync('runs/installed.txt','x')";
  it("installs a lane's packages at its stage's start when they are not its lockfile's, and not again once they are", async () => {
    const s = fresh();
    s.config({ install: [process.execPath, "-e", LOCKED] });
    trunkCommit(s, ".gitignore", "yard/runs/\nnode_modules/\n");
    trunkCommit(s, "yard/pnpm-lock.yaml", "lockfileVersion: 9\nimporters:\n  packages/sim: {}\n");
    const installed = join(s.lanes["gameplay"]!, "yard/runs/installed.txt");
    const r = startStage(at(s, "A3"));
    expect(r.ok).toBe(true);
    expect(r.lines.some((l) => /^the demo gameplay lane's packages were not its lockfile's: \S+ -e .* ran in [\d.]+ s$/.test(l))).toBe(true);
    expect(readFileSync(installed, "utf8")).toBe("x");
    expect(startStage(at(s, "A3")).ok).toBe(true);
    // The trunk gains a workspace package: its lockfile moves, and the lane's next merge installs it.
    trunkCommit(s, "yard/pnpm-lock.yaml", "lockfileVersion: 9\nimporters:\n  packages/shell: {}\n  packages/sim: {}\n");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    expect(readFileSync(installed, "utf8")).toBe("xx");
    expect(await trunkIntoHeld(at(s, "A3"))).toEqual({ kind: "current" });
    expect(readFileSync(installed, "utf8")).toBe("xx");
  });

  it("`stage lanes --install` installs each lane whose packages are not its lockfile's and keeps the rest", async () => {
    const s = fresh();
    s.config({ install: [process.execPath, "-e", LOCKED] });
    trunkCommit(s, ".gitignore", "yard/runs/\nnode_modules/\n");
    trunkCommit(s, "yard/pnpm-lock.yaml", "lockfileVersion: 9\n");
    // The words lane at the trunk, its packages not installed; the other three at the scratch's first commit, which has
    // no lockfile, so nothing to install.
    run(s.lanes["words"]!, ["switch", "-q", "--detach", "main"]);
    const { main } = await import("../../cmd/stage.ts");
    const out: string[] = [];
    const log = console.log;
    console.log = (m: string) => void out.push(m);
    try {
      expect(await main(["lanes", "--install", "--repo", s.repo])).toBe(0);
    } finally {
      console.log = log;
    }
    expect(out.slice(0, 4).map((l) => l.replace(/ran in [\d.]+ s/, "ran"))).toEqual([
      "demo gameplay: kept, its packages are its lockfile's",
      "demo graphics: kept, its packages are its lockfile's",
      expect.stringMatching(/^the demo words lane's packages were not its lockfile's: \S+ -e .* ran$/),
      "demo harness: kept, its packages are its lockfile's",
    ]);
    expect(readFileSync(join(s.lanes["words"]!, "yard/runs/installed.txt"), "utf8")).toBe("x");
    expect(existsSync(join(s.lanes["gameplay"]!, "yard/runs/installed.txt"))).toBe(false);
  });

  // The HL check (2026-12-10): a lane one of whose workspace packages had lost its node_modules (its shell's, as the
  // words lane's was) kept its lock copy, so `--install` said "kept" while `tsc -p packages/shell` failed on 'vite/client'.
  it("`stage lanes --install` installs a lane whose workspace package lost its node_modules, though its lock copy is the lockfile's", async () => {
    const s = fresh();
    s.config({ install: [process.execPath, "-e", `${LOCKED};fs.mkdirSync('packages/shell/node_modules',{recursive:true})`] });
    trunkCommit(s, ".gitignore", "yard/runs/\nnode_modules/\n");
    trunkCommit(s, "yard/pnpm-lock.yaml", "lockfileVersion: '9.0'\n\nimporters:\n\n  .:\n    devDependencies:\n      typescript:\n        specifier: 5.0.0\n        version: 5.0.0\n\n  packages/core: {}\n\n  packages/shell:\n    dependencies:\n      react:\n        specifier: 18.3.1\n        version: 18.3.1\n\npackages:\n\n  react@18.3.1: {}\n");
    run(s.lanes["words"]!, ["switch", "-q", "--detach", "main"]);
    const { main } = await import("../../cmd/stage.ts");
    const install = async (): Promise<string> => {
      const out: string[] = [];
      const log = console.log;
      console.log = (m: string) => void out.push(m);
      try {
        expect(await main(["lanes", "--install", "--repo", s.repo])).toBe(0);
      } finally {
        console.log = log;
      }
      return out[2]!.replace(/ran in [\d.]+ s/, "ran");
    };
    const installed = join(s.lanes["words"]!, "yard/runs/installed.txt");
    expect(await install()).toMatch(/^the demo words lane's packages were not its lockfile's/);
    // Installed: every package with dependencies has its node_modules; packages/core, with none, needs no folder.
    expect(await install()).toBe("demo words: kept, its packages are its lockfile's");
    rmSync(join(s.lanes["words"]!, "yard/packages/shell/node_modules"), { recursive: true, force: true });
    expect(await install()).toMatch(/^the demo words lane's packages were not its lockfile's/);
    expect(readFileSync(installed, "utf8")).toBe("xx");
  });

  it("a lane whose packages cannot be installed after the merge says so", async () => {
    const s = fresh();
    s.config({ install: [process.execPath, "-e", "console.error('no such package');process.exit(3)"] });
    startStage(at(s, "A3"));
    trunkCommit(s, "yard/pnpm-lock.yaml", "lockfileVersion: 9\n");
    const m = await trunkIntoHeld(at(s, "A3"));
    expect(m.kind).toBe("conflict");
    expect(m.kind === "conflict" && m.fault.code).toBe("lane.install");
    expect(m.kind === "conflict" && m.fault.message).toMatch(/failed \(exit 3\): no such package/);
  });

  it("does not touch a lane holding the uncommitted work of a round in flight, and names each file", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/sim/src/wip.ts", "export const wip = 1;\n");
    trunkCommit(s, "yard/harness/fixed.txt", "the fix\n");
    const head = sha(wt, "HEAD");
    const m = await trunkIntoHeld(at(s, "A3"));
    expect(m).toEqual({ kind: "waits", reasons: ["gameplay:yard/packages/sim/src/wip.ts is not committed"] });
    expect(sha(wt, "HEAD")).toBe(head);
    expect(existsSync(join(wt, "yard/harness/fixed.txt"))).toBe(false);
    expect(readFileSync(join(wt, "yard/packages/sim/src/wip.ts"), "utf8")).toBe("export const wip = 1;\n");
    expect(spawnSync("git", ["rev-parse", "-q", "--verify", "MERGE_HEAD"], { cwd: wt }).status).not.toBe(0);
    // Committed by the round's checkpoint, the lane takes the trunk.
    unit(s, "A3", "wip", ["yard/packages/sim/src/wip.ts"]);
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
  });

  it("undoes a merge that conflicts, names the files, and leaves no half merge", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/core/src/engine.ts", readFileSync(join(wt, "yard/packages/core/src/engine.ts"), "utf8").replace("rule0 = 0", "rule0 = 100"));
    unit(s, "A3", "rule", ["yard/packages/core/src/engine.ts"]);
    trunkCommit(s, "yard/packages/core/src/engine.ts", readFileSync(join(s.repo, "yard/packages/core/src/engine.ts"), "utf8").replace("rule0 = 0", "rule0 = 7"));
    const head = sha(wt, "HEAD");
    const m = await trunkIntoHeld(at(s, "A3"));
    expect(m.kind === "conflict" ? [m.fault.code, m.fault.path] : m).toEqual(["merge.conflict", "yard/packages/core/src/engine.ts"]);
    expect(sha(wt, "HEAD")).toBe(head);
    expect(spawnSync("git", ["rev-parse", "-q", "--verify", "MERGE_HEAD"], { cwd: wt }).status).not.toBe(0);
    expect(run(wt, ["status", "--porcelain"])).toBe("");
  });

  // Regression (the HB check, 2026-12-08): advance commits the run's record on the trunk at the end of every pass, so
  // the next advance merged the trunk into each ready stage's lane again, for nothing but run folders: a commit in the
  // lane and a journal row each time, and a second advance with nothing new was no longer a no-op.
  it("leaves the lane as it is when the trunk moved only in run folders, and merges the next change to the harness", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(s.repo, "yard/runs/demo/journal.jsonl", "{}\n");
    run(s.repo, ["add", "-f", "yard/runs/demo/journal.jsonl"]);
    run(s.repo, ["commit", "-qm", "run(demo): the run's record"]);
    const head = sha(wt, "HEAD");
    expect(await trunkIntoHeld(at(s, "A3"))).toEqual({ kind: "current" });
    expect(sha(wt, "HEAD")).toBe(head);
    trunkCommit(s, "yard/harness/fixed.txt", "the fix\n");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    expect(readFileSync(join(wt, "yard/harness/fixed.txt"), "utf8")).toBe("the fix\n");
    expect(readFileSync(join(wt, "yard/runs/demo/journal.jsonl"), "utf8")).toBe("{}\n");
  });
});

// Regression (HB, 2026-12-08): a loop at a stage's end left a browser working in the lane (a group of its own, which
// outlived the loop killed at its budget), and the first game's client build rewrote two tracked files there; the next
// regate was refused for the process, and the next start for the files.
describe("what a loop at a stage's end leaves", () => {
  it("is no process and no changed file, whether the loop passes or fails", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/sim/src/mine.ts", "export const mine = 1;\n");
    unit(s, "A3", "mine", ["yard/packages/sim/src/mine.ts"]);
    s.loop("litter-fail");
    const f = await end(s, "A3");
    expect(codes(f.faults)).toEqual(["loop.failed"]);
    expect(f.lines.join("\n")).toMatch(/stopped 1 process the loop left in the lane[\s\S]*wrote back 1 tracked file the loop changed, as the merged head holds them \(yard\/packages\/sim\/src\/sim\.ts\)[\s\S]*removed 1 file the loop wrote that git does not ignore \(yard\/loop-out\.txt\)/);
    expect(processesUnder([wt], [])).toEqual([]);
    expect(run(wt, ["status", "--porcelain"])).toBe("");
    s.loop("litter");
    const m = await end(s, "A3");
    expect(m.state, JSON.stringify(m.faults)).toBe("merged");
    expect(processesUnder([wt], [])).toEqual([]);
    expect(run(wt, ["status", "--porcelain"])).toBe("");
    expect(run(s.repo, ["show", "main:yard/packages/sim/src/sim.ts"])).toBe("export const sim = 1;\n");
  });

  it("is not run again when the trunk moved only in run folders while it ran", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/mine.ts", "export const mine = 1;\n");
    unit(s, "A3", "mine", ["yard/packages/sim/src/mine.ts"]);
    const count = join(s.root, "loop-runs");
    s.loop(`race-runs ${s.remote} ${join(s.root, "other")} ${join(s.root, "raced")} ${count}`);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    expect(r.lines.join("\n")).toMatch(/push rejected \(try 1 of 3\)[\s\S]*the trunk merged since changed only run folders \(yard\/runs\/\), which no loop reads/);
    expect(readFileSync(count, "utf8").split("\n").filter(Boolean)).toHaveLength(1);
    expect(run(s.repo, ["cat-file", "-t", "main:yard/runs/other/journal.jsonl"]).trim()).toBe("blob");
    expect(onlyRunFolders(s.repo, s.first, "main")).toBe(false);
  });
});

describe("checkpoints", () => {
  it("commit each unit's result on its own, and the stage does not end while a unit's work is uncommitted", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/sim/src/alpha.ts", "export const alpha = 1;\n");
    write(wt, "yard/packages/core/src/beta.ts", "export const beta = 1; // half written\n");
    const a = unit(s, "A3", "alpha", ["yard/packages/sim/src/alpha.ts"]);
    expect(a.files).toEqual(["yard/packages/sim/src/alpha.ts"]);
    expect(run(wt, ["log", "-1", "--format=%s"]).trim()).toBe("checkpoint(demo A3): alpha");
    expect(run(wt, ["status", "--porcelain"])).toContain("yard/packages/core/src/beta.ts");
    expect((await end(s, "A3")).faults.map((f) => [f.code, f.path])).toEqual([["lane.dirty", "gameplay:yard/packages/core/src/beta.ts"]]);
    expect(unit(s, "A3", "alpha", ["yard/packages/sim/src/alpha.ts"]).commit).toBeNull();
    const out = unit(s, "A3", "stray", ["yard/packages/client/src/app.ts"]);
    expect(out.ok).toBe(false);
    expect(codes(out.faults)).toEqual(["path.outside"]);
    const b = unit(s, "A3", "beta", ["yard/packages/core/src"]);
    expect(b.files).toEqual(["yard/packages/core/src/beta.ts"]);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    const subjects = run(s.repo, ["log", "--no-merges", "--format=%s", `${s.first}..main`]).split("\n");
    expect(subjects).toContain("checkpoint(demo A3): alpha");
    expect(subjects).toContain("checkpoint(demo A3): beta");
  });
});

describe("a dropped stage", () => {
  it("frees its lanes, keeps its work on a branch under dropped/, and lets the stage start again", () => {
    const s = fresh();
    startStage(at(s, "F4"));
    write(s.lanes["gameplay"]!, "yard/games/demo/variants/bold-2.ts", "export const bold = 2;\n");
    expect(stagePaths(at(s, "F4"))).toContain("yard/games/demo/variants");
    const work = unit(s, "F4", "bold-2", stagePaths(at(s, "F4")));
    expect(work.files).toEqual(["yard/games/demo/variants/bold-2.ts"]);
    const r = dropStage({ ...at(s, "F4"), now: "2026-12-07T10:00:00.000Z" });
    expect(r.ok, JSON.stringify(r.faults)).toBe(true);
    expect(readRecord(s.repo, "demo", "gameplay")?.state).toBe("free");
    expect(sha(s.lanes["gameplay"]!, "HEAD")).toBe(sha(s.repo, "main"));
    expect(sha(s.repo, "yard/demo/dropped/F4-20261207100000")).toBe(work.commit);
    expect(run(s.repo, ["cat-file", "-t", "main:yard/games/demo/variants/bold-2.ts"], true)).toBe("");
    expect(startStage(at(s, "F4")).ok).toBe(true);
  });
});

describe("the owner's standing rules for git", () => {
  it("are refused for every git call the runner makes: stash, reset --hard, clean, rebase, a forced push, a forced branch change", () => {
    const never = [
      ["stash"],
      ["stash", "push", "-u"],
      ["reset", "--hard"],
      ["reset", "--hard", "HEAD~1"],
      ["clean", "-fdx"],
      ["rebase", "main"],
      ["pull", "--rebase"],
      ["push", "--force"],
      ["push", "--force-with-lease", "origin", "main"],
      ["push", "origin", "+main"],
      ["push", "origin", ":main"],
      ["branch", "-D", "x"],
      ["checkout", "-f", "main"],
      ["checkout", "--", "a.ts"],
      ["switch", "--discard-changes", "x"],
      ["-c", "x=y", "stash"],
    ];
    for (const a of never) expect(() => refuseNever(a), a.join(" ")).toThrow();
    const fine = [
      ["merge", "--ff-only", "x"],
      ["push", "--porcelain", "origin", "refs/heads/main:refs/heads/main"],
      ["branch", "-d", "x"],
      ["switch", "-c", "x", "main"],
      ["switch", "--detach", "abc"],
      ["fetch", "--no-tags", "origin", "+refs/heads/main:refs/remotes/origin/main"],
    ];
    for (const a of fine) expect(() => refuseNever(a), a.join(" ")).not.toThrow();
  });

  it("hold because no file of N2 runs git but through that refusal", () => {
    const spawns: Record<string, number> = { lanes: 2, push: 2, stage: 0, guard: 0, pin: 0, "run-folder": 0 };
    for (const [f, n] of Object.entries(spawns)) {
      const src = readFileSync(join(YARD, "harness/run", `${f}.ts`), "utf8").split("\n");
      const at = src.flatMap((l, i) => (/\b(?:spawn|spawnSync|execFile|execFileSync|execSync|exec|runTimed)\(\s*"git"/.test(l) ? [i] : []));
      expect(at.length, f).toBe(n);
      for (const i of at) expect(src.slice(Math.max(0, i - 3), i + 1).join("\n"), `${f}.ts:${i + 1}`).toMatch(/refuseNever\(args\)/);
    }
  });
});

describe("the runner", () => {
  it("reads a refused stage end as a red gate, and a merged one as nothing new", () => {
    const file: VerdictFile = {
      game: "demo",
      ran: { stage: "A3" },
      at: "2026-12-07T00:00:00.000Z",
      machine: { mechanicsHash: "m", contentHash: "c", commit: "abc", load: 1 },
      plan: { source: "test", counts: {} },
      classes: { "t.pass": "gate" },
      verdicts: [{ check: "t.pass", state: "pass", examined: 1, stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "m", contentHash: "c", commit: "abc", load: 1 }, evidence: "ok" }],
      refused: [],
      sides: {},
    };
    const base = { stage: "A3", game: "demo", merged: null, pushed: null, lines: [], checkFiles: [] };
    const refused = withStageEnd(file, { ...base, state: "refused", faults: [{ code: "process.left", path: "pid 1", message: "a log tail works in the lane" }] })!;
    expect(refused.sides).toEqual({ "run.stage-end": "unplayable" });
    expect(refused.verdicts.at(-1)!.faults![0]!.row).toBe("L83");
    expect(readVerdicts(refused, null, [], () => null).blocking.map((b) => b.check)).toEqual(["run.stage-end"]);
    expect(withStageEnd(file, { ...base, state: "merged", merged: "abc", pushed: false, faults: [{ code: "push.hung", path: "origin", message: "x" }] })).toBe(file);
  });
});

describe("globs", () => {
  it("read `**` as any depth and `*` inside one folder", () => {
    expect(globRe("yard/harness/**").test("yard/harness")).toBe(true);
    expect(globRe("yard/harness/**").test("yard/harness/a/b.ts")).toBe(true);
    expect(globRe("yard/harness/**").test("yard/harnessx/a.ts")).toBe(false);
    expect(globRe("yard/packages/core/**").test("yard/packages/core2/a.ts")).toBe(false);
    expect(globRe("a/*.ts").test("a/b/c.ts")).toBe(false);
    expect(globRe("a/**/c.ts").test("a/c.ts")).toBe(true);
    expect(globRe("a/**/c.ts").test("a/b/d/c.ts")).toBe(true);
  });
});

describe("the loop a stage's end runs is its own game's", () => {
  // The second game's style stage was refused twice at its end (2026-12-08): the graphics loop drew the first game, in a
  // lane that held neither that game's pictures nor its recorded frames.
  const gfx = { cmd: ["pnpm", "gfx"], budget: 360, what: "pnpm gfx" };
  const game = { cmd: ["pnpm", "game"], budget: 90, what: "pnpm game" };

  it("gives both loops the stage's game", () => {
    expect(loopFor(game, "second", false)).toEqual({ cmd: ["pnpm", "game", "--game", "second"] });
    expect(loopFor(gfx, "second", true)).toEqual({ cmd: ["pnpm", "gfx", "--game", "second"] });
  });

  it("does not run the graphics loop for a game with no client, and says why", () => {
    const r = loopFor(gfx, "second", false);
    expect(r).toEqual({ skip: expect.stringMatching(/second names no client yet/) });
  });

  it("leaves a loop a test or a config names alone", () => {
    expect(loopFor({ cmd: ["sh", "-c", "true"], budget: 5, what: "a test's loop" }, "second", false)).toEqual({ cmd: ["sh", "-c", "true"] });
  });
});

// The referee of the stage texts (2026-12-08, asks 2 and 3): a game's client folder was in no lane, so the slice
// stage's end would have refused the client it copied in; a game's lanes were read only at the stage's base, so a stage
// could not end with a part it made and named; and the shell was in no lane, so a game's stage that found it short had
// no lane to ask.
describe("a game's client and the shell", () => {
  it("a graphics stage ends with the client it made; the shell is the harness's", async () => {
    const s = fresh();
    startStage(at(s, "G2"));
    const g = s.lanes["graphics"]!;
    write(g, "yard/games/demo/client/index.tsx", "export default {};\n");
    expect(stagePaths(at(s, "G2"))).toContain("yard/games/demo/client");
    expect(unit(s, "G2", "client", stagePaths(at(s, "G2"))).files).toEqual(["yard/games/demo/client/index.tsx"]);
    const r = await end(s, "G2");
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");

    startStage(at(s, "G4"));
    write(g, "yard/packages/shell/src/peek.ts", "export const peek = 1;\n");
    run(g, ["add", "-A"]);
    run(g, ["commit", "-qm", "a graphics stage that edits the shell"]);
    const no = await end(s, "G4");
    expect(no.faults.map((f) => [f.code, f.path])).toEqual([["path.outside", "yard/packages/shell/src/peek.ts"]]);

    startStage(at(s, "harness:shell-peek"));
    write(s.lanes["harness"]!, "yard/packages/shell/src/peek.ts", "export const peek = 1;\n");
    expect(unit(s, "harness:shell-peek", "peek", ["yard/packages/shell/src/peek.ts"]).ok).toBe(true);
    const h = await end(s, "harness:shell-peek");
    expect(h.state, JSON.stringify(h.faults)).toBe("merged");
  });

  it("a game's lanes are read where the stage ends, inside its own folder only", async () => {
    const s = fresh();
    write(s.repo, "yard/games/demo/game.json", `${JSON.stringify({ id: "demo", lanes: { graphics: ["yard/games/demo/game.json"] } })}\n`);
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo game's manifest"]);
    run(s.repo, ["push", "-q", "origin", "main"]);
    startStage(at(s, "T7"));
    const g = s.lanes["graphics"]!;
    // The stage names a folder of its game in the manifest, and one outside it, then writes both.
    write(g, "yard/games/demo/game.json", `${JSON.stringify({ id: "demo", lanes: { graphics: ["yard/games/demo/game.json", "yard/games/demo/frames/**", "yard/packages/sim/**"] } })}\n`);
    write(g, "yard/games/demo/frames/slice.json", "{}\n");
    write(g, "yard/packages/sim/src/reach.ts", "export const reach = 1;\n");
    const paths = stagePaths(at(s, "T7"));
    expect(paths).toContain("yard/games/demo/frames");
    expect(paths).not.toContain("yard/packages/sim");
    expect(codes(unit(s, "T7", "reach", ["yard/packages/sim/src/reach.ts"]).faults)).toEqual(["path.outside"]);
    expect(unit(s, "T7", "frames", ["yard/games/demo/game.json", "yard/games/demo/frames"]).ok).toBe(true);
    run(g, ["add", "-A"]);
    run(g, ["commit", "-qm", "a stage that widens its lane past its game"]);
    const r = await end(s, "T7");
    expect(r.faults.map((f) => [f.code, f.path])).toEqual([["path.outside", "yard/packages/sim/src/reach.ts"]]);
    run(g, ["rm", "-q", "yard/packages/sim/src/reach.ts"]);
    run(g, ["commit", "-qm", "the reach taken back"]);
    const ok = await end(s, "T7");
    expect(ok.state, JSON.stringify(ok.faults)).toBe("merged");
    expect(run(s.repo, ["show", "main:yard/games/demo/frames/slice.json"])).toBe("{}\n");
  });
});
