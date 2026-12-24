// P-build's tests (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the Build's cards at the
// skeleton's shape, each of its words played on a fake room and said in words of its own, its route's spike, and the
// rules the synthesis states for its words (5.8, 9.12; the fixer's F2, F5, F7), each played as a player would meet it.
//
// The pack is loaded before the rules: a family that imports value.ts would otherwise load the words while the rules
// are still loading (words.ts reads `burstFright` as it loads).

import { describe, expect, it } from "vitest";
import { cardId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { KINDS } from "../../mechanics/cage/cards.ts";
import { barsPut, holdNowRefusal } from "../../mechanics/cage/ops/build.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { applyCardEv, canHold, endOfTurn, holdPrice, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageScales } from "../../mechanics/cage/scales.ts";
import { cageCardWorth } from "../../mechanics/cage/value.ts";
import { cageCardText, cageLine, doorForecast } from "../../mechanics/cage/words.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, deckOf, edit, endTurn, fightOf, frightOf, play, putIn, read, thingAt, toHand } from "../helpers/cage-fixture.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";
import { cardFaults, cardsOf, packCard, plays, says, spikeFaults, trophyRuleFaults, wordsOf } from "./kit.ts";

/** A loose thing too big to run in: what lands on it is read as its Fright. */
const BIG = { nerve: 200, push: 5, hit: 6 };
/** A thing in the cage at its nerve, pushing `push`. */
const IN = (push: number) => ({ nerve: 10, push, fright: 10, hit: 4 });

const textOf = (k: string, tier: 0 | 1): string | null => cageCardText(game, packCard(k)!, tier);

describe("P-build", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-build")).toEqual([]);
  });

  for (const w of wordsOf("P-build")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-build")).toEqual([]);
  });

  it("its route's spike is in the pack (L124)", () => {
    expect(spikeFaults("build")).toEqual([]);
  });

  // The fixer's F7: Not You lets the thing in the cage that pushes least back out at half its nerve, not Cornered and no
  // burst; it stays out through the card's own Loud step, and runs back in when frightened to its nerve.
  it("Not You lets the least pusher out at half its nerve, and it stays out until frightened again", () => {
    const r = fakeRoom([{ nerve: 10, push: 2, fright: 10, hit: 4 }, { nerve: 10, push: 5, fright: 10, hit: 4 }], { inside: [1, 2] });
    applyCardEv(r.s, r.port, "releaseOne", 0, null, r.ctx);
    applyCardEv(r.s, r.port, "bars", 4, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect([r.s.inCage, r.fright(1), r.thing(1).cornered, r.s.cornered["1"] ?? 0, r.s.bars]).toEqual([[2], 5, 0, 0, 4]);
    expect(r.said("burst")).toEqual([]);
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    applyCardEv(r.s, r.port, "scare", 5, 1, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, 1, r.ctx);
    expect(r.s.inCage).toEqual([2, 1]);
  });
});

describe("P-build: the Build's rules, played", () => {
  it("F7: Not You's thing loses its panic, makes no burst mark, and the first in goes on a tie", () => {
    const r = fakeRoom([{ nerve: 10, push: 3, fright: 14, hit: 4 }, { nerve: 10, push: 3, fright: 10, hit: 4 }], { inside: [2, 1] });
    playKind(r, "not_you", null);
    expect([r.s.inCage, r.s.panic["2"] ?? 0, r.fright(2), r.s.marks, r.said("build:released")]).toEqual([[1], 0, 5, [], [{ ev: "build:released", n: 1, foe: 2 }]]);
  });

  it("F7: on an empty cage Not You lets nothing out, and its bars still go up", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "not_you", null, applyCardEv, "upgraded");
    expect([r.s.inCage, r.s.bars, r.said("build:noneOut").length]).toEqual([[], 4, 1]);
  });

  it("Not You's release takes a short cage's door off its burst: the rest shut, the bars covering them", () => {
    const r = fakeRoom([IN(2), IN(5)], { inside: [1, 2], s: { bars: 2 } });
    playKind(r, "not_you", null);
    const end = endOfTurn(r.s, r.port, "press", r.ctx);
    expect([end.shut, end.out, r.caged]).toEqual([[2], [], [[2]]]);
  });

  // 2026-12-24: it kept the bars past the push; now a door that needs them all takes none.
  it("No Bar Wasted: the next door that needs every bar takes none, this turn or later, and the one after it takes them", () => {
    const r = fakeRoom([IN(11), { nerve: 10, push: 11, hit: 4 }], { inside: [1], s: { bars: 6 } });
    playKind(r, "measure", null);
    expect(r.s.bars).toBe(11);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect([r.s.bars, r.caged, r.said("build:noneTaken").length]).toEqual([11, [[1]], 1]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    r.thing(2).left = 0;
    r.s.inCage.push(2);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.bars).toBe(0);
  });

  it("No Bar Wasted waits past a turn with no door, and is gone with a door that had bars to spare", () => {
    const r = fakeRoom([{ nerve: 10, push: 5 }, { nerve: 10, push: 4, hit: 4 }, { nerve: 10, push: 3 }], {});
    playKind(r, "measure", null);
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 2);
    const later = structuredClone(r.s);
    expect(later.fam!.build!.exact).toBe(0);
    r.s.inCage.push(1);
    r.thing(1).left = 0;
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.bars).toBe(5);
    const spare = fakeRoom([IN(4), { nerve: 10, push: 5 }], { inside: [1] });
    playKind(spare, "measure", null);
    endOfTurn(spare.s, spare.port, "press", spare.ctx);
    expect([spare.s.bars, spare.s.fam!.build!.exact]).toEqual([0, undefined]);
  });

  // Promise 10: what the screen says the door does is what it does, No Bar Wasted's kept bars too (words.ts
  // `doorForecast` folds the families' `barsLeft` as rules.ts `door` does, through `barsLeftBy`).
  it("No Bar Wasted: the door's forecast says the cell takes no bar, as the door then does", () => {
    const r = fakeRoom([IN(11)], { inside: [1], s: { bars: 6 } });
    playKind(r, "measure", null);
    expect(doorForecast(r.s, r.port, r.ctx).takes).toBe(0);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.bars).toBe(11);
  });

  it("No Bar Wasted: a held door needs every bar, so it takes none either", () => {
    const r = fakeRoom([IN(10)], { inside: [1], s: { bars: 4 } });
    playKind(r, "measure", null);
    const end = endOfTurn(r.s, r.port, "hold", r.ctx);
    expect([end.paid, r.s.bars, r.caged]).toEqual([1 * r.ctx.t.doorPrice, 9, [[1]]]);
  });

  it("Brace Yourself: a held door this turn costs 1 a bar short, and the next turn's the door's price again", () => {
    const r = fakeRoom([IN(10)], { inside: [1], s: { bars: 4 } });
    expect(holdPrice(r.s, r.port, r.ctx)).toBe(6 * r.ctx.t.doorPrice);
    playKind(r, "brace", null);
    expect([holdPrice(r.s, r.port, r.ctx), r.hero.block]).toEqual([6, 6]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(holdPrice(r.s, r.port, r.ctx)).toBe(6 * r.ctx.t.doorPrice);
  });

  it("Brace Yourself offers a hold the door's price would not, and the hold costs its price", () => {
    const r = fakeRoom([IN(10)], { inside: [1], s: { bars: 4 }, health: 10 });
    expect(canHold(r.s, r.port, r.ctx)).toBe(false);
    playKind(r, "brace", null);
    expect(canHold(r.s, r.port, r.ctx)).toBe(true);
    const end = endOfTurn(r.s, r.port, "hold", r.ctx);
    expect([end.paid, r.hero.health, end.shut]).toEqual([6, 4, [1]]);
  });

  it("Brace Yourself under Doorstop changes nothing: the key's price is already 1 a bar", () => {
    const r = fakeRoom([IN(10)], { inside: [1], s: { bars: 4 }, ctx: ctxOf({}, ["spare_key"]) });
    playKind(r, "brace", null);
    expect(holdPrice(r.s, r.port, r.ctx)).toBe(6);
  });

  it("F2: Barricade turns half his Block into bars, and the Block falls by that much", () => {
    const r = fakeRoom([BIG], { block: 11 });
    playKind(r, "carry_set", null);
    expect([r.s.bars, r.hero.block, r.fright(1)]).toEqual([7 + 5, 6, 1]);
  });

  it("F2: Barricade with no Block puts up its own bars and says there is no Block to turn", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "carry_set", null, applyCardEv, "upgraded");
    expect([r.s.bars, r.said("build:noBlock").length]).toEqual([7, 1]);
  });

  it("Deluxe Cage down: a card's bars go up half again, twice at its better face, every copy's percent added (F4)", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "deluxe_cage", null);
    const st = famOf(r.s, "build");
    const card = { uid: 9, kind: "beast_put_up_bars", usedUp: false, aimed: false };
    expect([st.up, barsPut({ s: r.s, card, n: 6 }), barsPut({ s: r.s, card: null, n: 6 })]).toEqual([50, 9, 6]);
    playKind(r, "deluxe_cage", null, applyCardEv, "upgraded");
    expect([st.up, barsPut({ s: r.s, card, n: 6 })]).toEqual([150, 15]);
  });

  // Rules.ts `addBars` calls no family point yet: the integrator adds `barsPut` as its fold (this part's report). Until
  // then Deluxe Cage's power is down and lifts nothing, which this test reads.
  it("Deluxe Cage lifts every card's bars in play: Put Up Bars' 6 go up as 9", () => {
    const r = fakeRoom([BIG], { card: { uid: 9, kind: "beast_put_up_bars", usedUp: false, aimed: false } });
    playKind(r, "deluxe_cage", null);
    const before = r.s.bars;
    playKind(r, "put_up_bars", null);
    expect(r.s.bars - before).toBe(9);
  });

  it("Force It Shut shuts the door now where the bars hold: a door in the middle of the turn, every bar taken", () => {
    const r = fakeRoom([IN(4), BIG], { inside: [1], s: { bars: 6 } });
    applyCardEv(r.s, r.port, "holdNow", 0, null, r.ctx);
    expect([r.s.marks, r.caged, r.s.bars, r.hero.health]).toEqual([[{ kind: "door", heads: 1, held: false, mid: true, spare: 2 }], [[1]], 0, 70]);
  });

  it("Force It Shut holds a short door now at the door's price a bar short, Brace Yourself's where it is down", () => {
    const r = fakeRoom([IN(10), BIG], { inside: [1], s: { bars: 4 } });
    applyCardEv(r.s, r.port, "holdNow", 0, null, r.ctx);
    expect([r.s.marks, r.caged, r.hero.health, r.said("held")]).toEqual([[{ kind: "door", heads: 1, held: true, mid: true }], [[1]], 70 - 6 * r.ctx.t.doorPrice, [{ ev: "held", n: 6 * r.ctx.t.doorPrice }]]);
    const braced = fakeRoom([IN(10), BIG], { inside: [1], s: { bars: 4 } });
    playKind(braced, "brace", null);
    applyCardEv(braced.s, braced.port, "holdNow", 0, null, braced.ctx);
    expect(braced.hero.health).toBe(70 - 6);
  });

  it("Force It Shut is refused on an empty cage and where the hold would end the run, and then shuts nothing", () => {
    const empty = fakeRoom([BIG]);
    expect(holdNowRefusal(empty.s, empty.port, empty.ctx)).not.toBeNull();
    applyCardEv(empty.s, empty.port, "holdNow", 0, null, empty.ctx);
    expect([empty.s.marks, empty.said("idle").length]).toEqual([[], 1]);
    const poor = fakeRoom([IN(10), BIG], { inside: [1], s: { bars: 4 }, health: 12 });
    expect(holdNowRefusal(poor.s, poor.port, poor.ctx)).toMatch(/last of your health/);
    applyCardEv(poor.s, poor.port, "holdNow", 0, null, poor.ctx);
    expect([poor.s.marks, poor.caged, poor.hero.health, poor.said("build:holdOff")]).toEqual([[], [], 12, [{ ev: "build:holdOff", n: 1 }]]);
    const held = fakeRoom([IN(10), BIG], { inside: [1], s: { bars: 4 } });
    const holds = fakeRoom([IN(4), BIG], { inside: [1], s: { bars: 6 } });
    expect([holdNowRefusal(held.s, held.port, held.ctx), holdNowRefusal(holds.s, holds.port, holds.ctx)]).toEqual([null, null]);
  });

  // A3 r1's integrator: the cage's `canPlay` asked no family, so Force It Shut was played on an empty cage for its Loud alone.
  it("Force It Shut cannot be played on an empty cage in a real fight, and can with a thing in it", () => {
    const deck = ["final_round", ...Array.from({ length: 9 }, () => "take_cover" as const)] as Entry[];
    let s = fightOf("moths", deck);
    const [round] = deckOf(s, "final_round");
    s = edit(s, (es) => toHand(es, round!));
    expect(() => play(s, round!)).toThrow(/not legal/);
    const inside = edit(s, (es, c) => {
      putIn(es, c, thingAt(s, 0));
      c.bars = 20;
    });
    expect(cageIn(play(inside, round!).state).inCage).toEqual([]);
  });

  it("Force It Shut's door is the last thing's: the room is shut and the fight closes on it", () => {
    const r = fakeRoom([IN(10)], { inside: [1], s: { bars: 4 } });
    applyCardEv(r.s, r.port, "holdNow", 0, null, r.ctx);
    expect([r.board.length, r.s.cells.length]).toEqual([0, 1]);
  });

  it("Double Up puts up its floor, then doubles every bar", () => {
    const r = fakeRoom([BIG], { s: { bars: 7 } });
    playKind(r, "double_up", null);
    expect(r.s.bars).toBe((7 + 3) * 2);
  });
});

describe("P-build: the words", () => {
  it("each card says what it does at both faces, Not You in the fixer's F7 words", () => {
    expect(Object.fromEntries(cardsOf("P-build").map((k) => [k, [textOf(k, 0), textOf(k, 1)]]))).toMatchObject({
      measure: ["Put up 5 bars. If your next door needs every bar that is up, it takes none. Quiet.", "Put up 5 bars. If your next door needs every bar that is up, or all but 1, it takes none. Quiet."],
      brace: ["Gain 6 Block. This turn, holding the door costs 1 health a bar. Quiet.", "Gain 6 Block. This turn, holding the door costs 1 health for every 2 bars short. Quiet."],
      not_you: ["Whatever pushes least gets out, halfway to breaking. Put up 4 bars, plus its push. Quiet.", "Whatever pushes least gets out, 1 short of breaking. Put up 4 bars, plus its push. Quiet."],
      carry_set: ["Put up 7 bars. Turn half your Block into bars. Loud 1.", "Put up 7 bars. Turn all your Block into bars. Loud 1."],
      cage_match: [
        "Put up 6 bars. The two that push hardest fight: each loses the smaller push. Quiet.",
        "Put up 9 bars. The two that push hardest fight: each loses the smaller push. Quiet.",
      ],
      deluxe_cage: [
        "This fight, cards put up half again as many bars. Put up 4 bars. Used up. Quiet.",
        "This fight, cards put up twice as many bars. Put up 4 bars. Used up. Quiet.",
      ],
      check_locks: [
        "Draw a card, +1 for each cell this fight. Put up 3 bars for each card drawn. Quiet.",
        "Draw a card, +1 for each cell this fight. Put up 5 bars for each extra card drawn. Quiet.",
      ],
      scaffolding: [
        "This fight, bars a door does not need stay up. Put up 4 bars. Used up. Quiet.",
        "This fight, bars a door does not need stay up. Put up 10 bars. Used up. Quiet.",
      ],
      double_up: ["Put up 3 bars. Double your bars. Quiet.", "Put up 6 bars. Double your bars. Quiet."],
    });
  });

  it("Force It Shut's word says the door shuts now and the hold's price", () => {
    // A3 r2 (judge-true-text, minor): the hold's price a bar, as Brace Yourself and Doorstop print theirs.
    expect([textOf("final_round", 0), textOf("final_round", 1)]).toEqual(["Shut the door. Each bar short costs 1 health. Loud 1.", "Shut the door. Every 2 bars short cost 1 health. Loud 1."]);
  });

  it("each event the family tells has a line", () => {
    const evs = ["build:exact", "build:noneTaken", "build:cheap", "build:released", "build:noneOut", "build:noBlock", "build:blockToBars", "build:holdOff", "build:halfHold", "build:brawl", "build:noBrawl", "build:releasedNear"];
    expect(evs.filter((ev) => cageLine(ev, 1, ["Hall Moth 2"]) === null)).toEqual([]);
    expect(cageLine("build:released", 1, ["Hall Moth 2"])).toBe("Hall Moth 2 goes back out of the cage, halfway to breaking.");
  });

  it("the scalers grow with the counts they read: Cage Match the push in the cage, Barricade your Block, Deluxe Cage the cards that put up bars", () => {
    const grows = (k: string) => cageScales(game, packCard(k)!);
    expect([grows("cage_match"), grows("carry_set"), grows("deluxe_cage"), grows("measure"), grows("brace"), grows("not_you")]).toEqual([
      ["the push in the cage"],
      ["your Block"],
      ["cards that put up bars"],
      [],
      [],
      [],
    ]);
  });

  it("every card of the Build is worth something in a play at both faces (core `cardWorth`), so a drafting player weighs it", () => {
    const nothing = cardsOf("P-build").flatMap((k) => [false, true].filter((up) => cageCardWorth(game, cardId(`beast_${k}`), up) <= 0).map((up) => `${k}${up ? "+" : ""}`));
    expect(nothing).toEqual([]);
  });

  it("the Build's kinds are in the pack after the probe's, the probe's five in their place", () => {
    const keys = Object.keys(KINDS);
    expect(keys.indexOf("double_up")).toBeLessThan(keys.indexOf("scaffolding"));
    expect(keys.indexOf("scaffolding")).toBeLessThan(keys.indexOf("measure"));
  });
});

/** A fight of the cage's fixture with one Build card at a tier in the hand among Ducks, the cage changed: its state and the card. */
function opening(key: string, card: Entry & readonly [string, number], change: Parameters<typeof edit>[1] = () => {}) {
  const s0 = fightOf(key, [card, "duck", "duck", "duck", "duck", "duck"]);
  const uid = deckOf(s0, card[0] as never)[0]!;
  return { s: edit(s0, (es, c) => {
    toHand(es, uid);
    change(es, c);
  }), uid };
}

describe("P-build: each new card played through the engine at both faces (P6)", () => {
  for (const tier of [0, 1] as const) {
    const bars = (k: string) => (tier === 0 ? KINDS[k as "measure"].base : KINDS[k as "measure"].upgraded).ops.flatMap((o) => ("cage" in o && o.cage === "bars" ? [o.n] : []))[0]!;

    it(`No Bar Wasted${tier ? "+" : ""}: its bars go up, and a door they fit${tier ? " with one to spare" : ""} takes none`, () => {
      const { s, uid } = opening("eyes", ["measure", tier], (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid);
        c.bars = 6 + tier;
      });
      const after = play(s, uid).state;
      expect(cageIn(after).bars).toBe(11 + tier);
      expect(cageIn(endTurn(after, "press").state).bars).toBe(11 + tier);
    });

    it(`Brace Yourself${tier ? "+" : ""}: its Block, and the hold at 1 health ${tier ? "for every 2 bars" : "a bar"} short`, () => {
      const { s, uid } = opening("eyes", ["brace", tier], (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid);
        c.bars = 4;
      });
      const after = play(s, uid).state;
      expect(read(after).enc.player.block).toBe(6);
      const held = endTurn(after, "hold").state;
      expect(read(held).run.hp).toBe(70 - (tier === 0 ? 7 : 3));
    });

    it(`Not You${tier ? "+" : ""}: one moth goes back out ${tier ? "1 short of" : "at half"} its nerve, and its push goes up as bars`, () => {
      const { s, uid } = opening("moths", ["not_you", tier], (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid);
        putIn(es, c, es.enc.enemies[1]!.uid);
      });
      const first = thingAt(s, 0);
      const after = play(s, uid).state;
      expect([cageIn(after).inCage.length, frightOf(after, first), cageIn(after).bars]).toEqual([1, tier === 0 ? 4 : 7, bars("not_you") + 4]);
    });

    it(`Barricade${tier ? "+" : ""}: ${tier ? "all" : "half"} the Block comes off and goes up as bars`, () => {
      const { s, uid } = opening("eyes_alone", ["carry_set", tier], (es) => {
        es.enc.player.block = 10;
      });
      const after = play(s, uid).state;
      expect([cageIn(after).bars, read(after).enc.player.block]).toEqual(tier === 0 ? [bars("carry_set") + 5, 5] : [bars("carry_set") + 10, 0]);
    });

    it(`Deluxe Cage${tier ? "+" : ""}: down for the fight, used up, its floor's bars up`, () => {
      const { s, uid } = opening("eyes", ["deluxe_cage", tier]);
      const after = play(s, uid).state;
      const c = cageIn(after);
      expect([c.fam?.build?.up, read(after).enc.piles.exhausted.includes(uid)]).toEqual([tier === 0 ? 50 : 100, true]);
      expect(c.bars).toBeGreaterThanOrEqual(bars("deluxe_cage"));
    });
  }
});
