// N2's check (BUILD.md wave 3), on scratch repositories in the OS temp folder:
//
//   - a planted stage that raises a word target, edits the anchor and moves the release pin is held on all three
//   - what a stage leaves running is stopped, or named when it is not the stage's
//   - a game that cannot be played through holds the stage's work; everything else is said and lands
//   - a dirty lane refuses `stage start`
//   - run twice, `stage end` leaves the same state
//   - a rejected push is retried, and a hung push ends with its fault code
//   - each unit's result is a checkpoint commit
//
// and the rest of DESIGN 2.3's steps (a shrink with no reason, a secret, an unlisted late note), the merge that
// conflicts, pictures and the art store's token, a stage of several lanes, and the owner's standing rules for git. No test creates a worktree, branch, remote or push in the repository it runs from.

import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { globRe, keptBy, secretCommits, secretsIn } from "../../run/guard.ts";
import { appendJournal } from "../../run/journal.ts";
import { commonDir, readRecord, refuseNever } from "../../run/lanes.ts";
import { startedDir } from "../../run/reap.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { processesUnder } from "../../run/procs.ts";
import { type EndOut, checkpoint, dropStage, endStage, laneLines, markRound, movePin, onlyRunFolders, stagePaths, startStage, trunkIntoHeld, unsettled } from "../../run/stage.ts";
import { CONFIG_DIR, type Scratch, adviceOf, faultsOf, landed, leave, run, scratch, snapshot, write } from "./scratch.ts";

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
const codes = (r: EndOut | readonly { code: string }[]) => ("state" in r ? faultsOf(r) : r).map((f) => f.code);
const found = (r: EndOut) => faultsOf(r).map((f) => [f.code, f.path]);
const yard = (args: readonly string[]) => {
  const r = spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), ...args], { cwd: YARD, encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const unit = (s: Scratch, stage: string, name: string, paths: readonly string[], shrinks?: readonly (readonly [string, string])[]) =>
  checkpoint({ ...at(s, stage), unit: name, paths, ...(shrinks ? { shrinks } : {}) });
const sha = (cwd: string, rev: string) => run(cwd, ["rev-parse", rev]).trim();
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

// The repository these tests run from: they must leave no worktree, branch or remote of theirs in it. What other sessions
// make there while these tests run is theirs.
const here = () => ({
  worktrees: run(HERE, ["worktree", "list", "--porcelain"]).split("\n").filter((l) => l.startsWith(`worktree ${realpathSync(tmpdir())}/`)),
  branches: run(HERE, ["for-each-ref", "--format=%(refname)", "refs/heads/yard/demo/"]),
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

describe("stage end holds for the session, or takes out", () => {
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
    expect(r.state).toBe("outside");
    const on = (p: string) => faultsOf(r).filter((f) => f.path === p).map((f) => f.code).sort();
    expect(on("yard/packages/client/src/shared/hooks/words.ts")).toEqual(["check-file"]);
    expect(on("yard/packages/content-anchor/src/index.ts")).toEqual(["check-file", "path.outside"]);
    expect(on("yard/games/demo/release.json")).toEqual(["path.outside", "pin.moved"]);
    expect(faultsOf(r)).toHaveLength(5);
    expect(snapshot(s)).toBe(was);
    // Run twice: the same answer, and still nothing written.
    const again = await end(s, "G4");
    expect(faultsOf(again)).toEqual(faultsOf(r));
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
    expect(r.state).toBe("outside");
    expect(found(r)).toEqual([["check-file", "yard/packages/client/src/shared/hooks/words.ts"]]);

    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    run(wt, ["mv", "yard/packages/client/src/app.ts", "yard/packages/sim/src/app.ts"]);
    run(wt, ["commit", "-qm", "a stage that moved another lane's file into its own"]);
    const a = await end(s, "A3");
    expect(a.state).toBe("outside");
    expect(found(a)).toEqual([["path.outside", "yard/packages/client/src/app.ts"]]);
  });

  it("lets a harness: stage change check files, and F7 move the pin only with the owner's yes", async () => {
    const s = fresh();
    expect(startStage(at(s, "harness:fix-words")).ok).toBe(true);
    write(s.lanes["harness"]!, "yard/packages/client/src/shared/hooks/words.ts", "export const MAX_AT_REST = 32;\n");
    expect(unit(s, "harness:fix-words", "words", ["yard/packages/client/src/shared/hooks/words.ts"]).commit).not.toBeNull();
    const h = await end(s, "harness:fix-words");
    expect(h.state, JSON.stringify(h)).toBe("landed");
    expect(h.lines.join("\n")).toMatch(/harness:fix-words changes 1 check file/);

    expect(startStage(at(s, "F7")).ok).toBe(true);
    const head = sha(s.repo, "main");
    write(s.lanes["gameplay"]!, "yard/games/demo/release.json", JSON.stringify({ commit: head, moved: "2026-12-07T00:00:00.000Z" }));
    expect(unit(s, "F7", "pin by hand", ["yard/games/demo/release.json"]).ok).toBe(true);
    const no = await end(s, "F7");
    expect([no.state, codes(no)]).toEqual(["outside", ["pin.no-yes"]]);
    expect(() => movePin({ ...at(s, "A3"), commit: head, said: "yes" })).toThrow(/only F7/);
    expect(movePin({ ...at(s, "F7"), commit: head, said: "yes, put it on the shelf" }).ok).toBe(true);
    const yes = await end(s, "F7");
    expect(yes.state, JSON.stringify(yes)).toBe("landed");
    const pin = JSON.parse(run(s.repo, ["show", "main:yard/games/demo/release.json"])) as { commit: string; yes: { said: string } };
    expect(pin.commit).toBe(head);
    expect(pin.yes.said).toBe("yes, put it on the shelf");
  });

  it("a diff that adds a key or a token, at its checkpoint and at the end, and never repeats what it found", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const token = `ghp_${"a1B2".repeat(9)}`;
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/conf.ts", ['export const server = "203.0.114.9";', `export const key = "${token}";`, ""].join("\n"));
    const c = unit(s, "A3", "conf", ["yard/packages/sim/src/conf.ts"]);
    expect([c.ok, codes(c.faults), JSON.stringify(c).includes(token)]).toEqual([false, ["secret.token"], false]);
    // Committed by hand, around its checkpoint.
    run(s.lanes["gameplay"]!, ["add", "-A"]);
    run(s.lanes["gameplay"]!, ["commit", "-qm", "a stage that went around its checkpoints"]);
    const was = snapshot(s);
    const r = await end(s, "A3");
    expect([r.state, found(r)]).toEqual(["private", [["secret.token", "yard/packages/sim/src/conf.ts:2"]]]);
    expect(JSON.stringify(r)).not.toContain(token);
    expect(snapshot(s)).toBe(was);
  });

  // The owner, 2026-12-08: the scan for addresses, mail addresses, home folders and machine names is unneeded. It had
  // failed delve's research stage on a picture's title (a clock time read as an IP address). Keys and tokens stay.
  it("reads only keys and tokens: an address, a mail address, a home folder or a file's dotted time is no fault", () => {
    for (const line of ['"title": "File:Screenshot 2023.02.09 - 16.11.00.50.png"', 'export const server = "203.0.114.9";', "mail someone@somewhere.io", 'const notes = "/Users/someone/notes";', 'const v = "1.2.3";'])
      expect(secretsIn(line), line).toEqual([]);
    expect(secretsIn("-----BEGIN OPENSSH PRIVATE KEY-----").map((x) => x.code)).toEqual(["secret.private-key"]);
  });
});

// Regression (the gates verifier, 2026-12-21): the end read its net diff alone, so a key an agent committed by hand and a
// later round took out went to the public remote inside the stage's commits.
describe("a key only a commit of the stage's holds", () => {
  const token = `ghp_${"a1B2".repeat(9)}`;
  const conf = "yard/packages/sim/src/conf.ts";
  /** The stage's lane, with work of its own, once `hold` has put the key in a commit and it is out of the files again. */
  const taken = (s: Scratch, hold: (wt: string) => void): string => {
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/core/src/engine.ts", 'export * from "./loader.ts";\n');
    unit(s, "A3", "shim", ["yard/packages/core/src/engine.ts"], [["yard/packages/core/src/engine.ts", "the rules moved to loader.ts"]]);
    hold(wt);
    return wt;
  };
  const byHand = (wt: string, message: string): void => {
    run(wt, ["add", "-A"]);
    run(wt, ["commit", "-qm", message]);
  };
  const holds: readonly (readonly [string, (s: Scratch, wt: string) => void])[] = [
    ["added by an agent's own commit, and taken out by the next", (_s, wt) => {
      write(wt, conf, `export const key = "${token}";\n`);
      byHand(wt, "an agent's own commit");
      write(wt, conf, "export const key = null;\n");
      byHand(wt, "the key is out");
    }],
    ["written in a commit's message", (_s, wt) => {
      write(wt, conf, "export const key = null;\n");
      byHand(wt, `the server takes ${token}`);
    }],
    ["written in a merge by hand, and taken out after", (s, wt) => {
      write(s.repo, "yard/harness/fixed.txt", "the fix\n");
      byHand(s.repo, "the harness: a fix");
      run(wt, ["merge", "--no-ff", "--no-commit", "main"]);
      write(wt, conf, `export const key = "${token}";\n`);
      byHand(wt, "merge by hand");
      write(wt, conf, "export const key = null;\n");
      byHand(wt, "the key is out");
    }],
  ];
  it.each(holds)("%s: the work lands as one commit, and that one stays on this machine", async (_what, hold) => {
    const s = fresh();
    const wt = taken(s, (w) => hold(s, w));
    const before = sha(wt, "HEAD");
    const r = landed(await end(s, "A3"));
    expect(JSON.stringify(r)).not.toContain(token);
    expect(run(s.remote, ["log", "main", "--format=%B", "-p"])).not.toContain(token);
    expect(sha(s.remote, "main")).toBe(r.merged);
    expect(run(s.remote, ["show", `main:${conf}`])).toBe("export const key = null;\n");
    expect(run(s.repo, ["log", "--first-parent", "--format=%s", "-1", "main"]).trim()).toBe("checkpoint(demo A3): its work as one commit");
    // The reason its checkpoint gave stands, no work is lost, and what it replaced is on a branch here alone.
    expect(adviceOf(r)).toEqual([]);
    const kept = run(s.repo, ["for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads/yard/demo/private/"]).trim().split(" ");
    expect(run(s.repo, ["merge-base", "--is-ancestor", before, kept[1]!], true)).toBe("");
    expect(run(s.repo, ["log", "--format=%B", "-p", kept[0]!])).toContain(token);
    expect(run(s.remote, ["for-each-ref", "--format=%(refname)"]).trim()).toBe("refs/heads/main");
    expect(r.lines.filter((l) => l.includes(kept[0]!))).toHaveLength(1);
    expect((await end(s, "A3")).lines).toEqual([expect.stringMatching(/nothing is left to do$/)]);
  });

  it("is found in the stage's commits alone, never in what a merge brought from the trunk; a stage with none keeps its commits", async () => {
    const s = fresh();
    const wt = taken(s, () => undefined);
    write(s.repo, conf, `export const key = "${token}";\n`);
    byHand(s.repo, "the trunk's own");
    const met = sha(s.repo, "main");
    run(wt, ["merge", "--no-ff", "-qm", "the trunk", "main"]);
    expect(secretCommits(s.repo, met, sha(wt, "HEAD"))).toEqual([]);
    expect(secretCommits(s.repo, s.first, sha(wt, "HEAD"))).toEqual([met]);
    landed(await end(s, "A3"));
    expect(run(s.repo, ["log", "--format=%s", "main"])).toContain("checkpoint(demo A3): shim");
    expect(run(s.repo, ["for-each-ref", "refs/heads/yard/demo/private/"])).toBe("");
  });
});

describe("stage end says, and lands", () => {
  // A source file cut by more than half with no stated reason (P11): named with the line that states it.
  it("a source file or a data table shrunk by more than half with no stated reason (P11), and not one whose checkpoint states it", async () => {
    const s = fresh();
    const table = `${JSON.stringify(Array.from({ length: 58 }, (_, i) => ({ id: i })), null, 0).replace(/},/g, "},\n")}\n`;
    write(s.repo, "yard/games/demo/content/table.json", table);
    write(s.repo, "yard/games/demo/content/other.json", table);
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo's tables"]);
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    write(wt, "yard/packages/core/src/engine.ts", 'export * from "./loader.ts";\n');
    write(wt, "yard/games/demo/content/table.json", '[{"id":0}]\n');
    write(wt, "yard/games/demo/content/other.json", '[{"id":0}]\n');
    expect(unit(s, "A3", "shim", ["yard/packages/core/src/engine.ts"]).unstated?.map((f) => f.code)).toEqual(["diff.shrink"]);
    unit(s, "A3", "tables", ["yard/games/demo/content/table.json"]);
    unit(s, "A3", "other", ["yard/games/demo/content/other.json"], [["yard/games/demo/content/other.json", "the table moved into the pack's cards"]]);
    const r = landed(await end(s, "A3"));
    expect(adviceOf(r)).toEqual([["diff.shrink", "yard/games/demo/content/table.json"], ["diff.shrink", "yard/packages/core/src/engine.ts"]]);
    expect(r.advice.find((f) => f.path.endsWith("engine.ts"))!.message).toMatch(/from 40 to 1 lines/);
  });

  // LN192 (2026-12-12): the owner sent the third game back to its research and mechanic and said its story, style and
  // look stand. A stage his send-back keeps names the finding that made each part of its result it changes false.
  it("a change to a result the owner said stands, unless its checkpoint names the finding", async () => {
    const s = fresh();
    const runs = testDir("yard-kept-runs-");
    try {
      write(s.repo, "yard/games/demo/content/story.ts", "export const story = 'the cellar';\n");
      write(s.repo, "yard/games/demo/content/cast.ts", "export const cast = 'the keeper';\n");
      run(s.repo, ["add", "-A"]);
      run(s.repo, ["commit", "-qm", "the demo's story"]);
      const journal = (row: Record<string, unknown>) => appendFileSync(join(runs, "demo", "journal.jsonl"), `${JSON.stringify(row)}\n`);
      mkdirSync(join(runs, "demo"), { recursive: true });
      journal({ at: "2026-12-12T00:00:00.000Z", key: "step-back|1", event: "step-back", by: "the owner", to: ["T3"], keep: ["A3"], notes: ["LN192"] });
      expect(keptBy(join(runs, "demo"), "A3")).toEqual({ rows: ["LN192"], at: "2026-12-12T00:00:00.000Z" });
      expect(keptBy(join(runs, "demo"), "A4")).toBeNull();
      startStage(at(s, "A3"));
      const wt = s.lanes["gameplay"]!;
      write(wt, "yard/games/demo/content/story.ts", "export const story = 'the cellar, and its pen';\n");
      write(wt, "yard/games/demo/content/cast.ts", "export const cast = 'the keeper, and her dog';\n");
      write(wt, "yard/games/demo/content/pen.ts", "export const pen = 1;\n");
      unit(s, "A3", "follows", ["yard/games/demo/content/story.ts", "yard/games/demo/content/pen.ts"]);
      checkpoint({ ...at(s, "A3"), unit: "cast", paths: ["yard/games/demo/content/cast.ts"], kept: [["yard/games/demo/content/cast.ts", "the mechanic drafted fresh at T3 keeps its beasts in a pen"]] });
      const r = landed(await end(s, "A3", runs));
      expect(adviceOf(r)).toEqual([["kept.changed", "yard/games/demo/content/story.ts"]]);
      expect(r.advice[0]!.message).toContain("which the owner said stands (LN192)");
      // A later send-back to the stage itself: its result no longer stands.
      journal({ at: "2026-12-13T00:00:00.000Z", key: "step-back|2", event: "step-back", by: "the owner", to: ["A3"], keep: [], notes: ["LN300"] });
      expect(keptBy(join(runs, "demo"), "A3")).toBeNull();
    } finally {
      rmSync(runs, { recursive: true, force: true });
    }
  });

  // Ask A1-doc-forge-prop (2026-12-12): two sentences of the second game's mechanic document no longer said what the
  // game does, and no lane after the theme phase could write the document. A later stage amends it for a finding it names.
  it("a stage after the theme that amends the game's documents for no finding it names", async () => {
    const s = fresh();
    const doc = "docs/yard/demo/mechanic/synthesis.md";
    const other = "docs/yard/demo/mechanic/rules.md";
    write(s.repo, doc, "# The mechanic\n\nThe forge works one whole piece a visit.\n");
    write(s.repo, other, "# The rules\n\nThe forge works one whole piece a visit.\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo's mechanic document"]);
    startStage(at(s, "A3"));
    expect(stagePaths(at(s, "A3"))).toContain("docs/yard/demo");
    write(s.lanes["gameplay"]!, doc, "# The mechanic\n\nThe forge raises while the ore lasts.\n");
    write(s.lanes["gameplay"]!, other, "# The rules\n\nThe forge raises while the ore lasts.\n");
    expect(unit(s, "A3", "forge", [doc]).ok).toBe(true);
    checkpoint({ ...at(s, "A3"), unit: "rules", paths: [other], amends: [[other, "one raise a visit was measured against the expert and the forge raises while the ore lasts (rule course.forge)"]] });
    expect(adviceOf(landed(await end(s, "A3")))).toEqual([["docs.amend-unsaid", doc]]);
  });

  // The slice runs beside the probes (LN381, 2026-12-14), both theme stages: it writes its style folder whole and amends
  // any other document only for a finding it names, so the two never write one document at once.
  it("the slice's own amendment of the mechanic document, and nothing of the style folder it writes whole", async () => {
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
    expect(adviceOf(landed(await end(s, "T7")))).toEqual([["docs.amend-unsaid", doc]]);
  });

  it("a late-note row unlisted by a round launched after it was written (1.4)", async () => {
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
    part(1, "2026-12-07T01:10:00.000Z", "2026-12-07T02:00:00.000Z", { agents: [{ late_notes: [{ id: "L901", status: "not mine", how: "the gameplay lane has no drinks" }] }] });
    // Part 1 was launched after L902 was written and lists it nowhere: the round owes it.
    const r = landed(await end(s, "A3", runs));
    expect(r.advice.map((f) => [f.code, f.message.split(" ")[1]])).toEqual([["late-note.unlisted", "L902"]]);
  });
});

describe("processes", () => {
  it("the stage's own are stopped, and one that is not is named with its kill line and runs on", async () => {
    const s = fresh();
    const wt = s.lanes["gameplay"]!;
    startStage(at(s, "A3"));
    // Started before the round now ending, so it is no work of the round's.
    const older = leave(s, s.root, [join(wt, "yard/packages/sim/src/serve.ts")]);
    await sleep(3500);
    markRound(at(s, "A3"), 1);
    write(wt, "yard/packages/sim/src/serve.ts", "export const serve = 1;\n");
    unit(s, "A3", "serve", ["yard/packages/sim/src/serve.ts"]);
    const inLane = leave(s, join(wt, "yard"), []);
    await sleep(300);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r)).toBe("landed");
    await gone(inLane.pid!);
    expect(r.lines.join("\n")).toMatch(/stopped 1 process the stage left in its lane/);
    expect(r.lines.join("\n")).toMatch(new RegExp(`process ${older.pid} .*<gameplay lane>.* is not the stage's: it runs on\\. \`kill ${older.pid}\` stops it`));
    expect(r.lines.join("\n")).not.toContain(s.root);
    expect(() => process.kill(older.pid!, 0)).not.toThrow();
    await kill(older.pid);
  });

  it("a play copy's build a killed end left running is stopped by the next end, which leaves no record", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/slow.ts", "export const slow = 1;\n");
    unit(s, "A3", "slow", ["yard/packages/sim/src/slow.ts"]);
    // What a killed end leaves: the rebuild's record, written by its shell before the command ran, and the rebuild.
    const dir = startedDir(join(commonDir(s.repo), "yard"), s.game, "A3");
    mkdirSync(dir, { recursive: true });
    const record = join(dir, "play.1.1.1.pid");
    const left = spawn("/bin/sh", ["-c", 'echo $$ > "$0"; exec "$@"', record, process.execPath, "-e", "setTimeout(() => {}, 120000)"], { cwd: s.root, detached: true, stdio: "ignore" });
    left.unref();
    s.procs.push(left);
    for (let i = 0; i < 50 && !existsSync(record); i++) await sleep(100);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r)).toBe("landed");
    expect(r.lines.join("\n")).toMatch(/stopped 1 process a killed stage end left running \(recorded by A3 \(play\)\)/);
    await gone(left.pid!);
    // A3 is no stop's: its end builds no copy (a stop's copy: play-copy.test.ts).
    expect(r.lines.join("\n")).not.toMatch(/play copy/);
    expect(readdirSync(dir)).toEqual([]);
  });
});

// BRIEF 5.89 (the owner, 2026-12-21): one question holds a stage's work, whether its game can be played through.
describe("whether the game can be played through", () => {
  const work = (s: Scratch, name: string) => {
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, `yard/packages/sim/src/${name}.ts`, `export const ${name} = 1;\n`);
    unit(s, "A3", name, [`yard/packages/sim/src/${name}.ts`]);
  };

  it("holds a stage that breaks it, writing nothing to the trunk, and lands the same lane once it is mended", async () => {
    const s = fresh();
    work(s, "rules");
    const wt = s.lanes["gameplay"]!;
    const path = s.breaks(wt, { kind: "crash", where: "the shop" });
    unit(s, "A3", "shop", [path]);
    const trunk = sha(s.repo, "main");
    const r = await end(s, "A3");
    expect(r.state === "unplayable" && r.playable.findings.map((f) => [f.kind, f.where])).toEqual([["crash", "the shop"]]);
    expect(sha(s.repo, "main")).toBe(trunk);
    expect(readRecord(s.repo, "demo", "gameplay")).toMatchObject({ state: "held", stage: "A3" });
    s.breaks(wt);
    unit(s, "A3", "shop mended", [path]);
    const ok = landed(await end(s, "A3"));
    expect(ok.playable?.findings).toEqual([]);
    expect(sha(s.repo, "main")).toBe(ok.merged);
  });

  it("lands a stage over what the trunk had before it, naming that as met, and holds it for its own beside it", async () => {
    const s = fresh();
    s.breaks(s.repo, { kind: "stuck", where: "the forge" });
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo's forge"]);
    work(s, "first");
    const r = landed(await end(s, "A3"));
    expect(r.met.map((f) => [f.kind, f.where])).toEqual([["stuck", "the forge"]]);

    work(s, "second");
    unit(s, "A3", "shop", [s.breaks(s.lanes["gameplay"]!, { kind: "stuck", where: "the forge" }, { kind: "crash", where: "the shop" })]);
    const own = await end(s, "A3");
    expect(own.state === "unplayable" && own.playable.findings.map((f) => f.where)).toEqual(["the shop"]);
  });

  it("is the machine's while the test cannot answer, and is asked again by the next end", async () => {
    const s = fresh();
    work(s, "rules");
    s.playable("machine");
    const r = await end(s, "A3");
    expect([r.state, codes(r)]).toEqual(["machine", ["machine.playable"]]);
    expect(faultsOf(r)[0]!.message).toContain("the browser did not start");
    s.playable("pass");
    expect((await end(s, "A3")).state).toBe("landed");
  });

  it("is not asked of a stage that changed nothing a person plays", async () => {
    const s = fresh();
    startStage(at(s, "T1"));
    write(s.lanes["words"]!, "docs/yard/demo/research/research.md", "# The research\n");
    unit(s, "T1", "research", ["docs/yard/demo/research"]);
    const r = landed(await end(s, "T1"));
    expect([r.played, r.playable, s.runsOf("playable")]).toEqual([false, null, []]);
  });

  // A test that was wrong of the stage is mended outside its lane, whose head then stands as it was.
  it("is asked again of a head it held, which lands once the test no longer finds it", async () => {
    const s = fresh();
    work(s, "rules");
    s.playable("wrong");
    expect((await end(s, "A3")).state).toBe("unplayable");
    s.playable("pass");
    expect((await end(s, "A3")).state).toBe("landed");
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
    expect(codes(await end(s, "J1"))).toEqual(["lane.dirty"]);
    rmSync(join(s.lanes["gameplay"]!, "yard/packages/client/src/stray.ts"));
    const r = await end(s, "J1");
    expect(r.state, JSON.stringify(r)).toBe("landed");
    for (const l of ["gameplay", "graphics", "words"]) {
      expect(sha(s.lanes[l]!, "HEAD")).toBe(landed(r).merged);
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
      expect(r.state, JSON.stringify(r)).toBe("landed");
    }
  });
});

describe("stage end", () => {
  it("leaves the same state when run twice, held or landed; leaves the trunk checkout's own files alone", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/twice.ts", "export const twice = 1;\n");
    unit(s, "A3", "twice", ["yard/packages/sim/src/twice.ts"]);
    const broken = s.breaks(s.lanes["gameplay"]!, { kind: "no-end", where: "act 2" });
    unit(s, "A3", "act 2", [broken]);
    write(s.repo, "yard/packages/wiki/src/other.ts", "export const other = 1;\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "another lane's merge"]);
    write(s.repo, "notes-in-progress.md", "the session's own notes\n");
    const f1 = await end(s, "A3");
    expect([f1.state, codes(f1)]).toEqual(["unplayable", ["no-end"]]);
    const held = snapshot(s);
    expect(codes(await end(s, "A3"))).toEqual(["no-end"]);
    expect(snapshot(s)).toBe(held);

    s.breaks(s.lanes["gameplay"]!);
    unit(s, "A3", "act 2 mended", [broken]);
    const m1 = landed(await end(s, "A3"));
    expect(m1.pushed).toBe(true);
    expect(sha(s.repo, "main")).toBe(m1.merged);
    expect(sha(s.remote, "main")).toBe(m1.merged);
    expect(readFileSync(join(s.repo, "yard/packages/sim/src/twice.ts"), "utf8")).toBe("export const twice = 1;\n");
    expect(existsSync(join(s.repo, "notes-in-progress.md"))).toBe(true);
    expect(run(s.repo, ["for-each-ref", "refs/heads/yard/"]).trim()).toBe("");
    const merged = snapshot(s);
    const m2 = await end(s, "A3");
    expect(m2).toMatchObject({ state: "landed", merged: m1.merged, pushed: true });
    expect(snapshot(s)).toBe(merged);
  });

  it("fetches, merges and retries a rejected push", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/mine.ts", "export const mine = 1;\n");
    unit(s, "A3", "mine", ["yard/packages/sim/src/mine.ts"]);
    s.playable(`race ${s.remote} ${join(s.root, "other")} ${join(s.root, "raced")}`);
    const r = landed(await end(s, "A3"));
    expect(r.pushed).toBe(true);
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
    const r = JSON.parse(cli.out) as { state: string; merged: string; pushed: boolean; lines: string[] };
    expect(r).toMatchObject({ state: "landed", pushed: false });
    expect(r.lines.join("\n")).toContain("the push is pending (push.hung: ");
    expect(sha(s.repo, "main")).toBe(r.merged);
    expect(sha(s.remote, "main")).toBe(was);
    expect(spawnSync("ps", ["-axww", "-o", "command="], { encoding: "utf8" }).stdout).not.toContain(marker);
    rmSync(hook);
    const again = await end(s, "A3");
    expect(again).toMatchObject({ state: "landed", merged: r.merged, pushed: true });
    expect(sha(s.remote, "main")).toBe(r.merged);
  });

  it("renews the art store's token before a push that carries pictures, and pushes none without a way to", async () => {
    const s = fresh();
    s.config({ renew: null });
    startStage(at(s, "G3"));
    write(s.lanes["graphics"]!, "yard/games/demo/art/hero.png", "not really a picture");
    unit(s, "G3", "hero", ["yard/games/demo/art"]);
    const was = sha(s.remote, "main");
    const r = landed(await end(s, "G3"));
    expect(r.pushed).toBe(false);
    expect(r.lines.join("\n")).toContain("the push is pending (push.no-renew: ");
    expect(sha(s.remote, "main")).toBe(was);
    const marker = join(s.root, "renewed");
    s.config({ renew: ["node", "-e", `require("node:fs").writeFileSync(${JSON.stringify(marker)}, "renewed")`] });
    const again = await end(s, "G3");
    expect(again).toMatchObject({ state: "landed", pushed: true });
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
    expect(r).toMatchObject({ state: "landed", pushed: true });
    expect(readFileSync(marker, "utf8")).toMatch(/^--install \S+\/remote\n$/);
    expect(laneLines(s.repo).at(-1)).toMatch(/^renew +\S+issue-token\.sh --install \S+ \(the repository's own helper\)$/);
    // Said never: no push of pictures, and the fault says how to name one.
    s.config({ renew: null });
    startStage(at(s, "G3"));
    write(s.lanes["graphics"]!, "yard/games/demo/art/villain.png", "not really a picture");
    unit(s, "G3", "villain", ["yard/games/demo/art"]);
    const r2 = await end(s, "G3");
    expect(r2.lines.join("\n")).toMatch(/push\.no-renew: .*pnpm yard stage lanes --renew/);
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
    expect(r.state).toBe("outside");
    expect(found(r)).toEqual([["merge.conflict", "yard/packages/core/src/engine.ts"]]);
    expect(sha(wt, "HEAD")).toBe(head);
    expect(spawnSync("git", ["rev-parse", "-q", "--verify", "MERGE_HEAD"], { cwd: wt }).status).not.toBe(0);
    expect(run(wt, ["status", "--porcelain"])).toBe("");
    // It stands while the lane is as it was, and while the merge is being made; and no longer once the trunk merges.
    expect(unsettled(at(s, "A3"), faultsOf(r))).toEqual(faultsOf(r));
    run(wt, ["merge", "--no-ff", "-m", "by hand", "main"], true);
    run(s.repo, ["revert", "--no-edit", "HEAD"]);
    expect(unsettled(at(s, "A3"), faultsOf(r))).toEqual(faultsOf(r));
    const open = run(wt, ["status", "--porcelain"]);
    expect(open).toContain("UU yard/packages/core/src/engine.ts");
    expect(codes(unit(s, "A3", "rule", ["yard/packages/core/src/engine.ts"]).faults)).toEqual(["lane.merging"]);
    expect(run(wt, ["status", "--porcelain"])).toBe(open);
    run(wt, ["merge", "--abort"]);
    expect(unsettled(at(s, "A3"), faultsOf(r))).toEqual([]);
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
// outlived the loop), and the first game's client build rewrote two tracked files there; the next regate was refused for
// the process, and the next start for the files. What an end runs in the lane now is the playable test.
describe("what the playable test at a stage's end leaves", () => {
  it("is no process and no changed file, whether the game plays or not", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    const wt = s.lanes["gameplay"]!;
    const broken = s.breaks(wt, { kind: "crash", where: "the shop" });
    unit(s, "A3", "shop", [broken]);
    s.playable("litter");
    const f = await end(s, "A3");
    expect(f.state).toBe("unplayable");
    expect(f.lines.join("\n")).toMatch(/stopped 1 process[\s\S]*yard\/packages\/sim\/src\/sim\.ts[\s\S]*yard\/playable-out\.txt/);
    expect(processesUnder([wt], [])).toEqual([]);
    expect(run(wt, ["status", "--porcelain"])).toBe("");
    s.breaks(wt);
    unit(s, "A3", "shop mended", [broken]);
    landed(await end(s, "A3"));
    expect(processesUnder([wt], [])).toEqual([]);
    expect(run(wt, ["status", "--porcelain"])).toBe("");
    expect(run(s.repo, ["show", "main:yard/packages/sim/src/sim.ts"])).toBe("export const sim = 1;\n");
  });

  it("is not made again when the trunk moved only in run folders while it ran", async () => {
    const s = fresh();
    startStage(at(s, "A3"));
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/mine.ts", "export const mine = 1;\n");
    unit(s, "A3", "mine", ["yard/packages/sim/src/mine.ts"]);
    s.playable(`race-runs ${s.remote} ${join(s.root, "other")} ${join(s.root, "raced")}`);
    const r = landed(await end(s, "A3"));
    expect(r.lines.join("\n")).toMatch(/push rejected \(try 1 of 3\)[\s\S]*was tried at \w{12} already/);
    expect(s.runsOf("playable")).toHaveLength(1);
    expect([r.played, r.changed]).toEqual([true, ["yard/packages/sim/src/mine.ts"]]);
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
    expect(found(await end(s, "A3"))).toEqual([["lane.dirty", "gameplay:yard/packages/core/src/beta.ts"]]);
    expect(unit(s, "A3", "alpha", ["yard/packages/sim/src/alpha.ts"]).commit).toBeNull();
    const out = unit(s, "A3", "stray", ["yard/packages/client/src/app.ts"]);
    expect(out.ok).toBe(false);
    expect(codes(out.faults)).toEqual(["path.outside"]);
    const b = unit(s, "A3", "beta", ["yard/packages/core/src"]);
    expect(b.files).toEqual(["yard/packages/core/src/beta.ts"]);
    const r = await end(s, "A3");
    expect(r.state, JSON.stringify(r)).toBe("landed");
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
    expect(r.state, JSON.stringify(r)).toBe("landed");

    startStage(at(s, "G4"));
    write(g, "yard/packages/shell/src/peek.ts", "export const peek = 1;\n");
    run(g, ["add", "-A"]);
    run(g, ["commit", "-qm", "a graphics stage that edits the shell"]);
    const no = await end(s, "G4");
    expect(found(no)).toEqual([["path.outside", "yard/packages/shell/src/peek.ts"]]);

    startStage(at(s, "harness:shell-peek"));
    write(s.lanes["harness"]!, "yard/packages/shell/src/peek.ts", "export const peek = 1;\n");
    expect(unit(s, "harness:shell-peek", "peek", ["yard/packages/shell/src/peek.ts"]).ok).toBe(true);
    const h = await end(s, "harness:shell-peek");
    expect(h.state, JSON.stringify(h)).toBe("landed");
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
    expect(found(r)).toEqual([["path.outside", "yard/packages/sim/src/reach.ts"]]);
    run(g, ["rm", "-q", "yard/packages/sim/src/reach.ts"]);
    run(g, ["commit", "-qm", "the reach taken back"]);
    const ok = await end(s, "T7");
    expect(ok.state, JSON.stringify(ok)).toBe("landed");
    expect(run(s.repo, ["show", "main:yard/games/demo/frames/slice.json"])).toBe("{}\n");
  });
});
