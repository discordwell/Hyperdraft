// The expert opens the beat it can win (Her Mark 5, Act 3; the read's defect 3). It held back the step whose fill brings
// harder foes and farmed what came back instead: in the Ashworth House it left the rite one step short so Ashworth never
// came through the glass, and rule 182's returns passed the case (24 of 45 houses); at Ashworth's Mirrors it kept a lens
// back because each fill sent the Faceless Guests off and brought two fresh ones, and stalled at the 100-turn cut. Two
// causes in the leaf: a beat's onOpen arrivals were not on the track (eval.ts, as a step's onFill arrivals are), so the
// fill that opens the glass read as Ashworth's 286 HP lost; and a filled step was worth 14 HP, under what a turn of Grit
// gained on what comes back is worth. The boards are two logged runs' (the reference on Hard, dev seeds 1000297 and
// 1000143 at 432a3185b), dealt again from their builds.

import { describe, expect, it } from "vitest";
import type { GameState, KitPiece } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { applyOverrides, fightState, loadGame, makeBot, NOIR, parseFlags, publicModel } from "../src/index.ts";

const deckOf = (cards: readonly (readonly [string, boolean, number])[]) => cards.flatMap(([card, upgraded, n]) => Array.from({ length: n }, () => ({ card, upgraded })));
const piece = (kind: KitPiece["kind"], name: string, from: string, elite: boolean): KitPiece => ({ kind, name, from, elite }) as KitPiece;

/**
 * Dev seed 1000297's Ashworth House: the expert stood at the rite's last step to the 100-turn cut (Grit 392, 34 returns).
 * Dealt at full health (the logged board came in at 27): since the glass cuts (4 Bleeding a reach, Her Mark 5), 27 HP is
 * a deck the house may kill, and this test reads the player's choice, not the glass's toll.
 */
const HOUSE = {
  seed: 1000297, caseId: "the_ashworth_house_bell_candle_chant", day: 11, hp: 70,
  relics: ["bar_tab", "lamp_pin", "switchblade", "violin_case", "umbrella", "flashlight", "field_glasses", "hair_of_the_dog"],
  flags: ["letter_burned", "word_out", "ragman_paying", "sal_page", "walt_home", "special_police", "survey_read", "coyle_pages", "strike_broken", "lapel_lamp", "league_knows", "tenants_out", "joe_named"],
  kit: [piece("bell", "A service bell", "ashworths_mirrors", true), piece("candle", "A black candle", "every_death_in_harrow", true), piece("chant", "The choir's hymn", "the_athenaeum_choir", true), piece("book", "The Trust's books", "the_reading_room", false)],
  deck: deckOf([
    ["jab", false, 2], ["duck", true, 2], ["rough_up", true, 1], ["snoop", false, 1], ["sweet_talk", false, 1], ["case_file", true, 1], ["gumshoe", true, 1], ["hangover", false, 1],
    ["jimmy", false, 3], ["inside_man", true, 2], ["cheap_shot", true, 2], ["sleeve_card", false, 1], ["make_the_connection", true, 1], ["bluff", false, 2], ["loose_thread", false, 1],
    ["crime_scene", false, 2], ["crowd_control", false, 1], ["cross_reference", true, 1], ["marked_bill", false, 1], ["fire_escape", true, 1], ["rainy_day_fund", true, 1], ["theory", false, 1],
    ["lateral_thinking", true, 1], ["absinthe", true, 2], ["chalked_palm", false, 4], ["stakeout", false, 1], ["flurry", true, 1], ["bad_temper", true, 1], ["on_the_payroll", true, 1],
    ["the_long_con", true, 1], ["low_blow", true, 1],
  ]),
};

/** Dev seed 1000143's Ashworth's Mirrors: the expert farmed the returning Guests to Grit 539 and passed it on turn 56. */
const MIRRORS = {
  seed: 1000143, caseId: "ashworths_mirrors", day: 6, hp: 68,
  relics: ["forged_warrant", "umbrella", "violin_case", "matchbook", "ward_bosss_card", "lamp_pin", "switchblade"],
  flags: ["mark_copied", "word_out", "fire_unanswered", "ragman_paying", "letter_burned", "sal_page", "payroll_figure", "special_police", "walt_home", "survey_read", "strike_broken", "coyle_pages", "lapel_lamp", "joe_put_down", "league_knows"],
  kit: [piece("chalk", "A mark in the notebook", "carried", false), piece("candle", "A lamplighter's taper", "the_lamplighters_round", false)],
  deck: deckOf([
    ["airtight_case", false, 2], ["applejack", false, 3], ["bad_temper", true, 2], ["bar_brawl", true, 1], ["bluff", false, 3], ["case_file", true, 1], ["chalked_palm", false, 2], ["cheap_shot", true, 2],
    ["cross_reference", true, 1], ["duck", true, 2], ["everybody_freeze", false, 1], ["filing_system", false, 1], ["flurry", false, 1], ["gumshoe", true, 1], ["hangover", false, 1], ["jab", false, 2],
    ["mean_drunk", true, 1], ["rough_up", true, 1], ["sacramental_wine", false, 1], ["shot_of_rye", false, 1], ["sleeve_card", true, 1], ["snoop", false, 1], ["spit_on_your_hands", false, 1],
    ["sucker_punch", false, 1], ["sweet_talk", false, 1], ["the_long_con", false, 1], ["walk_it_off", false, 1],
  ]),
};

/**
 * Run seed 1000052's Ashworth's Mirrors on Regular (dev 7): the board harness unit HT read as a fight that cannot end
 * (notes/harness-HT-check.md, item 2), Graves down, the Guests coming back at Grit 798; still cut at turn 101 at 432a3185b.
 */
const GRAVES_REGULAR = {
  seed: 1000052, caseId: "ashworths_mirrors", day: 6, hp: 69, difficulty: "regular" as const,
  relics: ["bellboys_tip", "lamp_pin", "brass_knuckles", "ashtray", "gin_mill", "matchbook"],
  flags: ["word_out", "letter_burned", "sal_page", "ragman_paying", "tuesday_taught", "survey_read", "walt_home", "special_police", "plates_read", "coyle_pages", "strike_broken", "lapel_lamp", "league_knows"],
  kit: [piece("chalk", "Tuesday's mark", "carried", false), piece("candle", "A tallow candle", "rats_in_the_coal_cellar_act3", false)],
  deck: deckOf([
    ["applejack", true, 1], ["bad_temper", true, 2], ["bluff", false, 1], ["case_file", true, 1], ["cheap_shot", true, 1], ["crime_scene", false, 1], ["duck", true, 2], ["everybody_freeze", false, 1],
    ["fire_escape", true, 2], ["flurry", true, 1], ["get_under_his_skin", false, 1], ["gumshoe", true, 1], ["inside_man", false, 1], ["inside_man", true, 2], ["iron_jaw", false, 1], ["jab", false, 2],
    ["jimmy", true, 1], ["low_blow", true, 1], ["on_the_payroll", false, 1], ["pick_the_lock", false, 1], ["rough_up", true, 1], ["sacramental_wine", false, 1], ["shot_of_rye", false, 1], ["snoop", false, 1],
    ["spit_on_your_hands", false, 1], ["sweet_talk", false, 1], ["the_long_con", false, 2], ["walk_it_off", true, 1],
  ]),
};

type Board = (typeof HOUSE | typeof MIRRORS) & { readonly difficulty?: "regular" | "hard" };

/** The expert plays the board's fight (dealt on `seed`, on Hard unless the board says) to its end or to turn 40; how it ended and when. */
async function play(b: Board, seed: number): Promise<{ readonly way: string | null; readonly turns: number; readonly came: number; readonly opened: number | null }> {
  const difficulty = b.difficulty ?? "hard";
  const flags = parseFlags(["--skill", "expert", ...(difficulty === "hard" ? ["--hard"] : [])]);
  const game = applyOverrides(await loadGame(NOIR), flags.overrides);
  const bot = makeBot(game, flags.spec);
  let s: GameState = fightState(game, { seed, difficulty, build: { deck: b.deck, relics: b.relics }, hp: b.hp, day: b.day, act: 3, kit: b.kit, flags: b.flags, caseId: b.caseId });
  let turn = 0;
  let came = 0;
  // The turn the case's first beat filled (for the house: the rite done and the glass opened, Ashworth through it).
  let opened: number | null = null;
  for (let i = 0; i < 8000 && s.screen.screen === "encounter"; i++) {
    const enc = s.screen.enc;
    turn = enc.turn;
    came = enc.waves[enc.waves.length - 1]?.came ?? 0;
    if (opened === null && enc.progress.beats[0]!.steps.every((x) => x.filled)) opened = turn;
    if (turn > 40) break;
    const d = bot.decide(observe(game, s), publicModel(game, s));
    const r = step(game, s, legalAction(game, s, d.key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    s = r.state;
  }
  return { way: s.screen.screen === "encounter" ? null : s.screen.screen === "over" && s.screen.result === "lost" ? "lost" : (s.run.lastEncounter?.way ?? null), turns: s.run.lastEncounter?.turns ?? turn, came, opened };
}

describe("the expert opens the beat it can win (Her Mark 5, Act 3)", () => {
  it("in the Ashworth House it finishes the rite and brings Ashworth through the glass, and the fight ends, never passed by returns", async () => {
    for (const seed of [HOUSE.seed, HOUSE.seed + 1]) {
      const r = await play(HOUSE, seed);
      expect(r.opened).not.toBeNull();
      expect(r.opened!).toBeLessThanOrEqual(10);
      // Won or lost (the glass's Bleeding kills some decks, this one on the second deal), but over, and never by returns.
      expect(["cracked", "lost"]).toContain(r.way);
      expect(r.turns).toBeLessThanOrEqual(20);
    }
  }, 1_800_000);

  it("at Ashworth's Mirrors it fills the steps and breaks the mirror, not farm the Guests that come back", async () => {
    for (const seed of [MIRRORS.seed, MIRRORS.seed + 1]) {
      const r = await play(MIRRORS, seed);
      expect(r.way).toBe("cracked");
      expect(r.turns).toBeLessThanOrEqual(15);
    }
  }, 600_000);

  it("Graves's Regular board, the fight harness unit HT read as one nobody could end, ends", async () => {
    const r = await play(GRAVES_REGULAR, GRAVES_REGULAR.seed);
    expect(r.way).toBe("cracked");
    expect(r.turns).toBeLessThanOrEqual(15);
  }, 600_000);
});
