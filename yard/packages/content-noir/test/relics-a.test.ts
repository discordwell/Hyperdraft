// Bible part 4 sections 8.1 and 8.2: the archetype and drinking relics, each
// played through the real noir rules and the real `step` in a small hand-built
// state. Every conditional relic has a test for each branch. The cards, cases
// and enemies come from the vocabulary fixtures (verify/vocab-content.ts).

import { noirWords } from "../src/words.ts";
import { describe, expect, it } from "vitest";
import type { CardDef, Content, Effect, Game, GameState, RelicDef } from "@yard/core";
import { cardUid, indexById, loopsIn, observe, opsIn as opsOf, OPS_ALLOWED_IN, relicText, spendAction, triggerFeedsItself } from "@yard/core";
import { archetypeRelics } from "../src/relics/archetype.ts";
import { drinkingRelics } from "../src/relics/drinking.ts";
import { act, accepted, notSample, caseShape, edit, enc, end, flatEvents, play, scryKeep, scryKeepAll, scryShows, setHand, start } from "./verify/helpers.ts";
import { vocabGame } from "./verify/vocab-content.ts";

/** This file's relics; part 1's samples are checked in content-plan.test.ts. */
const mine = [...archetypeRelics, ...drinkingRelics].filter(notSample);

const G: Game = {
  content: { ...vocabGame.content, relics: indexById([...Object.values(vocabGame.content.relics).filter((r) => !mine.some((m) => m.id === r.id)), ...mine]) },
  rules: vocabGame.rules,
  // The game's own words, as its relics print them (a flee counts as a defeat, Words.defeated).
  words: noirWords,
};

/** The listed cards on top, then plain books: 11 cards or more, so uids 1-5 are the first hand and 6-11 are still to draw. */
const pad: string[] = Array.from({ length: 11 }, () => "x_book");
const begin = (c: string, first: string[], relics: string[] = []): GameState =>
  start(G, { case: c, deck: [...first, ...pad].slice(0, Math.max(first.length, 5) + 6), relics });

const endTurn = (s: GameState, spend: number[] = []) => act(G, s, spendAction(spend.map(cardUid)));
const blockGained = (events: ReturnType<typeof endTurn>["events"]) =>
  flatEvents(events).filter((e) => e.e === "block" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0).map((e) => e["delta"]);
const hp = (s: GameState) => enc(s).enemies.map((e) => e.hp);
const handUids = (s: GameState) => enc(s).piles.hand.map((h) => h.uid);
const spendLimit = (s: GameState) => {
  const v = observe(G, s).screen;
  if (v.view !== "encounter") throw new Error("not in an encounter");
  return v.spendLimit;
};
const withDrunk = (s: GameState, drunk: number) => edit(s, (c) => void (enc(c).player.drunk = drunk));
/** Rule 167 by hand: these hand cards (by place) are marked to miss this turn. */
const missAt = (s: GameState, ...at: number[]) => edit(s, (c) => void at.forEach((i) => (enc(c).piles.hand[i]!.miss = true)));
/** Rule 168 by hand: these hand cards (by place) have dead symbols this turn. */
const deadAt = (s: GameState, ...at: number[]) => edit(s, (c) => void at.forEach((i) => (enc(c).piles.hand[i]!.dead = true)));
/** Rule 172: the Drunk the next turn reads and the turn after it if you end your turn now (null when none is shown). */
const nextDrunk = (s: GameState) => {
  const v = observe(G, s).screen;
  if (v.view !== "encounter") throw new Error("not in an encounter");
  return { drunk: v.drinking.next?.drunk ?? null, then: v.drinking.next?.then.drunk ?? null };
};
const withWindow = (s: GameState, uids: number[]) =>
  edit(s, (c) => {
    const p = enc(c).piles;
    p.unseen = p.unseen.filter((u) => !uids.includes(u));
    p.window = uids.map(cardUid);
  });
/** Stacks of a status put on each enemy in these events, by the enemy's uid (1-based place), 0 where none. */
const applied = (events: ReturnType<typeof endTurn>["events"], status: string, enemies = 3) =>
  Array.from({ length: enemies }, (_, i) =>
    flatEvents(events)
      .filter((e) => e.e === "status" && e["status"] === status && (e["unit"] as { unit: string; uid?: number }).unit === "enemy" && (e["unit"] as { uid: number }).uid === i + 1 && (e["delta"] as number) > 0)
      .reduce((n, e) => n + (e["delta"] as number), 0),
  );
/** The cards the pending scry reveals, 0 with none pending. */
const revealed = (s: GameState) => {
  const p = enc(s).pending?.choice;
  return p?.choice === "scryPlace" ? p.revealed.length : 0;
};

// ---------------------------------------------------------------------------

describe("text: each relic prints part 4's text", () => {
  const designed: Record<string, string> = {
    mouthguard: "Whenever an enemy attacks you, if it gets through your Block, gain 1 Grit. Whenever an enemy applies a status to you, gain 3 Block.",
    lead_pipe: "Whenever an enemy is defeated or flees on your turn, gain 2 Grit.",
    prize_belt: "Whenever an enemy is defeated or flees on your turn, draw 1 card. If your spend limit is 2 or less, your spend limit is 1 higher this turn.",
    field_glasses: "Whenever you scry, deal 3 damage to all enemies.",
    flashlight: "At the start of each case, put the next 3 cards in your window. At the end of your turn, if your window holds 2 or more cards, next turn, gain 1 energy.",
    bellboys_tip: "At the start of each case, draw 2 cards.",
    calling_card: "At the start of each case, apply 2 Exposed to all enemies.",
    switchblade: "At the start of each case, apply 2 Bleeding to all enemies. Each time you apply any Bleeding to an enemy, deal 3 damage to it.",
    forged_warrant: "At the start of each case, make every enemy Hesitate.",
    skeleton_key: "At the start of each case, your spend limit is 2 higher this turn.",
    marked_deck: "Whenever you spend a Paired card, next turn, draw 1 card.",
    sleeve_holdout: "At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand.",
    reading_glasses: "At the end of your turn, gain 2 Block for each different symbol you spend.",
    fountain_pen: "Whenever you spend 2 or more cards and none fits, next turn, draw 1 card.",
    index_box: "Each turn, after you draw your hand, if it shows 3 or fewer different symbols, draw 1 card. If it shows all 5 symbols, the first card you play has Both.",
    swizzle_stick: "Whenever you play a Drink card, apply 1 Exposed to all enemies.",
    bar_tab: "Whenever you play a Drink card, draw 1 card.",
    breath_mints: "At the end of your turn, if you played no Drink card this turn, gain 3 Block and your Drunk drops by 1.",
    hair_of_the_dog: "Whenever you play a Drink card, shake off your Exposed, Shaken and Bleeding and the leftmost card in your hand with dead symbols gets them back.",
    rosas_tab: "Cards with dead symbols can be spent, and each shows 1 wild. At the start of each case, gain 2 energy and your Drunk becomes 4.",
    bootleggers_truck: "At the start of each case, add a temporary Bathtub Gin to your hand. Whenever an Attack card misses, deal 5 damage to all enemies.",
    // The doubled pool (2026-12-19), as the renderer prints it (T4).
    fight_card: "Whenever an enemy is defeated or flees on your turn, apply 2 Exposed to all enemies.",
    steel_toes: "Whenever you spend a boot card, deal 3 damage to all enemies.",
    monocle: "Whenever you spend a lens card, next turn, draw 1 card.",
    range_finder: "Start each case with 1 Grit. Each time you gain any Grit, deal 3 damage to all enemies, plus 2 for each card in your window.",
    party_line: "Whenever you spend a lips card, apply 1 Shaken to all enemies.",
    dossier: "At the start of each case, apply 1 Shaken to all enemies. Each time you apply any Shaken to an enemy, deal 3 damage to it, plus 2 for each card in your window.",
    two_headed_coin: "Whenever a card you draw becomes Paired, apply 1 Bleeding to all enemies.",
    shiner: "Whenever an enemy attacks you, deal 2 damage to it for each health it took.",
    ink_blotter: "At the end of your turn, if you spend 3 or more different symbols, apply 2 Bleeding to all enemies.",
    police_gazette: "At the start of each case, get a Hunch. Whenever you get a Hunch, deal 6 damage to all enemies, plus 4 for each card in your window.",
    shot_glass: "If your Drunk is 2 or more, whenever you scry, scry 2 more. The first time you play a Drink card in each case, draw 2 cards.",
    corner_booth: "Whenever you play a Drink card, scry 2.",
    bar_mirror: "Whenever you play a Drink card, draw 1 card, plus 1 for each card in your window.",
    bar_napkin: "The first time you play a Drink card in each case, Fill 1. Whenever you play a Drink card, if your Drunk is 5 or more, Fill 1.",
    corkscrew: "Whenever you spend a Drink card, next turn, gain 2 energy.",
    smelling_salts: "At the start of turn 3, draw 2 cards and your Drunk becomes 0.",
  };

  it("covers exactly the relics written", () => {
    expect(mine.map((r) => r.id).sort()).toEqual(Object.keys(designed).sort());
  });

  it.each(mine.map((r) => [r.name, r] as [string, RelicDef]))("%s", (_name, def) => {
    expect(relicText({ game: G, combat: null }, def)).toBe(designed[def.id]);
  });

  it("rarities follow sections 8.1 and 8.2", () => {
    expect(Object.fromEntries(mine.map((r) => [r.id, r.rarity]))).toEqual({
      mouthguard: "common", lead_pipe: "uncommon", prize_belt: "rare",
      field_glasses: "common", flashlight: "uncommon", bellboys_tip: "rare",
      calling_card: "common", switchblade: "common", forged_warrant: "rare",
      skeleton_key: "common", marked_deck: "uncommon", sleeve_holdout: "rare",
      reading_glasses: "common", fountain_pen: "common", index_box: "uncommon",
      swizzle_stick: "common", bar_tab: "common", breath_mints: "common",
      hair_of_the_dog: "uncommon", rosas_tab: "uncommon", bootleggers_truck: "rare",
      fight_card: "common", steel_toes: "uncommon", monocle: "common", range_finder: "uncommon",
      party_line: "common", dossier: "uncommon", two_headed_coin: "common", shiner: "uncommon",
      ink_blotter: "common", police_gazette: "rare",
      shot_glass: "common", corner_booth: "uncommon", bar_mirror: "rare", bar_napkin: "uncommon", corkscrew: "uncommon", smelling_salts: "common",
    });
  });
});

describe("lints: passive slot and no trigger loops", () => {
  const opsIn = (effect: Effect): string[] =>
    effect.flatMap((op) => [op.op, ...(op.op === "if" ? [...opsIn(op.then), ...opsIn(op.else)] : op.op === "delay" ? opsIn(op.effect) : [])]);

  it.each(mine.map((r) => [r.name, r] as [string, RelicDef]))("%s", (_name, def) => {
    const allowed: readonly string[] = OPS_ALLOWED_IN.passive;
    for (const t of def.passives.triggers) {
      expect(opsIn(t.effect).filter((op) => !allowed.includes(op))).toEqual([]);
      expect(triggerFeedsItself(t)).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------

describe("Bruiser", () => {
  it("Mouthguard: an enemy's status on you gives 3 Block; your own Grit gives none", () => {
    const s = play(G, begin("x_grab", ["x_knuckle"], ["mouthguard"]), 1);
    expect([enc(s).player.statuses.grit, enc(s).player.block]).toEqual([2, 0]);
    expect(blockGained(endTurn(s).events)).toEqual([3]);
  });

  it("Mouthguard: each enemy's attack that gets through your Block gives 1 Grit; one your Block stops gives none", () => {
    const after = (block: number) => enc(end(G, edit(begin("x_biters", ["x_boot"], ["mouthguard"]), (c) => void (enc(c).player.block = block)))).player.statuses.grit;
    expect([after(0), after(20)]).toEqual([2, 0]);
  });

  it("Lead Pipe: 2 Grit for each enemy defeated on your turn", () => {
    const s = play(G, begin("x_three", ["x_sweep"], ["lead_pipe"]), 1);
    expect(enc(s).enemies).toHaveLength(1);
    expect(enc(s).player.statuses.grit).toBe(4);
  });

  // 2026-12-06, BRIEF 5.10: ruling 13's stop at 4 Grit is gone (no cap kept only for safety; Grit dies with the fight).
  it("Lead Pipe has no top: two kills from 3 Grit make 7", () => {
    const s = play(G, edit(begin("x_three", ["x_sweep"], ["lead_pipe"]), (c) => void (enc(c).player.statuses.grit = 3)), 1);
    expect(enc(s).enemies).toHaveLength(1);
    expect(enc(s).player.statuses.grit).toBe(7);
  });

  it("Lead Pipe: an enemy defeated in the enemy turn gives nothing", () => {
    const s = end(G, play(G, begin("x_frail", ["x_bleed"], ["lead_pipe"]), 1, 1));
    expect(enc(s).enemies).toHaveLength(1);
    expect(enc(s).player.statuses.grit).toBe(0);
  });

  // The maintainer's ruling 13 (2026-12-04): a per-kill relic gets "a cap or a once-a-turn limit in its words".
  it("Prize Belt: a kill raises this turn's spend limit by 1, to 3 at most however many fall, and it is back to 2 next turn", () => {
    let s = play(G, begin("x_three", ["x_sweep", "x_boot", "x_lens", "x_lips", "x_key"], ["prize_belt"]), 1);
    expect(spendLimit(s)).toBe(3);
    expect(accepted(G, s, spendAction([2, 3, 4].map(cardUid)))).toBe(true);
    expect(accepted(G, s, spendAction([2, 3, 4, 5].map(cardUid)))).toBe(false);
    s = end(G, s);
    expect(spendLimit(s)).toBe(2);
  });

  it("Prize Belt: each kill draws 1 card", () => {
    expect(handUids(play(G, begin("x_three", ["x_sweep"], ["prize_belt"]), 1))).toHaveLength(4 + 2);
    expect(handUids(play(G, begin("x_post", ["x_sweep"], ["prize_belt"]), 1))).toHaveLength(4);
  });

  it("Prize Belt: no kill, no change", () => {
    expect(spendLimit(play(G, begin("x_post", ["x_sweep"], ["prize_belt"]), 1))).toBe(2);
  });
});

describe("Legwork", () => {
  it("Field Glasses: a scry deals 3 damage to every enemy, once per scry, the Loupe's bonus included", () => {
    let s = play(G, begin("x_three", ["x_scry2"], ["field_glasses", "pocket_loupe"]), 1);
    expect(hp(s)).toEqual([5, 5, 200]);
    const p = enc(s).pending?.choice;
    expect(p?.choice === "scryPlace" ? p.revealed : []).toHaveLength(3);
    s = scryKeepAll(G, s);
    expect(hp(s)).toEqual([2, 2, 197]);
  });

  it("Field Glasses: not an attack, so Exposed does not raise it (rule 64)", () => {
    let s = play(G, begin("x_post", ["x_exposed", "x_scry2"], ["field_glasses"]), 1, 1);
    expect(enc(s).enemies[0]!.statuses.exposed).toBe(1);
    s = scryKeepAll(G, play(G, s, 2));
    expect(hp(s)).toEqual([197]);
  });

  // teeth (2026-12-07): rule 90 in the player's favour, a scry that reveals no card still counts as a scry.
  it("Field Glasses: a scry that reveals nothing still counts, once (rule 90)", () => {
    const s = play(G, edit(begin("x_post", ["x_scry2"], ["field_glasses"]), (c) => void (enc(c).piles.unseen = [])), 1);
    expect(hp(s)).toEqual([197]);
  });

  it("Flashlight: the case starts with the next 3 cards in the window, so turn 2 has 1 energy more; and the card drawn is one of them", () => {
    const s = begin("x_post", ["x_boot"], ["flashlight"]);
    expect(enc(s).piles.window).toEqual([6, 7, 8]);
    const two = end(G, s);
    expect([enc(two).player.energy, handUids(two).slice(0, 3), enc(two).piles.window]).toEqual([4, [6, 7, 8], []]);
    expect(enc(end(G, two)).player.energy).toBe(3);
  });

  // Extra loose (the one tuning): a window of 2, not 3.
  it("Flashlight: a window of 2 at the end of your turn gives 1 energy next turn", () => {
    const s = end(G, withWindow(begin("x_post", ["x_boot"], ["flashlight"]), [6, 7]));
    expect([enc(s).turn, enc(s).player.energy]).toEqual([2, 4]);
  });

  it("Flashlight: a window of 1 gives nothing", () => {
    const s = end(G, withWindow(begin("x_post", ["x_boot"], ["flashlight"]), [6]));
    expect(enc(s).player.energy).toBe(3);
  });

  // tune-fights (2026-12-06): reworked, the rightmost card kept on the draw pile was worth -1.7 a bench fight.
  it("Bellboy's Tip: turn 1 starts with 2 more cards in hand, and no later turn does", () => {
    const deck = Array<string>(14).fill("x_boot");
    let s = begin("x_post", deck, ["bellboys_tip"]);
    expect(handUids(s)).toHaveLength(7);
    s = end(G, s);
    expect(handUids(s)).toHaveLength(5);
    expect(handUids(begin("x_post", deck))).toHaveLength(5);
  });
});

describe("Grifter", () => {
  it("Calling Card: every enemy starts with 2 Exposed, which lasts your turns 1 to 3 (rule 76: kept the first time)", () => {
    let s = begin("x_three", ["x_boot"], ["calling_card"]);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([2, 2, 2]);
    s = end(G, s);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([2, 2, 2]);
    s = end(G, s);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([1, 1, 1]);
    s = end(G, s);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([0, 0, 0]);
  });

  it("Calling Card: turn 1 is a hitting turn (an Exposed target takes 1.5 times an attack)", () => {
    expect(hp(play(G, begin("x_post", ["x_throw"], ["calling_card"]), 1, 1))).toEqual([200 - 18]);
    expect(hp(play(G, begin("x_post", ["x_throw"]), 1, 1))).toEqual([200 - 12]);
  });

  it("Switchblade: every enemy starts the case with 2 Bleeding, which its own 3 damage comes with", () => {
    const s = begin("x_three", ["x_boot"], ["switchblade"]);
    expect([hp(s), enc(s).enemies.map((e) => e.statuses.bleeding)]).toEqual([[2, 2, 197], [2, 2, 2]]);
  });

  it("Switchblade: applying Bleeding deals 3 damage to that enemy only; another status deals nothing", () => {
    expect(hp(play(G, begin("x_three", ["x_bleed"], ["switchblade"]), 1, 3))).toEqual([2, 2, 194]);
    expect(hp(play(G, begin("x_post", ["x_exposed"], ["switchblade"]), 1, 1))).toEqual([197]);
  });

  it("Forged Warrant: on turn 1 every enemy's intent is Hesitate, the Scene's is untouched, and only the Scene hits", () => {
    let s = begin("x_biters", ["x_boot"], ["forged_warrant"]);
    expect(enc(s).enemies.map((e) => e.intent?.hesitate)).toEqual([true, true]);
    expect(enc(s).scene.intent?.hesitate).toBe(false);
    s = end(G, s);
    expect(s.run.hp).toBe(70 - 1);
    expect(enc(s).enemies.map((e) => e.intent?.hesitate)).toEqual([false, false]);
    expect(end(G, s).run.hp).toBe(70 - 1 - 7);
  });

  it("Forged Warrant: without it turn 1 hits for all of it", () => {
    expect(end(G, begin("x_biters", ["x_boot"])).run.hp).toBe(70 - 7);
  });
});

describe("Fixer", () => {
  // tune-fights (2026-12-06): 2 more on turn 1 (was 1).
  it("Skeleton Key: four spends on turn 1, two on turn 2", () => {
    let s = begin("x_post", ["x_boot", "x_lens", "x_lips", "x_key", "x_book"], ["skeleton_key"]);
    expect(spendLimit(s)).toBe(4);
    expect(accepted(G, s, spendAction([1, 2, 3, 4].map(cardUid)))).toBe(true);
    expect(accepted(G, s, spendAction([1, 2, 3, 4, 5].map(cardUid)))).toBe(false);
    s = end(G, s);
    expect(spendLimit(s)).toBe(2);
    expect(accepted(G, s, spendAction(handUids(s).slice(0, 3).map(cardUid)))).toBe(false);
  });

  it("Marked Deck: each Paired card spent draws 1 more card next turn", () => {
    const one = end(G, setHand(begin("x_post", ["x_boot", "x_lens"], ["marked_deck"]), [1, 2], [1]), [1, 2]);
    expect(handUids(one)).toHaveLength(5 + 1);
    const two = end(G, setHand(begin("x_post", ["x_boot", "x_lens"], ["marked_deck"]), [1, 2], [1, 2]), [1, 2]);
    expect(handUids(two)).toHaveLength(5 + 2);
  });

  it("Marked Deck: an unpaired spend draws nothing extra", () => {
    const s = end(G, setHand(begin("x_post", ["x_boot", "x_lens"], ["marked_deck"]), [1, 2]), [1, 2]);
    expect(handUids(s)).toHaveLength(5);
  });

  it("Sleeve Holdout: the leftmost non-Junk card stays in the hand, in place and still Paired", () => {
    const s = end(G, setHand(begin("x_post", ["bruise", "x_lens", "x_lips"], ["sleeve_holdout"]), [1, 2, 3], [2]));
    expect(enc(s).piles.hand[0]).toEqual({ uid: 2, paired: true });
    expect(enc(s).piles.discard).toEqual(expect.arrayContaining([1, 3]));
  });
});

describe("Scholar", () => {
  it("Reading Glasses: 2 Block for each different symbol spent, before the enemy turn; a symbol twice counts once, a turn with no spend gives none", () => {
    const glasses = (spend: number[]) => endTurn(setHand(begin("x_biters", ["x_bootlens", "x_lipskey", "x_boot"], ["reading_glasses"]), [1, 2, 3]), spend);
    expect(blockGained(glasses([1, 2]).events)).toEqual([8]);
    expect(blockGained(glasses([1, 3]).events)).toEqual([4]);
    expect([blockGained(glasses([3]).events), glasses([3]).state.run.hp]).toEqual([[2], 70 - (7 - 2)]);
    expect(blockGained(glasses([]).events)).toEqual([]);
  });

  it("Fountain Pen: the Floor's wild draws 1 more card next turn", () => {
    const s = end(G, setHand(begin("x_lipsfloor", ["x_boot", "x_boot"], ["fountain_pen"]), [1, 2]), [1, 2]);
    expect(caseShape(s)).toEqual(["done", "0/40"]);
    expect(handUids(s)).toHaveLength(6);
  });

  it("Fountain Pen: no Floor, no card", () => {
    const s = end(G, setHand(begin("x_lipsfloor", ["x_lips", "x_boot"], ["fountain_pen"]), [1, 2]), [1, 2]);
    expect(handUids(s)).toHaveLength(5);
  });

  it("Index Box: a hand showing all 5 symbols gives the next card played Both", () => {
    let s = begin("x_post", ["x_boot", "x_lens", "x_lips", "x_key", "x_book"], ["index_box"]);
    expect(enc(s).turnState.nextPlayHasBoth).toBe(true);
    s = play(G, s, 1);
    expect([enc(s).turnState.bothPlayed, enc(s).turnState.nextPlayHasBoth]).toEqual([[1], false]);
  });

  it("Index Box: a hand of 3 different symbols or fewer draws 1 card; 4 give nothing", () => {
    const hand = (deck: string[]) => { const s = begin("x_post", deck, ["index_box"]); return [handUids(s).length, enc(s).turnState.nextPlayHasBoth]; };
    expect(hand(["x_boot", "x_boot", "x_lens", "x_lens", "x_lips"])).toEqual([6, false]);
    expect(hand(["x_boot", "x_lens", "x_lips", "x_key", "x_boot"])).toEqual([5, false]);
    // The card drawn may be the one that was missing.
    expect(hand(["x_bootlens", "x_bootlens", "x_bootlens", "x_bootlens", "x_bootlens", "x_book"])).toEqual([6, false]);
  });

  it("Index Box: a symbol made wild counts as none (rule 151), so Little Black Book's book does not complete the five", () => {
    expect(enc(begin("x_post", ["x_boot", "x_lens", "x_lips", "x_key", "x_book"], ["index_box", "little_black_book"])).turnState.nextPlayHasBoth).toBe(false);
  });
});

// ---------------------------------------------------------------------------

describe("drinking", () => {
  it("Swizzle Stick: a Drink card applies 1 Exposed to every enemy", () => {
    const s = play(G, begin("x_three", ["x_drink"], ["swizzle_stick"]), 1);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([1, 1, 1]);
  });

  it("Swizzle Stick: a card that is not a Drink does nothing", () => {
    const s = play(G, begin("x_three", ["x_energy2"], ["swizzle_stick"]), 1);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([0, 0, 0]);
  });

  it("Bar Tab: a Drink card draws 1 card, so it replaces itself", () => {
    const s = play(G, begin("x_post", ["x_drink"], ["bar_tab"]), 1);
    expect(handUids(s)).toEqual([2, 3, 4, 5, 6]);
    expect(handUids(play(G, begin("x_post", ["x_energy2"], ["bar_tab"]), 1))).toEqual([2, 3, 4, 5]);
  });

  // 2026-12-04, drinking's third design (part 4 §17): Hair of the Dog, Rosa's Tab and Bootlegger's Truck were
  // redesigned and Breath Mints kept; each test plays its text against what it does. Iron Liver is part 1's sample
  // (samples.test.ts).
  it("Breath Mints: after a turn with no Drink card your Drunk drops by 1 more, so Drunk 3 has the next turn read 2, nothing", () => {
    const s = withDrunk(begin("x_post", ["x_boot", "x_lens"], ["breath_mints"]), 3);
    expect(accepted(G, s, spendAction([1, 2].map(cardUid)))).toBe(true);
    expect(nextDrunk(s)).toEqual({ drunk: 2, then: 0 });
    expect(enc(end(G, s, [1])).player.drunk).toBe(1);
    expect(enc(end(G, withDrunk(begin("x_post", ["x_boot"]), 3))).player.drunk).toBe(2);
  });

  it("Breath Mints: a turn with no Drink card gives 3 Block before the enemies act; a turn with one gives none", () => {
    expect(end(G, begin("x_biters", ["x_boot"], ["breath_mints"])).run.hp).toBe(70 - (7 - 3));
    expect(end(G, play(G, begin("x_biters", ["x_drink"], ["breath_mints"]), 1)).run.hp).toBe(70 - 7);
  });

  it("Breath Mints: a turn with a Drink card drops nothing more", () => {
    const s = play(G, withDrunk(begin("x_post", ["x_drink"], ["breath_mints"]), 2), 1);
    expect(nextDrunk(s)).toEqual({ drunk: 3, then: 1 });
    expect(enc(end(G, s)).player.drunk).toBe(2);
  });

  it("Hair of the Dog: a Drink card gives the leftmost card with dead symbols its symbols back, so it can be spent", () => {
    const s = play(G, deadAt(begin("x_post", ["x_drink", "x_lens", "x_lips"], ["hair_of_the_dog"]), 1, 2), 1);
    expect(enc(s).piles.hand.map((h) => h.dead === true)).toEqual([false, true, false, false]);
    expect(accepted(G, s, spendAction([2].map(cardUid)))).toBe(true);
    expect(accepted(G, s, spendAction([3].map(cardUid)))).toBe(false);
  });

  it("Hair of the Dog: a Drink card shakes off the Exposed, Shaken and Bleeding on you", () => {
    const hurt = edit(begin("x_post", ["x_drink"], ["hair_of_the_dog"]), (c) => void Object.assign(enc(c).player.statuses, { exposed: 2, shaken: 1, bleeding: 3 }));
    const { exposed, shaken, bleeding } = enc(play(G, hurt, 1)).player.statuses;
    expect([exposed, shaken, bleeding]).toEqual([0, 0, 0]);
  });

  it("Hair of the Dog: with no card whose symbols are dead a Drink card does nothing more, and a card that is not a Drink gives nothing back", () => {
    expect(handUids(play(G, begin("x_post", ["x_drink"], ["hair_of_the_dog"]), 1))).toEqual([2, 3, 4, 5]);
    const dry = play(G, deadAt(begin("x_post", ["x_energy2", "x_lens"], ["hair_of_the_dog"]), 1), 1);
    expect(enc(dry).piles.hand[0]!.dead).toBe(true);
  });

  // Ruling 20 (2026-12-04): "Words that say something happened when nothing did are a lie. 'Hair of the Dog triggers.'
  // prints on drinks that give nothing back. A relic's trigger is narrated only when it changes something."
  it("ruling 20: a trigger that changes nothing is not said to fire; one that changes something, now or next turn, is", () => {
    const fired = (r: ReturnType<typeof endTurn>, relic: string) => flatEvents(r.events).filter((e) => e.e === "triggered" && (e["by"] as { relic?: string }).relic === relic).length;
    const playOne = (s: GameState) => act(G, s, { t: "play", card: cardUid(1), target: null });
    // Hair of the Dog with no card whose symbols are dead: the drink is played and nothing is said of the relic.
    expect(fired(playOne(begin("x_post", ["x_drink"], ["hair_of_the_dog"])), "hair_of_the_dog")).toBe(0);
    expect(fired(playOne(deadAt(begin("x_post", ["x_drink", "x_lens"], ["hair_of_the_dog"]), 1)), "hair_of_the_dog")).toBe(1);
    // Breath Mints on a dry turn gives its Block whatever your Drunk is.
    expect(fired(endTurn(begin("x_post", ["x_boot"], ["breath_mints"])), "breath_mints")).toBe(1);
    expect(fired(endTurn(withDrunk(begin("x_post", ["x_boot"], ["breath_mints"]), 2)), "breath_mints")).toBe(1);
    // Swizzle Stick with no enemy on the board applies nothing.
    expect(fired(playOne(edit(begin("x_three", ["x_drink"], ["swizzle_stick"]), (c) => void (enc(c).enemies = []))), "swizzle_stick")).toBe(0);
    // Fountain Pen's wild draws next turn: nothing happens now but the stored effect, and that is something.
    expect(fired(endTurn(setHand(begin("x_lipsfloor", ["x_boot", "x_boot"], ["fountain_pen"]), [1, 2]), [1, 2]), "fountain_pen")).toBe(1);
  });

  it("Open Tab: a card with dead symbols can be spent, and it shows 1 wild, so Hunch reads no kind from it", () => {
    const deadOne = (relics: string[]) => deadAt(begin("x_post", ["x_lens", "x_lips", "x_key", "x_book", "x_boot"], relics), 0);
    expect(accepted(G, deadOne([]), spendAction([1, 2].map(cardUid)))).toBe(false);
    const r = endTurn(deadOne(["rosas_tab"]), [1, 2]);
    expect(flatEvents(r.events).find((e) => e.e === "spent")?.["symbols"]).toEqual(["lips", "wild"]);
    expect(caseShape(r.state)).toEqual(["2/40"]);
  });

  it("Open Tab: the case starts with 2 more energy and 4 Drunk, which turn 1 is not read by and turn 2 is", () => {
    const s = begin("x_post", ["x_boot"], ["rosas_tab"]);
    expect([enc(s).player.energy, enc(s).player.drunk, nextDrunk(s).drunk]).toEqual([5, 4, 4]);
    expect(enc(end(G, s)).player.energy).toBe(3);
  });

  /** Where the card of a first deck's place lies in the hand, with the Truck's own card before them. */
  const TRUCK = 1;

  it("Bootlegger's Truck: a Bathtub Gin is in the hand as the case starts, and gone from the deck when it is over", () => {
    const s = begin("x_post", ["x_throw"], ["bootleggers_truck"]);
    const gin = enc(s).piles.hand[0]!.uid;
    expect([s.run.deck[gin]!.card, s.run.deck[gin]!.lifetime, handUids(s).length]).toEqual(["bathtub_gin", "encounter", 6]);
    expect(enc(play(G, s, gin)).player.energy).toBe(6);
  });

  it("Bootlegger's Truck: each Attack card that misses deals 5 damage to all enemies", () => {
    const s = play(G, missAt(begin("x_three", ["x_throw"], ["bootleggers_truck"]), TRUCK), 1, 3);
    expect([hp(s), handUids(s).slice(1)]).toEqual([[200 - 5], [2, 3, 4, 5]]);
  });

  it("Bootlegger's Truck: an Attack card that lands fires nothing, nor does one Iron Liver pays to hit", () => {
    const landed = play(G, begin("x_three", ["x_throw"], ["bootleggers_truck"]), 1, 3);
    expect(hp(landed)).toEqual([5, 5, 200 - 12]);
    const paid = play(G, missAt(begin("x_three", ["x_throw"], ["bootleggers_truck", "iron_liver"]), TRUCK), 1, 3);
    expect(hp(paid)).toEqual([5, 5, 200 - 12]);
  });
});

// ---------------------------------------------------------------------------
// The doubled pool's archetype relics (2026-12-19), two a deck, each played against its printed text.

describe("doubled pool: Bruiser", () => {
  it("Fight Card: each enemy defeated on your turn puts 2 Exposed on every enemy left, so the hits after the kill land harder", () => {
    const s = play(G, begin("x_three", ["x_sweep"], ["fight_card"]), 1);
    // Sweep's first hit puts both Dummies down: 4 Exposed on the Post, whose next two hits of 5 are 8 each.
    expect([hp(s), enc(s).enemies.map((e) => e.statuses.exposed)]).toEqual([[200 - 5 - 8 - 8], [4]]);
    expect(hp(play(G, begin("x_three", ["x_sweep"]), 1))).toEqual([200 - 15]);
  });

  it("Fight Card: an enemy defeated in the enemy turn gives nothing", () => {
    const s = end(G, play(G, begin("x_frail", ["x_bleed"], ["fight_card"]), 1, 1));
    expect(enc(s).enemies).toHaveLength(1);
    expect(enc(s).enemies[0]!.statuses.exposed).toBe(0);
  });

  it("Steel Toes: each boot card spent deals 3 damage to every enemy, once a card however many boots it shows", () => {
    const hand = (spend: number[]) => end(G, setHand(begin("x_three", ["x_boot", "x_lens", "x_bootlens"], ["steel_toes"]), [1, 2, 3]), spend);
    expect(hp(hand([1]))).toEqual([2, 2, 197]);
    expect(hp(hand([1, 3]))).toEqual([194]);
  });

  it("Steel Toes: a card that shows no boot deals nothing, nor does a boot card played", () => {
    expect(hp(end(G, setHand(begin("x_three", ["x_boot", "x_lens"], ["steel_toes"]), [1, 2]), [2]))).toEqual([5, 5, 200]);
    expect(hp(play(G, begin("x_three", ["x_knuckle"], ["steel_toes"]), 1))).toEqual([5, 5, 200]);
  });
});

describe("doubled pool: Legwork", () => {
  it("Monocle: each lens card spent draws 1 more card next turn", () => {
    const next = (spend: number[]) => handUids(end(G, setHand(begin("x_post", ["x_lens", "x_bootlens", "x_boot"], ["monocle"]), [1, 2, 3]), spend));
    expect(next([1])).toHaveLength(5 + 1);
    expect(next([1, 2])).toHaveLength(5 + 2);
    expect(next([3])).toHaveLength(5);
  });

  it("Range Finder: the case starts with 1 Grit, and its 3 damage to every enemy", () => {
    const s = begin("x_three", ["x_boot"], ["range_finder"]);
    expect([hp(s), enc(s).player.statuses.grit]).toEqual([[2, 2, 197], 1]);
  });

  it("Range Finder: a gain of Grit deals 3 damage to every enemy, and 2 more for each card in the window, once a gain", () => {
    const s = (window: number[]) => play(G, withWindow(begin("x_post", ["x_knuckle"], ["range_finder"]), window), 1);
    // Knuckle gains 2 Grit at once: one firing.
    expect(hp(s([7, 8, 9]))).toEqual([197 - 9]);
    expect([hp(s([])), enc(s([])).player.statuses.grit]).toEqual([[197 - 3], 3]);
  });

  it("Range Finder: another status put on you deals nothing (the Grabber's 2 Exposed, 3 cards in the window)", () => {
    const { state, events } = endTurn(withWindow(begin("x_grab", ["x_boot"], ["range_finder"]), [7, 8, 9]));
    const onYou = flatEvents(events).filter((e) => e.e === "status" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0);
    expect(onYou.map((e) => [e["status"], e["delta"]])).toEqual([["exposed", 2]]);
    expect(hp(state)).toEqual([97]);
  });
});

describe("doubled pool: Grifter", () => {
  it("Party Line: each lips card spent puts 1 Shaken on every enemy; a card that shows no lips puts none", () => {
    const spend = (uids: number[]) => endTurn(setHand(begin("x_three", ["x_lips", "x_lipskey", "x_boot"], ["party_line"]), [1, 2, 3]), uids).events;
    expect(applied(spend([1]), "shaken")).toEqual([1, 1, 1]);
    expect(applied(spend([1, 2]), "shaken")).toEqual([2, 2, 2]);
    expect(applied(spend([3]), "shaken")).toEqual([0, 0, 0]);
  });

  it("Dossier: every enemy starts the case with 1 Shaken, and its 3 damage", () => {
    const s = begin("x_three", ["x_boot"], ["dossier"]);
    expect([hp(s), enc(s).enemies.map((e) => e.statuses.shaken)]).toEqual([[2, 2, 197], [1, 1, 1]]);
  });

  it("Dossier: Shaken applied to an enemy deals 3 damage to that enemy, and 2 more for each card in the window", () => {
    const talk = (window: number[]) => hp(play(G, withWindow(begin("x_three", ["x_talk"], ["dossier"]), window), 1, 3));
    expect(talk([7, 8, 9])).toEqual([2, 2, 197 - 9]);
    expect(talk([])).toEqual([2, 2, 197 - 3]);
  });

  it("Dossier beside Party Line: one lips card spent shakes every enemy, and each takes the window's damage", () => {
    const s = end(G, withWindow(setHand(begin("x_three", ["x_lips"], ["party_line", "dossier"]), [1]), [7, 8]), [1]);
    expect(hp(s)).toEqual([197 - 7]);
  });
});

describe("doubled pool: Fixer", () => {
  it("Two-Headed Coin: each drawn card that becomes Paired puts 1 Bleeding on every enemy", () => {
    const bleeding = (deck: string[]) => enc(begin("x_three", deck, ["two_headed_coin"])).enemies.map((e) => e.statuses.bleeding);
    // Each boot after the first is drawn beside a boot, so it becomes Paired: one, then three.
    expect(bleeding(["x_boot", "x_boot", "x_lens", "x_lips", "x_key"])).toEqual([1, 1, 1]);
    expect(bleeding(["x_boot", "x_boot", "x_boot", "x_boot", "x_key"])).toEqual([3, 3, 3]);
    expect(bleeding(["x_boot", "x_lens", "x_lips", "x_key", "x_book"])).toEqual([0, 0, 0]);
  });

});

describe("doubled pool: Scholar", () => {
  it("Ink Blotter: a turn that spends 3 different symbols puts 2 Bleeding on every enemy; 2 put none", () => {
    const spend = (uids: number[]) => applied(endTurn(setHand(begin("x_three", ["x_bootlens", "x_lipskey", "x_bootlens", "x_book"], ["ink_blotter"]), [1, 2, 3, 4]), uids).events, "bleeding");
    expect(spend([1, 2])).toEqual([2, 2, 2]);
    expect(spend([1, 4])).toEqual([2, 2, 2]);
    expect(spend([1, 3])).toEqual([0, 0, 0]);
  });

  it("Police Gazette: the case starts with a Hunch, its wild on the case and 6 damage to every enemy", () => {
    const s = begin("x_post", ["x_boot"], ["police_gazette"]);
    expect([hp(s), caseShape(s)]).toEqual([[194], ["1/40"]]);
  });

  it("Police Gazette: a Hunch deals 6 damage to every enemy, and 4 more for each card in the window; no Hunch, nothing", () => {
    const post = (spend: number[], window: number[] = []) => hp(end(G, withWindow(setHand(begin("x_post", ["x_bootlens", "x_lipskey", "x_bootlens"], ["police_gazette"]), [1, 2, 3]), window), spend));
    expect(post([1, 2], [6, 7])).toEqual([194 - 14]);
    expect(post([1, 2])).toEqual([194 - 6]);
    expect(post([1, 3], [6, 7])).toEqual([194]);
  });
});

// ---------------------------------------------------------------------------

describe("doubled pool: drinking", () => {
  it("Shot Glass: a scry shows 2 more cards from Drunk 2, read as the scry begins", () => {
    const scry = (drunk: number) => revealed(play(G, withDrunk(begin("x_post", ["x_scry2"], ["shot_glass"]), drunk), 1));
    expect([0, 1, 2, 5].map(scry)).toEqual([2, 2, 4, 4]);
    // A drink played first counts: Drunk 1, then 2.
    expect(revealed(play(G, play(G, withDrunk(begin("x_post", ["x_drink", "x_scry2"], ["shot_glass"]), 1), 1), 2))).toBe(4);
  });

  // 2026-12-19, the owner: "an artifact that makes it so that every time you drink you scry 2".
  it("Corner Booth prints the owner's sentence, and Shot of Rye played beside it stops for a scry of 2 that finishes its play", () => {
    expect(relicText({ game: G, combat: null }, G.content.relics["corner_booth" as never]!)).toBe("Whenever you play a Drink card, scry 2.");
    const s = play(G, begin("x_post", ["shot_of_rye"], ["corner_booth"]), 1);
    expect([enc(s).pending?.choice.choice, revealed(s), enc(s).piles.resolving, enc(s).player.drunk]).toEqual(["scryPlace", 2, 1, 1]);
    const done = scryKeepAll(G, s);
    expect([enc(done).pending, enc(done).piles.resolving, enc(done).piles.window]).toEqual([null, null, [6, 7]]);
  });

  it("Corner Booth: a card that is not a Drink does not scry, and a Drink card spent does not (rule 10)", () => {
    expect(enc(play(G, begin("x_post", ["x_energy2"], ["corner_booth"]), 1)).pending).toBe(null);
    const spent = end(G, begin("x_post", ["shot_of_rye"], ["corner_booth"]), [1]);
    expect([enc(spent).pending, enc(spent).scried]).toEqual([null, 0]);
  });

  it("Corner Booth: lint 12 run alone over it with Long Way Round, Bar Tab, Bar Mirror and every Drink card finds no loop", () => {
    const drinks = (d: CardDef) => d.type !== "junk" && [d.base, d.upgraded].some((f) => opsOf(f.effect).some((op) => op.op === "drink"));
    const cards = Object.values(G.content.cards).filter((d) => drinks(d) || d.id === "long_way_round");
    const relics = ["corner_booth", "bar_tab", "bar_mirror"].map((id) => G.content.relics[id as never]!);
    const alone: Content = { ...G.content, cards: indexById(cards), relics: indexById(relics) };
    expect(cards.length).toBeGreaterThan(8);
    expect(loopsIn(alone, 3)).toEqual([]);
  });

  it("Shot Glass: the first Drink card of a case draws 2 cards, the second none", () => {
    const one = play(G, begin("x_post", ["x_drink", "x_drink"], ["shot_glass"]), 1);
    expect(handUids(one)).toHaveLength(4 + 2);
    expect(handUids(play(G, one, 2))).toHaveLength(5);
  });

  it("Bar Mirror: a Drink card played draws 1 card, and 1 more for each card the window holds", () => {
    const drink = (window: number[]) => handUids(play(G, withWindow(begin("x_post", ["x_drink"], ["bar_mirror"]), window), 1));
    expect(drink([6, 7, 8])).toHaveLength(4 + 4);
    expect(drink([])).toHaveLength(4 + 1);
    expect(handUids(play(G, withWindow(begin("x_post", ["x_energy2"], ["bar_mirror"]), [6, 7, 8]), 1))).toHaveLength(4);
  });

  it("Bar Mirror beside Corner Booth: the scry comes first, so the drink draws the window its scry just made", () => {
    const s = play(G, begin("x_post", ["x_drink"], ["bar_mirror", "corner_booth"]), 1);
    const [a, b] = scryShows(s);
    const done = scryKeep(G, s, [a!, b!]);
    expect([handUids(done).slice(0, 6), handUids(done).length, enc(done).piles.window]).toEqual([[2, 3, 4, 5, a, b], 7, []]);
  });

  it("Bar Napkin: the first Drink card of a case Fills 1, a later one only if it leaves your Drunk at 5 or more, and then it Fills 1 too", () => {
    const first = play(G, begin("x_post", ["x_drink", "x_drink"], ["bar_napkin"]), 1);
    expect(caseShape(first)).toEqual(["1/40"]);
    expect(caseShape(play(G, first, 2))).toEqual(["1/40"]);
    expect(caseShape(play(G, withDrunk(first, 4), 2))).toEqual(["2/40"]);
    expect(caseShape(play(G, withDrunk(begin("x_post", ["x_energy2"], ["bar_napkin"]), 7), 1))).toEqual(["0/40"]);
  });

  it("Corkscrew: a Drink card spent gives 2 energy next turn and adds no Drunk; one played, or a card with no Drink spent, gives none", () => {
    const spent = end(G, setHand(begin("x_post", ["x_drink", "x_boot"], ["corkscrew"]), [1, 2]), [1]);
    expect([enc(spent).player.energy, enc(spent).player.drunk]).toEqual([3 + 2, 0]);
    expect(enc(end(G, setHand(begin("x_post", ["x_drink", "x_boot"], ["corkscrew"]), [1, 2]), [2])).player.energy).toBe(3);
    expect(enc(end(G, play(G, begin("x_post", ["x_drink"], ["corkscrew"]), 1))).player.energy).toBe(3);
  });

  it("Smelling Salts: turn 3 starts with 2 more cards and no Drunk, and no other turn does", () => {
    const two = withDrunk(end(G, begin("x_post", Array<string>(24).fill("x_boot"), ["smelling_salts"])), 6);
    expect([handUids(two).length, enc(two).player.drunk]).toEqual([5, 6]);
    const three = end(G, two);
    expect([handUids(three).length, enc(three).player.drunk]).toEqual([7, 0]);
    expect(handUids(end(G, three))).toHaveLength(5);
  });
});
