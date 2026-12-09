// The behaviour digest (src/behaviour-digest.ts; docs/yard/harness/BUILD.md X2): plays the trace gate's items (every
// named skill's runs and sampled encounters, and the bench) and prints one line an item: its label, how it ended, and a
// digest of the legal actions offered, the action taken and the health at every decision. The trace gate cannot pass a
// refactor that moves state; this can. Record it before such a refactor and compare after it:
//
//   node packages/sim/bin/digest.ts --out /tmp/before.txt          (at the commit before)
//   node packages/sim/bin/digest.ts --against /tmp/before.txt      (at the commit after: exit 1 on any change)
//
//   [--workers N]                 threads, 2 by default; each plays whole items
//   [--content path=value]...     play a variant of the content (a rule change shows here), as the sim tools take it
//   [--tuning NAME]               a named tuning of a game that has them; `--tuning path=value` sets one number
//   [--game ID]                   another game (default four-dollars); one whose content lacks the STAND-IN bench's
//                                 cases plays every item but the bench, and says so

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { CORE, behaviourItems, behaviourLine, compareDigests, digestLines, sameBehaviour } from "../src/behaviour-digest.ts";
import type { Overrides } from "../src/overrides.ts";
import { applyOverrides, describeOverrides, parseOverride, tuningFlags } from "../src/overrides.ts";
import { gitCommit } from "../src/runlog.ts";
import { DEFAULT_GAME, gameArg } from "@yard/core";
import type { TraceItem } from "../src/trace.ts";
import { loadGame } from "../src/task.ts";
import { benchLacks, gameRefOf, manifestOf } from "../src/cli.ts";

type Ask = { readonly index: number };
type Data = { readonly overrides: Overrides; readonly game: string };

/** The items a game can play: every one, but the bench where the game lacks its cases. */
const itemsOf = (lacks: readonly string[]): TraceItem[] => behaviourItems().filter((it) => it.kind !== "bench" || lacks.length === 0);
type Reply = { readonly index: number; readonly line: string } | { readonly index: number; readonly error: string };

if (!isMainThread) {
  const port = parentPort!;
  const data = workerData as Data;
  const base = await loadGame(gameRefOf(manifestOf(data.game)));
  const game = applyOverrides(base, data.overrides);
  const items = itemsOf(benchLacks(base));
  port.on("message", (ask: Ask) => {
    try {
      port.postMessage({ index: ask.index, line: behaviourLine(game, items[ask.index]!, CORE) } satisfies Reply);
    } catch (e) {
      port.postMessage({ index: ask.index, error: String((e as Error)?.stack ?? e) } satisfies Reply);
    }
  });
} else {
  const argv = process.argv.slice(2);
  const values = (name: string): string[] => argv.flatMap((a, i) => (a === name && argv[i + 1] !== undefined ? [argv[i + 1]!] : []));
  const one = (name: string): string | undefined => values(name).at(-1);
  const workers = Math.max(1, Number(one("--workers") ?? 2));
  if (!Number.isInteger(workers)) throw new Error("--workers takes a whole number");
  const overrides: Overrides = { ...tuningFlags(values("--tuning")), content: values("--content").map(parseOverride) };
  const out = one("--out");
  const against = one("--against");

  const manifest = manifestOf(gameArg(argv));
  const lacks = benchLacks(await loadGame(gameRefOf(manifest)));
  if (lacks.length > 0) console.log(`behaviour digest: ${manifest.id} lacks the STAND-IN bench's cases (${lacks.join(", ")}): the bench item is left out`);
  const items = itemsOf(lacks);
  const lines: string[] = new Array(items.length);
  const t0 = performance.now();
  await new Promise<void>((resolve, reject) => {
    let next = 0;
    let left = items.length;
    const threads = Array.from({ length: Math.min(workers, items.length) }, () => new Worker(fileURLToPath(import.meta.url), { workerData: { overrides, game: manifest.id } satisfies Data }));
    const stop = (err?: Error) => {
      for (const w of threads) void w.terminate();
      if (err === undefined) resolve();
      else reject(err);
    };
    for (const w of threads) {
      w.on("message", (r: Reply) => {
        if ("error" in r) return stop(new Error(`item ${r.index} (${items[r.index]!.kind}): ${r.error}`));
        lines[r.index] = r.line;
        if (--left === 0) return stop();
        if (next < items.length) w.postMessage({ index: next++ } satisfies Ask);
      });
      w.on("error", (e) => stop(e as Error));
      w.postMessage({ index: next++ } satisfies Ask);
    }
  });
  const secs = ((performance.now() - t0) / 1000).toFixed(1);
  const variant = `${manifest.id === DEFAULT_GAME ? "" : `${manifest.id}, `}${describeOverrides(overrides)}`;
  console.log(`behaviour digest: ${lines.length} items in ${secs} s on ${workers} workers (${variant})`);

  if (out !== undefined) {
    writeFileSync(out, `# The behaviour digest (packages/sim/src/behaviour-digest.ts), written by bin/digest.ts at ${gitCommit() ?? "an unknown commit"} (${variant}).\n${lines.join("\n")}\n`);
    console.log(`written to ${out}`);
  }
  if (against !== undefined) {
    const d = compareDigests(digestLines(readFileSync(against, "utf8")), lines);
    for (const x of d.differ) console.log(`differs: ${x.now}\n    was: ${x.was}`);
    for (const k of d.missing) console.log(`missing here: ${k}`);
    for (const k of d.extra) console.log(`not in ${against}: ${k}`);
    console.log(sameBehaviour(d) ? `the same behaviour as ${against}` : `CHANGED: ${d.differ.length} of ${lines.length} items differ from ${against}`);
    process.exit(sameBehaviour(d) ? 0 : 1);
  }
  if (out === undefined) for (const l of lines) console.log(l);
}
