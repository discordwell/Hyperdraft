// The orders she gives with END TURN: which are refused and why, what is proposed, and the words for them.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { edit, endTurn, fallIn, inHand, read } from "./helpers/fight.ts";
import type { Stage, TestCard, TestHunt } from "./helpers/hunt.ts";
import { foeAt, stage, strike, wait, withCards, withHunt } from "./helpers/hunt.ts";

const at = (h: TestHunt, o: Stage, cards: Readonly<Record<string, TestCard>> = {}): readonly [Game, GameState] => {
  const g = withCards(withHunt(game, h), cards);
  return [g, stage(g, o)];
};
const body = (power: number, toughness: number, more: object = {}) => ({ power, toughness, ...more });
const refused = (g: Game, s: GameState, text: string): string | null => fallEndTurn.problem(read(g, s), text);

describe("the orders", () => {
  const h: TestHunt = { turns: [[wait], [strike(4, "heavy")]], kin: { biter: { power: 2, toughness: 2, moves: [[strike(2)]] } }, comes: { 2: ["biter"] } };

  it("a new follower guards or waits; it strikes and eats once it is Quick", () => {
    const quick: TestCard = { power: 1, toughness: 1, keywords: [{ kw: "quick" }] };
    const [g, s] = at(h, { fall: 5, floor: [body(1, 1, { isNew: true }), body(1, 1, { isNew: true, key: "quick" }), body(1, 1, { tapped: true })] }, { quick });
    expect(["1:g>h", "2:s", "2:e", "1:w", "3:w"].map((x) => refused(g, s, x))).toEqual([null, null, null, null, null]);
    expect(["1:s", "1:e", "3:s", "3:g>h", "4:s"].map((x) => refused(g, s, x) !== null)).toEqual([true, true, true, true, true]);
  });

  it("a ghost of the ink eats nothing: no order to eat, and none proposed", () => {
    const [g, s] = at(h, { fall: 5, floor: [body(0, 3, { key: "ghost" })] });
    expect(refused(g, s, "1:e")).not.toBeNull();
    expect(fallEndTurn.menu(read(g, s)).filter((p) => p.includes(":e"))).toEqual([]);
  });

  it("a guard names a strike the hunt shows", () => {
    const [g, s] = at(h, { floor: [body(1, 1)] });
    const kin = foeAt(g, s, 1)!.uid as number;
    expect(["1:g>h", `1:g>${kin}`].map((x) => refused(g, s, x))).toEqual([null, null]);
    expect(["1:g", "1:g>h2", "1:g>99", "1:r"].map((x) => refused(g, s, x) !== null)).toEqual([true, true, true, true]);
  });

  it("in the dark the search weighs a guard for each strike the hunter may make, and the menu only for the one she is told of", () => {
    const [g, s] = at({ dark: true, turns: [[wait], [strike(9, "heavy")], [strike(4), strike(4), strike(4)]] }, { floor: [body(1, 1), body(1, 2)] });
    const es = read(g, s);
    const guards = (texts: readonly string[]): readonly string[] => [...new Set(texts.flatMap((t) => t.match(/g>\w+/g) ?? []))].sort();
    expect([guards(fallEndTurn.search.grow!(es, "")), guards(fallEndTurn.search.seeds(es, true)), guards(fallEndTurn.menu(es))]).toEqual([["g>h", "g>h2", "g>h3"], ["g>h", "g>h2"], ["g>h"]]);
  });

  it("only as many cards are given up as the hand is over its limit, those that rise counted in it", () => {
    const [g, start] = at(h, {});
    const s = edit(g, start, (es) => {
      const { piles } = es.enc;
      while (piles.hand.length < 9) piles.hand.push({ ...piles.hand[0]!, uid: piles.unseen.shift()! });
    });
    const [a, b] = inHand(g, s, "source_glow");
    expect([refused(g, s, `;spend:${a}`), refused(g, s, `;spend:${a}.${b}`) !== null, refused(g, start, `;spend:${inHand(g, start, "source_glow")[0]}`) !== null]).toEqual([null, true, true]);
    // The one she named goes, and she keeps eight and draws two.
    const after = endTurn(g, s, `;spend:${a}`).state;
    expect([read(g, after).enc.piles.hand.length, inHand(g, after, "source_glow").includes(a!)]).toEqual([10, false]);
  });

  it("every turn that is proposed is legal, the first is a sound one, and each reads back from its own words", () => {
    const [g, s] = at(h, { fall: 3, floor: [body(5, 5), body(1, 1), body(2, 6, { isNew: true })] });
    const es = read(g, s);
    const menu = fallEndTurn.menu(es);
    expect(menu.length).toBeGreaterThan(2);
    for (const p of menu) {
      expect([p, fallEndTurn.problem(es, p)]).toEqual([p, null]);
      const words = fallEndTurn.name(p, (uid) => `card ${uid}`, es);
      expect([words, fallEndTurn.read!(words, (named) => Number(named.slice(5)) as never)]).toEqual([words, p]);
    }
    // It strikes with the one no kin can kill, and stands somebody before the hunter's strike.
    const after = endTurn(g, s, menu[0]!).state;
    expect([foeAt(g, after, 0)!.hp < 200, fallIn(g, after).followers.length]).toEqual([true, 3]);
  });
});
