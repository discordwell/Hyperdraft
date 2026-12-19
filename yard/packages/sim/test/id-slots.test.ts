// A sim tool given no count of workers takes the slots the worker lock hands out (harness unit ID, item 6): on the
// second machine (four cores, so the fast cores less 4 is one) a measure sent there sets YARD_LOCK_SLOTS to the workers
// it is given, and a tool that read the fast cores alone ran on one worker.

import { afterEach, describe, expect, it } from "vitest";
import { defaultWorkers } from "../src/index.ts";
import { machineSlots } from "../../lock/src/index.ts";

const saved = process.env["YARD_LOCK_SLOTS"];
afterEach(() => {
  if (saved === undefined) delete process.env["YARD_LOCK_SLOTS"];
  else process.env["YARD_LOCK_SLOTS"] = saved;
});

describe("a sim tool's default workers", () => {
  it("are the slots the lock is given, else the machine's own", () => {
    const own = machineSlots();
    const given = own === 3 ? 5 : 3;
    process.env["YARD_LOCK_SLOTS"] = String(given);
    expect(defaultWorkers()).toBe(given);
    delete process.env["YARD_LOCK_SLOTS"];
    expect(defaultWorkers()).toBe(own);
  });
});
