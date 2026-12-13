// The bench (BUILD.md N4a: "The bench scales a budget only for outside load, by at most 2"; the brief: a loop that got
// slower by its own tests must still fail).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { afterAll, describe, expect, it } from "vitest";
import { loopOf, scaledBudget } from "../../run/lanes.ts";
import { bench, memoryLine, memoryShort, parseSwap, readMemory, scaleFrom } from "../../run/bench.ts";
import { loadSplit } from "../../run/reap.ts";
import { LIMITS } from "../../targets.ts";
import { scratch } from "./scratch.ts";

const s = scratch("bench");
afterAll(() => s.cleanup());

const BURN = "const end = Date.now() + 20000; while (Date.now() < end) {}";

describe("the scale", () => {
  it("is 1 when only the harness loads the machine, however slow the bench ran", () => {
    expect(scaleFrom(3.5, { own: 12, outside: 0 }).scale).toBe(1);
  });
  it("is the whole slowdown when the load is all from outside, and never above 2", () => {
    expect(scaleFrom(1.6, { own: 0, outside: 9 }).scale).toBe(1.6);
    const big = scaleFrom(4, { own: 0, outside: 40 });
    expect(big.scale).toBe(LIMITS["loop.bench-scale"].value);
    expect(big.capped).toBe(true);
  });
  it("is the outside share of the slowdown when both load it", () => {
    expect(scaleFrom(1.8, { own: 5, outside: 5 }).scale).toBe(1.4);
  });
  it("is 1 on a free machine and never below 1", () => {
    expect(scaleFrom(1, { own: 0, outside: 0 }).scale).toBe(1);
    expect(scaleFrom(0.9, { own: 0, outside: 3 }).scale).toBe(1);
  });
  it("scales a lane's loop budget, never below the budget and never above 2 times it", () => {
    const c = { trunk: "main", remote: null, folder: "lanes" } as const;
    const game = loopOf(c, "gameplay").budget;
    expect(game).toBe(LIMITS["loop.game"].value);
    expect(scaledBudget(game, scaleFrom(1.5, { own: 0, outside: 9 }).scale)).toBe(game * 1.5);
    expect(scaledBudget(game, 7)).toBe(game * 2);
    expect(scaledBudget(game, 0.5)).toBe(game);
  });
});

describe("a reading", () => {
  it("a loop slowed by the harness's own load earns no longer budget; the same slowdown from outside does", async () => {
    const file = join(s.root, "bench.json");
    // The same reading twice, the load split given: who the load is from decides the scale, not how slow the bench ran.
    const fast = await bench({ roots: [], threads: 1, units: 2_000_000, file, load: { total: 10, own: 10, outside: 0, ownProcs: 3 } });
    expect(fast.slowdown).toBeGreaterThanOrEqual(1);
    expect(fast.scale).toBe(1);
    const out = await bench({ roots: [], threads: 1, units: 2_000_000, file, load: { total: 10, own: 0, outside: 10, ownProcs: 0 } });
    expect(out.scale).toBe(Math.round(Math.min(out.slowdown, 2) * 100) / 100);
    expect(out.lines.join("\n")).toMatch(/budget scale: [\d.]+ \(100% of the busy cores are from outside/);
  });

  it("splits the machine's load by who started it: burners in a lane are the harness's, the same burners elsewhere are not", async () => {
    const lane = s.dir("lane");
    const away = s.dir("away");
    const inLane = [s.start(process.execPath, ["-e", BURN], { cwd: lane }), s.start(process.execPath, ["-e", BURN], { cwd: lane })];
    await sleep(2500);
    const a = loadSplit({ roots: [lane] });
    for (const p of inLane) p.kill("SIGKILL");
    expect(a.ownProcs).toBe(2);
    // ps's figure is the share of a core each burner got, which a loaded machine cuts (two read 0.66 at load 85).
    expect(a.own).toBeGreaterThan(0.1);
    expect(a.outside).toBeCloseTo(a.total - a.own, 5);

    const elsewhere = [s.start(process.execPath, ["-e", BURN], { cwd: away }), s.start(process.execPath, ["-e", BURN], { cwd: away })];
    await sleep(2500);
    const b = loadSplit({ roots: [lane] });
    for (const p of elsewhere) p.kill("SIGKILL");
    expect(b.ownProcs).toBe(0);
    expect(b.own).toBe(0);
    expect(b.outside).toBeGreaterThan(0.1);
  });

  it("counts a child of a lane's process as the harness's, wherever the child works (a loop's browser, a sim's worker)", async () => {
    // Wave 3c's plant: without the walk to children, a lane's loop whose workers work elsewhere read as outside load,
    // and earned its own budget back. Every other test here stayed green on it.
    const lane = s.dir("parent-lane");
    const away = s.dir("child-away");
    const pidFile = join(away, "child.pid");
    const parent = s.start(
      process.execPath,
      ["-e", `const c = require("node:child_process").spawn(process.execPath, ["-e", ${JSON.stringify(BURN)}], { cwd: ${JSON.stringify(away)}, stdio: "ignore" }); require("node:fs").writeFileSync(${JSON.stringify(pidFile)}, String(c.pid)); setTimeout(() => {}, 20000);`],
      { cwd: lane },
    );
    await sleep(2500);
    const child = Number(readFileSync(pidFile, "utf8"));
    s.track(child);
    const split = loadSplit({ roots: [lane] });
    parent.kill("SIGKILL");
    process.kill(child, "SIGKILL");
    expect(split.ownProcs).toBe(2);
    expect(split.own).toBeGreaterThan(0.1);
  });
});

// 2026-12-12: a system process held 48 GB and swap was full. The workload pages nothing and read the machine as fast,
// and a loop past four times its budget was held to be the stage's. The bench reads the system's own pressure level.
describe("the memory", () => {
  it("reads sysctl's swap line in megabytes, in either unit", () => {
    expect(parseSwap("total = 39936.00M  used = 38898.94M  free = 1037.06M  (encrypted)")).toEqual({ usedMb: 38898.94, totalMb: 39936 });
    expect(parseSwap("total = 2.00G  used = 0.50G  free = 1.50G")).toEqual({ usedMb: 512, totalMb: 2048 });
    expect(parseSwap("")).toBeNull();
  });
  it("is short from the level the system calls a warning, and not for a full swap at a normal level", () => {
    expect(memoryShort({ pressure: 1, swapUsedMb: 39000, swapTotalMb: 39936 })).toBe(false);
    expect(memoryShort({ pressure: 2, swapUsedMb: 0, swapTotalMb: 0 })).toBe(true);
    expect(memoryShort({ pressure: 4, swapUsedMb: null, swapTotalMb: null })).toBe(true);
    expect(memoryShort({ pressure: null, swapUsedMb: null, swapTotalMb: null })).toBe(false);
  });
  it("says what it read in a line, and nothing where nothing was read", () => {
    expect(memoryLine({ pressure: 2, swapUsedMb: 38899, swapTotalMb: 39936 })).toBe("the memory: the system's pressure level is warning (2), swap 38.0 of 39.0 GB in use");
    expect(memoryLine({ pressure: 1, swapUsedMb: null, swapTotalMb: null })).toBe("the memory: the system's pressure level is normal (1)");
    expect(memoryLine({ pressure: null, swapUsedMb: null, swapTotalMb: null })).toBeNull();
  });
  it("is part of a reading: the one a test gives, or the machine's own", async () => {
    const given = await bench({ roots: [], threads: 1, units: 200_000, file: join(s.root, "m.json"), load: { total: 0, own: 0, outside: 0, ownProcs: 0 }, memory: { pressure: 4, swapUsedMb: 1, swapTotalMb: 2 } });
    expect(given.short).toBe(true);
    expect(given.lines[1]).toMatch(/^the memory: the system's pressure level is critical \(4\)/);
    expect(given.lines.at(-1)).toMatch(/^budget scale:/);
    const own = readMemory();
    if (process.platform === "darwin") expect(own.pressure).toBeGreaterThan(0);
    else expect(own.pressure).toBeNull();
  });
});
