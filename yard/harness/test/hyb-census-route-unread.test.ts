// A card meant for a route that no route deck holds is not read where it is meant to pay, so `content.dud-census` asks
// the game to state its routes rather than calling the card a dud (harness unit HY-b, gap 4; asks T5-census-partners).

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import census from "../checks/content/dud-census.check.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-route-unread-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };

describe("a route card with no route deck", () => {
  it("is asked of the game as a route to state, not failed as a dud; with a route stated it is a dud again where it fails there too", async () => {
    const { rewardPool } = await import("../../packages/discover/src/index.ts");
    const card = rewardPool(game)[0]!;
    const base = await soundCensus(game, "stub", (c) => (c === card ? { pay: -0.35 } : null));
    const unread = await census.run(game, plantLab(ctx, "route-unread", "census", { ...base, scalers: [card], routes: [] }));
    expect(unread.faults!.map((f) => f.code)).toEqual(["content.census-route-unread"]);
    expect(unread.faults![0]!.fix).toMatch(/state the route decks the game's cards are meant for in games\/stub\/players\/census.ts/);
    const stated = await census.run(game, plantLab(ctx, "route-stated", "census", { ...base, scalers: [card], routes: [{ id: "r", cards: [card] }] }));
    expect(stated.faults!.map((f) => f.code)).toEqual(["content.dud-card"]);
  });
});
