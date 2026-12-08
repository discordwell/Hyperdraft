// The vocabulary of bible part 4 section 10 (V1 to V34) and the Act 1
// additions, each through the real noir rules and the real `step`. Every
// ordering claim of section 10 has its own test, whose state gives a
// different result under the stated order than under a plausible wrong one.

import { describe, expect, it } from "vitest";
import type { GameState, Op } from "@yard/core";
import { cardUid, createLog, economyValue, giveRelic, legalActions, newRun, observe, relicId, seed, triggerFeedsItself } from "@yard/core";
import { A1_6, A1_MIDPOINT } from "../../src/index.ts";
import { act, caseShape, edit, enc, end, flatEvents, play, POST, scryKeep, setHand, start } from "./helpers.ts";
import { on, V_FLAG, vocabGame } from "./vocab-content.ts";

const G = vocabGame;

/** Six plain cards to pad a deck: the first hand is whatever comes before them. */
const pad = ["x_book", "x_book", "x_book", "x_book", "x_book", "x_book"];
const deckOf = (...first: string[]) => [...first, ...pad].slice(0, Math.max(first.length, 5) + 6);
const begin = (c: string, first: string[], relics: string[] = [], hp?: number): GameState =>
  start(G, { case: c, deck: deckOf(...first), relics, ...(hp === undefined ? {} : { hp }) });

const enemyHp = (s: GameState, uid: number) => enc(s).enemies.find((e) => e.uid === uid)?.hp;
const blockGained = (events: ReturnType<typeof act>["events"]) =>
  flatEvents(events).filter((e) => e.e === "block" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0).map((e) => e["delta"]);
const handUids = (s: GameState) => enc(s).piles.hand.map((h) => h.uid);

// ---------------------------------------------------------------------------

describe("counts V1-V7", () => {
  it("V1: `energy` is the energy you have as the operation runs", () => {
    const s = play(G, begin("x_post", ["x_eblock"]), 1);
    expect(enc(s).player.block).toBe(3);
  });

  it("V1 with V20 (order): read at rule 21 step 2, the turn's energy is still there before rule 17 empties it", () => {
    const { events } = act(G, begin("x_post", ["x_boot"], ["x_rainy"]), { t: "endTurn", spend: [], optionalFirst: false });
    expect(blockGained(events)).toEqual([9]);
  });

  it("V2 and V10: Combination hits once for each card whose play has finished this turn", () => {
    let s = begin("x_post", ["x_combo", "x_boot", "x_boot"]);
    s = play(G, play(G, s, 2), 3);
    s = play(G, s, 1, 1);
    expect(enemyHp(s, 1)).toBe(200 - 8);
  });

  it("V2: the card reading the count never counts itself, so a first Combination hits 0 times", () => {
    const s = play(G, begin("x_post", ["x_combo"]), 1, 1);
    expect(enemyHp(s, 1)).toBe(200);
  });

  it("V3: stacks of one status on the target, read after the earlier part applied them (rule 68)", () => {
    const s = play(G, begin("x_post", ["x_talk"]), 1, 1);
    expect(enc(s).player.block).toBe(2 + 2 * 2);
  });

  it("V3: stacks of a status you have", () => {
    const s = play(G, play(G, begin("x_post", ["x_knuckle", "x_jaw"]), 1), 2);
    expect(enc(s).player.block).toBe(4 + 2 * 2);
  });

  it("V4: enemies of any type on the board", () => {
    const s = play(G, begin("x_three", ["x_crowd"]), 1);
    expect(enc(s).player.block).toBe(9);
  });

  it("V5: Paired cards in your hand, the played card not among them", () => {
    let s = setHand(begin("x_post", ["x_jimmy", "x_boot", "x_boot", "x_lens"]), [1, 2, 3, 4], [1, 2, 3]);
    s = play(G, s, 1);
    expect(enc(s).player.block).toBe(4 + 2 * 2);
  });

  it("V6: different symbols among the other cards in your hand, wilds counting as none", () => {
    const s = play(G, setHand(begin("x_post", ["x_theory", "x_boot", "x_lens", "x_jimmy"]), [1, 2, 3, 4]), 1);
    expect(enc(s).player.block).toBe(2);
  });

  it("V6: different symbols in your window", () => {
    let s = begin("x_post", ["x_elementary", "x_book", "x_book", "x_book", "x_book", "x_lips", "x_key", "x_lips"]);
    s = edit(s, (c) => {
      const p = enc(c).piles;
      p.unseen = p.unseen.filter((u) => u !== 6 && u !== 7 && u !== 8);
      p.window = [cardUid(6), cardUid(7), cardUid(8)];
    });
    expect(enc(play(G, s, 1)).player.block).toBe(2);
  });

  it("V7: cards Exhausted this encounter", () => {
    const s = play(G, play(G, begin("x_post", ["x_exh", "x_burn"]), 1), 2);
    expect(enc(s).player.block).toBe(1);
  });
});

describe("conditions V8-V9", () => {
  it("V8: compare atLeast reads the count as the if is reached", () => {
    const s = begin("x_post", ["x_eyes", "x_boot", "x_boot", "x_boot", "x_boot", "x_lens", "x_lens"]);
    expect(enc(play(G, s, 1)).player.energy).toBe(3);
    const withWindow = edit(s, (c) => {
      const p = enc(c).piles;
      p.unseen = p.unseen.filter((u) => u !== 6 && u !== 7);
      p.window = [cardUid(6), cardUid(7)];
    });
    expect(enc(play(G, withWindow, 1)).player.energy).toBe(4);
  });

  it("V8: compare atMost", () => {
    const first = play(G, begin("x_post", ["x_first", "x_boot"]), 1);
    expect(enc(first).player.block).toBe(5);
    const second = play(G, play(G, begin("x_post", ["x_first", "x_boot"]), 2), 1);
    expect(enc(second).player.block).toBe(0);
  });

  it("V9: If this defeats the target, the clause happens; against a target that lives, it does not", () => {
    const kill = play(G, begin("x_defeat", ["x_throw"]), 1, 1);
    expect(caseShape(kill)).toEqual(["done", "1/40"]);
    const miss = play(G, begin("x_defeat", ["x_throw"]), 1, 2);
    expect(caseShape(miss)).toEqual(["open", "0/40"]);
  });
});

describe("operations V10-V17", () => {
  it("V10 (order): a counted number of hits is read once, as the operation starts", () => {
    // Three enemies: 3 hits. The first hit kills both Dummies, and the Post still takes all three.
    const s = play(G, begin("x_three", ["x_sweep"]), 1);
    expect(enemyHp(s, 3)).toBe(200 - 15);
  });

  it("V11: a delayed effect is shown until it happens, then happens next turn", () => {
    let s = play(G, begin("x_post", ["x_fire"]), 1);
    expect(enc(s).player.block).toBe(5);
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && v.nextTurn).toEqual(["Next turn: gain 5 Block"]);
    s = end(G, s);
    expect([enc(s).turn, enc(s).player.block, enc(s).delayed]).toEqual([2, 5, []]);
  });

  it("V11 (order): stored effects happen at the very end of rule 13, after start-of-turn relics", () => {
    const s = end(G, play(G, begin("x_post", ["x_delaygrit"], ["x_setdrunk2"]), 1));
    expect(enc(s).player.statuses.grit).toBe(2);
  });

  it("V12: you choose one card at a time, and the last one chosen is drawn first", () => {
    let s = play(G, begin("x_post", ["x_tip", "x_boot", "x_lens", "x_lips", "x_key"]), 1);
    expect(enc(s).pending?.choice).toEqual({ choice: "topdeck", remaining: 2 });
    expect(legalActions(G, s).map((l) => l.key)).toEqual(["chooseCard:2", "chooseCard:3", "chooseCard:4", "chooseCard:5"]);
    s = act(G, s, { t: "chooseCard", card: cardUid(3) }).state;
    s = act(G, s, { t: "chooseCard", card: cardUid(5) }).state;
    expect([enc(s).pending, enc(s).piles.window]).toEqual([null, [5, 3]]);
    s = end(G, s);
    expect(handUids(s).slice(0, 2)).toEqual([5, 3]);
  });

  it("V12: a hand holding fewer cards than asked puts all of them back", () => {
    const s = play(G, setHand(begin("x_post", ["x_tip", "x_boot"]), [1, 2]), 1);
    expect(enc(s).pending?.choice).toEqual({ choice: "topdeck", remaining: 1 });
  });

  it("V13: up to N cards are Exhausted, Junk included, and done ends the choice and resumes the effect", () => {
    let s = play(G, begin("x_post", ["x_poe", "bruise", "x_lens", "x_lips", "x_key"]), 1);
    expect(legalActions(G, s).map((l) => l.key)).toEqual(["chooseCard:2", "chooseCard:3", "chooseCard:4", "chooseCard:5", "doneChoosing"]);
    s = act(G, s, { t: "chooseCard", card: cardUid(2) }).state;
    s = act(G, s, { t: "doneChoosing" }).state;
    expect(enc(s).piles.exhausted).toEqual([2]);
    expect(handUids(s)).toEqual([3, 4, 5, 6, 7]);
  });

  it("V14: boxes come off the rival's meter, never below 0, and a full meter is left alone", () => {
    let s = end(G, begin("x_rival", ["x_cold", "x_cold"]));
    expect(enc(s).progress.meter?.filled).toBe(1);
    s = play(G, setHand(s, [1, 2]), 1);
    expect(enc(s).progress.meter?.filled).toBe(0);
    const full = edit(s, (c) => Object.assign(enc(c).progress.meter!, { filled: 4, done: true }));
    expect(enc(play(G, full, 2)).progress.meter).toEqual({ size: 4, filled: 4, done: true });
  });

  it("V15: Fill on the optional step fills it and its reward happens at once", () => {
    const s = play(G, begin("x_opt", ["x_second"]), 1);
    expect(enc(s).progress.optional).toMatchObject({ placed: 2, filled: true });
    expect(s.run.flags).toEqual([V_FLAG]);
    expect(caseShape(s)).toEqual(["0/40"]);
  });

  it("V15: with no optional step, Fill on the optional step does nothing", () => {
    const s = play(G, begin("x_post", ["x_second"]), 1);
    expect(caseShape(s)).toEqual(["0/40"]);
  });

  it("V15 (order): a Fill in rule 21 step 2 joins the turn's symbols, so rule 27 places it after the lips that step 1 needs", () => {
    // Placed at once, the wild would take "1 of lips" and the spent lips would be lost on "1 of key".
    const s = end(G, setHand(begin("x_ab", ["x_lips"], ["x_partner"]), [1]), [1]);
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
  });

  it("V16: the next card you play has Both, and two markers in a row still mark one card", () => {
    let s = begin("x_post", ["x_job2", "x_lens", "x_lips"]);
    for (const uid of [1, 2, 3]) s = play(G, s, uid);
    expect(enc(s).turnState.bothPlayed).toEqual([2]);
    const spent = flatEvents(act(G, s, { t: "endTurn", spend: [], optionalFirst: false }).events).find((e) => e.e === "spent");
    expect(spent?.["cards"]).toEqual([2]);
  });

  it("V16: the marker lapses at the end of the turn", () => {
    const s = end(G, play(G, begin("x_post", ["x_job"]), 1));
    expect(enc(s).turnState.nextPlayHasBoth).toBe(false);
  });

  it("V17: every enemy's intent becomes Hesitate, and the Scene's is untouched (rule 49)", () => {
    const s = play(G, begin("x_biters", ["x_freeze"]), 1);
    expect(enc(s).enemies.map((e) => e.intent?.hesitate)).toEqual([true, true]);
    expect(enc(s).scene.intent?.hesitate).toBe(false);
  });
});

describe("Spent: text and its hook, V18-V19", () => {
  it("V18: a spent card does its Spent: text, and a played one does not", () => {
    expect(enc(end(G, begin("x_post", ["x_spit"]), [1])).player.statuses.grit).toBe(1);
    expect(enc(play(G, begin("x_post", ["x_spit"]), 1)).player.statuses.grit).toBe(0);
  });

  it("V18 (order): Spent: texts run left to right in the hand, whatever the uids", () => {
    const s = end(G, setHand(begin("x_post", ["x_set3", "x_set1"]), [2, 1]), [1, 2]);
    expect(enc(s).player.drunk).toBe(3 - 1);
  });

  it("V18 (order): Both cards' Spent: texts run after the hand's", () => {
    const s = play(G, play(G, setHand(begin("x_post", ["x_job", "x_set3", "x_set1"]), [1, 2, 3]), 1), 2);
    // Hand card 3 sets Drunk 1, then the Both card 2 sets 3; the next turn's start drops it to 2.
    expect(enc(end(G, s, [3])).player.drunk).toBe(2);
  });

  it("V18 (order): Spent: texts run after the Floor, so a Spent: Fill does not cancel it", () => {
    // Two boots on "1 of lips": nothing placed, the Floor's wild fills it, then the Spent: Fill goes on.
    const s = end(G, setHand(begin("x_lipsfloor", ["x_spentfill", "x_boot"]), [1, 2]), [1, 2]);
    expect(caseShape(s)).toEqual(["done", "1/40"]);
  });

  it("V18 (order): Spent: texts run before the rest of the hand is discarded", () => {
    const { events } = act(G, setHand(begin("x_post", ["x_spenthand", "x_key", "x_lens"]), [1, 2, 3]), { t: "endTurn", spend: [cardUid(1)], optionalFirst: false });
    expect(blockGained(events)).toEqual([2]);
  });

  it("V19: whenever you spend a card, once per spent card", () => {
    const { events } = act(G, setHand(begin("x_post", ["x_boot", "x_lens"], ["x_filing"]), [1, 2]), { t: "endTurn", spend: [cardUid(1), cardUid(2)], optionalFirst: false });
    expect(blockGained(events)).toEqual([2, 2]);
  });

  it("V19: a spent card counts as Paired if it was Paired as it left your hand", () => {
    const paired = end(G, setHand(begin("x_post", ["x_boot", "x_lens"], ["x_double"]), [1, 2], [1]), [1, 2]);
    expect(caseShape(paired)).toEqual([`${2 + 1}/40`]);
  });

  it("V19 (order): each card's cardSpent triggers run right after its own Spent: text", () => {
    // Interleaved: Drunk 1 then Grit 1, Drunk 3 then Grit 3. All texts first would give Grit 6.
    const s = end(G, setHand(begin("x_post", ["x_set1", "x_set3"], ["x_spentgrit"]), [1, 2]), [1, 2]);
    expect(enc(s).player.statuses.grit).toBe(4);
  });

  it("V19: a Both card fires it with the Paired state it had when played", () => {
    let s = setHand(begin("x_post", ["x_job", "x_lens", "x_boot"], ["x_double"]), [1, 2, 3], [2]);
    s = play(G, play(G, s, 1), 2);
    expect(caseShape(end(G, s))).toEqual([`${1 + 1}/40`]);
  });
});

describe("hooks V20-V28", () => {
  it("V21 (order): hunch triggers run after the Hunch and before placement, so their Fill is placed with the turn's symbols", () => {
    const { events } = act(G, setHand(begin("x_post", ["x_bootlens", "x_lipskey"], ["x_hunchfill", "x_reading"]), [1, 2]), {
      t: "endTurn",
      spend: [cardUid(1), cardUid(2)],
      optionalFirst: false,
    });
    const flat = flatEvents(events);
    expect(flat.filter((e) => e.e === "placed").map((e) => e["n"])).toEqual([4 + 1 + 1]);
    expect(blockGained(events)).toEqual([4]);
  });

  it("V22 (order): floor triggers run right after the Floor's wild is placed", () => {
    const { events } = act(G, setHand(begin("x_lipsfloor", ["x_boot", "x_boot"], ["x_rabbit"]), [1, 2]), {
      t: "endTurn",
      spend: [cardUid(1), cardUid(2)],
      optionalFirst: false,
    });
    const order = flatEvents(events).filter((e) => e.e === "floor" || e.e === "placed" || (e.e === "block" && (e["delta"] as number) > 0)).map((e) => e.e);
    expect(order).toEqual(["floor", "placed", "block"]);
  });

  it("V23 (order): drinkPlayed runs after the Drink card's play has finished, and Hip Flask's free Drink still fires it", () => {
    const s = play(G, begin("x_post", ["x_drink"], ["x_bartab", "hip_flask"]), 1);
    expect([enc(s).player.statuses.grit, enc(s).player.drunk]).toEqual([1, 0]);
  });

  it("V24 (order): scried fires once after the last card is placed, the bonus included, so its draw takes the front card", () => {
    let s = play(G, begin("x_post", ["x_scry2", "x_boot", "x_boot", "x_boot", "x_boot", "x_lens", "x_lips", "x_key"], ["x_longway", "pocket_loupe"]), 1);
    // The scry and its bonus show 3 cards at once; nothing is drawn until the one answer.
    expect(handUids(s)).toEqual([2, 3, 4, 5]);
    s = scryKeep(G, s, [8, 7, 6]);
    expect(handUids(s)).toEqual([2, 3, 4, 5, 8]);
    expect(enc(s).piles.window).toEqual([7, 6]);
  });

  it("V24: a scry that reveals nothing fires nothing (rule 90)", () => {
    const s = play(G, edit(begin("x_post", ["x_scry2"], ["x_longway"]), (c) => void (enc(c).piles.unseen = [])), 1);
    expect(handUids(s)).toEqual([2, 3, 4, 5]);
  });

  it("V25: once for each enemy defeated on your turn", () => {
    const s = play(G, begin("x_three", ["x_sweep"], ["x_backalley"]), 1);
    expect(enc(s).player.energy).toBe(3 + 2);
  });

  it("V25 (order): it runs after rule 69 filled the Defeat step", () => {
    const s = play(G, begin("x_defeat", ["x_throw"], ["x_defeatgrit"]), 1, 1);
    expect(enc(s).player.statuses.grit).toBe(1 + 1);
  });

  it("V25: an enemy that flees on your turn counts", () => {
    const s = end(G, setHand(begin("x_flee", ["x_lips"], ["x_defeatgrit"]), [1]), [1]);
    expect(enc(s).player.statuses.grit).toBe(1 + 1);
  });

  it("V25: an enemy defeated in the enemy turn fires nothing", () => {
    const s = end(G, play(G, begin("x_frail", ["x_bleed"], ["x_defeatgrit"]), 1, 1));
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([POST]);
    expect(enc(s).player.statuses.grit).toBe(0);
  });

  it("V26 (order): playerStepFilled runs after the enemies' when-any-step-fills reactions", () => {
    const { events } = act(G, setHand(begin("x_watch", ["x_lips"], ["x_slug"]), [1]), { t: "endTurn", spend: [cardUid(1)], optionalFirst: false });
    expect(blockGained(events)).toEqual([10]);
  });

  it("V26: never for the last step, since victory comes first (rule 39)", () => {
    const { events } = act(G, setHand(begin("x_one", ["x_lips"], ["x_slug"]), [1]), { t: "endTurn", spend: [cardUid(1)], optionalFirst: false });
    expect(blockGained(events)).toEqual([]);
  });

  it("V26 (order): with optional, it runs after the optional step's reward", () => {
    const s = play(G, begin("x_opt", ["x_second"], ["x_optflag"]), 1);
    expect(enc(s).player.block).toBe(3);
  });

  it("V27 (order): caseClosed runs after the heal and before the case's gold", () => {
    const { events } = act(G, setHand(begin("x_one", ["x_lips"], ["x_pawn"], 50), [1]), { t: "endTurn", spend: [cardUid(1)], optionalFirst: false });
    const order = flatEvents(events).filter((e) => e.e === "gold" || (e.e === "hp" && (e["delta"] as number) > 0)).map((e) => `${e.e}${e["delta"] as number}`);
    expect(order).toEqual(["hp5", "gold10", "gold15"]);
  });

  it("V28: status narrows the hook to one status", () => {
    const exposed = play(G, begin("x_post", ["x_exposed"], ["x_switch"]), 1, 1);
    expect(enemyHp(exposed, 1)).toBe(200);
    const bleeding = play(G, begin("x_post", ["x_bleed"], ["x_switch"]), 1, 1);
    expect(enemyHp(bleeding, 1)).toBe(198);
  });

  it("V28: by enemy counts only statuses an enemy applies, so your own Grit never fires it", () => {
    let s = play(G, play(G, begin("x_grab", ["x_badtemper", "x_knuckle"], ["x_mouth"]), 1), 2);
    expect([enc(s).player.statuses.grit, enc(s).player.block]).toEqual([2, 0]);
    // The Grab is an enemy's status: Bad Temper's Grit and the relic's Block.
    const { events } = act(G, s, { t: "endTurn", spend: [], optionalFirst: false });
    s = act(G, s, { t: "endTurn", spend: [], optionalFirst: false }).state;
    expect(enc(s).player.statuses.grit).toBe(3);
    expect(blockGained(events)).toEqual([3]);
  });

  it("V28: Bad Temper with Knuckle Up ends its turn (Tier 0: no trigger loop)", () => {
    const s = play(G, play(G, begin("x_post", ["x_badtemper", "x_knuckle"]), 1), 2);
    expect(enc(end(G, s)).turn).toBe(2);
  });

  it("V28 lint: a trigger whose effect fires its own unfiltered hook is caught, and the filters clear it", () => {
    const grit: Op[] = [{ op: "gainGrit", n: 1 }];
    expect(triggerFeedsItself(on("statusApplied", grit, { to: "player" }))).toBe(true);
    expect(triggerFeedsItself(on("statusApplied", grit, { to: "player", by: "enemy" }))).toBe(false);
    expect(triggerFeedsItself(on("statusApplied", grit, { to: "player", status: "exposed" }))).toBe(false);
    const shake: Op[] = [{ op: "applyStatus", status: "shaken", stacks: 1, target: { sel: "subject" } }];
    expect(triggerFeedsItself(on("statusApplied", shake, { to: "enemy" }))).toBe(true);
    expect(triggerFeedsItself(on("statusApplied", shake, { to: "enemy", status: "exposed" }))).toBe(false);
    expect(triggerFeedsItself(on("statusApplied", [{ op: "damage", amount: 3, times: 1, target: { sel: "subject" } }], { to: "enemy" }))).toBe(false);
  });
});

describe("statics V29-V34", () => {
  const spend = (s: GameState, uids: number[]) => act(G, s, { t: "endTurn", spend: uids.map(cardUid), optionalFirst: false }).events;
  const hunch = (events: ReturnType<typeof spend>) => flatEvents(events).find((e) => e.e === "hunch")?.["wilds"] ?? 0;
  const floor = (events: ReturnType<typeof spend>) => flatEvents(events).find((e) => e.e === "floor")?.["wilds"] ?? 0;

  it("V29: Hunch needs 3 different symbols under Mind Palace", () => {
    expect(hunch(spend(setHand(begin("x_post", ["x_bootlens", "x_lips"], ["x_mind"]), [1, 2]), [1, 2]))).toBe(1);
    expect(hunch(spend(setHand(begin("x_post", ["x_bootlens", "x_lips"]), [1, 2]), [1, 2]))).toBe(0);
  });

  it("V29: a threshold of 6 turns Hunch off, the 5-symbol bonus included, and the largest in force wins", () => {
    const s = setHand(begin("x_post", ["x_bootlens", "x_lipskey", "x_book"], ["x_mind", "x_lamp"]), [1, 2, 3]);
    expect(hunch(spend(edit(s, (c) => void (enc(c).turnState.spendDelta = 1)), [1, 2, 3]))).toBe(0);
  });

  it("V30: the Floor needs only 1 spent card, and gives 2 wilds only when 2 or more were spent", () => {
    expect(floor(spend(setHand(begin("x_lipsfloor", ["x_boot"], ["x_dice"]), [1]), [1]))).toBe(1);
    expect(floor(spend(setHand(begin("x_lipsfloor", ["x_boot"], ["x_dice", "x_stamp"]), [1]), [1]))).toBe(1);
    expect(floor(spend(setHand(begin("x_lipsfloor", ["x_boot", "x_boot"], ["x_stamp"]), [1, 2]), [1, 2]))).toBe(2);
  });

  it("V31: leftmost skips Junk and stays in place; Pocket cards are not candidates", () => {
    const s = end(G, setHand(begin("x_post", ["bruise", "x_pocket", "x_lens", "x_lips"], ["x_left"]), [1, 2, 3, 4]));
    expect(handUids(s).slice(0, 2)).toEqual([2, 3]);
    expect(enc(s).piles.discard.slice(-2)).toEqual([1, 4]);
  });

  it("V31: rightmost goes on top of the draw pile and is drawn first", () => {
    const s = end(G, setHand(begin("x_post", ["x_lens", "x_lips", "bruise"], ["x_right"]), [1, 2, 3]));
    expect(handUids(s)[0]).toBe(2);
  });

  it("V31: Paired cards stay Paired; all keeps Junk too; several pick in turn", () => {
    const paired = end(G, setHand(begin("x_post", ["x_lens", "x_lips", "x_key"], ["x_pairedkeep"]), [1, 2, 3], [1, 3]));
    expect(enc(paired).piles.hand.slice(0, 2)).toEqual([{ uid: 1, paired: true }, { uid: 3, paired: true }]);
    const all = end(G, setHand(begin("x_post", ["bruise", "x_lips"], ["x_all"]), [1, 2]));
    expect(handUids(all).slice(0, 2)).toEqual([1, 2]);
    const two = end(G, setHand(begin("x_post", ["x_lens", "x_lips", "x_key"], ["x_left", "x_left2"]), [1, 2, 3]));
    expect(handUids(two).slice(0, 2)).toEqual([1, 2]);
  });

  it("V32: card rewards offer economyValue's number, and a healAfterCase of 0 heals nothing", () => {
    const won = end(G, setHand(begin("x_one", ["x_lips"], ["x_offer4", "x_noheal"], 50), [1]), [1]);
    expect(won.screen.screen === "reward" && won.screen.queue[0]?.options.length).toBe(4);
    expect(won.run.hp).toBe(50);
  });

  it("V32: Study, off-duty actions and lead lifespans read the relics; a lifespan relic extends the leads already open, soured ones too", () => {
    const state = newRun(G, { seed: seed(3), difficulty: "regular" });
    state.run.leads = [
      { lead: A1_6, lastDay: 5, soured: false },
      { lead: A1_6, lastDay: 5, soured: true },
      { lead: A1_MIDPOINT, lastDay: 11, soured: false },
    ];
    const sim = { game: G, state, log: createLog(false) };
    for (const r of ["x_poster", "x_study", "x_late"]) giveRelic(sim, relicId(r));
    expect(state.run.leads.map((l) => l.lastDay)).toEqual([6, 6, 11]);
    expect([economyValueOf(state, "studyUpgrades"), economyValueOf(state, "offDutyPerAct")]).toEqual([3, 3]);
  });

  it("V33: a conditional spend limit is read live: 1 or fewer cards played gives a third spend", () => {
    let s = begin("x_post", ["x_boot", "x_lens", "x_lips", "x_key", "x_book"], ["x_typewriter"]);
    const widest = (st: GameState) => Math.max(...legalActions(G, st).map((l) => (l.action.t === "endTurn" ? l.action.spend.length : 0)));
    expect(widest(s)).toBe(3);
    s = play(G, s, 1);
    expect(widest(s)).toBe(3);
    s = play(G, s, 2);
    expect(widest(s)).toBe(2);
  });

  it("V34a: the window's front card may be spent; it is never Paired, goes to the discard pile, and its Spent: text runs last", () => {
    let s = begin("x_post", ["x_set3", "x_boot", "x_boot", "x_boot", "x_boot", "x_set1"], ["x_window", "x_double"]);
    s = edit(s, (c) => {
      const p = enc(c).piles;
      p.unseen = p.unseen.filter((u) => u !== 6);
      p.window = [cardUid(6)];
      p.hand[0]!.paired = true;
    });
    expect(legalActions(G, s).some((l) => l.key === "endTurn:1,6")).toBe(true);
    const r = act(G, s, { t: "endTurn", spend: [cardUid(1), cardUid(6)], optionalFirst: false });
    // The hand card sets Drunk 3, the window card then 1; turn 2 drops it to 0. Only the Paired hand card Fills.
    expect(enc(r.state).player.drunk).toBe(0);
    expect(caseShape(r.state)).toEqual([`${2 + 1}/40`]);
    expect(flatEvents(r.events).some((e) => e.e === "cardMoved" && e["card"] === 6 && e["from"] === "window" && e["to"] === "discard")).toBe(true);
  });

  it("V34b: Exposed and Shaken on enemies do not drop", () => {
    const stays = end(G, play(G, begin("x_post", ["x_exposed"], ["x_longcon"]), 1, 1));
    expect(enc(stays).enemies[0]!.statuses.exposed).toBe(1);
    expect(enc(end(G, stays)).enemies[0]!.statuses.exposed).toBe(1);
    // Without it, the first drop keeps the Exposed you put on (rule 76) and the second takes it.
    const drops = end(G, play(G, begin("x_post", ["x_exposed"]), 1, 1));
    expect(enc(drops).enemies[0]!.statuses.exposed).toBe(1);
    expect(enc(end(G, drops)).enemies[0]!.statuses.exposed).toBe(0);
  });

  // 2026-12-04: V34c and V34d were rewritten for drinking's third design (Rosa's Tab and Iron Liver).
  const deadFirst = (s: GameState): GameState => edit(s, (c) => void (enc(c).piles.hand[0]!.dead = true));
  const missFirst = (s: GameState): GameState => edit(s, (c) => void (enc(c).piles.hand[0]!.miss = true));

  it("V34c: a card with dead symbols is spendable only under deadSpendWild, and is spent as 1 wild, so Hunch reads no kind from it", () => {
    const keys = (s: GameState) => legalActions(G, s).map((l) => l.key);
    expect(keys(deadFirst(begin("x_post", ["x_lens", "x_lips", "x_key"])))).not.toContain("endTurn:1,2");
    const s = deadFirst(begin("x_post", ["x_lens", "x_lips", "x_key"], ["x_rosa"]));
    expect(keys(s)).toContain("endTurn:1,2");
    const r = act(G, s, { t: "endTurn", spend: [cardUid(1), cardUid(2)], optionalFirst: false });
    const spent = flatEvents(r.events).find((e) => e.e === "spent");
    expect(spent?.["symbols"]).toEqual(["lips", "wild"]);
    expect(caseShape(r.state)).toEqual(["2/40"]);
  });

  it("V34d: an Attack card marked to miss costs its cost plus the extra under missPaid, and hits", () => {
    const plain = play(G, missFirst(begin("x_post", ["x_throw"])), 1, 1);
    expect(enc(plain).enemies[0]!.hp).toBe(200);
    const s = missFirst(begin("x_post", ["x_throw"], ["x_liver"]));
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && v.hand[0]).toMatchObject({ miss: "paid", cost: 1, playable: true, why: null });
    const after = play(G, s, 1, 1);
    expect([enc(after).player.energy, enc(after).enemies[0]!.hp]).toEqual([3 - 1, 200 - 12]);
  });

  it("V34e: unused energy carries over up to the cap, and rule 13 adds to it", () => {
    const carry = end(G, play(G, begin("x_post", ["x_energy2"], ["x_thermos"]), 1));
    expect(enc(carry).player.energy).toBe(3 + 3);
    const shown = observe(G, begin("x_post", ["x_boot"], ["x_thermos"])).screen;
    expect(shown.view === "encounter" && shown.energyCarry).toBe(3);
  });

  it("V34f: enemy intents are hidden and left out of Incoming; the Scene's still shows", () => {
    const v = observe(G, begin("x_biters", ["x_boot"], ["x_glasses"])).screen;
    if (v.view !== "encounter") throw new Error("not an encounter");
    expect([v.intentsHidden, v.enemies.map((e) => e.intent), v.scene.intent?.text, v.incoming.total]).toEqual([true, [null, null], "Smoke: 1 damage to you", 1]);
  });
});

describe("Act 1 additions", () => {
  it("a summon may name a cast: the Nightbird's Mack arrives as Leon Hatch", () => {
    const s = end(G, begin("x_whistle", ["x_boot"]));
    expect(enc(s).enemies.map((e) => e.cast)).toEqual([null, "Leon Hatch"]);
  });

  it("a fromClosed cast rolls among the closed cases it lists, with a fallback", () => {
    const fresh = end(G, begin("x_fan", ["x_boot"]));
    expect(enc(fresh).enemies[1]?.cast).toBe("a yard man");
    const met = end(G, edit(begin("x_fan", ["x_boot"]), (c) => void c.run.closed.push("x_one" as never)));
    expect(enc(met).enemies[1]?.cast).toBe("June");
  });

  it("an attack's hits may count: Foreclose hits once for each Debtor, shown and dealt alike (rule 47)", () => {
    const s = begin("x_foreclose", ["x_boot"]);
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && v.enemies[0]?.intent?.parts).toEqual([{ part: "hit", how: null, hits: 2, perHit: 4, byThen: [] }]);
    expect(end(G, s).run.hp).toBe(70 - 8);
  });
});

function economyValueOf(state: GameState, field: "studyUpgrades" | "offDutyPerAct"): number {
  return economyValue(G, state.run, field);
}
