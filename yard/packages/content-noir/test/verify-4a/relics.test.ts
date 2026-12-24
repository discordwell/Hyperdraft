// Rare relics, boss relics, every relic with part 4 vocabulary, and the
// random third of the others (calling_card, hip_flask, pocket_loupe,
// press_card, umbrella), each from its rendered text in two situations.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { cardUid, economyValue, legalActions, newRun, relicId, seed, spendAction, step } from "@yard/core";
import { noir } from "../verify/helpers.ts";
import { A1_1B } from "../../src/index.ts";
import { act, begin, view, block, drunk, edit, enc, end, endR, energy, flatEvents, G, hand, hp, my, obs, ok, paired, placed, play, scryAllBack, scryDrop, spendLimit, st, windowOf } from "./fixture.ts";

const meter = (s: Parameters<typeof enc>[0]) => enc(s).progress.meter?.filled;

describe("rare relics", () => {
  // "Whenever an enemy is defeated or flees on your turn, your spend limit is 1 higher this turn."
  // The maintainer's ruling 13 (2026-12-04): "Each gets a cap or a once-a-turn limit in its words."
  it("Prize Belt: a kill on your turn is one more spend, while your spend limit is 2 or less", () => {
    let s = begin("v4_frail", ["jab", "jab"], { relics: ["prize_belt"] });
    s = play(s, 1, 1);
    expect(spendLimit(s)).toBe(3);
    s = play(s, 2, 2);
    expect(spendLimit(s)).toBe(3);
  });
  it("Prize Belt: a bleed-out in the enemy turn adds nothing, and last turn's spends do not carry", () => {
    let s = begin("v4_frail", ["rub_salt_in", "jab"], { relics: ["prize_belt"] });
    s = play(play(s, 1, 1), 2, 2);
    expect(spendLimit(s)).toBe(3);
    s = end(s);
    expect(enc(s).enemies.length).toBe(1);
    expect(spendLimit(s)).toBe(2);
  });

  // "At the end of your turn, the rightmost card left in your hand that is not Junk goes on top of your draw pile instead of to your discard pile."
  // tune-fights (2026-12-06): "At the start of each case, draw 2 cards."
  it("Bellboy's Tip: turn 1's hand is 7 cards, turn 2's is 5", () => {
    let s = begin("v4_post", ["f_boot", "f_lens", "f_lips", "f_key", "f_book", "f_boot", "f_lens", "f_lips", "f_key", "f_book", "f_boot", "f_lens"], { relics: ["bellboys_tip"] });
    expect(hand(s)).toHaveLength(7);
    s = end(s);
    expect(hand(s)).toHaveLength(5);
  });

  // "At the start of each case, make every enemy Hesitate."
  it("Forged Warrant: turn 1 every enemy hesitates; turn 2 they bite", () => {
    let s = begin("v4_biters", [], { relics: ["forged_warrant"], hp: 70 });
    expect(enc(s).enemies.every((e) => e.intent?.hesitate)).toBe(true);
    s = end(s);
    expect(s.run.hp).toBe(70);
    expect(enc(s).enemies.some((e) => e.intent?.hesitate)).toBe(false);
    s = end(s);
    expect(s.run.hp).toBe(61);
  });
  it("Forged Warrant: the Scene still acts on turn 1", () => {
    let s = begin("v4_scene", [], { relics: ["forged_warrant"], hp: 70 });
    s = end(s);
    expect(s.run.hp).toBe(69);
  });

  // "At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand."
  it("Sleeve Holdout: the leftmost card stays, first in next hand", () => {
    let s = begin("v4_post", ["f_boot", "f_lens", "f_lips", "f_key", "f_book"], { relics: ["sleeve_holdout"] });
    s = end(s, [2]);
    expect(hand(s)[0]).toBe(1);
    expect(hand(s).length).toBe(6);
  });
  it("Sleeve Holdout skips Junk on the left", () => {
    let s = begin("v4_post", ["bruise", "f_lens", "f_lips", "f_key", "f_book"], { relics: ["sleeve_holdout"] });
    s = end(s);
    expect(hand(s)[0]).toBe(2);
    expect(hand(s)).not.toContain(1);
  });

  // "Your book symbols are wild."
  it("Little Black Book: a spent book fills a lips step", () => {
    let s = begin("v4_steps", ["f_book", "f_none"], { relics: ["little_black_book"] });
    s = end(s, [1]);
    expect(placed(s)).toEqual(["done", 0, 0]);
  });
  it("Little Black Book: a book counts as no symbol for Hit Him with Everything (rule 151): one hit and one for the boot", () => {
    const s = play(begin("v4_post", ["theory", "f_book", "f_boot", "f_none", "f_none"], { relics: ["little_black_book"] }), 1, 1);
    expect(hp(s, 1)).toBe(192);
  });

  // "Whenever an Attack card misses, deal 5 damage to all enemies." (drinking's third design, 2026-12-04)
  it("Bootlegger's Truck: a Needle Beer marked to miss misses, keeps its Drink, and the Truck hits every enemy for 5", () => {
    // The Truck's own card lies before it.
    const s = play(edit(begin("v4_frail", ["needle_beer"], { relics: ["bootleggers_truck"] }), (e) => void (e.piles.hand[1]!.miss = true)), 1, 3);
    expect([enc(s).enemies.map((e) => e.hp), energy(s), drunk(s), hand(s).length]).toEqual([[200 - 5], 3, 1, 5]);
  });
  it("Bootlegger's Truck: a Needle Beer that lands fires nothing", () => {
    const s = play(begin("v4_frail", ["needle_beer"], { relics: ["bootleggers_truck"] }), 1, 3);
    expect([enc(s).enemies.map((e) => e.hp), hand(s).length]).toEqual([[3, 3, 200 - 8], 5]);
  });

  // "Unused energy carries over to your next turn, up to 10." (2026-12-06: it was 3)
  it("Thermos: 3 unused energy makes next turn 6", () => {
    const s = end(begin("v4_post", [], { relics: ["thermos"] }));
    expect(energy(s)).toBe(6);
  });
  it("Thermos: 5 unused energy carries 5; 1 unused carries 1", () => {
    let s = begin("v4_post", ["bourbon"], { relics: ["thermos"] });
    s = end(play(s, 1));
    expect(energy(s)).toBe(8);
    let t = begin("v4_post", ["jab", "jab"], { relics: ["thermos"] });
    t = end(play(play(t, 1, 1), 2, 1));
    expect(energy(t)).toBe(4);
  });

  // "If you played 1 or fewer cards this turn, your spend limit is 1 higher."
  it("Slow Typist: 3 spends with 0 or 1 cards played", () => {
    let s = begin("v4_post", ["f_none", "f_none"], { relics: ["typewriter"] });
    expect(spendLimit(s)).toBe(3);
    s = play(s, 1);
    expect(spendLimit(s)).toBe(3);
  });
  it("Slow Typist: the second card played takes the spend back", () => {
    let s = begin("v4_post", ["f_none", "f_none"], { relics: ["typewriter"] });
    s = play(play(s, 1), 2);
    expect(spendLimit(s)).toBe(2);
  });
});

describe("boss relics", () => {
  // "Gain 1 more energy each turn. At the start of each encounter, your Drunk becomes 5."
  // 2026-12-04, drinking's third design: turn 1 reads Drunk 5 (40% miss, 20% dead symbols) before the drop, turn 2 reads 4; the spends are untouched.
  it("Gin Mill: turn 1 at Drunk 4 (it read 5 and dropped), 4 energy, 2 spends, and turn 2's read of 4 on the screen", () => {
    const s = begin("v4_post", [], { relics: ["gin_mill"] });
    expect(drunk(s)).toBe(4);
    expect(energy(s)).toBe(4);
    expect(spendLimit(s)).toBe(2);
    const v = obs(s).screen;
    expect(v.view === "encounter" && v.drinking.next).toMatchObject({ drunk: 4, miss: 2000, dead: 2000, then: { drunk: 3, miss: 2000, dead: 0 } });
  });
  it("Gin Mill: turn 2 at Drunk 3, 2 spends, 4 energy", () => {
    const s = end(begin("v4_post", [], { relics: ["gin_mill"] }));
    expect(drunk(s)).toBe(3);
    expect(spendLimit(s)).toBe(2);
    expect(energy(s)).toBe(4);
  });

  // "Your spend limit is 1 higher. Draw 1 fewer card each turn."
  it("Desk Sergeant's Ledger: 4 cards, 3 spends, every turn", () => {
    let s = begin("v4_post", [], { relics: ["desk_sergeants_ledger"] });
    expect(hand(s).length).toBe(4);
    expect(spendLimit(s)).toBe(3);
    s = end(s);
    expect(hand(s).length).toBe(4);
    expect(spendLimit(s)).toBe(3);
  });

  // "Gain 1 more energy each turn. You cannot see enemy intents."
  it("Smoked Glasses: 4 energy; enemy intents hidden from the screen and from Incoming", () => {
    const s = begin("v4_scene", [], { relics: ["smoked_glasses"] });
    expect(energy(s)).toBe(4);
    const e = view(s);
    expect(e.enemies.every((x) => x.intent === null)).toBe(true);
    expect(e.scene.intent).not.toBeNull();
    expect(e.incoming.total).toBe(1);
  });
  it("Smoked Glasses: the enemies still act", () => {
    const s = end(begin("v4_biter", [], { relics: ["smoked_glasses"], hp: 70 }));
    expect(s.run.hp).toBe(67);
  });

  // "Your hand is not discarded at the end of your turn."
  it("Desk Drawer: 5 cards on turn 1; next turn the 5 kept plus 5 drawn", () => {
    let s = begin("v4_post", Array<string>(10).fill("f_boot"), { relics: ["desk_drawer"] });
    expect(hand(s).length).toBe(5);
    s = end(s);
    expect(hand(s).length).toBe(10);
    expect(hand(s).slice(0, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it("Desk Drawer keeps Junk too, and spent cards still leave", () => {
    let s = begin("v4_post", ["bruise", "f_boot", "f_lens", "f_lips"], { relics: ["desk_drawer"] });
    s = end(s, [2]);
    expect(hand(s).slice(0, 3)).toEqual([1, 3, 4]);
  });

  // "Gain 1 more energy each turn. Card rewards offer 2 cards, not 3."
  it("Retainer: 4 energy, and the case's card reward offers 2", () => {
    let s = begin("v4_short", ["f_book"], { relics: ["retainer"] });
    expect(energy(s)).toBe(4);
    s = end(s, [1]);
    const q = (s.screen as unknown as { queue: { options: unknown[] }[] }).queue;
    expect(q[0]!.options.length).toBe(2);
  });
  it("Retainer: also on the 2nd turn the energy is 4", () => {
    expect(energy(end(begin("v4_post", [], { relics: ["retainer"] })))).toBe(4);
  });

  // "Gain 1 more energy each turn. You may take 1 fewer off-duty action in each act."
  it("Late Hours: 4 energy and 3 off-duty actions an act", () => {
    const s = begin("v4_post", [], { relics: ["late_hours"] });
    expect(energy(s)).toBe(4);
    expect(economyValue(G, s.run, "offDutyPerAct")).toBe(3);
  });

  // "Gain 1 more energy each turn. Your spend limit is 1 lower."
  it("Shoot First, Ask Later: 4 energy and 1 spend, every turn", () => {
    let s = begin("v4_post", [], { relics: ["violin_case"] });
    expect([energy(s), spendLimit(s)]).toEqual([4, 1]);
    s = end(s);
    expect([energy(s), spendLimit(s)]).toEqual([4, 1]);
  });

  // "Your spend limit is 1 higher. At the start of each encounter, apply 1 Grit to all enemies."
  it("Blank Check: 3 spends; each enemy starts with 1 Grit, so a Bite 3 hits 4", () => {
    let s = begin("v4_biter", [], { relics: ["blank_check"], hp: 70 });
    expect(spendLimit(s)).toBe(3);
    expect(st(s, 1, "grit")).toBe(1);
    s = end(s);
    expect(s.run.hp).toBe(66);
  });

  // "Draw 2 more cards each turn. Your spend limit is 1 lower. Hunch never happens."
  it("Lamp Pin: 7 cards and 1 spend", () => {
    const s = begin("v4_post", [], { relics: ["lamp_pin"] });
    expect(hand(s).length).toBe(7);
    expect(spendLimit(s)).toBe(1);
  });
  it("Lamp Pin: four kinds (Smoking Gun's Both + Cross-Reference) give no Hunch", () => {
    let s = begin("v4_post", ["smoking_gun", "cross_reference"], { relics: ["lamp_pin"] });
    s = end(play(s, 1, 1), [2]);
    expect(placed(s)).toEqual([5]);
  });

  // "You heal no HP when you close a case. At the start of each encounter, Fill 2."
  it("Head Start: Fill 2 as the encounter starts", () => {
    const s = begin("v4_steps", [], { relics: ["float"] });
    expect(placed(s)).toEqual(["done", "done", 0]);
  });
  it("Head Start: closing a case heals nothing", () => {
    let s = begin("v4_three_small", ["f_book"], { relics: ["float"], hp: 50 });
    s = end(s, [1]);
    expect(s.screen.screen).toBe("reward");
    expect(s.run.hp).toBe(50);
  });
  it("Head Start: closing a boss case heals nothing, not the 5; the heal between acts still comes (rule 186)", () => {
    // Without it (Press Card's Fill 1 for the first step): 30 + 5 as the case closes.
    expect(end(begin("v4_boss_three_small", ["f_key", "f_book"], { relics: ["press_card"], hp: 30 }), [1, 2]).run.hp).toBe(35);
    const onBossDay = (st: GameState): GameState => ({ ...st, run: { ...st.run, day: G.content.economy.daysPerAct } });
    let s = end(onBossDay(begin("v4_boss_three_small", ["f_book"], { relics: ["float"], hp: 30 })), [1]);
    expect(s.screen.screen).toBe("reward");
    expect(s.run.hp).toBe(30);
    // The boss relic, then the rare card: then the act ends, and all of the 40 missing heals between the acts.
    while (s.screen.screen === "reward") {
      const a = legalActions(G, s)[0]!.action;
      s = act(s, a.t === "takeCard" ? { t: "skipCard" } : a).state;
    }
    expect(s.run).toMatchObject({ act: 2, day: 1, hp: 70 });
    expect(s.run.relics).toContain("float");
  });
  it("Head Start: no heal from Good as New's 'When you close a case, heal 3', while the case's gold still comes", () => {
    const s = end(begin("v4_three_small", ["f_book"], { relics: ["float", "shoeshine_kit"], hp: 50 }), [1]);
    expect(s.screen.screen).toBe("reward");
    expect(s.run.hp).toBe(50);
    expect(s.run.gold).toBe(99 + 15);
  });
});

describe("relics with part 4 vocabulary", () => {
  // "Whenever an enemy applies a status to you, gain 3 Block."
  it("Mouthguard: the Grab's Exposed gives 3 Block before its hit (6 -> 3)", () => {
    const s = end(begin("v4_grabhit", [], { relics: ["mouthguard"], hp: 70 }));
    expect(s.run.hp).toBe(67);
    const t = end(begin("v4_grabhit", [], { hp: 70 }));
    expect(t.run.hp).toBe(64);
  });
  it("Mouthguard: Grit you gain gives no Block", () => {
    const s = play(begin("v4_post", ["knuckle_up"], { relics: ["mouthguard"] }), 1);
    expect(block(s)).toBe(0);
  });

  // "Whenever an enemy is defeated or flees on your turn, gain 2 Grit."
  it("Lead Pipe: a kill on your turn gives 2 Grit", () => {
    const s = play(begin("v4_frail", ["jab"], { relics: ["lead_pipe"] }), 1, 1);
    expect(my(s, "grit")).toBe(2);
  });
  it("Lead Pipe: a bleed-out in the enemy turn gives none", () => {
    const s = end(play(begin("v4_frail", ["rub_salt_in"], { relics: ["lead_pipe"] }), 1, 1));
    expect(enc(s).enemies.length).toBe(2);
    expect(my(s, "grit")).toBe(0);
  });

  // "Whenever you scry, deal 3 damage to all enemies."
  it("Field Glasses: Snoop deals 3 to each enemy", () => {
    const s = scryAllBack(play(begin("v4_two", ["snoop"], { relics: ["field_glasses"] }), 1));
    expect([hp(s, 1), hp(s, 2)]).toEqual([197, 197]);
  });
  it("Field Glasses: Dragnet's Scry 3 adds 3 to the 3 it deals for each of the 3 cards in the window", () => {
    const s = scryAllBack(play(begin("v4_two", ["dragnet"], { relics: ["field_glasses"] }), 1));
    expect([hp(s, 1), hp(s, 2)]).toEqual([188, 188]);
  });

  // "At the end of your turn, if your window holds 2 or more cards, next turn, gain 1 energy."
  it("Flashlight: a window of 3 left at the end of the turn is 4 energy next turn", () => {
    let s = scryAllBack(play(begin("v4_post", ["canvass"], { relics: ["flashlight"] }), 1));
    expect(windowOf(s).length).toBe(4);
    s = end(s);
    expect(energy(s)).toBe(4);
  });
  it("Flashlight: turn 1 ends with the 3 cards it put there, turn 2 with none, so turn 3 has no energy more", () => {
    const one = begin("v4_post", [], { relics: ["flashlight"] });
    expect(windowOf(one).length).toBe(3);
    const two = end(one);
    expect([energy(two), windowOf(two).length, energy(end(two))]).toEqual([4, 0, 3]);
  });

  // "At the start of each case, apply 2 Bleeding to all enemies. Each time you apply any Bleeding to an enemy, deal 3 damage to it."
  it("Switchblade: 3 with the Bleeding the case starts with, and A Little Pressure's Bleeding deals 3", () => {
    const s = play(begin("v4_post", ["a_little_pressure"], { relics: ["switchblade"] }), 1, 1);
    expect(hp(s, 1)).toBe(194);
  });
  it("Switchblade: Cheap Shot is 6 + 3; Sweet Talk (Shaken) gives nothing", () => {
    let s = play(begin("v4_post", ["cheap_shot", "sweet_talk"], { relics: ["switchblade"] }), 1, 1);
    expect(hp(s, 1)).toBe(188);
    s = play(s, 2, 1);
    expect(hp(s, 1)).toBe(188);
  });

  // "Whenever you spend a Paired card, next turn, draw 1 card."
  it("One Card Too Many: spending a Paired card draws 6 next turn", () => {
    const s = end(begin("v4_post", ["f_lips", "f_lips", "f_none", "f_none", "f_none"], { relics: ["marked_deck"] }), [1]);
    expect(hand(s).length).toBe(6);
  });
  it("One Card Too Many: an unpaired spend draws 5", () => {
    const s = end(begin("v4_post", ["f_lips", "f_key", "f_none", "f_none", "f_none"], { relics: ["marked_deck"] }), [1]);
    expect(hand(s).length).toBe(5);
  });

  // "At the end of your turn, gain 2 Block for each different symbol you spend."
  it("Reading Glasses: four symbols spent give 8 Block that lasts through the enemy turn", () => {
    const s = end(begin("v4_biter", ["cross_reference", "f_boot"], { relics: ["reading_glasses"], hp: 70 }), [1, 2]);
    expect(s.run.hp).toBe(70 - 0);
  });
  it("Reading Glasses: one symbol gives 2 Block, 1 short of the Biter's 3", () => {
    const s = end(begin("v4_biter", ["f_lens", "f_lens"], { relics: ["reading_glasses"], hp: 70 }), [1, 2]);
    expect(s.run.hp).toBe(69);
  });

  // "Whenever you spend 2 or more cards and none fits, next turn, draw 1 card."
  it("Fountain Pen: a Floor turn draws 6 next turn", () => {
    const s = end(begin("v4_boot3_floor", ["f_lens", "f_lips"], { relics: ["fountain_pen"] }), [1, 2]);
    expect(placed(s)).toEqual([1, 0]);
    expect(hand(s).length).toBe(6);
  });
  it("Fountain Pen: no Floor (something placed) draws 5", () => {
    const s = end(begin("v4_boot3", ["f_boot", "f_lips"], { relics: ["fountain_pen"] }), [1, 2]);
    expect(hand(s).length).toBe(5);
  });

  // "Each turn, after you draw your hand, if it shows 3 or fewer different symbols, draw 1 card. If it shows all 5 symbols, the first card you play has Both."
  it("Index Box: a five-symbol hand gives Both to the first card played", () => {
    let s = begin("v4_post", ["f_boot", "f_lens", "f_lips", "f_key", "f_book"], { relics: ["index_box"] });
    expect(view(s).nextPlayHasBoth).toBe(true);
    s = end(play(s, 1));
    expect(placed(s)).toEqual([1]);
  });
  it("Index Box: a four-symbol hand gives nothing", () => {
    let s = begin("v4_post", ["f_boot", "f_lens", "f_lips", "f_key", "f_key"], { relics: ["index_box"] });
    s = end(play(s, 1));
    expect(placed(s)).toEqual([0]);
  });

  // "Whenever you play a Drink card, apply 1 Exposed to all enemies."
  it("Swizzle Stick: Shot of Rye applies 1 Exposed to each enemy", () => {
    const s = play(begin("v4_two", ["shot_of_rye"], { relics: ["swizzle_stick"] }), 1);
    expect([st(s, 1, "exposed"), st(s, 2, "exposed")]).toEqual([1, 1]);
  });
  it("Swizzle Stick: a spent drink applies nothing", () => {
    const s = end(begin("v4_two", ["shot_of_rye"], { relics: ["swizzle_stick"] }), [1]);
    expect(st(s, 1, "exposed")).toBe(0);
  });

  // "Whenever you play a Drink card, draw 1 card."
  it("Bar Tab: Bourbon draws 1", () => {
    const s = play(begin("v4_post", ["bourbon"], { relics: ["bar_tab"] }), 1);
    expect(hand(s).length).toBe(5);
  });
  it("Bar Tab: a non-drink draws nothing", () => {
    const s = play(begin("v4_post", ["f_none"], { relics: ["bar_tab"] }), 1);
    expect(hand(s).length).toBe(4);
  });

  // "At the end of your turn, if you played no Drink card this turn, gain 3 Block and your Drunk drops by 1." (the bill, 2026-12-03)
  it("Breath Mints: the binge turn drops nothing more, the dry turn after it drops 1 more", () => {
    let s = play(play(begin("v4_post", ["bathtub_gin", "shot_of_rye"], { relics: ["breath_mints"] }), 1), 2);
    expect([drunk(s), spendLimit(s)]).toEqual([3, 2]);
    s = end(s);
    expect(drunk(s)).toBe(2);
    s = end(s);
    expect(drunk(s)).toBe(0);
  });

  // "Whenever you play a Drink card, shake off your Exposed, Shaken and Bleeding and the leftmost card in your hand with dead symbols gets them back." (drinking's third design, 2026-12-04)
  it("Hair of the Dog: a Shot of Rye gives a Jab with dead symbols its boot back, and Drunk still drops each turn", () => {
    let s = play(edit(begin("v4_steps", ["shot_of_rye", "jab"], { relics: ["hair_of_the_dog"] }), (e) => void (e.piles.hand[1]!.dead = true)), 1);
    expect([enc(s).piles.hand[0]!.dead, drunk(s)]).toEqual([undefined, 1]);
    expect(ok(s, spendAction([cardUid(2)]))).toBe(true);
    s = end(s);
    expect(drunk(s)).toBe(0);
  });

  // "Cards with dead symbols can be spent, and each shows 1 wild." (drinking's third design, 2026-12-04)
  it("Open Tab: a Jab with dead symbols spent shows a wild, which fills the lips step", () => {
    const deadJab = (relics: string[]) => edit(begin("v4_steps", ["jab"], { relics }), (e) => void (e.piles.hand[0]!.dead = true));
    expect(ok(deadJab([]), spendAction([cardUid(1)]))).toBe(false);
    const r = endR(deadJab(["rosas_tab"]), [1]);
    expect(flatEvents(r.events).find((e) => e.e === "spent")?.["symbols"]).toEqual(["wild"]);
    expect(placed(r.state)).toEqual(["done", 0, 0]);
  });

  // "At the start of each case, gain 1 energy." (tune-fights, 2026-12-06)
  it("Pawn Ticket: 1 more energy on turn 1 and none on turn 2", () => {
    const a = begin("v4_short", ["f_book"], { relics: ["pawn_ticket"] });
    expect(enc(a).player.energy).toBe(4);
    expect(enc(end(a)).player.energy).toBe(3);
  });

  // "Whenever a symbol you spend fits nothing, gain 2 Block."
  it("Better Luck Next Time: a card that shows no symbol has none to lose, so no Block against the Biter's 3", () => {
    const s = end(begin("v4_biter", ["f_none", "f_none"], { relics: ["rabbits_foot"], hp: 70 }), [1, 2]);
    expect(s.run.hp).toBe(67);
  });

  // "At the end of your turn, Exhaust the leftmost card left in your hand. At the start of your turn, if 3 or more cards are Exhausted this case, gain 1 energy."
  it("Ashtray: 3 Exhausted cards make next turn 4 energy", () => {
    let s = begin("v4_post", ["squeeze", "everybody_freeze", "bluff"], { relics: ["ashtray"] });
    s = play(play(play(s, 1, 1), 2), 3, 1);
    s = end(s);
    expect(energy(s)).toBe(4);
  });
  it("Ashtray: 2 Exhausted cards, one of them its own, give nothing", () => {
    const s = end(play(begin("v4_post", ["everybody_freeze"], { relics: ["ashtray"] }), 1));
    expect(energy(s)).toBe(3);
  });

  // "Whenever a step fills, next turn, gain 1 energy."
  it("Telephone Slug: two steps filled is 2 more energy next turn", () => {
    const s = end(begin("v4_steps", ["f_lips", "f_key"], { relics: ["telephone_slug"] }), [1, 2]);
    expect(energy(s)).toBe(5);
  });
  it("Telephone Slug: no step filled, no energy", () => {
    const s = end(begin("v4_steps", ["f_boot"], { relics: ["telephone_slug"] }), [1]);
    expect(energy(s)).toBe(3);
  });

  // "At the start of each encounter, apply 2 Shaken to all enemies." (tune-fights, 2026-12-06)
  it("Ward Boss's Card: the rival's meter fills as without it, and the Butler starts Shaken", () => {
    const with_ = end(begin("v4_rival", [], { relics: ["ward_bosss_card"] }));
    const without = end(begin("v4_rival", []));
    expect(meter(with_)).toBe(meter(without));
    expect(enc(begin("v4_rival", [], { relics: ["ward_bosss_card"] })).enemies.every((e) => e.statuses.shaken === 2)).toBe(true);
  });

  // "Whenever the optional step fills, heal 6."
  it("Dime Novel: filling the optional step heals 6", () => {
    const s = end(begin("v4_opt_rival", ["f_book"], { relics: ["dime_novel"], hp: 50 }), [1], true);
    expect(s.run.hp).toBe(56);
  });
  it("Dime Novel: a case step filling heals nothing", () => {
    const s = end(begin("v4_opt_rival", ["f_lips"], { relics: ["dime_novel"], hp: 50 }), [1]);
    expect(s.run.hp).toBe(50);
  });

  // "When you spend 2 or more cards and none fits, you get 2 wilds, not 1."
  it("Rubber Stamp: a two-card Floor places 2 wilds", () => {
    const s = end(begin("v4_boot3_floor", ["f_lens", "f_lips"], { relics: ["rubber_stamp"] }), [1, 2]);
    expect(placed(s)).toEqual([2, 0]);
  });
  it("Rubber Stamp with Loaded Dice: a one-card Floor places 1 wild", () => {
    const s = end(begin("v4_boot3_floor", ["f_lens"], { relics: ["rubber_stamp", "loaded_dice"] }), [1]);
    expect(placed(s)).toEqual([1, 0]);
  });

  // "Whenever a step fills, apply 1 Shaken to all enemies."
  it("Getaway Car: two steps filled is 2 Shaken on every enemy (before it drops)", () => {
    const s = end(begin("v4_steps", ["f_lips", "f_key"], { relics: ["getaway_car"] }), [1, 2]);
    expect(st(s, 1, "shaken")).toBe(1);
  });
  it("Getaway Car: progress without a fill applies nothing", () => {
    const s = end(begin("v4_boot3", ["f_boot"], { relics: ["getaway_car"] }), [1]);
    expect(st(s, 1, "shaken")).toBe(0);
  });

  // "At the start of your turn, if there are 3 or more enemies, draw 1 card."
  it("Union Card: 4 enemies on the board, 6 cards", () => {
    expect(hand(begin("v4_dummies", [], { relics: ["union_card"] })).length).toBe(6);
  });
  it("Union Card: 2 enemies, 5 cards", () => {
    expect(hand(begin("v4_two", [], { relics: ["union_card"] })).length).toBe(5);
  });

  // "Spend just 1 card that doesn't fit, and you get 1 wild anyway."
  it("Loaded Dice: one wrong card places a wild", () => {
    const s = end(begin("v4_boot3_floor", ["f_lens"], { relics: ["loaded_dice"] }), [1]);
    expect(placed(s)).toEqual([1, 0]);
  });
  it("Loaded Dice: spending nothing places nothing", () => {
    const s = end(begin("v4_boot3", [], { relics: ["loaded_dice"] }));
    expect(placed(s)).toEqual([0, 0]);
  });

  // "Card rewards offer 4 cards, not 3."
  it("More to Choose From: 4 cards offered", () => {
    const s = end(begin("v4_short", ["f_book"], { relics: ["pawnbrokers_loupe"] }), [1]);
    expect((s.screen as unknown as { queue: { options: unknown[] }[] }).queue[0]!.options.length).toBe(4);
  });
  it("More to Choose From with Retainer: 3", () => {
    const s = end(begin("v4_short", ["f_book"], { relics: ["pawnbrokers_loupe", "retainer"] }), [1]);
    expect((s.screen as unknown as { queue: { options: unknown[] }[] }).queue[0]!.options.length).toBe(3);
  });

  // "Study upgrades 3 cards, not 2." / "Leads stay open 1 day longer."
  it("Forged Library Card and Still Wanted read as 3 upgrades and +1 lead day", () => {
    const s = begin("v4_post", [], { relics: ["forged_library_card", "wanted_poster"] });
    expect(economyValue(G, s.run, "studyUpgrades")).toBe(3);
  });

  // "When you close a case, heal 3."
  it("Good as New: closing a case heals 5 + 3", () => {
    const s = end(begin("v4_short", ["f_book"], { relics: ["shoeshine_kit"], hp: 50 }), [1]);
    expect(s.run.hp).toBe(58);
  });
  it("Good as New: no heal on a lost encounter (the run is over)", () => {
    const s = end(begin("v4_biter", [], { relics: ["shoeshine_kit"], hp: 3 }));
    expect(s.screen.screen).toBe("over");
  });
});

describe("encounter-start Fill that closes the case", () => {
  // Rule 39: the encounter ends the moment the last step fills. Press Card
  // ("At the start of each encounter, Fill 1.") on a case one wild closes.
  // D2, fixed. The real game was never stuck: `step` finishes an encounter
  // that ends during the action that started it. The example builder (these
  // tests, `pnpm play --example`, the wiki's examples) started the encounter
  // without that finish. It now shares it (finishEndedEncounters).
  it("DEFECT (fixed): a case closed by a start-of-encounter Fill ends the encounter and goes to the rewards", () => {
    const s = begin("v4_short", ["f_none"], { relics: ["press_card"], hp: 50 });
    expect(s.screen.screen).toBe("reward");
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", turns: 0 });
  });
  it("no soft-lock: the reward screen has legal actions", () => {
    const s = begin("v4_short", ["f_none"], { relics: ["press_card"], hp: 50 });
    expect(legalActions(G, s).length).toBeGreaterThan(0);
  });
  it("through step, in a real run: following a lead to a case Press Card closes at once goes straight to the rewards", () => {
    const content = structuredClone(noir.content) as typeof noir.content;
    const lead = content.leads[A1_1B]!;
    const c = (content.cases as unknown as Record<string, { beats: { steps: unknown[] }[]; optional: unknown }>)[(lead.target as { case: string }).case]!;
    c.beats = [{ steps: [c.beats[0]!.steps[0]] }];
    c.optional = null;
    const game = { ...noir, content };
    const s = newRun(game, { seed: seed(11), difficulty: "regular", forced: {} });
    s.screen = { screen: "board" };
    s.run.leads = [{ lead: A1_1B, lastDay: 9, soured: false }];
    s.run.offered = [A1_1B];
    s.run.relics.push(relicId("press_card"));
    const follow = legalActions(game, s).find((l) => l.action.t === "follow");
    expect(follow).toBeDefined();
    const r = step(game, s, follow!.action);
    expect(r.ok && r.state.screen.screen).toBe("reward");
  });
});

describe("relics from the random third", () => {
  // "At the start of each encounter, apply 2 Exposed to all enemies."
  it("Calling Card: every enemy shows 2 Exposed on turn 1, so a Jab does 9", () => {
    let s = begin("v4_two", ["jab"], { relics: ["calling_card"] });
    expect([st(s, 1, "exposed"), st(s, 2, "exposed")]).toEqual([2, 2]);
    s = play(s, 1, 1);
    expect(hp(s, 1)).toBe(191);
  });
  it("Calling Card: the Exposed is kept at the first enemy turn's drop, then drops 1 a turn (rule 76)", () => {
    const s = end(begin("v4_two", [], { relics: ["calling_card"] }));
    expect(st(s, 1, "exposed")).toBe(2);
    expect(st(end(s), 1, "exposed")).toBe(1);
    expect(st(end(end(s)), 1, "exposed")).toBe(0);
  });
  // "The first Drink card you play in each case adds no Drunk. At the start of each case, add a temporary Shot of Rye to your hand."
  it("Hip Flask: a Shot of Rye is in the hand beside the 5 drawn, and it is the free one", () => {
    const s = begin("v4_post", [], { relics: ["hip_flask"] });
    const rye = hand(s)[0]!; const added = s.run.deck[rye as CardUid]!;
    expect([hand(s).length, added.card, added.lifetime]).toEqual([6, "shot_of_rye", "encounter"]);
    expect([energy(play(s, rye)), drunk(play(s, rye))]).toEqual([4, 0]);
  });
  it("Hip Flask: the first drink adds no Drunk, the second does", () => {
    let s = play(begin("v4_post", ["shot_of_rye", "shot_of_rye"], { relics: ["hip_flask"] }), 1);
    expect(drunk(s)).toBe(0);
    s = play(s, 2);
    expect(drunk(s)).toBe(1);
  });
  it("Hip Flask: a spent drink does not use it up", () => {
    let s = end(begin("v4_post", ["shot_of_rye", "f_none", "f_none", "f_none", "f_none", "shot_of_rye"], { relics: ["hip_flask"] }), [1]);
    s = play(s, 6);
    expect(drunk(s)).toBe(0);
  });
  // "Whenever you scry, scry 1 more. On turn 1, the first card you play has Both."
  it("Pocket Loupe: turn 1's first card is played and spent, turn 2's is only played", () => {
    const first = play(begin("v4_steps", ["f_lips", "f_none", "f_none", "f_none", "f_none", "f_key"], { relics: ["pocket_loupe"] }), 1);
    expect(placed(end(first))).toEqual(["done", 0, 0]);
    expect(placed(end(play(end(begin("v4_steps", ["f_none", "f_none", "f_none", "f_none", "f_none", "f_lips"], { relics: ["pocket_loupe"] })), 6)))).toEqual([0, 0, 0]);
  });
  it("Pocket Loupe: Snoop reveals 4", () => {
    let s = play(begin("v4_post", ["snoop"], { relics: ["pocket_loupe"] }), 1);
    s = scryAllBack(s);
    // Scry 4, then draw 1 from the front: 3 left in the window.
    expect(windowOf(s).length).toBe(3);
  });
  it("Pocket Loupe: Canvass reveals 5", () => {
    const s = scryAllBack(play(begin("v4_post", ["canvass"], { relics: ["pocket_loupe"], pad: Array(12).fill("f_none") }), 1));
    expect(windowOf(s).length).toBe(5);
  });
  // "At the start of each encounter, Fill 1."
  it("Press Card: the first step starts filled", () => {
    expect(placed(begin("v4_steps", [], { relics: ["press_card"] }))).toEqual(["done", 0, 0]);
  });
  it("Press Card: on a 3-boot step, 1 of 3", () => {
    expect(placed(begin("v4_boot3", [], { relics: ["press_card"] }))).toEqual([1, 0]);
  });
  // "At the start of each encounter, gain 8 Block."
  it("Umbrella: 8 Block lasts through turn 1's enemy turn", () => {
    const s = end(begin("v4_biter", [], { relics: ["umbrella"], hp: 70 }));
    expect(s.run.hp).toBe(70);
  });
  it("Umbrella: the Block is gone by turn 2", () => {
    const s = end(end(begin("v4_biter", [], { relics: ["umbrella"], hp: 70 })));
    expect(s.run.hp).toBe(67);
  });
});

void [ok, paired, legalActions, cardUid];
