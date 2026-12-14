// A run's record names no machine (harness unit HY, gap 2). The repository is public, and on 2026-12-14 223 files of
// the four games' records named the account's home folder: the seats' report paths in the results, lane paths in the
// checks' faults, the session's scratch folders in the decisions. Now the commit of a run's folder writes each path of
// this machine in its record form and refuses what still names a machine (the plant: harness/plants/records/
// machine-names.txt), and `pnpm yard records --relative` writes the committed records so, twice the same, changing only
// the prefixes, with every reader still reading them. On scratch repositories in the OS temp folder, as the run
// folder's own tests are.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, hostname } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { rewriteRecords } from "../../cmd/records.ts";
import { readJobPlan } from "../../run/job-start.ts";
import { LANE, SESSION_SCRATCH, hostNames, readRecordPath, recordRootsOf, recordText, treePath } from "../../run/record-path.ts";
import { commitRunFolder } from "../../run/run-folder.ts";
import { parseResult } from "../../run/state.ts";
import { CONFIG_DIR, type Scratch, run, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
const saved = { ...process.env };
afterAll(() => {
  process.env = { ...saved };
  for (const s of made) s.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const NOW = "2026-12-14T20:00:00.000Z";
const PLANT = join(import.meta.dirname, "..", "..", "plants", "records", "machine-names.txt");
const SESSION = "/private/tmp/claude-501/-Users-someone--work/12345678-1234-4234-8234-123456789abc/scratchpad";

/** A scratch repository whose run folders git tracks, with one run's record in the trunk's checkout. */
function tracked(): { readonly s: Scratch; readonly dir: string } {
  const s = scratch();
  made.push(s);
  writeFileSync(join(s.repo, ".gitignore"), "yard/runs/*/jobs/\n");
  run(s.repo, ["commit", "-qam", "run folders are tracked"]);
  run(s.repo, ["push", "-q", "origin", "main"]);
  const dir = join(s.repo, "yard/runs/demo");
  write(dir, "run.json", '{ "game": "demo" }\n');
  write(dir, "journal.jsonl", '{"key":"started|T5"}\n');
  return { s, dir };
}

const committed = (s: Scratch, path: string): string => run(s.repo, ["show", `main:${path}`]);

beforeEach(() => {
  // No machines file: the hosts a record must not name are this machine's own, unless a test names an alias.
  process.env["YARD_MACHINES"] = join(CONFIG_DIR, "no-machines.json");
});

describe("the commit of a run's records", () => {
  it("writes each path of this machine in its record form, and nothing else", async () => {
    const { s, dir } = tracked();
    const lane = s.lanes["gameplay"]!;
    const lines = [
      `report: ${join(dir, "results/T5/r1/p0/fixer.md")}`,
      `the lane's file ${join(lane, "yard/games/demo/content/cards.ts")}: changed`,
      `its scratch ${join(s.root, "lanes", "demo", "scratch", "T5", "r1", "p0", "fixer", "x.txt")}`,
      `the worker lock ${join(homedir(), ".cache", "yard", "workers")}`,
      `a draft in ${SESSION}/draft3/story.ts, kept`,
      "a page https://example.com/Users/x/yard/runs stays, and so does the word Users/x",
      `the checkout itself: ${s.repo}`,
    ];
    write(dir, "results/T5/r1/p0/fixer.md", `${lines.join("\n")}\n`);
    const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
    expect(c.lines).toEqual([]);
    expect(committed(s, "yard/runs/demo/results/T5/r1/p0/fixer.md").split("\n").slice(0, lines.length)).toEqual([
      "report: yard/runs/demo/results/T5/r1/p0/fixer.md",
      "the lane's file lane:yard/games/demo/content/cards.ts: changed",
      "its scratch scratch:demo/scratch/T5/r1/p0/fixer/x.txt",
      "the worker lock ~/.cache/yard/workers",
      `a draft in ${SESSION_SCRATCH}/draft3/story.ts, kept`,
      "a page https://example.com/Users/x/yard/runs stays, and so does the word Users/x",
      "the checkout itself: .",
    ]);
    // The working file is the record as committed: nothing is left changed.
    expect(run(s.repo, ["status", "--porcelain", "--", "yard/runs"]).trim()).toBe("");
  });

  it("refuses each line of the plant that still names a machine, by file and line and its kind alone, and commits what names none", async () => {
    const cases = readFileSync(PLANT, "utf8").split("\n").filter((l) => l.trim() !== "" && !l.startsWith("#"));
    expect(cases.length).toBe(7);
    process.env["YARD_MACHINES"] = join(CONFIG_DIR, "plant-machines.json");
    writeFileSync(process.env["YARD_MACHINES"], JSON.stringify({ machines: [{ name: "box", ssh: "plant-host-alias", root: "/opt/x", workers: 2, priority: ["nice"] }] }));
    const { s, dir } = tracked();
    const kinds: string[] = [];
    // This machine's own name, where it is long enough to mean it (record-path.ts hostNames).
    const own = hostNames().length > 0 ? [`the session ran on ${hostname()}`] : [];
    for (const [i, line] of [...cases, ...own].entries()) {
      write(dir, `notes/T5-${i}.md`, `a seat's note\n${line}\n`);
      const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
      expect(c.commit, line).toBeNull();
      const m = /^the run folder is not committed: it names a machine at yard\/runs\/demo\/notes\/T5-\d+\.md:2 \((an absolute folder|a host name|an address)\);/.exec(c.lines[0] ?? "");
      expect(m, `${line}: ${c.lines[0]}`).not.toBeNull();
      kinds.push(m![1]!);
      expect(c.lines.join("")).not.toContain(line.split(" ").at(-1)!);
      rmSync(join(dir, `notes/T5-${i}.md`));
    }
    expect(kinds).toEqual(["an absolute folder", "an absolute folder", "an absolute folder", "an absolute folder", "a host name", "an address", "an address", ...own.map(() => "a host name")]);
    // What names no machine commits: a time of day, a version, a local address, every record form.
    write(dir, "notes/T5-fine.md", ["at 2026-12-14T11:58:52.933Z", "engine v1.2.3.4", "a picture's title, a clock time 16.11.00.50", "- dead:1: not read", "#!/usr/bin/env python3", "served on 127.0.0.1:4800", "lane:yard/games/demo/x.ts", "~/.cache/yard/workers", "yard/runs/demo/state.json", "scratch:demo/scratch/T5", ""].join("\n"));
    expect((await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW })).lines).toEqual([]);
  });

  it("lets a brief name the folder of worker.md as its seat reads it, wherever it is", async () => {
    // A second machine's test run keeps it outside the home folder (YARD_WORKER_MD), where the brief names it as it is.
    const { s, dir } = tracked();
    const worker = join(s.root, "worker");
    write(worker, "worker.md", "the operator's rules\n");
    process.env["YARD_WORKER_MD"] = worker;
    write(dir, "briefs/T5/r1/p0/fixer.md", `Read ${join(worker, "worker.md")} before anything else.\n`);
    expect((await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW })).lines).toEqual([]);
    expect(committed(s, "yard/runs/demo/briefs/T5/r1/p0/fixer.md")).toContain(join(worker, "worker.md"));
    delete process.env["YARD_WORKER_MD"];
  });

  it("never rewrites a signed result or a job's plan, and refuses a signed result that names a machine", async () => {
    const { s, dir } = tracked();
    const signed = `${JSON.stringify({ job: { complete: true }, file: join(s.repo, "x.json"), sig: "abc" })}\n`;
    write(dir, "results/T5/r1/p0.json", signed);
    const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
    expect(c.commit).toBeNull();
    expect(c.lines[0]).toContain("yard/runs/demo/results/T5/r1/p0.json:1 (an absolute folder)");
    expect(readFileSync(join(dir, "results/T5/r1/p0.json"), "utf8")).toBe(signed);
  });
});

describe("pnpm yard records --relative", () => {
  it("writes the committed records twice the same, changes only their prefixes, and every reader still reads them", async () => {
    const { s, dir } = tracked();
    const lane = s.lanes["gameplay"]!;
    const report = join(dir, "results/T5/r1/p1/fixer.md");
    write(dir, "results/T5/r1/p1/fixer.md", `the fixer's report, naming ${join(lane, "yard/games/demo/content/cards.ts")}\n`);
    write(dir, "results/T5/r1/p1.json", `${JSON.stringify({ agents: [{ name: "fixer", report }], shrinks: [{ path: join(lane, "yard/games/demo/content/cards.ts"), why: "a card cut" }, { path: `${LANE}yard/games/demo/old.ts`, why: "an old card" }], open: [] }, null, 2)}\n`);
    write(dir, "journal.jsonl", `{"key":"started|T5"}\n${JSON.stringify({ key: "gate|T5|r1", message: `fault in ${lane}/yard/games/demo/content/cards.ts and ${SESSION}/x` })}\n`);
    // A job's plan an older runner wrote with whole paths.
    const plan = { stage: "T5", round: 1, part: 0, cwd: join(lane, "yard"), argv: [join(lane, "yard/harness/bin/yard.ts"), "job", "T5", "--out", join(dir, "results/T5/r1/p0.json")], out: join(dir, "results/T5/r1/p0.json"), log: join(dir, "results/T5/r1/p0.job.log") };
    write(dir, "results/T5/r1/p0.job.json", `${JSON.stringify(plan, null, 2)}\n`);
    const signed = `${JSON.stringify({ chunks: [{ file: join(dir, "x.json") }], sig: "abc" })}\n`;
    write(dir, "lab/strength.json", signed);
    // Committed as an older runner did, with no record form.
    run(s.repo, ["add", "-A", "yard/runs"]);
    run(s.repo, ["commit", "-qm", "an older run's record"]);
    const before = new Map(["results/T5/r1/p1/fixer.md", "results/T5/r1/p1.json", "journal.jsonl"].map((f) => [f, readFileSync(join(dir, f), "utf8")]));

    const first = await rewriteRecords(s.repo, join(s.repo, "yard/runs"), ["demo"]);
    expect(first[0]!.changed).toEqual(["yard/runs/demo/journal.jsonl", "yard/runs/demo/results/T5/r1/p0.job.json", "yard/runs/demo/results/T5/r1/p1.json", "yard/runs/demo/results/T5/r1/p1/fixer.md"]);
    // The signed lab result is left as written, and named among what still names a machine.
    expect(readFileSync(join(dir, "lab/strength.json"), "utf8")).toBe(signed);
    expect(first[0]!.left).toEqual(["yard/runs/demo/lab/strength.json:1 (an absolute folder)"]);
    const second = await rewriteRecords(s.repo, join(s.repo, "yard/runs"), ["demo"]);
    expect(second[0]!.changed).toEqual([]);

    // Only the prefixes changed: each file keeps its lines, and each changed line is its old self with each root's
    // folder written in its record form.
    const roots = await recordRootsOf(s.repo);
    for (const [f, old] of before) {
      const now = readFileSync(join(dir, f), "utf8");
      expect(now.split("\n").length).toBe(old.split("\n").length);
      expect(now).toBe(recordText(old, roots));
      expect(now).not.toContain(s.root);
    }
    expect(readFileSync(join(dir, "results/T5/r1/p1.json"), "utf8")).toContain('"report": "yard/runs/demo/results/T5/r1/p1/fixer.md"');

    // The readers: a job's plan reads the same folders, a result's shrinks read as the tree names them, a report's path
    // finds its file, and the journal parses.
    const rp = readJobPlan(join(dir, "results/T5/r1/p0.job.json"))!;
    expect([rp.cwd, rp.out, rp.log, rp.argv[0]]).toEqual([plan.cwd, plan.out, plan.log, plan.argv[0]]);
    expect(readFileSync(join(dir, "results/T5/r1/p0.job.json"), "utf8")).not.toContain(s.root);
    const res = parseResult(JSON.parse(readFileSync(join(dir, "results/T5/r1/p1.json"), "utf8")));
    expect(res.shrinks.map((x) => x.path)).toEqual(["yard/games/demo/content/cards.ts", "yard/games/demo/old.ts"]);
    const agents = (JSON.parse(readFileSync(join(dir, "results/T5/r1/p1.json"), "utf8")) as { agents: { report: string }[] }).agents;
    expect(readRecordPath(agents[0]!.report, { repo: s.repo })).toBe(report);
    expect(readFileSync(join(dir, "journal.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { key: string }).map((r) => r.key)).toEqual(["started|T5", "gate|T5|r1"]);
  });
});

describe("a record's path read back", () => {
  it("reads each form, and an old absolute path as written or from the repository when its checkout is gone", () => {
    const repo = "/work/repo";
    expect(readRecordPath("yard/runs/demo/state.json", { repo })).toBe("/work/repo/yard/runs/demo/state.json");
    expect(readRecordPath("lane:yard/games/demo/x.ts", { repo, lane: "/work/lanes/demo/gameplay" })).toBe("/work/lanes/demo/gameplay/yard/games/demo/x.ts");
    expect(readRecordPath("lane:yard/games/demo/x.ts", { repo })).toBe("/work/repo/yard/games/demo/x.ts");
    expect(readRecordPath("scratch:demo/scratch/T5", { repo, scratch: "/work/lanes" })).toBe("/work/lanes/demo/scratch/T5");
    expect(readRecordPath("~/.cache/yard/workers", { repo })).toBe(join(homedir(), ".cache/yard/workers"));
    expect(readRecordPath(`${SESSION_SCRATCH}/x`, { repo })).toBeNull();
    expect(readRecordPath("/Users/someone/gone-checkout/yard/runs/demo/state.json", { repo })).toBe("/work/repo/yard/runs/demo/state.json");
    expect(treePath("/Users/someone/lanes/words/docs/yard/demo/research.md")).toBe("docs/yard/demo/research.md");
    expect(treePath("lane:./yard/x.ts")).toBe("yard/x.ts");
    expect(treePath("./yard/x.ts")).toBe("yard/x.ts");
    expect(treePath("~/x")).toBeNull();
  });
});
