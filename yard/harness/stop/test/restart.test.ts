// The restart job (BUILD.md N5's check, third line): after the session is killed, the job starts a headless session
// that runs `advance`. The headless session is a stand-in (standin.ts): no model runs. The job is never installed on
// this machine: install is tested on a temp folder, without launchctl, and refuses without the owner's yes.

import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { readJournal } from "../../run/journal.ts";
import { type RunState, initRun, readRun, readState, writeState } from "../../run/state.ts";
import { LABEL, alive, decide, install, installed, instruction, readLease, tick, uninstall, writeLease } from "../restart.ts";
import { T0, hoursLater } from "./fixture.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const YARD = join(import.meta.dirname, "..", "..", "..");
const STANDIN = join(import.meta.dirname, "standin.ts");
const root = testDir("yard-n5-restart-");
const runs = join(root, "runs");
const home = join(root, "home");
const kids: ChildProcess[] = [];
afterEach(() => {
  for (const k of kids.splice(0)) if (k.pid && alive(k.pid)) process.kill(k.pid, "SIGKILL");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

const waitFor = async (cond: () => boolean, ms = 30_000): Promise<void> => {
  const t = Date.now();
  while (!cond()) {
    if (Date.now() - t > ms) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 50));
  }
};

function newRun(game: string, stops: (1 | 2 | 3)[] = [1, 2, 3]): string {
  const dir = join(runs, game);
  initRun(dir, { game, theme: "A lighthouse keeper's last winter.", stops, created: T0 });
  return dir;
}

describe("what a tick does for one run", () => {
  const dir = newRun("decide");
  const run = readRun(dir);
  const s = (): RunState => readState(dir);
  const lease = (pid: number) => ({ game: "decide", pid, kind: "session" as const, at: T0 });

  it("starts a session for a run nobody holds, or whose session has ended", () => {
    expect(decide(run, s(), null, () => false)).toMatchObject({ do: "start", why: "no session holds it" });
    expect(decide(run, s(), lease(4242), () => false)).toMatchObject({ do: "start", why: "its session (4242) has ended" });
    expect(decide(run, s(), lease(4242), () => true)).toMatchObject({ do: "nothing" });
  });

  it("starts nothing at a stop that waits for the owner; with no stops there is none to wait at", () => {
    const st = s();
    st.stops["1"] = { reached: T0, left: null, visits: 1, page: "stops/1/index.html" };
    expect(decide(run, st, null, () => false)).toEqual({ do: "nothing", why: "at stop 1: it waits for the owner's go" });
    expect(decide({ ...run, stops: [] }, st, null, () => false).do).toBe("start");
  });

  it("tells the owner once when the run ends or halts", () => {
    const st = s();
    st.finished = hoursLater(90);
    const v = decide(run, st, null, () => false);
    expect(v).toMatchObject({ do: "tell" });
    expect(decide(run, st, { ...lease(1), told: [v.do === "tell" ? v.key : ""] }, () => false).do).toBe("nothing");
    const h = s();
    h.halt = { reason: "disk-floor", stage: "A3", round: 1, message: "The disk floor.", at: hoursLater(5) };
    expect(decide(run, h, lease(1), () => true)).toMatchObject({ do: "tell", what: expect.stringContaining("--resume") });
  });

  it("gives the headless session one instruction: claim, status, advance, and carry on", () => {
    const i = instruction("probe");
    expect(i).toContain("pnpm yard restart claim --game probe");
    expect(i).toContain("pnpm yard advance --game probe");
    expect(i).toContain("never start it fresh");
  });
});

describe("the restart job, end to end on a stand-in", () => {
  it("after the session is killed, a tick starts a headless session that runs advance; while it lives, no second", async () => {
    const game = "lighthouse";
    const dir = newRun(game);
    const marker = join(root, "marker.json");
    const cmd = [process.execPath, STANDIN, "--yard", YARD, "--home", home, "--runs", runs, "--game", game, "--now", hoursLater(1), "--marker", marker, "--hold", "4000", "--prompt", "{prompt}"];
    const o = { runs, home, cmd, cwd: YARD, game, now: hoursLater(1) };

    // The coordinating session holds the run.
    const session = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
    kids.push(session);
    writeLease(home, { game, pid: session.pid!, kind: "session", at: T0 });
    expect(tick(o)).toEqual([`${game}: nothing (held by session ${session.pid})`]);
    expect(existsSync(marker)).toBe(false);

    // The session ends.
    session.kill("SIGKILL");
    await waitFor(() => !alive(session.pid!));
    expect(existsSync(join(dir, "STATUS.md"))).toBe(false);

    const [line] = tick(o);
    expect(line).toMatch(new RegExp(`^${game}: started a headless session \\((\\d+)\\): its session \\(${session.pid}\\) has ended$`));
    const started = Number(/\((\d+)\)/.exec(line!)![1]);
    // While the headless session lives, the next tick starts nothing.
    await waitFor(() => existsSync(marker));
    expect(tick(o)[0]).toMatch(/nothing \(held by (headless|session) \d+\)/);

    const m = JSON.parse(readFileSync(marker, "utf8")) as { pid: number; prompt: string; restarted: string; claim: number; advance: number; out: string; err: string };
    expect(m.pid).toBe(started);
    expect(m.restarted).toBe("1");
    expect(m.prompt).toBe(instruction(game));
    expect(m.claim).toBe(0);
    expect({ advance: m.advance, err: m.err }).toEqual({ advance: 0, err: "" });
    expect(readLease(home, game)).toMatchObject({ pid: started, kind: "headless" });
    // advance ran on the run: it wrote STATUS.md and printed the first launch.
    expect(existsSync(join(dir, "STATUS.md"))).toBe(true);
    expect(readJournal(dir).some((r) => r.event === "ready" && r.stage === "T0")).toBe(true);
    expect(JSON.parse(m.out)).toMatchObject({ game, standing: "launches printed" });

    process.kill(started, "SIGKILL");
    await waitFor(() => !alive(started));
  });

  it("a finished run: the owner is told once, and nothing more starts", async () => {
    const game = "finished";
    const dir = newRun(game);
    const s = readState(dir);
    s.finished = hoursLater(80);
    writeState(dir, s);
    const marker = join(root, "told.json");
    const cmd = [process.execPath, "-e", `require("node:fs").writeFileSync(${JSON.stringify(marker)}, process.argv[1])`, "{prompt}"];
    const o = { runs, home, cmd, cwd: YARD, game, now: hoursLater(81) };
    expect(tick(o)[0]).toMatch(/^finished: told the owner/);
    await waitFor(() => existsSync(marker));
    expect(readFileSync(marker, "utf8")).toMatch(/is finished: read stops\/3\/index\.html.*Tell the owner/);
    expect(tick(o)[0]).toBe("finished: nothing (finished; the owner was told)");
  });
});

describe("installing it", () => {
  const agents = join(root, "LaunchAgents");

  it("refuses without the owner's yes, in their words", () => {
    expect(() => install({ ownerSaid: undefined, agents, yard: YARD, runs, home, minutes: 10, load: false })).toThrow(/owner's yes/);
    expect(existsSync(join(agents, `${LABEL}.plist`))).toBe(false);
  });

  it("with the yes, writes the job (here to a temp folder, not loaded) and marks every run as having it", () => {
    newRun("flagged");
    const r = install({ ownerSaid: "Yes, install the restart job.", agents, yard: YARD, runs, home, minutes: 10, load: false });
    expect(r).toEqual({ file: join(agents, `${LABEL}.plist`), loaded: false });
    const text = readFileSync(r.file, "utf8");
    expect(text).toContain("<string>restart</string>");
    expect(text).toContain("<string>tick</string>");
    expect(text).toContain("<integer>600</integer>");
    expect(text).not.toMatch(/https?:/);
    expect(installed({ agents, home })).toEqual({ file: true, ownerSaid: "Yes, install the restart job." });
    expect(readRun(join(runs, "flagged")).restartJob).toBe(true);
    expect(uninstall({ agents, runs, home, load: false })).toBe(true);
    expect(readRun(join(runs, "flagged")).restartJob).toBe(false);
    expect(installed({ agents, home }).file).toBe(false);
  });

  it("is not installed on this machine by these tests", () => {
    expect(existsSync(join(homedir(), "Library", "LaunchAgents", `${LABEL}.plist`))).toBe(false);
  });
});
