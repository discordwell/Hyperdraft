// The machine's fast cores inside a sandbox (ask delve T3-lock-sandbox): a codex seat's sandbox refuses `sysctl`, and
// the lock fell back to every core (12 where the machine gives 8 slots), so a draft that started the lab or the sim
// there took slots the machine does not have. A process outside writes the count it read into the lock's folder; one
// that cannot read it uses that, and with neither it refuses, naming YARD_LOCK_SLOTS.

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CORES_FILE, countFastCores } from "../src/index.ts";

let dir = "";
beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), "yard-lock-cores-"))));
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const refused = (): number => {
  throw new Error("sysctl: Operation not permitted");
};

describe("the fast cores, inside a sandbox and out", () => {
  it("outside, reads the machine and writes the count into the lock's folder", () => {
    expect(countFastCores(() => 12, dir, 16)).toBe(12);
    expect(readFileSync(join(dir, CORES_FILE), "utf8").trim()).toBe("12");
  });

  it("inside, where the machine's count is refused, reads the count a process outside wrote", () => {
    countFastCores(() => 12, dir, 16);
    expect(countFastCores(refused, dir, 16)).toBe(12);
  });

  it("inside, with no count written, refuses and names YARD_LOCK_SLOTS rather than take every core", () => {
    expect(() => countFastCores(refused, dir, 16)).toThrow(/YARD_LOCK_SLOTS/);
  });

  it("where the platform has no fast-core count to read, every core, as before", () => {
    expect(countFastCores(null, dir, 16)).toBe(16);
  });
});
