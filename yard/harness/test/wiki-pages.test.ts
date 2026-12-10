// wiki.pages (L51, L101, L104; harness unit HN-B): every game ships a wiki whose own checks pass, whose pages of things
// lead with pictures, and which shows every card on one page. It fails its plants (no wiki; card pages of words alone),
// passes the same small wiki pictured with its page of every card, and fails a wiki whose own check failed. The first
// game's whole wiki is read in yard/notes/harness-HN-b.md (about 12 s), not here. HO-B: a game drawn by the shell whose
// manifest names no wiki is read on the wiki its pack builds (packages/wiki/src/pack.ts), not stopped at the manifest;
// the same pack with its front page's data passes.

import { describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { wikiFrom } from "../../packages/wiki/bin/which-game.ts";
import { buildWiki } from "../../packages/wiki/src/build.ts";
import { packWiki } from "../../packages/wiki/src/pack.ts";
import { game as scaffoldGame } from "../scaffold/content/index.ts";
import { wikiData } from "../scaffold/wiki/index.ts";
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

  it("reads the stub, whose manifest names no wiki, on its pack's wiki, and fails it for its module and its front page", async () => {
    const v = await pages.run(NO_GAME, ctx);
    expect(v.examined).toBeGreaterThan(10);
    expect(v.faults!.map((f) => f.code)).toEqual(["wiki.none", "wiki.no-differ"]);
    expect(v.faults![0]!.message).toBe("the game ships no wiki of its own: yard/games/stub/game.json names no wiki module, so what is read here is its pack's wiki alone");
  });

  it("passes the stub's pack with the scaffold's wiki data and a front page, and fails the template's empty one", async () => {
    const title = readManifest("stub").title;
    const differ = { lede: "A plain fight.", standard: ["You draw a hand each turn."], different: [{ title: "Spending", text: "Cards left in hand are spent as your turn ends.", rules: [1] }] };
    expect(wikiFaults(buildWiki(packWiki({ title, game: scaffoldGame }, { ...wikiData, differ }), { seeds: 20 }))).toEqual([]);
    expect(wikiFaults(buildWiki(packWiki({ title, game: scaffoldGame }, wikiData), { seeds: 20 })).map((f) => f.code)).toEqual(["wiki.no-differ"]);
    expect((await wikiFrom(readManifest("stub"), "a test")).from).toBe("pack");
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
