// `yard land` (run/land.ts) in a checkout two hands write in: what was asked for lands and the other's work stays as it
// was, what was checked is what moves, and a red check or a private word moves nothing. The check itself is scripted here.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { type Ask, type Checked, finishedIn } from "../run/land-check.ts";
import { type Landing, land, saysWord } from "../run/land.ts";

const GREEN: Checked = { stops: [], loud: [], advice: [], notRun: [], picture: null, unanswered: null };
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
  return { here, away, said, go, on: (file: string): string | null => { try { return git(remote, "show", `main:${file}`); } catch { return null; } }, status: () => git(here, "status", "--porcelain").trimEnd().split("\n"), head: () => git(here, "rev-parse", "HEAD") };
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

it("moves nothing for a red check or a private word, and says where", async () => {
  const h = hands();
  const [before, head] = [h.status(), h.head()];
  await h.go(() => ({ ...GREEN, stops: [{ file: "yard/games/one/rules.ts", what: "line 1: error TS2304: Cannot find name 'neww'.", again: null }] }));
  expect(h.said.at(-1)).toContain("yard/games/one/rules.ts line 1: error TS2304");
  put(h.here, "yard/games/one/cards.ts", "new\nof theirBarge\n");
  await h.go(() => { throw new Error("it is not checked at all"); }, { words: ["barge"] });
  expect(h.said.at(-1)).toContain("yard/games/one/cards.ts line 2");
  expect([h.on("yard/games/one/rules.ts"), h.head(), h.status()]).toEqual(["old\n", head, before]);
  expect(["a barge", "BARGE_2", "the bargeman", "embarge"].map((l) => saysWord(l, "barge"))).toEqual([true, true, false, false]);
});

it("knows which test files a stopped run had finished", () => {
  const out = " \u2713 |game| games/one/test/a.test.ts (12 tests) 69ms\n   \u2713 a whole run on the map (3)\n \u276f |game| games/one/test/b.test.ts (3 tests | 1 failed) 17ms\n \u2713 test/c.test.tsx (1 test) 9ms\n";
  expect(finishedIn(out)).toEqual([
    { file: "games/one/test/a.test.ts", tests: 12, failed: 0 },
    { file: "games/one/test/b.test.ts", tests: 3, failed: 1 },
    { file: "test/c.test.tsx", tests: 1, failed: 0 },
  ]);
});
