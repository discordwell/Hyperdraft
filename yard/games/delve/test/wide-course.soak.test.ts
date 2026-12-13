// The payload search at a wide course (the A3 r1 fixer, 2026-12-12). The course has no cap on its blocks and props draw
// a card more each turn, so a fight in the third act reached fifteen blocks and fifteen cards in hand. The turn search
// kept the whole fight state of every payload it scored, about 27,000 of them, and the census's worker ran out of
// memory on Regular dev seed 1002159. It keeps a small read of each now (packages/sim/src/turn-search.ts `LeafRead`), and
// one growth stops at GROW_MOST payloads.
// The search runs in a child process under a heap the old search overran at ten blocks (412 MB held, 80 MB now).

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const driver = fileURLToPath(new URL("./helpers/wide-leaf.ts", import.meta.url));
const yard = fileURLToPath(new URL("../../..", import.meta.url));

describe("the payload search at a wide course", () => {
  it("at ten blocks and ten cards in hand, the search with the kill probe runs in a 200 MB heap and lays a row", () => {
    const r = spawnSync(process.execPath, ["--max-old-space-size=200", driver, "10"], { cwd: yard, encoding: "utf8", input: "" });
    expect([r.status, r.stderr.includes("heap out of memory")]).toEqual([0, false]);
    const out = JSON.parse(r.stdout.trim().split("\n").at(-1)!) as { readonly steps: number; readonly payload: string };
    expect(out.steps).toBeGreaterThan(10_000);
    expect(out.payload.split(",").length).toBeGreaterThan(5);
  }, 600_000);

  // Regression (2026-12-12): the course grows a row by swapping two cards as well as by adding one, so at fifteen cards
  // on fifteen blocks the growth walked their orders until its set of payloads seen passed the engine's largest set
  // (Regular dev seed 1002159, "Set maximum size exceeded"). One growth stops at GROW_MOST payloads now.
  it("at fifteen blocks and fifteen cards, the search ends, within its payload budget, in a 300 MB heap", () => {
    const r = spawnSync(process.execPath, ["--max-old-space-size=300", driver, "15"], { cwd: yard, encoding: "utf8", input: "" });
    expect([r.status, r.stderr.includes("heap out of memory"), r.stderr.includes("maximum size")]).toEqual([0, false, false]);
    const out = JSON.parse(r.stdout.trim().split("\n").at(-1)!) as { readonly steps: number; readonly payload: string };
    expect(out.payload.split(",").length).toBeGreaterThan(5);
  }, 600_000);
});
