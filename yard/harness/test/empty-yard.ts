import { mkdirSync, realpathSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { testDir } from "../../packages/tmp/src/test.ts";
import { YARD } from "./git.ts";

/** A yard with no games in it, whose every other part is this one's. */
export function emptyYard(): string {
  const yard = join(realpathSync(testDir("yard-new-")), "yard");
  mkdirSync(join(yard, "games"), { recursive: true });
  for (const l of ["package.json", "packages", "harness", "node_modules", "tsconfig.base.json"]) symlinkSync(join(YARD, l), join(yard, l));
  return yard;
}
