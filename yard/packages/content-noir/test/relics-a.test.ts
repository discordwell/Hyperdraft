// Bible part 4 sections 8.1 and 8.2: the archetype and drinking relics, each
// played through the real noir rules and the real `step` in a small hand-built
// state. Every conditional relic has a test for each branch. The cards, cases
// and enemies come from the vocabulary fixtures (verify/vocab-content.ts).

import { describe, expect, it } from "vitest";
import type { Effect, Game, GameState, RelicDef } from "@yard/core";
import { cardUid, indexById, OPS_ALLOWED_IN, observe, relicText, triggerFeedsItself } from "@yard/core";
import { archetypeRelics } from "../src/relics/archetype.ts";
import { drinkingRelics } from "../src/relics/drinking.ts";
import { act, accepted, notSample, caseShape, edit, enc, end, flatEvents, play, scryKeepAll, setHand, start } from "./verify/helpers.ts";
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

// ---------------------------------------------------------------------------

describe("text: each relic prints part 4's text", () => {
  const designed: Record<string, string> = {
    mouthguard: "Whenever an enemy applies a status to you, gain 3 Block.",
    lead_pipe: "Whenever an enemy is defeated on your turn, gain 2 Grit.",
    prize_belt: "Whenever an enemy is defeated on your turn, if your spend limit is 2 or less, your spend limit is 1 higher this turn.",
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
    expect(accepted(G, s, { t: "endTurn", spend: [2, 3, 4].map(cardUid), optionalFirst: false })).toBe(true);
    expect(accepted(G, s, { t: "endTurn", spend: [2, 3, 4, 5].map(cardUid), optionalFirst: false })).toBe(false);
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
    expect(accepted(G, s, { t: "endTurn", spend: [1, 2, 3, 4].map(cardUid), optionalFirst: false })).toBe(true);
    expect(accepted(G, s, { t: "endTurn", spend: [1, 2, 3, 4, 5].map(cardUid), optionalFirst: false })).toBe(false);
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
    expect(accepted(G, s, { t: "endTurn", spend: [1, 2].map(cardUid), optionalFirst: false })).toBe(true);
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
    expect(accepted(G, s, { t: "endTurn", spend: [2].map(cardUid), optionalFirst: false })).toBe(true);
    expect(accepted(G, s, { t: "endTurn", spend: [3].map(cardUid), optionalFirst: false })).toBe(false);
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

  it("Rosa's Tab: a card with dead symbols can be spent, and it shows 1 wild, so Hunch reads no kind from it", () => {
    const deadOne = (relics: string[]) => deadAt(begin("x_post", ["x_lens", "x_lips", "x_key", "x_book", "x_boot"], relics), 0);
    expect(accepted(G, deadOne([]), { t: "endTurn", spend: [1, 2].map(cardUid), optionalFirst: false })).toBe(false);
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
