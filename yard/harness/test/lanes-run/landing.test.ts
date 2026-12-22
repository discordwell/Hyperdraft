// A stage lands when its game can be played through, and everything else is read after (BRIEF 5.89; the owner,
// 2026-12-21: "The gate should be advice ... advisory, nonblocking."). Through `yard advance` on the dry run's scratch
// repository: what holds a landing, what the session is told of hosting it, and what its reading does to the run later.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import type { AdvanceOptions } from "../../cmd/advance.ts";
import { type StageId, needsOf } from "../../graph.ts";
import { openFound } from "../../run/found.ts";
import { jobAlive, planJob, readJobPlan, readingFile, readingPlanFile, startJob } from "../../run/job-start.ts";
import type { JournalRow } from "../../run/journal.ts";
import { whereStage } from "../../run/stage.ts";
import { READING_HOLD, type RunState, writeState } from "../../run/state.ts";
import { readHere } from "../dryrun/read-here.ts";
import type { ExtraCheck } from "../dryrun/registry.ts";
import { DryRun, type Script, step } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git, write } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

type Read = NonNullable<AdvanceOptions["read"]>;
type Case = Partial<Pick<Script, "verdicts" | "work">> & { readonly checks?: readonly ExtraCheck[]; /** How landings are read; "alongside" for a real reading in the background. */ readonly read?: Read | "alongside" };

function dry(name: string, c: Case = {}): DryRun {
  const run = new DryRun({ name, stops: [], verdicts: c.verdicts ?? {}, work: c.work ?? {} }, [], { ...(c.checks === undefined ? {} : { checks: c.checks }) });
  made.push(run);
  if (c.read !== undefined) {
    const options = run.options.bind(run);
    run.options = (extra) => {
      const { read: _, ...o } = options(extra);
      return c.read === "alongside" ? o : { ...o, read: c.read as Read };
    };
  }
  return run;
}

/** Readings that run in the background until the test ends one: `finish` writes what the stage's scripted checks found, and its process ends. */
function later(): { readonly read: Read; finish(run: DryRun, stage: string, round?: number): Promise<void> } {
  const given = new Map<string, Parameters<Read>[0]>();
  return {
    read: async (a) => {
      given.set(`${a.stage} ${a.round}`, a);
      const dir = join(a.runs, a.game);
      const plan = readingPlanFile(dir, a.stage, a.round);
      const out = readingFile(dir, a.stage, a.round);
      mkdirSync(dirname(plan), { recursive: true });
      const waits = 'const { existsSync } = require("node:fs"); const { dirname } = require("node:path"); setInterval(() => (existsSync(process.argv[1] + ".go") || !existsSync(dirname(process.argv[1]))) && process.exit(0), 100)';
      planJob(plan, { stage: a.stage, round: a.round, part: -1, cwd: a.repo, argv: ["-e", waits, out], out, log: join(dirname(plan), "reading.log") });
      startJob(plan, "2026-12-07T00:00:00.000Z");
    },
    async finish(run, stage, round = 1) {
      await readHere(given.get(`${stage} ${round}`)!);
      writeFileSync(`${readingFile(run.dir, stage, round)}.go`, "");
      const plan = readJobPlan(readingPlanFile(run.dir, stage, round))!;
      for (let i = 0; i < 100 && jobAlive(plan); i++) await new Promise((r) => setTimeout(r, 100));
    },
  };
}

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const landed = (run: DryRun, stage: string, round = 1) => () => ofKind(run.journal(), "merge").some((r) => r.stage === stage && r.round === round);
const rounds = (run: DryRun, stage: string) => ofKind(run.journal(), "round").filter((r) => r.stage === stage);

/** Steps the stub session until `until`, failing on any step that changed something when run twice. */
async function stepUntil(run: DryRun, until: () => boolean, max = 60): Promise<void> {
  const fails: string[] = [];
  for (let i = 0; i < max && !until(); i++) await step(run, (ok, what) => void (ok || fails.push(what)), until);
  expect(fails).toEqual([]);
  expect(until()).toBe(true);
}

/** The run stood at `id`, ready for its first round, every stage it rests on done. */
function standAt(run: DryRun, id: StageId, more: (s: RunState) => void = () => undefined): void {
  const s = run.state();
  for (const x of needsOf(id)) Object.assign(s.stages[x]!, { status: "done", outcome: "passed", started: run.now(), merged: git(run.lanes.repo, ["rev-parse", "HEAD"]).trim(), firstRun: false });
  for (const n of ["1", "2", "3"] as const) if (needsOf(id).has(({ 1: "T8", 2: "J2", 3: "F8" } as const)[n])) Object.assign(s.stops[n], { reached: run.now(), left: run.now(), visits: 1 });
  more(s);
  writeState(run.dir, s);
}

/** The probe game with a client on the trunk, so its landings can be hosted. */
function withClient(run: DryRun): void {
  write(run.lanes.repo, "yard/games/probe/game.json", JSON.stringify({ id: "probe", client: "yard/games/probe/client/index.tsx" }));
  write(run.lanes.repo, "yard/games/probe/client/index.tsx", "export default {};\n");
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the probe game's client"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
}

describe("what holds a landing", () => {
  it("a game that cannot be played through: a fix round whose why holds the finding and the command that shows it", async () => {
    const run = dry("a crash in the shop", { work: { "T2:1": { breaks: [{ kind: "crash", where: "the shop" }] }, "T2:2": { breaks: [] } } });
    await stepUntil(run, () => rounds(run, "T2").length > 0 || landed(run, "T2")());
    expect(run.state().stages["T2"]).toMatchObject({ round: 2, role: "fix", why: "the game cannot be played through: the shop: a player cannot get past it (see it: pnpm yard playable --game probe)" });
    expect(git(run.lanes.repo, ["ls-tree", "-r", "--name-only", "main", "yard/games/probe"])).not.toContain("broken.json");
    expect(JSON.parse(readFileSync(join(run.dir, "results/T2/r1/playable.json"), "utf8"))).toMatchObject({ findings: [{ kind: "crash", where: "the shop" }] });
    const brief = readFileSync(join(run.dir, "briefs/T2/r2/p0/revise.md"), "utf8");
    expect(brief).toContain("`run/results/T2/r1/playable.json`");
    await stepUntil(run, landed(run, "T2", 2));
  });

  // A key in the repository's history is public for good: it is refused before it is a commit.
  it("a key in the round's work: it becomes no commit, and the fix round is told where it is and never what it is", async () => {
    const token = `ghp_${"a1B2".repeat(9)}`;
    const path = "yard/games/probe/content/conf.ts";
    const run = dry("a key in the work", { work: { "T2:1": { lane: { [path]: `export const key = "${token}";\n` } }, "T2:2": { lane: { [path]: null } } } });
    await stepUntil(run, () => rounds(run, "T2").length > 0 || landed(run, "T2")());
    const t2 = run.state().stages["T2"]!;
    expect([t2.round, t2.role]).toEqual([2, "fix"]);
    expect(t2.why).toMatch(/^its work holds what a public repository must not: yard\/games\/probe\/content\/conf\.ts:1 /);
    await stepUntil(run, landed(run, "T2", 2));
    expect(git(run.lanes.repo, ["log", "--all", "--oneline", "-S", token])).toBe("");
    for (const f of ["journal.jsonl", "state.json", "results/T2/r1/stage-end.log"]) expect(readFileSync(join(run.dir, f), "utf8"), f).not.toContain(token);
  });

  // Regression (the gates verifier, 2026-12-21): both commits, the key in the first, were pushed.
  it("a key an agent committed by hand: a fix round, and once the work is without it, it lands with no commit that held it", async () => {
    const token = `ghp_${"a1B2".repeat(9)}`;
    const path = "yard/games/probe/content/conf.ts";
    const run = dry("a key an agent committed", { work: { "T4:2": { lane: { [path]: "export const key = null;\n" } } } });
    standAt(run, "T4");
    await run.advance();
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T4" });
    write(lane, path, `export const key = "${token}";\n`);
    git(lane, ["add", "-A"]);
    git(lane, ["commit", "-qm", "an agent's own commit"]);
    await stepUntil(run, () => rounds(run, "T4").length > 0 || landed(run, "T4")());
    expect(run.state().stages["T4"]).toMatchObject({ round: 2, role: "fix" });
    await stepUntil(run, landed(run, "T4", 2));
    expect(git(run.lanes.remote, ["show", `main:${path}`])).toBe("export const key = null;\n");
    expect(git(run.lanes.remote, ["log", "--all", "--oneline", "-S", token])).toBe("");
  });

  it("what a check of private things finds: a fix round, and the commit that held it never reaches the remote", async () => {
    const path = "yard/games/probe/content/credits.md";
    const account = "/Users/somebody/pictures";
    const run = dry("an account's folder", { checks: [{ id: "art.scripted-paths", cls: "gate", stage: "T4", side: "private" }], verdicts: { "art.scripted-paths": { "1": { state: "fail", evidence: "the credits name an account's folder" } } }, work: { "T4:1": { lane: { [path]: `from ${account}\n` } }, "T4:2": { lane: { [path]: "from the art run\n" } } } });
    standAt(run, "T4");
    await stepUntil(run, landed(run, "T4", 2));
    expect(rounds(run, "T4")).toHaveLength(1);
    expect(git(run.lanes.remote, ["show", `main:${path}`])).toBe("from the art run\n");
    expect(git(run.lanes.remote, ["log", "--all", "--oneline", "-S", account])).toBe("");
  });

  it("the machine alone, when the test was not answered: no round, and the end is asked again by itself once its gap has passed", async () => {
    const run = dry("no browser");
    await stepUntil(run, landed(run, "T1"));
    run.lanes.playable("machine");
    await stepUntil(run, () => run.state().stages["T2"]!.hold !== null || landed(run, "T2")());
    expect((await run.advance()).lines.find((l) => l.startsWith("T2's end was not answered"))).toMatch(/machine\.playable: .*the browser did not start.*asks it again by itself from /);
    run.lanes.playable("pass");
    expect(landed(run, "T2")()).toBe(false);
    run.hours += 1;
    await run.advance();
    expect(landed(run, "T2")()).toBe(true);
    expect(rounds(run, "T2")).toEqual([]);
  });
});

describe("a landing and the site", () => {
  it("is ready to host at once, with what to settle first; a reading that finds it unplayable says do not host and opens a fix round", async () => {
    const reading = later();
    const run = dry("hosting", {
      checks: [
        { id: "fights.scripted-ends", cls: "gate", stage: "T2", side: "unplayable" },
        { id: "audio.scripted-licences", cls: "gate", stage: "T2", side: "hosting" },
      ],
      verdicts: { "fights.scripted-ends": { "1": { state: "fail", evidence: "the pen and the frog never end" } }, "audio.scripted-licences": { "*": { state: "fail", evidence: "one track names no licence" } } },
      read: async (a) => (a.stage === "T2" && a.round === 1 ? reading.read(a) : readHere(a)),
    });
    withClient(run);
    expect((await run.advance()).lines.some((l) => /host/.test(l))).toBe(false);
    await stepUntil(run, landed(run, "T2"));
    const at = String(ofKind(run.journal(), "merge").find((r) => r.stage === "T2")!["commit"]).slice(0, 12);
    const host = (o: { readonly lines: readonly string[] }) => o.lines.filter((l) => /host/.test(l));
    expect(host(await run.advance())).toEqual([`ready to host: probe at ${at} (T2 round 1). It builds and plays through. Its reading runs on.`]);

    await reading.finish(run, "T2");
    const out = await run.advance();
    expect(host(out)).toEqual([`do not host: probe at ${at}: the rules or a page throw: the pen and the frog never end. Keep the pin before it; T2 round 2 mends it.`]);
    expect(run.state().stages["T2"]).toMatchObject({ round: 2, role: "fix" });
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain(`Do not host what landed since: probe at ${at}`);

    await stepUntil(run, landed(run, "T2", 2));
    const next = String(ofKind(run.journal(), "merge").find((r) => r.stage === "T2" && r.round === 2)!["commit"]);
    expect(host(await run.advance())[0]).toBe(`ready to host: probe at ${next.slice(0, 12)} (T2 round 2). It builds and plays through. Settle first: audio.scripted-licences: one track names no licence.`);
    // Hosted: the pin holds the commit, and the line is said no more.
    write(run.lanes.repo, "yard/games/probe/release.json", JSON.stringify({ commit: next, yes: { said: "put it up", at: run.now() }, moved: run.now() }));
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the pin"]);
    expect(host(await run.advance())).toEqual([]);
  });
});

describe("a reading alongside the run", () => {
  it("runs in the background while the next stage launches; what it found is filed, with its commit, at the first advance after it ends", async () => {
    const run = dry("a real reading", { read: "alongside", verdicts: { "dry.t1": { "*": { state: "fail", evidence: "a claim with no tag" } } } });
    run.lanes.loop("wait 4000");
    // The advance that lands T1 launches T2 beside the reading.
    let out = await run.advance();
    for (let i = 0; i < 12 && !landed(run, "T1")(); i++) out = (await step(run, () => undefined, landed(run, "T1"))).out;
    const said = out.lines.find((l) => l.includes("runs alongside"))!;
    expect(said).toMatch(/^T1's reading of round 1 at \w{12} runs alongside \(process \d+, since .*\); what it finds is filed at the first advance after\. .*pnpm yard wait/);
    expect(out.launches.map((l) => l.stage)).toContain("T2");
    expect(openFound(run.state())).toEqual([]);
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain("## Running alongside");

    const plan = readJobPlan(readingPlanFile(run.dir, "T1", 1))!;
    for (let i = 0; i < 900 && jobAlive(plan); i++) await new Promise((r) => setTimeout(r, 200));
    expect(jobAlive(plan)).toBe(false);
    await run.advance();
    const commit = run.state().stages["T1"]!.merged;
    expect(openFound(run.state())).toMatchObject([{ id: "dry.t1", kind: "rule", stage: "T1", round: 1, commit }]);
    expect(run.state().readings).toEqual([]);
    expect(rounds(run, "T1")).toEqual([]);
    expect((await run.advance()).lines.some((l) => l.includes("runs alongside"))).toBe(false);
  });

  it("whose process dies is started again twice, then said to be not read, and holds nothing", async () => {
    const run = dry("a reading that dies", { read: async () => undefined });
    await stepUntil(run, landed(run, "T1"));
    await run.advance();
    expect(openFound(run.state()).filter((f) => f.stage === "T1").map((f) => [f.id, f.kind, f.to])).toEqual([["reading:loops", "not read", null], ["reading:checks", "not read", null], ["reading:measures", "not read", null]]);
    expect(ofKind(run.journal(), "reading").filter((r) => r.stage === "T1" && /^reading\|/.test(r.key))).toHaveLength(3);
    expect(run.state().stages["T1"]).toMatchObject({ status: "done", round: 1 });
  });
});

describe("the tuning and getting-good loops (2.5)", () => {
  it("a tuning round lands before its bands are read, and the next opens on what its own reading found", async () => {
    const reading = later();
    const run = dry("a tuning round", { read: reading.read, verdicts: { "dry.a6-band": { "1": { state: "fail", value: 10, interval: [8, 12] } } } });
    standAt(run, "A6");
    await stepUntil(run, landed(run, "A6"));
    expect(run.state().stages["A6"]).toMatchObject({ status: "gating", round: 1, hold: READING_HOLD });
    expect((await run.advance()).lines).toContain("A6 round 1 has landed and waits on its own reading, which says whether another round follows.");
    await reading.finish(run, "A6");
    await run.advance();
    expect(run.state().stages["A6"]).toMatchObject({ round: 2, role: "tune", why: "bands open: dry.a6-band 15 out" });
    // Nobody else is told while the loop goes on.
    expect(readLateNotes(run.dir)).toEqual([]);
  });

  // Delve!'s reference level was closed on cards nobody plays (content.fire-census), and its tuning ran with it closed.
  it("a failing check that is no certificate does not send the player round, nor close the reference level", async () => {
    const run = dry("a card nobody plays", { checks: [{ id: "content.scripted-census", cls: "gate", stage: "A5" }], verdicts: { "content.scripted-census": { "*": { state: "fail", evidence: "a card nobody plays" } } } });
    standAt(run, "A5");
    await stepUntil(run, () => run.state().stages["A5"]!.status === "done" || run.state().stages["A5"]!.round > 1);
    expect(run.state().stages["A5"]).toMatchObject({ status: "done", round: 1, outcome: "listed" });
    expect(run.state().trust.closed).toBe(false);
  });
});

describe("the mechanic's contract, read as its stage lands (LN381)", () => {
  // The lane is free once a stage has landed, and the contract was read there: advance threw after the merge, and at
  // every later run.
  it("the mechanic in text lands while the slice is at work, which then owes a following round", async () => {
    const run = dry("a contract", {});
    const contract = (promise: string) => `console.log(JSON.stringify({ stamp: ${JSON.stringify(promise)}, parts: { promises: [${JSON.stringify(promise)}], mechanics: null, modules: {} } }));\n`;
    write(run.lanes.repo, "yard/harness/jobs/contract.ts", contract("the pen holds two"));
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in contract"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);
    standAt(run, "T4", (s) => Object.assign(s.stages["T7"]!, { status: "running", round: 1, started: run.now(), run: "wf_out", contract: { stamp: "before", parts: { promises: ["the pen holds one"], mechanics: null, modules: {} } } }));
    await stepUntil(run, landed(run, "T4"));
    expect(run.state().stages["T4"]!.status).toBe("done");
    expect(run.state().stages["T7"]).toMatchObject({ status: "running", round: 1, run: "wf_out" });
    expect(run.state().stages["T7"]!.follow?.why.join(" ")).toContain("T4 round 1");
    await run.advance();
  });
});
