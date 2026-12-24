// P-crowd's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/contract.md): the Crowd's cards at the skeleton's shape,
// each of its words played and said, Special Guest's number and count (the fixer's F1), its four trophies' rules and
// words, and its route's spike. The contract's four checks come first and are kept; the rest are the part's.
//
// The pack is loaded first: the cage's files load one another in a circle, and entered at rules.ts the circle reaches
// words.ts before rules.ts has run (the part's report names it).

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import type { CrowdState } from "../../mechanics/cage/ops/crowd.ts";
import { CROWD_TROPHIES, crowd, guestTitle, guestsOf } from "../../mechanics/cage/ops/crowd.ts";
import { poolRelicText, trophyRule } from "../../mechanics/cage/ops/index.ts";
import { applyCardEv, cagePush, endOfTurn, holdPrice, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageCardWorth, cellPay } from "../../mechanics/cage/value.ts";
import { REFUSED, cageCardText, cageOpText, cageView } from "../../mechanics/cage/words.ts";
import { cannotPlay } from "../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, TrophyKey } from "../../mechanics/types.ts";
import { countRefs, readCount, withCount } from "../../../../packages/sim/src/counts.ts";
import { cageIn, deckOf, edit, endTurn, fightOf, fixture, frighten, inHand, play, putIn, read, thingAt, toHand, won } from "../helpers/cage-fixture.ts";
import type { Room, ThingSpec } from "../helpers/fake-room.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";
import { cardFaults, cardsOf, plays, says, spikeFaults, trophyRuleFaults, wordsOf } from "./kit.ts";

/** Special Guest n on a thing of the room, as Plus One leaves it. */
function guest(s: CageState, uid: number): void {
  const fam = (s.fam ??= {});
  const st = (fam.crowd ??= crowd.fresh() as CrowdState);
  st.guests[String(uid)] = 1;
}

/** A room under trophies. */
const room = (specs: readonly ThingSpec[], held: readonly TrophyKey[] = [], opts: Parameters<typeof fakeRoom>[1] = {}): Room => fakeRoom(specs, { ...opts, ctx: ctxOf({}, held) });

/** A card's words at a tier, as the pack renders them. */
const words = (k: KindKey, tier: 0 | 1): string => cageCardText(game, game.content.cards[kindId(k)]!, tier) ?? "";

describe("P-crowd", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-crowd")).toEqual([]);
  });

  for (const w of wordsOf("P-crowd")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-crowd")).toEqual([]);
  });

  it("its route's spike is in the pack (L124)", () => {
    expect(spikeFaults("crowd")).toEqual([]);
  });

  // The fixer's F1: Special Guest has a number; two Plus Ones on one thing count three heads at the door. `guest`'s n is
  // the Special Guest it adds (types.ts: "it counts n more heads"), and Plus One's is 1, so each play here adds 1.
  // 2026-12-22 (the cards round): it stacked, and two Plus Ones on one thing paid prize money for three heads.
  it("a Special Guest made again still counts two heads at its door", () => {
    const r = fakeRoom([{ nerve: 8, push: 2 }]);
    for (let i = 0; i < 2; i++) {
      applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
      applyCardEv(r.s, r.port, "guest", 1, 1, r.ctx);
      applyCardEv(r.s, r.port, "loud", 0, 1, r.ctx);
    }
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    applyCardEv(r.s, r.port, "scare", 8, 1, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, 1, r.ctx);
    r.s.bars = 10;
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.cells.map((c) => c.heads)).toEqual([2]);
  });
});

describe("Special Guest (synthesis 7 and 9.2; the fixer's F1)", () => {
  it("Plus One makes its thing a guest: its door, its cell, the dare's mark and the prize money count it as two heads", () => {
    const r = fakeRoom([{ nerve: 8, push: 3, fright: 2 }, { nerve: 20, push: 5 }]);
    playKind(r, "plus_one", 1);
    expect([r.s.inCage, guestsOf(r.s, 1), guestsOf(r.s, 2)]).toEqual([[1], 1, 0]);
    expect(r.said("crowd:guest")).toEqual([{ ev: "crowd:guest", n: 1, foe: 1 }]);
    r.s.bars = 10;
    const end = endOfTurn(r.s, r.port, "press", r.ctx);
    expect(end.mark).toMatchObject({ kind: "door", heads: 2, held: false, mid: false, spare: 7 });
    expect(r.s.cells.map((c) => c.heads)).toEqual([2]);
    expect(cellPay(r.s.cells[0]!)).toBe(4);
    // It pushes as itself, and the state keeps no guest for a thing gone into its cell.
    expect(r.said("taken")).toEqual([{ ev: "taken", n: 10 }]);
    expect(r.s.fam?.crowd?.guests).toEqual({});
  });

  it("under Collector's Shelf each guest counts two more heads, not one", () => {
    const r = room([{ nerve: 8, push: 3, fright: 2 }], ["collector_shelf"]);
    playKind(r, "plus_one", 1);
    r.s.bars = 10;
    expect(endOfTurn(r.s, r.port, "press", r.ctx).mark).toMatchObject({ kind: "door", heads: 1 + CROWD_TROPHIES.shelf, held: false, mid: false, spare: 7 });
  });

  it("stays on its thing through a burst, and counts at the door that shuts on it later", () => {
    const r = fakeRoom([{ nerve: 8, push: 3, fright: 2 }]);
    playKind(r, "plus_one", 1);
    expect(endOfTurn(r.s, r.port, "press", r.ctx).out).toEqual([1]);
    expect(guestsOf(r.s, 1)).toBe(1);
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    applyCardEv(r.s, r.port, "scare", 8, 1, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, 1, r.ctx);
    r.s.bars = 10;
    expect(endOfTurn(r.s, r.port, "press", r.ctx).mark).toMatchObject({ kind: "door", heads: 2, held: false, mid: false, spare: 3 });
  });

  it("is a count on each thing: read on every thing, set as a card would", () => {
    let s = fightOf("moths");
    const [a, b] = [thingAt(s, 0), thingAt(s, 1)];
    s = edit(s, (_es, c) => guest(c, a));
    const def = crowd.counts()[0]!;
    expect([def.id, def.on, def.mechanic]).toEqual(["guest", "foe", "the cage"]);
    expect(def.read(read(s), cageIn(s) as never)).toEqual({ [a]: 1, [b]: 0 });
    s = edit(s, (es, c) => def.set(es, c as never, 3, b));
    expect(def.read(read(s), cageIn(s) as never)).toEqual({ [a]: 1, [b]: 1 });
    s = edit(s, (es, c) => def.set(es, c as never, 0));
    expect(def.read(read(s), cageIn(s) as never)).toEqual({ [a]: 0, [b]: 0 });
  });

  // Regression (A3 r1, P-crowd): read only where it stood above 0, the sim set it on no thing and saw no card raise it,
  // so content.counts-explained found "no card of the pool makes it" and read it on no deck that holds Plus One.
  it("the sim sets it on every thing and sees Plus One raise it, as the measures read a count", () => {
    let s = fightOf("moths", ["plus_one", "surprise", "surprise", "duck", "put_up_bars"]);
    const ref = countRefs(fixture).find((c) => c.key === "cage.guest")!;
    const [a, b] = [thingAt(s, 0), thingAt(s, 1)];
    expect(readCount(fixture, withCount(fixture, s, ref, 2), ref)).toEqual({ [a]: 1, [b]: 1 });
    s = edit(s, (es) => toHand(es, deckOf(s, "plus_one")[0]!));
    expect(readCount(fixture, s, ref)).toEqual({ [a]: 0, [b]: 0 });
    s = play(s, inHand(s, "plus_one")[0]!, a).state;
    expect(readCount(fixture, s, ref)).toEqual({ [a]: 1, [b]: 0 });
  });

  it("is named on the thing it is on, for its chip and One More Thing's list (TT-0.4)", () => {
    const r = fakeRoom([{ nerve: 8, push: 3 }, { nerve: 8, push: 3 }]);
    guest(r.s, 1);
    const [a, b] = r.port.things();
    expect([crowd.marks!.names, crowd.marks!.on(r.s, a!), crowd.marks!.on(r.s, b!)]).toEqual([["counting as 2 in the cage"], ["counting as 2 in the cage"], []]);
    // Its chip's title says what it counts as, as the trophies held make it.
    expect([guestTitle(1, ctxOf().r), guestTitle(1, ctxOf({}, ["collector_shelf"]).r)]).toEqual([
      "Counts as 2 in the cage",
      "Counts as 3 in the cage",
    ]);
  });

  it("in a real fight, the guest's cell pays the square of two heads as the room is cleared", () => {
    let s = fightOf("moth", ["plus_one", "put_up_bars", "surprise", "surprise", "duck", "duck"]);
    const moth = thingAt(s, 0);
    const deck = { plus: deckOf(s, "plus_one")[0]!, bars: deckOf(s, "put_up_bars")[0]! };
    s = edit(s, (es) => {
      frighten(es, moth, 2);
      toHand(es, deck.plus);
      toHand(es, deck.bars);
    });
    s = play(s, inHand(s, "plus_one")[0]!, moth).state;
    expect([cageIn(s).inCage, guestsOf(cageIn(s), moth)]).toEqual([[moth], 1]);
    s = play(s, inHand(s, "put_up_bars")[0]!).state;
    const before = s.run.gold;
    s = endTurn(s, "press").state;
    expect(won(s)).toBe(true);
    expect(s.run.gold - before).toBe(4);
  });
});

describe("the heads readers: n for each head in the cage", () => {
  // Two things in the cage at their nerve, the first a guest: three heads.
  const crowded = (held: readonly TrophyKey[] = []): Room => {
    const r = room([{ nerve: 8, push: 3, fright: 8 }, { nerve: 8, push: 3, fright: 8 }, { nerve: 20, push: 5 }], held, { inside: [1, 2] });
    guest(r.s, 1);
    return r;
  };

  it("Lean In Hard puts up its bars and gains Block for each head", () => {
    const r = crowded();
    playKind(r, "lean_in_hard");
    expect([r.s.bars, r.hero.block]).toEqual([6, 2 * 3]);
  });

  it("Group Photo gains Hype for each head", () => {
    const r = crowded();
    playKind(r, "group_photo");
    expect(r.s.hype).toBe(1 + 2 * 3);
  });

  it("Packed House puts up bars for each head, then shuts the door now on the three heads", () => {
    const r = crowded();
    playKind(r, "packed_house");
    expect(r.s.marks).toMatchObject([{ kind: "door", heads: 3, held: false, mid: true, spare: 10 }]);
    expect(r.said("barsUp").map((e) => e.n)).toEqual([4, 4 * 3]);
    expect(r.caged).toEqual([[1, 2]]);
    // Its Loud lands after the door, on what is left.
    expect(r.fright(3)).toBe(3);
  });

  it("on an empty cage each says so, and its floor still lands", () => {
    const r = fakeRoom([{ nerve: 20, push: 5 }]);
    playKind(r, "lean_in_hard");
    expect([r.s.bars, r.hero.block, r.said("idle").length]).toEqual([6, 0, 1]);
  });
});

describe("the chain and the crowd's bill", () => {
  it("Help Me Out: each runner puts up half its push as bars, its panic in it, named as it does", () => {
    const r = fakeRoom([{ nerve: 8, push: 6, fright: 7 }]);
    playKind(r, "help_me_out");
    // Its Loud 2 runs the thing in with 1 panic: a push of 7, half of it 3.
    expect(r.s.inCage).toEqual([1]);
    expect(r.said("crowd:helped")).toEqual([{ ev: "crowd:helped", n: 3, foe: 1 }]);
    expect(r.s.bars).toBe(4 + 3);
  });

  it("Help Me Out's copies add their share (the fixer's F4)", () => {
    const r = fakeRoom([{ nerve: 30, push: 6 }]);
    playKind(r, "help_me_out");
    playKind(r, "help_me_out");
    expect(r.s.fam?.crowd?.onRun).toBe(100);
    // The screen says what is down, in the card's words.
    expect(cageView(r.port.things(), new Map(), r.s, r.port, r.ctx, new Set()).fight).toEqual(["what runs in puts up its push in bars"]);
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    applyCardEv(r.s, r.port, "scare", 30 - r.fright(1), 1, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, 1, r.ctx);
    expect(r.s.bars).toBe(4 + 4 + 6);
  });

  it("Funhouse Mirror: each thing that runs in after another this turn is a guest, and the first is not", () => {
    const specs = [{ nerve: 10, push: 3, fright: 9 }, { nerve: 10, push: 3, fright: 9 }, { nerve: 10, push: 5 }, { nerve: 10, push: 5 }];
    const r = room(specs, ["name_tags"]);
    applyCardEv(r.s, r.port, "loud", 1, null, r.ctx);
    expect([r.s.inCage, [1, 2, 3].map((u) => guestsOf(r.s, u))]).toEqual([[1, 2], [0, 1, 0]]);
    expect(r.said("crowd:tagged")).toEqual([{ ev: "crowd:tagged", n: 1, foe: 2 }]);
    // One that a later card runs in the same turn came after another too.
    const runs = (uid: number): void => {
      applyCardEv(r.s, r.port, "aimed", 0, uid, r.ctx);
      applyCardEv(r.s, r.port, "scare", 30, uid, r.ctx);
      applyCardEv(r.s, r.port, "loud", 0, uid, r.ctx);
    };
    runs(3);
    expect(guestsOf(r.s, 3)).toBe(1);
    // The first of the next turn did not.
    turnStartRules(r.s, r.port, r.ctx, 2);
    runs(4);
    expect([r.s.inCage, guestsOf(r.s, 4)]).toEqual([[1, 2, 3, 4], 0]);
    // Without the trophy nobody is.
    const plain = room(specs, []);
    applyCardEv(plain.s, plain.port, "loud", 1, null, plain.ctx);
    expect([plain.s.inCage, guestsOf(plain.s, 2)]).toEqual([[1, 2], 0]);
  });

  it("Domino Effect: the loose thing to its right takes as much Fright as it holds, and it keeps its own", () => {
    const r = fakeRoom([{ nerve: 20, push: 3, fright: 3 }, { nerve: 20, push: 3 }, { nerve: 20, push: 3 }]);
    playKind(r, "domino", 1);
    expect([r.fright(1), r.fright(2), r.fright(3)]).toEqual([3 + 5 + 1, 8 + 1, 1]);
    // The last on the board has none to its right, and says so.
    const end = fakeRoom([{ nerve: 20, push: 3 }, { nerve: 20, push: 3 }]);
    playKind(end, "domino", 2);
    expect([end.fright(1), end.fright(2), end.said("crowd:alone")]).toEqual([1, 6, [{ ev: "crowd:alone", n: 0, foe: 2 }]]);
  });

  // A3 r2 (judge-bold B16): the chain runs down the row. Before, it stopped after the first link, so the third thing here
  // took only the card's Loud.
  it("Domino Effect runs down the row past each thing it brings to its nerve, and stops at one it does not", () => {
    const r = fakeRoom([{ nerve: 8, push: 3, fright: 4 }, { nerve: 9, push: 3 }, { nerve: 8, push: 3 }, { nerve: 30, push: 3 }]);
    playKind(r, "domino", 1);
    // The first holds 4 + 5 = 9: the second takes 9 and is at its nerve, so the third takes 9 too, and is at its; the
    // fourth takes 9 and is not (30), so the chain stops there. Then the Loud 1 lands on each.
    expect([r.fright(1), r.fright(2), r.fright(3), r.fright(4)]).toEqual([9 + 1, 9 + 1, 9 + 1, 9 + 1]);
    const short = fakeRoom([{ nerve: 20, push: 3 }, { nerve: 20, push: 3 }, { nerve: 20, push: 3 }]);
    playKind(short, "domino", 1);
    // The second takes 5 and is short of its nerve: the third takes only the Loud.
    expect([short.fright(1), short.fright(2), short.fright(3)]).toEqual([6, 6, 1]);
  });

  // 2026-12-24: what is loose pushes for it as what is in the cage does, each with what is over its nerve, and never its own thing.
  it("Peer Pressure frightens its thing by as much as everything else here pushes, one and a half times that on its better face, and no other", () => {
    const pressed = (tier: "base" | "upgraded", on: number, inside: readonly number[] = [1]): readonly number[] => {
      const r = fakeRoom([{ nerve: 8, push: 4, fright: 8 + 3 }, { nerve: 40, push: 9 }, { nerve: 40, push: 3 }], { inside: [...inside] });
      playKind(r, "peer_pressure", on, undefined, tier);
      return [r.fright(2), r.fright(3)];
    };
    // 4 and the 3 over its nerve in the cage, and the 3 of the loose one, or on that one the other's 9.
    expect([pressed("base", 2), pressed("upgraded", 2), pressed("base", 3)]).toEqual([[7 + 3, 0], [15, 0], [0, 7 + 9]]);
    const empty = fakeRoom([{ nerve: 40, push: 9 }, { nerve: 20, push: 5 }]);
    playKind(empty, "peer_pressure", 2);
    expect([empty.fright(1), empty.fright(2), empty.said("idle").length]).toEqual([0, 9, 0]);
  });

  it("Peer Pressure is refused while nobody else is here, and not while one is in the cage", () => {
    const deck = ["peer_pressure", ...Array.from({ length: 7 }, () => "duck" as const)] as const;
    const why = (room: "moth" | "eyes", inside: readonly number[]): string | null => {
      const s = fightOf(room, deck), uid = deckOf(s, "peer_pressure")[0]!;
      return cannotPlay(read(edit(s, (es, c) => {
        toHand(es, uid);
        for (const i of inside) putIn(es, c, es.enc.enemies[i]!.uid);
      })), uid);
    };
    expect([why("moth", []), why("eyes", []), why("eyes", [1])]).toEqual([REFUSED.nobodyElse(), null, null]);
  });

  it("Bring a Friend frightens every loose thing of its thing's class, its thing among them", () => {
    const r = fakeRoom([{ nerve: 20, push: 3, cls: "safe" }, { nerve: 20, push: 3, cls: "safe" }, { nerve: 20, push: 5, cls: "euclid" }]);
    playKind(r, "bring_friend", 1);
    expect([r.fright(1), r.fright(2), r.fright(3)]).toEqual([5 + 5 + 1, 5 + 1, 1]);
  });
});

describe("the Crowd's trophies (synthesis 6; the fixer's F1)", () => {
  it("Velvet Rope: a guest pushes half; a thing that is no guest pushes as itself", () => {
    const specs = [{ nerve: 8, push: 7, fright: 8 }, { nerve: 8, push: 5, fright: 8 }];
    const r = room(specs, ["velvet_rope"], { inside: [1, 2] });
    guest(r.s, 1);
    expect(cagePush(r.s, r.port, r.ctx)).toBe(Math.floor((7 * CROWD_TROPHIES.velvetRope) / 100) + 5);
    const plain = fakeRoom(specs, { inside: [1, 2] });
    guest(plain.s, 1);
    expect(cagePush(plain.s, plain.port, plain.ctx)).toBe(12);
  });

  it("Velvet Rope: the first thing to run in each turn pushes half, for as long as it is in the cage", () => {
    const r = room([{ nerve: 8, push: 8 }, { nerve: 8, push: 8 }, { nerve: 8, push: 8 }], ["velvet_rope"]);
    const runs = (uid: number): void => {
      applyCardEv(r.s, r.port, "aimed", 0, uid, r.ctx);
      applyCardEv(r.s, r.port, "scare", 8, uid, r.ctx);
      applyCardEv(r.s, r.port, "loud", 0, uid, r.ctx);
    };
    turnStartRules(r.s, r.port, r.ctx, 1);
    runs(1);
    expect(cagePush(r.s, r.port, r.ctx)).toBe(4);
    runs(2);
    expect(cagePush(r.s, r.port, r.ctx)).toBe(4 + 8);
    turnStartRules(r.s, r.port, r.ctx, 2);
    runs(3);
    expect(cagePush(r.s, r.port, r.ctx)).toBe(4 + 8 + 4);
  });

  it("Clown Car: things push a quarter less, and a held door costs twice its price", () => {
    const specs = [{ nerve: 8, push: 8, fright: 8 }];
    const r = room(specs, ["clown_car"], { inside: [1], s: { bars: 2 } });
    const plain = fakeRoom(specs, { inside: [1], s: { bars: 2 } });
    expect([cagePush(r.s, r.port, r.ctx), cagePush(plain.s, plain.port, plain.ctx)]).toEqual([6, 8]);
    const price = r.ctx.t.doorPrice;
    expect([holdPrice(r.s, r.port, r.ctx), holdPrice(plain.s, plain.port, plain.ctx)]).toEqual([(6 - 2) * price * CROWD_TROPHIES.clownPrice, (8 - 2) * price]);
  });

  it("each is worded from its numbers and the pack's cards, and is worth something to a run", () => {
    expect((["velvet_rope", "name_tags", "collector_shelf", "clown_car"] as const).map((k) => poolRelicText(game, k))).toEqual([
      "The first thing to run in each turn pushes half as hard, as does each that counts as 2.",
      "Each turn, what runs in after the first counts as 2 in the cage.",
      "The first of each kind you shut in pays 2 prize money. What counts as 2 counts as 3.",
      "Things push a quarter less in the cage. Price: holding the door costs twice as much.",
    ]);
    for (const k of ["velvet_rope", "name_tags", "collector_shelf", "clown_car"] as const) expect([k, trophyRule(k)!.worth(game) > 0]).toEqual([k, true]);
  });
});

describe("the Crowd's words, worth and what they grow with", () => {
  it("each word says what it does, in the cage's words", () => {
    const at = (ev: PoolCardEv, n: number): string => cageOpText(ev, n, (noun) => `${n}${noun(n) === "" ? "" : ` ${noun(n)}`}`);
    expect([
      at("guest", 1),
      at("blockByHeads", 2),
      at("hypeByHeads", 2),
      at("barsByHeads", 4),
      at("barsOnRun", 50),
      at("barsOnRun", 75),
      at("scareClass", 5),
      at("passOn", 0),
      at("runAll", 50),
      at("runAll", 33),
    ]).toEqual([
      "it counts as 2 in the cage",
      "gain 2 Block for each thing in the cage",
      "gain 2 Hype for each thing in the cage",
      "put up 4 bars for each thing in the cage",
      "this fight, what runs in puts up half its push in bars",
      "this fight, what runs in puts up ¾ of its push in bars",
      "frighten every loose thing of its class 5",
      "all its Fright also lands to its right, and on past what breaks",
      "every loose thing at least halfway to breaking runs in",
      "every loose thing at least ⅓ of the way to breaking runs in",
    ]);
  });

  it("each card says it at both faces, a reader with the count it reads (a floor and its reader may be said as one clause)", () => {
    const says: readonly [KindKey, string, string][] = [
      ["plus_one", "Frighten a thing 6. It counts as 2 in the cage.", "A thing counts as 2 in the cage. Frighten it 6, +4 for each such thing."],
      ["lean_in_hard", "for each thing in the cage", "for each thing in the cage"],
      ["group_photo", "for each thing in the cage", "for each thing in the cage"],
      ["packed_house", "for each thing in the cage", "for each thing in the cage"],
      ["help_me_out", "what runs in puts up half its push in bars. Put up 4 now.", "what runs in puts up ¾ of its push in bars. Put up 4 now."],
      ["peer_pressure", "Frighten a thing by as much as everything else here pushes.", "Frighten a thing by 1½ times as much as everything else here pushes."],
      ["bring_friend", "Frighten a thing 11, then every other loose thing of its class 6.", "Frighten a thing 15, then every other loose thing of its class 10."],
      ["domino", "All its Fright also lands to its right, and on past what breaks.", "All its Fright also lands on both sides, and on past what breaks."],
      ["conga_line", "Frighten every loose thing 5. If one runs in, do it again. Loud 3.", "Frighten every loose thing 5. If one runs in, do it again, 3 harder each time. Loud 3."],
      ["squeeze_in", "Put up as many bars as the cage pushes, +3. Used up. Quiet.", "Put up as many bars as the cage pushes, +3. Used up the second time. Quiet."],
    ];
    for (const [k, base, better] of says) expect([k, words(k, 0).includes(base), words(k, 1).includes(better)]).toEqual([k, true, true]);
  });

  it("every card of the part is worth something in a play, at both faces", () => {
    for (const k of cardsOf("P-crowd")) for (const up of [false, true]) expect([k, up, cageCardWorth(game, kindId(k as KindKey), up) > 0]).toEqual([k, up, true]);
  });

  it("each reader grows with the count it names", () => {
    expect(crowd.grows).toEqual({
      blockByHeads: "things in the cage",
      hypeByHeads: "things in the cage",
      barsByHeads: "things in the cage",
      barsOnRun: "the push of each runner",
      passOn: "its Fright",
      passBoth: "its Fright",
      scareByLoose: "loose things",
      scareByGuests: "things that count as 2",
      scareByShut: "things in the cage",
      stampede: "the push in the cage",
    });
  });

  it("a guest on what is loose, and Help Me Out down, are worth something at a search's leaf", () => {
    let s = fightOf("moths");
    const ctx = ctxOf();
    expect(crowd.value(read(s), cageIn(s), ctx)).toBe(0);
    s = edit(s, (_es, c) => guest(c, thingAt(s, 0)));
    const withGuest = crowd.value(read(s), cageIn(s), ctx);
    expect(withGuest).toBeGreaterThan(0);
    s = edit(s, (_es, c) => void (c.fam!.crowd!.onRun = 50));
    expect(crowd.value(read(s), cageIn(s), ctx)).toBeGreaterThan(withGuest);
  });
});
