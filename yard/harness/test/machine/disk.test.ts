// The disk plan (BUILD.md N4a: "Three kinds of build are kept and an older one is removed"; "`yard new`'s disk plan
// refuses on a volume made too small"; the brief: sparse lanes, pruning by rule, and the temp sweep). Every volume here
// is made up and every folder is in the OS temp folder.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  GiB,
  MB,
  duBytes,
  fits,
  laneCones,
  makeSparseLane,
  parseAge,
  planFits,
  planFor,
  pruneBuilds,
  pruneByAge,
  pruneRounds,
  setLaneCones,
  stageNeedsArt,
  suitePrefixes,
  sweepTemp,
  testVolume,
  trackedBytes,
} from "../../run/disk.ts";
import { scratch } from "./scratch.ts";

const s = scratch("disk");
afterAll(() => s.cleanup());

const old = (path: string, hoursAgo: number): void => {
  const t = new Date(Date.now() - hoursAgo * 3_600_000);
  utimesSync(path, t, t);
};

describe("volumes and the floor", () => {
  it("a made-up volume's free space is its size less what lies under its folder", () => {
    const root = s.dir("vol");
    writeFileSync(join(root, "a.bin"), Buffer.alloc(300_000));
    const v = testVolume(root, 1_000_000);
    expect(v.free()).toBe(700_000);
    expect(fits(v, 200_000, "a write", 400_000).ok).toBe(true);
    const no = fits(v, 400_000, "a write", 400_000);
    expect(no.ok).toBe(false);
    expect(no.lines[0]).toMatch(/refused, 100 kB short/);
  });
});

describe("the plan", () => {
  const inputs = { pictures: 200, bytesPerPicture: 5 * MB, buildBytes: 90 * MB, laneCheckout: 60 * MB, laneModules: 300 * MB, artLanes: 1, simOutput: 50 * MB, how: {} };

  it("counts the pictures twice and once more for the lane that holds them, three builds, four lanes, sim output", () => {
    const p = planFor("toy", inputs);
    expect(p.total).toBe(3 * 200 * 5 * MB + 3 * 90 * MB + 4 * 60 * MB + 4 * 300 * MB + 50 * MB);
    expect(p.floor).toBe(5 * GiB);
  });

  it("`yard new`'s plan refuses on a volume made too small, and passes on one that holds it with the floor", () => {
    const p = planFor("toy", inputs);
    const root = s.dir("new-game-volume");
    const small = planFits(p, testVolume(root, p.total + p.floor - 1));
    expect(small.ok).toBe(false);
    expect(small.lines.join("\n")).toMatch(/toy's disk plan: .* refused/);
    expect(planFits(p, testVolume(root, p.total + p.floor)).ok).toBe(true);
  });
});

// A scratch repository: the yard, its documents, an art run and the rest of the old project.
function repo(): string {
  const cfg = s.write("git/gitconfig", "[user]\n\tname = yard test\n\temail = test@example.com\n[init]\n\tdefaultBranch = main\n[advice]\n\tdetachedHead = false\n");
  process.env["GIT_CONFIG_GLOBAL"] = cfg;
  process.env["GIT_CONFIG_NOSYSTEM"] = "1";
  const r = s.dir("repo");
  execFileSync("git", ["init", "-q", r]);
  s.write("repo/yard/harness/graph.ts", "export {};\n");
  s.write("repo/docs/yard/four/story.md", "a story\n");
  s.write("repo/art-runs/yard-toy/final/B/door.webp", "x".repeat(40_000));
  s.write("repo/frontend/public/scp-art/big.png", "y".repeat(400_000));
  // An LFS pointer: counted at the size of the file it points to.
  s.write("repo/assets/card_art/c.png", "version https://git-lfs.github.com/spec/v1\noid sha256:" + "a".repeat(64) + "\nsize 2000000\n");
  execFileSync("git", ["-C", r, "add", "-A"]);
  execFileSync("git", ["-C", r, "commit", "-qm", "base"]);
  return r;
}

describe("sparse lanes", () => {
  let r = "";
  beforeAll(() => {
    r = repo();
  });

  it("counts an LFS pointer at the size it points to", () => {
    expect(trackedBytes(r, "HEAD", ["assets"])).toBe(2_000_000);
    expect(trackedBytes(r, "HEAD", ["yard", "docs/yard"])).toBe("export {};\n".length + "a story\n".length);
  });

  it("refuses a lane on a volume made too small, and makes nothing", () => {
    const before = execFileSync("git", ["-C", r, "worktree", "list"], { encoding: "utf8" });
    const lane = join(s.root, "lanes", "small");
    const fit = makeSparseLane(r, lane, "HEAD", { volume: testVolume(s.dir("lane-volume"), 4 * GiB), floor: 5 * GiB });
    expect(fit.ok).toBe(false);
    expect(fit.lines[0]).toMatch(/the lane at small: .* refused/);
    expect(existsSync(lane)).toBe(false);
    expect(execFileSync("git", ["-C", r, "worktree", "list"], { encoding: "utf8" })).toBe(before);
  });

  it("makes a lane that holds the yard and its documents only, and adds the art run for a stage that needs it", () => {
    const lane = join(s.root, "lanes", "graphics");
    const roomy = testVolume(s.dir("roomy"), 100 * GiB);
    expect(makeSparseLane(r, lane, "HEAD", { volume: roomy, floor: GiB }).ok).toBe(true);
    expect(readdirSync(lane).filter((f) => f !== ".git").sort()).toEqual(["docs", "yard"]);
    expect(existsSync(join(lane, "yard/harness/graph.ts"))).toBe(true);
    expect(existsSync(join(lane, "frontend"))).toBe(false);

    expect(stageNeedsArt("G3")).toBe(true);
    expect(stageNeedsArt("A3")).toBe(false);
    expect(setLaneCones(lane, laneCones("G3", "art-runs/yard-toy"), { volume: roomy, floor: GiB }).ok).toBe(true);
    expect(existsSync(join(lane, "art-runs/yard-toy/final/B/door.webp"))).toBe(true);
    // Refused on a small volume: the art run's bytes and the floor do not fit.
    expect(setLaneCones(lane, laneCones("A3", "art-runs/yard-toy"), { volume: roomy, floor: GiB }).ok).toBe(true);
    expect(existsSync(join(lane, "art-runs"))).toBe(false);
    const tight = setLaneCones(lane, laneCones("G3", "art-runs/yard-toy"), { volume: testVolume(s.dir("tight"), 1000), floor: 0 });
    expect(tight.ok).toBe(false);
    expect(existsSync(join(lane, "art-runs"))).toBe(false);
    execFileSync("git", ["-C", r, "worktree", "remove", "--force", lane]);
  });
});

describe("pruning by rule", () => {
  it("sim output keeps the last two rounds of each stage", () => {
    const jobs = s.dir("runs/toy/jobs");
    for (const st of ["A5", "F3"]) for (const n of [1, 2, 3, 10]) writeFileSync(join(s.dir(`runs/toy/jobs/${st}/r${n}/p0`), "c1.json"), "{}");
    const dry = pruneRounds(jobs, { dryRun: true });
    expect(dry.removed.map((x) => x.path.slice(jobs.length + 1)).sort()).toEqual(["A5/r1", "A5/r2", "F3/r1", "F3/r2"]);
    expect(existsSync(join(jobs, "A5/r1"))).toBe(true);
    pruneRounds(jobs);
    expect(readdirSync(join(jobs, "A5")).sort()).toEqual(["r10", "r3"]);
  });

  it("three kinds of build are kept and an older one is removed", () => {
    const b = s.dir("builds");
    for (const c of ["aaaaaaa1", "bbbbbbb2", "ccccccc3", "ddddddd4"]) writeFileSync(join(s.dir(`builds/${c}`), "index.html"), "<p>");
    writeFileSync(join(b, "stop"), "aaaaaaa1\n"); // the build at the last stop
    mkdirSync(join(b, "runs"));
    writeFileSync(join(b, "runs", "owner-run-7.json"), JSON.stringify({ build: "bbbbbbb2" })); // a run in progress stays on its build
    symlinkSync("ccccccc3", join(b, "latest")); // the latest
    const p = pruneBuilds(b);
    expect(p.removed.map((x) => x.path.split("/").pop())).toEqual(["ddddddd4"]);
    expect(readdirSync(b).filter((f) => /^[0-9a-f]{7,}$/.test(f)).sort()).toEqual(["aaaaaaa1", "bbbbbbb2", "ccccccc3"]);
    expect(p.lines.join("\n")).toMatch(/kept bbbbbbb2: a run in progress/);
  });

  it("a cache keeps what is younger than its age", () => {
    const c = s.dir("cache");
    writeFileSync(join(c, "new.json"), "{}");
    writeFileSync(join(c, "old.json"), "{}");
    old(join(c, "old.json"), 24 * 20);
    expect(pruneByAge(c, parseAge("14d")).removed.map((x) => x.path.split("/").pop())).toEqual(["old.json"]);
    expect(readdirSync(c)).toEqual(["new.json"]);
  });
});

describe("the temp sweep", () => {
  it("removes only this suite's folders: a known prefix, its exact suffix, older than the age; a shared prefix only with its own files", () => {
    const src = s.dir("src");
    writeFileSync(join(src, "a.test.ts"), 'const d = mkdtempSync(join(tmpdir(), "yard-toy-"));\nconst c = mkdtempSync(join(tmpdir(), "census-")); // writes cov.json\n');
    writeFileSync(join(src, "b.test.ts"), 'freshDir("yard-cli-");\nmkdtempSync(join(tmpdir(), `yard-${tag}-`));\n');
    expect(suitePrefixes(src).map((p) => p.prefix).sort()).toEqual(["census-", "yard-cli-", "yard-toy-"]);

    const tmp = s.dir("tmp");
    const mk = (name: string, files: Record<string, string>, hoursAgo: number): void => {
      const d = join(tmp, name);
      mkdirSync(d);
      for (const [f, t] of Object.entries(files)) writeFileSync(join(d, f), t);
      old(d, hoursAgo);
    };
    mk("yard-toy-Ab3dE9", { "x.txt": "1" }, 30); // ours, old
    mk("yard-cli-Zz9Zz9", {}, 30); // ours, old, empty
    mk("yard-toy-Qq1Qq1", { "x.txt": "1" }, 1); // ours, young
    mk("census-Kk2Kk2", { "cov.json": "{}" }, 30); // a shared prefix holding what our test writes
    mk("census-Mm3Mm3", { "other.bin": "?" }, 30); // a shared prefix holding something else: not ours
    mk("yard-toy-TooLong7", {}, 30); // not mkdtemp's suffix
    mk("yard-play-tuned-Aa1Aa1", {}, 30); // a prefix our code does not make
    writeFileSync(join(tmp, "yard-toy-File12"), "a file, not a folder");
    old(join(tmp, "yard-toy-File12"), 30);

    const dry = sweepTemp({ root: src, tmp, olderThanMs: parseAge("1d"), dryRun: true });
    expect(dry.removed).toBe(3);
    expect(readdirSync(tmp)).toHaveLength(8);
    const r = sweepTemp({ root: src, tmp, olderThanMs: parseAge("1d") });
    expect(r.rows.map((x) => [x.prefix, x.count, x.files]).sort()).toEqual([
      ["census-", 1, ["a.test.ts"]],
      ["yard-cli-", 1, ["b.test.ts"]],
      ["yard-toy-", 1, ["a.test.ts"]],
    ]);
    expect(readdirSync(tmp).sort()).toEqual(["census-Mm3Mm3", "yard-play-tuned-Aa1Aa1", "yard-toy-File12", "yard-toy-Qq1Qq1", "yard-toy-TooLong7"]);
    expect(r.lines[0]).toMatch(/removed 3 of this suite's folders older than 1d/);
  });

  it("reads the repository's own prefixes, the leaking suites among them", () => {
    const prefixes = suitePrefixes(join(import.meta.dirname, "..", "..", ".."));
    const by = new Map(prefixes.map((p) => [p.prefix, p.files]));
    expect(by.get("yard-cli-")).toContain("packages/players/test/cli.test.ts");
    expect(by.get("census-")).toContain("packages/sim/test/census-reach.test.ts");
    expect(by.get("yard-n4a-")).toEqual(["harness/test/machine/scratch.ts"]);
  });

  it("parses ages", () => {
    expect(parseAge("2d")).toBe(2 * 86_400_000);
    expect(parseAge("90m")).toBe(90 * 60_000);
    expect(() => parseAge("soon")).toThrow(/not an age/);
    expect(duBytes(join(s.root, "nothing-here"))).toBe(0);
  });
});
