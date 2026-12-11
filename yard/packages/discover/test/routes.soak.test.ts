// The scaling measure's line and its plant, by play (harness/targets.ts `routes.line`; DESIGN 5.5, "Routes"). On the
// first game, in the measure's shape: the starter and the starter with a one-time gain of Grit (the reference game's
// Inflame) fall under the line; the starter with the reference game's Demon Form at its published value, planted, and
// with the first game's own Bad Temper clear it. And the measure calls the planted Demon Form self-starting: it clears
// the line with nothing arranged, the fault `bold.spike-proved` exists to find. The readings print, so the line can be
// set again from them when the measure changes.

import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { contentHash } from "@yard/core";
import { TARGETS } from "../../../harness/targets.ts";
import type { Build, Fight, Gauntlet, ScalerRead } from "../src/index.ts";
import { Lab, Pool, ROUTE_SHAPE, bossesOf, cardScaler, cardsOf, curveOf, deckOf, judge, measureScalers, readingOf, startOf, windowMean } from "../src/index.ts";
import { DEMON, demonGame } from "./fixtures/demon.ts";

const REF = { module: fileURLToPath(new URL("./fixtures/demon.ts", import.meta.url)), export: "demonGame" };
const LINE = TARGETS["routes.line"].value;
const game = demonGame;
const start = startOf(game, "hard");
const cases = Object.values(game.content.cases as Record<string, { readonly id: string; readonly tier: string }>);
const ids = [...new Set([...game.content.acts.flatMap((a) => bossesOf(game, a.act)), ...cases.filter((c) => c.tier === "elite").map((c) => c.id)])].sort();
const fights: Fight[] = ids.map((c) => ({ case: c, difficulty: "hard", hp: start.hp * ROUTE_SHAPE.stress, turns: ROUTE_SHAPE.late[1] }));
const full: Gauntlet = { fights, shuffles: 1, seedBase: 6_101_000, death: 0 };
const pool = new Pool(2, null, contentHash(game.content));
afterAll(() => pool.close());
const lab = new Lab(pool, REF, full, { bot: { bot: "t2" }, rules: [] }, ROUTE_SHAPE.stress);
const starter: Build = { deck: start.build.deck, relics: [] };

describe("the scaling measure's line, by its controls", () => {
  it("puts the starter and a one-time gain under the line, and Demon Form and the first game's own under-cost one over it", async () => {
    const early = windowMean(curveOf(await lab.outs(starter)), ROUTE_SHAPE.early);
    const growth = async (card: string | null): Promise<number> => {
      const b = card === null ? starter : deckOf(starter, [card], false);
      return readingOf(cardsOf(b), await lab.outs(b), early, ROUTE_SHAPE).growth;
    };
    const [none, once, demon, own] = await Promise.all([growth(null), growth("knuckle_up"), growth(DEMON), growth("bad_temper")]);
    console.log(`routes.line controls (15 fights an arm): the starter ${none.toFixed(2)}, a one-time gain ${once.toFixed(2)}, Demon Form ${demon.toFixed(2)}, Bad Temper ${own.toFixed(2)}; the line ${LINE}`);
    expect(none).toBeLessThan(LINE);
    expect(once).toBeLessThan(LINE);
    expect(demon).toBeGreaterThan(LINE);
    expect(own).toBeGreaterThan(LINE);
  }, 900_000);

  it("calls the planted Demon Form self-starting", async () => {
    const scaler = cardScaler(game, game.content.cards[DEMON as never]!, null)!;
    expect(scaler.reads).toEqual(["turns"]);
    const shape = { ...ROUTE_SHAPE, partners: 1, shortlist: 2, hands: 6, handsMost: 12 };
    const quick: Gauntlet = { ...full, fights: fights.slice(0, 4) };
    const plain = new Lab(pool, REF, { fights: fights.map((f) => ({ case: f.case, difficulty: f.difficulty, hp: start.hp })), shuffles: 1, seedBase: 6_501_000, death: 28 }, { bot: { bot: "t2" }, rules: [] });
    const m = await measureScalers({
      game, gameId: "demon", contentHash: contentHash(game.content), difficulty: "hard", stressed: lab, plain, quick, starter, tier: false,
      census: { scalers: [scaler], unread: [] }, pool: ["jab", "flurry", "duck"], candidates: () => ["flurry"], shape, line: LINE, startsShare: TARGETS["bold.spike-proved"].value, seed: 1, log: () => {}, drawGrows: false,
    });
    const read: ScalerRead = m.reads[0]!;
    const j = judge({ tool: "discover:routes", game: "demon", line: LINE, contentHash: "", difficulty: "hard", shape, pilot: "t2", fights: ids, census: { scalers: [scaler], unread: [] }, starter: [], base: m.base, reads: m.reads, runs: null }, LINE, 1, TARGETS["bold.spike-proved"].value);
    console.log(`the planted Demon Form: alone ${read.alone.growth.toFixed(2)}, among filler ${read.filler.with.growth.toFixed(2)}: ${j.scalers[0]!.verdict}`);
    expect(j.scalers[0]!.verdict).toBe("self-starting");
    expect(j.selfStarting).toEqual([DEMON]);
  }, 900_000);
});
