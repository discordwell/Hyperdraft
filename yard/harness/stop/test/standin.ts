// A stand-in for the headless session the restart job starts (no model runs). It does what the instruction says, in
// the order it says: claim the run, then `yard advance`. It writes what it was told and what happened to a marker.
//
//   node standin.ts --yard <yard/> --home <dir> --runs <dir> --game <id> --now <iso> --marker <file> --prompt "<instruction>"

import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { values: v } = parseArgs({ options: { yard: { type: "string" }, home: { type: "string" }, runs: { type: "string" }, game: { type: "string" }, now: { type: "string" }, marker: { type: "string" }, prompt: { type: "string" }, hold: { type: "string" } } });
const yard = (args: string[]) => spawnSync(process.execPath, [join(v.yard!, "harness", "bin", "yard.ts"), ...args], { encoding: "utf8", cwd: v.yard!, env: process.env });

const claim = yard(["restart", "claim", "--game", v.game!, "--runs", v.runs!, "--home", v.home!, "--pid", String(process.pid), "--now", v.now!]);
const advance = yard(["advance", "--game", v.game!, "--runs", v.runs!, "--now", v.now!, "--json"]);
writeFileSync(v.marker!, JSON.stringify({ pid: process.pid, prompt: v.prompt, restarted: process.env["YARD_RESTARTED"] ?? null, claim: claim.status, advance: advance.status, out: advance.stdout.slice(0, 4000), err: advance.stderr.slice(0, 2000) }));
// Held a moment, as a session would be, so a second tick finds it alive.
if (v.hold) setTimeout(() => {}, Number(v.hold));
