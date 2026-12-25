// The HX check's own plants for the stuck fence (ask T5-fence-from-cache; harness unit HX-b). A measure answered from its
// cache names nothing stuck; a chunk that cannot end is named and stopped, on a cold run by its fellows' fence, and on a
// warm one, where too few chunks are played for a fence that stops, past UNFENCED_STOP_S. Before the check, a hang in a
// measure continued from a warm cache (the common case once a game's first measure has run) was named stuck after an
// hour and never stopped: the job held the gate until its own wall budget ran out.

import { describe, expect, it } from "vitest";
import { ProgressFile, STOP_LEAST_S, STUCK_LEAST_S, UNFENCED_S, UNFENCED_STOP_S } from "@yard/sim";

function clocked(): { readonly p: ProgressFile; readonly at: (s: number) => void } {
  let t = 5_000_000;
  const p = new ProgressFile({ file: null, tool: "discover:growth", game: "fixture", heartbeatMs: 0, now: () => t });
  return { p, at: (s: number) => void (t = 5_000_000 + s * 1000) };
}
const chunk = (key: string) => ({ key, arm: "starter", seeds: [3, 3] as const, replay: "node packages/discover/bin/chunks.ts one y.json" });

describe("the HX check: the fence over a cache", () => {
  it("names nothing stuck on a measure answered whole from its cache", () => {
    const { p, at } = clocked();
    p.plan(400);
    for (let i = 0; i < 400; i++) p.fromCache();
    at(7200);
    const r = p.beat();
    expect([r.stuck, r.stopped, r.done, r.cached]).toEqual([[], null, 400, 400]);
  });

  // Bug 2026-12-13: a measure sat five hours in one chunk, unseen: a hang is named, then stopped.
  it("names a hang stuck and stops it on a cold run, by its fellows", () => {
    const { p, at } = clocked();
    for (let i = 0; i < 12; i++) {
      at(i * 2);
      p.end(p.start(chunk(`lab ${i}`)), 1.5 + (i % 3) * 0.2);
    }
    at(30);
    const id = p.start(chunk("lab hang"));
    at(30 + STUCK_LEAST_S - 1);
    expect(p.beat().stuck).toEqual([]);
    at(30 + STUCK_LEAST_S + 1);
    expect(p.beat().stuck.map((s) => s.key)).toEqual(["lab hang"]);
    at(30 + STOP_LEAST_S + 1);
    const r = p.beat();
    expect([r.state, r.stopped?.key, r.stopped?.fault]).toEqual(["stopped", "lab hang", "lab.chunk-stuck"]);
    p.drop(id);
  });

  // Bug 2026-12-14: a hang after a warm cache was named and never stopped.
  it("stops a hang on a warm run, where too few chunks were played for a fence that stops", () => {
    for (const played of [0, 2, 5]) {
      const { p, at } = clocked();
      for (let i = 0; i < 900; i++) p.fromCache();
      for (let i = 0; i < played; i++) p.end(p.start(chunk(`lab ${i}`)), 10);
      p.start(chunk("lab hang"));
      at(UNFENCED_S + 1);
      const named = p.beat();
      expect(named.stuck.map((s) => s.key), `${played} played`).toEqual(["lab hang"]);
      expect(named.stopped, `${played} played`).toBeNull();
      at(UNFENCED_STOP_S + 1);
      const r = p.beat();
      expect([r.state, r.stopped?.key], `${played} played`).toEqual(["stopped", "lab hang"]);
    }
  });
});
