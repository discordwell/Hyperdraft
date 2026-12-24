// A prize stop that holds things unlike one another, one taken (content `StopDoes` prize `oneOf`; only-skating's Stash):
// a card at a named rarity, work on the deck, which goes on to the deck, or gold.

import { describe, expect, it } from "vitest";
import type { Game, GameState, MapRules, PrizeThing } from "../../src/index.ts";
import { deckCards, legalActions, newRun, observe, seed, step } from "../../src/index.ts";
import { MAP, game as stub } from "../../../../games/stub-map/content/index.ts";

const OF: readonly PrizeThing[] = [
  { gives: "card", rarity: "rare" },
  { gives: "deck", does: "remove", n: 2 },
  { gives: "deck", does: "copy", n: 1 },
  { gives: "gold", n: 120 },
];
const map: MapRules = { ...MAP, kinds: { ...MAP.kinds, hoard: { does: { does: "prize", oneOf: { shows: 3, of: OF } }, word: "Hoard", weight: 9 } } };
/** The stub's pool with one of its commons a rare, so a rare can be dealt. */
const [first] = Object.values(stub.content.cards).filter((c) => c.rarity === "common");
const cards = { ...stub.content.cards, [first!.id]: { ...first!, rarity: "rare" as const } };
const game: Game = { ...stub, content: { ...stub.content, cards, map } };

const act = (s: GameState, key: string): GameState => {
  const r = step(game, s, legalActions(game, s).find((x) => x.key === key)!.action, { events: false });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
};

function atHoard(n: number): GameState | null {
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    const legal = legalActions(game, s);
    const hoard = legal.find((l) => l.action.t === "travel" && s.run.map?.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "hoard");
    if (hoard !== undefined) return act(s, hoard.key);
    s = act(s, legal[0]!.key);
  }
  return null;
}

const states = [1, 2, 3, 4, 5, 6, 7, 8].map(atHoard).filter((s): s is GameState => s !== null);
const thingsOf = (s: GameState) => {
  if (s.screen.screen !== "reward" || s.screen.queue[0]?.choice !== "thing") throw new Error("no things here");
  return s.screen.queue[0].options;
};
const taking = (gives: string, does?: string): { readonly s: GameState; readonly key: string } => {
  for (const s of states) {
    const at = thingsOf(s).findIndex((t) => t.gives === gives && (does === undefined || (t.gives === "deck" && t.does === does)));
    if (at >= 0) return { s, key: `takeThing:${at}` };
  }
  throw new Error(`no hoard holds ${gives}`);
};

describe("a prize of one of several things", () => {
  it("offers three different ones, each taken by its place, and a way past them all", () => {
    expect(states.length).toBeGreaterThan(0);
    for (const s of states) {
      const things = thingsOf(s);
      expect(new Set(things.map((t) => (t.gives === "deck" ? t.does : t.gives))).size).toBe(3);
      expect(legalActions(game, s).map((l) => l.key).filter((k) => !k.startsWith("mech:"))).toEqual(["takeThing:0", "takeThing:1", "takeThing:2", "leaveRelic"]);
      for (const t of things) if (t.gives === "card") expect(game.content.cards[t.card.card]!.rarity).toBe("rare");
      const page = observe(game, s).screen;
      expect(page.view === "reward" && page.choice.choice).toBe("thing");
    }
  });

  it("pays gold as gold and a card into the deck, and the run goes on", () => {
    const gold = taking("gold");
    const paid = act(gold.s, gold.key);
    expect(paid.run.gold - gold.s.run.gold).toBe(120);
    expect(paid.screen.screen).not.toBe("reward");
    const card = taking("card");
    expect(deckCards(act(card.s, card.key).run).length).toBe(deckCards(card.s.run).length + 1);
  });

  it("goes on to the deck for work on it, as many cards as it says", () => {
    const out = taking("deck", "remove");
    let s = act(out.s, out.key);
    for (let i = 0; i < 2; i++) {
      expect(s.screen.screen).toBe("study");
      s = act(s, legalActions(game, s).find((l) => l.action.t === "removeCard")!.key);
    }
    expect(s.screen.screen).not.toBe("study");
    expect(deckCards(s.run).length).toBe(deckCards(out.s.run).length - 2);
    const more = taking("deck", "copy");
    const two = act(act(more.s, more.key), legalActions(game, act(more.s, more.key)).find((l) => l.action.t === "copyCard")!.key);
    expect(deckCards(two.run).length).toBe(deckCards(more.s.run).length + 1);
  });
});
