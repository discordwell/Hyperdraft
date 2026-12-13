// The machine's browser slots (DESIGN.md 2.5, `slots.browsers` in harness/targets.ts: one browser job at a time; ask
// delve T7-browser-slot, 2026-12-11). The worker lock pooled sim workers alone, so no browser tool could take or wait
// for the browser slot: at the second game's slice another game's input loop held browsers while its screens proof
// was due, and the seat waited on `pgrep` by hand.
//
// A browser job takes a slot with `withBrowser(what, fn)` and gives it back when `fn` ends. The slots are a pool of
// the worker lock's kind, in a folder of their own (`<lock folder>/browsers`), with its dead-holder rules: a holder
// whose process is gone, or whose file was not touched for ten minutes, frees its slot on the next poll. The processes
// a browser job starts are covered by it (YARD_BROWSER_COVER), so a loop whose steps each launch a browser holds one
// slot for all of them and never waits on itself. While a job waits it notes the wait for whoever times its loop
// (waits.ts), so a stage's end does not count it against the loop's budget.

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { threadId } from "node:worker_threads";
import { lockDir, readHolders, removeHolder, withMutex, writeHolder } from "./folder.ts";
import { noteWait } from "./waits.ts";

/** The env var that tells a process a browser job above it holds the slot it runs in. */
export const BROWSER_COVER_ENV = "YARD_BROWSER_COVER";

/** The machine's browser slots: `YARD_BROWSER_SLOTS` (a test raises it), else one (slots.browsers). */
export function browserSlots(): number {
  const env = process.env["YARD_BROWSER_SLOTS"];
  if (env === undefined || env === "") return 1;
  const n = Number(env);
  if (!Number.isInteger(n) || n < 1) throw new Error(`YARD_BROWSER_SLOTS needs a whole number of 1 or more, got ${env}`);
  return n;
}

/** The browser slots' folder, beside the worker slots'. */
export const browserDir = (): string => join(lockDir(), "browsers");

/**
 * This process's ancestors, by process id: a slot one of them holds covers this process too. A process that holds the
 * slot and starts a child that opens a browser, without handing it the cover's env, would otherwise wait on itself for
 * as long as the child runs (the HU check's "Not held" 11). Read once a job, from the process table.
 */
function ancestors(): ReadonlySet<number> {
  const r = spawnSync("ps", ["-axo", "pid=,ppid="], { encoding: "utf8" });
  const parent = new Map<number, number>();
  for (const l of (r.stdout ?? "").split("\n")) {
    const m = /^\s*(\d+)\s+(\d+)/.exec(l);
    if (m !== null) parent.set(Number(m[1]), Number(m[2]));
  }
  const out = new Set<number>();
  for (let p = parent.get(process.pid); p !== undefined && p > 1 && !out.has(p); p = parent.get(p)) out.add(p);
  return out;
}

const POLL_MS = 200;
const HEARTBEAT_MS = 30_000;
let seq = 0;
/** This process's browser jobs now: a file of this process and thread that is not one of them is a dead one's. */
const LIVE = new Set<string>();

/**
 * Runs `fn` holding one browser slot, waiting for it as long as it takes; `onWait` hears who holds the slots once the
 * wait passes a second and again each minute. Covered (BROWSER_COVER_ENV set), it runs at once. `fn` gets the env its
 * child processes take to be covered.
 */
export async function withBrowser<T>(what: string, fn: (env: Readonly<Record<string, string>>) => T | Promise<T>, opts: { readonly onWait?: (line: string) => void } = {}): Promise<T> {
  const cover = { [BROWSER_COVER_ENV]: "1" };
  if (process.env[BROWSER_COVER_ENV] === "1") return fn(cover);
  const dir = browserDir();
  const id = `${process.pid}-${threadId}-${++seq}`;
  LIVE.add(id);
  const mine = LIVE;
  const since = Date.now();
  const say = opts.onWait ?? ((l: string) => console.error(l));
  let waiting = false;
  let told = 0;
  let above: ReadonlySet<number> | null = null;
  for (;;) {
    const got = await withMutex(dir, () => {
      const holders = readHolders(dir, mine);
      const held = holders.reduce((n, h) => n + h.held, 0);
      if (held < browserSlots()) {
        writeHolder(dir, { id, pid: process.pid, thread: threadId, want: 1, min: 1, held: 1, since, what });
        return true;
      }
      above ??= ancestors();
      return holders.some((h) => above!.has(h.pid)) ? "covered" : false;
    });
    if (got === "covered") {
      LIVE.delete(id);
      if (waiting) noteWait("-");
      return fn(cover);
    }
    if (got === true) break;
    if (!waiting) {
      waiting = true;
      noteWait("+");
    }
    const now = Date.now();
    if (now - since >= 1000 && (told === 0 || now - told >= 60_000)) {
      told = now;
      const by = readHolders(dir, mine).map((h) => `${h.what || "a browser job"} (process ${h.pid})`);
      say(`browser slot: ${what} waits for ${by.join(", ") || "a slot"} (${browserSlots()} at a time)`);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  if (waiting) noteWait("-");
  const beat = setInterval(() => writeHolder(dir, { id, pid: process.pid, thread: threadId, want: 1, min: 1, held: 1, since, what }), HEARTBEAT_MS);
  beat.unref();
  try {
    return await fn(cover);
  } finally {
    clearInterval(beat);
    removeHolder(dir, id);
    LIVE.delete(id);
  }
}

/** The browser jobs holding slots now, for the lock's own listing. */
export function browserHolders(): readonly { readonly what: string; readonly pid: number; readonly since: number }[] {
  return readHolders(browserDir(), LIVE).map((h) => ({ what: h.what, pid: h.pid, since: h.since }));
}

/** What `openInSlot` opens: a thing that says when it has gone (a Playwright Browser's "disconnected"). */
export type Closes = { on(event: "disconnected", fn: () => void): unknown };

let openNow = 0;
let slot: { readonly ready: Promise<void>; readonly free: () => void } | null = null;

const giveBack = (): void => {
  openNow--;
  if (openNow > 0 || slot === null) return;
  const s = slot;
  slot = null;
  s.free();
};

/**
 * Opens a browser in a slot held until it disconnects (packages/shell/gfx/browser.ts `launch`), so a browser tool run
 * alone holds the machine's slot as a loop does. The browsers one process has open share one slot; under a job that
 * covers it (BROWSER_COVER_ENV) it takes none.
 */
export async function openInSlot<T extends Closes>(what: string, start: () => Promise<T>): Promise<T> {
  if (process.env[BROWSER_COVER_ENV] !== "1") {
    if (slot === null) {
      let free!: () => void;
      const gone = new Promise<void>((r) => (free = r));
      let ready!: () => void;
      let fail!: (e: unknown) => void;
      const got = new Promise<void>((res, rej) => {
        ready = res;
        fail = rej;
      });
      slot = { ready: got, free };
      void withBrowser(what, async () => {
        ready();
        await gone;
      }).catch(fail);
    }
    await slot.ready;
  }
  openNow++;
  let b: T;
  try {
    b = await start();
  } catch (e) {
    giveBack();
    throw e;
  }
  b.on("disconnected", giveBack);
  return b;
}
