// `pnpm yard restart`: the restart job (DESIGN 2.8). When the session coordinating a run ends, a job on the machine
// starts a headless session that runs `pnpm yard advance` and carries on; when a run ends, it tells the owner. It is
// system configuration, installed once a machine after the owner's yes (1.1), and never by an agent on its own.
//
//   pnpm yard restart claim --game <id> [--pid <pid>]       the session says it holds the run (the skill does this)
//   pnpm yard restart tick [--game <id>]                      what the job runs: start a session where none holds a run
//   pnpm yard restart status                                  installed or not, and who holds each run
//   pnpm yard restart install --owner-said "<the owner's yes>" [--every <minutes>]   (10† by default: proposed, not
//                                                                                     measured; a tick is cheap)
//   pnpm yard restart uninstall
//
// --runs <dir>  --home <dir> (default ~/.yard)  --agents <dir> (default ~/Library/LaunchAgents)
// --cmd '<json array>'  the headless command, `{prompt}` for the instruction (default: claude -p {prompt})
// --now <iso>  --no-load (write the job's file, do not load it)

import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { DEFAULT_CMD, alive, install, installed, readLease, sessionPid, tick, uninstall, writeLease, yardHome } from "../stop/restart.ts";

export const about = "claim | tick | status | install --owner-said | uninstall: the restart job (DESIGN 2.8)";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export async function main(argv: readonly string[]): Promise<number> {
  const [verb, ...rest] = argv;
  const { values } = parseArgs({
    args: rest,
    options: {
      game: { type: "string" },
      pid: { type: "string" },
      runs: { type: "string" },
      home: { type: "string" },
      agents: { type: "string" },
      cmd: { type: "string" },
      "owner-said": { type: "string" },
      every: { type: "string", default: "10" },
      now: { type: "string" },
      "no-load": { type: "boolean" },
    },
  });
  const runs = resolve(values.runs ?? join(YARD, "runs"));
  const home = values.home ? resolve(values.home) : yardHome();
  const agents = resolve(values.agents ?? join(homedir(), "Library", "LaunchAgents"));
  const now = new Date(values.now ?? new Date().toISOString()).toISOString();
  const usage = (why: string) => (console.error(`yard restart: ${why}\nusage: pnpm yard restart claim --game <id> | tick [--game <id>] | status | install --owner-said "<words>" | uninstall`), 2);
  try {
    switch (verb) {
      case "claim": {
        const game = values.game;
        if (game === undefined || !existsSync(join(runs, game, "run.json"))) return usage("claim needs --game <id> of a run");
        const pid = values.pid !== undefined ? Number(values.pid) : sessionPid();
        if (!alive(pid)) return usage(`process ${values.pid ?? pid} is not running`);
        const was = readLease(home, game);
        writeLease(home, { game, pid, kind: process.env["YARD_RESTARTED"] === "1" ? "headless" : "session", at: now, ...(was?.told ? { told: was.told } : {}) });
        console.log(`${game} is held by ${pid}.`);
        return 0;
      }
      case "tick": {
        const cmd = values.cmd === undefined ? DEFAULT_CMD : (JSON.parse(values.cmd) as string[]);
        if (!Array.isArray(cmd) || cmd.length === 0 || !cmd.every((x) => typeof x === "string")) return usage("--cmd is a JSON array of strings");
        for (const line of tick({ runs, home, cmd, cwd: resolve(YARD, ".."), now, ...(values.game ? { game: values.game } : {}) })) console.log(line);
        return 0;
      }
      case "status": {
        const i = installed({ agents, home });
        console.log(i.file ? `The restart job is installed${i.ownerSaid ? `, on the owner's words: "${i.ownerSaid}"` : ""}.` : "The restart job is not installed: a run stops when its session ends. Installing it needs the owner's yes.");
        const games = existsSync(runs) ? readdirSync(runs).filter((g) => existsSync(join(runs, g, "run.json"))) : [];
        for (const g of games) {
          const l = readLease(home, g);
          console.log(`${g}: ${l === null ? "held by no session" : `${alive(l.pid) ? "held" : "was held"} by ${l.kind} ${l.pid} since ${l.at}`}`);
        }
        return 0;
      }
      case "install": {
        const minutes = Number(values.every);
        if (!(minutes >= 1)) return usage("--every is a number of minutes, at least 1");
        const r = install({ ownerSaid: values["owner-said"], agents, yard: YARD, runs, home, minutes, load: !values["no-load"] });
        console.log(`Wrote ${r.file}${r.loaded ? " and loaded it" : ""}. Every ${minutes} minutes it starts a session for a run nobody holds.`);
        return 0;
      }
      case "uninstall": {
        const had = uninstall({ agents, runs, home, load: !values["no-load"] });
        console.log(had ? "The restart job is removed." : "The restart job was not installed.");
        return 0;
      }
      default:
        return usage(verb === undefined ? "say what to do" : `no '${verb}'`);
    }
  } catch (e) {
    console.error(`yard restart: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
