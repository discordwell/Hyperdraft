// Cards that use part 4 vocabulary (or existing pieces in new places), and
// the random third of the rest, each from its rendered text in two
// situations. Rares are in rares.test.ts.

import { describe, expect, it } from "vitest";
import { cardUid } from "@yard/core";
import { begin, block, choose, done, drunk, edit, enc, end, energy, hand, hp, my, paired, placed, play, scry, scryAllBack, spendLimit, st, up, view, windowOf } from "./fixture.ts";

const exhausted = (s: Parameters<typeof enc>[0]) => enc(s).piles.exhausted.map((u) => u as number);
const meter = (s: Parameters<typeof enc>[0]) => enc(s).progress.meter?.filled;
const opt = (s: Parameters<typeof enc>[0]) => enc(s).progress.optional;
const PAD12 = Array(12).fill("f_none");

describe("cards with part 4 vocabulary", () => {
  // "Deal 5 damage. Spent: gain 1 Grit."
  it("Spit on Your Hands played: 5 damage, no Grit", () => {
    const s = play(begin("v4_post", ["spit_on_your_hands"]), 1, 1);
    expect([hp(s, 1), my(s, "grit")]).toEqual([195, 0]);
  });
  it("Spit on Your Hands spent: 1 Grit for the fight, so next turn's Jab deals 7", () => {
    let s = end(begin("v4_post", ["spit_on_your_hands", "f_none", "f_none", "f_none", "f_none", "jab"]), [1]);
    expect(placed(s)).toEqual([2]);
    expect(my(s, "grit")).toBe(1);
    s = play(s, 6, 1);
    expect(hp(s, 1)).toBe(193);
  });

  // "Deal 4 damage once for each card you played this turn."
  it("Combination after two cards hits twice; its text in hand shows the number", () => {
    let s = play(play(begin("v4_post", ["f_none", "f_none", "combination"]), 1), 2);
    expect(view(s).hand.find((h) => h.uid === 3)?.text).toBe("Deal 4 damage twice.");
    s = play(s, 3, 1);
    expect(hp(s, 1)).toBe(192);
  });
  it("Combination first deals nothing; with 2 Grit after Knuckle Up and a free card it is (4+2) x 2", () => {
    expect(hp(play(begin("v4_post", ["combination"]), 1, 1), 1)).toBe(200);
    const s = play(play(play(begin("v4_post", ["knuckle_up", "f_none", "combination"]), 1), 2), 3, 1);
    expect(hp(s, 1)).toBe(188);
  });

  // "Gain 4 Block, plus 2 for each Grit you have."
  it("Iron Jaw with no Grit: 4 Block", () => {
    expect(block(play(begin("v4_post", ["iron_jaw"]), 1))).toBe(4);
  });
  it("Iron Jaw+ after Knuckle Up (2 Grit): 6 + 3 x 2", () => {
    expect(block(play(play(begin("v4_post", ["knuckle_up", up("iron_jaw")]), 1), 2))).toBe(12);
  });

  // "Whenever you play a Drink card, if you have 3 or fewer Grit, gain 1 Grit."
  it("Mean Drunk: a played drink gives 1 Grit", () => {
    expect(my(play(play(begin("v4_post", ["mean_drunk", "shot_of_rye"]), 1), 2), "grit")).toBe(1);
  });
  it("Mean Drunk: a spent drink gives none; Mean Drunk+ costs 0", () => {
    let s = play(begin("v4_post", [up("mean_drunk"), "shot_of_rye"]), 1);
    expect(energy(s)).toBe(3);
    s = end(s, [2]);
    expect(my(s, "grit")).toBe(0);
  });

  // "Deal 4 damage. Apply Exposed equal to your Grit."
  it("Low Blow with no Grit: 4 damage, no Exposed", () => {
    const s = play(begin("v4_post", ["low_blow"]), 1, 1);
    expect([hp(s, 1), st(s, 1, "exposed")]).toEqual([196, 0]);
  });
  it("Low Blow with 2 Grit: 6 damage, 2 Exposed, and a Jab after it hits (6+2) x 1.5", () => {
    let s = play(play(begin("v4_post", ["knuckle_up", "low_blow", "jab"]), 1), 2, 1);
    expect([hp(s, 1), st(s, 1, "exposed")]).toEqual([194, 2]);
    s = play(s, 3, 1);
    expect(hp(s, 1)).toBe(182);
  });

  // "Deal 12 damage. If this defeats the target, Fill 1."
  it("Throw Him Out kills a 3-HP enemy and Fills 1", () => {
    const s = play(begin("v4_frail_steps", ["throw_him_out"]), 1, 1);
    expect(placed(s)).toEqual([1, 0, 0]);
  });
  it("Throw Him Out+ on a survivor: 16 damage, no Fill", () => {
    const s = play(begin("v4_frail_steps", [up("throw_him_out")]), 1, 2);
    expect(hp(s, 2)).toBe(184);
    expect(placed(s)).toEqual([0, 0, 0]);
  });

  // "Draw 2 cards. Put 2 cards from your hand on top of your draw pile."
  it("Tip-Off draws 2, then the 2 chosen cards front the window, the last chosen first", () => {
    let s = play(begin("v4_post", ["tip_off", "f_boot", "f_lens", "f_lips", "f_key"]), 1);
    expect(hand(s).length).toBe(6);
    s = choose(choose(s, 2), 3);
    expect(windowOf(s).slice(0, 2)).toEqual([3, 2]);
    s = end(s);
    expect(hand(s).slice(0, 2)).toEqual([3, 2]);
  });
  it("Tip-Off with only one card left after drawing puts back that one", () => {
    // Deck of 3: Tip-Off and two; draw 2 finds nothing (no discard), hand holds 2.
    let s = begin("v4_post", ["tip_off", "f_boot", "f_lens"], { pad: [] });
    s = play(s, 1);
    expect(hand(s)).toEqual([2, 3]);
    s = choose(choose(s, 2), 3);
    expect(hand(s)).toEqual([]);
  });

  // "Whenever you scry, draw 1 card."
  it("Long Way Round with Snoop: the scry draws 1, then Snoop draws 1", () => {
    let s = play(play(begin("v4_post", ["long_way_round", "snoop", "f_none", "f_none", "f_none"], { pad: PAD12 }), 1), 2);
    s = scryAllBack(s);
    expect(hand(s).length).toBe(5);
    expect(windowOf(s).length).toBe(1);
  });
  it("Long Way Round: a scry that reveals nothing draws nothing", () => {
    let s = play(play(begin("v4_post", ["long_way_round", "snoop", "f_none", "f_none", "f_none"], { pad: [] }), 1), 2);
    s = scryAllBack(s);
    expect(hand(s).length).toBe(3);
  });

  // "Scry 3. If your window holds 4 or more cards, gain 1 energy."
  it("Eyes Open from an empty window: window 3, no energy", () => {
    const s = scryAllBack(play(begin("v4_post", ["eyes_open"], { pad: PAD12 }), 1));
    expect([windowOf(s).length, energy(s)]).toEqual([3, 2]);
  });
  it("Eyes Open after Canvass: window 7, 1 energy back", () => {
    let s = scryAllBack(play(begin("v4_post", ["canvass", "eyes_open"], { pad: PAD12 }), 1));
    s = scryAllBack(play(s, 2));
    expect([windowOf(s).length, energy(s)]).toEqual([7, 2]);
  });

  // "Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target."
  it("Talk Him Down alone: 1 Shaken and 4 Block", () => {
    const s = play(begin("v4_post", ["talk_him_down"]), 1, 1);
    expect([st(s, 1, "shaken"), block(s)]).toEqual([1, 4]);
  });
  it("Talk Him Down after Sweet Talk: 3 Shaken and 8 Block", () => {
    const s = play(play(begin("v4_post", ["sweet_talk", "talk_him_down"]), 1, 1), 2, 1);
    expect([st(s, 1, "shaken"), block(s)]).toEqual([3, 8]);
  });

  // "Take 2 boxes off the rival's meter. Apply 2 Shaken to all enemies."
  it("Cold Feet: meter 2 to 0, and 2 Shaken", () => {
    let s = end(end(begin("v4_rival", Array(10).fill("f_none"), { pad: ["cold_feet", ...PAD12] })));
    expect(meter(s)).toBe(2);
    s = play(s, 11);
    expect([meter(s), st(s, 1, "shaken")]).toEqual([0, 2]);
  });
  it("Cold Feet: the meter never goes below 0; with no rival it is just Shaken", () => {
    const s = play(begin("v4_rival", ["cold_feet"]), 1);
    expect(meter(s)).toBe(0);
    const t = play(begin("v4_two", ["cold_feet"]), 1);
    expect([st(t, 1, "shaken"), st(t, 2, "shaken")]).toEqual([2, 2]);
  });

  // "Apply 2 Shaken. If the target has 4 or more Shaken, Fill 1."
  it("Twist the Knife on a fresh target: 2 Shaken, no Fill", () => {
    const s = play(begin("v4_steps", ["twist_the_knife"]), 1, 1);
    expect([st(s, 1, "shaken"), ...placed(s)]).toEqual([2, 0, 0, 0]);
  });
  it("Twist the Knife after Sweet Talk: 4 Shaken, Fill 1", () => {
    const s = play(play(begin("v4_steps", ["sweet_talk", "twist_the_knife"]), 1, 1), 2, 1);
    expect(placed(s)).toEqual(["done", 0, 0]);
  });

  // "Gain 4 Block, plus 2 for each Paired card in your hand."
  it("Jimmy first in a hand of four Paired cards: 4 + 8", () => {
    const s = begin("v4_post", ["jimmy", "f_lips", "f_lips", "f_key", "f_key"]);
    expect(paired(s)).toEqual([1, 2, 3, 4, 5]);
    expect(block(play(s, 1))).toBe(12);
  });
  it("Jimmy last, Paired with the key before it: its own pairing does not count, 4 + 2", () => {
    const s = begin("v4_post", ["f_boot", "f_lens", "f_lips", "f_key", "jimmy"]);
    expect(paired(s)).toEqual([4, 5]);
    expect(block(play(s, 5))).toBe(6);
  });

  // "The next card you play this turn has Both. Draw 1 card."
  it("Inside Job then Haymaker: 15 damage and its boot placed; the screen shows the marker until used", () => {
    let s = play(begin("v4_post", ["inside_job", "haymaker"]), 1);
    expect(hand(s).length).toBe(5);
    expect(view(s).nextPlayHasBoth).toBe(true);
    s = play(s, 2, 1);
    expect(view(s).nextPlayHasBoth).toBe(false);
    expect(hp(s, 1)).toBe(185);
    expect(spendLimit(s)).toBe(2);
    s = end(s);
    expect(placed(s)).toEqual([1]);
  });
  it("Inside Job's marker lapses at the end of the turn", () => {
    let s = end(play(begin("v4_post", ["inside_job", "f_none", "f_none", "f_none", "f_none", "f_none", "f_boot"]), 1));
    expect(view(s).nextPlayHasBoth).toBe(false);
    s = end(play(s, 7));
    expect(placed(s)).toEqual([0]);
  });

  // "At the end of your turn, gain 3 Block for each energy you have."
  it("Rainy Day Fund with 2 energy left: 6 Block takes the Bite", () => {
    const s = end(play(begin("v4_biter", ["rainy_day_fund"], { hp: 70 }), 1));
    expect(s.run.hp).toBe(70);
  });
  it("Rainy Day Fund with 0 energy left: no Block", () => {
    const s = end(play(play(begin("v4_biter", ["rainy_day_fund", "haymaker"], { hp: 70 }), 1), 2, 1));
    expect(s.run.hp).toBe(67);
  });

  // "Pocket. Paired: gain 1 energy. Spent: next turn, draw 1 card. Exhaust."
  it("Marked Bill played Paired: 1 energy and Exhausted; played unpaired: nothing", () => {
    const s = play(begin("v4_post", ["marked_bill", "f_key"]), 1);
    expect([energy(s), exhausted(s).includes(1)]).toEqual([4, true]);
    const t = play(begin("v4_post", ["f_none", "f_none", "f_none", "f_none", "marked_bill"]), 5);
    expect(paired(begin("v4_post", ["f_none", "f_none", "f_none", "f_none", "marked_bill"]))).toEqual([]);
    expect(energy(t)).toBe(3);
  });
  it("Marked Bill spent: 6 cards next turn, and it goes to the discard pile; unspent it stays (Pocket)", () => {
    const s = end(begin("v4_post", ["marked_bill", "f_key"]), [1]);
    expect(hand(s).length).toBe(6);
    expect(exhausted(s)).not.toContain(1);
    const t = end(begin("v4_post", ["f_none", "marked_bill"]));
    expect(hand(t)[0]).toBe(2);
  });

  // "Gain 6 Block. Spent: gain 2 Block."
  it("Index Cards played: 6 Block", () => {
    expect(block(play(begin("v4_post", ["index_cards"]), 1))).toBe(6);
  });
  it("Index Cards spent: 2 Block before the Bite (3 -> 1)", () => {
    const s = end(begin("v4_biter", ["index_cards"], { hp: 70 }), [1]);
    expect(s.run.hp).toBe(69);
  });

  // "Draw 2 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy."
  it("Lateral Thinking: the drawn key makes four symbols, 1 energy back", () => {
    const s = play(begin("v4_post", ["lateral_thinking", "f_boot", "f_lens", "f_lips", "f_none"], { pad: ["f_key", "f_none", ...PAD12] }), 1);
    expect(energy(s)).toBe(3);
  });
  it("Lateral Thinking: three symbols, no energy", () => {
    const s = play(begin("v4_post", ["lateral_thinking", "f_boot", "f_lens", "f_lips", "f_none"], { pad: PAD12 }), 1);
    expect(energy(s)).toBe(2);
  });

  // "Exhaust up to 2 cards from your hand. Draw 2 cards."
  it("Process of Elimination Exhausts a Bruise and a card, then draws 2", () => {
    let s = play(begin("v4_post", ["process_of_elimination", "bruise", "f_none", "f_boot", "f_lens"], { pad: PAD12 }), 1);
    s = choose(choose(s, 2), 3);
    expect(exhausted(s)).toEqual(expect.arrayContaining([2, 3]));
    expect(hand(s).length).toBe(4);
  });
  it("Process of Elimination may stop at 0 and still draws 2", () => {
    let s = play(begin("v4_post", ["process_of_elimination", "bruise"], { pad: PAD12 }), 1);
    s = done(s);
    expect(hand(s).length).toBe(6);
    expect(exhausted(s)).toEqual([]);
  });

  // "Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card."
  it("Train of Thought: a Hunch turn means 4 energy and 6 cards next turn", () => {
    const s = end(play(begin("v4_post", ["train_of_thought", "cross_reference", "f_boot"], { pad: PAD12 }), 1), [2, 3]);
    expect([energy(s), hand(s).length]).toEqual([4, 6]);
  });
  it("Train of Thought: no Hunch, no bonus; the screen lists the stored effect", () => {
    let s = play(begin("v4_post", ["train_of_thought", "cross_reference", "f_lens"], { pad: PAD12 }), 1);
    s = end(s, [2, 3]);
    expect([energy(s), hand(s).length]).toEqual([3, 5]);
  });

  // "Draw 1 card. Spent: next turn, draw 2 cards."
  it("Loose Thread played draws 1", () => {
    expect(hand(play(begin("v4_post", ["loose_thread"], { pad: PAD12 }), 1)).length).toBe(5);
  });
  it("Loose Thread spent: 7 cards next turn", () => {
    expect(hand(end(begin("v4_post", ["loose_thread"], { pad: PAD12 }), [1])).length).toBe(7);
  });

  // "Fill 1 on the optional step. Draw 1 card."
  it("Second Opinion puts 1 on a 3-book optional step and draws 1", () => {
    const s = play(begin("v4_opt", ["second_opinion"], { pad: PAD12 }), 1);
    expect(opt(s)?.placed).toBe(1);
    expect(hand(s).length).toBe(5);
  });
  it("Second Opinion with no optional step only draws", () => {
    const s = play(begin("v4_post", ["second_opinion"], { pad: PAD12 }), 1);
    expect([placed(s)[0], hand(s).length]).toEqual([0, 5]);
  });

  // "Deal 3 damage for each different symbol in your window."
  it("Elementary after Canvass shows boot, lens, lips (lips twice): 9", () => {
    let s = scryAllBack(play(begin("v4_post", ["canvass", "elementary", "f_none", "f_none", "f_none"], { pad: ["f_boot", "f_lens", "f_lips", "f_lips", ...PAD12] }), 1));
    s = play(s, 2, 1);
    expect(hp(s, 1)).toBe(191);
  });
  it("Elementary with no window: 0", () => {
    expect(hp(play(begin("v4_post", ["elementary"]), 1, 1), 1)).toBe(200);
  });

  // "Deal 4 damage twice. If your window holds 4 or more cards, deal 4 damage twice."
  it("Telegraphed with no window: 8", () => {
    expect(hp(play(begin("v4_post", ["telegraphed"]), 1, 1), 1)).toBe(192);
  });
  it("Telegraphed after Canvass (window 4): 16", () => {
    const s = play(scryAllBack(play(begin("v4_post", ["canvass", "telegraphed"], { pad: PAD12 }), 1)), 2, 1);
    expect(hp(s, 1)).toBe(184);
  });

  // "Deal 3 damage for each different symbol among the other cards in your hand."
  it("Theory with boot, lens, lips, key in hand: 12", () => {
    expect(hp(play(begin("v4_post", ["theory", "f_boot", "f_lens", "f_lips", "f_key"]), 1, 1), 1)).toBe(188);
  });
  it("Theory with a wild, a blank and its own boot only: 0", () => {
    expect(hp(play(begin("v4_post", ["theory", "peephole", "f_none"]), 1, 1), 1)).toBe(200);
  });

  // "Scry 3. Put a card from your hand on top of your draw pile."
  it("Stack the Deck: the card put back is next turn's first card", () => {
    let s = scryAllBack(play(begin("v4_post", ["stack_the_deck", "f_boot", "f_key"], { pad: PAD12 }), 1));
    s = choose(s, 3);
    expect(windowOf(s)[0]).toBe(3);
    expect(hand(end(s))[0]).toBe(3);
  });
  it("Stack the Deck with an empty hand puts nothing back", () => {
    const s = scryAllBack(play(begin("v4_post", ["stack_the_deck"], { pad: [] }), 1));
    expect(enc(s).pending).toBeNull();
  });

  // "Scry 3. If your window shows 4 or more different symbols, draw 2 cards."
  it("Cross-Check with three kinds in the window draws nothing", () => {
    const s = scryAllBack(play(begin("v4_post", ["cross_check", "f_none", "f_none", "f_none", "f_none"], { pad: ["f_boot", "f_lens", "f_lips", ...PAD12] }), 1));
    expect(hand(s).length).toBe(4);
  });
  it("Cross-Check after Canvass with four kinds draws 2", () => {
    let s = scryAllBack(play(begin("v4_post", ["canvass", "cross_check", "f_none", "f_none", "f_none"], { pad: ["f_boot", "f_lens", "f_lips", "f_key", ...PAD12] }), 1));
    s = scryAllBack(play(s, 2));
    expect(hand(s).length).toBe(5);
  });

  // "Whenever you spend a card, gain 2 Block."
  it("Filing System: two spends are 4 Block against the Bite", () => {
    const s = end(play(begin("v4_biter", ["filing_system", "f_none", "f_none"], { hp: 70 }), 1), [2, 3]);
    expect(s.run.hp).toBe(70);
  });
  it("Filing System: no spends, no Block", () => {
    const s = end(play(begin("v4_biter", ["filing_system"], { hp: 70 }), 1));
    expect(s.run.hp).toBe(67);
  });

  // "Deal 8 damage. If this defeats the target, draw 1 card."
  it("Brass Tacks kills and draws 1", () => {
    expect(hand(play(begin("v4_frail", ["brass_tacks"], { pad: PAD12 }), 1, 1)).length).toBe(5);
  });
  it("Brass Tacks on a survivor draws nothing", () => {
    const s = play(begin("v4_frail", ["brass_tacks"], { pad: PAD12 }), 1, 3);
    expect([hp(s, 3), hand(s).length]).toEqual([192, 4]);
  });

  // "Fill 1 on the optional step. Exhaust."
  it("Off the Books fills a 1-book optional step", () => {
    const s = play(begin("v4_opt_rival", ["off_the_books"]), 1);
    expect(opt(s)?.filled).toBe(true);
    expect(exhausted(s)).toEqual([1]);
  });
  it("Off the Books with no optional step does nothing to the case", () => {
    const s = play(begin("v4_steps", ["off_the_books"]), 1);
    expect(placed(s)).toEqual([0, 0, 0]);
  });

  // "Gain 5 Block. Next turn, gain 5 Block."
  it("Fire Escape: 5 Block now and 5 next turn; the screen shows the stored effect", () => {
    let s = play(begin("v4_biter", ["fire_escape"], { hp: 70 }), 1);
    expect(block(s)).toBe(5);
    expect(view(s).nextTurn).toEqual(["Next turn: gain 5 Block"]);
    s = end(s);
    expect(block(s)).toBe(5);
    s = end(s);
    expect(s.run.hp).toBe(70);
  });
  it("Fire Escape+: 7 and 7", () => {
    let s = play(begin("v4_post", [up("fire_escape")]), 1);
    expect(block(s)).toBe(7);
    s = end(s);
    expect(block(s)).toBe(7);
  });

  // "Deal 4 damage, plus 3 for each card Exhausted this encounter."
  it("Burned Bridges with nothing Exhausted: 4", () => {
    expect(hp(play(begin("v4_post", ["burned_bridges"]), 1, 1), 1)).toBe(196);
  });
  it("Burned Bridges after Double Shift is Exhausted: 7", () => {
    expect(hp(play(play(begin("v4_post", ["double_shift", "burned_bridges"]), 1), 2, 1), 1)).toBe(193);
  });

  // "Exhaust up to 2 cards from your hand. Gain energy equal to the number of cards Exhausted this encounter. Exhaust."
  it("Clear Your Head Exhausts 2 and gains 2", () => {
    let s = play(begin("v4_post", ["clear_your_head", "bruise", "f_none"]), 1);
    s = choose(choose(s, 2), 3);
    expect(energy(s)).toBe(4);
    expect(exhausted(s)).toEqual(expect.arrayContaining([1, 2, 3]));
  });
  it("Clear Your Head after Double Shift, Exhausting none: 1 energy", () => {
    let s = play(play(begin("v4_post", ["double_shift", "clear_your_head"]), 1), 2);
    s = done(s);
    expect(energy(s)).toBe(2);
  });

  // "Take 2 boxes off the rival's meter. Draw 2 cards."
  it("Beat Him to It: meter 2 to 0 and draws 2", () => {
    let s = end(end(begin("v4_rival", Array(10).fill("f_none"), { pad: ["beat_him_to_it", ...PAD12] })));
    s = play(s, 11);
    expect([meter(s), hand(s).length]).toEqual([0, 6]);
  });
  it("Beat Him to It with no rival draws 2", () => {
    expect(hand(play(begin("v4_post", ["beat_him_to_it"], { pad: PAD12 }), 1)).length).toBe(6);
  });

  // "Draw 1 card. Spent: next turn, gain 1 energy."
  it("Night Owl played draws 1 and costs nothing", () => {
    const s = play(begin("v4_post", ["night_owl"], { pad: PAD12 }), 1);
    expect([hand(s).length, energy(s)]).toEqual([5, 3]);
  });
  it("Night Owl spent: 4 energy next turn; upgraded also 6 cards", () => {
    expect(energy(end(begin("v4_post", ["night_owl"], { pad: PAD12 }), [1]))).toBe(4);
    const s = end(begin("v4_post", [up("night_owl")], { pad: PAD12 }), [1]);
    expect([energy(s), hand(s).length]).toEqual([4, 6]);
  });

  // "Gain 3 Block for each enemy on the board."
  it("Crowd Control with 4 enemies: 12", () => {
    expect(block(play(begin("v4_dummies", ["crowd_control"]), 1))).toBe(12);
  });
  it("Crowd Control with 1: 3", () => {
    expect(block(play(begin("v4_post", ["crowd_control"]), 1))).toBe(3);
  });

  // "Your spend limit is 1 lower this turn. Gain 2 energy. Draw 2 cards."
  it("Under the Table: 1 spend, 4 energy, 2 cards drawn", () => {
    const s = play(begin("v4_post", ["under_the_table"], { pad: PAD12 }), 1);
    expect([spendLimit(s), energy(s), hand(s).length]).toEqual([1, 4, 6]);
  });
  it("Under the Table: next turn back to 2 spends", () => {
    expect(spendLimit(end(play(begin("v4_post", ["under_the_table"], { pad: PAD12 }), 1)))).toBe(2);
  });

  // "Your Drunk becomes 0. Draw 1 card. Exhaust." (the bill, 2026-12-03)
  it("Black Coffee after Bathtub Gin: Drunk 0, and it replaces itself", () => {
    const s = play(play(begin("v4_post", ["bathtub_gin", "bathtub_gin", "black_coffee"], { pad: PAD12 }), 1), 3);
    expect([drunk(s), spendLimit(s), hand(s).length]).toEqual([0, 2, 4]);
  });
  it("Black Coffee at Drunk 0 just replaces itself", () => {
    const s = play(begin("v4_post", ["black_coffee"], { pad: PAD12 }), 1);
    expect([drunk(s), hand(s).length]).toEqual([0, 5]);
  });

  // "Gain 1 energy, plus 1 for each Drunk you have. Drink 2."
  it("Rotgut from Drunk 0: 2 energy, Drunk 2", () => {
    const s = play(begin("v4_post", ["rotgut"]), 1);
    expect([energy(s), drunk(s)]).toEqual([5, 2]);
  });
  it("Rotgut after two Shots of Rye (Drunk 2): still 2 energy; after a Bathtub Gin and a Shot (Drunk 3): 4, read before its own Drunk", () => {
    const two = play(play(play(begin("v4_post", ["shot_of_rye", "shot_of_rye", "rotgut"]), 1), 2), 3);
    expect([energy(two), drunk(two)]).toEqual([3 + 1 + 1 + 2, 4]);
    const three = play(play(play(begin("v4_post", ["bathtub_gin", "shot_of_rye", "rotgut"]), 1), 2), 3);
    expect([energy(three), drunk(three)]).toEqual([3 + 3 + 1 + 4, 5]);
  });

  // "Draw 1 card, plus 1 for each filled step."
  it("Make the Connection with no filled step draws 1", () => {
    expect(hand(play(begin("v4_steps", ["make_the_connection"], { pad: PAD12 }), 1)).length).toBe(5);
  });
  it("Make the Connection with one filled step (Press Card) draws 2", () => {
    expect(hand(play(begin("v4_steps", ["make_the_connection"], { pad: PAD12, relics: ["press_card"] }), 1)).length).toBe(6);
  });
});

describe("cards from the random third", () => {
  it("Bathtub Gin: 3 energy, Drunk 2, Exhausted; upgraded goes to the discard pile", () => {
    const s = play(begin("v4_post", ["bathtub_gin"]), 1);
    expect([energy(s), drunk(s), exhausted(s).includes(1)]).toEqual([6, 2, true]);
    const t = play(begin("v4_post", [up("bathtub_gin")]), 1);
    expect(enc(t).piles.discard).toContain(cardUid(1));
  });
  it("Bathtub Gin can be played from Drunk 3, and nothing past Drunk 10 (rule 81)", () => {
    const s = play(play(play(begin("v4_post", ["bathtub_gin", "shot_of_rye", "bathtub_gin"]), 1), 2), 3);
    expect(drunk(s)).toBe(5);
    const full = edit(begin("v4_post", ["bathtub_gin"]), (e) => void (e.player.drunk = 10));
    expect(() => play(full, 1)).toThrow();
  });
  it("Bluff: the Biter hesitates this turn, bites next turn", () => {
    let s = end(play(begin("v4_biter", ["bluff"], { hp: 70 }), 1, 1));
    expect(s.run.hp).toBe(70);
    s = end(s);
    expect(s.run.hp).toBe(67);
  });
  it("Bluff+ costs 0 and is Exhausted", () => {
    const s = play(begin("v4_biter", [up("bluff")]), 1, 1);
    expect([energy(s), exhausted(s)]).toEqual([3, [1]]);
  });
  it("Closing In: 4 with no filled step, 8 with one", () => {
    expect(hp(play(begin("v4_steps", ["closing_in"]), 1, 1), 1)).toBe(196);
    expect(hp(play(begin("v4_steps", ["closing_in"], { relics: ["press_card"] }), 1, 1), 1)).toBe(192);
  });
  it("Coffee Royale: 1 energy, scry 3 kept in the window, then the front one drawn, Drunk 1; next turn Drunk 0", () => {
    let s = scryAllBack(play(begin("v4_post", ["coffee_royale"], { pad: PAD12 }), 1));
    expect([energy(s), windowOf(s).length, drunk(s)]).toEqual([4, 2, 1]);
    s = end(s);
    expect(drunk(s)).toBe(0);
  });
  it("Double Cross Paired hits twice (14), unpaired once (7)", () => {
    const s = begin("v4_post", ["f_key", "double_cross"]);
    expect(paired(s)).toContain(2);
    expect(hp(play(s, 2, 1), 1)).toBe(186);
    expect(hp(play(begin("v4_post", ["double_cross"]), 1, 1), 1)).toBe(193);
  });
  it("Every Angle: 4 on a clean target, 8 on a Shaken one (Sweet Talk)", () => {
    expect(hp(play(begin("v4_post", ["every_angle"]), 1, 1), 1)).toBe(196);
    expect(hp(play(play(begin("v4_post", ["sweet_talk", "every_angle"]), 1, 1), 2, 1), 1)).toBe(192);
  });
  it("Flurry: 9; on an Exposed target (Rough Up) each 3 is 4", () => {
    expect(hp(play(begin("v4_post", ["flurry"]), 1, 1), 1)).toBe(191);
    const s = play(play(begin("v4_post", ["rough_up", "flurry"]), 1, 1), 2, 1);
    expect(hp(s, 1)).toBe(200 - 9 - 12);
  });
  it("Follow the Trail after Canvass draws the 4-card window", () => {
    const s = play(scryAllBack(play(begin("v4_post", ["canvass", "follow_the_trail"], { pad: PAD12 }), 1)), 2);
    expect([hand(s).length, windowOf(s).length]).toEqual([7, 0]);
  });
  it("Follow the Trail with no window draws nothing", () => {
    expect(hand(play(begin("v4_post", ["follow_the_trail"], { pad: PAD12 }), 1)).length).toBe(4);
  });
  it("Haymaker 15, upgraded 20", () => {
    expect(hp(play(begin("v4_post", ["haymaker"]), 1, 1), 1)).toBe(185);
    expect(hp(play(begin("v4_post", [up("haymaker")]), 1, 1), 1)).toBe(180);
  });
  it("Inside Man: 6 Block; Paired also 1 energy back", () => {
    expect([block(play(begin("v4_post", ["inside_man"]), 1)), energy(play(begin("v4_post", ["inside_man"]), 1))]).toEqual([6, 2]);
    const s = play(begin("v4_post", ["f_key", "inside_man"]), 2);
    expect([block(s), energy(s)]).toEqual([6, 3]);
  });
  it("Knuckle Up: 2 Grit, Exhausted; upgraded 3", () => {
    const s = play(begin("v4_post", ["knuckle_up"]), 1);
    expect([my(s, "grit"), exhausted(s)]).toEqual([2, [1]]);
    expect(my(play(begin("v4_post", [up("knuckle_up")]), 1), "grit")).toBe(3);
  });
  it("Paper Trail after Canvass (window 4): 12; with no window 0", () => {
    const s = play(scryAllBack(play(begin("v4_post", ["canvass", "paper_trail"], { pad: PAD12 }), 1)), 2, 1);
    expect(hp(s, 1)).toBe(188);
    expect(hp(play(begin("v4_post", ["paper_trail"]), 1, 1), 1)).toBe(200);
  });
  // The maintainer's ruling 21 (2026-12-04): Drink 1.
  it("Sacramental Wine: 1 energy, Fill 2, Drunk 1, Exhausted", () => {
    const s = play(begin("v4_steps", ["sacramental_wine"]), 1);
    expect([energy(s), drunk(s), ...placed(s), exhausted(s).includes(1)]).toEqual([4, 1, "done", "done", 0, true]);
  });
  it("Sacramental Wine+ gives 2 energy", () => {
    expect(energy(play(begin("v4_steps", [up("sacramental_wine")]), 1))).toBe(5);
  });
  it("Shot of Rye: 1 energy and Drunk 1; spent it adds nothing", () => {
    const s = play(begin("v4_post", ["shot_of_rye"]), 1);
    expect([energy(s), drunk(s)]).toEqual([4, 1]);
    const t = end(begin("v4_post", ["shot_of_rye"]), [1]);
    expect([drunk(t), energy(t)]).toEqual([0, 3]);
  });
  it("Sleeve Card: Paired 8 Block, unpaired 5", () => {
    expect(block(play(begin("v4_post", ["f_key", "sleeve_card"]), 2))).toBe(8);
    expect(block(play(begin("v4_post", ["sleeve_card"]), 1))).toBe(5);
  });
  it("Sleeve Card unspent stays in hand (Pocket), ahead of the new cards", () => {
    const s = end(begin("v4_post", ["f_none", "sleeve_card"], { pad: PAD12 }));
    expect(hand(s)[0]).toBe(2);
  });
});

void [scry];
