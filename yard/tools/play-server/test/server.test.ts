// The local play server (BRIEF 5.13): it serves the built client and appends what POST /runlog sends, once per line,
// so a resent chunk changes nothing and the file reads back as the run.

import { appendFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import type { RunLogChunk } from "../../../packages/protocol/src/index.ts";
import { RunRecorder, parseRunLog, readRunLog, replayRunLog } from "../../../packages/protocol/src/index.ts";
import { MAX_BODY } from "../handler.ts";
import { startPlayServer } from "../serve.ts";

const site = mkdtempSync(join(tmpdir(), "yard-play-site-"));
const logs = mkdtempSync(join(tmpdir(), "yard-play-logs-"));
writeFileSync(join(site, "index.html"), "<!doctype html><title>Four Dollars</title>");
let server: Awaited<ReturnType<typeof startPlayServer>>;

beforeAll(async () => {
  server = await startPlayServer({ dir: site, logs, port: 0, host: "127.0.0.1" });
});
afterAll(async () => {
  await server.close();
});

/** A run's chunks: a few actions of the first legal choice, then its end. */
function chunks(runId = "r-server-test-0001"): { runId: string; chunks: RunLogChunk[] } {
  let state = newRun(noir, { seed: seed(9), difficulty: "regular" });
  const rec = RunRecorder.start(noir, { runId, playerId: "p-test-0001", who: { kind: "human" }, commit: null, startedAt: null, setup: { seed: 9, difficulty: "regular", coldOpen: state.run.coldOpen } }, state);
  const out: RunLogChunk[] = [];
  for (let i = 0; i < 12 && state.screen.screen !== "over"; i++) {
    const l = legalActions(noir, state).at(-1)!;
    const r = step(noir, state, l.action);
    if (!r.ok) throw new Error("rejected");
    rec.commit(l.key, l.action, r.events, r.state, false);
    state = r.state;
    if (i % 4 === 3) out.push(rec.takeChunk()!);
  }
  rec.finish(state, null);
  out.push(rec.takeChunk()!);
  return { runId, chunks: out };
}

const post = (path: string, body: string) => fetch(new URL(path, server.url), { method: "POST", body, headers: { "content-type": "text/plain" } });

describe("the play server", () => {
  it("serves the built client", async () => {
    const r = await fetch(server.url);
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Four Dollars");
    expect((await fetch(new URL("missing.js", server.url))).status).toBe(404);
  });

  it("appends a run's chunks once each, under any subpath, sent twice and out of order", async () => {
    const { runId, chunks: cs } = chunks();
    for (const c of cs) expect((await post("runlog", JSON.stringify(c))).status).toBe(200);
    for (const c of [...cs].reverse()) {
      const r = await post("play/yard-noir/runlog", JSON.stringify(c));
      expect(await r.json()).toEqual({ ok: true, appended: 0 });
    }
    const log = parseRunLog(readFileSync(join(logs, `${runId}.jsonl`), "utf8"));
    expect(log.footer).not.toBeNull();
    expect(replayRunLog(noir, log).ok).toBe(true);
  });

  // Regression (ux look, 2026-12-06, defect 4): after a write cut short, the next append was glued to the torn line
  // and lost with it.
  it("after a torn line, the next lines start on their own, and the torn action sent again is appended whole", async () => {
    const { runId, chunks: cs } = chunks("r-server-torn-0001");
    expect((await post("runlog", JSON.stringify(cs[0]))).status).toBe(200);
    const file = join(logs, `${runId}.jsonl`);
    const second = JSON.stringify(cs[1]!.lines[0]);
    // A crash mid-write: half of the second chunk's first line, never answered.
    appendFileSync(file, second.slice(0, 30));
    for (const c of cs.slice(1)) expect((await post("runlog", JSON.stringify(c))).status).toBe(200);
    const r = readRunLog(readFileSync(file, "utf8"));
    expect(r.problems).toEqual([expect.stringMatching(/is not JSON/)]);
    expect(r.log.footer).not.toBeNull();
    expect(replayRunLog(noir, r.log).ok).toBe(true);
  });

  // Regression (ux look, 2026-12-06, defect 9): a body over the limit got a reset connection, which the client reads
  // as offline and sends again for ever, instead of the 413 it drops.
  it("answers a body over the limit with 413", async () => {
    const big = JSON.stringify({ runId: "r-server-big-0001", chunk: 0, lines: [], pad: "x".repeat(MAX_BODY + 10) });
    const r = await post("runlog", big);
    expect(r.status).toBe(413);
  });

  it("refuses what is not a chunk, a run id that is not a file name, and a GET", async () => {
    expect((await post("runlog", "{")).status).toBe(400);
    const bad = await post("runlog", JSON.stringify({ runId: "../../etc/passwd", chunk: 0, lines: [] }));
    expect(bad.status).toBe(400);
    expect((await fetch(new URL("runlog", server.url))).status).toBe(405);
  });
});
