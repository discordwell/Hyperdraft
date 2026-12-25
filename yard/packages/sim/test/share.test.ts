// Which cards make a game's own numbers and which pay by them, as it is told of a game (share.ts).

import { expect, it } from "vitest";
import type { CountDef, Game, Json, Mechanic, RelicDef } from "@yard/core";
import { addBlock, cardId, indexById, relicId } from "@yard/core";
import { makeBot, readShare, seedsOf } from "../src/index.ts";
import { cairn, fixture, stackOf } from "./contract/fixture.ts";
import type { HerdState } from "./contract/herd.ts";
import { CALLOUT, LASSO, herd, herdGame } from "./contract/herd.ts";

const count = (id: string, key: string, by: "card" | "turn", mechanic: string): CountDef => ({
  id, name: id, on: "fight", says: "A test's.", mechanic,
  read: (_es, s) => (s as unknown as Record<string, number>)[key]!,
  set: (_es, s, n) => void ((s as unknown as Record<string, number>)[key] = Math.max(0, Math.round(n))),
  claims: { raisedBy: [by], loweredBy: ["turn"], does: [{ move: "guards", when: by === "card" ? "card" : "foes" }] },
});
const withModule = (game: Game, defining: Mechanic): Game => ({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } });
const read = (game: Game, relics: readonly string[] = [], relicFights = 0) => readShare(game, makeBot(game, { bot: "greedy" }), { seeds: seedsOf("dev", 2), difficulty: "hard", probes: 8, relicFights, relics });

// 17 December 2026, Delve!: every card is laid in the turn's end there, so none was found to be played and every share was
// told as 0; then a card was tried a tier below the one it is found at, where it does nothing.
it("a card laid as the turn ends makes what it makes, at the tier it is found at, and a blow makes nothing", () => {
  const found: Mechanic["hooks"]["turnEnd"] = (es, s, end) => cairn.hooks.turnEnd!(es, s, { ...end, payload: (stackOf(end.payload) ?? []).filter((u) => es.run.deck[u]!.tier >= 1).join(",") });
  const game: Game = withModule({ ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 1 } } }, { ...cairn, counts: [count("height", "height", "turn", "cairn")], hooks: { ...cairn.hooks, turnEnd: found } });
  const share = read(game);
  expect(share.unplayed).toEqual([]);
  for (const c of Object.values(game.content.cards).filter((d) => d.type !== "junk")) expect([c.id, (share.cards[c.id]?.["cairn.height"] ?? []).includes("makes")]).toEqual([c.id, c.type !== "attack"]);
});

// 19 December 2026, the Beast: a card was told to pay by a number that a trophy of the run read, and a trophy that acts as
// the number rises was told to do nothing with it.
it("what a trophy does is the trophy's, not the card's that was played beside it", () => {
  const [knot, echo] = ["knot", "echo"].map((k) => ({ id: relicId(`scaffold_${k}`), name: k, rarity: "common", passives: { triggers: [], statics: [] } }) as unknown as RelicDef) as [RelicDef, RelicDef];
  const ropes = (s: Json): number => (s as unknown as HerdState).ropes;
  const heard: Mechanic = {
    ...herd,
    counts: [count("ropes", "ropes", "card", "the fold")],
    value: (es, s) => herd.value!(es, s) + ropes(s),
    cardOp: { ...herd.cardOp!, apply: (es, s, ev, n, at) => {
      herd.cardOp!.apply(es, s, ev, n, at);
      if (ev === "rope" && es.run.relics.includes(knot.id)) addBlock(es, { unit: "player" }, n);
      if (ev === "aimed" && es.run.relics.includes(echo.id)) addBlock(es, { unit: "player" }, ropes(s));
    } },
  };
  const deck = [LASSO, LASSO, LASSO, CALLOUT, CALLOUT, ...["strike", "strike", "strike", "guard", "guard"].map((c) => `scaffold_${c}`)].map((c) => cardId(c));
  const game = withModule({ ...herdGame, content: { ...herdGame.content, starterDeck: deck, relics: { ...herdGame.content.relics, ...indexById([knot, echo]) } } }, heard);
  const { cards } = read(game, [echo.id]);
  expect([cards[cardId(LASSO)]?.["herd.ropes"]?.includes("makes"), cards[cardId(CALLOUT)]?.["herd.ropes"]?.includes("pays") ?? false]).toEqual([true, false]);
  expect(read(game, [], 4).relics[knot.id]?.["herd.ropes"]).toContain("pays");
});
