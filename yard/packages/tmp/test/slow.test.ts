// A run says last of all which of its failures only ran out of time (src/slow.ts). Bug (19 to 27 December 2026, about thirty
// commits in seven games): a test that a busy machine cut off read like one that had found a fault.

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const at = (f: string): string => fileURLToPath(new URL(f, import.meta.url));

it("names what ran out of time apart from what is wrong, and stays red", () => {
  const r = spawnSync(process.execPath, [at("../../../node_modules/vitest/vitest.mjs"), "run", "--config", at("fixture-slow/vitest.config.ts")], { cwd: at("../../.."), encoding: "utf8" });
  const said = r.stdout.slice(r.stdout.search(/TOO SLOW TODAY|NOT DONE IN TIME/));
  expect(said).toContain("the other 1 did fail");
  expect(said).toContain("slow.fixture.ts");
  expect(said).not.toContain("wrong.fixture.ts");
  expect(r.status).toBe(1);
});
