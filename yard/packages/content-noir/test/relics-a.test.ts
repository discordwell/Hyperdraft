// Bible part 4 sections 8.1 and 8.2: the archetype and drinking relics, each
// played through the real noir rules and the real `step` in a small hand-built
// state. Every conditional relic has a test for each branch. The cards, cases
// and enemies come from the vocabulary fixtures (verify/vocab-content.ts).

import { describe, expect, it } from "vitest";
import type { Effect, Game, GameState, RelicDef } from "@yard/core";
import { cardUid, indexById, OPS_ALLOWED_IN, observe, relicText, triggerFeedsItself } from "@yard/core";
import { archetypeRelics } from "../src/relics/archetype.ts";
import { drinkingRelics } from "../src/relics/drinking.ts";
import { act, accepted, notSample, caseShape, edit, enc, end, flatEvents, play, scryAt, setHand, start } from "./verify/helpers.ts";
import { vocabGame } from "./verify/vocab-content.ts";

/** This file's relics; part 1's samples are checked in content-plan.test.ts. */
const mine = [...archetypeRelics, ...drinkingRelics].filter(notSample);

const G: Game = {
  content: { ...vocabGame.content, relics: indexById([...Object.values(vocabGame.content.relics).filter((r) => !mine.includes(r)), ...mine]) },
  rules: vocabGame.rules,
};

/** The listed cards on top, then plain books: 11 cards or more, so uids 1-5 are the first hand and 6-11 are still to draw. */
const pad: string[] = Array.from({ length: 11 }, () => "x_book");
const begin = (c: string, first: string[], relics: string[] = []): GameState =>
  start(G, { case: c, deck: [...first, ...pad].slice(0, Math.max(first.length, 5) + 6), relics });

const endTurn = (s: GameState, spend: number[] = []) => act(G, s, { t: "endTurn", spend: spend.map(cardUid), optionalFirst: false });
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
const withWindow = (s: GameState, uids: number[]) =>
  edit(s, (c) => {
    const p = enc(c).piles;
    p.unseen = p.unseen.filter((u) => !uids.includes(u));
    p.window = uids.map(cardUid);
  });

// ---------------------------------------------------------------------------

describe("text: each relic prints part 4's text", () => {
  const designed: Record<string, string> = {
    mouthguard: "Whenever an enemy applies a status to you, gain 3 Block.",
    lead_pipe: "Whenever an enemy is defeated on your turn, gain 1 Grit.",
    prize_belt: "Whenever an enemy is defeated on your turn, your spend limit is 1 higher this turn.",
    field_glasses: "Whenever you scry, deal 2 damage to all enemies.",
    flashlight: "At the end of your turn, if your window holds 3 or more cards, next turn, gain 1 energy.",
    bellboys_tip: "At the end of your turn, the rightmost card left in your hand that is not Junk goes on top of your draw pile instead of to your discard pile.",
    calling_card: "At the start of each encounter, apply 1 Exposed to all enemies.",
    switchblade: "Whenever you apply Bleeding to an enemy, deal 2 damage to it.",
    forged_warrant: "At the start of your turn, if it is turn 1, change every enemy's intent to Hesitate.",
    skeleton_key: "At the start of your turn, if it is turn 1, your spend limit is 1 higher this turn.",
    marked_deck: "Whenever you spend a Paired card, next turn, draw 1 card.",
    sleeve_holdout: "At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand.",
    reading_glasses: "Whenever you get a Hunch, gain 4 Block.",
    fountain_pen: "Whenever the Floor gives you a wild, next turn, draw 1 card.",
    index_box: "At the start of your turn, if your hand shows all 5 symbols, the next card you play this turn has Both.",
    swizzle_stick: "Whenever you play a Drink card, apply 1 Exposed to all enemies.",
    bar_tab: "Whenever you play a Drink card, draw 1 card.",
    breath_mints: "At the end of your turn, if your Drunk is 3 or more, your Drunk becomes 0.",
    hair_of_the_dog: "Your Drunk does not drop at the start of your turn. Whenever you play a Drink card, gain 1 energy.",
    rosas_tab: "Whenever you play a Drink card, if your Drunk is 3 or more, Fill 1.",
    bootleggers_truck: "While your Drunk is 3 or more, Drunk does not lower your spend limit, and your spend limit is 1 higher.",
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

  it("Lead Pipe: 1 Grit for each enemy defeated on your turn", () => {
    const s = play(G, begin("x_three", ["x_sweep"], ["lead_pipe"]), 1);
    expect(enc(s).enemies).toHaveLength(1);
    expect(enc(s).player.statuses.grit).toBe(2);
  });

  it("Lead Pipe: an enemy defeated in the enemy turn gives nothing", () => {
    const s = end(G, play(G, begin("x_frail", ["x_bleed"], ["lead_pipe"]), 1, 1));
    expect(enc(s).enemies).toHaveLength(1);
    expect(enc(s).player.statuses.grit).toBe(0);
  });

  it("Prize Belt: each kill raises this turn's spend limit by 1, and it is back to 2 next turn", () => {
    let s = play(G, begin("x_three", ["x_sweep", "x_boot", "x_lens", "x_lips", "x_key"], ["prize_belt"]), 1);
    expect(spendLimit(s)).toBe(2 + 2);
    expect(accepted(G, s, { t: "endTurn", spend: [2, 3, 4, 5].map(cardUid), optionalFirst: false })).toBe(true);
    s = end(G, s);
    expect(spendLimit(s)).toBe(2);
  });

  it("Prize Belt: no kill, no change", () => {
    expect(spendLimit(play(G, begin("x_post", ["x_sweep"], ["prize_belt"]), 1))).toBe(2);
  });
});

describe("Legwork", () => {
  it("Field Glasses: a scry deals 2 damage to every enemy, once per scry, the Loupe's bonus included", () => {
    let s = play(G, begin("x_three", ["x_scry2"], ["field_glasses", "pocket_loupe"]), 1);
    expect(hp(s)).toEqual([5, 5, 200]);
    for (let i = 0; i < 3; i++) s = scryAt(G, s, 0);
    expect(hp(s)).toEqual([3, 3, 198]);
  });

  it("Field Glasses: not an attack, so Exposed does not raise it (rule 64)", () => {
    let s = play(G, begin("x_post", ["x_exposed", "x_scry2"], ["field_glasses"]), 1, 1);
    expect(enc(s).enemies[0]!.statuses.exposed).toBe(1);
    s = scryAt(G, scryAt(G, play(G, s, 2), 0), 0);
    expect(hp(s)).toEqual([198]);
  });

  it("Field Glasses: a scry that reveals nothing deals nothing (rule 90)", () => {
    const s = play(G, edit(begin("x_post", ["x_scry2"], ["field_glasses"]), (c) => void (enc(c).piles.unseen = [])), 1);
    expect(hp(s)).toEqual([200]);
  });

  it("Flashlight: a window of 3 at the end of your turn gives 1 energy next turn", () => {
    const s = end(G, withWindow(begin("x_post", ["x_boot"], ["flashlight"]), [6, 7, 8]));
    expect([enc(s).turn, enc(s).player.energy]).toEqual([2, 4]);
  });

  it("Flashlight: a window of 2 gives nothing", () => {
    const s = end(G, withWindow(begin("x_post", ["x_boot"], ["flashlight"]), [6, 7]));
    expect(enc(s).player.energy).toBe(3);
  });

  it("Bellboy's Tip: the rightmost non-Junk card left in the hand goes on top of the draw pile and is drawn first", () => {
    const s = end(G, setHand(begin("x_post", ["x_lens", "x_lips", "bruise"], ["bellboys_tip"]), [1, 2, 3]));
    expect(handUids(s)[0]).toBe(2);
    expect(enc(s).piles.discard).toEqual(expect.arrayContaining([1, 3]));
    expect(enc(s).piles.discard).not.toContain(2);
  });
});

describe("Grifter", () => {
  it("Calling Card: every enemy starts with 1 Exposed, which lasts your turn 1", () => {
    let s = begin("x_three", ["x_boot"], ["calling_card"]);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([1, 1, 1]);
    s = end(G, s);
    expect(enc(s).enemies.map((e) => e.statuses.exposed)).toEqual([0, 0, 0]);
  });

  it("Calling Card: turn 1 is a hitting turn (an Exposed target takes 1.5 times an attack)", () => {
    expect(hp(play(G, begin("x_post", ["x_throw"], ["calling_card"]), 1, 1))).toEqual([200 - 18]);
    expect(hp(play(G, begin("x_post", ["x_throw"]), 1, 1))).toEqual([200 - 12]);
  });

  it("Switchblade: applying Bleeding deals 2 damage to that enemy only", () => {
    const s = play(G, begin("x_three", ["x_bleed"], ["switchblade"]), 1, 1);
    expect(hp(s)).toEqual([3, 5, 200]);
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
  it("Skeleton Key: three spends on turn 1, two on turn 2", () => {
    let s = begin("x_post", ["x_boot", "x_lens", "x_lips", "x_key", "x_book"], ["skeleton_key"]);
    expect(spendLimit(s)).toBe(3);
    expect(accepted(G, s, { t: "endTurn", spend: [1, 2, 3].map(cardUid), optionalFirst: false })).toBe(true);
    s = end(G, s);
    expect(spendLimit(s)).toBe(2);
    expect(accepted(G, s, { t: "endTurn", spend: handUids(s).slice(0, 3).map(cardUid), optionalFirst: false })).toBe(false);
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
    const s = end(G, setHand(begin("x_lipsbig", ["x_boot", "x_boot"], ["fountain_pen"]), [1, 2]), [1, 2]);
    expect(caseShape(s)).toEqual(["done", "0/40"]);
    expect(handUids(s)).toHaveLength(6);
  });

  it("Fountain Pen: no Floor, no card", () => {
    const s = end(G, setHand(begin("x_lipsbig", ["x_lips", "x_boot"], ["fountain_pen"]), [1, 2]), [1, 2]);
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

  it("Breath Mints: at Drunk 3 the turn's spend is still taxed, then Drunk becomes 0", () => {
    const s = withDrunk(begin("x_post", ["x_boot", "x_lens"], ["breath_mints"]), 3);
    expect(accepted(G, s, { t: "endTurn", spend: [1, 2].map(cardUid), optionalFirst: false })).toBe(false);
    const next = end(G, s, [1]);
    expect(enc(next).player.drunk).toBe(0);
    expect(spendLimit(next)).toBe(2);
  });

  it("Breath Mints: at Drunk 2 nothing happens, and Drunk drops as usual", () => {
    expect(enc(end(G, withDrunk(begin("x_post", ["x_boot"], ["breath_mints"]), 2))).player.drunk).toBe(1);
  });

  it("Hair of the Dog: Drunk does not drop at the start of your turn", () => {
    expect(enc(end(G, withDrunk(begin("x_post", ["x_boot"], ["hair_of_the_dog"]), 2))).player.drunk).toBe(2);
  });

  it("Hair of the Dog: a Drink card gives 1 energy, and a card that is not a Drink gives none", () => {
    const drank = play(G, begin("x_post", ["x_drink"], ["hair_of_the_dog"]), 1);
    expect([enc(drank).player.energy, enc(drank).player.drunk]).toEqual([3 + 1 + 1, 1]);
    expect(enc(play(G, begin("x_post", ["x_energy2"], ["hair_of_the_dog"]), 1)).player.energy).toBe(3 + 2);
  });

  it("Rosa's Tab: a Drink that leaves you at Drunk 3 or more Fills 1", () => {
    const s = play(G, withDrunk(begin("x_post", ["x_drink"], ["rosas_tab"]), 2), 1);
    expect(enc(s).player.drunk).toBe(3);
    expect(caseShape(s)).toEqual(["1/40"]);
  });

  it("Rosa's Tab: a Drink below Drunk 3 Fills nothing", () => {
    const s = play(G, withDrunk(begin("x_post", ["x_drink"], ["rosas_tab"]), 1), 1);
    expect(caseShape(s)).toEqual(["0/40"]);
  });

  it("Bootlegger's Truck: past Drunk 2 the penalty is gone and the limit is 1 higher", () => {
    const at = (drunk: number, relics: string[]) => spendLimit(withDrunk(begin("x_post", ["x_boot"], relics), drunk));
    expect([at(2, ["bootleggers_truck"]), at(3, ["bootleggers_truck"]), at(5, ["bootleggers_truck"])]).toEqual([2, 3, 3]);
    expect([at(2, []), at(3, []), at(4, [])]).toEqual([2, 1, 0]);
  });
});
