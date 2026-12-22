// `pnpm yard alive`: every agent at work on this machine, by when it last wrote a line, and which of them waits for an
// answer that will never come (run/alive.ts).
//
//   pnpm yard alive [--session <id's beginning>] [--hours 6] [--wait]
//
// --wait looks once a minute and ends when an agent is lost: a lead runs it in the background and is told.
// Exit: 1 an agent is lost, 0 none is. Times are UTC, as the transcripts write them.

import { homedir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { type Sign, line, lost, runningNow, signs, stillLost } from "../run/alive.ts";

export const about = "[--session <id>] [--wait]: when each agent of this machine last wrote a line, and which waits for a tool call that was lost; --wait ends when one is";

/** How long a call that looks lost has for its answer before it is told: a busy machine writes one some seconds after its command ends. */
const AGAIN_MS = 20_000;

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { session: { type: "string" }, hours: { type: "string", default: "6" }, wait: { type: "boolean", default: false }, projects: { type: "string", default: join(homedir(), ".claude", "projects") } } });
  const look = (): readonly Sign[] => signs({ projects: v.projects, since: Date.now() - Number(v.hours) * 3_600_000, running: runningNow(), ...(v.session === undefined ? {} : { session: v.session }) });
  let [all, gone]: [readonly Sign[], readonly Sign[]] = [look(), []];
  for (;;) {
    if (all.some((s) => lost(s, Date.now()))) {
      const before = all;
      await sleep(AGAIN_MS);
      all = look();
      gone = stillLost(before, all, Date.now());
    }
    if (!v.wait || gone.length > 0) break;
    await sleep(60_000);
    all = look();
  }
  const now = Date.now();
  console.log(`${all.length} at work, the longest silent first (${new Date(now).toISOString().slice(11, 16)} UTC)`);
  for (const s of all) console.log(line(s, now, gone.includes(s)));
  if (gone.length > 0) console.log(`\nA lost call is never answered: that agent stands still until it is ended and goes on from its notes. What was sent to it is not read.`);
  else if (all.some((s) => now - s.last > 10 * 60_000)) console.log(`\nQuiet is not lost: a turn may be held for minutes while the network is away.`);
  return gone.length > 0 ? 1 : 0;
}
