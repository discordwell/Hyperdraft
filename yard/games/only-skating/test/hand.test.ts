// The golden hand (mechanics/line/hand.ts): five tricks landed in one line bring it, more bring a fist bump, and its coin
// is paid whether the fight goes on or that landing ended it. The Land button says it from the same reckoning.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { lineOf } from "../mechanics/state.ts";
import { LINE, LINE_EV, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, read } from "./helpers/fight.ts";
import { fixture as game, foesOn } from "./helpers/fixture.ts";

const kase = Object.keys(game.content.cases)[0]!;
const { tricks: ASKS, coin: COIN } = lineTuning(game).hand;

/** A fight whose line holds `tricks` tricks and `plain` plain cards; every foe at `hp`. */
function lineOfTricks(tricks: number, plain = 0, hp = 900): GameState {
  return edit(game, fightOf(game, kase, STARTER), (es) => {
    const l = lineOf(es)!;
    l.cards = Object.values(es.run.deck).slice(0, tricks + plain).map((c, i) => ({ uid: c.uid as number, key: "ollie", tier: 0, points: 3, plain: i >= tricks, put: emptyBar() }));
    l.trickPoints = 3 * tricks;
    for (const e of es.enc.enemies) Object.assign(e, { hp, maxHp: 900 });
    es.enc.waves = [];
  });
}
function land(s: GameState) {
  const foe = foesOn(game, s)[0]!;
  const words = edit(game, s, () => {}), after = endTurn(game, s, `land:${foe}`);
  const flat = (xs: readonly unknown[]): { e?: string; by?: string; ev?: string; n?: number; delta?: number }[] => (xs as { children?: unknown[] }[]).flatMap((x) => (x.children ? flat(x.children) : [x as never]));
  const all = flat(after.events);
  return { said: landPrice(read(game, words), lineOf(read(game, words))!, foe).words, hands: all.filter((e) => e.e === "mech" && e.by === LINE && e.ev === LINE_EV.hand).map((e) => e.n), coin: all.filter((e) => e.e === "gold").map((e) => e.delta), order: all.map((e) => e.ev ?? e.e) };
}

describe("the golden hand", () => {
  it(`comes for ${ASKS} tricks in the landed line, and not for one fewer, whatever plain cards ride with them`, () => {
    expect(land(lineOfTricks(ASKS - 1, 2))).toMatchObject({ hands: [], coin: [] });
    const five = land(lineOfTricks(ASKS));
    expect(five).toMatchObject({ hands: [ASKS], coin: [COIN] });
    expect(five.said).toContain(`Five tricks: a high five and ${COIN} coin.`);
    expect(land(lineOfTricks(ASKS + 1)).said).toContain(`Six tricks: a fist bump and ${COIN} coin.`);
  });

  it("answers the blow: after its hits, and paid where the landing ended the fight", () => {
    const won = land(lineOfTricks(ASKS, 0, 1));
    expect(won).toMatchObject({ hands: [ASKS] });
    expect(won.coin[0]).toBe(COIN);
    expect(won.order.lastIndexOf("defeated")).toBeLessThan(won.order.indexOf(LINE_EV.hand));
    expect(won.order.indexOf(LINE_EV.hand)).toBeLessThan(won.order.indexOf("encounterEnded"));
  });
});
