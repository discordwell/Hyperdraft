// A thing that counts his cards (mechanics/types.ts `Tally`, cage/rules.ts `tallied`): while it is loose it counts the
// extra cards he draws, the cards he plays or the loud ones, and each past its free ones gives the cage panic of its own,
// 1 more than the last, which pushes with what is in the cage until a calm takes it off or a door shuts.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, relicId } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { parseThing, thingDataOf } from "../mechanics/cage/data.ts";
import { cagePush, endOfTurn, holdPrice, kitOf, ownPanic, setOwnPanic, turnStartRules } from "../mechanics/cage/rules.ts";
import { tallyPrice } from "../mechanics/cage/tuning.ts";
import { tallySays, tallyTrait } from "../mechanics/cage/tally-words.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageLine, cageNarrate, cageObserve, cageSay, tallyMark } from "../mechanics/cage/words.ts";
import type { Tally, TrophyKey } from "../mechanics/types.ts";
import { STARTER_DECK, act, cageEvents, cageIn, edit, endTurn, inHand, play, putIn, read, toHand } from "./helpers/cage-fixture.ts";
import type { Room, RoomOpts, ThingSpec } from "./helpers/fake-room.ts";
import { ctxOf, fakeRoom, playFace, playKind } from "./helpers/fake-room.ts";

/** The card of a kind in the fight's deck. */
const inDeck = (es: EncSim, k: KindKey): CardUid => Object.values(es.run.deck).find((c) => c.card === kindId(k))!.uid;
/** A thing at its nerve, pushing 4. */
const MOTH: ThingSpec = { nerve: 8, push: 4, fright: 8 };
const DRAWN: Tally = { of: "drawn", free: 1 };
/** What the first `n` it counts give the cage. */
const priced = (n: number, free = DRAWN.free): number => Array.from({ length: n }, (_, i) => tallyPrice(i + 1, free)).reduce((a, b) => a + b, 0);

/** A room with a moth in the cage and a loose thing that counts, uid 2, `drawn` extra cards drawn already. */
function counting(tally: Tally, drawn = 0, opts: RoomOpts = {}, held: readonly TrophyKey[] = []): Room {
  const r = fakeRoom([MOTH, { nerve: 90, push: 5, tally }], { inside: [1], ctx: ctxOf({}, held), ...opts });
  if (drawn > 0) kitOf(r.s, r.port, r.ctx).draw(drawn);
  r.events.length = 0;
  return r;
}

/** The Flagpole's own room, the starter and `more` as the deck. */
function poleRoom(more: readonly KindKey[], held: readonly TrophyKey[] = []): GameState {
  const deck = [...STARTER_DECK, ...more].map((e) => (typeof e === "string" ? ([e, 0] as const) : e)).map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier }));
  return encounterState(game, { caseId: pieceCaseId({ key: "a3_pole" }), difficulty: "regular", soured: false, deck, relics: held.map((k) => relicId(trophyId(k))), flags: [], hp: 70 }, 1);
}

describe("a loose thing that counts his cards gives the cage panic", () => {
  it("each past the free ones costs 1 more than the last, and the cage pushes with it", () => {
    const r = counting(DRAWN);
    const pushed: number[] = [];
    for (let i = 0; i < 6; i++) {
      kitOf(r.s, r.port, r.ctx).draw(1);
      pushed.push(cagePush(r.s, r.port, r.ctx) - 4);
    }
    expect(pushed).toEqual([0, 1, 3, 6, 10, 15]);
    expect(r.said("rattled").map((e) => [e.n, e.foe])).toEqual([[1, 2], [2, 2], [3, 2], [4, 2], [5, 2]]);
  });

  it("two cards on one face cost what the same two cost apart, and a card that finds nothing to draw costs nothing", () => {
    const one = counting(DRAWN);
    playKind(one, "head_count");
    expect(ownPanic(one.s)).toBe(priced(2));
    const thin = counting(DRAWN, 0, { pile: 1 });
    kitOf(thin.s, thin.port, thin.ctx).draw(4);
    expect([thin.hero.hand, thin.s.tally, thin.s.own]).toEqual([1, { 2: 1 }, undefined]);
  });

  it("the cards he plays, each as it is done", () => {
    const r = counting({ of: "played", free: 2 });
    const own: number[] = [];
    for (let i = 0; i < 5; i++) {
      playFace(r, { ops: [["bars", 1]], loud: 0 });
      own.push(ownPanic(r.s));
    }
    expect(own).toEqual([0, 0, 1, 3, 6]);
  });

  it("the loud ones, and not a quiet one", () => {
    const r = counting({ of: "loud", free: 0 });
    playFace(r, { ops: [["bars", 1]], loud: 0 });
    expect(r.s.tally).toBeUndefined();
    playFace(r, { ops: [], loud: 1 });
    playFace(r, { ops: [], loud: 3 });
    expect([r.s.tally, ownPanic(r.s)]).toEqual([{ 2: 2 }, 3]);
  });

  it("two that count each count for themselves", () => {
    const r = fakeRoom([{ nerve: 90, push: 5, tally: DRAWN }, { nerve: 90, push: 5, tally: { of: "drawn", free: 0 } }]);
    kitOf(r.s, r.port, r.ctx).draw(3);
    expect(ownPanic(r.s)).toBe(priced(3, 1) + priced(3, 0));
  });

  it("nothing that counts, and drawing costs nothing", () => {
    const r = fakeRoom([MOTH, { nerve: 90, push: 5 }], { inside: [1] });
    kitOf(r.s, r.port, r.ctx).draw(12);
    expect([r.s.own, r.s.tally, r.events.length]).toEqual([undefined, undefined, 0]);
  });
});

describe("the answers to it", () => {
  it("in the cage it counts nothing, and the card that runs it in is not counted", () => {
    const r = fakeRoom([{ nerve: 6, push: 5, tally: { of: "played", free: 0 } }], {});
    playFace(r, { ops: [["scareLoose", 6]], loud: 0 });
    playFace(r, { ops: [["bars", 4]], loud: 0 });
    kitOf(r.s, r.port, r.ctx).draw(5);
    expect([r.s.inCage, r.s.tally, ownPanic(r.s)]).toEqual([[1], undefined, 0]);
  });

  it("the turn's end: the next turn it counts from none", () => {
    const r = counting(DRAWN, 4);
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 2);
    const own = ownPanic(r.s);
    kitOf(r.s, r.port, r.ctx).draw(1);
    expect([r.s.tally, ownPanic(r.s)]).toEqual([{ 2: 1 }, own]);
  });
});

describe("the turn's deal is not drawn past", () => {
  it("five cards, and what makes the deal larger: Night Shift and Teleprompter", () => {
    const s = edit(poleRoom(["night_shift", "encore"], ["teleprompter"]), (es, c) => {
      toHand(es, inDeck(es, "night_shift"));
      c.hype = 25;
    }, game);
    expect(cageIn(s, game).tally).toBeUndefined();
    const next = endTurn(play(s, inHand(s, "night_shift", game)[0]!, null, game).state, "press", game).state;
    expect(read(next, game).enc.piles.hand.length).toBeGreaterThan(6);
    expect([cageIn(next, game).tally, cageIn(next, game).own]).toEqual([undefined, undefined]);
  });

  it("a trophy's draw is counted as a card's: Party Popper, and Turnstile after its door", () => {
    const popper = counting(DRAWN, 3, {}, ["popper"]);
    playKind(popper, "encore");
    expect(ownPanic(popper.s)).toBe(priced(5));
    const door = counting(DRAWN, 4, { s: { bars: 40 } }, ["turnstile"]);
    playKind(door, "slam");
    expect([door.s.tally, ownPanic(door.s)]).toEqual([{ 2: 6 }, tallyPrice(5, 1) + tallyPrice(6, 1)]);
  });
});

describe("what takes the cage's own panic off, and what leaves it", () => {
  it("Duck takes half, rounded down as a thing's, and any other calm all of it, with nothing in the cage too", () => {
    const duck = counting(DRAWN, 5);
    playKind(duck, "duck");
    expect(ownPanic(duck.s)).toBe(5);
    const still = counting(DRAWN, 5);
    playKind(still, "hold_still");
    expect([ownPanic(still.s), still.said("calmed").map((e) => e.n)]).toEqual([0, [10]]);
    const empty = fakeRoom([{ nerve: 30, push: 5 }], { s: { own: 6 } });
    playKind(empty, "duck");
    expect(ownPanic(empty.s)).toBe(3);
  });

  it("a calm pays by it, as by a thing's: Hold Still's bars", () => {
    const bars = (drawn: number): number => {
      const r = counting(DRAWN, drawn);
      playKind(r, "hold_still");
      return r.s.bars;
    };
    expect(bars(6) - bars(0)).toBe(Math.floor(priced(6) / 2));
  });

  it("a door takes it, in the middle of the turn or at its end, held or not, at the price the plate says", () => {
    const mid = counting(DRAWN, 4, { s: { bars: 40 } });
    playKind(mid, "slam");
    expect(mid.s.own).toBeUndefined();
    const shut = counting(DRAWN, 4, { s: { bars: 4 + priced(4) } });
    expect(endOfTurn(shut.s, shut.port, "press", shut.ctx).shut).toEqual([1]);
    expect(shut.s.own).toBeUndefined();
    const held = counting(DRAWN, 4, { s: { bars: 4 } });
    expect(holdPrice(held.s, held.port, held.ctx)).toBe(priced(4) * held.ctx.t.doorPrice);
    endOfTurn(held.s, held.port, "hold", held.ctx);
    expect([held.hero.health, held.s.own]).toEqual([70 - priced(4) * held.ctx.t.doorPrice, undefined]);
  });

  it("A Hundred Days shuts a cell of its own, and leaves it on the cage", () => {
    const r = counting(DRAWN, 4);
    playKind(r, "hundred_days");
    expect([r.caged, ownPanic(r.s)]).toEqual([[[1]], priced(4)]);
  });

  it("an empty cage does not push with it and keeps it, and so does a cage that bursts", () => {
    const empty = fakeRoom([{ nerve: 30, push: 5 }], { s: { own: 6 } });
    expect(cagePush(empty.s, empty.port, empty.ctx)).toBe(0);
    const burst = counting(DRAWN, 5);
    for (const r of [empty, burst]) {
      const own = ownPanic(r.s);
      endOfTurn(r.s, r.port, "press", r.ctx);
      turnStartRules(r.s, r.port, r.ctx, 2);
      expect([r.s.inCage, r.s.own]).toEqual([[], own]);
    }
  });
});

describe("the content's things that count", () => {
  const counters = Object.values(game.content.enemies).flatMap((e) => (thingDataOf(game, e.id)?.tally === undefined ? [] : [{ e, tally: thingDataOf(game, e.id)!.tally! }]));

  it("one of Act 2 and one of Act 3, each with the rule as its trait, in its own sentence", () => {
    expect(counters.map((c) => c.e.acts[0]).sort()).toEqual([2, 3]);
    for (const { e, tally } of counters) expect(e.traits?.map((t) => [t.name, t.says])).toContainEqual([tallyTrait(tally).name, tallyTrait(tally).says]);
  });

  it("a word the cage does not have is refused", () => {
    expect(parseThing({ push: 4, cls: "safe", tally: { of: "played", free: 5 } })?.tally).toEqual({ of: "played", free: 5 });
    expect(parseThing({ push: 4, cls: "safe", tally: { of: "turns", free: 5 } })).toBeNull();
    expect(parseThing({ push: 4, cls: "safe", tally: { of: "loud", free: -1 } })).toBeNull();
  });
});

describe("the words say the number the rules push with", () => {
  /** The Flagpole's room, three Head Counts in hand. */
  const start = edit(poleRoom(["head_count", "head_count", "head_count"]), (es) => {
    for (const c of Object.values(es.run.deck)) if (c.card === kindId("head_count") && !es.enc.piles.hand.some((h) => h.uid === c.uid)) toHand(es, c.uid);
  }, game);
  const count = (s: GameState) => act(s, `play:${inHand(s, "head_count", game)[0]!}`, game);
  const view = (s: GameState): CageView => cageObserve(read(s, game), cageIn(s, game)) as unknown as CageView;
  const mark = (s: GameState) => view(s).things.flatMap((x) => x.marks.filter((m) => m.id === "tally"));

  it("the view holds its count, the cage's own panic and what the next card drawn gives", () => {
    expect([view(start).own, view(start).nextDraw, mark(start).map((m) => m.n)]).toEqual([0, null, [0]]);
    const one = count(start);
    expect([view(one.state).own, view(one.state).nextDraw, mark(one.state).map((m) => m.n)]).toEqual([0, 1, [1]]);
    const three = count(count(one.state).state);
    expect([view(three.state).own, view(three.state).nextDraw, mark(three.state).map((m) => m.n)]).toEqual([3, 3, [3]]);
    expect(cageEvents(three.events)).toContain("rattled:2");
    const lines = cageNarrate(view(three.state) as never, CHASSIS_WORDS);
    expect(lines).toContain("  The cage's own panic: 3, on no thing in it.");
    expect(lines).toContain("  The next card you draw this turn gives the cage 3 panic.");
  });

  it("nothing of it once the thing is in the cage", () => {
    const caged = edit(start, (es, c) => {
      for (const e of es.enc.enemies) if (thingDataOf(game, e.enemy)?.tally !== undefined) putIn(es, c, e.uid);
    }, game);
    expect([mark(caged), view(caged).nextDraw]).toEqual([[], null]);
  });

  it("its sentence and its mark", () => {
    expect(tallySays({ of: "drawn", free: 1 })).toBe("While it's loose, every extra card you draw after the first in a turn gives the cage panic: 1, then 2, then 3.");
    expect(tallySays({ of: "loud", free: 0 }, "he")).toBe("While he's loose, every loud card you play gives the cage panic: 1, then 2, then 3.");
    expect(tallyMark({ of: "played", free: 5 }, 5).tip).toBe("While it's loose, every card you play after the fifth in a turn gives the cage panic: 1, then 2, then 3. It has counted 5 this turn, and the next one gives 1.");
    expect(tallyMark({ of: "played", free: 5 }, 2).tip).toMatch(/the next one is free\.$/);
  });

  it("the log tells it with its total, and a calm what stays of it", () => {
    const s = edit(start, (_es, c) => setOwnPanic(c, 5), game);
    expect(cageLine("rattled", 3, ["Typewriter 1"])).toBe("Typewriter 1 counts your cards, and the cage takes 3 panic.");
    expect(cageSay(read(s, game), cageIn(s, game), "calmed", 5)).toBe("The cage calms: 5 panic comes off, and 5 stays.");
  });
});
