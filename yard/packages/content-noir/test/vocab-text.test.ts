// Bible part 4's printed text for every card and relic that uses a section 10
// addition, rendered from the data a content author writes for it. The text
// functions sit beside each operation, count, hook and static, so this is the
// check that text and behaviour come from one place.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Amount, CardDef, CardFace, Condition, Count, Effect, Game, HabitCardDef, Op, Passives, RelicDef, StaticMod, Trigger } from "@yard/core";
import { cardId, cardText, observe, relicId, relicText, upgradeText } from "@yard/core";
import * as contentNoir from "../src/index.ts";
import { literals, sourceStrings } from "../../lint/src/source-strings.ts";
import { caseOf, gameWith, play, POST, start, sym } from "./verify/helpers.ts";

const { noir } = contentNoir;
const tc = { game: noir, combat: null } as const;
const chosen = { sel: "chosen" } as const;
const player = { sel: "player" } as const;
const allEnemies = { sel: "allEnemies" } as const;
const per = (of: Count, p = 1, base = 0): Amount => ({ base, per: p, of });
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const iff = (cond: Condition, then: Effect): Op => ({ op: "if", cond, then, else: [] });

const face = (effect: Effect, extra: Partial<CardFace> = {}): CardFace => ({ cost: 1, keywords: [], effect, ...extra });
function card(effect: Effect, extra: Partial<CardFace> = {}): CardDef {
  const f = face(effect, extra);
  return { id: cardId("t"), name: "t", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: f, upgraded: { ...f, cost: 0 } };
}
function habit(passives: Passives): HabitCardDef {
  const f = { cost: 1, keywords: [], effect: [], passives };
  return { id: cardId("h"), name: "h", rarity: "rare", archetype: "neutral", type: "habit", symbols: [], base: f, upgraded: { ...f, cost: 0 } };
}
const relic = (triggers: Trigger[], statics: StaticMod[] = []): RelicDef => ({ id: relicId("r"), name: "r", rarity: "common", passives: { triggers, statics } });
const on = (hook: string, effect: Effect, extra: object = {}): Trigger => ({ on: hook, when: null, effect, ...extra }) as Trigger;
const cond = (hook: string, when: Condition, effect: Effect, extra: object = {}): Trigger => ({ on: hook, when, effect, ...extra }) as Trigger;

const dmg = (amount: Amount, times: number | Amount = 1, target: { sel: "chosen" } | { sel: "allEnemies" } = chosen): Op => ({ op: "damage", amount, times, target });
const block = (amount: Amount): Op => ({ op: "block", amount });
const draw = (n: Amount): Op => ({ op: "draw", n });
const energy = (n: Amount): Op => ({ op: "gainEnergy", n });
const fill = (n: Amount, on?: "optional"): Op => (on === undefined ? { op: "fill", n } : { op: "fill", n, on });
const shaken = (n: Amount, target: { sel: "chosen" } | { sel: "allEnemies" } = chosen): Op => ({ op: "applyStatus", status: "shaken", stacks: n, target });
const delay = (...effect: Op[]): Op => ({ op: "delay", effect });

const T = (def: CardDef) => cardText(tc, def, false);
const R = (def: RelicDef) => relicText(tc, def);

describe("bible part 4: cards that use section 10's additions", () => {
  it.each<[string, CardDef, string]>([
    ["Spit on Your Hands (V18)", card([dmg(5)], { spent: [{ op: "gainGrit", n: 1 }] }), "Deal 5 damage. Spent: gain 1 Grit."],
    ["Combination (V2, V10)", card([dmg(4, per({ count: "playedThisTurn" }))]), "Deal 4 damage once for each card you played this turn."],
    ["Iron Jaw (V3)", card([block(per({ count: "statusStacks", status: "grit", target: player }, 2, 4))]), "Gain 4 Block, plus 2 for each Grit you have."],
    ["Low Blow (V3)", card([dmg(4), { op: "applyStatus", status: "exposed", stacks: per({ count: "statusStacks", status: "grit", target: player }), target: chosen }]), "Deal 4 damage. Apply Exposed equal to your Grit."],
    ["Throw Him Out (V9)", card([dmg(12), iff({ cond: "targetDefeated" }, [fill(1)])]), "Deal 12 damage. If this defeats the target, Fill 1."],
    ["Brass Tacks (V9)", card([dmg(8), iff({ cond: "targetDefeated" }, [draw(1)])]), "Deal 8 damage. If this defeats the target, draw 1 card."],
    ["Tip-Off (V12)", card([draw(2), { op: "topdeck", n: 2 }]), "Draw 2 cards. Put 2 cards from your hand on top of your draw pile."],
    ["Stack the Deck (V12)", card([{ op: "scry", n: 3 }, { op: "topdeck", n: 1 }]), "Scry 3. Put a card from your hand on top of your draw pile."],
    ["Crime Scene (V12)", card([{ op: "topdeck", n: 5 }, { op: "scry", n: 5 }, draw(5)], { keywords: ["exhaust"] }), "Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust."],
    ["Eyes Open (V8)", card([{ op: "scry", n: 3 }, iff(atLeast({ count: "windowSize" }, 4), [energy(1)])]), "Scry 3. If your window holds 4 or more cards, gain 1 energy."],
    ["Telegraphed (V8)", card([dmg(4, 2), iff(atLeast({ count: "windowSize" }, 4), [dmg(4, 2)])]), "Deal 4 damage twice. If your window holds 4 or more cards, deal 4 damage twice."],
    ["Talk Him Down (V3)", card([shaken(1), block(per({ count: "statusStacks", status: "shaken", target: chosen }, 2, 2))]), "Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target."],
    ["Twist the Knife (V3, V8)", card([shaken(2), iff(atLeast({ count: "statusStacks", status: "shaken", target: chosen }, 4), [fill(1)])]), "Apply 2 Shaken. If the target has 4 or more Shaken, Fill 1."],
    ["Cold Feet (V14)", card([{ op: "meter", n: 2 }, shaken(2, allEnemies)]), "Take 2 boxes off the rival's meter. Apply 2 Shaken to all enemies."],
    ["Beat Him to It (V14)", card([{ op: "meter", n: 2 }, draw(2)]), "Take 2 boxes off the rival's meter. Draw 2 cards."],
    ["Everybody Freeze (V17)", card([{ op: "changeIntent", target: allEnemies, to: "hesitate" }], { keywords: ["exhaust"] }), "Make every enemy Hesitate. Exhaust."],
    ["Jimmy (V5)", card([block(per({ count: "pairedInHand" }, 2, 4))]), "Gain 4 Block, plus 2 for each Paired card in your hand."],
    ["Inside Job (V16)", card([{ op: "giveBoth" }, draw(1)]), "The next card you play this turn has Both. Draw 1 card."],
    [
      "Marked Bill (V18, V11)",
      card([iff({ cond: "paired" }, [energy(1)])], { keywords: ["pocket", "exhaust"], spent: [delay(draw(1))] }),
      "Pocket. Paired: gain 1 energy. Spent: next turn, draw 1 card. Exhaust.",
    ],
    ["Index Cards (V18)", card([block(6)], { spent: [block(2)] }), "Gain 6 Block. Spent: gain 2 Block."],
    [
      "Lateral Thinking (V6, V8)",
      card([draw(2), iff(atLeast({ count: "differentSymbols", in: "otherCards" }, 4), [energy(1)])]),
      "Draw 2 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy.",
    ],
    ["Process of Elimination (V13)", card([{ op: "exhaustFromHand", n: 2 }, draw(2)]), "Exhaust up to 2 cards from your hand. Draw 2 cards."],
    ["Loose Thread (V18, V11)", card([draw(1)], { spent: [delay(draw(2))] }), "Draw 1 card. Spent: next turn, draw 2 cards."],
    ["Second Opinion (V15)", card([fill(2, "optional"), draw(1)]), "Fill 2 on the optional step. Draw 1 card."],
    ["Off the Books (V15)", card([fill(1, "optional")], { keywords: ["exhaust"] }), "Fill 1 on the optional step. Exhaust."],
    ["Elementary (V6)", card([dmg(per({ count: "differentSymbols", in: "window" }, 3))]), "Deal 3 damage for each different symbol in your window."],
    [
      "Leap of Logic (V6, V15)",
      card([fill(per({ count: "differentSymbols", in: "otherCards" }))], { keywords: ["exhaust"] }),
      "Fill 1 for each different symbol among the other cards in your hand. Exhaust.",
    ],
    [
      "Cross-Check (V6, V8)",
      card([{ op: "scry", n: 3 }, iff(atLeast({ count: "differentSymbols", in: "window" }, 4), [draw(2)])]),
      "Scry 3. If your window shows 4 or more different symbols, draw 2 cards.",
    ],
    ["Theory (V6, renamed count)", card([dmg(per({ count: "differentSymbols", in: "otherCards" }, 3))]), "Deal 3 damage for each different symbol among the other cards in your hand."],
    ["Fire Escape (V11)", card([block(5), delay(block(5))]), "Gain 5 Block. Next turn, gain 5 Block."],
    ["Burned Bridges (V7)", card([dmg(per({ count: "exhausted" }, 3, 4))]), "Deal 4 damage, plus 3 for each card Exhausted this case."],
    [
      "Clear Your Head (V13, V7)",
      card([{ op: "exhaustFromHand", n: 2 }, energy(per({ count: "exhausted" }))], { keywords: ["exhaust"] }),
      "Exhaust up to 2 cards from your hand. Gain 1 energy for each card Exhausted this case. Exhaust.",
    ],
    ["Night Owl (V18, V11)", card([draw(1)], { spent: [delay(energy(1), draw(1))] }), "Draw 1 card. Spent: next turn, gain 1 energy and draw 1 card."],
    ["Crowd Control (V4)", card([block(per({ count: "enemies" }, 3))]), "Gain 3 Block for each enemy."],
    ["Tip-Off", card([draw(per({ count: "aboutToAttack" }, 1))]), "Draw 1 card for each enemy about to attack."],
    ["Telegraphed", card([{ op: "if", cond: { cond: "targetAboutToAttack", is: true }, then: [block(12)], else: [] }]), "If the target is about to attack, gain 12 Block."],
    ["Tail Him", card([{ op: "if", cond: { cond: "targetAboutToAttack", is: false }, then: [draw(2)], else: [] }]), "If the target is not about to attack, draw 2 cards."],
    ["Snap Judgment (V2)", card([energy(per({ count: "playedThisTurn" }))], { keywords: ["exhaust"] }), "Gain 1 energy for each card you played this turn. Exhaust."],
    // The doubled pool's forms (its plan, section 5), on the plan's cards.
    ["Stiff-Arm (F3)", card([dmg(per({ count: "block" }))]), "Deal damage equal to your Block."],
    ["Dig In (F3)", card([block(per({ count: "block" }))]), "Gain Block equal to your Block."],
    ["F3's 'for each'", card([dmg(per({ count: "block" }, 2))]), "Deal 2 damage for each Block you have."],
  ])("%s", (_name, def, text) => {
    expect(T(def)).toBe(text);
  });

  it.each<[string, Passives, string]>([
    ["Mean Drunk (V23)", { triggers: [on("drinkPlayed", [{ op: "gainGrit", n: 1 }])], statics: [] }, "Whenever you play a Drink card, gain 1 Grit."],
    ["Bad Temper (V28)", { triggers: [on("statusApplied", [{ op: "gainGrit", n: 1 }], { to: "player", by: "enemy" })], statics: [] }, "Whenever an enemy applies a status to you, gain 1 Grit."],
    ["Back Alley Rules (V25)", { triggers: [on("enemyDefeated", [energy(1), draw(1)])], statics: [] }, "Whenever an enemy is defeated or flees on your turn, gain 1 energy and draw 1 card."],
    ["Long Way Round (V24)", { triggers: [on("scried", [draw(1)])], statics: [] }, "Whenever you scry, draw 1 card."],
    ["Ahead of the Story (V34a)", { triggers: [], statics: [{ mod: "spendFromWindow" }] }, "The front card of your window may be one of the cards you spend."],
    [
      "Case Board (V33, V8)",
      { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1, when: atLeast({ count: "windowSize" }, 4) }] },
      "If your window holds 4 or more cards, your spend limit is 1 higher.",
    ],
    ["The Long Con (V34b)", { triggers: [], statics: [{ mod: "enemyStatusesStay" }] }, "Exposed and Shaken on enemies do not drop."],
    ["Rainy Day Fund (V1, V20)", { triggers: [on("turnEnd", [block(per({ count: "energy" }, 3))])], statics: [] }, "At the end of your turn, gain 3 Block for each energy you have."],
    ["Double Dealing (V19)", { triggers: [cond("cardSpent", { cond: "paired" }, [fill(1)])], statics: [] }, "Whenever you spend a Paired card, Fill 1."],
    ["The Fix Is In (V31)", { triggers: [], statics: [{ mod: "endOfTurnKeep", which: "paired", to: "hand" }] }, "At the end of your turn, Paired cards left in your hand stay in your hand."],
    ["Train of Thought (V21, V11)", { triggers: [on("hunch", [delay(energy(1), draw(1))])], statics: [] }, "Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card."],
    ["Mind Palace (V29)", { triggers: [], statics: [{ mod: "hunchThreshold", n: 3 }] }, "Hunch needs 3 different symbols, not 4."],
    ["Filing System (V19)", { triggers: [on("cardSpent", [block(2)])], statics: [] }, "Whenever you spend a card, gain 2 Block."],
    ["Old Partner (V1, V8, V20)", { triggers: [cond("turnEnd", atLeast({ count: "energy" }, 1), [fill(1)])], statics: [] }, "At the end of your turn, if you have 1 or more energy, Fill 1."],
    // The doubled pool's forms (its plan, section 5), on the plan's cards.
    // The plan wrote "deal damage equal to your Block to all enemies"; the renderer puts the target first.
    ["Last Man Standing (F3, V20)", { triggers: [on("turnEnd", [dmg(per({ count: "block" }), 1, allEnemies)])], statics: [] }, "At the end of your turn, deal damage to all enemies equal to your Block."],
    [
      "Hothead (F4, V28)",
      { triggers: [on("statusApplied", [dmg(6, 1, allEnemies)], { to: "player", status: "grit" })], statics: [] },
      "Each time you gain any Grit, deal 6 damage to all enemies.",
    ],
    [
      "Mean Streak (F4, V28)",
      { triggers: [on("statusApplied", [{ op: "applyStatus", status: "bleeding", stacks: 2, target: allEnemies }], { to: "player", status: "grit" })], statics: [] },
      "Each time you gain any Grit, apply 2 Bleeding to all enemies.",
    ],
    ["Working Stiff (F2, V19)", { triggers: [cond("cardSpent", { cond: "subjectHas", has: "boot" }, [{ op: "gainGrit", n: 2 }])], statics: [] }, "Whenever you spend a boot card, gain 2 Grit."],
  ])("Habit %s", (_name, passives, text) => {
    const def = habit(passives);
    expect(T(def)).toBe(text);
    expect(upgradeText(tc, def)).toBe(`Costs 0. ${text}`);
  });
});

describe("a Habit's own text, before its passives (F5: it is in play as that text happens)", () => {
  const withText = (effect: Effect, passives: Passives): HabitCardDef => ({ ...habit(passives), base: { cost: 2, keywords: [], effect, passives }, upgraded: { cost: 2, keywords: [], effect, passives } });
  it.each<[string, Effect, Passives, string]>([
    [
      "Hothead (F4, F5)",
      [{ op: "gainGrit", n: 2 }],
      { triggers: [on("statusApplied", [dmg(6, 1, allEnemies)], { to: "player", status: "grit" })], statics: [] },
      "Gain 2 Grit. Each time you gain any Grit, deal 6 damage to all enemies.",
    ],
    ["Keep an Eye Out upgraded (F5, V24)", [{ op: "scry", n: 2 }], { triggers: [on("scried", [block(3)])], statics: [] }, "Scry 2. Whenever you scry, gain 3 Block."],
    ["Closing Argument upgraded (F5, V26)", [fill(1)], { triggers: [on("playerStepFilled", [dmg(14, 1, allEnemies)], { optional: false })], statics: [] }, "Fill 1. Whenever a step fills, deal 14 damage to all enemies."],
  ])("%s", (_name, effect, passives, text) => {
    expect(T(withText(effect, passives))).toBe(text);
  });
});

describe("bible part 4: relics that use section 10's additions", () => {
  const sl = (delta: number): Op => ({ op: "spendLimit", delta, lasts: "turn" });
  it.each<[string, RelicDef, string]>([
    ["Mouthguard (V28)", relic([on("statusApplied", [block(3)], { to: "player", by: "enemy" })]), "Whenever an enemy applies a status to you, gain 3 Block."],
    ["Lead Pipe (V25)", relic([on("enemyDefeated", [{ op: "gainGrit", n: 1 }])]), "Whenever an enemy is defeated or flees on your turn, gain 1 Grit."],
    ["Prize Belt (V25)", relic([on("enemyDefeated", [sl(1)])]), "Whenever an enemy is defeated or flees on your turn, your spend limit is 1 higher this turn."],
    ["Field Glasses (V24)", relic([on("scried", [dmg(2, 1, allEnemies)])]), "Whenever you scry, deal 2 damage to all enemies."],
    ["Flashlight (V20, V8, V11)", relic([cond("turnEnd", atLeast({ count: "windowSize" }, 3), [delay(energy(1))])]), "At the end of your turn, if your window holds 3 or more cards, next turn, gain 1 energy."],
    [
      "Bellboy's Tip (V31)",
      relic([], [{ mod: "endOfTurnKeep", which: "rightmost", to: "drawTop" }]),
      "At the end of your turn, the rightmost card left in your hand that is not Junk goes on top of your draw pile instead of to your discard pile.",
    ],
    ["Switchblade (V28)", relic([on("statusApplied", [{ op: "damage", amount: 2, times: 1, target: { sel: "subject" } }], { to: "enemy", status: "bleeding" })]), "Each time you apply any Bleeding to an enemy, deal 2 damage to it."],
    ["Forged Warrant (V17)", relic([cond("turnStart", { cond: "turnIs", turn: 1 }, [{ op: "changeIntent", target: allEnemies, to: "hesitate" }])]), "At the start of each case, make every enemy Hesitate."],
    ["Marked Deck (V19, V11)", relic([cond("cardSpent", { cond: "paired" }, [delay(draw(1))])]), "Whenever you spend a Paired card, next turn, draw 1 card."],
    ["Sleeve Holdout (V31)", relic([], [{ mod: "endOfTurnKeep", which: "leftmost", to: "hand" }]), "At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand."],
    ["Reading Glasses (V21)", relic([on("hunch", [block(4)])]), "Whenever you get a Hunch, gain 4 Block."],
    ["Fountain Pen (V22, V11)", relic([on("floor", [delay(draw(1))])]), "Whenever you spend 2 or more cards and none fits, next turn, draw 1 card."],
    [
      "Index Box (V6, V8, V16)",
      relic([cond("turnStart", atLeast({ count: "differentSymbols", in: "hand" }, 5), [{ op: "giveBoth" }])]),
      "Each turn, after you draw your hand, if it shows all 5 symbols, the first card you play has Both.",
    ],
    ["Swizzle Stick (V23)", relic([on("drinkPlayed", [{ op: "applyStatus", status: "exposed", stacks: 1, target: allEnemies }])]), "Whenever you play a Drink card, apply 1 Exposed to all enemies."],
    ["Bar Tab (V23)", relic([on("drinkPlayed", [draw(1)])]), "Whenever you play a Drink card, draw 1 card."],
    [
      "Breath Mints (V20, V8, V2's drink filter)",
      relic([cond("turnEnd", { cond: "compare", of: { count: "playedThisTurn", only: "drink" }, atMost: 0 }, [{ op: "addDrunk", n: -1 }])]),
      "At the end of your turn, if you played no Drink card this turn, your Drunk drops by 1.",
    ],
    ["Iron Liver (V34d)", relic([], [{ mod: "missPaid", extraCost: 1 }]), "Attack cards that will miss cost 1 more energy and hit."],
    [
      "Hair of the Dog (V23, V36)",
      relic([on("drinkPlayed", [{ op: "restoreSymbols" }])]),
      "Whenever you play a Drink card, the leftmost card in your hand with dead symbols gets them back.",
    ],
    ["Open Tab (V34c)", relic([], [{ mod: "deadSpendWild" }]), "Cards with dead symbols can be spent, and each shows 1 wild."],
    [
      "Bootlegger's Truck (V35)",
      relic([on("cardMissed", [{ op: "damage", amount: 5, times: 1, target: allEnemies }])]),
      "Whenever an Attack card misses, deal 5 damage to all enemies.",
    ],
    ["Pawn Ticket (V27)", relic([on("caseClosed", [{ op: "reward", grant: { grant: "gold", amount: 10 } }])]), "When you close a case, gain $10."],
    ["Shoeshine Kit (V27)", relic([on("caseClosed", [{ op: "heal", amount: 3 }])]), "When you close a case, heal 3."],
    ["Rabbit's Foot (V22)", relic([on("floor", [block(5)])]), "Whenever you spend 2 or more cards and none fits, gain 5 Block."],
    ["Ashtray (V7, V8)", relic([cond("turnStart", atLeast({ count: "exhausted" }, 3), [energy(1)])]), "At the start of your turn, if 3 or more cards are Exhausted this case, gain 1 energy."],
    ["Telephone Slug (V26, V11)", relic([on("playerStepFilled", [delay(energy(1))], { optional: false })]), "Whenever a step fills, next turn, gain 1 energy."],
    ["Ward Boss's Card (V14)", relic([cond("turnStart", { cond: "turnIs", turn: 3 }, [{ op: "meter", n: 2 }])]), "At the start of turn 3, take 2 boxes off the rival's meter."],
    ["Dime Novel (V26)", relic([on("playerStepFilled", [{ op: "heal", amount: 6 }], { optional: true })]), "Whenever the optional step fills, heal 6."],
    ["Rubber Stamp (V30)", relic([], [{ mod: "floorRule", wilds: 2 }]), "When you spend 2 or more cards and none fits, you get 2 wilds, not 1."],
    ["Getaway Car (V26)", relic([on("playerStepFilled", [shaken(1, allEnemies)], { optional: false })]), "Whenever a step fills, apply 1 Shaken to all enemies."],
    ["Union Card (V4, V8)", relic([cond("turnStart", atLeast({ count: "enemies" }, 3), [draw(1)])]), "At the start of your turn, if there are 3 or more enemies, draw 1 card."],
    ["Thermos (V34e)", relic([], [{ mod: "energyCarry", cap: 3 }]), "Unused energy carries over to your next turn, up to 3."],
    [
      "Typewriter (V33, V8, V2)",
      relic([], [{ mod: "spendLimitAlways", delta: 1, when: { cond: "compare", of: { count: "playedThisTurn" }, atMost: 1 } }]),
      "If you played 1 or fewer cards this turn, your spend limit is 1 higher.",
    ],
    ["Loaded Dice (V30)", relic([], [{ mod: "floorRule", minSpent: 1 }]), "Spend just 1 card that doesn't fit, and you get 1 wild anyway."],
    ["Pawnbroker's Loupe (V32)", relic([], [{ mod: "economy", field: "offerSize", delta: 1 }]), "Card rewards offer 1 more card."],
    ["Forged Library Card (V32)", relic([], [{ mod: "economy", field: "studyUpgrades", delta: 1 }]), "Study upgrades 3 cards, not 2."],
    ["Wanted Poster (V32)", relic([], [{ mod: "economy", field: "leadLifespan", delta: 1 }]), "Leads stay open 1 day longer."],
    ["Smoked Glasses (V34f)", relic([], [{ mod: "energyPerTurn", delta: 1 }, { mod: "hideIntents" }]), "Gain 1 more energy each turn. You cannot see enemy intents."],
    [
      "Desk Drawer (V31)",
      relic([], [{ mod: "endOfTurnKeep", which: "all", to: "hand" }, { mod: "drawPerTurn", delta: -1 }]),
      "Your hand is not discarded at the end of your turn. Draw 1 fewer card each turn.",
    ],
    ["Retainer (V32)", relic([], [{ mod: "energyPerTurn", delta: 1 }, { mod: "economy", field: "offerSize", delta: -1 }]), "Gain 1 more energy each turn. Card rewards offer 1 fewer card."],
    [
      "Late Hours (V32)",
      relic([], [{ mod: "energyPerTurn", delta: 1 }, { mod: "economy", field: "offDutyPerAct", delta: -1 }]),
      // The words table's name for an off-duty action (noirWords.dayOff, 2026-12-09).
      "Gain 1 more energy each turn. You may take 1 fewer day off in each act.",
    ],
    [
      "Lamp Pin (V29)",
      relic([], [{ mod: "drawPerTurn", delta: 2 }, { mod: "spendLimitAlways", delta: -1 }, { mod: "hunchThreshold", n: 6 }]),
      "Draw 2 more cards each turn. Your spend limit is 1 lower. Hunch never happens.",
    ],
    [
      "Head Start (V32)",
      relic([on("encounterStart", [fill(2)])], [{ mod: "economy", field: "healAfterCase", set: 0 }]),
      "You heal no HP when you close a case. At the start of each case, Fill 2.",
    ],
    // The doubled pool's forms (its plan, section 5), on the plan's relics.
    ["Shot Glass (F1, V8)", relic([], [{ mod: "scryBonus", n: 2, when: atLeast({ count: "drunk" }, 2) }]), "If your Drunk is 2 or more, whenever you scry, scry 2 more."],
    [
      "Range Finder (F4, V28, V6)",
      relic([on("statusApplied", [dmg(per({ count: "windowSize" }, 2), 1, allEnemies)], { to: "player", status: "grit" })]),
      "Each time you gain any Grit, deal 2 damage to all enemies for each card in your window.",
    ],
    ["F4 leaves another status as it was", relic([on("statusApplied", [block(3)], { to: "player", status: "exposed" })]), "Whenever Exposed is applied to you, gain 3 Block."],
    ["Sap Gloves (F3, V20, V8)", relic([cond("turnEnd", atLeast({ count: "block" }, 10), [dmg(5, 1, allEnemies)])]), "At the end of your turn, if you have 10 or more Block, deal 5 damage to all enemies."],
    ["Corkscrew (F2, V19, V11)", relic([cond("cardSpent", { cond: "subjectHas", has: "drink" }, [delay(energy(2))])]), "Whenever you spend a Drink card, next turn, gain 2 energy."],
    ["Monocle (F2, V19, V11)", relic([cond("cardSpent", { cond: "subjectHas", has: "lens" }, [delay(draw(1))])]), "Whenever you spend a lens card, next turn, draw 1 card."],
    ["F2 on a drawn card", relic([cond("cardDrawn", { cond: "subjectHas", has: "boot" }, [{ op: "gainGrit", n: 1 }])]), "Whenever you draw a card, if it is a boot card, gain 1 Grit."],
    ["Corner Booth (F6)", relic([], [{ mod: "drinkScries", n: 2 }]), "Whenever you play a Drink card, scry 2."],
    ["Shiner (F1, V8, V5)", relic([], [{ mod: "scryBonus", n: 2, when: atLeast({ count: "pairedInHand" }, 3) }]), "If 3 or more cards in your hand are Paired, whenever you scry, scry 2 more."],
  ])("%s", (_name, def, text) => {
    expect(R(def)).toBe(text);
  });
});

describe("text in combat (rule 47)", () => {
  it("a counted number of hits prints the number it comes to", () => {
    const combo: CardDef = { ...card([dmg(4, per({ count: "playedThisTurn" }))]), id: cardId("v_combo"), name: "v_combo" };
    const kase = caseOf("v_post", { enemies: [POST], steps: [{ key: "a", goals: [{ goal: "symbols", accepts: ["boot"], count: 9 }] as never }] });
    const game = gameWith({ cases: [kase], cards: [combo, sym("v_boot", "boot")] });
    let s = start(game, { case: "v_post", deck: ["v_combo", "v_boot", "v_boot", "v_boot", "v_boot", "v_boot"] });
    s = play(game, play(game, play(game, s, 2), 3), 4);
    const v = observe(game, s).screen;
    expect(v.view === "encounter" && v.hand.find((h) => h.uid === 1)?.text).toMatch(/^Deal 4 damage 3 times \(once for each .+\)\.$/);
  });
});

// Regression (the owner, BRIEF 5.14 and 5.17, 2026-12-08: the old hook "just doesn't fit", and it was "baked into
// everything"): no string a player reads names it, in any case or spelling. The strings are found as the story checks
// find them (packages/lint/src/story): every string in the content package's exports, and the literals and JSX text of the
// client's, the wiki's and the text game's sources, tests left out. "$4" is an amount a rule may name, and passes.
describe("the old hook, in no string a player reads", () => {
  const OLD_HOOK = /four[\s_.-]*dollars?|\b4\s*dollars?|four[\s_.-]*bills?|another[\s_.-]*dollars?/i;
  const YARD = fileURLToPath(new URL("../../../", import.meta.url));

  /** Every string reachable from a module's exports, with its path, as the story checks read a value's strings. */
  function stringsOf(mod: object): { readonly path: string; readonly text: string }[] {
    const out: { path: string; text: string }[] = [];
    const seen = new Set<unknown>();
    const walk = (v: unknown, path: string): void => {
      if (typeof v === "string") { if (/\s/.test(v.trim())) out.push({ path, text: v }); return; }
      if (typeof v !== "object" || v === null || seen.has(v)) return;
      seen.add(v);
      if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
      else for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
    };
    for (const [k, v] of Object.entries(mod)) walk(v, k);
    return out;
  }
  const named = (xs: readonly { readonly path: string; readonly text: string }[]) => xs.filter((x) => OLD_HOOK.test(x.text)).map((x) => `${x.path}: ${x.text}`);

  it("finds it in a content's string, and in a source's literals and JSX text but not its comments", () => {
    const name = ["Four", "Dollars"].join(" ");
    expect(named(stringsOf({ content: { relics: { r: { id: "r", name } } } }))).toEqual([`content.relics.r.name: ${name}`]);
    const src = `const a = <button>AGAIN, FROM THE ${name.toUpperCase()}</button>; // ${name} in a comment is not read\nconst b = "${name.toLowerCase().replace(" ", "-")}";`;
    expect(named(literals(src).map((l) => ({ path: "src", text: l.text })))).toEqual([`src: AGAIN, FROM THE ${name.toUpperCase()}`]);
    expect(OLD_HOOK.test(name.toLowerCase().replace(" ", "-")) && OLD_HOOK.test(name.replace(" ", ""))).toBe(true);
    expect(["Head Start", "Twelve Dollars and a Watch", "Marked Bill", "a dollar a body", "$40", "Miss it and you pay $4."].filter((t) => OLD_HOOK.test(t))).toEqual([]);
  });

  it("is in no string of the content: the cases, leads, relics, cards, people, story, city, words and wiki", () => {
    expect(named(stringsOf(contentNoir))).toEqual([]);
  });

  it.each([["the client", "packages/client/src"], ["the wiki", "packages/wiki/src"], ["the text game", "packages/protocol/src"], ["the play page", "tools/play-server"]])("is in none of %s's words", (_who, dir) => {
    expect(named(sourceStrings(YARD, [dir]))).toEqual([]);
  });

  it("is not the page's title", () => {
    const html = readFileSync(`${YARD}packages/client/index.html`, "utf8").replace(/<!--[\s\S]*?-->/g, "");
    expect(html.match(new RegExp(OLD_HOOK.source, "gi")) ?? []).toEqual([]);
  });
});

// Regression (the owner, 2026-12-09, on the opening line "Read me this carbon. Bring my Dot home.": "my guy these words
// are absolutely insane and you added a whole bunch of claudeslop text as well"; BRIEF 5.21, BUILD-WORDS.md W1): the word
// "carbon" is in no string a player reads. The table (docs/yard/noir/words/words.json) holds every such string's new
// words. The built game's strings are the content's (its exports, the wiki among them)
// and the client's sources' literals and JSX text. A built string that says it must be one WAITING names,
// which the table rewrites without it or cuts, until its unit lands. Check A (2026-12-09): the first form excused any old
// text the table rewrites, so the intro's carbon line put back after W1 passed; WAITING shrinks as units land instead.
describe('"carbon", in no string a player reads', () => {
  const YARD = fileURLToPath(new URL("../../../", import.meta.url));
  // The word, not a key or a token that holds it (`panel.a3.carbon`, `${P.carbon}`, an ink named carbon).
  const CARBON = /(?<![\w./$-])carbons?(?![\w/-])/i;
  type Entry = { readonly key: string; readonly old: string | null; readonly new: string | null };
  const table = (JSON.parse(readFileSync(`${YARD}../docs/yard/noir/words/words.json`, "utf8")) as { entries: Entry[] }).entries;
  /** The old strings the table rewrites without the word, or cuts. */
  const leaving = new Set(table.flatMap((e) => (e.old !== null && e.old !== e.new && (e.new === null || !CARBON.test(e.new)) ? [e.old] : [])));
  /** The built strings that still say it, each with the unit that rewrites or cuts it (BUILD-WORDS.md). A unit that
   *  lands takes its strings off this list: the last test below fails while the list names a string the game no longer
   *  shows, so a line put back after its unit landed is caught. */
  // W1 landed (the words build, 2026-12-09): its three strings are the table's now and none says the word. W3 and W4
  // landed (2026-12-09): Act 1's call went with the case card, and the office's caption with the caption. W10 landed
  // (2026-12-09): the new-run screen's quotation is cut. No built string says it now.
  const WAITING: ReadonlyMap<string, string> = new Map<string, string>([]);
  const content = (): { readonly path: string; readonly text: string }[] => {
    const out: { path: string; text: string }[] = [];
    const seen = new Set<unknown>();
    const walk = (v: unknown, path: string): void => {
      if (typeof v === "string") return void out.push({ path, text: v.trim() });
      if (typeof v !== "object" || v === null || seen.has(v)) return;
      seen.add(v);
      for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
    };
    for (const [k, v] of Object.entries(contentNoir)) walk(v, k);
    return out;
  };
  const client = () => sourceStrings(YARD, ["packages/client/src"]);
  const unanswered = (xs: readonly { readonly path: string; readonly text: string }[]) => xs.filter((x) => CARBON.test(x.text) && !WAITING.has(x.text)).map((x) => `${x.path}: ${x.text}`);

  it("finds the word in a line and passes a key or a token that holds it", () => {
    expect(["Read me this carbon.", "the carbon on the blotter", "Carbons, every one."].filter((t) => CARBON.test(t))).toHaveLength(3);
    expect(["panel.a3.carbon", 'fill="${P.carbon}"', "bg/carbon/desk", "carbonated"].filter((t) => CARBON.test(t))).toEqual([]);
    // A built line WAITING does not name is caught: the owner's own line (BRIEF 5.21) since W3 cut it with the case card.
    expect(unanswered([{ path: "plant", text: "Read me this carbon, Mr. Sloane." }])).toEqual(["plant: Read me this carbon, Mr. Sloane."]);
    const owners = "Ida Pruitt on the landing, smelling of lye: 'They say you stood up to your captain. Read me this carbon. Bring my Dot home.'";
    expect(unanswered([{ path: "call", text: owners }])).toEqual([`call: ${owners}`]);
  });

  it("waits only on strings the table rewrites without it or cuts", () => {
    expect([...WAITING.keys()].filter((t) => !leaving.has(t))).toEqual([]);
  });

  it("is in no new string of the table", () => {
    expect(table.filter((e) => e.new !== null && CARBON.test(e.new)).map((e) => `${e.key}: ${e.new}`)).toEqual([]);
  });

  it("is in a string of the content (the story, the cases, the wiki) only where WAITING names it", () => {
    expect(unanswered(content())).toEqual([]);
  });

  it("is in a string of the client only where WAITING names it", async () => {
    expect(unanswered(client())).toEqual([]);
  });

  it("waits only on strings the game still shows: a unit that lands takes its own off WAITING", async () => {
    const shown = new Set([...content(), ...(client())].map((x) => x.text));
    expect([...WAITING].filter(([t]) => !shown.has(t)).map(([t, unit]) => `${unit}: ${t}`)).toEqual([]);
  });
});

// Story v3 2.6, choice 1 (the owner, 2026-12-08, BRIEF 5.17: the game is Her Mark): on screen "mark" means only an X, a
// chalk sign or the Hill's choosing, which are the story's own lines. Regression (Her Mark stage 1's look, finding 7):
// the interface still used it for other things: "Uncommon (the marks)" on every card page of the wiki, "a red pencil
// mark" on an elite's lead, "Its marks show before you act", "marked to miss" on a card's tooltip.
describe("the interface's own words say \"mark\" only in two names and Ida's note", () => {
  const YARD = fileURLToPath(new URL("../../../", import.meta.url));
  // A word, not part of a class name or a token ("enc-tile-mark", "--mark", "data-rarity-mark").
  const MARK = /(?<![\w-])mark(s|ed|ing)?(?![\w-])/i;
  // The maintainer's ruling (2026-12-09, Her Mark stage 4, wave a): the card Marked Bill and the relic Marked Deck keep
  // their names, since a marked bill and a marked deck are idioms (a bill or a deck marked for a cheat), not the story's
  // mark. This test reads no card or relic name yet; a later widening to names keeps these two.
  // The words table (2026-12-09, BUILD-WORDS W11): the 1921 note's foot, «Ida Pruitt, her mark» around her X, is the
  // mark the title names, set on its painting (intro panel 4), not the interface's word.
  // The owner, 2026-12-20: the title is "Harrow, 1931" (it was "Her Mark"), so the old title is kept no more: on screen
  // it would be a stale name.
  const KEPT = /\b(Marked Bill|Marked Deck)\b|Ida Pruitt, her mark/g;
  const said = (text: string): boolean => MARK.test(text.replace(KEPT, ""));
  /** A template's text without its code: of each `${...}` only the strings in it are kept, those of a template inside it too. */
  const spoken = (text: string): string => {
    const open: ("text" | "code" | '"' | "'")[] = ["text"];
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const at = open.at(-1)!;
      const c = text[i]!;
      if (at === "code") {
        if (c === "}") open.pop();
        else if (c === "{") open.push("code");
        else if (c === "`") open.push("text");
        else if (c === '"' || c === "'") open.push(c);
        else continue;
        out += " ";
      } else if (at === "text" && c === "$" && text[i + 1] === "{") {
        open.push("code");
        i++;
      } else if (open.length > 1 && c === (at === "text" ? "`" : at)) open.pop();
      else out += c;
    }
    return out;
  };
  // A literal's words without its markup (a tag's attributes, an SVG's paths) or its code; a style sheet is no words at all.
  const words = (text: string): string => (/\{[^{}]*;[^{}]*\}/.test(spoken(text)) ? "" : spoken(text).replace(/<[^>]*>/g, " "));
  // The development checks and fixtures speak to a builder, not a player; brought.ts lists cards by their ids ("mark" is one).
  const forPlayers = (path: string): boolean => !/packages\/client\/src\/(shared\/hooks\/|run\/brought\.ts)|packages\/wiki\/src\/checks\.ts/.test(path);

  function strings(v: unknown, path: string, out: { path: string; text: string }[] = [], seen = new Set<unknown>()): { path: string; text: string }[] {
    if (typeof v === "string") out.push({ path, text: v });
    else if (typeof v === "object" && v !== null && !seen.has(v)) {
      seen.add(v);
      for (const [k, x] of Object.entries(v)) strings(x, `${path}.${k}`, out, seen);
    }
    return out;
  }

  it("finds the uses the look found and the old title, and passes a class name, the two idioms' names and Ida's note", () => {
    expect(["Uncommon (the marks)", "and a red pencil mark if its case holds an elite", "Its marks show before you act", "This turn's draw marked it to miss.", "Her Mark", "Her Mark is a roguelike deckbuilder"].filter(said)).toHaveLength(6);
    expect(["Harrow, 1931", "enc-tile-mark enc-tile-coming", "data-rarity-mark", "Marked Bill", "Marked Deck", "Ida Pruitt, her mark"].filter(said)).toEqual([]);
    expect(["her mark", "Tuesday's mark on the door"].filter(said)).toHaveLength(2);
    expect(["a marked bill", "Marked Bill's mark"].filter(said)).toHaveLength(2);
  });

  it("reads what a template says, not its code: a string in it, and a template in it, are words", () => {
    expect(words('<b>${mark("other")}As a run starts</b>').trim().replace(/\s+/g, " ")).toBe("other As a run starts");
    expect(said(words('${xs.map((x) => `<i>${esc(x)} the marks</i>`).join("")}'))).toBe(true);
    expect(said(words("<svg>${Object.entries(MARKS).map(([k, d]) => `<path d=\"${d}\"/>`)}</svg>"))).toBe(false);
  });

  it("is not in the wiki's rules, glossary or how-it-differs", () => {
    expect(strings(contentNoir.wiki, "wiki").filter((s) => said(s.text)).map((s) => `${s.path}: ${s.text}`)).toEqual([]);
  });

  it.each([["the client", "packages/client/src"], ["the wiki", "packages/wiki/src"], ["the play page", "tools/play-server"]])("is not in %s's words", (_who, dir) => {
    const hits = sourceStrings(YARD, [dir]).filter((s) => forPlayers(s.path) && said(words(s.text)));
    expect(hits.map((s) => `${s.path}: ${s.text}`)).toEqual([]);
  });
});

// R7 (story v2 BUILD R7; story v3 10.3; Her Mark stage 4, wave a, 2026-12-09): an optional step pays something small, so
// no screen tells a player that what he filled does nothing. Regression: the optional step's tooltip ended "The case never
// needs it.", the clue glyph said "The story remembers this." and the wiki's clue line "Sets a flag: the story remembers
// this." "does nothing" is not banned: rules 45, 57, 70 and 165 and Hesitate's lines say it truly.
describe("no string a player reads says a choice does nothing", () => {
  const YARD = fileURLToPath(new URL("../../../", import.meta.url));
  const BANNED = /never needs|remembers this|reads it yet|no effect/i;
  // The development checks speak to a builder, not a player.
  const forPlayers = (path: string): boolean => !/packages\/client\/src\/shared\/hooks\/|packages\/wiki\/src\/checks\.ts/.test(path);
  const found = (xs: readonly { readonly path: string; readonly text: string }[]) => xs.filter((x) => forPlayers(x.path) && BANNED.test(x.text)).map((x) => `${x.path}: ${x.text}`);

  function strings(v: unknown, path: string, out: { path: string; text: string }[] = [], seen = new Set<unknown>()): { path: string; text: string }[] {
    if (typeof v === "string") out.push({ path, text: v });
    else if (typeof v === "object" && v !== null && !seen.has(v)) {
      seen.add(v);
      for (const [k, x] of Object.entries(v)) strings(x, `${path}.${k}`, out, seen);
    }
    return out;
  }

  it("finds each phrase it bans, in any case, and passes \"does nothing\"", () => {
    const fault = ["If it fills: $10. The case never needs it.", "The story remembers this.", "Nothing in the game reads it yet.", "It has No Effect."];
    expect(found(fault.map((text) => ({ path: "x", text })))).toHaveLength(4);
    expect(found([{ path: "x", text: "A Rewrite aimed at a step that has filled does nothing." }])).toEqual([]);
  });

  it("is in no string of the content", () => {
    expect(found(strings(contentNoir, "content-noir"))).toEqual([]);
  });

  it.each([["the client", "packages/client/src"], ["the wiki", "packages/wiki/src"], ["the text game", "packages/protocol/src"], ["the content's sources", "packages/content-noir/src"]])("is in none of %s's words", (_who, dir) => {
    expect(found(sourceStrings(YARD, [dir]))).toEqual([]);
  });
});

// Story v2 C2 (Her Mark 4b): Act 2 is set at the Hale Colliery's Number Nine, a coal mine, not a subway dig, and the
// union's lawyers, not the Treasury, are after Coyle's books. No string a player reads in Act 2 says "Crown Line",
// "subway", "sandhog" or "Treasury", in any case: its cases, its leads, and the names of the kinds and people its cases show. Ids and art keys are not strings a player reads (the kinds
// keep the ids `sandhog` and `picket_captain`, the split's ruling 3). "Tunnel" is not banned: the table keeps "Shore up
// the tunnel".
describe("Act 2's setting words: no Crown Line, subway, sandhog or Treasury", () => {
  const YARD = fileURLToPath(new URL("../../../", import.meta.url));
  const OLD_SETTING = /crown\s+line|subways?|sandhogs?|treasury/i;
  /** What a player reads in Act 2's cases and leads, and the names of the kinds and people those cases show. */
  const act2Strings = (game: Game = noir): { readonly path: string; readonly text: string }[] => {
    const { cases, leads, enemies, people } = game.content;
    const act2 = Object.values(cases).filter((c) => c.act === 2);
    const kinds = new Set(act2.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((s) => s.enemy)));
    const seen = new Set(act2.flatMap((c) => [...c.people, ...c.beats.flatMap((b) => b.people ?? [])].map((p) => p.who)));
    const names = <T extends { readonly name: string }>(of: string, all: Readonly<Record<string, T>>, ids: ReadonlySet<string>) =>
      [...ids].flatMap((id) => (all[id] === undefined ? [] : [{ path: `${of}.${id}.name`, text: all[id].name }]));
    // A string with a space is a player's; an id or an art key has none, and the kinds keep theirs (ruling 3).
    const texts = (v: unknown, path: string): { path: string; text: string }[] =>
      typeof v === "string" ? (/\s/.test(v.trim()) ? [{ path, text: v }] : []) : typeof v === "object" && v !== null ? Object.entries(v).flatMap(([k, x]) => texts(x, `${path}.${k}`)) : [];
    return [
      ...texts(act2, "cases"), ...texts(Object.values(leads).filter((l) => l.act === 2), "leads"),
      ...names("enemies", enemies, kinds as ReadonlySet<string>), ...names("people", people, seen as ReadonlySet<string>),
    ];
  };
  const said = (xs: readonly { readonly path: string; readonly text: string }[]) => xs.filter((x) => OLD_SETTING.test(x.text)).map((x) => `${x.path}: ${x.text}`);

  it("finds a planted sandhog in an Act 2 string, and passes the tunnel and the kinds' names", () => {
    const mine = noir.content.enemies["sandhog" as never]!;
    const planted = { ...noir, content: { ...noir.content, enemies: { ...noir.content.enemies, [mine.id]: { ...mine, name: "Sandhog" } } } };
    expect(said(act2Strings(planted))).toEqual(["enemies.sandhog.name: Sandhog"]);
    expect(said([{ path: "k", text: "Shore up the tunnel" }, { path: "k", text: "Number Nine" }])).toEqual([]);
    expect(act2Strings()).toContainEqual({ path: "enemies.sandhog.name", text: "Miner" });
  });

  it("is in no string of Act 2", () => {
    const all = act2Strings();
    expect(all.length).toBeGreaterThan(200);
    expect(said(all)).toEqual([]);
  });
});
