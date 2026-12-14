// The worker lock as it stands: the machine's slots, and each live holder with what it holds and its share; then the
// browser slots and each browser job that holds one.
//   node packages/lock/bin/lock.ts          (from yard/)
//
// A command held in a browser slot (ask beast T1-browser-hold, 2026-12-12: a research unit falling back to the browser
// could only read the holders and wait by hand, for withBrowser is a function a loop calls): it waits its turn, runs
// the command with the slot's cover, so what it starts takes no second slot, and gives the slot back when it ends,
// with the command's own exit code.
//   node packages/lock/bin/lock.ts --browser "<what>" -- <command> [args...]

import { spawn } from "node:child_process";
import { browserHolders, browserSlots, holders, withBrowser } from "../src/index.ts";

const USAGE = 'usage: node packages/lock/bin/lock.ts [--browser "<what it is for>" -- <command> [args...]]';

/** Runs `cmd` in a browser slot; its exit code, or 2 for a call that does not read. */
async function inBrowserSlot(argv: readonly string[]): Promise<number> {
  const what = argv[1];
  const cmd = argv.slice(3);
  if (what === undefined || what.trim() === "" || argv[2] !== "--" || cmd.length === 0) {
    console.error(USAGE);
    return 2;
  }
  return withBrowser(what, (env) => new Promise<number>((done) => {
    const child = spawn(cmd[0]!, cmd.slice(1), { stdio: "inherit", env: { ...process.env, ...env } });
    const pass = (s: NodeJS.Signals) => () => child.kill(s);
    const signals = (["SIGINT", "SIGTERM"] as const).map((s) => [s, pass(s)] as const);
    for (const [s, f] of signals) process.on(s, f);
    child.once("error", (e) => {
      console.error(`lock: ${cmd[0]}: ${e.message}`);
      done(127);
    });
    child.once("exit", (code) => {
      for (const [s, f] of signals) process.off(s, f);
      done(code ?? 1);
    });
  }));
}

function list(): void {
  const h = holders();
  console.log(`worker lock: ${h.held} of ${h.slots} slots held (${h.dir})`);
  for (const x of h.holders) {
    const since = new Date(x.since).toTimeString().slice(0, 8);
    console.log(`  pid ${x.pid}  ${x.what}${x.kind !== undefined && x.kind !== "other" ? ` (${x.kind})` : ""}: holds ${x.held}, wants ${x.want}, least ${x.min}, share ${x.target}, since ${since}`);
  }
  const b = browserHolders();
  console.log(`browser slots: ${b.length} of ${browserSlots()} held`);
  for (const x of b) console.log(`  pid ${x.pid}  ${x.what}, since ${new Date(x.since).toTimeString().slice(0, 8)}`);
}

const argv = process.argv.slice(2);
if (argv[0] === "--browser") process.exitCode = await inBrowserSlot(argv);
else if (argv.length > 0) {
  console.error(USAGE);
  process.exitCode = 2;
} else list();
