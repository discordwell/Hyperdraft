// A loop's waits for the worker lock, as its timer reads them (src/waits.ts). 2026-12-08: a stage's end stopped its
// loop at its budget twice while the loop's test step still stood waiting for slots other jobs held.

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { GRANT_CAP, WAITS_ENV, grantFactor, noteGrant, noteWait, waitedMs } from "../src/waits.ts";

const saved = process.env[WAITS_ENV];
afterEach(() => {
  if (saved === undefined) delete process.env[WAITS_ENV];
  else process.env[WAITS_ENV] = saved;
});

describe("a loop's waits for the worker lock", () => {
  it("counts the time at least one step stood waiting, once, and an open wait up to now", () => {
    expect(waitedMs("", 5000)).toBe(0);
    expect(waitedMs("+ 1000\n- 1400\n", 9000)).toBe(400);
    // two steps waiting side by side are one wait, from the first start to the last end
    expect(waitedMs("+ 1000\n+ 1100\n- 1300\n- 1900\n", 9000)).toBe(900);
    // a wait still open counts up to now
    expect(waitedMs("+ 1000\n- 1400\n+ 2000\n", 2600)).toBe(1000);
    // a line it cannot read, or an end with no start, counts nothing
    expect(waitedMs("- 500\nnoise\n+ 1000\n- 1200\n", 9000)).toBe(200);
  });

  it("stretches a budget by the workers a step asked for over the workers it got, the worst step, capped", () => {
    expect(grantFactor("")).toBe(1);
    expect(grantFactor("+ 1\n- 2\ng 6 6 3\n")).toBe(1);
    expect(grantFactor("g 6 2 3\ng 4 3 9\n")).toBe(3);
    expect(grantFactor("g 60 1 3\n")).toBe(GRANT_CAP);
    const dir = mkdtempSync(join(tmpdir(), "yard-waits-"));
    try {
      process.env[WAITS_ENV] = join(dir, "waits");
      noteGrant(6, 2, 77);
      expect(readFileSync(join(dir, "waits"), "utf8")).toBe("g 6 2 77\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("notes nothing unless a timer asked, and a line a mark when one did", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-waits-"));
    try {
      delete process.env[WAITS_ENV];
      noteWait("+", 10);
      const file = join(dir, "waits");
      process.env[WAITS_ENV] = file;
      noteWait("+", 1000);
      noteWait("-", 1750);
      expect(readFileSync(file, "utf8")).toBe("+ 1000\n- 1750\n");
      expect(waitedMs(readFileSync(file, "utf8"), 5000)).toBe(750);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
