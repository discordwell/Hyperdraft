// The watch over hosted builds (src/readings-watch.ts) on a made-up repository with a remote of its own: a release
// moves, the build is read, and its page is on the trunk whatever else happens there meanwhile.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tempDir } from "../../tmp/src/index.ts";
import type { Hosted, Watch } from "../src/readings-watch.ts";
import { READINGS, brought, checked, due, fetched, hostedBefore, look, ready } from "../src/readings-watch.ts";

/** Nobody's own git settings: the watch's own git calls read them from the environment. */
const MADE_UP = { GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t", GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
const ENV = { ...process.env, ...MADE_UP };
const before = Object.keys(MADE_UP).map((k) => [k, process.env[k]] as const);
beforeAll(() => void Object.assign(process.env, MADE_UP));
afterAll(() => before.forEach(([k, v]) => (v === undefined ? delete process.env[k] : (process.env[k] = v))));

type World = { readonly remote: string; readonly w: Watch; readonly other: string; readonly log: string[]; readonly reads: string[]; readonly time: { now: number }; readonly branches: Set<string> };

const run = (cwd: string, ...args: string[]): string => {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: ENV });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
};
const put = (dir: string, file: string, text: string): void => {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), text);
};
/** Another person's change to a branch, pushed. */
let clock = 1_760_000_000;
function change(o: World, branch: string, files: Readonly<Record<string, string>>): void {
  run(o.other, "fetch", "-q", "origin");
  run(o.other, "checkout", "-q", "--detach", o.branches.has(branch) ? `origin/${branch}` : "origin/main");
  o.branches.add(branch);
  for (const [f, t] of Object.entries(files)) put(o.other, f, t);
  run(o.other, "add", "-A");
  const at = `${(clock += 60)} +0000`;
  spawnSync("git", ["commit", "-qm", `change ${Object.keys(files).join(" ")}`], { cwd: o.other, env: { ...ENV, GIT_COMMITTER_DATE: at, GIT_AUTHOR_DATE: at } });
  run(o.other, "push", "-q", "origin", `HEAD:refs/heads/${branch}`);
}
const release = (o: World, game: string, commit: string): void => change(o, "main", { [`yard/games/${game}/release.json`]: JSON.stringify({ commit }) });
const onTrunk = (o: World, file: string): string => run(o.remote, "show", `yard-trunk:${file}`);

/** What a reading leaves: a page and facts that name the build. */
const pageOf = (h: Hosted, to: string, last: string | null): void => {
  writeFileSync(join(to, `${h.game}.md`), `# ${h.game} ${h.commit}\n`);
  writeFileSync(join(to, `${h.game}.json`), JSON.stringify({ commit: h.commit, before: h.before, last: last === null ? null : (JSON.parse(readFileSync(last, "utf8")) as { commit: string }).commit }));
};

function made(reader?: (o: World, h: Hosted) => void): World {
  const root = tempDir("readings-watch-");
  const [remote, repo, other] = ["remote.git", "repo", "other"].map((d) => join(root, d)) as [string, string, string];
  run(root, "init", "-q", "--bare", "-b", "main", remote);
  run(root, "clone", "-q", remote, other);
  put(other, "yard/README.md", "the yard\n");
  run(other, "add", "-A");
  run(other, "commit", "-qm", "start");
  run(other, "push", "-q", "origin", "HEAD:refs/heads/main", "HEAD:refs/heads/yard-trunk");
  run(root, "clone", "-q", remote, repo);
  const [log, reads, time] = [[] as string[], [] as string[], { now: 1_000_000 }];
  const o: World = {
    ...{ remote, other, log, reads, time, branches: new Set(["main", "yard-trunk"]) },
    w: checked({
      ...{ repo, worktree: join(root, "readings"), state: join(root, "state"), remote: "origin", main: "main", trunk: "yard-trunk" },
      read: async (h, to, last) => {
        reads.push(`${h.game} ${h.commit}`);
        reader?.(o, h);
        pageOf(h, to, last);
      },
      say: (l) => void log.push(l),
      now: () => time.now,
    }),
  };
  return o;
}

describe("the watch over hosted builds", () => {
  it("reads a build when a release moves, puts its page and facts on the trunk, and reads it once", async () => {
    const o = made();
    expect(await look(o.w)).toBe(false);
    release(o, "reef", "aaa1");
    expect(await look(o.w)).toBe(true);
    expect(onTrunk(o, `${READINGS}/reef.md`)).toBe("# reef aaa1");
    expect(await look(o.w)).toBe(false);
    expect(o.reads).toEqual(["reef aaa1"]);
    release(o, "reef", "aaa2");
    await look(o.w);
    // The build read before is handed to the next reading.
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toEqual({ commit: "aaa2", before: "aaa1", last: "aaa1" });
  });

  it("names the build hosted just before, and hands over its facts only if it was that one that was read", async () => {
    const o = made();
    release(o, "reef", "aaa1");
    await look(o.w);
    release(o, "reef", "aaa2");
    // The same build, its release file changed in another way.
    change(o, "main", { "yard/games/reef/release.json": JSON.stringify({ commit: "aaa2", note: "n" }) });
    release(o, "reef", "aaa3");
    await look(o.w);
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toEqual({ commit: "aaa3", before: "aaa2", last: null });
  });

  it("the build before one is the one hosted before it, however many have been hosted since", () => {
    const o = made();
    const before = (commit: string): string | null => hostedBefore(o.other, "HEAD", "reef", commit);
    expect(before("aaa1")).toBeNull();
    for (const c of ["aaa1", "aaa2", "aaa3"]) release(o, "reef", c);
    expect(["aaa1", "aaa2", "aaa3", "never hosted"].map(before)).toEqual([null, "aaa1", "aaa2", "aaa3"]);
  });

  it("reads only the newest of a game's builds, and first the game that moved last", async () => {
    const o = made();
    release(o, "reef", "aaa1");
    release(o, "barn", "bbb1");
    release(o, "reef", "aaa2");
    while (await look(o.w));
    expect(o.reads).toEqual(["reef aaa2", "barn bbb1"]);
  });

  it("changes nothing of the trunk but the readings, and nothing of main", async () => {
    const o = made();
    release(o, "reef", "aaa1");
    const [main, trunk] = [run(o.remote, "rev-parse", "main"), run(o.remote, "rev-parse", "yard-trunk")];
    await look(o.w);
    expect(run(o.remote, "rev-parse", "main")).toBe(main);
    expect(run(o.remote, "diff", "--name-only", trunk, "yard-trunk").split("\n").sort()).toEqual([`${READINGS}/reef.json`, `${READINGS}/reef.md`]);
    expect(() => checked({ ...o.w, trunk: "main" })).toThrow(/never to main/);
  });

  it("meets a push by someone else: merges it and pushes again, and both are on the trunk", async () => {
    const o: World = made((world) => change(world, "yard-trunk", { "yard/notes.md": `n${world.reads.length}\n` }));
    release(o, "reef", "aaa1");
    await look(o.w);
    // Now one that lands between its fetch and its push.
    const hook = join(o.w.repo, ".git/hooks/pre-push");
    put(o.w.repo, ".git/hooks/pre-push", `#!/bin/sh\n[ -e "${hook}.done" ] && exit 0\ntouch "${hook}.done"\ncd "${o.other}" && unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX && git fetch -q origin && git checkout -q --detach origin/yard-trunk && echo late > yard/late.md && git add -A && git commit -qm late && git push -q origin HEAD:refs/heads/yard-trunk\n`);
    spawnSync("chmod", ["+x", hook]);
    release(o, "barn", "bbb1");
    await look(o.w);
    expect(o.log.filter((l) => l.includes("refused"))).toHaveLength(1);
    expect([onTrunk(o, "yard/late.md"), onTrunk(o, "yard/notes.md"), onTrunk(o, `${READINGS}/reef.md`), onTrunk(o, `${READINGS}/barn.md`)]).toEqual(["late", "n2", "# reef aaa1", "# barn bbb1"]);
  });

  it("a reading that fails is logged, waits, holds up no other game, and is tried again", async () => {
    let broken = true;
    const o = made((_, h) => {
      if (broken && h.game === "reef") throw new Error("the build has no cards");
    });
    release(o, "barn", "bbb1");
    release(o, "reef", "aaa1");
    while (await look(o.w));
    expect(o.reads).toEqual(["reef aaa1", "barn bbb1"]);
    expect(o.log.join("\n")).toContain("reef: FAILED on aaa1: the build has no cards");
    broken = false;
    o.time.now += 11 * 60_000;
    while (await look(o.w));
    expect(o.reads).toEqual(["reef aaa1", "barn bbb1", "reef aaa1"]);
    expect(onTrunk(o, `${READINGS}/reef.md`)).toBe("# reef aaa1");
  });

  it("stopped anywhere, it goes on: a page made and not pushed, a git lock left behind, a merge half done", async () => {
    const o = made();
    release(o, "reef", "aaa1");
    fetched(o.w);
    ready(o.w);
    const dir = o.w.worktree;
    // Committed here and never pushed, while someone else wrote the same page.
    put(dir, `${READINGS}/reef.md`, "# reef from here\n");
    run(dir, "add", "--", READINGS);
    run(dir, "commit", "-qm", "half", "--", READINGS);
    change(o, "yard-trunk", { [`${READINGS}/reef.md`]: "# reef from there\n" });
    run(dir, "fetch", "-q", "origin");
    spawnSync("git", ["merge", "-q", "origin/yard-trunk"], { cwd: dir, env: ENV });
    expect(run(dir, "rev-parse", "MERGE_HEAD")).not.toBe("");
    writeFileSync(join(run(dir, "rev-parse", "--absolute-git-dir"), "index.lock"), "");
    expect(due(o.w)?.game).toBe("reef");
    await look(o.w);
    expect(o.log.join("\n")).not.toContain("FAILED");
    expect(onTrunk(o, `${READINGS}/reef.md`)).toBe("# reef aaa1");
  });

  it("brings in a build that stands on a branch nobody fetched", () => {
    const o = made();
    change(o, "reef/main", { "yard/games/reef/a.ts": "a\n" });
    const commit = run(o.remote, "rev-parse", "reef/main");
    expect(brought(o.w.repo, "origin", commit)).toBe(commit);
    expect(brought(o.w.repo, "origin", "1".repeat(40))).toBeNull();
  });

  it("a remote it cannot reach is logged and tried again", async () => {
    const o = made();
    release(o, "reef", "aaa1");
    run(o.w.repo, "remote", "set-url", "origin", `${o.remote}.gone`);
    expect(await look(o.w)).toBe(false);
    expect(o.log.join("\n")).toContain("could not fetch");
    run(o.w.repo, "remote", "set-url", "origin", o.remote);
    expect(await look(o.w)).toBe(true);
  });

  it("will not use a folder that is not its own", () => {
    const o = made();
    fetched(o.w);
    expect(() => ready({ ...o.w, worktree: o.other })).toThrow(/a worktree of its own/);
  });
});
