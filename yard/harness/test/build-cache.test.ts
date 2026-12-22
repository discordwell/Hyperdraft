// Kept copies of past builds (run/build-cache.ts), on a scratch repository: a copy is made once and found again, by two
// commands that want it at the same moment too; a link its first maker's checkout gave it is made again when that
// checkout is gone; and a tree with changes of its own is never named as its commit.

import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { keptBuild, treeBuild } from "../run/build-cache.ts";
import { testVolume } from "../run/disk.ts";
import { CONFIG_DIR, run as git, write } from "./stage/scratch.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const root = testDir("yard-build-cache-");
afterAll(() => {
  rmSync(root, { recursive: true, force: true });
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const repo = join(root, "repo");
const yard = join(repo, "yard");
mkdirSync(repo);
git(repo, ["init", "-q"]);
write(repo, "yard/package.json", JSON.stringify({ name: "yard", private: true }));
write(repo, "yard/packages/sim/package.json", JSON.stringify({ name: "@yard/sim", dependencies: { "@yard/core": "workspace:*", outside: "1" } }));
write(repo, "yard/packages/core/package.json", JSON.stringify({ name: "@yard/core" }));
write(repo, "yard/packages/core/src/index.ts", "export const BUILD = 1;\n");
write(repo, ".gitignore", "node_modules\n");
git(repo, ["add", "-A"]);
git(repo, ["commit", "-qm", "one"]);
const one = git(repo, ["rev-parse", "HEAD"]).trim();
write(repo, "yard/packages/core/src/index.ts", "export const BUILD = 2;\n");
git(repo, ["commit", "-qam", "two"]);

const floor = 0;
const volume = testVolume(root, 1e12);
/** A module installed in the checkout, as the package manager would. */
const install = (y: string): void => {
  mkdirSync(join(y, "node_modules/outside"), { recursive: true });
  writeFileSync(join(y, "node_modules/outside/index.js"), "");
};
install(yard);

const kept = (dir: string, commit = one, live = yard) => {
  const k = keptBuild({ repo, commit, yard: live, dir, volume, floor });
  if ("why" in k) throw new Error(k.why);
  return k;
};

describe("a kept copy of a build", () => {
  it("is the commit's code with its own packages linked, made once and found again", () => {
    const dir = join(root, "a");
    const k = kept(dir, one.slice(0, 9));
    expect(k.commit).toBe(one);
    expect(readFileSync(join(k.yard, "packages/sim/node_modules/@yard/core/src/index.ts"), "utf8")).toBe("export const BUILD = 1;\n");
    writeFileSync(join(k.yard, "mark"), "");
    expect(kept(dir)).toEqual(k);
    expect(existsSync(join(k.yard, "mark"))).toBe(true);
    expect(readdirSync(dir)).toEqual([one]);
  });

  it("is made whole for each of several commands that want it at once", async () => {
    const dir = join(root, "b");
    const code = `const { keptBuild } = await import(${JSON.stringify(join(import.meta.dirname, "../run/build-cache.ts"))});
const { existsSync } = await import("node:fs");
const k = keptBuild(${JSON.stringify({ repo, commit: one, yard, dir, floor })});
console.log(k.yard !== undefined && existsSync(k.yard + "/packages/sim/node_modules/@yard/core/src/index.ts") ? "whole" : JSON.stringify(k));`;
    const said = await Promise.all(
      [1, 2, 3].map(
        () =>
          new Promise<string>((done) => {
            const p = spawn(process.execPath, ["--input-type=module-typescript", "-e", code], { stdio: ["ignore", "pipe", "inherit"] });
            let out = "";
            p.stdout.on("data", (b: Buffer) => void (out += b.toString("utf8")));
            p.on("close", () => done(out.trim()));
          }),
      ),
    );
    expect(said).toEqual(["whole", "whole", "whole"]);
    expect(readdirSync(dir)).toEqual([one]);
  }, 60_000);

  it("gets a link made again when the checkout it borrowed from is gone, and half-made copies an hour old go", () => {
    const dir = join(root, "c");
    const k = kept(dir);
    const link = join(k.yard, "packages/sim/node_modules/outside");
    rmSync(link);
    symlinkSync(join(root, "a checkout long gone"), link);
    mkdirSync(join(dir, "yard-build-old"));
    mkdirSync(join(dir, "yard-build-new"));
    utimesSync(join(dir, "yard-build-old"), 0, 0);
    kept(dir);
    expect(lstatSync(link).isSymbolicLink() && existsSync(link)).toBe(true);
    kept(dir, "HEAD");
    expect(readdirSync(dir).filter((f) => f.startsWith("yard-build-"))).toEqual(["yard-build-new"]);
  });

  it("is refused by name for a commit the repository does not hold", () => {
    expect(keptBuild({ repo, commit: "0123abcd", yard, dir: join(root, "d"), volume, floor })).toEqual({ why: "the commit 0123abcd cannot be found in this repository" });
  });
});

describe("the name of a tree", () => {
  it("is its commit while it has no change to what is played, and another name for each state with one", () => {
    const head = git(repo, ["rev-parse", "HEAD"]).trim();
    write(repo, "yard/notes.md", "a note\n");
    expect(treeBuild(repo)).toBe(head);
    write(repo, "yard/packages/core/src/index.ts", "export const BUILD = 3;\n");
    const changed = treeBuild(repo);
    expect(changed).toMatch(new RegExp(`^${head}-dirty-[0-9a-f]{8}$`));
    write(repo, "yard/packages/core/src/new.ts", "export {};\n");
    const more = treeBuild(repo);
    expect(new Set([head, changed, more]).size).toBe(3);
    write(repo, "yard/packages/core/src/new.ts", "export const x = 1;\n");
    expect(treeBuild(repo)).not.toBe(more);
  });

  it("stays the same while the repository around it grows: git then writes objects' names longer", () => {
    write(repo, "yard/packages/core/src/index.ts", "export const BUILD = 4;\n");
    const named = [7, 12].map((n) => {
      git(repo, ["config", "core.abbrev", String(n)]);
      return treeBuild(repo);
    });
    git(repo, ["config", "--unset", "core.abbrev"]);
    expect(named[1]).toBe(named[0]);
  });

  it("is not given where git cannot say what changed: a changed tree would pass for its commit", () => {
    const broken = join(root, "broken");
    mkdirSync(broken);
    git(broken, ["init", "-q"]);
    write(broken, "yard/packages/core/src/index.ts", "export const BUILD = 1;\n");
    git(broken, ["add", "-A"]);
    git(broken, ["commit", "-qm", "one"]);
    const blob = git(broken, ["rev-parse", "HEAD:yard/packages/core/src/index.ts"]).trim();
    write(broken, "yard/packages/core/src/index.ts", "export const BUILD = 2;\n");
    rmSync(join(broken, ".git/objects", blob.slice(0, 2), blob.slice(2)), { force: true });
    expect(() => treeBuild(broken)).toThrow(/git diff/);
  });
});
