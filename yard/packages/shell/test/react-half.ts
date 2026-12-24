// The half of React a game's page test draws with, a setup file of its client's vitest.config.ts: the production one, which
// a player's browser runs. The development half spent a third of the time of a file that draws many pages on warnings no
// test reads (2026-12-23). `act` stands in the development half alone, so a test that takes it from React, itself or by a
// helper of a test folder (mounted.ts), gets that one: React asks for NODE_ENV as it loads, after this file.

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { expect } from "vitest";

const read = new Set<string>();
/** Whether a file of the tests takes `act` from React, or a test's helper it brings in does. */
function acts(file: string): boolean {
  if (read.has(file)) return false;
  read.add(file);
  const text = readFileSync(file, "utf8");
  if (/^import \{[^}]*\bact\b[^}]*\} from "react";/m.test(text)) return true;
  return [...text.matchAll(/ from "(\.[^"]+\.tsx?)"/g)].map((m) => resolve(dirname(file), m[1]!)).some((f) => f.includes("/test/") && acts(f));
}

process.env["NODE_ENV"] = acts(expect.getState().testPath!) ? "test" : "production";
