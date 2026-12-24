// The site's run store, beside a page that a test plays. What the page sends of its run goes to the store that takes
// people's runs (tools/play-server/hosted.ts), so a game whose runs it refuses is told here. The first game this would
// have told kept a list in its profile that the store takes for more than a browser sends: every run of it was refused,
// and the page, which played on, said nothing (HOLD FAST, 2026-12-22).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type RunLogLine, readRunLog } from "../packages/protocol/src/index.ts";
import { stateHash } from "../packages/protocol/src/runlog/hash.ts";
import { type ShellRun, replayShellRun } from "../packages/shell/node/replay.ts";
import type { GameShape } from "../packages/shell/src/engine.ts";
import { removeDir, tempDir } from "../packages/tmp/src/index.ts";
import { Hosted, LIMITS, realDeps } from "../tools/play-server/hosted.ts";
import type { Client } from "./whole.ts";

/** How long the page is given to send its record's last line after the ending. */
const END_WAIT_MS = 15_000;

export type RunStore = {
  /** Gives the store what the page sent; the status the site would answer with. */
  take(body: string | null): Promise<number>;
  /** After a run: what is wrong with its record, or null when the store took it all and it plays again to the state `final`. */
  judge(client: Client, final: unknown, waitMs?: number): Promise<string | null>;
  close(): void;
};

/** What a page's save holds of its run's record (session/record.ts): the lines that stand, and those an undo may still take back. */
export type Kept = { readonly lines: readonly RunLogLine[]; readonly tentative: readonly { readonly line: RunLogLine }[] };
/** The run a page has played by its own record, or null where these rules do not play it. */
export function keptRun(client: Client, { lines, tentative }: Kept): ShellRun<GameShape> | null {
  const r = replayShellRun(client, readRunLog([...lines, ...tentative.map((t) => t.line)].map((l) => JSON.stringify(l)).join("\n")).log, null);
  return r.ok ? r.run : null;
}

export async function openRunStore(): Promise<RunStore> {
  const dir = tempDir("yard-run-store-");
  // One page sends in a minute what a person sends in an hour, and this machine's disk is not the site's.
  const hosted = await Hosted.open(dir, { ...LIMITS, burst: Number.MAX_SAFE_INTEGER, freeFloor: 0 }, realDeps);
  let refused: string | null = null;
  let runId: string | null = null;
  const held = (): string => {
    try {
      return readFileSync(join(dir, "runlogs", `${runId}.jsonl`), "utf8");
    } catch {
      return "";
    }
  };
  return {
    async take(body) {
      const a = await hosted.take({ method: "POST", path: "/runlog", forwardedFor: undefined, body });
      if (a.status >= 400) refused ??= a.body.error ?? `status ${a.status}`;
      else runId ??= (JSON.parse(body!) as { readonly runId: string }).runId;
      return a.status;
    },
    async judge(client, final, waitMs = END_WAIT_MS) {
      const until = performance.now() + waitMs;
      let read = null;
      while (refused === null) {
        const text = held();
        read = text === "" ? null : readRunLog(text);
        if (read?.log.footer != null) break;
        if (performance.now() > until) return `the page sent no end of its run's record in ${waitMs / 1000} s`;
        await new Promise((done) => setTimeout(done, 100));
      }
      if (refused !== null) return `the site's store refuses this game's runs, so none a person plays is kept: ${refused}`;
      if (read!.problems.length > 0) return `the run's record has faults: ${read!.problems.join("; ")}`;
      const r = replayShellRun(client, read!.log, null);
      if (!r.ok) return `the run's record does not play again: ${r.refusal.reason}${r.refusal.at === null ? "" : ` (at action ${r.refusal.at})`}`;
      return stateHash(r.run.final) === stateHash(final) ? null : "the run's record plays again to another state than the run ended in";
    },
    close: () => removeDir(dir),
  };
}
