// The Turn family's cards (the cards round's Part 2a, 2026-12-22), each played in a fight at both its faces and the board
// read: what counts this turn and this hand (Found You!, Jump Scare, Extra! Extra!, Lean on It, Cold Spot, Wait For It),
// what comes with the next turn (Steel Bars, Take Cover), who leaves him alone (Cardboard Box), and the hand traded in
// (New Plan).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { hesitate, legalActions, observe } from "../../../../packages/core/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { handChoice } from "../../../../packages/sim/src/turn-search.ts";
import { PLAIN } from "../../content/relics.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { boxed, putInBox, usedUp } from "../../mechanics/cage/box.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { creepOf } from "../../mechanics/cage/ops/dread.ts";
import { cagePort } from "../../mechanics/cage/port.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { THING, act, cageEvents, cageIn, deckOf, edit, endTurn, fightOf, fixture, flat, frightOf, handKinds, inHand, play, read, thingAt, toHand } from "../helpers/cage-fixture.ts";
import { cardFaults, plays, says, wordsOf } from "./kit.ts";

const TIERS = [0, 1] as const;

/** A fight with these cards in his hand, in this order, over a deck of quiet cards that do nothing here. */
function fight(hand: readonly Entry[], room = "eyes"): GameState {
  const s = fightOf(room, [...hand, ...Array.from({ length: 12 }, (): Entry => "mic_drop")]);
  return edit(s, (es) => {
    const p = es.enc.piles;
    for (const h of p.hand.splice(0)) p.unseen.push(h.uid);
    for (const uid of [...p.unseen].filter((u) => u <= hand.length)) toHand(es, uid);
    p.hand.sort((a, b) => a.uid - b.uid);
  });
}
/** Plays the first card of a kind in his hand. */
const cast = (s: GameState, k: KindKey, at: number | null = null): GameState => play(s, inHand(s, k)[0]!, at === null ? null : thingAt(s, at)).state;
const blockOf = (s: GameState): number => read(s).enc.player.block;
const choosing = (s: GameState) => read(s).enc.pending?.choice ?? null;
/** What the first card of a kind in his hand says there. */
const faceOf = (s: GameState, k: KindKey): string => {
  const { screen } = observe(fixture, s);
  if (screen.view !== "encounter") throw new Error("no fight");
  return screen.hand.find((h) => (h.uid as unknown as CardUid) === inHand(s, k)[0])!.text;
};
/** The things make no move this turn. */
const quiet = (s: GameState): GameState => edit(s, (es) => es.enc.enemies.forEach((e) => hesitate(es, e.uid)));

describe("the skeleton", () => {
  it("each word acts on a room, and says itself", () => {
    expect(wordsOf("P-turn").flatMap((w) => plays(w) ?? [])).toEqual([]);
    expect(wordsOf("P-turn").filter((w) => says(w) === w)).toEqual([]);
    expect(cardFaults("P-marks")).toEqual([]);
  });
});

describe("Found You!: 6, and 4 more for each turn before this one (7 on its better face)", () => {
  it.each(TIERS)("tier %i", (tier) => {
    const s = fight([["found_you", tier]]);
    const at = (turn: number): number => {
      const now = edit(s, (_es, c) => void (c.fam!.turn!.turn = turn));
      return frightOf(cast(now, "found_you", 0), thingAt(s, 0)) - 2; // Loud 2
    };
    expect([at(1), at(2), at(4)]).toEqual([6, 6 + [4, 7][tier]!, 6 + 3 * [4, 7][tier]!]);
  });

  it("the turn it counts is the fight's own", () => {
    let s = fight([["found_you", 0]]);
    for (let k = 0; k < 2; k++) s = endTurn(quiet(s), "press").state;
    expect(cageIn(s).fam!.turn!.turn).toBe(3);
  });
});

describe("Jump Scare+: 8 more where no card has frightened it yet this turn", () => {
  const jump = (s: GameState): number => frightOf(cast(s, "jump_scare", 0), thingAt(s, 0)) - frightOf(s, thingAt(s, 0));
  const plain = 10 + 2 + 3; // its scare, its scare of the room, its Loud
  it("first, it lands whole; after a card that frightened the thing, or a loud one, it does not", () => {
    const s = fight([["jump_scare", 1], "surprise", "put_up_bars", "selfie"]);
    expect(jump(s)).toBe(plain + 8);
    expect(jump(cast(s, "put_up_bars"))).toBe(plain + 8);
    expect(jump(cast(s, "selfie", 1))).toBe(plain + 8);
    expect(jump(cast(s, "selfie", 0))).toBe(plain);
    expect(jump(cast(s, "surprise", 1))).toBe(plain);
  });
  it("Creeped Out landing with a quiet card is no card's Fright; the plain face pays nothing more", () => {
    const creeped = (tier: number): GameState =>
      cast(
        edit(fight([["jump_scare", tier], "put_up_bars"]), (_es, c) => {
          c.fam!.dread = { ...(c.fam!.dread as object), creep: { [`${thingAt(fight([]), 0)}`]: { "-": 1 } }, due: true, haunt: [], doubleTick: [], contagion: [] } as never;
        }),
        "put_up_bars",
      );
    expect([jump(creeped(1)), jump(creeped(0))]).toEqual([plain + 8, plain]);
  });
});

describe("Steel Bars: 6 bars, and 6 more as the next turn starts (and the one after)", () => {
  it.each(TIERS)("tier %i", (tier) => {
    let s = cast(fight([["steel_bars", tier]]), "steel_bars");
    const bars = [cageIn(s).bars];
    for (let k = 0; k < 3; k++) {
      s = endTurn(quiet(s), "press").state;
      bars.push(cageIn(s).bars);
    }
    expect(bars).toEqual([[6, 12, 12, 12], [6, 12, 18, 18]][tier]);
  });

  it("two copies add, and Deluxe Cage lifts the bars still to come once, as the card is played", () => {
    const under = cast(fight(["deluxe_cage", "steel_bars", "steel_bars"]), "deluxe_cage");
    const s = cast(cast(under, "steel_bars"), "steel_bars");
    const lifted = cageIn(s).bars - cageIn(under).bars;
    expect(lifted).toBeGreaterThan(12);
    expect(cageIn(endTurn(quiet(s), "press").state).bars - cageIn(s).bars).toBe(lifted);
  });
});

describe("Take Cover: 7 Block, better 11, and what is left stays", () => {
  it.each(TIERS)("tier %i: after the things have moved, once", (tier) => {
    const s = cast(fight([["take_cover", tier]]), "take_cover");
    expect(blockOf(s)).toBe([7, 11][tier]);
    const kept = endTurn(quiet(s), "press").state;
    expect(blockOf(kept)).toBe([7, 11][tier]);
    expect(blockOf(endTurn(quiet(kept), "press").state)).toBe(0);
    // Two of them keep it once.
    const two = cast(cast(fight([["take_cover", tier], ["take_cover", tier]]), "take_cover"), "take_cover");
    expect(blockOf(endTurn(quiet(two), "press").state)).toBe([14, 22][tier]);
  });

  it("what a hit takes is gone first, and Block of another card stays with it", () => {
    const s = cast(cast(fight(["take_cover", "duck"]), "duck"), "take_cover");
    // The first move of the Eyes, the moth held still.
    const one = edit(s, (es) => void hesitate(es, thingAt(s, 1)));
    expect(blockOf(endTurn(one, "press").state)).toBe(5 + 7 - THING.eyes.hits[0]);
  });

  it("no card, no Block kept", () => {
    expect(blockOf(endTurn(quiet(cast(fight(["duck"]), "duck")), "press").state)).toBe(0);
  });
});

describe("Lean on It: Block and bars for each card played this turn, itself too; better, a quiet card counts twice", () => {
  const got = (t: GameState): number[] => [blockOf(t), cageIn(t).bars];
  it.each(TIERS)("tier %i", (tier) => {
    const s = fight([["lean_on_it", tier], "surprise", "surprise", "selfie"]);
    expect(got(cast(s, "lean_on_it"))).toEqual([[1, 1], [2, 2]][tier]);
    const third = cast(cast(cast(s, "surprise", 0), "surprise", 0), "lean_on_it");
    expect(got(third)).toEqual([[3, 3], [4, 4]][tier]);
    // Selfie is quiet.
    expect(got(cast(cast(cast(s, "surprise", 0), "selfie", 0), "lean_on_it"))).toEqual([[3, 3], [5, 5]][tier]);
    expect(cageIn(endTurn(quiet(third), "press").state).fam!.turn!.plays).toBe(0);
  });

  it("the better one, made loud by another card, counts itself once, and its number in the hand says so", () => {
    const s = cast(fight([["lean_on_it", 1], "eleven", "selfie"]), "eleven");
    const loudly = Number(/\((\d+) and \1 now\)/.exec(faceOf(s, "lean_on_it"))?.[1]);
    expect(got(cast(s, "lean_on_it"))).toEqual([loudly, loudly]);
    const t = cageIn(s).fam!.turn!;
    expect(loudly).toBe(t.plays + t.quiet + 1);
  });
});

describe("Extra! Extra!: 4, and 3 more for each card drawn after the five (5 on its better face)", () => {
  it.each(TIERS)("tier %i", (tier) => {
    const s = fight([["previously_on", tier], "encore"]);
    const by = (t: GameState): number => frightOf(cast(t, "previously_on", 0), thingAt(t, 0)) - frightOf(t, thingAt(t, 0));
    expect(by(s)).toBe(4);
    const drawn = cageIn(cast(s, "encore")).drawn;
    expect(drawn).toBeGreaterThan(0);
    expect(by(cast(s, "encore"))).toBe(4 + drawn * [3, 5][tier]!);
  });

  it("counts a card a thing gives back, but for one it took the same turn", () => {
    const s = edit(fight(["duck", "surprise"]), (es, c) => {
      const port = cagePort(es, null);
      const [now, before] = es.enc.piles.hand.map((h) => h.uid);
      port.take(before!);
      delete c.tookNow; // a turn ago
      port.take(now!);
      port.give([now!]);
      expect(c.drawn).toBe(0);
      port.give([before!]);
    });
    expect(cageIn(s).drawn).toBe(1);
  });

  it("counts the card Party Popper draws too", () => {
    const s = fightOf("eyes", [...Array.from({ length: 10 }, (): Entry => "mic_drop")], { trophies: ["popper"] });
    expect(cageIn(cast(s, "mic_drop")).drawn).toBe(1);
  });
});

describe("Cold Spot: Creeped Out 1, and more for the quiet cards before it", () => {
  it.each(TIERS)("tier %i", (tier) => {
    const s = fight([["cold_spot", tier], "put_up_bars", "duck", "put_up_bars", "surprise"]);
    const creep = (t: GameState): number[] => [0, 1].map((i) => creepOf(cageIn(cast(t, "cold_spot")), thingAt(t, i)));
    const one = cast(s, "put_up_bars");
    const two = cast(one, "duck");
    const three = cast(cast(two, "surprise", 0), "put_up_bars");
    expect([s, one, two, three].map((t) => creep(t)[0])).toEqual([[1, 1, 2, 2], [1, 2, 3, 4]][tier]);
    expect(creep(two)[0]).toBe(creep(two)[1]);
  });
});

describe("Wait For It: Hype and Block for each card left in his hand as the turn ends, and those come back beside the five", () => {
  const nextOf = (s: GameState): number | undefined => (observe(fixture, s).screen as unknown as { mech: Record<string, { nextHand?: number }> }).mech[CAGE]?.nextHand;
  it.each(TIERS)("tier %i", (tier) => {
    const held = fight([["wait_for_it", tier], "duck", "duck", "surprise"]);
    const s = cast(held, "wait_for_it");
    expect(cageIn(s).hype).toBe(0);
    const each = [2, 3][tier]!;
    expect(cageIn(endTurn(quiet(s), "press").state).hype).toBe(3 * each);
    expect(cageIn(endTurn(quiet(cast(s, "duck")), "press").state).hype).toBe(2 * each);
    const after = endTurn(quiet(s), "press").state;
    expect(cageIn(endTurn(quiet(after), "press").state).hype).toBe(cageIn(after).hype);
  });

  it("the cards held back guard him from this turn's blows, and it is used up, so no hand is held back for ever", () => {
    for (const tier of TIERS) {
      const s = cast(fight([["wait_for_it", tier], "duck", "duck", "surprise"]), "wait_for_it");
      expect(read(s).enc.piles.exhausted).toHaveLength(1);
      const gained = flat(endTurn(quiet(s), "press").events).flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : []));
      expect([blockOf(s), gained]).toEqual([0, [3 * [3, 4][tier]!]]);
    }
  });

  it("the cards left lie in the box while the things move, and his next hand is the five and those: the count said it before", () => {
    const held = fight(["wait_for_it", "duck", "duck", "surprise"]);
    expect(nextOf(held)).toBeUndefined();
    const s = cast(held, "wait_for_it");
    const left = read(s).enc.piles.hand.map((h) => h.uid);
    expect(nextOf(s)).toBe(5 + 3);
    expect(nextOf(cast(s, "duck"))).toBe(5 + 2);
    const r = endTurn(quiet(s), "press");
    const hand = read(r.state).enc.piles.hand.map((h) => h.uid);
    expect(hand).toHaveLength(8);
    expect(hand).toEqual(expect.arrayContaining(left));
    expect(cageEvents(r.events).filter((e) => e.startsWith("turn:boxed"))).toHaveLength(3);
    // One turn's: the next hand is five again, and of these cards Wait For It alone is used up.
    expect([nextOf(r.state), boxed(read(r.state)), read(r.state).enc.piles.exhausted]).toEqual([undefined, [], inHand(held, "wait_for_it")]);
    expect(read(endTurn(quiet(r.state), "press").state).enc.piles.hand).toHaveLength(5);
  });

  it("a card that stays in his hand by its own word stays, and is counted once; two copies bring them back once", () => {
    const s = cast(cast(fight(["wait_for_it", "wait_for_it", "air_horn", "duck"]), "wait_for_it"), "wait_for_it");
    expect(nextOf(s)).toBe(5 + 2);
    const next = endTurn(quiet(s), "press");
    expect(cageEvents(next.events).filter((e) => e.startsWith("turn:boxed"))).toHaveLength(1);
    expect(read(next.state).enc.piles.hand).toHaveLength(7);
    expect(cageIn(next.state).hype).toBe(2 * (2 + 2));
  });

  it("with the piles run out the count says what is there to draw", () => {
    const s = edit(cast(fight(["wait_for_it", "duck", "surprise"]), "wait_for_it"), (es) => {
      const p = es.enc.piles;
      for (const uid of p.unseen.splice(2)) p.exhausted.push(uid);
    });
    // Two to draw, with the two that come back: Wait For It itself is used up.
    expect(nextOf(s)).toBe(2 + 2);
    expect(read(endTurn(quiet(s), "press").state).enc.piles.hand).toHaveLength(4);
  });

  it("the page and the text game say it", () => {
    const s = cast(fight(["wait_for_it", "duck", "surprise"]), "wait_for_it");
    const text = renderObservation(observe(fixture, s));
    expect(text).toContain("Your next hand: 7 cards, those that come back among them.");
    expect(text).toContain("keep your hand for next turn: each card kept gives 2 Hype and 3 Block");
  });
});

/** The uids of the cards he may choose now. */
const options = (s: GameState): CardUid[] => legalActions(fixture, s).flatMap((l) => (l.action.t === "chooseCard" ? [l.action.card] : []));
const choose = (s: GameState, card: CardUid): GameState => act(s, `chooseCard:${card}`).state;

describe("New Plan: a bad hand traded in", () => {
  it("discards up to 2 and draws one more than that, so the hand never grows", () => {
    const s = fight(["read_rules", "duck", "duck", "surprise"]);
    const asked = cast(s, "read_rules");
    expect(choosing(asked)).toMatchObject({ choice: "exhaustFromHand", remaining: 2, by: { ev: "trade" } });
    const [a, b] = inHand(asked, "duck") as [CardUid, CardUid];
    const done = choose(choose(asked, a), b);
    expect(choosing(done)).toBeNull();
    expect([read(done).enc.piles.discard, usedUp(read(done))]).toEqual([[a, b, deckOf(s, "read_rules")[0]], []]);
    expect(handKinds(done)).toEqual(["surprise", "mic_drop", "mic_drop", "mic_drop"]);
    // None, and one.
    expect(handKinds(act(asked, "doneChoosing").state)).toEqual(["duck", "duck", "surprise", "mic_drop"]);
    expect(handKinds(act(choose(asked, a), "doneChoosing").state)).toEqual(["duck", "surprise", "mic_drop", "mic_drop"]);
  });

  it("the better face takes as many as he likes", () => {
    const s = cast(fight([["read_rules", 1], "duck", "duck", "surprise", "surprise"]), "read_rules");
    const done = options(s).reduce((t, uid) => choose(t, uid), s);
    expect(choosing(done)).toBeNull();
    expect(handKinds(done)).toEqual(Array.from({ length: 5 }, () => "mic_drop"));
  });

  it("with no other card in his hand it asks nothing and draws one", () => {
    const s = cast(fight(["read_rules"]), "read_rules");
    expect([choosing(s), handKinds(s)]).toEqual([null, ["mic_drop"]]);
  });

  it("the choice is said as a discard, on the page and in the text game", () => {
    const s = cast(fight(["read_rules", "duck"]), "read_rules");
    const obs = observe(fixture, s);
    expect(obs.screen).toMatchObject({ pending: { choice: "exhaustFromHand", own: { ev: "trade", pick: "discard", done: "discard no more" } } });
    expect(renderObservation(obs)).toContain("Choose up to 1 card of your hand to discard.");
    expect(renderObservation(obs)).toContain("discard no more");
  });
});

// 2026-12-24: it put a card of his hand by for the next turn.
describe("Cardboard Box: this turn, what he does not frighten does not hit him", () => {
  /** What the things' signs say they hit him for, front to back. */
  const signs = (s: GameState): readonly number[] => {
    const { screen } = observe(fixture, s);
    if (screen.view !== "encounter") throw new Error("no fight");
    return screen.enemies.map((e) => (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0));
  };
  const lost = (s: GameState): number => s.run.hp - endTurn(s, "press").state.run.hp;

  it.each(TIERS)("tier %i: nothing hits him, and the signs say 0 before he ends the turn", (tier) => {
    const s = fight([["cardboard_box", tier], "surprise", "duck"]);
    expect(lost(s)).toBeGreaterThan(0);
    const boxed = cast(s, "cardboard_box");
    expect([signs(boxed), lost(boxed), cageIn(boxed).bars, read(boxed).enc.piles.exhausted.length]).toEqual([[0, 0], 0, [0, 5][tier]!, 1]);
    // The turn after it they hit him as ever.
    expect(signs(endTurn(boxed, "press").state).some((n) => n > 0)).toBe(true);
  });

  it("one he frightens hits him, before the box or after it, and by its noise alone too", () => {
    const s = fight(["cardboard_box", "surprise", "selfie"]);
    const [eyes, moth] = signs(s) as [number, number];
    // Surprise!'s Loud 1 reaches both.
    expect(signs(cast(cast(s, "cardboard_box"), "surprise", 0))).toEqual([eyes, moth]);
    // Selfie is quiet: the one it is aimed at is Starstruck for it, and the other leaves him alone.
    for (const after of [cast(cast(s, "cardboard_box"), "selfie", 0), cast(cast(s, "selfie", 0), "cardboard_box")]) {
      const [him, other] = signs(after) as [number, number];
      expect([him > 0, other]).toEqual([true, 0]);
      expect(lost(after)).toBe(him);
    }
  });

  it("Chills that land are no card of his", () => {
    const s = edit(fight(["cardboard_box"]), (es, c) => void (famOf(c, "dread").creep[String(es.enc.enemies[0]!.uid)] = { "-": 3 }));
    const boxed = cast(s, "cardboard_box");
    expect([frightOf(boxed, thingAt(s, 0)), signs(boxed)]).toEqual([3, [0, 0]]);
  });

  it("a second one in the same turn is refused: it would do nothing", () => {
    const s = cast(fight(["cardboard_box", "cardboard_box", "duck"]), "cardboard_box");
    const can = (k: KindKey): boolean => legalActions(fixture, s).some((l) => l.action.t === "play" && inHand(s, k).includes(l.action.card));
    expect([can("cardboard_box"), can("duck")]).toEqual([false, true]);
  });

  it("says it", () => {
    const s = fight(["cardboard_box"]), better = fight([["cardboard_box", 1]]);
    expect([faceOf(s, "cardboard_box"), faceOf(better, "cardboard_box")]).toEqual(["This turn, what you do not frighten does not hit you. Used up. Quiet.", "This turn, what you do not frighten does not hit you. Put up 5 bars. Used up. Quiet."]);
  });
});

// Wait For It's hand waits in it from the turn's end to the next one's start. A fight saved while Cardboard Box still put
// cards by (until 2026-12-24) holds one in it during his turn, and goes on.
describe("a card in the box", () => {
  const boxIn = (s: GameState, ks: readonly KindKey[]): GameState => edit(s, (es, c) => ks.forEach((k) => putInBox(es, famOf(c, "turn").box, inHand(s, k)[0]!)));
  const put = (tier: number): { readonly s: GameState; readonly in: readonly CardUid[] } => {
    const s = fight(["jump_scare", "surprise", "duck"]);
    const ks = (["jump_scare", "surprise"] as const).slice(0, tier + 1);
    return { s: boxIn(s, ks), in: ks.map((k) => inHand(s, k)[0]!) };
  };

  it.each(TIERS)("tier %i: it is in no pile, and comes back besides the five", (tier) => {
    const { s, in: box } = put(tier);
    const es = read(s);
    expect(choosing(s)).toBeNull();
    expect(boxed(es)).toEqual(box);
    // In no pile he is shown: not in the hand, drawn from, discarded or used up.
    expect(usedUp(es)).toEqual([]);
    const { screen } = observe(fixture, s);
    expect(screen).toMatchObject({ exhausted: box.map((uid) => ({ uid })), standing: box });
    const text = renderObservation(observe(fixture, s));
    expect(text).toMatch(/: 0\. (?:In the box|Standing): \d/);
    const next = endTurn(quiet(s), "press");
    const hand = read(next.state).enc.piles.hand.map((h) => h.uid);
    expect(hand.length).toBe(5 + box.length);
    expect(hand).toEqual(expect.arrayContaining([...box]));
    expect(boxed(read(next.state))).toEqual([]);
    expect(read(next.state).enc.piles.exhausted).toEqual([]);
    expect(cageEvents(next.events).filter((e) => e.startsWith("turn:unboxed"))).toHaveLength(box.length);
  });

  // Regression (2026-12-24): its own words said so, and Extra! Extra! did not count it.
  it("what comes back is an extra card, and the hand Wait For It keeps is none", () => {
    const extra = (t: GameState): number => cageIn(endTurn(quiet(t), "press").state).drawn;
    const held = fight(["wait_for_it", "duck", "surprise", "selfie"]);
    const boxedTwo = boxIn(held, ["duck", "surprise"]);
    expect([extra(boxedTwo), extra(cast(held, "wait_for_it")), extra(cast(boxedTwo, "wait_for_it"))]).toEqual([2, 0, 2]);
  });

  it("a boxed card is not used up for the cards that count those, and no trophy that hears one hears it", () => {
    const s = fight(["surprise", "bargain_bin"]);
    const done = boxIn(s, ["surprise"]);
    // Bargain Bin asks for a card first; he gives none.
    const by = (t: GameState): number => {
      const asked = cast(t, "bargain_bin", 0);
      return frightOf(choosing(asked) === null ? asked : act(asked, "doneChoosing").state, thingAt(t, 0));
    };
    expect(by(done)).toBe(by(s));
    const f = fightOf("eyes", ["duck", "duck", "duck", "duck", "duck"], { trophies: ["gift_bag"] });
    expect(blockOf(boxIn(f, ["duck"]))).toBe(blockOf(f));
  });

  it("a fight saved as he picked one for it goes on: the card goes in, and comes back with the next turn", () => {
    const s = fight(["read_rules", "jump_scare"]);
    const asked = edit(cast(s, "read_rules"), (es) => {
      const choice = es.enc.pending!.choice as { by: { id: string; ev: string } };
      choice.by = { ...choice.by, ev: "box" };
    });
    const card = inHand(asked, "jump_scare")[0]!;
    const on = (t: GameState): GameState => choose(JSON.parse(JSON.stringify(t)) as GameState, card);
    expect(boxed(read(on(asked)))).toEqual([card]);
    const next = endTurn(quiet(on(asked)), "press").state;
    expect(read(next).enc.piles.hand.map((h) => h.uid)).toContain(card);
  });

  it("a fight that ends with a card in the box ends with the deck whole", () => {
    const { s } = put(0);
    const deck = Object.keys(s.run.deck).length;
    const over = edit(s, (es, c) => {
      c.bars = 99;
      for (const e of es.enc.enemies) {
        e.hp = 0;
        c.inCage.push(e.uid);
      }
    });
    const done = endTurn(over, "press").state;
    expect(done.screen.screen).not.toBe("encounter");
    expect(Object.keys(done.run.deck)).toHaveLength(deck);
  });
});

describe("the test players' answers", () => {
  it("New Plan lets go what a draw betters and keeps the rest", () => {
    const s = cast(fight([["read_rules", 1], "put_up_bars", "jump_scare"]), "read_rules");
    const first = handChoice(read(s));
    expect(first).toEqual({ t: "chooseCard", card: inHand(s, "put_up_bars")[0]! });
  });
});
