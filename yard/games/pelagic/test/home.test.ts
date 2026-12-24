// The cards that stay at home: every card she takes is hers, the deck is what she takes down, and a pass pays. All of it
// waits for the deck's page behind one switch, and is held here with the switch on.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, deckCards, legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { fallRunOf } from "../mechanics/state.ts";
import { advised, byHand, deckView, leastIn } from "../mechanics/fall/home.ts";
import type { FallRun } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { flat } from "./helpers/fight.ts";
import { collecting, down, fresh, id, offered, plain, runOf, take, taking, uidOf } from "./helpers/run.ts";

const g = collecting(true);
const start = fresh(g);
const SETTING = `setting:${FALL}`;

/** A copy of the state with these cards cast this often, by key; every other card, three times. */
function cast(s: GameState, times: Readonly<Record<string, number>>): GameState {
  const c = cloneState(s);
  const rows = Object.fromEntries(Object.keys(runOf(s).cast).map((uid) => [uid, 3]));
  for (const [k, n] of Object.entries(times)) rows[uidOf(c, k)] = n;
  c.run.mech = { ...c.run.mech, [FALL]: { ...runOf(s), cast: rows } satisfies FallRun };
  return c;
}
const board = (s: GameState): GameState => ({ ...s, screen: { screen: "board" } });

describe("a card taken", () => {
  it("goes into the deck, and the card she has cast least stays at home", () => {
    const s = taking(g, cast(start, { scraps: 1 }), ["lanternfish"]);
    expect(down(g, s)).toContain(id("lanternfish"));
    expect(runOf(s).home).toEqual([uidOf(s, "scraps")]);
    expect(down(g, s)).toHaveLength(leastIn(g, 1));
    expect(deckCards(s.run).some((c) => c.card === id("scraps"))).toBe(true);
  });

  it("sends home one of several alike before the only one of its kind, so Bosun is not the first to go", () => {
    const s = taking(g, start, ["lanternfish"]);
    expect(runOf(s).home).not.toContain(uidOf(s, "grouper"));
    const [gone] = deckCards(s.run).filter((c) => runOf(s).home.includes(c.uid));
    expect(deckCards(s.run).filter((c) => c.card === gone!.card).length).toBeGreaterThan(1);
  });

  it("sends home the cheaper of those cast alike, so a dear card is not the first to go for being cast seldom", () => {
    const s = taking(g, cast(start, { wreckfish: 1, nip: 1 }), ["lanternfish"]);
    expect(runOf(s).home).toEqual([uidOf(s, "nip")]);
  });

  it("sends home what she started with before what she chose, however seldom she has cast that", () => {
    const chosen = taking(g, start, ["strawberry-squid", "lanternfish", "glass-shrimp"]);
    const s = taking(g, cast(chosen, { "strawberry-squid": 0, grouper: 0, scraps: 2 }), ["punch"]);
    expect(down(g, s)).toEqual(expect.arrayContaining([id("strawberry-squid"), id("grouper"), id("punch")]));
    expect(runOf(s).home).toContain(uidOf(s, "scraps"));
  });

  it("says which card stays at home for it", () => {
    const at = offered(cast(start, { scraps: 1 }), ["lanternfish"], ["lanternfish"]);
    const r = step(g, at, legalAction(g, at, `takeCard:${id("lanternfish")}`)!.action, { events: true });
    if (!r.ok) throw new Error(r.rejected.reason);
    expect(flat(r.events).flatMap((e) => (e.e === "mech" ? [e.told] : []))).toEqual(["Scraps stays at home from here on."]);
  });

  // A run of 2026-12-22 lost its Coelacanth, which joins free and so is never cast, to the first card taken after the last starting one had gone.
  it("never sends home a card she chose: with none left of those she started with, the deck is one card more", () => {
    const keys = ["coelacanth", "strawberry-squid", "glass-shrimp", "lanternfish", "vent-shrimp", "punch", "bloom", "megamouth", "fangtooth", "argonaut", "pompeii-worm", "sperm-whale"];
    const s = taking(g, cast(start, {}), keys);
    expect(down(g, s)).toEqual(expect.arrayContaining(keys.map(id)));
    expect(down(g, s).length).toBeGreaterThan(leastIn(g, 1));
    expect(down(g, s)).toEqual(expect.arrayContaining([id("grouper")]));
  });

  it("is put back beside the other in one tap, and the deck then holds one more", () => {
    const s = board(taking(g, cast(start, { scraps: 0 }), ["lanternfish"]));
    const back = take(g, s, `${SETTING}:down:${uidOf(s, "scraps")}`);
    expect(runOf(back).home).toEqual([]);
    expect(down(g, back)).toHaveLength(leastIn(g, 1) + 1);
  });

  // Two players of 2026-12-23 put the same Wreckfish back by hand after every card they took.
  it("stays in the deck from then on when she put it back herself", () => {
    const back = take(g, board(taking(g, cast(start, { scraps: 0 }), ["lanternfish"])), `${SETTING}:down:${uidOf(start, "scraps")}`);
    const kept = taking(g, cast(back, { scraps: 0 }), ["glass-shrimp"]);
    expect(runOf(kept).home).not.toContain(uidOf(start, "scraps"));
  });
});

// The critic, 2026-12-23: the game itself picked who stays at home. Nothing is chosen for the player.
describe("a card taken in a run played by hand", () => {
  const mine = (s: GameState): GameState => ({ ...s, run: byHand(s.run) });
  const asks = (s: GameState): string[] => deckView(g, s.run, runOf(s)).asks.map(({ uid, n }) => `${s.run.deck[uid as CardUid]!.card} ${n}`);
  const sent = (s: GameState): readonly number[] => deckView(g, s.run, runOf(s)).sent;

  it("goes into the deck and nobody leaves by himself: she is asked, one of each kind she started with", () => {
    expect(asks(mine(start))).toEqual([]);
    const s = taking(g, mine(start), ["lanternfish"]);
    expect(runOf(s).home).toEqual([]);
    expect(down(g, s)).toHaveLength(leastIn(g, 1) + 1);
    const kinds = new Map<string, number>();
    for (const c of deckCards(start.run)) if (down(g, start).includes(c.card) && ![id("grouper"), id("goatfish")].includes(c.card)) kinds.set(c.card, (kinds.get(c.card) ?? 0) + 1);
    expect(asks(s).sort()).toEqual([...kinds].map(([card, n]) => `${card} ${n}`).sort());
  });

  it("asks about one for each card taken, takes a word back, and leaves everyone in the deck as she goes on", () => {
    const s = board(taking(g, mine(cast(start, { scraps: 1 })), ["lanternfish"]));
    const home = uidOf(s, "scraps");
    const one = take(g, s, `${SETTING}:home:${home}`);
    expect([asks(one), sent(one), runOf(one).home]).toEqual([[], [home], [home]]);
    const back = take(g, one, `${SETTING}:down:${home}`);
    expect([asks(back), sent(back), runOf(back).home]).toEqual([asks(s), [], []]);
    const two = taking(g, one, ["glass-shrimp"]);
    expect(asks(two)).not.toEqual([]);
    const on = step(g, two, legalActions(g, two).find((l) => l.action.t === "travel")!.action);
    if (!on.ok) throw new Error(on.rejected.reason);
    expect([asks(on.state), sent(on.state), runOf(on.state).home]).toEqual([[], [], [home]]);
  });

  it("follows the advice to the very deck of a run that is not asked", () => {
    const keys = ["lanternfish", "coelacanth", "glass-shrimp", "punch", "strawberry-squid"];
    const auto = taking(g, cast(start, { nip: 1, scraps: 2 }), keys);
    const hand = keys.reduce((at, k) => {
      const s = board(taking(g, at, [k]));
      const who = advised(g, s.run, runOf(s));
      return who === null ? s : take(g, s, `${SETTING}:home:${who}`);
    }, mine(cast(start, { nip: 1, scraps: 2 })));
    expect(runOf(hand).home).toEqual(runOf(auto).home);
    expect([plain(hand), down(g, hand)]).toEqual([plain(auto), down(g, auto)]);
  });

  it("is not asked about with a deck no larger than the act's least", () => {
    const s = cloneState(taking(g, mine(start), ["lanternfish"]));
    s.run.act = 2;
    expect(down(g, s).length).toBeLessThanOrEqual(leastIn(g, 2));
    expect(asks(s)).toEqual([]);
  });
});

describe("the deck", () => {
  it("cannot go below the act's least, and what stays at home is in no fight", () => {
    const at = board(start);
    expect(legalAction(g, at, `${SETTING}:home:${uidOf(at, "scraps")}`)).toBeNull();
    const more = board(taking(g, cast(start, { scraps: 0 }), ["lanternfish"]));
    const home = uidOf(more, "scraps");
    const way = legalActions(g, more).find((l) => l.action.t === "travel")!;
    const r = step(g, more, way.action);
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("no fight on the first row");
    const piles = r.state.screen.enc.piles;
    const all = [...piles.window, ...piles.unseen, ...piles.hand.map((h) => h.uid), ...piles.discard, ...piles.exhausted];
    expect(all).not.toContain(home);
    expect(all).toContain(uidOf(more, "lanternfish"));
    // Nor is it changed while the fight is on.
    expect(legalAction(g, r.state, `${SETTING}:down:${home}`)).toBeNull();
  });

  it("is filled from home as an act asks for more, the most cast first", () => {
    const s = taking(g, cast(start, { nip: 1, scraps: 2 }), ["lanternfish", "glass-shrimp", "lanternfish"]);
    expect(runOf(s).home).toHaveLength(3);
    const later = cloneState(s);
    later.run.act = 2;
    const t = taking(g, later, []);
    const next = take(g, offered(t, ["lanternfish"], ["lanternfish"]), "skipCard");
    expect(down(g, next)).toHaveLength(leastIn(g, 2));
    expect(runOf(next).home).toEqual([uidOf(next, "nip")]);
  });

  it("asks only for the colours of the cards in it: her sources forget a card left at home", () => {
    const s = board(taking(g, cast(start, {}), ["vent-shrimp"]));
    expect(plain(s).heat).toBeGreaterThan(0);
    const without = take(g, take(g, s, `${SETTING}:down:${runOf(s).home[0]}`), `${SETTING}:home:${uidOf(s, "vent-shrimp")}`);
    expect(plain(without)).toEqual({ glow: 3, drift: 3, heat: 0 });
  });
});

describe("a pass", () => {
  it("heals 4 and pays 15 catch, as its button says", () => {
    const s = offered(start, ["lanternfish"], ["lanternfish"]);
    s.run.hp -= 10;
    const v = observe(g, s).screen;
    expect(v.view === "reward" && v.choice.choice === "card" ? v.choice.pass : null).toEqual({ health: 4, gold: 15 });
    const t = take(g, s, "skipCard");
    expect([t.run.hp - s.run.hp, t.run.gold - s.run.gold, fallRunOf(t.run).passed]).toEqual([4, 15, 1]);
  });
});

describe("with no page to leave a card at home", () => {
  const off: Game = collecting(false);
  it("every card she takes is in the deck, a pass pays nothing, and nothing is there to set", () => {
    const s = offered(taking(off, fresh(off), ["lanternfish", "glass-shrimp"]), ["lanternfish"], ["lanternfish"]);
    expect(runOf(s).home).toEqual([]);
    const v = observe(off, s).screen;
    if (v.view !== "reward" || v.choice.choice !== "card") throw new Error(v.view);
    expect([v.choice.pass, v.settings]).toEqual([undefined, undefined]);
  });
});
