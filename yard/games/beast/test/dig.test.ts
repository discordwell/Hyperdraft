// The price of a draw (the owner, 2026-12-22: "cards are free ... card draw becomes incredibly good because it's free"):
// each card drawn after the turn's deal gives the cage panic of its own (rules.ts `dig`, tuning.ts `digPrice`), which
// pushes with what is in it until a calm takes it off or a door shuts.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS } from "../../../packages/core/src/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { cagePush, endOfTurn, holdPrice, kitOf, ownPanic, turnStartRules } from "../mechanics/cage/rules.ts";
import { digPrice } from "../mechanics/cage/tuning.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageLine, cageNarrate, cageObserve, cageSay } from "../mechanics/cage/words.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { STARTER_DECK, act, cageEvents, cageIn, edit, endTurn, fightOf, inHand, play, putIn, read, toHand } from "./helpers/cage-fixture.ts";
import type { Room, RoomOpts, ThingSpec } from "./helpers/fake-room.ts";
import { ctxOf, fakeRoom, playKind } from "./helpers/fake-room.ts";

/** The card of a kind in the fight's deck. */
const inDeck = (es: EncSim, k: KindKey): CardUid => Object.values(es.run.deck).find((c) => c.card === kindId(k))!.uid;
/** A thing at its nerve, pushing 4. */
const MOTH: ThingSpec = { nerve: 8, push: 4, fright: 8 };
/** What the first `n` cards after the deal give the cage. */
const priced = (n: number): number => Array.from({ length: n }, (_, i) => digPrice(i + 1)).reduce((a, b) => a + b, 0);

/** A room with one thing in the cage, `dug` cards already drawn after the deal. */
function caged(dug: number, opts: RoomOpts = {}, held: readonly TrophyKey[] = []): Room {
  const r = fakeRoom([MOTH, { nerve: 30, push: 5 }], { inside: [1], ctx: ctxOf({}, held), ...opts });
  if (dug > 0) kitOf(r.s, r.port, r.ctx).draw(dug);
  r.events.length = 0;
  return r;
}

describe("a card drawn after the deal gives the cage panic", () => {
  it("each costs more than the last, and the cage pushes with it", () => {
    const r = caged(0);
    const pushed: number[] = [];
    for (let i = 0; i < 6; i++) {
      kitOf(r.s, r.port, r.ctx).draw(1);
      pushed.push(cagePush(r.s, r.port, r.ctx) - 4);
    }
    expect(pushed).toEqual([1, 2, 3, 4, 5, 6].map(priced));
    expect(digPrice(1)).toBe(0);
    for (let n = 2; n < 20; n++) expect(digPrice(n + 1)).toBe(digPrice(n) + 1);
  });

  it("two cards on one face cost what the same two cost apart", () => {
    const one = caged(0);
    playKind(one, "read_rules");
    expect(ownPanic(one.s)).toBe(priced(2));
  });

  it("a card that finds nothing to draw costs nothing", () => {
    const r = caged(0, { pile: 1 });
    kitOf(r.s, r.port, r.ctx).draw(4);
    expect([r.hero.hand, r.s.dug]).toEqual([1, { cards: 1, panic: priced(1) }]);
  });
});

describe("the deal is free", () => {
  it("five cards, and no panic", () => {
    const s = fightOf("moths");
    expect([read(s).enc.piles.hand.length, cageIn(s).dug]).toEqual([5, undefined]);
  });

  it("what makes the deal larger is free too: Night Shift and Teleprompter", () => {
    const s = edit(fightOf("moths", [...STARTER_DECK, "night_shift", "encore"], { trophies: ["teleprompter"] }), (es, c) => {
      toHand(es, inDeck(es, "night_shift"));
      c.hype = 25;
    });
    const down = play(s, inHand(s, "night_shift")[0]!).state;
    const next = endTurn(down, "press").state;
    expect(read(next).enc.piles.hand.length).toBeGreaterThan(6);
    expect(cageIn(next).dug).toBeUndefined();
  });
});

describe("a trophy's draw costs what a card's does", () => {
  it("Party Popper", () => {
    const r = caged(3, {}, ["popper"]);
    playKind(r, "encore");
    // Encore's own card, then the Popper's.
    expect(ownPanic(r.s)).toBe(priced(5));
  });

  it("Turnstile draws after its door, so its cards are the first of the new cage", () => {
    const r = caged(4, { s: { bars: 40 } }, ["turnstile"]);
    playKind(r, "slam");
    expect(r.s.dug).toEqual({ cards: 2, panic: priced(2) });
  });
});

describe("what takes it off", () => {
  it("Duck takes half, rounded down as a thing's, and any other calm all of it", () => {
    const duck = caged(5);
    const had = ownPanic(duck.s);
    playKind(duck, "duck");
    expect(ownPanic(duck.s)).toBe(Math.floor(had / 2));
    const still = caged(5);
    playKind(still, "hold_still");
    expect([ownPanic(still.s), still.said("calmed").map((e) => e.n)]).toEqual([0, [had]]);
  });

  it("a calm pays by it, as by a thing's: Hold Still's bars", () => {
    const bars = (dug: number): number => {
      const r = caged(dug);
      playKind(r, "hold_still");
      return r.s.bars;
    };
    expect(bars(6) - bars(0)).toBe(Math.floor(priced(6) / 2));
  });

  it("a calm takes it with nothing in the cage too", () => {
    const r = fakeRoom([{ nerve: 30, push: 5 }], { ctx: ctxOf({}) });
    kitOf(r.s, r.port, r.ctx).draw(4);
    playKind(r, "duck");
    expect(ownPanic(r.s)).toBe(Math.floor(priced(4) / 2));
  });

  it("a door in the middle of the turn takes it, and the next card is the first again", () => {
    const r = caged(4, { s: { bars: 40 } });
    playKind(r, "slam");
    expect(r.s.dug).toBeUndefined();
    kitOf(r.s, r.port, r.ctx).draw(1);
    expect(ownPanic(r.s)).toBe(priced(1));
  });

  it("the turn's door takes it, held or not, at the price the plate says", () => {
    const shut = caged(4, { s: { bars: 4 + priced(4) } });
    expect(endOfTurn(shut.s, shut.port, "press", shut.ctx).shut).toEqual([1]);
    expect(shut.s.dug).toBeUndefined();
    const held = caged(4, { s: { bars: 4 } });
    expect(holdPrice(held.s, held.port, held.ctx)).toBe(priced(4) * held.ctx.t.doorPrice);
    endOfTurn(held.s, held.port, "hold", held.ctx);
    expect([held.hero.health, held.s.dug]).toEqual([70 - priced(4) * held.ctx.t.doorPrice, undefined]);
  });

  it("A Hundred Days shuts a cell of its own, and leaves it on the cage", () => {
    const r = caged(4);
    playKind(r, "hundred_days");
    expect([r.caged, ownPanic(r.s)]).toEqual([[[1]], priced(4)]);
  });
});

describe("what leaves it", () => {
  it("an empty cage does not push with it, and keeps it; the next turn's first card is free again", () => {
    const r = fakeRoom([{ nerve: 30, push: 5 }], { ctx: ctxOf({}) });
    kitOf(r.s, r.port, r.ctx).draw(4);
    expect(cagePush(r.s, r.port, r.ctx)).toBe(0);
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.dug).toEqual({ cards: 0, panic: priced(4) });
    kitOf(r.s, r.port, r.ctx).draw(1);
    expect(ownPanic(r.s)).toBe(priced(4) + digPrice(1));
  });

  it("a cage that bursts keeps it", () => {
    const r = caged(5);
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect([r.s.inCage, r.s.dug]).toEqual([[], { cards: 0, panic: priced(5) }]);
  });
});

describe("the words say the number the rules push with", () => {
  /** A moth in the cage and Head Count in hand. */
  const start = edit(fightOf("moths", [...STARTER_DECK, "head_count"]), (es, c) => {
    if (!es.enc.piles.hand.some((h) => h.uid === inDeck(es, "head_count"))) toHand(es, inDeck(es, "head_count"));
    putIn(es, c, es.enc.enemies[0]!.uid);
  });
  const view = (s: GameState): CageView => cageObserve(read(s), cageIn(s)) as unknown as CageView;

  it("the view's push holds it, and the pile's price is the next card's", () => {
    expect([view(start).own, view(start).nextDraw]).toEqual([0, null]);
    const after = act(start, `play:${inHand(start, "head_count")[0]!}`);
    // A card, and one more for the head in the cage.
    expect([view(after.state).own, view(after.state).nextDraw, view(after.state).push]).toEqual([priced(2), digPrice(3), view(start).push + priced(2)]);
    expect(cageEvents(after.events)).toContain(`dug:${priced(2)}`);
    const lines = cageNarrate(view(after.state) as never, CHASSIS_WORDS);
    expect(lines).toContain(`  The cage's own panic: ${priced(2)}, from the cards you drew after your five.`);
    expect(lines).toContain(`  The next card you draw this turn gives the cage ${digPrice(3)} panic.`);
  });

  it("the log tells it with its total, and a calm what stays of it", () => {
    const s = edit(start, (_es, c) => void (c.dug = { cards: 4, panic: 5 }));
    expect(cageLine("dug", 3)).toBe("The cards you drew give the cage 3 panic.");
    expect(cageSay(read(s), cageIn(s), "dug", 3)).toBe("The cards you drew give the cage 3 panic, to 5.");
    expect(cageSay(read(s), cageIn(s), "calmed", 5)).toBe("The cage calms: 5 panic comes off, and 5 stays.");
  });
});
