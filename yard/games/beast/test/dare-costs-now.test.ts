// A dare card in his hand says what the dare costs if he takes it now. Regression (a reader, 2026-12-25): a second dare costs
// 10 health and a third 13, and the cards in his hand said 7 till they were played. From yard/:
//   node_modules/.bin/vitest run games/beast/test/dare-costs-now.test.ts

import { describe, expect, it } from "vitest";
import { cageAmounts, cardPrinted, cardWith } from "../mechanics/cage/words.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { DARE } from "../mechanics/types.ts";
import { observeMech } from "../../../packages/core/src/index.ts";
import { read } from "./helpers/cage-fixture.ts";
import type { FoeFight } from "./helpers/foe-fight.ts";
import { foeFight, keyBy, playIn } from "./helpers/foe-fight.ts";

const HAND = ["last_to_leave", "nothing_up", "double_dare", "duck"] as const satisfies readonly KindKey[];
const big = keyBy((nerve) => nerve >= 25);

/** What a card of his hand says it stakes, with the numbers it has now and as it is printed. */
function staked(f: FoeFight, place: number): { readonly now: number; readonly printed: number; readonly words: string } {
  const es = read(f.s, f.game), uid = f.hand[place]!, inst = es.run.deck[uid]!, def = f.game.content.cards[inst.card]!, amounts = cageAmounts(es, uid);
  const words = cardWith(f.game, def, inst.tier, es.run.relics, amounts)!, printed = cardPrinted(f.game, def, inst.tier, es.run.relics, amounts)!;
  const stake = (text: string): number => Number(/^Dare (\d+) health/.exec(text)![1]);
  return { now: stake(words), printed: stake(printed), words };
}
const openIn = (f: FoeFight): DareView["open"] => (observeMech(read(f.s, f.game))![DARE] as unknown as DareView).open;

describe("what a dare card in his hand says it costs", () => {
  it.each([[[]], [["stunt_mat"]], [["prize_budget"]], [["stunt_mat", "prize_budget"]]] as const)("is what the dare then costs, with the trophies %j", (held) => {
    let f: FoeFight = foeFight([big, big], HAND, { trophies: held });
    const printed = staked(f, 0).now;
    for (const place of [0, 1, 2]) {
      const said = staked(f, place);
      f = playIn(f, place);
      expect([place, said.now, said.printed]).toEqual([place, openIn(f).at(-1)!.forfeit, printed]);
    }
    const costs = openIn(f).map((d) => d.forfeit);
    expect([...costs].sort((a, b) => a - b)).toEqual(costs);
    expect(new Set(costs).size).toBeGreaterThan(1);
  });

  it("changes nothing else it says", () => {
    const f = foeFight([big, big], HAND), before = staked(f, 2), after = staked(playIn(f, 0), 2);
    expect(after.words.replace(String(after.now), String(before.now))).toBe(before.words);
  });
});
