// Watches the hosted builds and reads each new one, unasked: when a game's release.json on main names a new build, both
// test players play it for a stated time (bin/reading.ts) and yard/playtests/readings/ID.md on the trunk says what they
// found (src/readings-watch.ts). Where nothing but what is seen, heard or told changed since the build a page was read on,
// the page gets a line that it stands for the new build too, and nothing is played. A build that a newer one with other
// rules follows before half of its plain runs are played is left for that one. A reading that came to too few runs to say
// anything leaves the page there is, with a line that says so; --once with more --minutes goes on from those runs.
//
//   node packages/sim/bin/readings-watch.ts --worktree DIR --state DIR [--minutes 35] [--workers 8] [--every 120]
//   node packages/sim/bin/readings-watch.ts --worktree DIR --state DIR --once ID [--to DIR]
//   node packages/sim/bin/readings-watch.ts --same-rules ID:SHA:SHA
//
//   --worktree DIR  a worktree of its own on the trunk, made if there is none; it holds the readings alone
//   --state DIR     its log (watch.log), its runs and pages: outside the repository. Keep it: a reading stopped half way
//                   goes on from there
//   --minutes M     the longest a reading plays (default 35)
//   --workers W     runs at once (default: every core)
//   --every S       seconds between looks (default 120)
//   --once ID       reads the build hosted for ID now, read before or not, and ends. A build whose time is played out
//                   is written again from its runs. With --to DIR the page goes there and no further
//   --same-rules ID:A:B   plays nothing: ends with 0 where two builds of a game have the same rules, with 1 where they
//                   differ or it cannot be told
//   --remote NAME --main BRANCH --trunk BRANCH   (default origin, main, yard-trunk)
//
// Stop it whenever you like (Ctrl-C, or kill); start it again with the same line. A build that cannot be read is in the
// log, is tried again later, and holds up no other.

import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { atEnd } from "../../tmp/src/index.ts";
import type { Hosted, Watch } from "../src/readings-watch.ts";
import { brought, checked, fetched, hosted, lastFacts, look, readOne, sameRules } from "../src/readings-watch.ts";

const YARD = resolve(import.meta.dirname, "../../..");
const REPO = dirname(YARD);

const TAKES = ["worktree", "state", "minutes", "workers", "every", "once", "to", "remote", "main", "trunk", "repo", "same-rules"];
const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) {
  const [flag, value] = [process.argv[i]!, process.argv[i + 1]];
  if (!TAKES.includes(flag.replace(/^--/, "")) || value === undefined) {
    console.error(`unknown flag, or one without its value: ${flag}. They are listed at the top of packages/sim/bin/readings-watch.ts`);
    process.exit(2);
  }
  args.set(flag.replace(/^--/, ""), value);
}
const need = (name: string): string => {
  const v = args.get(name);
  if (v !== undefined) return v;
  console.error(`--${name} is needed`);
  process.exit(2);
};
const number = (name: string, otherwise: number): number => {
  const v = Number(args.get(name) ?? otherwise);
  if (v > 0) return v;
  console.error(`--${name} takes a number above 0`);
  process.exit(2);
};

const repo = resolve(args.get("repo") ?? REPO);
const remote = args.get("remote") ?? "origin";
const pair = args.get("same-rules");
if (pair !== undefined) {
  const [game, ...builds] = pair.split(":");
  const [a, b] = builds.map((c) => brought(repo, remote, c));
  if (builds.length !== 2 || !a || !b) console.error(`--same-rules takes ID:SHA:SHA, two builds that are here or at ${remote}`);
  const same = Boolean(a && b) && sameRules(repo, game!, a!, b!);
  console.log(same ? "the same rules" : "other rules");
  process.exit(same ? 0 : 1);
}
const state = resolve(need("state"));
const minutes = number("minutes", 35);
const workers = number("workers", availableParallelism());
const once = args.get("once");
const to = args.get("to");
if (!relative(REPO, state).startsWith("..")) {
  console.error("--state is a folder outside the repository");
  process.exit(2);
}
mkdirSync(state, { recursive: true });

/** What it said last: a remote that is away all night is one line, not one for every look. */
let before = "";
const say = (line: string): void => {
  if (line === before) return;
  before = line;
  const text = `${new Date().toISOString().slice(0, 19)}Z ${line}`;
  console.log(text);
  appendFileSync(join(state, "watch.log"), `${text}\n`);
};

/** One watch at a time in a state folder: two would play and push the same reading. */
function alone(): void {
  const lock = join(state, "watch.pid");
  const pid = existsSync(lock) ? Number(readFileSync(lock, "utf8")) : 0;
  if (pid > 0 && pid !== process.pid && running(pid)) {
    console.error(`another watch (process ${pid}) is at work in ${state}`);
    process.exit(1);
  }
  writeFileSync(lock, String(process.pid));
  atEnd(() => rmSync(lock, { force: true }));
}
function running(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}

/**
 * Plays and writes one reading, in a process that ends with this one. It may wait for the machine's worker slots as long
 * as it may play; one that is not done a third of its time after that is stopped. What it is set beside is the reading's
 * own to say: the build of the page before, or the one hosted before.
 */
function read(h: Hosted, dir: string, last: string | null, overtaken: () => boolean): Promise<"read" | "overtaken"> {
  const flags = ["--game", h.game, "--commit", h.commit, "--minutes", String(minutes), "--workers", String(workers), "--rows", join(state, "rows", `${h.game}-${h.commit.slice(0, 12)}`), "--to", dir, ...(last === null ? [] : ["--last", last])];
  const child = spawn(process.execPath, [join(YARD, "packages/sim/bin/reading.ts"), ...flags], { cwd: YARD, stdio: ["ignore", "ignore", "pipe", "ipc"] });
  let [said, left] = ["", false];
  const looks = setInterval(() => {
    if (!overtaken()) return;
    left = true;
    child.kill("SIGTERM");
  }, number("every", 120) * 1000);
  // It says when half of its plain runs are played: from then on it is finished, whatever is hosted.
  child.on("message", () => clearInterval(looks));
  child.stderr!.on("data", (b: Buffer) => {
    said = `${said}${b.toString("utf8")}`.slice(-4000);
    appendFileSync(join(state, "reading.log"), b);
  });
  return new Promise((done, fail) => {
    const late = setTimeout(() => child.kill("SIGTERM"), (minutes * 7 * 60_000) / 3 + 120_000);
    child.on("error", fail);
    child.on("close", (code, signal) => {
      clearTimeout(late);
      clearInterval(looks);
      if (code === 0) done("read");
      else if (left) done("overtaken");
      else fail(new Error(`${signal === null ? `it ended with code ${code}` : `it was stopped (${signal})`}: ${said.trim().split("\n").slice(-6).join(" | ").slice(-800)}`));
    });
  });
}

const w: Watch = checked({
  repo,
  worktree: resolve(need("worktree")),
  state,
  remote,
  main: args.get("main") ?? "main",
  trunk: args.get("trunk") ?? "yard-trunk",
  read,
  say,
});

const pause = (s: number): Promise<void> => new Promise((ok) => setTimeout(ok, s * 1000));

alone();
if (once !== undefined) {
  if (!fetched(w)) process.exit(1);
  const h = hosted(w).find((x) => x.game === once);
  if (h === undefined) {
    say(`no build is hosted for ${once}: ${hosted(w).map((x) => x.game).join(", ")} are`);
    process.exit(1);
  }
  if (to === undefined) process.exit((await readOne(w, h, true)) ? 0 : 1);
  mkdirSync(resolve(to), { recursive: true });
  await read(h, resolve(to), lastFacts(w, h), () => false);
  say(`${h.game}: ${h.commit.slice(0, 9)} is read, in ${to}`);
} else {
  say(`watching ${w.remote}/${w.main}: every ${number("every", 120)} s, at most ${minutes} minutes of play a build, ${workers} runs at once`);
  for (;;) {
    let again = false;
    try {
      again = await look(w);
    } catch (e) {
      say(`the look failed: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (!again) await pause(number("every", 120));
  }
}
