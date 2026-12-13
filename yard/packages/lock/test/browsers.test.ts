// The machine's browser slots (ask delve T7-browser-slot, 2026-12-11): the worker lock pooled sim workers alone, and no
// browser tool could take or wait for `slots.browsers`. A browser job now holds one slot while it runs, a second waits
// for it, a process the job starts is covered by it, and a dead holder's slot comes back.

import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BROWSER_COVER_ENV, browserDir, browserHolders, openInSlot, withBrowser } from "../src/index.ts";

let dir: string;
const saved = { lock: process.env["YARD_LOCK_DIR"], cover: process.env[BROWSER_COVER_ENV], slots: process.env["YARD_BROWSER_SLOTS"] };
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "yard-browsers-"));
  process.env["YARD_LOCK_DIR"] = dir;
  delete process.env[BROWSER_COVER_ENV];
  delete process.env["YARD_BROWSER_SLOTS"];
});
afterAll(() => {
  for (const [k, v] of [["YARD_LOCK_DIR", saved.lock], [BROWSER_COVER_ENV, saved.cover], ["YARD_BROWSER_SLOTS", saved.slots]] as const) if (v === undefined) delete process.env[k];
  else process.env[k] = v;
  rmSync(dir, { recursive: true, force: true });
});

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

describe("the browser slots", () => {
  it("one job at a time: a second waits for the first to give its slot back, and says who holds it", async () => {
    const order: string[] = [];
    const said: string[] = [];
    let release!: () => void;
    const first = withBrowser("the input loop", async () => {
      order.push("first in");
      expect(browserHolders().map((h) => h.what)).toEqual(["the input loop"]);
      await new Promise<void>((r) => (release = r));
      order.push("first out");
    });
    await sleep(300);
    const second = withBrowser("the screens proof", async () => void order.push("second in"), { onWait: (l) => said.push(l) });
    await sleep(1500);
    expect(order).toEqual(["first in"]);
    expect(said[0]).toMatch(/^browser slot: the screens proof waits for the input loop \(process \d+\) \(1 at a time\)$/);
    release();
    await Promise.all([first, second]);
    expect(order).toEqual(["first in", "first out", "second in"]);
    expect(readdirSync(browserDir()).filter((f) => f.endsWith(".json"))).toEqual([]);
  });

  it("covers what the job starts: a process given its env runs at once while the job holds the slot", async () => {
    await withBrowser("a loop", async (env) => {
      expect(env).toEqual({ [BROWSER_COVER_ENV]: "1" });
      process.env[BROWSER_COVER_ENV] = "1";
      try {
        let ran = false;
        await withBrowser("a step of the loop", () => void (ran = true));
        expect(ran).toBe(true);
      } finally {
        delete process.env[BROWSER_COVER_ENV];
      }
    });
  });

  it("gives back a dead holder's slot on the next poll", async () => {
    const child = spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"], { stdio: "ignore" });
    const pid = child.pid!;
    writeFileSync(join(browserDir(), `${pid}-0-1.json`), JSON.stringify({ pid, thread: 0, want: 1, min: 1, held: 1, since: Date.now(), what: "a loop that dies" }));
    let ran = false;
    const waiting = withBrowser("after it", () => void (ran = true), { onWait: () => {} });
    await sleep(600);
    expect(ran).toBe(false);
    child.kill("SIGKILL");
    await waiting;
    expect(ran).toBe(true);
  });
});

describe("a browser held open", () => {
  // Builder A's line for the checker (harness unit HU): only the loops and the gate took the slot; a browser tool run
  // alone (a game's screens tool, the pilot, the facts step) launched with no slot. The shell's launch() now opens its
  // browser in a slot held until the browser disconnects, and a process's browsers open together share one slot.
  const fake = () => {
    const on = new Map<string, () => void>();
    return { on: (e: "disconnected", f: () => void) => void on.set(e, f), close: () => on.get("disconnected")?.() };
  };

  it("holds one slot while any browser the process opened is open, and gives it back when the last closes", async () => {
    const a = await openInSlot("the screens tool", async () => fake());
    const b = await openInSlot("the screens tool", async () => fake());
    expect(browserHolders().map((h) => h.what)).toEqual(["the screens tool"]);
    const said: string[] = [];
    let other = false;
    const waiting = withBrowser("the input loop", async () => void (other = true), { onWait: (l) => said.push(l) });
    await sleep(1400);
    expect(other).toBe(false);
    a.close();
    await sleep(300);
    expect(other).toBe(false);
    b.close();
    await waiting;
    expect(other).toBe(true);
    expect(said[0]).toMatch(/the input loop waits for the screens tool/);
    expect(browserHolders()).toEqual([]);
  });

  it("gives the slot back when the browser does not start", async () => {
    await expect(openInSlot("a tool", async () => Promise.reject(new Error("no chromium")))).rejects.toThrow("no chromium");
    expect(browserHolders()).toEqual([]);
  });

  it("takes no slot under a job that covers it", async () => {
    process.env[BROWSER_COVER_ENV] = "1";
    try {
      const a = await openInSlot("a step", async () => fake());
      expect(browserHolders()).toEqual([]);
      a.close();
    } finally {
      delete process.env[BROWSER_COVER_ENV];
    }
  });

  // Ask beast T1-browser-hold (2026-12-12): a research unit that falls back to the browser had no command to take the
  // slot, wait its turn and give it back. A command run in the slot waits for it, holds it while it runs, covers what
  // it starts, and gives it back with the command's own exit code.
  it("a command run in a slot from the command line waits its turn, covers what it starts, and gives the slot back", async () => {
    const bin = join(import.meta.dirname, "..", "bin", "lock.ts");
    const out = join(dir, "order.txt");
    const env = { ...process.env, YARD_LOCK_DIR: dir };
    const run = (what: string, script: string) =>
      new Promise<{ code: number | null; err: string }>((done) => {
        const p = spawn(process.execPath, [bin, "--browser", what, "--", process.execPath, "-e", script], { env, stdio: ["ignore", "ignore", "pipe"] });
        let err = "";
        p.stderr.on("data", (b: Buffer) => (err += b.toString()));
        p.once("exit", (code) => done({ code, err }));
      });
    const step = (tag: string, ms: number, code = 0) => `const fs = require("node:fs"); fs.appendFileSync(${JSON.stringify(out)}, "${tag} in\\n"); setTimeout(() => { fs.appendFileSync(${JSON.stringify(out)}, "${tag} out\\n"); process.exit(${code}); }, ${ms});`;
    // The first holds the slot and runs the bin again inside: covered, the inner one runs at once.
    const nested = `const { spawnSync } = require("node:child_process"); const r = spawnSync(process.execPath, [${JSON.stringify(bin)}, "--browser", "inner", "--", process.execPath, "-e", "process.exit(0)"], { stdio: "inherit" }); require("node:fs").appendFileSync(${JSON.stringify(out)}, "inner " + r.status + "\\n"); ${step("first", 1500)}`;
    const first = run("the research unit", nested);
    await sleep(500);
    const second = run("the screens proof", step("second", 10, 3));
    const [a, b] = await Promise.all([first, second]);
    expect([a.code, b.code]).toEqual([0, 3]);
    expect(readFileSync(out, "utf8").trim().split("\n")).toEqual(["inner 0", "first in", "first out", "second in", "second out"]);
    expect(b.err).toMatch(/browser slot: the screens proof waits for the research unit \(process \d+\)/);
    expect(readdirSync(browserDir()).filter((f) => f.endsWith(".json"))).toEqual([]);
  }, 30_000);

  // The HU check's "Not held" 11: a process that holds the slot and starts a child that opens a browser, without handing
  // it the cover's env, waited on itself. A slot an ancestor holds covers the child.
  it("a child of the slot's holder runs at once, even without the cover's env", async () => {
    const child = `import(${JSON.stringify(join(import.meta.dirname, "..", "src", "index.ts"))}).then(async (m) => { await m.withBrowser("a child's browser", () => {}); process.exit(0); });`;
    const env: NodeJS.ProcessEnv = { ...process.env, YARD_LOCK_DIR: dir };
    delete env[BROWSER_COVER_ENV];
    const took = await withBrowser("the parent", () => new Promise<number>((done) => {
      const began = Date.now();
      const p = spawn(process.execPath, ["-e", child], { env, stdio: "ignore" });
      p.once("exit", () => done(Date.now() - began));
    }));
    expect(took).toBeLessThan(5000);
  }, 30_000);
});
