// The hourly browser guard (L90; tools/guard/browser-guard.sh): it lists and closes the test browsers this repository's
// worktrees left open, and nothing else. It used to carry this machine's home folder as its root, in a public
// repository; its roots now come from git.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { afterAll, describe, expect, it } from "vitest";
import { YARD, alive, scratch, until } from "./scratch.ts";

const s = scratch("guard");
afterAll(() => s.cleanup());

const GUARD = join(YARD, "tools", "guard", "browser-guard.sh");
const guard = (mode: string, env: Record<string, string>): string => spawnSync("bash", [GUARD, mode], { encoding: "utf8", env: { ...process.env, ...env } }).stdout;

describe("the browser guard", () => {
  it("names no machine's folder: its roots are the repository's worktrees, read from git", () => {
    const text = readFileSync(GUARD, "utf8");
    expect(text).not.toContain(homedir());
    expect(text).not.toMatch(/\/Users\/|\/home\//);
    const r = spawnSync("bash", [GUARD, "report"], { encoding: "utf8" });
    expect(r.status).toBe(0);
  });

  it("lists a test browser left open in a worktree and closes it once it is over the limit; one elsewhere is not its business", async () => {
    const root = s.dir("worktree");
    const away = s.dir("away");
    const fake = s.write("worktree/chrome-headless-shell.cjs", "setTimeout(() => {}, 120000);");
    s.write("away/chrome-headless-shell.cjs", "setTimeout(() => {}, 120000);");
    const inside = s.start(process.execPath, [fake], { cwd: root });
    const outside = s.start(process.execPath, [join(away, "chrome-headless-shell.cjs")], { cwd: away });
    await sleep(500);
    const report = guard("report", { YARD_GUARD_ROOT: root });
    expect(report).toContain(`open   pid ${inside.pid} `);
    expect(report).not.toContain(`pid ${outside.pid} `);
    // Under the limits nothing is closed.
    expect(guard("reap", { YARD_GUARD_ROOT: root })).toContain(`open   pid ${inside.pid} `);
    expect(alive(inside.pid!)).toBe(true);
    // Over them it is.
    const reaped = guard("reap", { YARD_GUARD_ROOT: root, MAX_MIN: "0" });
    expect(reaped).toMatch(new RegExp(`closed pid ${inside.pid} \\(open for \\d+ min`));
    await until(() => !alive(inside.pid!), 5000, "the browser to close");
    expect(alive(outside.pid!)).toBe(true);
    outside.kill("SIGKILL");
  });

  it("run as a copy outside the repository (an hourly job's copy), says it needs YARD_GUARD_ROOT, and works with it", () => {
    const copy = s.write("bin/yard-browser-guard.sh", readFileSync(GUARD, "utf8"));
    const bare = spawnSync("bash", [copy, "report"], { encoding: "utf8", env: { ...process.env, YARD_GUARD_ROOT: "" } });
    expect(bare.status).toBe(2);
    expect(bare.stderr).toMatch(/no worktree of this repository found .*set YARD_GUARD_ROOT/);
    const rooted = spawnSync("bash", [copy, "report"], { encoding: "utf8", env: { ...process.env, YARD_GUARD_ROOT: s.dir("worktrees") } });
    expect(rooted.status).toBe(0);
  });
});
