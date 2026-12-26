// The play server on this machine (ruling 5.13): it opens a built game and keeps the runs that are played in it. From yard/:
//   node_modules/.bin/vitest run --config tools/play-server/vitest.config.ts server

import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, expect, it } from "vitest";
import { moduleGraph } from "../../../harness/run/modules.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import type { RunLogChunk } from "../../../packages/protocol/src/index.ts";
import { RunRecorder, readRunLog, replayRunLog } from "../../../packages/protocol/src/index.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { MAX_BODY } from "../handler.ts";
import { startPlayServer } from "../serve.ts";

const logs = testDir("yard-play-logs-"), open: { close(): Promise<void> }[] = [];
afterAll(async () => void (await Promise.all(open.map((s) => s.close()))));

/** The server on a copy of a build of the stub, in a folder of any name, with these ways to play it. */
async function serve(name: string, inTuning: boolean, ...variants: readonly { readonly name: string; readonly isDefault: boolean }[]) {
  const dir = testDir("yard-play-copy-");
  writeFileSync(join(dir, "index.html"), "<!doctype html><title>Stub</title><p>The stub's own page");
  writeFileSync(join(dir, "save-format.json"), JSON.stringify({ game: "stub" }));
  writeFileSync(join(dir, "play.json"), JSON.stringify({ name, inTuning, variants: variants.map((v) => ({ ...v, title: `The ${v.name} one`, about: null })) }));
  const s = await startPlayServer({ dir, logs, port: 0, host: "127.0.0.1" });
  open.push(s);
  return s;
}

// Ruling 5.21, the owner: "Excess \"unmeasured\" a whole selection screen at the beginning (fine with multiple games ...)".
// 2026-12-09: a game that was done with its tuning still opened on a page of two workshop names.
it("a game with nothing to choose opens straight into itself, in its own way; one in tuning lists its ways (ruling 5.11)", async () => {
  const two = [{ name: "tight", isDefault: false }, { name: "loose", isDefault: true }];
  const first = async (inTuning: boolean, ...ways: typeof two) => ((r) => r.text().then((page) => [new URL(r.url).search, page.includes("The stub's own page"), ways.filter((w) => page.includes(`The ${w.name} one`)).length]))(await fetch((await serve("Stub", inTuning, ...ways)).url));
  expect([await first(false), await first(true, two[1]!), await first(false, ...two), await first(true, ...two)]).toEqual([["", true, 0], ["?variant=loose", true, 0], ["?variant=loose", true, 0], ["", false, 2]]);
});

// 2026-12-11: the server read a game's client to learn its ways to play, and the client its art, which was not there: it did not start.
it("the server starts without any game's client", () => {
  const { files, outside } = moduleGraph(join(import.meta.dirname, "../../../.."), ["yard/tools/play-server/serve.ts"]);
  expect([[...files].filter((f) => /packages\/shell\/(node|src)\/|games\/[^/]+\/client\/|packages\/client\//.test(f)), outside]).toEqual([[], []]);
});

/** A run of the first game's: its parts as the page sends them. */
function parts(runId: string): readonly RunLogChunk[] {
  let state = newRun(noir, { seed: seed(9), difficulty: "regular" });
  const rec = RunRecorder.start(noir, { runId, playerId: "p-test-0001", who: { kind: "human" }, commit: null, startedAt: null, setup: { seed: 9, difficulty: "regular", coldOpen: state.run.coldOpen } }, state), out: RunLogChunk[] = [];
  for (let i = 0; i < 12; i++) {
    const l = legalActions(noir, state).at(-1)!, r = step(noir, state, l.action);
    if (!r.ok) throw new Error("rejected");
    rec.commit(l.key, l.action, r.events, r.state, false);
    state = r.state;
    if (i % 4 === 3) out.push(rec.takeChunk()!);
  }
  rec.finish(state, null);
  return [...out, rec.takeChunk()!];
}

// 2026-12-06: after a write that was cut short, the next line was glued to the torn one and lost with it; and a part too large was
// answered by a closed line, which the page took for a lost connection and sent again for ever.
it("a run is kept whole, sent twice, out of order or after a torn line, and what is no part of a run is refused", async () => {
  const { url } = await serve("Stub", false), post = async (path: string, body: string) => ((r) => (r.status === 200 ? r.json() : r.status))(await fetch(new URL(path, url), { method: "POST", body })) as Promise<unknown>, send = (c: RunLogChunk) => post("runlog", JSON.stringify(c));
  const [start, ...rest] = parts("r-server-0001"), file = join(logs, "r-server-0001.jsonl");
  await send(start!);
  appendFileSync(file, JSON.stringify(rest[0]!.lines[0]).slice(0, 30));
  for (const c of rest) await send(c);
  for (const c of [...rest, start!].toReversed()) expect(await post("play/a-game/runlog", JSON.stringify(c))).toEqual({ ok: true, appended: 0 });
  const { log, problems } = readRunLog(readFileSync(file, "utf8"));
  expect([problems.length, log.footer === null, replayRunLog(noir, log).ok]).toEqual([1, false, true]);
  expect([await post("runlog", "{"), await post("runlog", JSON.stringify({ runId: "../../etc/passwd", chunk: 0, lines: [] })), await post("runlog", "x".repeat(MAX_BODY + 1))]).toEqual([400, 400, 413]);
});
