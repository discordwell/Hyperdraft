// Kept copies of past builds (run/build-cache.ts), which runs are read and played on, on a scratch repository.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { keptBuild, treeBuild } from "../run/build-cache.ts";
import { testVolume } from "../run/disk.ts";
import { run as git, write } from "./git.ts";

const root = testDir("yard-build-cache-"), repo = join(root, "repo"), yard = join(repo, "yard"), ENGINE = "yard/packages/core/src/index.ts";
mkdirSync(repo);
git(repo, ["init", "-q"]);
write(repo, "yard/package.json", JSON.stringify({ name: "yard", private: true }));
write(repo, "yard/packages/sim/package.json", JSON.stringify({ name: "@yard/sim", dependencies: { "@yard/core": "workspace:*", outside: "1" } }));
write(repo, "yard/packages/core/package.json", JSON.stringify({ name: "@yard/core" }));
write(repo, ENGINE, "export const BUILD = 1;\n");
write(repo, ".gitignore", "node_modules\n");
git(repo, ["add", "-A"]);
git(repo, ["commit", "-qm", "one"]);
const one = git(repo, ["rev-parse", "HEAD"]).trim();
write(repo, ENGINE, "export const BUILD = 2;\n");
git(repo, ["commit", "-qam", "two"]);
// A module from outside, installed in the checkout as the package manager would.
mkdirSync(join(yard, "node_modules/outside"), { recursive: true });
writeFileSync(join(yard, "node_modules/outside/index.js"), "");

it("a past build is its commit's own code, whole for each of several that want it at once, and kept", async () => {
  const dir = join(root, "kept"), code = `const { keptBuild } = await import(${JSON.stringify(join(import.meta.dirname, "../run/build-cache.ts"))});
const k = keptBuild(${JSON.stringify({ repo, commit: one, yard, dir, floor: 0 })});
console.log((await import("node:fs")).readFileSync(k.yard + "/packages/sim/node_modules/@yard/core/src/index.ts", "utf8").trim());`;
  const said = () => new Promise<string>((done) => {
    const p = spawn(process.execPath, ["--input-type=module-typescript", "-e", code], { stdio: ["ignore", "pipe", "inherit"] });
    let out = "";
    p.stdout.on("data", (b: Buffer) => void (out += b.toString("utf8")));
    p.on("close", () => done(out.trim()));
  });
  expect(await Promise.all([said(), said(), said()])).toEqual(Array.from({ length: 3 }, () => "export const BUILD = 1;"));
  expect(readdirSync(dir)).toEqual([one]);
});

it("a kept build works on when the checkout it borrowed a module from is gone", () => {
  const kept = () => {
    const k = keptBuild({ repo, commit: one, yard, dir: join(root, "borrowed"), volume: testVolume(root, 1e12), floor: 0 });
    if ("why" in k) throw new Error(k.why);
    return k;
  };
  const link = join(kept().yard, "packages/sim/node_modules/outside");
  rmSync(link);
  symlinkSync(join(root, "a checkout long gone"), link);
  kept();
  expect(existsSync(link)).toBe(true);
});

it("a tree with a change to what is played never passes for its commit, nor for another change", () => {
  const head = git(repo, ["rev-parse", "HEAD"]).trim(), names = [treeBuild(repo)];
  write(repo, "yard/notes.md", "a note\n");
  expect([names[0], treeBuild(repo)]).toEqual([head, head]);
  for (const [file, text] of [[ENGINE, "export const BUILD = 3;\n"], ["yard/packages/core/src/new.ts", "export {};\n"], ["yard/packages/core/src/new.ts", "export const x = 1;\n"]] as const) {
    write(repo, file, text);
    names.push(treeBuild(repo));
  }
  expect(new Set(names).size).toBe(4);
  // As the repository around it grows, git writes the names of objects longer.
  git(repo, ["config", "core.abbrev", "12"]);
  expect(treeBuild(repo)).toBe(names.at(-1));
  // Where git cannot say what changed, no name is given.
  const blob = git(repo, ["rev-parse", `HEAD:${ENGINE}`]).trim();
  rmSync(join(repo, ".git/objects", blob.slice(0, 2), blob.slice(2)), { force: true });
  expect(() => treeBuild(repo)).toThrow(/git diff/);
  expect(readFileSync(join(repo, ENGINE), "utf8")).toContain("3");
});
