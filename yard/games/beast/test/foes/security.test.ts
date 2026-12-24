// Red Right Hand (mechanics/cage/foes/security.ts): four cards in his hand, the rest in the net.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { ruleOf } from "../../mechanics/cage/foes/index.ts";
import { STARTER_DECK, act, cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const handOf = (f: FoeFight): number[] => read(f.s, f.game).enc.piles.hand.map((h) => h.uid as number);
const netOf = (f: FoeFight, i = 0): readonly number[] => lineOf(f, i).foe?.holds ?? [];
const signs = (f: { readonly signs: readonly { readonly kind: string; readonly n?: number }[] }) => f.signs.map((s) => [s.kind, s.n]);
const near: ThingPut = { key: "security", fright: 20 };

describe("Red Right Hand", () => {
  it("of five dealt the last hangs in his net, named on his line, and never the first hand's quiet Block card", () => {
    const five = foeFight(["security"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]);
    expect([handOf(five), netOf(five)]).toEqual([five.hand.slice(0, 4), [five.hand[4]]]);
    expect(lineOf(five, 0).marks.find((m) => m.id === "net")).toMatchObject({ n: 1, tip: "It holds Put Up Bars." });
    const quiet = foeFight(["security"], ["surprise", "surprise", "bump", "put_up_bars", "duck"]);
    expect(netOf(quiet)).toEqual([quiet.hand[3]]);
  });

  it("a card drawn fills the empty place, and one past four goes in the net, as the held card shows", () => {
    const f = foeFight(["security"], ["encore", "duck", "duck", "duck"]);
    const one = playIn(f, 0);
    expect([handOf(one).length, netOf(one).length, signs(one)]).toEqual([4, 0, []]);
    const more = playIn(foeFight(["security"], [["encore", 1], "duck", "duck", "duck"]), 0);
    expect([handOf(more).length, netOf(more).length]).toEqual([4, signs(more).reduce((n, [, k]) => n + Number(k), 0)]);
  });

  it("run in, his net opens at once", () => {
    const f = foeFight([near, "monitor"], ["found_you", "duck", "surprise", "bump", "put_up_bars"]);
    const after = playIn(f, 0, 0);
    expect([[...handOf(after)].sort(), netOf(after)]).toEqual([f.hand.slice(1), []]);
    expect(signs(after)).toEqual([["givesBack", 1]]);
    expect(after.said).toEqual(["You get 1 card back from Red Right Hand."]);
  });

  it("with another one loose his hand fills to four, and the rest go in that one's net", () => {
    const f = foeFight([near, "security"], ["found_you", "duck", "surprise", "bump", "put_up_bars", "duck", "duck"]);
    expect([netOf(f, 0).length, netOf(f, 1).length]).toEqual([3, 0]);
    const after = playIn(f, 0, 0);
    expect([handOf(after).length, netOf(after, 0).length, netOf(after, 1).length]).toEqual([4, 0, 2]);
    expect(signs(after)).toEqual([["givesBack", 3], ["takes", 2]]);
  });

  it("a netted card stays there overnight, and the next deal's fifth joins it", () => {
    const f = foeFight(["security"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]);
    const next = asShown(f).after;
    expect([handOf(next).length, netOf(next).length, netOf(next)[0]]).toEqual([4, 2, f.hand[4]]);
  });

  // Regression (test/foes/no-lock.test.ts, 2026-12-24): a net kept one more card each turn, so in the end the same four came round for good.
  it("a full net of four drops the card longest in it onto his discard pile as it takes another", () => {
    let f = foeFight(["security"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]);
    for (const n of [2, 3, 4]) {
      f = asShown(f).after;
      expect(netOf(f)).toHaveLength(n);
    }
    const [first, ...rest] = netOf(f);
    const next = asShown(f);
    expect([netOf(next.after).slice(0, 3), netOf(next.after).length, handOf(next.after).length]).toEqual([rest, 4, 4]);
    expect(read(next.after.s, next.after.game).enc.piles.discard).toContain(first);
  });

  it("his bolt cutters hit and cut nothing", () => {
    const turn = asShown(foeFight([{ key: "security", move: "The Red Hand" }], [], { bars: 9 }));
    expect([turn.lost, cageIn(turn.after.s, turn.after.game).bars]).toEqual([10, 9]);
  });

  // 2026-12-22: four cards a turn against her was too much, and he is her own man.
  it("O-5 starts alone, the guard she calls brings no net, and their page says so", () => {
    const deck = STARTER_DECK.map((e) => (typeof e === "string" ? { card: kindId(e), upgraded: false, tier: 0 } : { card: kindId(e[0]), upgraded: e[1] > 0, tier: e[1] }));
    const inRoom = (key: string): GameState => encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 500 }, 1);
    const cards = (s: GameState): number => read(s, game).enc.piles.hand.length;
    const guards = (s: GameState): number => read(s, game).enc.enemies.filter((e) => e.enemy === "beast_a2_security").length;
    let s = inRoom("a2_boss");
    const full = cards(s);
    expect([full, cards(inRoom("a2_nets")), guards(s)]).toEqual([5, 4, 0]);
    for (let turn = 2; turn <= 3; turn++) {
      s = act(s, "endTurn:press", game).state;
      expect([cards(s), guards(s), Object.values(cageIn(s, game).foes ?? {}).filter((x) => x.ask === "security")]).toEqual([full, 1, []]);
    }
    expect(ruleOf("beast_a2_security").at(-1)).toBe("The one O-5 calls to her lift is her own man, and brings no net.");
  });
});
