// The owner's "this is wrong, go back" (`yard back`, DESIGN 1.4), proved on a fixture run. `yard new` starts the game in
// a scratch repository with a bare remote and the game's own lanes, its runs folder in that repository; `advance` runs every
// stage in its lane; each workflow is the real shape script in the stub runtime (brief/test/runtime.ts), with stub agents
// that do what a brief says about the lane and the late notes; the checks are the dry run's scripted registry. No agent
// and no model call runs. From intake through the first stop; then the owner's words go in (`yard note apply`), which
// says they bear on stages already done; `yard back` sends the run back to the story and the style, keeping the
// mechanic; and the run is driven to the first stop again.
//
// What it shows: each moved stage's next brief, the order they launch in, the mechanic stage following without fresh
// drafts, the story and the style drawn fresh, the stop reached again, and the second `yard back` doing nothing.
// `YARD_BACK_REPORT=<file>` writes what it saw there, for a person to read.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type AdvanceOptions, type AdvanceOut, type Launch, advance as advanceRun } from "../../cmd/advance.ts";
import { main as backMain } from "../../cmd/back.ts";
import { newGame } from "../../cmd/new.ts";
import { main as noteMain } from "../../cmd/note.ts";
import { readLateNotes } from "../../brief/late-notes.ts";
import { recordedJudge } from "../../intake/judge.ts";
import type { Reading } from "../../intake/types.ts";
import { GiB, testVolume } from "../../run/disk.ts";
import { readDecisions } from "../../run/decisions.ts";
import { readJournal } from "../../run/journal.ts";
import { readState } from "../../run/state.ts";
import { whereStage } from "../../run/stage.ts";
import { type Call, StubClaude, briefOf } from "../../brief/test/runtime.ts";
import { readHere } from "../dryrun/read-here.ts";
import { scriptedHarness } from "../dryrun/registry.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";
import { laneRepo, workInLane } from "./repo.ts";

const GAME = "probe";
const THEME = "A lantern-lit mine where a miner digs toward a buried sun.";
const START = Date.parse("2026-12-07T00:00:00.000Z");
const at = (h: number): string => new Date(START + h * 3_600_000).toISOString();

const root = mkdtempSync(join(tmpdir(), "yard-back-"));
const stub = new StubClaude(join(root, "home"));
const harness = scriptedHarness();
const lanes = laneRepo({ sparse: GAME });
const runs = join(lanes.repo, "yard", "runs");
const dir = join(runs, GAME);
const worker = join(root, "poteto-mode");
let hours = 0;
/** Every launch, in order, with the seats its workflow ran. */
const launched: { readonly at: number; readonly stage: string; readonly round: number; readonly part: number; readonly work: string; readonly role: string; readonly seats: readonly string[] }[] = [];
const report: string[] = [];

afterAll(() => {
  harness.remove();
  lanes.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
  rmSync(root, { recursive: true, force: true });
});

async function quiet<T>(f: () => Promise<T>): Promise<{ readonly value: T; readonly out: string }> {
  const out: string[] = [];
  const { log, error } = console;
  console.log = (...a: unknown[]) => void out.push(a.join(" "));
  console.error = console.log;
  try {
    return { value: await f(), out: out.join("\n") };
  } finally {
    console.log = log;
    console.error = error;
  }
}

const options = (extra: Partial<AdvanceOptions> = {}): AdvanceOptions => ({ game: GAME, runs, repo: lanes.repo, harness: harness.dir, claude: stub.projects, now: at(hours), workers: 1, launched: [], resume: null, sent: [], blindDir: join(root, "blind"), read: readHere, ...extra });
const advance = (extra: Partial<AdvanceOptions> = {}): Promise<AdvanceOut> => advanceRun(options(extra));
const workflowOf = (l: Launch) => (l.line as { workflow: { scriptPath: string; args: Record<string, unknown> } }).workflow;
const seatOf = (c: Call): string => c.label.split(":").slice(1).join(":");

/** A stub agent: it writes the round's file in the stage's lane, as its brief says, and lists every late-note row. */
function agent(c: Call): unknown {
  if (c.label.startsWith("probe:")) return "ok";
  if (!existsSync(briefOf(c))) throw new Error(`no brief at ${briefOf(c)}`);
  const m = /^(\w+)\.r(\d+)\.p(\d+):/.exec(c.label)!;
  workInLane(lanes.repo, GAME, m[1]!, Number(m[2]), Number(m[3]));
  const late_notes = readLateNotes(dir).map((r) => ({ id: r.id, status: "taken", how: `${seatOf(c)} read it` }));
  return { report: `results/${seatOf(c)}.md`, late_notes, found: [], open: [], left: [] };
}

/** A workflow launched and left out: its agents have begun writing in the lane, and it has not returned. */
let held: Launch | null = null;

/** Lets the held workflow return, under the id it was launched with, as its end would (LN384: it is read). */
async function release(): Promise<void> {
  const l = held!;
  const wf = workflowOf(l);
  await stub.run(wf.scriptPath, wf.args, agent, { runId: `wf_held-${l.stage}-r${l.round}` });
  held = null;
}

/**
 * One turn of the session: advance, launch each line, record the launches, let the work return. A launch of `hold`
 * is recorded and its agents' first file written in the lane, but its workflow does not return (`held`).
 */
async function turn(hold?: string): Promise<AdvanceOut> {
  const out = await advance();
  if (out.standing !== "launches printed") return out;
  const pairs: [string, string][] = [];
  const work: (() => Promise<void>)[] = [];
  for (const l of out.launches) {
    if (l.work === "job" || l.work === "session") {
      if (l.work === "job") {
        pairs.push([l.stage, "job"]);
        workInLane(lanes.repo, GAME, l.stage, l.round, l.part);
      }
      work.push(async () => {
        const file = join(dir, "results", l.stage, `r${l.round}`, `p${l.part}.json`);
        mkdirSync(join(file, ".."), { recursive: true });
        writeFileSync(file, "{}");
      });
      launched.push({ at: hours, stage: l.stage, round: l.round, part: l.part, work: l.work, role: l.role, seats: [] });
      continue;
    }
    // A run left out has an id of its own, one a round (advance reads a run id it has seen as a launch recorded twice):
  // the stub runtime numbers only the runs it starts.
    const id = l.stage === hold ? `wf_held-${l.stage}-r${l.round}` : stub.nextRunId();
    pairs.push([l.stage, id]);
    if (l.stage === hold) {
      held = l;
      work.push(async () => void workInLane(lanes.repo, GAME, l.stage, l.round, l.part, "the round in flight, not committed\n"));
      launched.push({ at: hours, stage: l.stage, round: l.round, part: l.part, work: l.work, role: l.role, seats: ["(out when the run went back)"] });
      continue;
    }
    const entry = { at: hours, stage: l.stage, round: l.round, part: l.part, work: l.work, role: l.role, seats: [] as string[] };
    launched.push(entry);
    const wf = workflowOf(l);
    work.push(async () => {
      const ran = await stub.run(wf.scriptPath, wf.args, agent);
      entry.seats.push(...ran.labels.filter((x) => !x.startsWith("probe:")).map((x) => x.split(":").slice(1).join(":")));
    });
  }
  // Workflows go out one at a time on the stub's clock; the next start's id is known before it runs.
  for (let i = 0; i < pairs.length; i++) {
    await advance({ launched: [pairs[i]!] });
    await work[i]!();
  }
  hours += 1;
  return out;
}

/** Turns of the session until the run waits at a stop. */
async function toStop(max = 60): Promise<AdvanceOut> {
  for (let i = 0; i < max; i++) {
    const out = await turn();
    if (out.standing === "at a stop" || out.standing === "halted" || out.standing === "finished") return out;
    if (out.standing === "waiting" && out.launches.length === 0) throw new Error(`waiting with nothing out at ${at(hours)}: ${out.lines.join(" | ")}`);
  }
  throw new Error("no stop reached");
}

const OWNER = "Also I thought this would be more of a block world. I expected the sandbox, less of you're underground chasing down the sun. It's like a decent roguelike.";
const READING: Reading = {
  restate: ["The game should be the block-world sandbox itself, with figures built of cubes; the buried-sun tale goes.", "The mechanic stands: it plays as a decent roguelike."],
  remarks: [
    { quote: "I thought this would be more of a block world. I expected the sandbox, less of you're underground chasing down the sun.", rule: "The theme and the look are redone as a block-world sandbox; the buried-sun tale goes.", mark: "instruction", why: "a flat sentence about what the game is", name: "block-world", gate: null, alone: "the theme of this game", instances: [], stages: ["T2", "T6"], conflicts: [] },
    { quote: "It's like a decent roguelike.", rule: "The mechanic stands as it is.", mark: "verdict", why: "a verdict on the build he played", name: "mechanic-stands", gate: null, alone: "a verdict on this game's build", instances: [], stages: ["T3"], conflicts: [] },
  ],
};

beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  writeFileSync(join(root, "script.json"), "{}");
  harness.write("intake/carry.json", "{\n}\n");
  Object.assign(process.env, { YARD_WORKER_MD: worker, YARD_DRYRUN_STATE: join(dir, "state.json"), YARD_DRYRUN_SCRIPT: join(root, "script.json") });
  // The run folder lives in the repository, as `yard new` keeps it: the scratch trunk's ignore line for it goes.
  writeFileSync(join(lanes.repo, ".gitignore"), "");
  git(lanes.repo, ["commit", "-qam", "runs are tracked"]);
  // Git LFS for the art lines `yard new` proves with a test picture, as on a machine with `git lfs install`.
  for (const [k, v] of [["filter.lfs.clean", "git-lfs clean -- %f"], ["filter.lfs.smudge", "git-lfs smudge -- %f"], ["filter.lfs.process", "git-lfs filter-process"], ["filter.lfs.required", "true"]]) git(lanes.repo, ["config", k!, v!]);
  const said: string[] = [];
  const code = await newGame({
    sentence: THEME,
    id: GAME,
    title: "Probe",
    stops: [1, 2, 3],
    message: THEME,
    judge: recordedJudge("test", [[THEME, { restate: ["A mine toward a buried sun."], remarks: [{ quote: THEME, rule: "The game's theme is a miner digging toward a buried sun.", mark: "example", why: "a theme sentence", name: "mine-theme", gate: null, alone: "the theme of this game", instances: [], stages: ["T2"], conflicts: [] }] }]]),
    repo: lanes.repo,
    runs,
    harness: harness.dir,
    inbox: join(root, "inbox", GAME),
    lanes: join(lanes.root, "lanes"),
    trunk: "main",
    now: at(0),
    workers: 1,
    skipLoop: true,
    volume: testVolume(root, 100 * GiB),
    prove: async () => [
      { what: "the pack compiles", ok: true, evidence: "a stand-in" },
      { what: "the pack plays in the text game", ok: true, evidence: "a stand-in" },
    ],
    say: (l) => void said.push(l),
  });
  if (code !== 0) throw new Error(`yard new: ${said.join("\n")}`);
  report.push("## yard new", "", ...said.map((l) => `    ${l}`), "");
}, 120_000);

describe.skipIf(spawnSync("git", ["lfs", "version"]).status !== 0)("the owner sends a fixture run back to the story, keeping the mechanic", () => {
  it("yard new, then intake through the first stop", async () => {
    const out = await toStop();
    expect(out.standing).toBe("at a stop");
    const s = readState(dir);
    expect(s.stops["1"].reached).not.toBeNull();
    for (const id of ["T0", "T1", "T2", "T6", "T3", "T4", "T5", "T7", "T8"]) expect(s.stages[id]!.status, id).toBe("done");
    expect(launched.filter((l) => l.stage === "T3").map((l) => l.seats.filter((x) => x.startsWith("draft:")).length)).toEqual([5]);
    report.push("## Through the first stop", "", ...launched.map((l) => `    ${l.stage} r${l.round} p${l.part} ${l.work} (${l.role})${l.seats.length ? `: ${l.seats.join(", ")}` : ""}`), "");
  });

  let rows: string[] = [];
  it("intake: the owner's words go in, and it says they bear on stages already done and how the run goes back", async () => {
    const message = join(root, "message.txt");
    const reading = join(root, "reading.json");
    writeFileSync(message, OWNER);
    writeFileSync(reading, JSON.stringify(READING));
    const r = await quiet(() => noteMain(["apply", "--game", GAME, "--runs", runs, "--ledger", join(harness.dir, "ledger", "rows.json"), "--carry", join(harness.dir, "intake", "carry.json"), "--inbox", join(root, "inbox"), "--message", message, "--reading", reading, "--now", at(hours)]));
    expect(r.value, r.out).toBe(0);
    rows = readLateNotes(dir).filter((x) => x.at === at(hours)).map((x) => x.id);
    expect(rows).toHaveLength(2);
    // The kept instruction on T2 and T6 and the verdict on T3: done stages, the earliest, and the one command.
    expect(r.out).toContain(`bear on stages already done: T2, T6, T3. The earliest is T2.`);
    expect(r.out).toContain(`pnpm yard back --game ${GAME} --to T2,T6,T3 --note ${rows[0]} --note ${rows[1]}`);
    report.push("## Intake", "", ...r.out.split("\n").map((l) => `    ${l}`), "");
  });

  let before: ReturnType<typeof readState>;
  it("yard back --dry prints what it would do, stage by stage, and writes nothing", async () => {
    before = readState(dir);
    const r = await quiet(() => backMain(["--game", GAME, "--runs", runs, "--repo", lanes.repo, "--to", "T2,T6,T3", "--keep", "T3", "--note", rows.join(","), "--stands", "the intro's length", "--dry", "--now", at(hours)]));
    expect(r.value, r.out).toBe(0);
    expect(readFileSync(join(dir, "state.json"), "utf8")).toBe(JSON.stringify(before, null, 2) + "\n");
    const lines = r.out.split("\n");
    expect(lines[0]).toBe(`Back to T2, T6 on the owner's words (${rows.join(", ")}), keeping T3:`);
    expect(lines.find((l) => l.trim().startsWith("T2 "))).toMatch(/again: round \d+ replaces round \d+ \(done\)\. A new round of the whole stage, drafted fresh/);
    expect(lines.find((l) => l.trim().startsWith("T3 "))).toMatch(/following, kept: .*no drafts: its synthesis seat revises the standing synthesis/);
    expect(lines.find((l) => l.trim().startsWith("T8 "))).toContain("Stop 1 is reached again.");
    // The slice needs the mechanic in text and the style, not the probes (LN381): the two launch side by side.
    expect(r.out).toContain("Launch order, as the graph's needs say: T2; then T6; then T3; then T4; then T5 and T7; then T8.");
    report.push("## yard back --dry", "", ...lines.map((l) => `    ${l}`), "");
  });

  it("yard back sends it back; the journal and decisions say who and why; run twice, the second does nothing", async () => {
    const args = ["--game", GAME, "--runs", runs, "--repo", lanes.repo, "--to", "T2,T6,T3", "--keep", "T3", "--note", rows.join(","), "--stands", "the intro's length", "--now", at(hours)];
    const r = await quiet(() => backMain(args));
    expect(r.value, r.out).toBe(0);
    const s = readState(dir);
    expect(["T2", "T6"].map((id) => [id, s.stages[id]!.role, s.stages[id]!.round])).toEqual([["T2", "again", before.stages["T2"]!.round + 1], ["T6", "again", before.stages["T6"]!.round + 1]]);
    for (const id of ["T3", "T4", "T5", "T7", "T8"]) expect([id, s.stages[id]!.role, s.stages[id]!.status]).toEqual([id, "following", "pending"]);
    expect(s.stops["1"]).toMatchObject({ reached: null, left: null, visits: 1 });
    // A stage not yet run is left as it is: held by the stop.
    expect(s.stages["A1"]!.round).toBe(1);
    const row = readJournal(dir).find((x) => x.event === "step-back" && x["by"] === "the owner")!;
    expect(row).toMatchObject({ to: ["T2", "T6"], keep: ["T3"], notes: rows, stands: ["the intro's length"] });
    expect(readDecisions(dir).some((d) => d.what.startsWith(`The owner sent the run back to T2, T6 on his words (${rows.join(", ")}); T3 kept`))).toBe(true);
    const again = await quiet(() => backMain(args));
    expect(again.out).toMatch(/^Already sent back on these words/);
    expect(readFileSync(join(dir, "state.json"), "utf8")).toBe(JSON.stringify(s, null, 2) + "\n");
    report.push("## yard back", "", ...r.out.split("\n").map((l) => `    ${l}`), "", "Run again:", "", `    ${again.out}`, "");
  });

  it("the moved stages launch in the graph's order; the story and the style draw fresh; the mechanic follows and does not redraw", async () => {
    const from = launched.length;
    const out = await toStop();
    expect(out.standing).toBe("at a stop");
    const after = launched.slice(from);
    // T8 is the stop page, which advance writes itself: its round's page row follows T7's merge.
    expect([...new Set(after.map((l) => l.stage))]).toEqual(["T2", "T6", "T3", "T4", "T5", "T7"]);
    const j = readJournal(dir);
    const page = j.findIndex((x) => x.event === "page" && x.stage === "T8" && x.round === 2);
    expect(page).toBeGreaterThan(j.findIndex((x) => x.event === "merge" && x.stage === "T7" && x["outcome"] !== undefined && Number(x.round) > 1));
    expect(after.every((l, i) => i === 0 || l.at >= after[i - 1]!.at)).toBe(true);
    const seats = (id: string) => after.filter((l) => l.stage === id).flatMap((l) => l.seats);
    expect(seats("T2").filter((x) => x.startsWith("draft:"))).toHaveLength(5);
    expect(seats("T6").some((x) => x.startsWith("draft:"))).toBe(true);
    expect(seats("T3")).toEqual(["synthesis:revise", "referee:critic-rows", "referee:critic-buildable", "referee:critic-bold", "referee:referee"]);
    expect(after.filter((l) => l.stage === "T3").map((l) => l.role)).toEqual(["following"]);
    const s = readState(dir);
    expect(s.stops["1"].visits).toBe(2);
    // The stop's page, written again, says the run was sent back and how a "go back" is taken.
    const html = readFileSync(join(dir, "stops", "1", "index.html"), "utf8");
    expect(html).toContain(`back to <b>T2, T6</b> on your words (<code>${rows.join(", ")}</code>), keeping T3. They were done again; T3, T4, T5, T7, T8 followed on what changed.`);
    report.push("## After yard back, to the first stop again", "", ...after.map((l) => `    ${l.stage} r${l.round} p${l.part} ${l.work} (${l.role})${l.seats.length ? `: ${l.seats.join(", ")}` : ""}`), "");
  });

  it("each moved stage's brief says why its round runs", () => {
    const s = readState(dir);
    const sent = readJournal(dir).find((x) => x.event === "step-back" && x["by"] === "the owner")!["stages"] as { id: string; round: number }[];
    const brief = (id: string, name: string) => readFileSync(join(dir, "briefs", id, `r${sent.find((b) => b.id === id)!.round}`, "p0", `${name}.md`), "utf8");
    const t2 = brief("T2", "draft-1");
    expect(t2).toContain("## Sent back: this stage is done again");
    expect(t2).toContain(`\`${rows[0]}\`: "I thought this would be more of a block world.`);
    expect(t2).toMatch(/What this round replaces: this stage's last result, `run\/results\/T2\/r\d+\/`/);
    expect(t2).toContain("- the intro's length");
    expect(t2).toContain("- the result of `T3` (mechanic): his words keep it, and it only follows.");
    const t3 = brief("T3", "revise");
    expect(t3).toContain("## Sent back: this stage follows");
    expect(t3).toMatch(/- `T2` \(story, cast and world\), done again: its last result was `run\/results\/T2\/r\d+\/`; its new one is `run\/results\/T2\/r\d+\/`\./);
    expect(t3).toContain("Your last result stands as your base");
    expect(t3).toContain("The owner's words keep this stage's result: it stands.");
    expect(t3).toContain("No drafts are drawn: the synthesis seat revises the standing synthesis");
    expect(t3).toContain("## The mechanic, revised");
    const critic = brief("T3", "critic-rows");
    expect(critic).toContain("## The mechanic, judged");
    expect(critic).toContain("There are no drafts this round");
    // A following round of a build mends its own last result with the fix seats (LN384): no architect draws it anew.
    const t7 = brief("T7", "fix");
    expect(t7).toContain("## Sent back: this stage follows");
    expect(t7).toMatch(/- `T6` \(style\), done again/);
    report.push("## The briefs", "");
    for (const [id, name, text] of [["T2", "draft-1", t2], ["T3", "revise", t3], ["T3", "critic-rows", critic], ["T7", "fix", t7]] as const) {
      const part = text.slice(text.indexOf("## Sent back"), text.indexOf("## Inputs"));
      report.push(`### ${id} ${name}`, "", ...part.trim().split("\n").map((l) => `    ${l}`), "");
    }
    expect(s.stages["T3"]!.status).toBe("done");
  });

  // LN384 (2026-12-15): no build is thrown away. Sent back to the mechanic while the slice builds, the slice only follows:
  // its round goes on, its result is read and it lands, and its next round follows the mechanic.
  it("a stage caught running that only follows keeps its round: its result is read, it merges, and its next round follows", async () => {
    // A kept word of the owner's placed on a stage already done: `yard note` says so too.
    // Sent back to the mechanic: a send-back to the probes no longer moves the slice, which follows the core mechanic and
    // not the tuning (LN381, 2026-12-14).
    const said = await quiet(() => noteMain(["--game", GAME, "--runs", runs, "--now", at(hours), "--by", "owner", "--mark", "instruction", "--binding", "kept", "--placed", "T3", "--quote", "the mechanic asks the wrong question", "The mechanic is read again on the block world."]));
    const first = readLateNotes(dir).at(-1)!.id;
    expect(said.out).toContain(`${first} (instruction, kept) bears on stages already done: T3. The earliest is T3.`);
    expect((await quiet(() => backMain(["--game", GAME, "--runs", runs, "--repo", lanes.repo, "--to", "T3", "--note", first, "--now", at(hours)]))).value).toBe(0);
    // The session launches the slice's workflow; its agents have begun in the lane when the owner speaks again.
    for (let i = 0; i < 10 && held === null; i++) await turn("T7");
    const caught = held as Launch | null;
    expect(caught?.stage).toBe("T7");
    const lane = whereStage({ repo: lanes.repo, game: GAME, stage: "T7" });
    const path = `yard/games/${GAME}/art/T7-r${caught!.round}-p${caught!.part}.md`;
    expect(git(lane, ["status", "--porcelain"])).toContain(path);
    await quiet(() => noteMain(["--game", GAME, "--runs", runs, "--now", at(hours), "--by", "owner", "--mark", "instruction", "--binding", "kept", "--placed", "T3", "The mechanic is read again, once more."]));
    const second = readLateNotes(dir).at(-1)!.id;
    const r = await quiet(() => backMain(["--game", GAME, "--runs", runs, "--repo", lanes.repo, "--to", "T3", "--note", second, "--now", at(hours)]));
    expect(r.out).toMatch(new RegExp(`T7 +the slice: following: round ${caught!.round + 1} builds on round ${caught!.round} \\(running\\)\\..* It is running: its round goes on, its result is read and it lands, and the round it opens next follows\\.`));
    // Nothing of its round is committed from outside, set aside or marked unread: its agents are still at work.
    expect(readJournal(dir).filter((x) => x.key.startsWith(`back-checkpoint|T7|`) || x.key === `orphan|T7|r${caught!.round}`)).toEqual([]);
    expect(readJournal(dir).filter((x) => /will not be read/.test(String(x["what"] ?? "")))).toEqual([]);
    expect(git(lane, ["status", "--porcelain"])).toContain(path);
    expect(readState(dir).stages["T7"]).toMatchObject({ status: "running", round: caught!.round, run: `wf_held-T7-r${caught!.round}` });
    report.push("## A stage caught running", "", ...r.out.split("\n").map((l) => `    ${l}`), "");
    // Its workflow returns: it is read, it lands, and its next round follows the mechanic.
    await release();
    const out = await toStop();
    expect(out.standing).toBe("at a stop");
    const j = readJournal(dir);
    expect(j.some((x) => x.event === "result" && x.stage === "T7" && x.round === caught!.round && x["part"] === 0)).toBe(true);
    expect(j.some((x) => x.event === "merge" && x.stage === "T7" && x.round === caught!.round)).toBe(true);
    // The trunk holds what that round's workflow left in the lane, its build read and merged, not thrown away.
    expect(git(lanes.repo, ["show", `main:${path}`])).toBe(`T7 round ${caught!.round} part 0\n`);
    expect(readState(dir).stages["T7"]).toMatchObject({ status: "done", round: caught!.round + 1, role: "following" });
    if (process.env["YARD_BACK_REPORT"]) writeFileSync(process.env["YARD_BACK_REPORT"], report.join("\n"));
  });

// The HK check (2026-12-09), under LN384 (2026-12-15): the slice at work in the graphics lane when the owner sends the
// run back to the style, which works in that same lane. The slice only follows, so its round goes on and keeps its lane;
// the style waits for the lane, then takes it; the slice's round merges, its next round follows the style, and the trunk
// holds what the round in flight wrote.
  it("a stage at work in the lane of the stage sent back keeps it until its round ends; the style waits, then takes it", async () => {
    await quiet(() => noteMain(["--game", GAME, "--runs", runs, "--now", at(hours), "--by", "owner", "--mark", "instruction", "--binding", "kept", "--placed", "T3", "The mechanic is read again a third time."]));
    expect((await quiet(() => backMain(["--game", GAME, "--runs", runs, "--repo", lanes.repo, "--to", "T3", "--note", readLateNotes(dir).at(-1)!.id, "--now", at(hours)]))).value).toBe(0);
    for (let i = 0; i < 10 && held === null; i++) await turn("T7");
    const caught = held as Launch | null;
    expect(caught?.stage).toBe("T7");
    const path = `yard/games/${GAME}/art/T7-r${caught!.round}-p${caught!.part}.md`;
    const t6 = readState(dir).stages["T6"]!.round;
    await quiet(() => noteMain(["--game", GAME, "--runs", runs, "--now", at(hours), "--by", "owner", "--mark", "complaint", "--binding", "kept", "--placed", "T6", "--quote", "the figures should be chunkier", "The figures are chunkier."]));
    const r = await quiet(() => backMain(["--game", GAME, "--runs", runs, "--repo", lanes.repo, "--to", "T6", "--note", readLateNotes(dir).at(-1)!.id, "--now", at(hours)]));
    expect(r.value).toBe(0);
    report.push("## A stage at work in the lane of the stage sent back", "", ...r.out.split("\n").map((l) => `    ${l}`), "");
    expect(r.out).toMatch(/T7 +the slice: following: .* It is running: its round goes on/);
    // The style waits for the slice's round to end before it takes the lane.
    const waits = await turn();
    expect(waits.launches.some((l) => l.stage === "T6")).toBe(false);
    expect(readState(dir).stages["T6"]!.hold).toBe("lane graphics (T7)");
    await release();
    const out = await toStop();
    expect(out.standing).toBe("at a stop");
    expect(readState(dir).stages["T6"]).toMatchObject({ status: "done", round: t6 + 1, role: "again" });
    expect(readState(dir).stages["T7"]).toMatchObject({ status: "done", round: caught!.round + 1, role: "following" });
    expect(git(lanes.repo, ["show", `main:${path}`])).toBe(`T7 round ${caught!.round} part 0\n`);
  });
});
