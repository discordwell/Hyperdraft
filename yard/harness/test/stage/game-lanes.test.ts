// HM-A (2026-12-10): each game has lanes of its own. On scratch repositories in the OS temp folder:
//
//   - two games each hold their gameplay lane at once; one game's second stage on its held lane is still refused
//   - two games' stage ends that reach the trunk at the same moment lose no commit and move the trunk by fast-forwards
//   - the shared four of a machine set up before HM, copied from the live files of 2026-12-10, read under this code,
//     and `stage lanes --adopt` turns them into each game's own in place: dry, twice, and while a lane is held
//   - a seat's `yard check` in a lane leaves its verdicts outside the lane, and the stage's end passes (T2-lane-verdict)
//
// No test creates a worktree, branch, remote or push in the repository it runs from.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { type LaneConfig, commonDir, configPath, everyLane, laneWorktree, readConfig, readRecord, recordPath, spares, writeJson } from "../../run/lanes.ts";
import { verdictsHome } from "../../run/scratch.ts";
import { madeRuns } from "../../checks/players/job-result.ts";
import { checkpoint, endStage, laneLines, startStage, whereStage } from "../../run/stage.ts";
import { writeVerdictFile } from "../../run/verdict.ts";
import { drawnFrom, holdCones } from "../../run/game-lanes.ts";
import { clientImports } from "../../run/play-copy.ts";
import { type Scratch, run, scratch, write } from "./scratch.ts";

const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));

const made: Scratch[] = [];
afterAll(() => {
  for (const s of made) s.remove();
});
const fresh = (o: Parameters<typeof scratch>[0] = {}): Scratch => {
  const s = scratch(o);
  made.push(s);
  return s;
};
const yard = (args: readonly string[]) => {
  const r = spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), ...args], { cwd: YARD, encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const yardAsync = (args: readonly string[]): Promise<{ code: number | null; out: string; err: string }> =>
  new Promise((done) => {
    const p = spawn(process.execPath, [join(YARD, "harness/bin/yard.ts"), ...args], { cwd: YARD, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    p.stdout.on("data", (d: Buffer) => void (out += d.toString()));
    p.stderr.on("data", (d: Buffer) => void (err += d.toString()));
    p.on("exit", (code) => done({ code, out, err }));
  });
const codes = (faults: readonly { code: string }[]) => faults.map((f) => f.code);
const sha = (cwd: string, rev: string) => run(cwd, ["rev-parse", rev]).trim();
/** Every file under the machine's lane records, with its text: what adoption writes. */
const records = (s: Scratch): string => {
  const dir = join(commonDir(s.repo), "yard");
  const files = (d: string): string[] =>
    existsSync(d)
      ? readdirSync(d, { recursive: true, withFileTypes: true })
          .filter((e) => e.isFile() && !e.name.endsWith(".lock"))
          .map((e) => `${join(e.parentPath, e.name).slice(dir.length)}\n${readFileSync(join(e.parentPath, e.name), "utf8")}`)
          .sort()
      : [];
  return files(dir).join("\n---\n");
};
/** A second game in the scratch trunk, pushed. */
const secondGame = (s: Scratch, game: string): void => {
  write(s.repo, `yard/games/${game}/content/cards.ts`, "export const cards = [];\n");
  run(s.repo, ["add", "-A"]);
  run(s.repo, ["commit", "-qm", `the ${game} game`]);
  run(s.repo, ["push", "-q", "origin", "main"]);
};

describe("each game's own lanes", () => {
  it("two games each hold their gameplay lane at once; one game's second stage on its held lane is still refused", () => {
    const s = fresh();
    secondGame(s, "other");
    expect(laneWorktree(s.repo, "other", "gameplay")).toBeNull();
    const demo = startStage({ repo: s.repo, game: "demo", stage: "A3" });
    const other = startStage({ repo: s.repo, game: "other", stage: "A3" });
    expect([demo.ok, other.ok], JSON.stringify([demo.faults, other.faults])).toEqual([true, true]);
    // The other game's lane is made by its first start, beside its other lanes, sparse.
    expect(other.lines[0]).toMatch(/^other's gameplay lane is made: .* checked out, sparse \(yard, docs\/yard\)/);
    expect(other.worktree).toBe(join(realpathSync(s.root), "lanes", "other", "gameplay"));
    expect(other.worktree).not.toBe(demo.worktree);
    expect(readRecord(s.repo, "demo", "gameplay")).toMatchObject({ state: "held", stage: "A3", branch: "yard/demo/A3" });
    expect(readRecord(s.repo, "other", "gameplay")).toMatchObject({ state: "held", stage: "A3", branch: "yard/other/A3" });
    expect(whereStage({ repo: s.repo, game: "other", stage: "A3" })).toBe(other.worktree);
    // One game's lane still runs one stage at a time.
    const second = startStage({ repo: s.repo, game: "demo", stage: "A4" });
    expect([second.ok, codes(second.faults)]).toEqual([false, ["lane.held"]]);
    expect(second.faults[0]!.message).toBe("demo's gameplay lane is held by its stage A3; a lane runs one stage at a time");
    // `stage lanes` lists each game's lanes.
    const lines = yard(["stage", "lanes", "--repo", s.repo]);
    expect(lines.code).toBe(0);
    expect(lines.out).toMatch(/^demo +gameplay +held by A3 on yard\/demo\/A3 /m);
    expect(lines.out).toMatch(/^other +gameplay +held by A3 on yard\/other\/A3 /m);
    expect(lines.out).toMatch(/^demo +graphics +free /m);
    expect(lines.out).not.toMatch(/^other +graphics/m);
  });

  it("a game's lane is installed when it is made, and its graphics lane holds the game's art run", () => {
    const s = fresh();
    secondGame(s, "other");
    write(s.repo, "art-runs/yard-other/final/print/hero.png", "a picture\n");
    write(s.repo, ".gitignore", "yard/runs/\nnode_modules/\n");
    write(s.repo, "yard/pnpm-lock.yaml", "lockfileVersion: 9\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the other game's art run and a lockfile"]);
    s.config({ install: [process.execPath, "-e", "const fs=require('fs');fs.mkdirSync('node_modules/.pnpm',{recursive:true});fs.copyFileSync('pnpm-lock.yaml','node_modules/.pnpm/lock.yaml')"] });
    const r = startStage({ repo: s.repo, game: "other", stage: "G1" });
    expect(r.ok, JSON.stringify(r.faults)).toBe(true);
    expect(r.lines.slice(0, 2)).toEqual([expect.stringMatching(/^other's graphics lane is made: .* sparse \(yard, docs\/yard, art-runs\/yard-other\)/), expect.stringMatching(/^the other graphics lane's packages were not its lockfile's: /)]);
    expect(existsSync(join(r.worktree!, "art-runs/yard-other/final/print/hero.png"))).toBe(true);
    expect(existsSync(join(r.worktree!, "yard/node_modules/.pnpm/lock.yaml"))).toBe(true);
  });

  // Regression (the HM check, 2026-12-10, on a scratch clone): a free lane's folder removed by hand refused every later
  // stage of its game (`lane.missing`, "its record stays until the worktree is back"), and no command made it again.
  it("a free lane whose folder was removed by hand is made again at the game's next stage; a held one's is refused", async () => {
    const s = fresh();
    const lane = s.lanes["gameplay"]!;
    rmSync(lane, { recursive: true, force: true });
    expect(laneLines(s.repo).join("\n")).toMatch(/^demo +gameplay +free; its worktree is missing/m);
    const a3 = startStage({ repo: s.repo, game: "demo", stage: "A3" });
    expect(a3.ok, JSON.stringify(a3.faults)).toBe(true);
    expect(a3.lines[0]).toBe(`demo's gameplay lane's worktree was gone (${realpathSync(s.root)}/lanes/demo/gameplay), and the lane held no stage: its record is dropped, and the lane is taken again`);
    expect(a3.lines[1]).toMatch(/^demo's gameplay lane is made: /);
    expect(a3.worktree).toBe(lane);
    expect(existsSync(join(lane, "yard/packages/sim/src/sim.ts"))).toBe(true);
    // Held, its folder gone: the stage's work was there, so the lane is not made again over it.
    rmSync(lane, { recursive: true, force: true });
    const again = startStage({ repo: s.repo, game: "demo", stage: "A4" });
    expect([again.ok, codes(again.faults)]).toEqual([false, ["lane.missing"]]);
    expect(existsSync(lane)).toBe(false);
  });

  // The third game's style stage, 2026-12-12: its lane kept `client/node_modules` from the slice's round, the folder
  // held nothing git knows, and `git commit -- <paths>` refused the whole checkpoint on it.
  it("a checkpoint whose paths include a folder of ignored files only commits the rest", () => {
    const s = fresh();
    const a = { repo: s.repo, game: "demo", stage: "A3" };
    expect(startStage(a).ok).toBe(true);
    const wt = whereStage(a);
    write(wt, "yard/games/demo/content/left/.gitignore", "*\n");
    write(wt, "yard/games/demo/content/left/node_modules/x.js", "1\n");
    write(wt, "yard/games/demo/content/made/a3.ts", "export const a3 = 1;\n");
    const c = checkpoint({ ...a, unit: "the round", paths: ["yard/games/demo/content/left", "yard/games/demo/content/made"] });
    expect(c.ok, JSON.stringify(c.faults)).toBe(true);
    expect(c.files).toEqual(["yard/games/demo/content/made/a3.ts"]);
  });

  it("two games' stage ends reaching the trunk together lose no commit: the trunk lock takes them one at a time, by fast-forwards", async () => {
    const s = fresh();
    secondGame(s, "other");
    const mine: Record<string, string> = {};
    for (const game of ["demo", "other"]) {
      const a = { repo: s.repo, game, stage: "A3" };
      expect(startStage(a).ok).toBe(true);
      write(whereStage(a), `yard/games/${game}/content/${game}-a3.ts`, `export const ${game}A3 = 1;\n`);
      const c = checkpoint({ ...a, unit: "the round", paths: [`yard/games/${game}/content`] });
      expect(c.ok).toBe(true);
      mine[game] = c.commit!;
    }
    // Both loops run for a while, so the two ends meet at the trunk.
    s.loop("wait 1500");
    const ends = await Promise.all(["demo", "other"].map((game) => yardAsync(["stage", "end", "A3", "--game", game, "--repo", s.repo, "--json"])));
    for (const e of ends) expect(e.code, `${e.out}\n${e.err}`).toBe(0);
    const out = ends.map((e) => JSON.parse(e.out.trim().split("\n").at(-1)!) as { state: string; merged: string; lines: string[] });
    expect(out.map((o) => o.state)).toEqual(["merged", "merged"]);
    const trunk = sha(s.repo, "main");
    expect(sha(s.remote, "main")).toBe(trunk);
    for (const c of Object.values(mine)) expect(spawnSync("git", ["merge-base", "--is-ancestor", c, "main"], { cwd: s.repo }).status).toBe(0);
    expect(run(s.repo, ["show", "main:yard/games/demo/content/demo-a3.ts"])).toBe("export const demoA3 = 1;\n");
    expect(run(s.repo, ["show", "main:yard/games/other/content/other-a3.ts"])).toBe("export const otherA3 = 1;\n");
    // The trunk moved only by fast-forwards: each end's merge holds the trunk before it, so nothing was dropped.
    const moves = run(s.repo, ["reflog", "--format=%gs", "main"]).trim().split("\n");
    expect(moves.filter((m) => /^merge /.test(m)).length).toBe(2);
    for (const m of moves.filter((x) => /^merge /.test(x))) expect(m).toMatch(/Fast-forward$/);
    // The later end merged the earlier one's stage before its own fast-forward.
    const later = out.find((o) => o.merged === trunk)!;
    const earlier = out.find((o) => o !== later)!;
    expect(spawnSync("git", ["merge-base", "--is-ancestor", earlier.merged, later.merged], { cwd: s.repo }).status).toBe(0);
    for (const game of ["demo", "other"]) expect(readRecord(s.repo, game, "gameplay")).toMatchObject({ state: "free", last: { stage: "A3", game } });
  });
});

describe("the local locks", () => {
  // Regression (HM, 2026-12-10): the two-ends test above failed four runs in four. A waiter read the trunk lock between
  // its holder's create and its id, took the empty file for a dead holder, removed it and went in too; and a release
  // removed whatever lock was there. Three processes take each lock four times; no two are ever inside at once.
  it("the trunk lock and the lanes lock let one process in at a time", async () => {
    const s = fresh();
    for (const which of ["trunk", "lanes"] as const) {
      const log = join(s.root, `${which}-lock.log`);
      const script = join(s.root, `${which}-lock.mjs`);
      const take =
        which === "trunk"
          ? `import { underTrunkLock } from ${JSON.stringify(join(YARD, "harness/run/stage.ts"))};
for (let i = 0; i < 4; i++) await underTrunkLock(process.argv[2], async () => { appendFileSync(process.argv[3], "in " + process.pid + "\\n"); await new Promise((r) => setTimeout(r, 120)); appendFileSync(process.argv[3], "out " + process.pid + "\\n"); });`
          : `import { underLanesLock } from ${JSON.stringify(join(YARD, "harness/run/lanes.ts"))};
for (let i = 0; i < 4; i++) underLanesLock(process.argv[2], () => { appendFileSync(process.argv[3], "in " + process.pid + "\\n"); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120); appendFileSync(process.argv[3], "out " + process.pid + "\\n"); });`;
      writeFileSync(script, `import { appendFileSync } from "node:fs";\n${take}\n`);
      const runs = [0, 1, 2].map(
        () =>
          new Promise<number | null>((done) => {
            const p = spawn(process.execPath, [script, s.repo, log], { stdio: "ignore" });
            p.on("exit", (code) => done(code));
          }),
      );
      expect(await Promise.all(runs)).toEqual([0, 0, 0]);
      // The log is appended in order: each "in" follows the last holder's "out".
      const lines = readFileSync(log, "utf8").trim().split("\n");
      expect(lines.length, which).toBe(24);
      for (let i = 0; i < lines.length; i += 2) expect([lines[i]!.split(" ")[0], lines[i + 1]!.split(" ")[0], lines[i]!.split(" ")[1] === lines[i + 1]!.split(" ")[1]], `${which} ${i}: ${lines.join(", ")}`).toEqual(["in", "out", true]);
    }
  });
});

/**
 * The live machine's lane files on 2026-12-10, as the maintainer's trunk holds them before HM: lanes.json with the
 * shared four, and one record a lane, named by kind alone. The paths and the base commits are the scratch's.
 */
function sharedMachine(): { readonly s: Scratch; readonly shared: Readonly<Record<string, string>> } {
  const shared: Record<string, string> = {};
  const s = fresh({
    lanes: (repo, folder) => {
      for (const l of ["gameplay", "graphics", "words", "harness"]) {
        shared[l] = join(folder, l);
        run(repo, ["worktree", "add", "-q", "--detach", shared[l]!, "main"]);
        shared[l] = realpathSync(shared[l]!);
      }
      writeJson(configPath(repo), { trunk: "main", remote: "origin", worktrees: shared });
    },
  });
  secondGame(s, "hollow");
  secondGame(s, "warren");
  run(s.repo, ["fetch", "-q", "origin"]);
  const base = sha(s.repo, "main");
  const lanes = join(commonDir(s.repo), "yard", "lanes");
  mkdirSync(lanes, { recursive: true });
  // gameplay: held by hollow T2, its story stage; graphics: held by warren T6, its style stage; words: free; harness: none.
  run(shared["gameplay"]!, ["switch", "-q", "-c", "yard/hollow/T2", base]);
  run(shared["graphics"]!, ["switch", "-q", "-c", "yard/warren/T6", base]);
  writeJson(join(lanes, "gameplay.json"), { state: "held", lane: "gameplay", stage: "T2", game: "hollow", primary: "gameplay", branch: "yard/hollow/T2", base, started: "2026-12-10T07:44:47.547Z", since: 1796888687924 });
  writeJson(join(lanes, "graphics.json"), { state: "held", lane: "graphics", stage: "T6", game: "warren", primary: "graphics", branch: "yard/warren/T6", base, started: "2026-12-10T07:43:01.131Z", since: 1796888672947 });
  writeJson(join(lanes, "words.json"), { state: "free", lane: "words", last: { stage: "T1", game: "hollow", merged: base, ended: "2026-12-10T06:37:24.394Z" } });
  return { s, shared };
}

describe("the shared four of a machine set up before HM", () => {
  it("read under this code: each held lane is its holder's, the free ones are spares, and its stage works where it did", () => {
    const { s, shared } = sharedMachine();
    expect(readConfig(s.repo).folder).toBe(realpathSync(join(s.root, "lanes")));
    expect(readRecord(s.repo, "hollow", "gameplay")).toMatchObject({ state: "held", stage: "T2", worktree: shared["gameplay"] });
    expect(readRecord(s.repo, "warren", "graphics")).toMatchObject({ state: "held", stage: "T6", worktree: shared["graphics"] });
    expect(readRecord(s.repo, "warren", "gameplay")).toBeNull();
    expect(whereStage({ repo: s.repo, game: "hollow", stage: "T2" })).toBe(shared["gameplay"]);
    expect(spares(s.repo).map((x) => x.lane)).toEqual(["words", "harness"]);
    const lines = laneLines(s.repo).join("\n");
    expect(lines).toMatch(/^hollow +gameplay +held by T2 on yard\/hollow\/T2 /m);
    expect(lines).toMatch(/^warren +graphics +held by T6 on yard\/warren\/T6 /m);
    expect(lines).toMatch(/^spare +words +free;/m);
    expect(lines).toContain("the shared four are not adopted yet: `pnpm yard stage lanes --adopt`");
  });

  it("`stage lanes --adopt`: dry writes nothing; then each lane is adopted in place while held; run twice, nothing more", async () => {
    const { s, shared } = sharedMachine();
    const before = records(s);
    const dry = yard(["stage", "lanes", "--adopt", "--dry", "--repo", s.repo]);
    expect(dry.code, dry.err).toBe(0);
    expect(dry.out).toContain("would: the shared gameplay lane, held by hollow T2 on yard/hollow/T2, becomes hollow's gameplay lane where it stands, still held");
    expect(dry.out).toContain("would: the shared graphics lane, held by warren T6 on yard/warren/T6, becomes warren's graphics lane where it stands, still held");
    expect(dry.out).toContain("would: the shared words lane is free, last hollow T1: it stays where it stands as a spare");
    expect(dry.out).toContain("would: the shared harness lane is free: it stays where it stands as a spare");
    expect(records(s)).toBe(before);

    const heads = Object.fromEntries(Object.entries(shared).map(([l, w]) => [l, `${sha(w, "HEAD")} ${run(w, ["status", "--porcelain", "--branch"])}`]));
    const adopt = yard(["stage", "lanes", "--adopt", "--repo", s.repo]);
    expect(adopt.code, adopt.err).toBe(0);
    // Nothing a stage holds moved: every worktree on the same head and branch, the held records whole.
    for (const [l, w] of Object.entries(shared)) expect(`${sha(w, "HEAD")} ${run(w, ["status", "--porcelain", "--branch"])}`, l).toBe(heads[l]);
    expect(JSON.parse(readFileSync(recordPath(s.repo, "hollow", "gameplay"), "utf8"))).toEqual({ state: "held", lane: "gameplay", stage: "T2", game: "hollow", primary: "gameplay", branch: "yard/hollow/T2", base: sha(s.repo, "main"), started: "2026-12-10T07:44:47.547Z", since: 1796888687924, worktree: shared["gameplay"] });
    expect(whereStage({ repo: s.repo, game: "hollow", stage: "T2" })).toBe(shared["gameplay"]);
    const c = JSON.parse(readFileSync(configPath(s.repo), "utf8")) as LaneConfig & { worktrees?: unknown };
    expect([c.worktrees, c.folder, c.trunk, c.remote]).toEqual([undefined, realpathSync(join(s.root, "lanes")), "main", "origin"]);
    expect(c.loops).toBeDefined(); // the machine's settings kept
    expect(existsSync(join(commonDir(s.repo), "yard", "lanes", "gameplay.json"))).toBe(false);
    expect(everyLane(s.repo).map((r) => `${r.game} ${r.lane} ${r.state}`)).toEqual(["hollow gameplay held", "warren graphics held"]);
    expect(spares(s.repo).map((x) => `${x.lane} ${x.worktree}`)).toEqual([`harness ${shared["harness"]}`, `words ${shared["words"]}`]);

    const after = records(s);
    const again = yard(["stage", "lanes", "--adopt", "--repo", s.repo]);
    expect(again.code, again.err).toBe(0);
    expect(again.out).toContain("the lanes are each game's own already: nothing to adopt");
    expect(records(s)).toBe(after);

    // The held stage carries on where it was and ends; the other game takes a spare for its next stage's lane.
    const hollow = { repo: s.repo, game: "hollow", stage: "T2" };
    write(whereStage(hollow), "yard/games/hollow/content/t2.ts", "export const t2 = 1;\n");
    expect(checkpoint({ ...hollow, unit: "the story", paths: ["yard/games/hollow/content"] }).ok).toBe(true);
    const end = await endStage({ ...hollow, runs: null });
    expect(end.state, JSON.stringify(end.faults)).toBe("merged");
    expect(readRecord(s.repo, "hollow", "gameplay")).toMatchObject({ state: "free", worktree: shared["gameplay"] });
    const t3 = startStage({ repo: s.repo, game: "warren", stage: "T3" });
    expect(t3.ok, JSON.stringify(t3.faults)).toBe(true);
    expect(t3.worktree).toBe(shared["harness"]);
    expect(t3.lines[0]).toBe(`warren's gameplay lane is the spare that was the shared harness lane (${shared["harness"]})`);
    expect(spares(s.repo).map((x) => x.lane)).toEqual(["words"]);
  });

  // Regression (the HM check, 2026-12-10, on a scratch clone): an end the code before HM had in flight when the lanes
  // were adopted wrote its lane free where that code keeps it, `lanes/<lane>.json`; the game's own record still said
  // held, and the game's next stage was refused with `lane.held` by the stage that had ended.
  it("an end the old code had in flight across the adoption frees its game's lane, and the game's next stage starts", () => {
    const { s, shared } = sharedMachine();
    expect(yard(["stage", "lanes", "--adopt", "--repo", s.repo]).code).toBe(0);
    const held = readRecord(s.repo, "hollow", "gameplay");
    expect(held).toMatchObject({ state: "held", stage: "T2" });
    // What the old end does last: the trunk takes the branch, the lane follows it detached, the branch goes, and the
    // record is written free at the old path.
    const merged = sha(s.repo, "main");
    run(shared["gameplay"]!, ["switch", "-q", "--detach", merged]);
    run(s.repo, ["branch", "-q", "-D", "yard/hollow/T2"]);
    const last = { stage: "T2", game: "hollow", merged, ended: "2026-12-10T08:00:00.000Z" };
    writeJson(join(commonDir(s.repo), "yard", "lanes", "gameplay.json"), { state: "free", lane: "gameplay", last });
    expect(readRecord(s.repo, "hollow", "gameplay")).toEqual({ state: "free", lane: "gameplay", game: "hollow", worktree: shared["gameplay"], last });
    expect(laneLines(s.repo).join("\n")).toMatch(/^hollow +gameplay +free; last T2/m);
    const t3 = startStage({ repo: s.repo, game: "hollow", stage: "T3" });
    expect(t3.ok, JSON.stringify(t3.faults)).toBe(true);
    expect(t3.worktree).toBe(shared["gameplay"]);
    expect(existsSync(join(commonDir(s.repo), "yard", "lanes", "gameplay.json"))).toBe(false);
    expect(readRecord(s.repo, "hollow", "gameplay")).toMatchObject({ state: "held", stage: "T3" });
    // The other held lane is untouched: an old record ends only the hold it names.
    expect(readRecord(s.repo, "warren", "graphics")).toMatchObject({ state: "held", stage: "T6" });
  });

  // Regression (the HM check, 2026-12-10, the live machine's graphics lane read): the shared graphics lane was made for
  // the second game, its cones `yard`, `docs/yard` and that game's art run. The third game's style stage held it and
  // wrote its own art run there; git does not add a file outside the cones, so the round's checkpoint threw.
  it("a stage in an adopted lane checks out its own game's art run before its checkpoint, and keeps the other's", () => {
    const { s, shared } = sharedMachine();
    const graphics = shared["graphics"]!;
    run(graphics, ["sparse-checkout", "set", "--cone", "yard", "docs/yard", "art-runs/yard-hollow"]);
    expect(yard(["stage", "lanes", "--adopt", "--repo", s.repo]).code).toBe(0);
    const warren = { repo: s.repo, game: "warren", stage: "T6" };
    write(whereStage(warren), "art-runs/yard-warren/final/hero.png", "warren's hero\n");
    const c = checkpoint({ ...warren, unit: "the style", paths: ["art-runs/yard-warren"] });
    expect(c.ok, JSON.stringify(c.faults)).toBe(true);
    expect(c.files).toEqual(["art-runs/yard-warren/final/hero.png"]);
    expect(run(graphics, ["sparse-checkout", "list"]).trim().split("\n")).toEqual(["art-runs/yard-hollow", "art-runs/yard-warren", "docs/yard", "yard"]);
  });

  // Regression (the second game's rules stage, 2026-12-12; ask A1-page-art): the gameplay lane holds no art run, the
  // game's own client imports its kept style's finals, and both page checks threw at the gate on the missing file.
  // Every lane holds the finals of a game that has a style kept and a client of its own, and nothing more of the art run.
  it("a lane that is not the graphics lane holds the finals its game's own client draws from", () => {
    const { s, shared } = sharedMachine();
    const gameplay = shared["gameplay"]!;
    write(s.repo, "yard/games/hollow/game.json", `${JSON.stringify({ id: "hollow", art: { run: "art-runs/yard-hollow", style: "print" } })}\n`);
    write(s.repo, "yard/games/hollow/client/index.tsx", "export {};\n");
    write(s.repo, "art-runs/yard-hollow/final/print/manifest.json", "{}\n");
    write(s.repo, "art-runs/yard-hollow/jobs/big.json", "{}\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "hollow keeps a style and has a client"]);
    run(gameplay, ["sparse-checkout", "set", "--cone", "yard", "docs/yard"]);
    run(gameplay, ["checkout", "-q", "--detach", run(s.repo, ["rev-parse", "HEAD"]).trim()]);
    expect(existsSync(join(gameplay, "art-runs/yard-hollow/final/print/manifest.json"))).toBe(false);
    expect(drawnFrom(gameplay, "hollow")).toEqual(["art-runs/yard-hollow/final/print"]);
    expect(holdCones(gameplay, "hollow", "gameplay")).toBeNull();
    expect(existsSync(join(gameplay, "art-runs/yard-hollow/final/print/manifest.json"))).toBe(true);
    expect(existsSync(join(gameplay, "art-runs/yard-hollow/jobs/big.json"))).toBe(false);
    // A game with no client of its own, or no style kept, adds nothing; and a lane that holds the whole art run lacks none.
    expect(drawnFrom(gameplay, "warren")).toEqual([]);
    run(gameplay, ["sparse-checkout", "set", "--cone", "yard", "docs/yard", "art-runs/yard-hollow"]);
    expect(holdCones(gameplay, "hollow", "gameplay")).toBeNull();
    expect(run(gameplay, ["sparse-checkout", "list"]).trim().split("\n")).toEqual(["art-runs/yard-hollow", "docs/yard", "yard"]);
  });

  // Regression (the HU check's "Not held" 1, 2026-12-11): a client that imports a folder outside the yard and its
  // documents (its planted palette and font) built nowhere: the graphics lane held only the lanes' paths and the art run,
  // so the slice's end merged with no play copy and said so only then. Every lane holds what its game's client imports.
  it("a lane holds the folders outside the yard that its game's client imports", () => {
    const { s, shared } = sharedMachine();
    const graphics = shared["graphics"]!;
    write(s.repo, "yard/games/hollow/game.json", `${JSON.stringify({ id: "hollow", client: "yard/games/hollow/client/index.tsx" })}\n`);
    write(s.repo, "yard/games/hollow/client/index.tsx", 'import { ink } from "../../../../tools/palette/ink.ts";\nimport font from "../../../../fonts/game/face.woff2?url";\nexport default { ink, font };\n');
    write(s.repo, "tools/palette/ink.ts", "export const ink = '#f07b1f';\n");
    write(s.repo, "fonts/game/face.woff2", "a font\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "hollow's client imports a palette and a font"]);
    run(graphics, ["sparse-checkout", "set", "--cone", "yard", "docs/yard", "art-runs/yard-hollow"]);
    run(graphics, ["checkout", "-q", "--detach", run(s.repo, ["rev-parse", "HEAD"]).trim()]);
    expect(existsSync(join(graphics, "tools/palette/ink.ts"))).toBe(false);
    expect(clientImports(graphics, "hollow").missing).toEqual(["fonts/game", "tools/palette"]);
    expect(holdCones(graphics, "hollow", "graphics")).toBeNull();
    expect(clientImports(graphics, "hollow").missing).toEqual([]);
    expect(run(graphics, ["sparse-checkout", "list"]).trim().split("\n")).toEqual(["art-runs/yard-hollow", "docs/yard", "fonts/game", "tools/palette", "yard"]);
  });

  it("with no hand step: a held shared lane's stage ends under this code, and that end adopts the four", async () => {
    const { s, shared } = sharedMachine();
    const warren = { repo: s.repo, game: "warren", stage: "T6" };
    write(whereStage(warren), "yard/games/warren/art/hero.txt", "a hero\n");
    expect(checkpoint({ ...warren, unit: "the style", paths: ["yard/games/warren/art"] }).ok).toBe(true);
    const end = await endStage({ ...warren, runs: null });
    expect(end.state, JSON.stringify(end.faults)).toBe("merged");
    expect(readRecord(s.repo, "warren", "graphics")).toMatchObject({ state: "free", worktree: shared["graphics"], last: { stage: "T6" } });
    // The other held lane is its holder's still, adopted in place by that end's first record write.
    expect(readRecord(s.repo, "hollow", "gameplay")).toMatchObject({ state: "held", stage: "T2", worktree: shared["gameplay"] });
    expect((JSON.parse(readFileSync(configPath(s.repo), "utf8")) as { worktrees?: unknown }).worktrees).toBeUndefined();
  });
});

describe("a seat's scratch folder", () => {
  // HM (2026-12-10): the third game's story draft and the second game's style draft, by the outside model, wrote the
  // same event, exit and last-message files in the session's one scratch folder at once.
  it("two seats of two games in one stage and round get folders of their own, outside every checkout", () => {
    const s = fresh();
    const folder = (game: string) => {
      const r = yard(["stage", "scratch", "T2", "--game", game, "--round", "r1", "--part", "p0", "--seat", "draft-codex", "--repo", s.repo]);
      expect(r.code, r.err).toBe(0);
      return r.out.trim();
    };
    const hollow = folder("hollow");
    const warren = folder("warren");
    expect(hollow).not.toBe(warren);
    expect(hollow).toBe(join(realpathSync(s.root), "lanes", "hollow", "scratch", "T2", "r1", "p0", "draft-codex"));
    for (const f of [hollow, warren]) {
      expect(existsSync(f)).toBe(true);
      const inside = run(s.repo, ["worktree", "list", "--porcelain"]).split("\n").filter((l) => l.startsWith("worktree ")).map((l) => realpathSync(l.slice(9)));
      for (const w of inside) expect(f.startsWith(`${w}/`), `${f} in ${w}`).toBe(false);
    }
    // Another seat, part or round of one game is another folder too.
    expect(new Set([hollow, folder("hollow")]).size).toBe(1);
    const other = yard(["stage", "scratch", "T2", "--game", "hollow", "--round", "r2", "--part", "p0", "--seat", "draft-codex", "--repo", s.repo]).out.trim();
    expect(other).not.toBe(hollow);
  });
});

describe("a seat's check in a lane (T2-lane-verdict)", () => {
  it("writes its verdicts outside the lane, under the game's scratch, so the stage's end passes", async () => {
    const s = fresh();
    // The run folders tracked, as in the repository: a verdict file in a lane is work the end refuses.
    write(s.repo, ".gitignore", "");
    run(s.repo, ["commit", "-qam", "the run folders tracked"]);
    run(s.repo, ["push", "-q", "origin", "main"]);
    const a = { repo: s.repo, game: "demo", stage: "T2" };
    expect(startStage(a).ok).toBe(true);
    const lane = whereStage(a);
    write(lane, "yard/games/demo/bible/story.md", "the story\n");
    expect(checkpoint({ ...a, unit: "the story", paths: ["yard/games/demo/bible"] }).ok).toBe(true);
    // What `yard check --stage T2 --game demo` does last, run in the lane's yard/ with no --runs (cmd/check.ts).
    const file = { game: "demo", ran: { stage: "T2" }, at: "2026-12-10T09:00:00.000Z", machine: {}, plan: {}, classes: {}, verdicts: [], refused: [], blocking: [] } as unknown as Parameters<typeof writeVerdictFile>[1];
    const home = verdictsHome(join(lane, "yard"));
    expect(home).toBe(join(realpathSync(s.root), "lanes", "demo", "scratch", "checks"));
    const written = writeVerdictFile(home, file);
    expect(written.startsWith(`${lane}/`)).toBe(false);
    const end = await endStage({ ...a, runs: null });
    expect(end.state, JSON.stringify(end.faults)).toBe("merged");
    // Where the check wrote before: in the lane's tree, which the end refuses.
    expect(startStage({ ...a, stage: "T3" }).ok).toBe(true);
    writeVerdictFile(join(whereStage({ ...a, stage: "T3" }), "yard", "runs"), { ...file, ran: { stage: "T3" } });
    const refused = await endStage({ ...a, stage: "T3", runs: null });
    expect([refused.state, codes(refused.faults)]).toEqual(["refused", ["lane.dirty"]]);
    rmSync(join(whereStage({ ...a, stage: "T3" }), "yard", "runs", "demo"), { recursive: true });
  });

  it("anywhere but a lane, writes them where it always did", () => {
    expect(verdictsHome(YARD)).toBe(join(YARD, "runs"));
  });

  // Ask T5-strength-out (the third game): a seat's `yard check --stage T5` in the gameplay lane made the strength measure
  // under the lane's own runs folder, which the stage's end refuses as work in no checkpoint.
  it("keeps a measure the gate makes outside the lane too, and reads it there", () => {
    const s = fresh();
    const a = { repo: s.repo, game: "demo", stage: "T5" };
    expect(startStage(a).ok).toBe(true);
    const yard = join(whereStage(a), "yard");
    const ctx = { gameId: "demo", root: yard, runs: join(yard, "runs") } as unknown as Parameters<typeof madeRuns>[0];
    expect(madeRuns(ctx)).toBe(join(realpathSync(s.root), "lanes", "demo", "scratch", "runs"));
    expect(madeRuns({ ...ctx, runs: "/elsewhere/runs" })).toBe("/elsewhere/runs");
    expect(madeRuns({ ...ctx, root: YARD, runs: join(YARD, "runs") })).toBe(join(YARD, "runs"));
  });
});
