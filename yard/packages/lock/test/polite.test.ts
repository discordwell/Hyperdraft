// A round's sim workers give way (polite.ts): the priority a worker takes by what its process's claims are for, and
// a real worker thread that takes it while a test runner's never does.

import { execFileSync } from "node:child_process";
import { getPriority } from "node:os";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { NICE_ENV, SIM_NICE, niceFor } from "../src/polite.ts";

describe("niceFor", () => {
  it("lowers a round's sim worker, and no worker of a stage's end or of a measure", () => {
    expect(niceFor("other", {}, 0)).toBe(SIM_NICE);
    expect(niceFor("stage-end", {}, 0)).toBeNull();
    expect(niceFor("measure", {}, 19)).toBeNull();
    expect(niceFor("measure", {}, 0)).toBeNull();
  });

  it("never raises a priority", () => {
    expect(niceFor("other", {}, SIM_NICE)).toBeNull();
    expect(niceFor("other", {}, 19)).toBeNull();
    expect(niceFor("other", { [NICE_ENV]: "5" }, 7)).toBeNull();
  });

  it("leaves a test runner's workers alone", () => {
    expect(niceFor("other", { VITEST: "true" }, 0)).toBeNull();
    expect(niceFor("other", { VITEST_WORKER_ID: "1" }, 0)).toBeNull();
  });

  it("reads another priority from the env, and leaves the worker alone on 0, off or a value that is none", () => {
    expect(niceFor("other", { [NICE_ENV]: "15" }, 0)).toBe(15);
    expect(niceFor("other", { [NICE_ENV]: "" }, 0)).toBe(SIM_NICE);
    for (const v of ["0", "off", "20", "-1", "2.5", "low"]) expect(niceFor("other", { [NICE_ENV]: v }, 0)).toBeNull();
  });
});

describe("beNice in a worker thread", () => {
  const play = (env: Record<string, string>): { set: number | null; worker: number; main: number } => {
    const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("VITEST") && k !== NICE_ENV && k !== "YARD_LOCK_KIND"));
    const file = fileURLToPath(new URL("./fixtures/polite-worker.cjs", import.meta.url));
    return JSON.parse(execFileSync(process.execPath, [file], { env: { ...clean, ...env }, encoding: "utf8" })) as { set: number | null; worker: number; main: number };
  };
  const base = getPriority();
  const lowered = Math.max(base, SIM_NICE);

  it("runs a round's worker at the lower priority", () => {
    const r = play({});
    expect(r.worker).toBe(lowered);
    // A thread's priority is its own on Linux: the tool's first thread keeps the one it was started with.
    if (process.platform === "linux") expect(r.main).toBe(base);
  });

  it("leaves a stage's end and a switched-off pool as they were", () => {
    expect(play({ YARD_LOCK_KIND: "stage-end" })).toEqual({ set: null, worker: base, main: base });
    expect(play({ [NICE_ENV]: "off" })).toEqual({ set: null, worker: base, main: base });
  });
});
