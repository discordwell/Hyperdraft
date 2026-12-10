// wiki.pages (L51, L101, L104; harness unit HN-B): every game ships a wiki whose own checks pass, whose pages of things
// lead with pictures, and which shows every card on one page. It fails its plants (no wiki; card pages of words alone),
// passes the same small wiki pictured with its page of every card, and fails a wiki whose own check failed. The first
// game's whole wiki is read in yard/notes/harness-HN-b.md (about 12 s), not here.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import pages, { wikiFaults } from "../checks/wiki/pages.check.ts";
import noWiki from "../plants/wiki/no-wiki.plant.ts";
import unpictured, { smallWiki } from "../plants/wiki/card-unpictured.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null };
const NO_GAME = {} as Game;

describe("wiki.pages", () => {
  it("fails a game that ships no wiki", async () => {
    const made = await noWiki.make(NO_GAME, ctx);
    const v = await pages.run(made.game, made.ctx);
    expect([v.state, v.faults!.map((f) => f.code)]).toEqual(["fail", ["wiki.none"]]);
  });

  it("fails the stub, whose manifest names no wiki", async () => {
    const v = await pages.run(NO_GAME, ctx);
    expect(v.faults![0]!.message).toBe("the game ships no wiki: yard/games/stub/game.json names no wiki");
  });

  it("fails card pages of words alone, with no page of every card", async () => {
    const made = await unpictured.make(NO_GAME, ctx);
    const v = await pages.run(made.game, made.ctx);
    expect(v.faults!.map((f) => `${f.code} ${f.path}`)).toEqual(["wiki.no-picture cards/jab.html", "wiki.no-picture cards/brace.html", "wiki.no-picture cards/lunge.html", "wiki.no-card-list wiki"]);
  });

  it("passes the same wiki with each card's picture and a page of every card", () => {
    expect(wikiFaults(smallWiki(true))).toEqual([]);
  });

  it("fails a wiki whose own check failed", () => {
    const w = smallWiki(true);
    const f = wikiFaults({ ...w, checks: [{ id: "behaviour", title: "Enemy sentences hold", ok: false, summary: "1 of 2 fail", details: ["Sentry: never twice"] }] });
    expect(f.map((x) => `${x.code}: ${x.message}`)).toEqual(["wiki.behaviour: Enemy sentences hold: 1 of 2 fail; Sentry: never twice"]);
  });
});
