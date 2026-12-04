// Step 5: the pairings of bible part 4 section 11 that carry its strongest
// claims (the game-changing cards and the stated numbers), each played in the
// engine and compared with the sentence the bible prints.

import { describe, expect, it } from "vitest";
import { cardUid } from "@yard/core";
import { begin, end, endR, energy, enc, hand, hp, my, ok, paired, placed, play, scryAllBack, spendLimit, st, up, windowOf } from "./fixture.ts";
import { flat } from "./enemy-sim.ts";
import { POST } from "../verify/helpers.ts";

const PAD = Array(14).fill("f_none");

describe("part 4 section 11 pairings", () => {
  it("1. Flurry + Low Blow: with 2 Grit, Low Blow applies 2 Exposed and Flurry's 3 + 3 + 3 becomes 7 + 7 + 7", () => {
    let s = play(play(begin("v4_post", ["knuckle_up", "low_blow", "flurry"]), 1), 2, 1);
    expect(st(s, 1, "exposed")).toBe(2);
    const before = hp(s, 1)!;
    s = play(s, 3, 1);
    expect(before - hp(s, 1)!).toBe(21);
  });

  it("2. Combination + Needle Beer: free drinks raise the hit count, and every hit takes Grit", () => {
    let s = begin("v4_post", ["knuckle_up", "needle_beer", "needle_beer", "combination"]);
    s = play(play(play(s, 1), 2, 1), 3, 1);
    const before = hp(s, 1)!;
    s = play(s, 4, 1);
    expect(energy(s)).toBe(3);
    expect(before - hp(s, 1)!).toBe(3 * (4 + 2));
  });

  it("3. Back Alley Rules + Bar Brawl: the row of rats dies and each kill gives 1 energy and 1 card", () => {
    let s = play(begin("v4_rats", ["back_alley_rules", "bar_brawl", "f_none", "f_none", "f_none"], { pad: PAD }), 1);
    s = play(s, 2);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([POST]);
    expect(energy(s)).toBe(0 + 3);
    expect(hand(s).length).toBe(3 + 3);
  });

  it("4. Telegraphed + Knuckle Up: a window of 4 and 2 Grit is 24 damage", () => {
    let s = play(play(begin("v4_post", ["knuckle_up", "shot_of_rye", "canvass", "telegraphed"], { pad: PAD }), 1), 2);
    s = scryAllBack(play(s, 3));
    expect(windowOf(s).length).toBe(4);
    s = play(s, 4, 1);
    expect(200 - hp(s, 1)!).toBe(24);
  });

  it("5. Case Board + Ahead of the Story: a window of 4 gives a third spend, and the front window card is one of the three", () => {
    let s = begin("v4_post", [up("case_board"), up("ahead_of_the_story"), "canvass", "f_lens", "f_key"], { pad: ["f_book", ...PAD] });
    s = scryAllBack(play(play(play(s, 1), 2), 3));
    expect(windowOf(s).length).toBe(4);
    expect(spendLimit(s)).toBe(3);
    const front = windowOf(s)[0]!;
    expect(ok(s, { t: "endTurn", spend: [cardUid(4), cardUid(5), cardUid(front)].sort((a, b) => a - b), optionalFirst: false })).toBe(true);
    s = end(s, [4, 5, front]);
    expect(placed(s)).toEqual([3]);
  });

  it("6. The Long Con + Twist the Knife: Shaken never drops, so from the second play on every Twist the Knife is Fill 1", () => {
    const first = ["the_long_con", "twist_the_knife", "f_none", "f_none", "f_none", "twist_the_knife", "f_none", "f_none", "f_none", "f_none", "twist_the_knife"];
    let s = play(play(begin("v4_post", first, { pad: PAD }), 1), 2, 1);
    expect(placed(s)).toEqual([0]);
    s = play(end(s), 6, 1);
    expect(st(s, 1, "shaken")).toBe(4);
    expect(placed(s)).toEqual([1]);
    s = play(end(s), 11, 1);
    expect(placed(s)).toEqual([2]);
  });

  it("7. Master Plan + The Fix Is In: every drawn card is Paired, every unspent card stays, and each turn draws 5 more up to 10", () => {
    let s = play(play(begin("v4_post", [up("master_plan"), up("the_fix_is_in"), "f_none", "f_none", "f_none"], { pad: PAD }), 1), 2);
    s = end(s);
    // Turn 2: the three unpaired cards of turn 1 were discarded; 5 new, all Paired.
    expect(paired(s).length).toBe(5);
    s = end(s);
    // Turn 3: the 5 kept plus 5 drawn, at the 10-card cap.
    expect(hand(s).length).toBe(10);
    expect(paired(s).length).toBe(10);
  });

  it("8. Double Dealing + Master Plan: two Paired spends place their symbols and Fill 2", () => {
    let s = play(play(begin("v4_post", [up("double_dealing"), up("master_plan"), "f_none", "f_none", "f_none", "f_boot", "f_lens"], { pad: PAD }), 1), 2);
    s = end(s);
    expect(paired(s)).toEqual(expect.arrayContaining([6, 7]));
    s = end(s, [6, 7]);
    expect(placed(s)).toEqual([2 + 2]);
  });

  it("9. Sleeve Card + Double Cross: the Pocket card waits on the left, so a drawn Double Cross is Paired and hits twice", () => {
    let s = end(begin("v4_post", ["sleeve_card", "f_none", "f_none", "f_none", "f_none", "double_cross"], { pad: PAD }));
    expect(hand(s).slice(0, 2)).toEqual([1, 6]);
    expect(paired(s)).toContain(6);
    s = play(s, 6, 1);
    expect(hp(s, 1)).toBe(186);
  });

  it("10. Train of Thought + Loose Thread: Loose Thread and a lens card make the Hunch; next turn two cards from Spent:, energy and a card from the Hunch", () => {
    let s = play(begin("v4_post", ["train_of_thought", "loose_thread", "f_lens"], { pad: PAD }), 1);
    const { events, state } = endR(s, [2, 3]);
    expect(flat(events).some((e) => e.e === "hunch")).toBe(true);
    s = state;
    expect(energy(s)).toBe(4);
    expect(hand(s).length).toBe(5 + 2 + 1);
  });

  it("11. Mind Palace + Index Cards: spending Index Cards alone is a Hunch", () => {
    const s = end(play(begin("v4_post", ["mind_palace", "index_cards"]), 1), [2]);
    expect(placed(s)).toEqual([3 + 1]);
  });

  it("12. Everybody Freeze + Double Shift: no enemy acts, and the rest of the hand goes to the case (3 cards; the bible said '5 cards and 4 spends' and now says 3)", () => {
    let s = play(play(begin("v4_biters", ["everybody_freeze", "double_shift", "f_boot", "f_lens", "f_lips"], { hp: 70 }), 1), 2);
    expect(spendLimit(s)).toBe(4);
    expect(hand(s).length).toBe(3);
    s = end(s, [3, 4, 5]);
    expect(s.run.hp).toBe(70);
    expect(placed(s)).toEqual([3]);
  });

  it("(note) Every Angle + Get Under His Skin: 12 before Exposed, 18 with it (the bible now says so)", () => {
    const s = play(play(begin("v4_post", ["get_under_his_skin", "every_angle"]), 1, 1), 2, 1);
    expect(200 - hp(s, 1)!).toBe(18);
  });
});

void my;
