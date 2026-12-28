// `yard land` (run/land.ts) in a checkout two hands write in: what was asked for lands and the other's work stays as it
// was, what was checked is what moves, and a red check or a private word moves nothing. The check itself is scripted here.

import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { Ask, Checked, Red } from "../run/land-asks.ts";
import { projectsOf } from "../run/land-check.ts";
import { type Landing, land } from "../run/land.ts";

const GREEN: Checked = { stops: [], elsewhere: [], loud: [], advice: [], notRun: [], picture: null, unanswered: null };
const git = (cwd: string, ...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const put = (root: string, file: string, text: string): void => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};

/** A remote, a checkout of it with two hands at work, and a second checkout somewhere else. */
function hands() {
  const at = testDir("yard-land-");
  const [remote, here, away] = ["remote", "here", "away"].map((d) => join(at, d)) as [string, string, string];
  git(at, "init", "-q", "--bare", "-b", "main", remote);
  const clone = (to: string): void => {
    git(at, "clone", "-q", remote, to);
    for (const [k, v] of [["user.email", "t@example.org"], ["user.name", "t"]] as const) git(to, "config", k, v);
  };
  clone(here);
  for (const f of ["yard/games/one/rules.ts", "yard/games/one/page.ts", "yard/packages/shell/a.ts", "docs/yard/HOW.md"]) put(here, f, "old\n");
  put(here, ".gitignore", "node_modules\n");
  git(here, "add", ".");
  git(here, "commit", "-qm", "all");
  git(here, "push", "-q", "origin", "HEAD:main");
  clone(away);
  put(here, "yard/games/one/rules.ts", "new\n");
  put(here, "yard/games/one/cards.ts", "new\n");
  put(here, "yard/games/one/page.ts", "half of a pa");
  put(here, "yard/packages/shell/a.ts", "half of an a");
  put(here, "yard/packages/shell/b.ts", "staged\n");
  git(here, "add", "yard/packages/shell/b.ts");
  put(here, "yard/packages/shell/b.ts", "staged, and more\n");
  const said: string[] = [];
  const go = (check: (dir: string, ask: Ask) => Checked, over: Partial<Landing> = {}) =>
    land({ root: here, game: "one", message: "the rules", paths: [], hold: ["page.ts"], to: null, quick: false, words: null, say: (l) => said.push(l), under: join(at, "checks"), check: async (d, a) => check(d, a), ...over });
  return { here, away, remote, said, go, on: (file: string): string | null => { try { return git(remote, "show", `main:${file}`); } catch { return null; } }, status: () => git(here, "status", "--porcelain").trimEnd().split("\n"), head: () => git(here, "rev-parse", "HEAD") };
}

it("lands the snapshot it checked, joined with what came meanwhile, and leaves the other hand's work as it was", async () => {
  const h = hands();
  const asked: Ask[] = [];
  const r = await h.go((dir, ask) => {
    asked.push(ask);
    const at = (f: string): string | null => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : null);
    expect(["yard/games/one/rules.ts", "yard/games/one/cards.ts", "yard/games/one/page.ts", "yard/packages/shell/a.ts", "yard/packages/shell/b.ts"].map(at)).toEqual(["new\n", "new\n", "old\n", "old\n", null]);
    expect(at("yard/left-over")).toBeNull();
    put(dir, "yard/left-over", "of this check");
    if (asked.length > 1) return expect(at("docs/yard/HOW.md")).toBe("theirs\n"), GREEN;
    // While it is checked somebody else is faster, and a hand here writes on.
    put(h.away, "docs/yard/HOW.md", "theirs\n");
    git(h.away, "commit", "-qam", "theirs");
    git(h.away, "push", "-q", "origin", "HEAD:main");
    put(h.here, "yard/games/one/cards.ts", "newer\n");
    return GREEN;
  });
  expect(r.why).toBeNull();
  expect(asked.map((a) => a.much)).toEqual(["all", "types"]);
  expect(asked[0]!.changed).toEqual(["yard/games/one/cards.ts", "yard/games/one/rules.ts"]);
  expect(["yard/games/one/rules.ts", "yard/games/one/cards.ts", "yard/games/one/page.ts", "yard/packages/shell/a.ts", "docs/yard/HOW.md", "yard/packages/shell/b.ts"].map(h.on)).toEqual(["new\n", "new\n", "old\n", "old\n", "theirs\n", null]);
  expect(h.status()).toEqual([" M yard/games/one/cards.ts", " M yard/games/one/page.ts", " M yard/packages/shell/a.ts", "AM yard/packages/shell/b.ts"]);
  expect(git(h.here, "show", ":yard/packages/shell/b.ts")).toBe("staged\n");
  expect(readFileSync(join(h.here, "yard/packages/shell/a.ts"), "utf8")).toBe("half of an a");

  // The next landing takes the hand's newer file, with nothing to settle.
  expect((await h.go(() => GREEN)).why).toBeNull();
  expect(["yard/games/one/cards.ts", "docs/yard/HOW.md"].map(h.on)).toEqual(["newer\n", "theirs\n"]);
});

it("lands what is staged in the game's folder as the disk has it, and loses no version that was staged", async () => {
  const h = hands();
  git(h.here, "add", "yard/games/one/rules.ts");
  put(h.here, "yard/games/one/rules.ts", "newer\n");
  const r = await h.go(() => {
    put(h.here, "yard/games/one/cards.ts", "staged meanwhile\n");
    git(h.here, "add", "yard/games/one/cards.ts");
    put(h.here, "yard/games/one/cards.ts", "and more\n");
    return GREEN;
  });
  expect(r.why).toBeNull();
  expect(["yard/games/one/rules.ts", "yard/games/one/cards.ts"].map(h.on)).toEqual(["newer\n", "new\n"]);
  // Regression (2026-12-22): both staged versions gave way without a word, and then were in no file and no index.
  expect(git(h.here, "show", ":yard/games/one/cards.ts")).toBe("staged meanwhile\n");
  expect(h.status().slice(0, 1)).toEqual(["MM yard/games/one/cards.ts"]);
  const blob = /yard\/games\/one\/rules\.ts had another version staged.*`git show (\w+)`/.exec(h.said.join("\n"))?.[1];
  expect(git(h.here, "show", blob!)).toBe("new\n");
});

// Asked by a lead (2026-12-23), whose art run git ignores: it lands where it is named, and no key inside it does.
it("takes a folder that git ignores where it is named, but for what other rules keep out", async () => {
  const h = hands();
  put(h.here, ".gitignore", "art-runs/*\n*.pem\nart-runs/yard-one/play-build-*/\n");
  for (const f of ["asks/1.json", "asks/old.json", "asks/open.json", "a.pem", "play-build-3/index.html"]) put(h.here, `art-runs/yard-one/${f}`, "new\n");
  put(h.here, "art-runs/yard-two/1.json", "new\n");
  const art = (): (string | null)[] => ["yard-one/asks/1.json", "yard-one/asks/old.json", "yard-one/asks/open.json", "yard-one/a.pem", "yard-one/play-build-3/index.html", "yard-two/1.json"].map((f) => h.on(`art-runs/${f}`));
  const go = () => h.go(() => GREEN, { paths: [".gitignore", "art-runs/yard-one"], hold: ["page.ts", "art-runs/yard-one/asks/open.json"] });
  expect((await go()).why).toBeNull();
  expect(art()).toEqual(["new\n", "new\n", null, null, null, null]);
  // What git holds of it by now lands as anything does: changed, or gone.
  put(h.here, "art-runs/yard-one/asks/1.json", "newer\n");
  rmSync(join(h.here, "art-runs/yard-one/asks/old.json"));
  expect((await go()).why).toBeNull();
  expect(art()).toEqual(["newer\n", null, null, null, null, null]);
});

// Regression (2026-12-22): twice a landing left the branch with another game that did not compile, and said "clean".
it("is stopped by what it breaks in a file that does not land, and not by what the branch had broken before", async () => {
  const h = hands();
  const red: Red = { file: "yard/games/two/page.ts", project: "games/two", what: "line 1: error TS2322" };
  const known: (readonly Red[])[] = [];
  const check = (_: string, ask: Ask): Checked => (known.push(ask.known), ask.known.length > 0 ? GREEN : { ...GREEN, elsewhere: [red] });
  const head = h.head();
  expect((await h.go(check, { compile: async () => [] })).landed).toBeNull();
  expect(h.said.at(-1)).toContain("it compiles without this landing");
  expect([h.head(), h.on("yard/games/one/rules.ts")]).toEqual([head, "old\n"]);
  const without: (string | null)[] = [];
  const r = await h.go(check, { compile: async (dir) => (without.push(readFileSync(join(dir, "yard/games/one/rules.ts"), "utf8")), [red]) });
  expect([r.why, without, known]).toEqual([null, ["old\n"], [[], [], [red]]]);
  expect(projectsOf("stub", ["yard/packages/shell/src/ui/UndoButton.tsx"])).toContain("games/last-train/client");
});

it("moves nothing for a red check or a private word, and says where", async () => {
  const h = hands();
  const [before, head] = [h.status(), h.head()];
  await h.go(() => ({ ...GREEN, stops: [{ file: "yard/games/one/rules.ts", what: "line 1: error TS2304: Cannot find name 'neww'.", again: null }] }));
  expect(h.said.at(-1)).toContain("yard/games/one/rules.ts line 1: error TS2304");
  put(h.here, "yard/games/one/cards.ts", "new\nof theirBarge\n");
  await h.go(() => { throw new Error("it is not checked at all"); }, { words: ["barge"] });
  expect(h.said.at(-1)).toContain("yard/games/one/cards.ts line 2");
  expect([h.on("yard/games/one/rules.ts"), h.head(), h.status()]).toEqual(["old\n", head, before]);
});

// Bug (Only Skating, 2026-12-22): 220 pictures were on the trunk and not in the picture store, and a fresh clone did not build.
it("has a picture in the store once its branch has moved, in a checkout without Git LFS's own hook too", async () => {
  const h = hands();
  git(h.here, "lfs", "install", "--local", "--skip-repo");
  git(h.here, "config", "core.hooksPath", "/dev/null");
  put(h.here, ".gitattributes", "*.png filter=lfs diff=lfs merge=lfs -text\n");
  put(h.here, "yard/games/one/hero.png", "a painting");
  put(h.here, "infra/giftless/scripts/issue-token.sh", "#!/bin/sh\n");
  chmodSync(join(h.here, "infra/giftless/scripts/issue-token.sh"), 0o755);
  const r = await h.go(() => GREEN, { paths: [".gitattributes"] });
  expect(r.why).toBeNull();
  const oid = /oid sha256:(\w+)/.exec(h.on("yard/games/one/hero.png") ?? "")![1]!;
  expect(existsSync(join(h.remote, "lfs/objects", oid.slice(0, 2), oid.slice(2, 4), oid))).toBe(true);
});
