// The orders she gives with END TURN: which are refused and why, what is proposed, and the words for them.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { fallOf } from "../mechanics/state.ts";
import { edit, endTurn, fallIn, inHand, packWith, read } from "./helpers/fight.ts";
import type { Stage, TestCard, TestHunt } from "./helpers/hunt.ts";
import { foeAt, stage, strike, wait, withCards, withHunt } from "./helpers/hunt.ts";
import { Water } from "./helpers/water.ts";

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

  it("one that leaves as this turn ends guards nothing, and no plan has it guard: it is gone before the hunt strikes", () => {
    // Regression (a run by hand, 2026-12-23): a copy of Shape in the Ink on its last turn took the order, and the strike reached her.
    const [g, was] = at(h, { floor: [body(3, 3), body(2, 2)] });
    const s = edit(g, was, (es) => void (fallOf(es)!.followers[0]!.until = es.enc.turn));
    expect(refused(g, s, "1:g>h")).toMatch(/leaves as this turn ends/);
    expect([refused(g, s, "1:s"), refused(g, s, "2:g>h")]).toEqual([null, null]);
    expect([...fallEndTurn.menu(read(g, s)), ...fallEndTurn.search!.seeds(read(g, s), false)].filter((p) => /1:[sge]*>/.test(p))).toEqual([]);
    const next = edit(g, was, (es) => void (fallOf(es)!.followers[0]!.until = es.enc.turn + 1));
    expect(refused(g, next, "1:g>h")).toBeNull();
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
    expect(refused(g, s, "1:g")).toMatch(/^Say which strike .+ guards: the hunter's strike, or .+'s strike\.$/);
  });

  it("a turn is typed by names alone where one has the name, and a name that is nobody's or two's is answered by it", () => {
    const shown = { followers: [{ id: 1, name: "Bosun" }, { id: 2, name: "Whisk" }, { id: 4, name: "Fry" }, { id: 5, name: "Fry" }], kin: [{ uid: 3, name: "Squid" }], hunter: { name: "Blue Shark" } } as unknown as Json;
    const typed = (text: string) => fallEndTurn.read!(`End turn: ${text}`, () => null, shown);
    expect([typed("Bosun strikes, Whisk and Fry 4 guard the hunter's strike"), typed("whisk guards Squid's strike"), typed("Bosun and Whisk guard Blue Shark's strike")]).toEqual(["1:s,2:g>h,4:g>h", "2:g>3", "1:g>h,2:g>h"]);
    // Guards are named in the order they meet the strike, and may be typed so.
    expect(typed("Whisk 2, then Fry 4 guard the hunter's strike, Bosun strikes")).toBe("1:s,2:g>h,4:g>h");
    expect([typed("all strike"), typed("all guard Squid's strike")]).toEqual(["1:s,2:s,4:s,5:s", "1:g>3,2:g>3,4:g>3,5:g>3"]);
    expect([typed("Fry strikes"), typed("Grouper eats"), typed("Bosun dances")]).toEqual([
      { refused: "2 called Fry stand on your floor: say which by its number." },
      { refused: "No Grouper stands on your floor." },
      { refused: "No Bosun dances stands on your floor." },
    ]);
  });

  it("strikers are said in the order they strike: two that do the same are said apart where another strikes between them", () => {
    // Regression (random fights, 2026-12-23): 1 and 3 were said together, and typed back they struck before 2.
    expect(fallEndTurn.name("1:s>h,2:s>h2,3:s>h", String)).toBe("End turn: follower 1 strikes and guards the hunter's strike, follower 2 strikes and guards the hunter's second strike, follower 3 strikes and guards the hunter's strike");
    expect(fallEndTurn.name("1:s,2:e,3:s", String)).toBe("End turn: follower 1 and follower 3 strike, follower 2 eats");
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

  it("a hand that goes over its limit only as the turn plays out: she names what goes, held or on its way back to her hand, and the new ones stay", () => {
    // Regression (three runs by hand, 2026-12-23): "Your hand is within its limit: there is nothing to give up", and the two she then drew went.
    const g = packWith({ fisher: { body: [1, 9], rule: ["ends: draw(2)"] }, diver: { body: [1, 9], rule: ["ends: lift(me)"] } });
    const hand = ["nip", "scraps", "krill", "moray", "settle", "goatfish", "grouper"];
    const w = new Water({ floor: ["fisher", "diver"], hand: [...hand, "rockfish"], deck: ["basket-star", "sea-pigs", "sea-nettle", "nautilus"] }, g);
    const uid = (k: string): number => w.es.enc.piles.hand.find((h) => (w.es.run.deck[h.uid] as { card: string }).card === k)!.uid;
    const [nip, scraps, krill, moray] = ["nip", "scraps", "krill", "moray"].map(uid) as [number, number, number, number];
    const diver = w.follower("diver").card!;
    const why = (text: string): string | null => fallEndTurn.problem(w.es, text);
    expect([why(`;spend:${nip}.${scraps}.${krill}`), why(`;spend:${nip}.${scraps}.${diver}`), why(`;spend:${nip}.${scraps}.${krill}.${moray}`), why(`;spend:${w.es.enc.piles.unseen[0]}`)]).toEqual([
      null,
      null,
      "Your hand will be 3 over its limit: name at most 3 to give up.",
      expect.stringMatching(/is not in your hand to give up/),
    ]);
    w.take({ t: "endTurn", payload: `;spend:${nip}.${scraps}.${diver}` });
    // What she named went, and the two the fisher drew are there beside the turn's own two.
    expect([w.spent, w.hand]).toEqual([["diver", "nip", "scraps"], [...hand.slice(2), "rockfish", "basket-star", "sea-pigs", "sea-nettle", "nautilus"].sort()]);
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
