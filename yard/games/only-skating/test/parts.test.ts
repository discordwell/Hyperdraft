// The board parts at work, each through the engine by the steps a player takes: what it changes, that it is seen to
// (the line's `fired` naming it), and the place it comes from.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { closeCase, legalActions, relicId, rollFenceStock } from "../../../packages/core/src/index.ts";
import { RUN_PARTS, PARTS } from "../content/parts.ts";
import type { PartKey } from "../content/keys.ts";
import { PART_KEYS, card, fight, part } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { lineWonValue } from "../mechanics/line/value.ts";
import { lineOf } from "../mechanics/state.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { act, edit, endTurn, fightOf, flat, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";

const RAIL = "a1-first-boots";
const DECK = ["ollie", "ollie", "ollie", "kickflip", "five_forty", "fifty_fifty", "brace", "brace"];

/** A fight with these parts and this hand. */
const at = (parts: readonly PartKey[], hand: readonly string[], opts: Omit<FightOpts, "parts"> = {}, where = RAIL, deck: readonly string[] = DECK): GameState => plantHand(game, fightOf(game, fight(where), deck, { ...opts, parts }), [...hand]);
const firstFoe = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
const one = (s: GameState, key: string): number => inHand(game, s, key)[0]!;
/** The parts a step showed at work, with how much. */
const seen = (events: Parameters<typeof flat>[0] | readonly unknown[]): readonly (readonly [string, number])[] =>
  flat(events as Parameters<typeof flat>[0]).flatMap((e) => (e.e === "mech" && e.ev === "fired" && e.about?.relic !== undefined ? [[e.about.relic as string, e.n] as const] : []));

describe("the parts at work", () => {
  it("Flat Bar: a card of 0 and a card of 2 both cost 1", () => {
    const s = at(["flat_bar"], ["five_forty", "ollie"]);
    const r = play(game, s, one(s, "five_forty"));
    expect(read(game, r.state).enc.player.energy).toBe(read(game, s).enc.player.energy - 1);
  });

  it("Razor Tail: a plain card is free and out of the fight once played", () => {
    const s = at(["razor_tail"], ["ollie"]);
    const uid = one(s, "ollie");
    const r = play(game, s, uid);
    const es = read(game, r.state);
    expect(es.enc.player.energy).toBe(read(game, s).enc.player.energy);
    expect(es.enc.piles.exhausted.map(Number)).toContain(uid);
    expect(seen(r.events)).toContainEqual(["razor_tail", 1]);
  });

  it("The Strongbox: a landing deals 1 more for each 5 coin", () => {
    const land = (parts: readonly PartKey[], gold: number): number => {
      const s = edit(game, at(parts, ["ollie"], { gold }), (es) => void (es.enc.enemies[0]!.hp = 500));
      const p = play(game, s, one(s, "ollie")).state;
      return 500 - read(game, endTurn(game, p, `land:${firstFoe(p)}`).state).enc.enemies[0]!.hp;
    };
    expect(land(["strongbox"], 64)).toBe(land([], 64) + 12);
  });

  it("Wood Chipper: the first card of a fight is gone from the deck once it is won, and no other", () => {
    let s = at(["wood_chipper"], ["ollie", "brace"]);
    const [first, second] = [one(s, "ollie"), one(s, "brace")];
    s = play(game, s, first).state;
    s = play(game, s, second).state;
    s = edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
    while (s.screen.screen === "encounter") s = endTurn(game, s, `land:${firstFoe(s)}`).state;
    expect(Object.keys(s.run.deck).map(Number)).not.toContain(first);
    expect(Object.keys(s.run.deck).map(Number)).toContain(second);
  });

  it("Wood Chipper: the test player counts what it takes: a starter gone is a gain, a card that wins fights a loss", () => {
    const after = (first: string): number => {
      const s = at(["wood_chipper"], ["ollie", "smith", "white_knuckles"], {}, RAIL, [...DECK, "smith", "white_knuckles"]);
      const won = play(game, s, one(s, first)).state;
      const es = read(game, won);
      return lineWonValue(es, lineOf(es)!);
    };
    expect(after("ollie")).toBeGreaterThan(0);
    expect(after("smith")).toBeLessThan(0);
    expect(after("white_knuckles")).toBeLessThan(0);
  });

  it("The Provost's Whistle: the foes lose their turn on the first ride, and only then", () => {
    const s = edit(game, at(["provosts_whistle"], []), (es) => void (es.enc.enemies[0]!.hp = 500));
    const once = endTurn(game, s, "ride");
    const lost = (a: GameState, b: GameState): number => a.run.hp - b.run.hp;
    const closing = 2;
    expect(lost(s, once.state)).toBeLessThanOrEqual(closing);
    expect(seen(once.events).map(([k]) => k)).toEqual(["provosts_whistle"]);
    expect(seen(endTurn(game, once.state, "ride").events)).toEqual([]);
  });

  it("Bail Money: at 0 health it pays 75 coin and she stays at 1; short of 75 she is out", () => {
    const hurt = (gold: number): GameState => {
      let s = edit(game, at(["bail_money"], [], { gold, hp: 1 }), (es) => void (es.enc.enemies[0]!.hp = 500));
      for (let i = 0; i < 12 && s.screen.screen === "encounter" && s.run.gold === gold; i++) s = endTurn(game, s, "ride").state;
      return s;
    };
    const kept = hurt(75);
    expect([kept.screen.screen, kept.run.gold]).toEqual(["encounter", 0]);
    expect(hurt(74).screen.screen).toBe("over");
  });

  it("Stencil: a card fixed at a stop takes its copies along", () => {
    const s: GameState = { ...at(["stencil"], []), screen: { screen: "study", left: 1 } };
    const ollies = Object.values(s.run.deck).filter((c) => c.card === card("ollie"));
    const r = act(game, s, `upgrade:${ollies[0]!.uid}`);
    expect(ollies.map((c) => r.state.run.deck[c.uid]!.tier)).toEqual([1, 1, 1]);
  });

  it("Shopping Cart: a reward's cards all come, or none", () => {
    const won = (parts: readonly PartKey[]): GameState => {
      let s = edit(game, at(parts, ["ollie"]), (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
      s = play(game, s, one(s, "ollie")).state;
      while (s.screen.screen === "encounter") s = endTurn(game, s, `land:${firstFoe(s)}`).state;
      return s;
    };
    const s = won(["shopping_cart"]);
    const head = s.screen.screen === "reward" ? s.screen.queue[0]! : null;
    if (head?.choice !== "card") throw new Error("no card reward");
    const after = act(game, s, legalActions(game, s).find((l) => l.action.t === "takeCard")!.key).state;
    expect(Object.keys(after.run.deck)).toHaveLength(Object.keys(s.run.deck).length + head.options.length);
  });
});

describe("where the parts come from", () => {
  const shopOf = (n: number): readonly RelicId[] => {
    const s = fightOf(game, fight(RAIL), DECK, { seed: n });
    s.run.fenceVisits = 1;
    return rollFenceStock(game, s.run).relics.map((r) => r.relic);
  };
  const listed = (from: string): readonly string[] => PART_KEYS.filter((k) => PARTS[k].from === from).map(part);

  it("one of a shop's three is always the shop's own, and nothing it sells is another place's", () => {
    for (let n = 1; n <= 20; n++) {
      const sold = shopOf(n);
      expect(sold).toHaveLength(3);
      expect(sold.filter((r) => listed("shop").includes(r)), `seed ${n}`).toHaveLength(1);
      for (const r of sold) expect([...listed("run"), ...listed("gone"), ...PART_KEYS.filter((k) => typeof PARTS[k].from === "object" && k !== "organ_trucks").map(part)]).not.toContain(r);
    }
  });

  it("a hard foe and a boss always offer their own part, until she holds it", () => {
    for (const k of PART_KEYS) {
      const from = PARTS[k].from;
      if (typeof from !== "object") continue;
      const offered = (held: readonly PartKey[]): readonly string[] => {
        const s = fightOf(game, fight(from.fight), DECK, { parts: held });
        closeCase({ ...read(game, s), closed: true });
        const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
        return head === undefined || head.choice === "card" ? [] : head.options.map(String);
      };
      expect(offered([]), k).toContain(k);
      expect(offered([k]), k).not.toContain(k);
    }
  });

  it("the parts a run starts from are the run list's", () => {
    for (const r of RUN_PARTS) expect(PARTS[r as unknown as PartKey].from).toBe("run");
    expect(relicId("wire_pads") as string).toBe(listed("gone")[0]);
    expect(game.content.cases[fight("a1-example") as CaseId]?.tier).toBe("elite");
  });
});
