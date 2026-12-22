// The watch over hosted builds (src/readings-watch.ts) on a made-up repository with a remote of its own: a release
// moves, the build is read, and its page is on the trunk whatever else happens there meanwhile.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tempDir } from "../../tmp/src/index.ts";
import type { Facts } from "../src/reading.ts";
import { factsOf } from "../src/reading.ts";
import { filed } from "../src/reading-words.ts";
import type { Hosted, Watch } from "../src/readings-watch.ts";
import { READINGS, brought, checked, due, fetched, hostedBefore, judgedOtherwise, look, overtaken, ready, sameRules } from "../src/readings-watch.ts";
import { lostTo } from "./reading-world.ts";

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
  writeFileSync(join(to, `${h.game}.json`), JSON.stringify({ commit: h.commit, before: h.before, last: last === null ? null : (JSON.parse(readFileSync(last, "utf8")) as { commit: string }).commit, words: last === null ? null : readFileSync(last.replace(/json$/, "md"), "utf8") }));
};

function made(reader?: (o: World, h: Hosted) => void, leaves: typeof pageOf = pageOf): World {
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
      read: async (h, to, last, newer) => {
        reads.push(`${h.game} ${h.commit}`);
        reader?.(o, h);
        if (newer()) return "overtaken";
        leaves(h, to, last);
        return "read";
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
    // The page of the build read before is handed to the next reading, facts and words.
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toEqual({ commit: "aaa2", before: "aaa1", last: "aaa1", words: "# reef aaa1\n" });
  });

  it("names the build hosted just before, and hands over the page there is, though builds between went unread", async () => {
    const o = made();
    release(o, "reef", "aaa1");
    await look(o.w);
    release(o, "reef", "aaa2");
    // The same build, its release file changed in another way.
    change(o, "main", { "yard/games/reef/release.json": JSON.stringify({ commit: "aaa2", note: "n" }) });
    release(o, "reef", "aaa3");
    await look(o.w);
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toMatchObject({ commit: "aaa3", before: "aaa2", last: "aaa1" });
  });

  it("the build before one is the one hosted before it, however many have been hosted since", () => {
    const o = made();
    const before = (commit: string): string | null => hostedBefore(o.other, "HEAD", "reef", commit);
    expect(before("aaa1")).toBeNull();
    for (const c of ["aaa1", "aaa2", "aaa3"]) release(o, "reef", c);
    expect(["aaa1", "aaa2", "aaa3", "never hosted"].map(before)).toEqual([null, "aaa1", "aaa2", "aaa3"]);
  });

  it("goes by the build a page's title names, where a person wrote it over the facts of an earlier reading", async () => {
    const o = made();
    const [first, second, third] = [1, 2, 3].map((n) => {
      change(o, "main", { "yard/games/reef/cards.ts": `${n}\n` });
      const commit = run(o.remote, "rev-parse", "main");
      release(o, "reef", commit);
      return commit;
    }) as [string, string, string];
    const page = (commit: string): Record<string, string> => ({ [`${READINGS}/reef.md`]: `# Reef: the build of today, 18:21 (${commit.slice(0, 9)}), read by 18:24\n\n- By hand.\n` });
    change(o, "yard-trunk", { [`${READINGS}/reef.json`]: JSON.stringify({ commit: first }), ...page(third) });
    expect(await look(o.w)).toBe(false);
    // Of the build before it: this one is still to be read, and what is handed over is that page and not an older one.
    change(o, "yard-trunk", page(second));
    expect(await look(o.w)).toBe(true);
    expect(o.reads).toEqual([`reef ${third}`]);
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toMatchObject({ words: page(second)[`${READINGS}/reef.md`] });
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

  /** A build of a game on its own branch, these files changed, and its release. */
  const built = (o: World, files: Readonly<Record<string, string>>): string => {
    change(o, "reef/main", files);
    const commit = run(o.remote, "rev-parse", "reef/main");
    release(o, "reef", commit);
    return commit;
  };

  it("a build with the rules of the one its page was read on is not played: the page says it stands for it, once", async () => {
    const o = made();
    const first = built(o, { "yard/games/reef/content/cards.ts": "1\n", "yard/games/reef/client/skin.css": "a\n" });
    await look(o.w);
    const second = built(o, { "yard/games/reef/client/skin.css": "b\n" });
    expect(await look(o.w)).toBe(true);
    const page = `# reef ${first}\n- The build ${second.slice(0, 9)}, hosted after it, has the same rules, so this page stands for it: only what is seen or heard changed.`;
    expect(onTrunk(o, `${READINGS}/reef.md`)).toBe(page);
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toMatchObject({ commit: first });
    expect(await look(o.w)).toBe(false);
    expect(o.reads).toHaveLength(1);
    // The next that plays otherwise is read, beside the page that stood.
    built(o, { "yard/games/reef/content/cards.ts": "2\n" });
    await look(o.w);
    expect(o.reads).toHaveLength(2);
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toMatchObject({ last: first, before: second, words: `${page}\n` });
  });

  it("a reading too short to say anything leaves the page on the trunk, with a line for its build, and is not begun again", async () => {
    const plays = new Map<string, number>();
    const o: World = made(undefined, (h, to, last) => {
      const played = Array.from({ length: plays.get(h.commit)! }, (_, seed) => ({ arm: { arm: "plain", who: "strongest", quick: false } as const, row: { ...lostTo(2, 2), seed, deck: [h.commit] } }));
      const facts = factsOf({ ...{ game: h.game, title: "Reef", commit: h.commit, built: "2026-12-20", read: "2026-12-22", minutes: 9, played, failed: [], refused: [], pilot: null, before: null, paid: false, kinds: [], stated: true }, cardName: (id) => id });
      const its = filed(facts, last === null ? null : (JSON.parse(readFileSync(last, "utf8")) as Facts), last === null ? null : readFileSync(last.replace(/json$/, "md"), "utf8"));
      writeFileSync(join(to, `${h.game}.md`), its.text);
      writeFileSync(join(to, `${h.game}.json`), JSON.stringify(its.facts));
    });
    const next_ = async (n: number): Promise<{ readonly commit: string; readonly page: string; readonly on: string }> => {
      const commit = built(o, { "yard/games/reef/content/cards.ts": `${plays.size}\n` });
      plays.set(commit, n);
      while (await look(o.w));
      return { commit, page: onTrunk(o, `${READINGS}/reef.md`), on: (JSON.parse(onTrunk(o, `${READINGS}/reef.json`)) as Facts).commit };
    };
    const [full, thin] = [await next_(60), await next_(9)];
    expect(thin.on).toBe(full.commit);
    expect(thin.page).toBe(full.page.replace("\n\n- ", `\n\n- The build ${thin.commit.slice(0, 9)}, hosted after this one, is not read: there was time for 9 runs only, too few to say anything of it. So this page stays.\n- `));
    expect(o.log.at(-1)).toContain(`${thin.commit.slice(0, 9)} had too few runs: the page there is stays`);
    expect(o.reads).toHaveLength(2);
    const third = await next_(30);
    expect(third.on).toBe(third.commit);
    expect(third.page).not.toContain("is not read");
  });

  it("a build is left for a newer one with other rules, which is read at once; one that only looks otherwise lets it finish", async () => {
    const o: World = made((world) => {
      if (world.reads.length === 1) built(world, { "yard/games/reef/client/skin.css": "b\n" });
      if (world.reads.length === 2) built(world, { "yard/games/reef/content/cards.ts": "3\n" });
    });
    const first = built(o, { "yard/games/reef/content/cards.ts": "1\n" });
    await look(o.w);
    expect(onTrunk(o, `${READINGS}/reef.md`)).toBe(`# reef ${first}`);
    while (await look(o.w));
    expect(o.reads).toHaveLength(1);
    const second = built(o, { "yard/games/reef/content/cards.ts": "2\n" });
    while (await look(o.w));
    const third = run(o.remote, "rev-parse", "reef/main");
    expect(o.reads.slice(1)).toEqual([`reef ${second}`, `reef ${third}`]);
    expect(JSON.parse(onTrunk(o, `${READINGS}/reef.json`))).toMatchObject({ commit: third, before: second, last: first });
    expect(o.log.join("\n")).not.toContain("FAILED");
    expect(overtaken(o.w, { game: "reef", commit: third, before: second, moved: 0 })).toBe(false);
  });

  it("tells a change of the rules from one that is only seen, heard, told or tested, wherever the game keeps its cards", () => {
    const o = made();
    const own = "yard/games/reef";
    const start = built(o, { [`${own}/game.json`]: JSON.stringify({ pack: { module: "yard/packages/content-sea/src/index.ts" } }), "yard/packages/content-sea/src/cards.ts": "1\n", "yard/packages/core/src/run.ts": "1\n", "yard/packages/sim/src/policy.ts": "1\n" });
    const differs = (files: Readonly<Record<string, string>>): boolean => {
      const [a, b] = [run(o.remote, "rev-parse", "reef/main"), built(o, files)];
      expect(brought(o.w.repo, "origin", b)).toBe(b);
      return !sameRules(o.w.repo, "reef", a, b);
    };
    const seen = [`${own}/client/app.ts`, `${own}/art/a.png`, `${own}/audio/b.ts`, `${own}/bible/story.ts`, `${own}/test/c.ts`, `${own}/release.json`, `${own}/make.mjs`, `${own}/content/cards.test.ts`, `${own}/content/notes.md`, "yard/packages/core/src/text/en.ts", "yard/packages/core/src/view.ts", "yard/packages/content-sea/src/wiki/w.ts", "yard/packages/sim/src/kit-row.ts", "yard/packages/sim/src/reading-words.ts", "yard/packages/client/src/x.ts"];
    for (const f of seen) expect([f, differs({ [f]: "2\n" })]).toEqual([f, false]);
    const rules = [`${own}/content/cards.ts`, `${own}/value.ts`, `${own}/players/run-policy.json`, `${own}/content/client/x.ts`, "yard/packages/content-sea/src/cards.ts", "yard/packages/core/src/run.ts", "yard/packages/sim/src/policy.ts", "yard/packages/mechanics/src/m.ts"];
    for (const f of rules) expect([f, differs({ [f]: "2\n" })]).toEqual([f, true]);
    expect(sameRules(o.w.repo, "reef", start, "1".repeat(40))).toBe(false);
    // Of those, the ones by which a test player judges a move.
    const judged = rules.concat(seen).flatMap((f) => {
      const [a, b] = [run(o.remote, "rev-parse", "reef/main"), built(o, { [f]: `3 ${f}\n` })];
      brought(o.w.repo, "origin", b);
      return judgedOtherwise(o.w.repo, "reef", a, b).map((what) => [what, f]);
    });
    expect(judged).toEqual([["value", `${own}/value.ts`], ["player", "yard/packages/sim/src/policy.ts"]]);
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
