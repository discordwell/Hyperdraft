// `pnpm typecheck` reaches every TypeScript project of yard/: a project not a game's is named in loops/typecheck.ts, and
// a game's is found by rule. Regression (HS check, 2026-12-11): the client template's test project
// (harness/scaffold/client/test) and the words tools (tools/words) each had a tsconfig and were in no typecheck.

import { globSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { typecheckProjects } from "./typecheck.ts";

const YARD = fileURLToPath(new URL("..", import.meta.url));

/** Each folder of yard/ that holds a tsconfig.json, outside the games (found by rule), the runs and the notes. */
const projectDirs = (): string[] =>
  globSync("**/tsconfig.json", { cwd: YARD, exclude: (f) => /(^|\/)(node_modules|games|runs|notes)$/.test(f) }).map((f) => dirname(f)).sort();

describe("pnpm typecheck", () => {
  it("names every project outside the games", () => {
    const named = new Set(typecheckProjects());
    expect(projectDirs().filter((d) => !named.has(d))).toEqual([]);
  });
});
