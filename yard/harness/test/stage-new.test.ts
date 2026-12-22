// BUILD.md Y1: `yard stage-new` on a toy repository in the OS temp folder, with the machine's Git LFS, a made-up volume, a
// recorded reading and stand-in proofs (the real proofs, `tsc`, the text game and `pnpm game`, run on a scratch
// repository: yard/notes/harness-Y1.notes.md). Nothing here touches the repository the tests run from.

import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { newGame, type NewOptions } from "../cmd/stage-new.ts";
import { readJournal } from "../run/journal.ts";
import { GiB, testVolume } from "../run/disk.ts";
import { everyLane, laneWorktree, readConfig } from "../run/lanes.ts";
import { startStage } from "../run/stage.ts";
import { readRun, readState } from "../run/state.ts";
import { readingJudge, recordedJudge } from "../intake/judge.ts";
import { castOf, seatsOf } from "../brief/cast.ts";
import { briefIndex, briefText, numbersIn } from "../brief/generate.ts";
import type { Reading } from "../intake/types.ts";
import { YARD } from "./toy.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const LFS = spawnSync("git", ["lfs", "version"]).status === 0;
const THEME = "A lighthouse keeper's last winter, told as a deckbuilder of storms and lamps.";
const READING: Reading = {
  restate: ["A deckbuilder about a lighthouse keeper's last winter: storms against lamps."],
  remarks: [{ quote: THEME, rule: "The game's theme is a lighthouse keeper's last winter: storms against lamps.", mark: "example", why: "a theme sentence: a story beat, built first as given", name: "lighthouse-theme", gate: null, alone: "the theme of this game", instances: [], stages: ["T2"], conflicts: [] }],
};

const roots: string[] = [];
afterEach(() => {
  for (const r of roots.splice(0)) {
    // The lanes are worktrees of the toy repository: removed with it.
    rmSync(r, { recursive: true, force: true });
  }
});

const git = (cwd: string, ...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8", env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });

/** A toy repository on `main`: the root ignore and LFS lines of the real one, and a harness with the real ledger. */
function toyRepo(o: { readonly lfs?: boolean } = {}): { readonly root: string; readonly repo: string; readonly harness: string; readonly inbox: string; readonly lanes: string } {
  const root = realpathSync(testDir("yard-new-test-"));
  roots.push(root);
  const repo = join(root, "repo");
  mkdirSync(repo);
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.name", "yard test");
  git(repo, "config", "user.email", "test@example.com");
  git(repo, "config", "commit.gpgsign", "false");
  if (o.lfs !== false && LFS) {
    git(repo, "config", "filter.lfs.clean", "git-lfs clean -- %f");
    git(repo, "config", "filter.lfs.smudge", "git-lfs smudge -- %f");
    git(repo, "config", "filter.lfs.process", "git-lfs filter-process");
    git(repo, "config", "filter.lfs.required", "true");
  } else {
    // No LFS: the clean filter is turned off, as on a machine without `git lfs install`.
    git(repo, "config", "filter.lfs.clean", "cat");
    git(repo, "config", "filter.lfs.process", "");
    git(repo, "config", "filter.lfs.required", "false");
  }
  const top = join(YARD, "..");
  writeFileSync(join(repo, ".gitignore"), "art-runs/*\n!art-runs/yard-noir/\n");
  writeFileSync(join(repo, ".gitattributes"), readFileSync(join(top, ".gitattributes"), "utf8").split("\n").filter((l) => l.startsWith("art-runs/yard-noir/")).join("\n") + "\n");
  const harness = join(repo, "yard", "harness");
  mkdirSync(join(harness, "ledger"), { recursive: true });
  mkdirSync(join(harness, "intake"), { recursive: true });
  copyFileSync(join(YARD, "harness", "ledger", "rows.json"), join(harness, "ledger", "rows.json"));
  writeFileSync(join(harness, "intake", "carry.json"), "{\n}\n");
  writeFileSync(join(harness, "targets.ts"), "export const TARGETS = {};\nexport const LIMITS = {};\n");
  copyFileSync(join(YARD, "harness", "head.md"), join(harness, "head.md"));
  mkdirSync(join(repo, "yard", "packages", "core"), { recursive: true });
  writeFileSync(join(repo, "yard", "packages", "core", "README.md"), "a stand-in for the yard\n");
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", "a toy trunk");
  return { root, repo, harness, inbox: join(root, "inbox", "lighthouse"), lanes: join(root, "lanes") };
}

function options(t: ReturnType<typeof toyRepo>, over: Partial<NewOptions> = {}): NewOptions & { readonly said: string[] } {
  const said: string[] = [];
  return {
    sentence: THEME,
    id: "lighthouse",
    title: "Lighthouse",
    stops: null,
    message: THEME,
    judge: recordedJudge("test", [[THEME, READING]]),
    repo: t.repo,
    runs: join(t.repo, "yard", "runs"),
    harness: t.harness,
    inbox: t.inbox,
    lanes: t.lanes,
    trunk: "main",
    now: "2026-12-07T12:00:00.000Z",
    volume: testVolume(t.root, 100 * GiB),
    prove: async () => [
      { what: "the pack compiles", ok: true, evidence: "a stand-in" },
      { what: "the pack plays in the text game", ok: true, evidence: "a stand-in" },
      { what: "the game can be played through", ok: true, evidence: "a stand-in" },
    ],
    say: (l) => void said.push(l),
    said,
    ...over,
  };
}

/** Every file under a folder (or one file) with its bytes, for "run again, it changes nothing". */
function snapshot(dir: string): string {
  if (!existsSync(dir)) return "";
  if (!statSync(dir).isDirectory()) return readFileSync(dir, "utf8");
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [`${relative(dir, join(d, e.name))}\0${readFileSync(join(d, e.name), "utf8")}`]));
  return walk(dir).sort().join("\n");
}

describe.skipIf(!LFS)("yard stage-new", () => {
  it("writes nothing until intake has a reading, and leaves the judge's instructions outside the repository", async () => {
    const t = toyRepo();
    const o = options(t, { judge: null });
    expect(await newGame(o)).toBe(2);
    expect(git(t.repo, "status", "--porcelain")).toBe("");
    expect(readFileSync(join(t.inbox, "intake-prompt.md"), "utf8")).toContain(THEME);
    expect(o.said.join("\n")).toMatch(/--reading <that file>/);
  });

  it("writes nothing when the reading does not parse", async () => {
    const t = toyRepo();
    const bad = join(t.root, "reading.json");
    writeFileSync(bad, JSON.stringify({ restate: ["a reading with no remarks"] }));
    await expect(newGame(options(t, { judge: readingJudge(bad) }))).rejects.toThrow(/no remarks/);
    expect(git(t.repo, "status", "--porcelain")).toBe("");
  });

  it("starts a game: its folder, its run, intake's rows, its art lines, T0's result, one commit on the trunk, and sparse lanes", async () => {
    const t = toyRepo();
    const o = options(t);
    expect(await newGame(o)).toBe(0);
    // The first line says where the player stands (DESIGN 4.4): no go line is read yet.
    expect(o.said[0]).toMatch(/^The player stands nowhere yet: .* this run will end complete, untuned unless the players' units land first\.$/);
    // The game's folder from the scaffold, with a manifest that names its pack.
    const g = join(t.repo, "yard", "games", "lighthouse");
    for (const f of ["game.json", "brief.md", "tsconfig.json", "content/index.ts", "test/pack.test.ts"]) expect(existsSync(join(g, f)), f).toBe(true);
    const m = JSON.parse(readFileSync(join(g, "game.json"), "utf8")) as { pack: { module: string; export: string }; docs: string };
    expect(m.pack).toEqual({ module: "yard/games/lighthouse/content/index.ts", export: "game" });
    expect(m.docs).toBe("docs/yard/lighthouse");
    // The pack's typecheck takes the plan and the modules T4 writes (the plan is imported only by the harness).
    expect((JSON.parse(readFileSync(join(g, "tsconfig.json"), "utf8")) as { include: string[] }).include).toEqual(expect.arrayContaining(["bible/**/*.ts", "mechanics/**/*.ts"]));
    expect(readFileSync(join(g, "content", "index.ts"), "utf8")).toMatch(/^export const scaffold = /m);
    expect(readFileSync(join(g, "brief.md"), "utf8")).toContain(`> ${THEME}`);
    // The run folder the runner reads: the config with its stops, T0 running as the session's work, the journal.
    const dir = join(t.repo, "yard", "runs", "lighthouse");
    const run = readRun(dir);
    expect(run.theme).toBe(THEME);
    expect(run.stops).toEqual([1, 2, 3]);
    expect(run.disk?.total).toBeGreaterThan(0);
    const s = readState(dir);
    expect(s.stages["T0"]!.status).toBe("running");
    expect(s.stages["T0"]!.run).toBe("session");
    expect(readJournal(dir).map((r) => r.key)).toContain("started|T0|r1|p0|session");
    // Intake: one row a remark, with its mark, in the ledger and the late notes.
    const rows = JSON.parse(readFileSync(join(t.harness, "ledger", "rows.json"), "utf8")) as { id: string; mark: string; scope: string; quote: string }[];
    const mine = rows.filter((r) => r.scope === "game:lighthouse");
    expect(mine.map((r) => [r.mark, r.quote])).toEqual([["example", THEME]]);
    expect(readFileSync(join(dir, "late-notes.md"), "utf8")).toContain(mine[0]!.id);
    // The art folder's ignore and LFS lines, and the test picture proved a pointer and removed.
    expect(readFileSync(join(t.repo, ".gitignore"), "utf8")).toContain("!art-runs/yard-lighthouse/");
    expect(readFileSync(join(t.repo, ".gitattributes"), "utf8")).toContain("art-runs/yard-lighthouse/**/*.png filter=lfs diff=lfs merge=lfs -text");
    expect(o.said.join("\n")).toMatch(/test picture art-runs\/yard-lighthouse\/lfs-test\.png: staged as an LFS pointer/);
    expect(existsSync(join(t.repo, "art-runs", "yard-lighthouse", "lfs-test.png"))).toBe(false);
    // The disk plan is printed.
    expect(o.said.join("\n")).toMatch(/^the disk plan for lighthouse:$/m);
    // T0's result names each item of its gate.
    const result = JSON.parse(readFileSync(join(dir, "results", "T0", "r1", "p0.json"), "utf8")) as { gate: { item: string; ok: boolean | null }[] };
    expect(result.gate.map((x) => x.item)).toEqual(["selftest at data level", "the pack compiles", "the pack plays in the text game", "the game can be played through", "the disk plan fits", "a test picture is an LFS pointer", "the theme read against every-game rows"]);
    // One commit on the trunk holds it all; nothing is left uncommitted; no tracked file names a folder of this machine.
    expect(git(t.repo, "status", "--porcelain")).toBe("");
    expect(git(t.repo, "log", "-1", "--format=%s").trim()).toBe("yard(lighthouse): start the game (T0, yard stage-new)");
    const tracked = git(t.repo, "ls-files").split("\n").filter(Boolean);
    expect(tracked).toEqual(expect.arrayContaining(["yard/games/lighthouse/game.json", "yard/runs/lighthouse/run.json", "yard/runs/lighthouse/results/T0/r1/p0.json"]));
    for (const f of tracked) expect(readFileSync(join(t.repo, f), "utf8"), f).not.toContain(t.root);
    // The lanes: the config names where each game's lanes are made, and none is made yet. A stage start makes the game's
    // lane it needs: sparse, at the trunk with the game in it; the graphics lane holds the game's art run.
    expect(readConfig(t.repo).folder).toBe(realpathSync(t.lanes));
    expect(everyLane(t.repo)).toEqual([]);
    for (const [stage, l] of [["T1", "words"], ["T2", "gameplay"], ["T6", "graphics"]] as const) {
      expect(startStage({ repo: t.repo, game: "lighthouse", stage }).ok).toBe(true);
      const w = laneWorktree(t.repo, "lighthouse", l)!;
      expect(w).toBe(join(realpathSync(t.lanes), "lighthouse", l));
      expect(git(w, "sparse-checkout", "list").split("\n").filter(Boolean)).toEqual(l === "graphics" ? ["art-runs/yard-lighthouse", "docs/yard", "yard"] : ["docs/yard", "yard"]);
      expect(existsSync(join(w, "yard", "games", "lighthouse", "game.json"))).toBe(true);
    }
    expect(o.said.at(-1)).toBe("yard stage-new: lighthouse started. Next: pnpm yard advance --game lighthouse");
  });

  it("run again, it changes nothing and says so", async () => {
    const t = toyRepo();
    expect(await newGame(options(t))).toBe(0);
    const head = git(t.repo, "rev-parse", "HEAD");
    const before = snapshot(join(t.repo, "yard")) + snapshot(join(t.repo, ".gitignore")) + snapshot(join(t.repo, ".gitattributes"));
    const again = options(t, { now: "2026-12-08T09:00:00.000Z", judge: null, stops: [] });
    expect(await newGame(again)).toBe(0);
    expect(git(t.repo, "rev-parse", "HEAD")).toBe(head);
    expect(git(t.repo, "status", "--porcelain")).toBe("");
    expect(snapshot(join(t.repo, "yard")) + snapshot(join(t.repo, ".gitignore")) + snapshot(join(t.repo, ".gitattributes"))).toBe(before);
    expect(again.said.at(-1)).toBe("yard stage-new: nothing changed; lighthouse was started already. Next: pnpm yard advance --game lighthouse");
    expect(again.said).toContain("stops: the run's are kept (1, 2, 3); a run's stops are set when it starts");
  });

  // The HD check (2026-12-09): a fixture titled "Fx" started, and the shell's no-game lint then found "fx" in the
  // shell's own effects, so every game's graphics loop failed on a name no game's lane can take out of the shell.
  it("refuses, writing nothing, an id or a title the shell or the client template already says", async () => {
    const t = toyRepo();
    mkdirSync(join(t.repo, "yard", "packages", "shell", "src"), { recursive: true });
    writeFileSync(join(t.repo, "yard", "packages", "shell", "src", "beam.ts"), '// The beam turns.\nexport const region = "lighthouse";\n');
    mkdirSync(join(t.repo, "yard", "packages", "shell", "test"), { recursive: true });
    writeFileSync(join(t.repo, "yard", "packages", "shell", "test", "beam.test.ts"), "// A test may say Lamp Room.\n");
    git(t.repo, "add", "-A");
    git(t.repo, "commit", "-q", "-m", "a shell that says a word");
    const byId = options(t);
    expect(await newGame(byId)).toBe(2);
    expect(byId.said.at(-1)).toMatch(/^yard stage-new: the shell already says the id lighthouse and the title Lighthouse \(packages\/shell\/src\/beam.ts:2: the id lighthouse;/);
    const byTitle = options(t, { id: "keeper", title: "The Beam" });
    expect(await newGame(byTitle)).toBe(2);
    expect(byTitle.said.at(-1)).toMatch(/the title The Beam .*Choose another id or --title/);
    expect(git(t.repo, "status", "--porcelain")).toBe("");
    expect(existsSync(join(t.repo, "yard", "runs"))).toBe(false);
    // A test of the shell may name a game: it is not held.
    expect(await newGame(options(t, { id: "keeper", title: "Lamp Room" }))).toBe(0);
  });

  it("refuses, writing nothing, when the volume does not hold the disk plan and the floor", async () => {
    const t = toyRepo();
    const o = options(t, { volume: testVolume(t.root, 6 * GiB) });
    expect(await newGame(o)).toBe(1);
    expect(o.said.join("\n")).toMatch(/disk plan: .* refused, .* short/);
    expect(git(t.repo, "status", "--porcelain")).toBe("");
    expect(existsSync(join(t.repo, "yard", "runs", "lighthouse"))).toBe(false);
  });

  it("proves the test picture from a sparse checkout whose cones leave the art run out", async () => {
    const t = toyRepo();
    git(t.repo, "sparse-checkout", "set", "--cone", "yard");
    const o = options(t);
    expect(await newGame(o)).toBe(0);
    expect(o.said.join("\n")).toMatch(/lfs-test\.png: staged as an LFS pointer/);
  });

  it("fails T0 when the test picture is not an LFS pointer", async () => {
    const t = toyRepo({ lfs: false });
    const o = options(t);
    expect(await newGame(o)).toBe(1);
    expect(o.said.join("\n")).toMatch(/staged as the picture itself, not an LFS pointer/);
    expect(existsSync(join(t.repo, "yard", "runs", "lighthouse", "results", "T0"))).toBe(false);
  });

  it("gives the new game's briefs its theme, its folder, the scaffold's mark, and what the session reads where no check is registered", async () => {
    const t = toyRepo();
    expect(await newGame(options(t))).toBe(0);
    const index = await briefIndex(t.harness);
    const dir = join(t.repo, "yard", "runs", "lighthouse");
    for (const [stage, shape] of [["T1", "build"], ["T2", "several"], ["T6", "several"], ["T3", "several"]] as const) {
      const cast = castOf(stage, shape, "first");
      const seat = seatsOf(shape, cast)[0]!;
      const text = briefText({ game: "lighthouse", dir, id: stage, round: 1, part: 0, role: "first", shape, index, worker: join(t.root, "worker"), harness: t.harness }, cast, seat);
      expect(text, stage).toContain(`> ${THEME}`);
      expect(text, stage).toContain("Its folder is `yard/games/lighthouse/`");
      expect(text, stage).toContain("is still the scaffold's stand-in");
      expect(text, stage).toContain("The game's brief, `yard/games/lighthouse/brief.md`, and its documents in `docs/yard/lighthouse/`.");
      expect(text, stage).toMatch(/No check is registered for this stage, so the session reads its result, once it has landed, against/);
      expect(text, stage).not.toMatch(/fails until one is/);
      expect(text, stage).not.toMatch(/noir|Four Dollars|four-dollars/i);
      expect(numbersIn(text), stage).toEqual([]);
    }
  });

  // Found by the wave's plant (2026-12-07): with the refusal taken out, every test stayed green, since no test wrote a
  // folder of this machine into a file the start commits. A session's reading that quotes a file under the home
  // folder is the likely way in: intake writes its rule into the ledger, which the start commits.
  it("refuses to commit a file that holds a folder of this machine, and commits nothing", async () => {
    const t = toyRepo();
    const leaky: Reading = { ...READING, remarks: READING.remarks.map((r) => ({ ...r, rule: `${r.rule.slice(0, -1)}, as written in ${join(homedir(), "notes", "theme")}.` })) };
    const o = options(t, { judge: recordedJudge("test", [[THEME, leaky]]) });
    expect(await newGame(o)).toBe(1);
    expect(o.said.at(-1)).toMatch(/^yard stage-new: refused to commit; these files hold an absolute path of this machine: .*yard\/harness\/ledger\/rows\.json/);
    expect(git(t.repo, "log", "-1", "--format=%s").trim()).toBe("a toy trunk");
  });

  it("starts nothing off the trunk, and never a game whose id another game holds", async () => {
    const t = toyRepo();
    git(t.repo, "switch", "-q", "-c", "elsewhere");
    expect(await newGame(options(t))).toBe(2);
    git(t.repo, "switch", "-q", "main");
    mkdirSync(join(t.repo, "yard", "games", "lighthouse"), { recursive: true });
    writeFileSync(join(t.repo, "yard", "games", "lighthouse", "game.json"), "{}\n");
    const o = options(t);
    expect(await newGame(o)).toBe(2);
    expect(o.said.at(-1)).toMatch(/a game 'lighthouse' exists/);
    expect(dirname(t.repo)).toBe(t.root);
  });
});
