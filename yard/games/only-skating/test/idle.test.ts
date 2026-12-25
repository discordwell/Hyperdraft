// What of a card's words would come to nothing, were it played now, and how much there is of what a card in the line waits for.
// Regression (somebody new to it, 2026-12-24): High Five was laid in a line of three, promised to fix a trick, and nothing
// said that it would not, or how many tricks were missing.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, card } from "../content/keys.ts";
import { toThird } from "../mechanics/line/cardop.ts";
import { cardFxOf } from "../mechanics/line/data.ts";
import type { Clause, LineView } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { edit, fightOf, inHand, lineIn, play } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

const game: Game = withTestFoes(pack);
type Has = { readonly grip: number; readonly coin: number; readonly block: number; readonly energy: number; readonly scratched: boolean };
const NOTHING: Has = { grip: 0, coin: 0, block: 0, energy: 9, scratched: true };
const ENOUGH: Has = { grip: 5, coin: 100, block: 30, energy: 9, scratched: false };

const at = (keys: readonly CardKey[], up: readonly CardKey[], has: Has): GameState => {
  let s = plantHand(game, fightOf(game, testFight("dummy"), [...STARTER, ...STARTER, ...up, ...keys]), [...up, ...keys], 20);
  for (const k of up) s = play(game, s, inHand(game, s, k)[0]!, null).state;
  return edit(game, s, (es) => {
    for (const e of es.enc.enemies) Object.assign(e, { hp: 999, maxHp: 999 });
    es.run.gold = has.coin;
    Object.assign(es.enc.player, { block: has.block, energy: has.energy });
    Object.assign(lineIn(game, es.state), { grip: has.grip, scratched: has.scratched, longest: 0 });
  });
};
const line = (s: GameState): LineView => {
  const o = observe(game, s).screen;
  if (o.view !== "encounter") throw new Error("no fight");
  return o.mech![LINE] as unknown as LineView;
};
const idle = (s: GameState, k: CardKey) => line(s).idle[String(inHand(game, s, k)[0]!)] ?? [];

/** Every card that does something as it is played only for a price, a trick before it or a turn without a hit. */
const waits = (Object.keys(pack.content.cards) as CardKey[]).filter((k) => (cardFxOf(pack.content.cards[card(k)]!)?.fx[0] ?? []).some((c: Clause) => c.on === "play" && (c.if !== undefined || c.spend !== undefined || c.do.some((d) => d.act === "again" || d.per === "before"))));

describe("what of a card's words would come to nothing", () => {
  it("is known of every card that waits for something, while she has nothing, and of none of them once it is there", () => {
    expect(waits.length).toBeGreaterThan(12);
    const early = waits.map((k) => ({ k, idle: idle(at([k], [], k === "full_send" ? { ...NOTHING, energy: 0 } : NOTHING), k) }));
    // These four pay with what their own trick brings: a hand trick its Grip, a grind its Block.
    expect(early.filter((x) => x.idle.length === 0).map((x) => x.k)).toEqual(["let_go", "caveman", "timber", "method"]);
    const met = waits.map((k) => ({ k, idle: idle(at([k, "brace"], ["kickflip"], ENOUGH), k) }));
    expect(met.filter((x) => x.idle.length > 0)).toEqual([{ k: "encore", idle: [expect.objectContaining({ why: "You have no Style in play." })] }]);
  });

  it("says why", () => {
    const why = (k: CardKey) => idle(at([k], [], NOTHING), k).map((x) => x.why);
    expect([why("white_knuckles"), why("not_a_scratch"), why("double_take"), why("energy_drink"), why("curl_up")]).toEqual([["It takes 2 Grip."], ["A hit got through last turn."], ["There is no trick before it."], ["It takes 10 coin."], ["There is no other card in your hand."]]);
  });
});

describe("a turn's third trick", () => {
  it("is waited for in threes, by Quick Feet up to the ninth", () => {
    const fx = (k: CardKey) => cardFxOf(pack.content.cards[card(k)]!)!.fx[0];
    expect([0, 1, 2, 3, 8, 9, 10].map((n) => [toThird(fx("tre_flip"), n)?.has, toThird(fx("quick_feet"), n)?.has])).toEqual([[0, 0], [1, 1], [2, 2], [0, 0], [2, 2], [0, undefined], [1, undefined]]);
    expect(toThird(fx("high_five"), 2)).toBe(null);
  });
});

describe("the tricks High Five waits for", () => {
  it("are counted with those that are there, up to the longest line there was", () => {
    expect(line(at(["ollie"], ["kickflip", "ollie_180", "high_five"], ENOUGH)).hand).toEqual({ has: 3, asks: 5 });
    expect(line(at(["ollie"], ["kickflip", "ollie_180", "smith", "five_o", "high_five"], ENOUGH)).hand).toEqual({ has: 5, asks: 5 });
    const longer = edit(game, at(["ollie"], ["kickflip", "high_five"], ENOUGH), (es) => Object.assign(lineIn(game, es.state), { longest: 7 }));
    expect(line(longer).hand).toEqual({ has: 2, asks: 8 });
  });
});
