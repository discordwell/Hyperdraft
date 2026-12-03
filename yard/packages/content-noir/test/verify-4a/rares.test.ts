// Every rare card, read from its rendered text only, in two situations each.
// Each test's comment is the expectation written before the engine ran.

import { describe, expect, it } from "vitest";
import { cardUid } from "@yard/core";
import { begin, choose, scry, drunk, enc, end, energy, hand, hp, my, ok, paired, placed, play, scryAllBack, spendLimit, st, up, windowOf } from "./fixture.ts";

describe("rare cards", () => {
  // "Gain Grit equal to your Drunk. Exhaust."
  it("Dutch Courage after two drinks (Drunk 2) gives 2 Grit and is Exhausted", () => {
    let s = begin("v4_post", ["shot_of_rye", "bourbon", "dutch_courage"]);
    s = play(play(play(s, 1), 2), 3);
    expect(drunk(s)).toBe(2);
    expect(my(s, "grit")).toBe(2);
    expect(enc(s).piles.exhausted).toContain(cardUid(3));
  });
  it("Dutch Courage at Drunk 0 gives no Grit; upgraded it still gives 1 energy", () => {
    let s = begin("v4_post", [up("dutch_courage")]);
    s = play(s, 1);
    expect(my(s, "grit")).toBe(0);
    expect(energy(s)).toBe(4);
  });

  // "Whenever an enemy applies a status to you, gain 1 Grit."
  it("Bad Temper: an enemy's Exposed gives 1 Grit; one enemy applying two statuses gives 2", () => {
    let s = begin("v4_grab", ["bad_temper"]);
    s = end(play(s, 1));
    expect(my(s, "grit")).toBe(1);
    let r = begin("v4_rap", ["bad_temper"]);
    r = end(play(r, 1));
    expect(my(r, "grit")).toBe(2);
  });
  it("Bad Temper: Grit you give yourself (Knuckle Up) does not trigger it", () => {
    let s = begin("v4_post", ["bad_temper", "knuckle_up"]);
    s = play(play(s, 1), 2);
    expect(my(s, "grit")).toBe(2);
  });

  // "Whenever an enemy is defeated on your turn, gain 1 energy and draw 1 card."
  it("Back Alley Rules: a Jab kill refunds the energy and draws a card", () => {
    let s = begin("v4_frail", ["back_alley_rules", "jab", "f_none", "f_none", "f_none"]);
    s = play(play(s, 1), 2, 1);
    expect(energy(s)).toBe(2);
    expect(hand(s).length).toBe(4);
  });
  it("Back Alley Rules: an enemy that bleeds out in the enemy turn gives nothing", () => {
    let s = begin("v4_frail", ["back_alley_rules", "mark", "f_none", "f_none", "f_none"]);
    s = end(play(play(s, 1), 2, 1));
    expect(enc(s).enemies.length).toBe(2);
    expect(hand(s).length).toBe(5);
    expect(energy(s)).toBe(3);
  });

  // "The front card of your window may be one of the cards you spend."
  const aotsPad = ["f_book", "f_lips", "f_key", "f_boot", "f_none", "f_none", "f_none", "f_none"];
  it("Ahead of the Story: after Canvass, the window's front card is spent with one hand card", () => {
    let s = begin("v4_post", ["ahead_of_the_story", "canvass", "f_lens", "f_none", "f_none"], { pad: aotsPad });
    s = scryAllBack(play(play(s, 1), 2));
    expect(windowOf(s)).toEqual([6, 7, 8, 9]);
    expect(ok(s, { t: "endTurn", spend: [cardUid(3), cardUid(6)], optionalFirst: false })).toBe(true);
    expect(ok(s, { t: "endTurn", spend: [cardUid(3), cardUid(4), cardUid(6)], optionalFirst: false })).toBe(false);
    expect(ok(s, { t: "endTurn", spend: [cardUid(3), cardUid(7)], optionalFirst: false })).toBe(false);
    const after = end(s, [3, 6]);
    expect(placed(after)).toEqual([2]);
    expect(enc(after).piles.discard).toContain(cardUid(6));
  });
  it("Ahead of the Story: with no window there is no extra card to spend", () => {
    let s = begin("v4_post", ["ahead_of_the_story", "f_lens", "f_lips", "f_none", "f_none"], { pad: aotsPad });
    s = play(s, 1);
    expect(windowOf(s)).toEqual([]);
    expect(ok(s, { t: "endTurn", spend: [cardUid(2), cardUid(6)], optionalFirst: false })).toBe(false);
  });

  // "Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust."
  it("Crime Scene: puts the other 4 hand cards back (last chosen drawn first), scries 5 and draws the front 5", () => {
    let s = begin("v4_post", ["crime_scene", "f_boot", "f_lens", "f_lips", "f_key"]);
    s = play(s, 1);
    for (const c of [2, 3, 4, 5]) s = choose(s, c);
    s = scryAllBack(s);
    expect(hand(s)).toEqual([5, 4, 3, 2, 6]);
    expect(windowOf(s)).toEqual([7, 8, 9, 10]);
    expect(enc(s).piles.exhausted).toContain(cardUid(1));
    expect(energy(s)).toBe(2);
  });
  it("Crime Scene+: costs 0, and with 6 other cards in hand one card stays in hand", () => {
    let s = begin("v4_post", [up("crime_scene"), "case_file", "f_boot", "f_lens", "f_lips"], { pad: ["f_key", "f_book", "f_none", "f_none", "f_none", "f_none", "f_none", "f_none"] });
    s = play(s, 2); // Case File draws 6, 7
    expect(hand(s)).toEqual([1, 3, 4, 5, 6, 7]);
    s = play(s, 1);
    expect(energy(s)).toBe(2);
    for (const c of [3, 4, 5, 6, 7]) s = choose(s, c);
    s = scryAllBack(s);
    // Hand had 5 other cards: all 5 go back; nothing left; draw 5 from the front.
    expect(hand(s)).toEqual([7, 6, 5, 4, 3]);
  });

  // "If your window holds 4 or more cards, your spend limit is 1 higher."
  it("Case Board: a window of 4 makes the spend limit 3", () => {
    let s = begin("v4_post", ["case_board", "canvass", "f_lens", "f_lips", "f_key"]);
    s = play(s, 1);
    expect(spendLimit(s)).toBe(2);
    s = scryAllBack(play(s, 2));
    expect(windowOf(s).length).toBe(4);
    expect(spendLimit(s)).toBe(3);
  });
  it("Case Board: a window of 3 leaves the spend limit at 2", () => {
    let s = begin("v4_post", ["case_board", "canvass", "f_lens", "f_lips", "f_key"]);
    s = play(play(s, 1), 2);
    s = scryAllBack(scry(s, "discard"));
    expect(windowOf(s).length).toBe(3);
    expect(spendLimit(s)).toBe(2);
  });

  // "Whenever you apply a status to an enemy, deal 3 damage to it."
  it("Con Artist: Get Under His Skin applies two statuses, so 6 damage (not an attack, so Exposed adds nothing)", () => {
    let s = begin("v4_two", ["con_artist", "get_under_his_skin"]);
    s = play(play(s, 1), 2, 1);
    expect(hp(s, 1)).toBe(194);
    expect(hp(s, 2)).toBe(200);
  });
  it("Con Artist+: Rumor Mill's two statuses on all enemies deal 6 to each", () => {
    let s = begin("v4_two", [up("con_artist"), "rumor_mill"]);
    s = play(play(s, 1), 2);
    expect([hp(s, 1), hp(s, 2)]).toEqual([194, 194]);
  });

  // "Exposed and Shaken on enemies do not drop."
  it("The Long Con: 2 Shaken on an enemy is still 2 after the enemy turn", () => {
    let s = begin("v4_post", ["the_long_con", "sweet_talk"]);
    s = end(play(play(s, 1), 2, 1));
    expect(st(s, 1, "shaken")).toBe(2);
  });
  it("The Long Con: Bleeding still drops, and your own Exposed still drops", () => {
    let s = begin("v4_grab", ["the_long_con", "mark"]);
    s = end(play(play(s, 1), 2, 1));
    expect(st(s, 1, "bleeding")).toBe(3);
    expect(hp(s, 1)).toBe(196);
    expect(my(s, "exposed")).toBe(1);
    s = end(s);
    // The Grab applied 1 more after yours dropped to 0: 1 again, not 2.
    expect(my(s, "exposed")).toBe(1);
  });

  // "Change every enemy's intent to Hesitate. Exhaust."
  it("Everybody Freeze: three Biters do nothing this enemy turn, then bite again next turn", () => {
    let s = begin("v4_biters", ["everybody_freeze"], { hp: 70 });
    s = play(s, 1);
    expect(enc(s).enemies.every((e) => e.intent?.hesitate === true)).toBe(true);
    s = end(s);
    expect(s.run.hp).toBe(70);
    s = end(s);
    expect(s.run.hp).toBe(61);
  });
  it("Everybody Freeze: the Scene still acts", () => {
    let s = begin("v4_scene", ["everybody_freeze"], { hp: 70 });
    s = end(play(s, 1));
    expect(s.run.hp).toBe(69);
  });

  // "Each card you draw is Paired."
  it("Master Plan: two symbol-less cards drawn by Case File are both Paired", () => {
    let s = begin("v4_post", ["master_plan", "case_file", "f_lens", "f_lips", "f_key"]);
    s = play(play(s, 1), 2);
    expect(paired(s)).toEqual(expect.arrayContaining([6, 7]));
  });
  it("Master Plan: every card of next turn's hand is Paired", () => {
    let s = begin("v4_post", ["master_plan", "f_lens", "f_lips", "f_key", "f_book"]);
    s = end(play(s, 1));
    expect(paired(s).length).toBe(5);
  });

  // "Whenever you spend a Paired card, Fill 1."
  it("Double Dealing: spending a Paired lips card fills the lips step and Fills 1 more", () => {
    let s = begin("v4_steps", ["double_dealing", "f_lips", "f_lips", "f_key", "f_none"]);
    expect(paired(s)).toEqual([2, 3]);
    s = end(play(s, 1), [3]);
    expect(placed(s)).toEqual(["done", "done", 0]);
  });
  it("Double Dealing: spending an unpaired card Fills nothing", () => {
    let s = begin("v4_steps", ["double_dealing", "f_lips", "f_key", "f_boot", "f_none"]);
    s = end(play(s, 1), [2]);
    expect(placed(s)).toEqual(["done", 0, 0]);
  });

  // "At the end of your turn, Paired cards left in your hand stay in your hand."
  it("The Fix Is In: unspent Paired cards stay (still Paired), unpaired ones are discarded", () => {
    let s = begin("v4_post", ["the_fix_is_in", "f_lips", "f_key", "f_key", "f_none"]);
    expect(paired(s)).toEqual([1, 2, 3, 4]);
    s = end(play(s, 1));
    expect(hand(s).slice(0, 3)).toEqual([2, 3, 4]);
    expect(paired(s)).toEqual(expect.arrayContaining([2, 3, 4]));
    expect(hand(s).length).toBe(8);
    expect(enc(s).piles.discard).toContain(cardUid(5));
  });
  it("The Fix Is In: a spent Paired card is spent, not kept", () => {
    let s = begin("v4_post", ["the_fix_is_in", "f_lips", "f_key", "f_key", "f_none"]);
    s = end(play(s, 1), [3]);
    expect(hand(s).slice(0, 2)).toEqual([2, 4]);
    expect(hand(s)).not.toContain(3);
  });

  // "Each Hunch gives you 1 more wild."
  it("Eureka: a 4-symbol spend gives 2 wilds, so 6 symbols land", () => {
    let s = begin("v4_post", ["eureka", "cross_reference", "f_boot", "f_none", "f_none"]);
    s = end(play(s, 1), [2, 3]);
    expect(placed(s)).toEqual([6]);
  });
  it("Eureka: a 5-symbol spend gives 3 wilds", () => {
    let s = begin("v4_post", ["eureka", "cross_reference", "index_cards", "f_none", "f_none"]);
    s = end(play(s, 1), [2, 3]);
    expect(placed(s)).toEqual([6 + 3]);
  });

  // "Fill 1 for each different symbol among the other cards in your hand. Exhaust."
  it("Leap of Logic: four different symbols in hand Fill 4", () => {
    let s = begin("v4_steps", ["leap_of_logic", "f_boot", "f_lens", "f_lips", "f_key"]);
    s = play(s, 1);
    expect(placed(s)).toEqual(["done", "done", 2]);
    expect(enc(s).piles.exhausted).toContain(cardUid(1));
  });
  it("Leap of Logic: duplicates and wilds add nothing (boot, boot, wild, none = Fill 1)", () => {
    let s = begin("v4_steps", ["leap_of_logic", "f_boot", "f_boot", "peephole", "f_none"]);
    s = play(s, 1);
    expect(placed(s)).toEqual(["done", 0, 0]);
  });

  // "Hunch needs 3 different symbols, not 4."
  it("Mind Palace: lens, lips and boot spent is a Hunch (1 wild)", () => {
    let s = begin("v4_post", ["mind_palace", "canvass", "f_boot", "f_none", "f_none"]);
    s = end(play(s, 1), [2, 3]);
    expect(placed(s)).toEqual([4]);
  });
  it("Mind Palace: two kinds are no Hunch, four kinds still give 1 wild", () => {
    let s = begin("v4_post", ["mind_palace", "f_boot", "f_lens", "f_none", "f_none"]);
    s = end(play(s, 1), [2, 3]);
    expect(placed(s)).toEqual([2]);
    let t = begin("v4_post", ["mind_palace", "cross_reference", "f_boot", "f_none", "f_none"]);
    t = end(play(t, 1), [2, 3]);
    expect(placed(t)).toEqual([5]);
  });

  // "Both. Deal 8 damage."
  it("Smoking Gun: 8 damage, and its boot and lens are placed with two spent cards (4 kinds: Hunch)", () => {
    let s = begin("v4_post", ["smoking_gun", "f_lips", "f_key", "f_none", "f_none"]);
    s = play(s, 1, 1);
    expect(hp(s, 1)).toBe(192);
    expect(spendLimit(s)).toBe(2);
    s = end(s, [2, 3]);
    expect(placed(s)).toEqual([5]);
  });
  it("Smoking Gun+: 12 damage, and with no spends its symbols alone are placed", () => {
    let s = begin("v4_post", [up("smoking_gun")]);
    s = end(play(s, 1, 1));
    expect(hp(s, 1)).toBe(188);
    expect(placed(s)).toEqual([2]);
  });

  // "Your spend limit is 2 higher this turn. Exhaust."
  it("Double Shift: spend limit 4 this turn, 2 the next", () => {
    let s = begin("v4_post", ["double_shift", "f_boot", "f_lens", "f_lips", "f_key"]);
    s = play(s, 1);
    expect(spendLimit(s)).toBe(4);
    s = end(s, [2, 3, 4, 5]);
    expect(placed(s)).toEqual([4 + 1]);
    expect(spendLimit(s)).toBe(2);
  });
  it("Double Shift+: costs 0 and is Exhausted", () => {
    let s = begin("v4_post", [up("double_shift")]);
    s = play(s, 1);
    expect(energy(s)).toBe(3);
    expect(enc(s).piles.exhausted).toContain(cardUid(1));
  });

  // "Gain energy equal to the number of cards you played this turn. Exhaust."
  it("Snap Judgment after two free cards gives 2 energy", () => {
    let s = begin("v4_post", ["f_none", "f_none", "snap_judgment"]);
    s = play(play(play(s, 1), 2), 3);
    expect(energy(s)).toBe(4);
  });
  it("Snap Judgment played first gives 0", () => {
    let s = begin("v4_post", ["snap_judgment"]);
    s = play(s, 1);
    expect(energy(s)).toBe(2);
  });

  // "At the end of your turn, if you have 1 or more energy, Fill 1."
  it("Old Partner with 1 energy left Fills 1 at the end of the turn", () => {
    let s = begin("v4_steps", ["old_partner", "f_lips"]);
    s = end(play(s, 1), [2]);
    expect(placed(s)).toEqual(["done", "done", 0]);
  });
  it("Old Partner with 0 energy left Fills nothing", () => {
    let s = begin("v4_steps", ["old_partner", "f_lips", "jab"]);
    s = end(play(play(s, 1), 3, 1), [2]);
    expect(placed(s)).toEqual(["done", 0, 0]);
  });

  // "Draw 1 more card each turn. Your spend limit is 1 lower."
  it("Night Shift: spend limit 1 once played, and 6 cards next turn", () => {
    let s = begin("v4_post", ["night_shift"]);
    expect(spendLimit(s)).toBe(2);
    s = play(s, 1);
    expect(spendLimit(s)).toBe(1);
    s = end(s);
    expect(hand(s).length).toBe(6);
    expect(spendLimit(s)).toBe(1);
  });
  it("Night Shift+ costs 0", () => {
    const s = play(begin("v4_post", [up("night_shift")]), 1);
    expect(energy(s)).toBe(3);
  });
});


describe("V19 edge cases from the text", () => {
  // Double Dealing: "Whenever you spend a Paired card, Fill 1." A Both card is spent too (rule 7).
  it("a Paired Smoking Gun played (Both) is a Paired spend for Double Dealing", () => {
    let s = begin("v4_steps", [up("double_dealing"), "f_boot", "smoking_gun", "f_none", "f_none"]);
    expect(paired(s)).toEqual(expect.arrayContaining([2, 3]));
    s = play(play(s, 1), 3, 1);
    s = end(s);
    // Smoking Gun's boot and lens fit neither step; the Fill 1 fills the lips step.
    expect(placed(s)).toEqual(["done", 0, 0]);
  });
  it("Ahead of the Story's window card is never Paired, so Double Dealing gives nothing for it", () => {
    let s = begin("v4_steps", [up("double_dealing"), up("ahead_of_the_story"), "canvass", "f_none", "f_none"], { pad: ["f_boot", "f_boot", "f_boot", "f_boot", "f_none", "f_none", "f_none", "f_none"] });
    s = scryAllBack(play(play(play(s, 1), 2), 3));
    s = end(s, [windowOf(s)[0]!]);
    expect(placed(s)).toEqual([0, 0, 0]);
  });
});
