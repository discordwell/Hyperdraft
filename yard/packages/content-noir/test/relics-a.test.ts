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
  content: { ...vocabGame.content, relics: indexById([...Object.values(vocabGame.content.relics).filter((r) => !mine.includes(r)), ...mine]) },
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
    mouthguard: "Whenever an enemy applies a status to you, gain 3 Block.",
    lead_pipe: "Whenever an enemy is defeated or flees on your turn, gain 2 Grit.",
    prize_belt: "Whenever an enemy is defeated or flees on your turn, if your spend limit is 2 or less, your spend limit is 1 higher this turn.",
    field_glasses: "Whenever you scry, deal 3 damage to all enemies.",
    flashlight: "At the end of your turn, if your window holds 2 or more cards, next turn, gain 1 energy.",
    bellboys_tip: "At the start of your turn, if it is turn 1, draw 2 cards.",
    calling_card: "At the start of each encounter, apply 2 Exposed to all enemies.",
    switchblade: "Whenever you apply Bleeding to an enemy, deal 3 damage to it.",
    forged_warrant: "At the start of your turn, if it is turn 1, change every enemy's intent to Hesitate.",
    skeleton_key: "At the start of your turn, if it is turn 1, your spend limit is 2 higher this turn.",
    marked_deck: "Whenever you spend a Paired card, next turn, draw 1 card.",
    sleeve_holdout: "At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand.",
    reading_glasses: "Whenever you get a Hunch, gain 4 Block.",
    fountain_pen: "Whenever the Floor gives you a wild, next turn, draw 1 card.",
    index_box: "At the start of your turn, if your hand shows all 5 symbols, the next card you play this turn has Both.",
    swizzle_stick: "Whenever you play a Drink card, apply 1 Exposed to all enemies.",
    bar_tab: "Whenever you play a Drink card, draw 1 card.",
    breath_mints: "At the end of your turn, if you played no Drink card this turn, your Drunk drops by 1.",
    hair_of_the_dog: "Whenever you play a Drink card, the leftmost card in your hand with dead symbols gets them back.",
    rosas_tab: "Cards with dead symbols can be spent, and each shows 1 wild.",
    bootleggers_truck: "Whenever an Attack card misses, deal 5 damage to all enemies.",
    // The doubled pool (2026-12-19), as the renderer prints it (T4).
    fight_card: "Whenever an enemy is defeated or flees on your turn, apply 2 Exposed to all enemies.",
    steel_toes: "Whenever you spend a boot card, deal 3 damage to all enemies.",
    monocle: "Whenever you spend a lens card, next turn, draw 1 card.",
    range_finder: "Whenever you gain Grit, deal 2 damage to all enemies for each card in your window.",
    party_line: "Whenever you spend a lips card, apply 1 Shaken to all enemies.",
    dossier: "Whenever you apply Shaken to an enemy, deal 2 damage to it for each card in your window.",
    two_headed_coin: "Whenever a card you draw becomes Paired, apply 1 Bleeding to all enemies.",
    shiner: "If 3 or more cards in your hand are Paired, whenever you scry, scry 2 more.",
    ink_blotter: "Whenever you get a Hunch, apply 2 Bleeding to all enemies.",
    police_gazette: "Whenever you get a Hunch, deal 4 damage to all enemies for each card in your window.",
    shot_glass: "If your Drunk is 2 or more, whenever you scry, scry 2 more.",
    corner_booth: "Whenever you play a Drink card, scry 2.",
    bar_mirror: "Whenever you play a Drink card, draw cards equal to the number of cards in your window.",
    bar_napkin: "Whenever you play a Drink card, if your Drunk is 5 or more, Fill 1.",
    corkscrew: "Whenever you spend a Drink card, next turn, gain 2 energy.",
    smelling_salts: "Whenever you get a Hunch, your Drunk drops by 1.",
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

  it("Switchblade: applying Bleeding deals 3 damage to that enemy only", () => {
    const s = play(G, begin("x_three", ["x_bleed"], ["switchblade"]), 1, 1);
    expect(hp(s)).toEqual([2, 5, 200]);
  });

  it("Switchblade: another status deals nothing", () => {
    expect(hp(play(G, begin("x_post", ["x_exposed"], ["switchblade"]), 1, 1))).toEqual([200]);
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
  it("Reading Glasses: a Hunch gives 4 Block before the enemy turn", () => {
    const { state, events } = endTurn(setHand(begin("x_biters", ["x_bootlens", "x_lipskey"], ["reading_glasses"]), [1, 2]), [1, 2]);
    expect(blockGained(events)).toEqual([4]);
    expect(state.run.hp).toBe(70 - (7 - 4));
  });

  it("Reading Glasses: no Hunch, no Block", () => {
    const { state, events } = endTurn(setHand(begin("x_biters", ["x_bootlens", "x_lips"], ["reading_glasses"]), [1, 2]), [1, 2]);
    expect(blockGained(events)).toEqual([]);
    expect(state.run.hp).toBe(70 - 7);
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

  it("Index Box: 4 symbols give nothing", () => {
    expect(enc(begin("x_post", ["x_boot", "x_lens", "x_lips", "x_key", "x_boot"], ["index_box"])).turnState.nextPlayHasBoth).toBe(false);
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
    // Breath Mints at Drunk 0 drops nothing; at Drunk 2 it drops 1.
    expect(fired(endTurn(begin("x_post", ["x_boot"], ["breath_mints"])), "breath_mints")).toBe(0);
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

  it("Bootlegger's Truck: each Attack card that misses deals 5 damage to all enemies", () => {
    const s = play(G, missAt(begin("x_three", ["x_throw"], ["bootleggers_truck"]), 0), 1, 3);
    expect([hp(s), handUids(s)]).toEqual([[200 - 5], [2, 3, 4, 5]]);
  });

  it("Bootlegger's Truck: an Attack card that lands fires nothing, nor does one Iron Liver pays to hit", () => {
    const landed = play(G, begin("x_three", ["x_throw"], ["bootleggers_truck"]), 1, 3);
    expect(hp(landed)).toEqual([5, 5, 200 - 12]);
    const paid = play(G, missAt(begin("x_three", ["x_throw"], ["bootleggers_truck", "iron_liver"]), 0), 1, 3);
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

  it("Range Finder: a gain of Grit deals 2 damage to every enemy for each card in the window, once a gain", () => {
    const s = (window: number[]) => play(G, withWindow(begin("x_three", ["x_knuckle"], ["range_finder"]), window), 1);
    // Knuckle gains 2 Grit at once: one firing, 6 with 3 cards on top.
    expect(hp(s([7, 8, 9]))).toEqual([194]);
    expect(hp(s([7, 8]))).toEqual([1, 1, 196]);
    expect([hp(s([])), enc(s([])).player.statuses.grit]).toEqual([[5, 5, 200], 2]);
  });

  it("Range Finder: another status put on you deals nothing (the Grabber's 2 Exposed, 3 cards in the window)", () => {
    const { state, events } = endTurn(withWindow(begin("x_grab", ["x_boot"], ["range_finder"]), [7, 8, 9]));
    const onYou = flatEvents(events).filter((e) => e.e === "status" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0);
    expect(onYou.map((e) => [e["status"], e["delta"]])).toEqual([["exposed", 2]]);
    expect(hp(state)).toEqual([100]);
  });
});

describe("doubled pool: Grifter", () => {
  it("Party Line: each lips card spent puts 1 Shaken on every enemy; a card that shows no lips puts none", () => {
    const spend = (uids: number[]) => endTurn(setHand(begin("x_three", ["x_lips", "x_lipskey", "x_boot"], ["party_line"]), [1, 2, 3]), uids).events;
    expect(applied(spend([1]), "shaken")).toEqual([1, 1, 1]);
    expect(applied(spend([1, 2]), "shaken")).toEqual([2, 2, 2]);
    expect(applied(spend([3]), "shaken")).toEqual([0, 0, 0]);
  });

  it("Dossier: Shaken applied to an enemy deals 2 damage to that enemy for each card in the window", () => {
    const talk = (window: number[]) => hp(play(G, withWindow(begin("x_three", ["x_talk"], ["dossier"]), window), 1, 3));
    expect(talk([7, 8, 9])).toEqual([5, 5, 194]);
    expect(talk([])).toEqual([5, 5, 200]);
  });

  it("Dossier beside Party Line: one lips card spent shakes every enemy, and each takes the window's damage", () => {
    const s = end(G, withWindow(setHand(begin("x_three", ["x_lips"], ["party_line", "dossier"]), [1]), [7, 8]), [1]);
    expect(hp(s)).toEqual([1, 1, 196]);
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

  it("Shiner: a scry shows 2 more cards while 3 other cards in the hand are Paired, and only then", () => {
    const scry = (paired: number[]) => revealed(play(G, setHand(begin("x_post", ["x_scry2", "x_boot", "x_boot", "x_boot", "x_lens"], ["shiner"]), [1, 2, 3, 4, 5], paired), 1));
    expect(scry([2, 3, 4])).toBe(4);
    expect(scry([2, 3])).toBe(2);
  });
});

describe("doubled pool: Scholar", () => {
  const hunch = (relics: string[], window: number[] = []) => endTurn(withWindow(setHand(begin("x_three", ["x_bootlens", "x_lipskey", "x_bootlens"], relics), [1, 2, 3]), window), [1, 2]);
  const noHunch = (relics: string[], window: number[] = []) => endTurn(withWindow(setHand(begin("x_three", ["x_bootlens", "x_lipskey", "x_bootlens"], relics), [1, 2, 3]), window), [1, 3]);

  it("Ink Blotter: a Hunch puts 2 Bleeding on every enemy; no Hunch, none", () => {
    expect(applied(hunch(["ink_blotter"]).events, "bleeding")).toEqual([2, 2, 2]);
    expect(applied(noHunch(["ink_blotter"]).events, "bleeding")).toEqual([0, 0, 0]);
  });

  it("Police Gazette: a Hunch deals 4 damage to every enemy for each card in the window; no Hunch, nothing", () => {
    expect(hp(hunch(["police_gazette"], [6, 7]).state)).toEqual([200 - 8]);
    expect(hp(hunch(["police_gazette"], [6]).state)).toEqual([1, 1, 196]);
    expect(hp(hunch(["police_gazette"]).state)).toEqual([5, 5, 200]);
    expect(hp(noHunch(["police_gazette"], [6, 7]).state)).toEqual([5, 5, 200]);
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

  it("Bar Mirror: a Drink card played draws as many cards as the window holds", () => {
    const drink = (window: number[]) => handUids(play(G, withWindow(begin("x_post", ["x_drink"], ["bar_mirror"]), window), 1));
    expect(drink([6, 7, 8])).toHaveLength(4 + 3);
    expect(drink([])).toHaveLength(4);
    expect(handUids(play(G, withWindow(begin("x_post", ["x_energy2"], ["bar_mirror"]), [6, 7, 8]), 1))).toHaveLength(4);
  });

  it("Bar Mirror beside Corner Booth: the scry comes first, so the drink draws the window its scry just made", () => {
    const s = play(G, begin("x_post", ["x_drink"], ["bar_mirror", "corner_booth"]), 1);
    const [a, b] = scryShows(s);
    const done = scryKeep(G, s, [a!, b!]);
    expect([handUids(done), enc(done).piles.window]).toEqual([[2, 3, 4, 5, a, b], []]);
  });

  it("Bar Napkin: a Drink card that leaves your Drunk at 5 or more Fills 1; below 5, nothing", () => {
    expect(caseShape(play(G, withDrunk(begin("x_post", ["x_drink"], ["bar_napkin"]), 4), 1))).toEqual(["1/40"]);
    expect(caseShape(play(G, withDrunk(begin("x_post", ["x_drink"], ["bar_napkin"]), 3), 1))).toEqual(["0/40"]);
    expect(caseShape(play(G, withDrunk(begin("x_post", ["x_energy2"], ["bar_napkin"]), 7), 1))).toEqual(["0/40"]);
  });

  it("Corkscrew: a Drink card spent gives 2 energy next turn and adds no Drunk; one played, or a card with no Drink spent, gives none", () => {
    const spent = end(G, setHand(begin("x_post", ["x_drink", "x_boot"], ["corkscrew"]), [1, 2]), [1]);
    expect([enc(spent).player.energy, enc(spent).player.drunk]).toEqual([3 + 2, 0]);
    expect(enc(end(G, setHand(begin("x_post", ["x_drink", "x_boot"], ["corkscrew"]), [1, 2]), [2])).player.energy).toBe(3);
    expect(enc(end(G, play(G, begin("x_post", ["x_drink"], ["corkscrew"]), 1))).player.energy).toBe(3);
  });

  it("Smelling Salts: a Hunch drops your Drunk by 1, never below 0; no Hunch, no drop", () => {
    const turn = (drunk: number, spend: number[]) => enc(end(G, withDrunk(setHand(begin("x_post", ["x_bootlens", "x_lipskey", "x_bootlens"], ["smelling_salts"]), [1, 2, 3]), drunk), spend)).player.drunk;
    // 3, less 1 for the Hunch, less rule 82's 1 as the next turn starts.
    expect(turn(3, [1, 2])).toBe(1);
    expect(turn(3, [1, 3])).toBe(2);
    expect(turn(0, [1, 2])).toBe(0);
  });
});
