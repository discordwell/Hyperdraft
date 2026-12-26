// Bible part 4 section 6: the 10 bridge cards, one per pair of archetypes, in
// the section's table order. Bar Brawl, Double Cross, Hit Him with Everything and Rumor Mill are
// part 1's samples.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the multi-hits and
// the plain hits hit harder or more often, and Telegraphed's window is 2 (legwork.ts).

import type { CardDef, Condition, Count, Effect, HabitFace, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, draw, drink, face, fill, gainEnergy, ifAttacking, ifPaired, ifQuiet, player, scry } from "../dsl.ts";

// 2026-12-06, BRIEF 5.10 (narrow conditions): 3, which Snoop's own Scry 3 opens, not 4; the window's size is 2 on extra
// loose (the file's head).
const windowAtLeast2 = { cond: "compare", of: { count: "windowSize" }, atLeast: 2 } as const;
const windowShows3 = { cond: "compare", of: { count: "differentSymbols", in: "window" }, atLeast: 3 } as const;

// The doubled pool (plan 2026-12-19, section 4, Bridges): a Habit's own play text (form F5: the Habit is in play first,
// so Mean Streak's own Grit lands with it listening).
const habit = (cost: number, passives: Passives, effect: Effect = []): HabitFace => ({ ...face(cost, effect), passives });
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];
const ifThen = (cond: Condition, ...then: Effect): Effect => [{ op: "if", cond, then, else: [] }];
const window: Count = { count: "windowSize" };
const windowSymbols: Count = { count: "differentSymbols", in: "window" };
const statusesOnTarget: Count = { count: "differentStatusesOn", target: chosen };
const otherCards: Count = { count: "differentSymbols", in: "otherCards" };
const grit: Count = { count: "statusStacks", status: "grit", target: player };
// Form F4: a statusApplied trigger on your Grit prints "Whenever you gain Grit".
const meanStreak: Passives = { triggers: [{ on: "statusApplied", to: "player", status: "grit", when: null, effect: [apply("bleeding", 2, allEnemies)] }], statics: [] };

export const bridgeCards: readonly CardDef[] = [
  {
    id: cardId("telegraphed"), name: "Telegraphed", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "lens"],
    base: face(2, [damage(12), ifAttacking([block(12)])]),
    upgraded: face(2, [damage(14), block({ base: 0, per: 1, of: { count: "blow", target: chosen } })]),
  },
  {
    id: cardId("bar_brawl"), name: "Bar Brawl", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "lips"],
    base: face(2, [damage(4, { times: 3, target: allEnemies })]),
    upgraded: face(2, [damage(4, { times: { base: 3, per: 1, of: { count: "drunk" } }, target: allEnemies })]),
  },
  {
    id: cardId("double_cross"), name: "Double Cross", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "key"],
    // The handshake, then the sap: a man who Hesitates is not about to attack, so what stops him sets this up.
    base: face(1, [ifQuiet([damage(16)], [damage(7)])]),
    upgraded: face(1, [damage(8, { times: { base: 1, per: 1, of: { count: "quiet" } } })]),
  },
  {
    id: cardId("theory"), name: "Hit Him with Everything", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "book"],
    // 2026-12-06, BRIEF 5.10 (multi-hits times Grit): one hit and one more for each different symbol among the other cards
    // in hand, so every hit carries Grit. Elementary, the same card read from the window, merged into it (act1-rulings
    // 16-17); it topped out at one hit of 15 (20).
    base: face(1, [damage(4, { times: { base: 1, per: 1, of: { count: "differentSymbols", in: "otherCards" } } })]),
    upgraded: face(1, [damage(4, { times: { base: 1, per: 1, of: { count: "differentSymbols", in: "otherCards" } } }), { op: "if", cond: { cond: "targetDefeated" }, then: [{ op: "hunch" }], else: [] }]),
  },
  {
    id: cardId("dig_up_dirt"), name: "Dig Up Dirt", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "lips"],
    base: face(1, [apply("exposed", { base: 1, per: 1, of: { count: "filledSteps" } }, allEnemies)]),
    upgraded: face(0, [apply("exposed", { base: 1, per: 1, of: { count: "filledSteps" } }, allEnemies)]),
  },
  {
    id: cardId("stack_the_deck"), name: "Stack the Deck", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "key"],
    base: face(0, [{ op: "topdeck", n: 2 }, ...nextTurn(gainEnergy(2))]),
    upgraded: face(0, [{ op: "topdeck", n: 2 }, ...nextTurn(gainEnergy(2), draw(2))]),
  },
  {
    id: cardId("cross_check"), name: "Cross-Check", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "book"],
    base: face(1, [scry(3), { op: "if", cond: windowShows3, then: [draw(2)], else: [] }]),
    upgraded: face(1, [scry(3), draw({ base: 0, per: 1, of: windowSymbols })]),
  },
  {
    id: cardId("squeeze"), name: "Squeeze", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "key"],
    base: face(0, [gainEnergy({ base: 0, per: 1, of: statusesOnTarget })], ["exhaust"]),
    upgraded: face(0, [apply("shaken", 1), gainEnergy({ base: 0, per: 1, of: statusesOnTarget })], ["exhaust"]),
  },
  {
    id: cardId("rumor_mill"), name: "Rumor Mill", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "book"],
    base: face(1, [apply("exposed", 1), apply("shaken", 1), { op: "spread" }]),
    upgraded: face(1, [apply("exposed", 1), apply("shaken", 1), apply("bleeding", 4), { op: "spread" }]),
  },
  {
    id: cardId("filing_system"), name: "Filing System", rarity: "uncommon", archetype: "bridge", type: "habit", symbols: ["key", "book"],
    base: { ...face(1, []), passives: { triggers: [{ on: "cardSpent", when: null, effect: [block(2)] }], statics: [] } },
    upgraded: { ...face(0, []), passives: { triggers: [{ on: "cardSpent", when: null, effect: [block(2)] }], statics: [] } },
  },
  // The doubled pool (plan 2026-12-19, section 4, Bridges): 10 more, again one for each pair of decks by their symbols.
  {
    // Called now, sunk next turn: it lands where he will be, on what you put on him meanwhile (engine/later.ts runLines: with him gone, on whoever has the most health).
    id: cardId("called_shot"), name: "Called Shot", rarity: "common", archetype: "bridge", type: "attack", symbols: ["boot", "lens"],
    base: face(1, nextTurn(damage(18))),
    upgraded: face(1, [{ op: "delay", effect: [damage(18)], turns: 2 }]),
  },
  {
    id: cardId("mean_streak"), name: "Mean Streak", rarity: "uncommon", archetype: "bridge", type: "habit", symbols: ["boot", "lips"],
    base: habit(1, meanStreak, [{ op: "gainGrit", n: 2 }]),
    upgraded: habit(0, meanStreak, [{ op: "gainGrit", n: 2 }]),
  },
  {
    // You hold the door open yourself, and hit whoever walks in. With nobody left to come the last ones come once more, once a case, so it is no dead card late in one.
    id: cardId("come_on_in"), name: "Come On In", rarity: "common", archetype: "bridge", type: "attack", symbols: ["boot", "key"],
    base: face(1, [{ op: "call", waves: 1, again: true }, damage(12, { target: { sel: "cameIn" } })]),
    upgraded: face(1, [{ op: "call", waves: 1, again: true }, damage(12, { target: { sel: "cameIn" } }), fill({ base: 0, per: 1, of: { count: "cameIn" } })]),
  },
  {
    // The worse you aim, the more of the room you hit: what a drunk hand marks Miss swings at everybody. It pours for itself, five at once: two Attacks in five the turn after, then one in five.
    id: cardId("drunk_and_disorderly"), name: "Drunk and Disorderly", rarity: "uncommon", archetype: "bridge", type: "habit", symbols: ["boot", "lips"],
    base: habit(1, { triggers: [], statics: [{ mod: "drunkSweep", times: 1 }] }, [drink(5)]),
    upgraded: habit(1, { triggers: [], statics: [{ mod: "drunkSweep", times: 2 }] }, [drink(5)]),
  },
  {
    // Somebody did it, and you say who. What he is worth is read as you pin it on him, so before you hit him.
    id: cardId("pin_it_on_him"), name: "Pin It on Him", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "book"],
    base: face(1, [{ op: "pin", target: chosen, per: 10 }], ["exhaust"]),
    upgraded: face(1, [{ op: "pin", target: chosen, per: 10 }]),
  },
  {
    // It will look different in the morning. A night on which nothing goes on the case is the price.
    id: cardId("sleep_on_it"), name: "Sleep on It", rarity: "common", archetype: "bridge", type: "skill", symbols: ["lens", "book"],
    base: face(0, [{ op: "sleepOn" }]),
    upgraded: face(0, [{ op: "sleepOn", all: true }]),
  },
  {
    // Nobody is only an enemy here: any card, laid in his hand and not on the case, and he looks the other way.
    id: cardId("every_man_has_his_price"), name: "Every Man Has His Price", rarity: "uncommon", archetype: "bridge", type: "habit", symbols: ["lips", "key"],
    base: habit(0, { triggers: [], statics: [{ mod: "bribe", times: 1 }] }),
    upgraded: habit(0, { triggers: [], statics: [{ mod: "bribe", times: 2 }] }),
  },
  {
    // You tear up the case to hit him with it: what you have pieced together is worth more in the fist than on the wall.
    id: cardId("the_murder_weapon"), name: "The Murder Weapon", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "book"],
    base: face(1, [{ op: "takeSymbols" }, damage({ base: 8, per: 10, of: { count: "torn" } })]),
    upgraded: face(1, [{ op: "takeSymbols" }, damage({ base: 8, per: 10, of: { count: "torn" } }), { op: "if", cond: { cond: "targetDefeated" }, then: [{ op: "putSymbolsBack" }], else: [] }]),
  },
  {
    id: cardId("knock_heads"), name: "Knock Heads", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "key"],
    base: face(1, [damage(5, { target: allEnemies }), ifPaired([damage(5, { target: allEnemies })])]),
    upgraded: face(1, [damage(5, { target: allEnemies }), ifPaired([damage(5, { times: 2, target: allEnemies })])]),
  },
  {
    id: cardId("shake_him_down"), name: "Shake the Truth Out", rarity: "common", archetype: "bridge", type: "attack", symbols: ["boot", "book"],
    base: face(1, [damage(6), ...ifThen(atLeast(grit, 4), fill(1))]),
    upgraded: face(1, [{ op: "gainGrit", n: 1 }, damage(6), ...ifThen(atLeast(grit, 4), fill(1))]),
  },
  {
    // He tells you everything, then he tells them: the case moves and every man in the room hits harder for it.
    id: cardId("stool_pigeon"), name: "Stool Pigeon", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "lips"],
    base: face(1, [fill(2), apply("grit", 2, allEnemies)]),
    upgraded: face(1, [fill({ base: 2, per: 1, of: { count: "enemies" } }), apply("grit", 2, allEnemies)]),
  },
  {
    id: cardId("spotter"), name: "Spotter", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "key"],
    base: face(0, [scry(2), ifPaired([{ op: "gainGrit", n: 1 }])], ["onceATurn"]),
    upgraded: face(0, [scry(2), ifPaired([{ op: "gainGrit", n: { base: 0, per: 1, of: window } }])], ["onceATurn"]),
  },
  {
    id: cardId("cast_a_wide_net"), name: "Cast a Wide Net", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lens", "book"],
    base: face(1, [scry(3), apply("shaken", { base: 0, per: 1, of: windowSymbols }, allEnemies)]),
    upgraded: face(1, [scry(3), apply("shaken", { base: 0, per: 1, of: windowSymbols }, allEnemies), apply("exposed", { base: 0, per: 1, of: windowSymbols }, allEnemies)]),
  },
  {
    id: cardId("three_card_monte"), name: "Three-Card Monte", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "key"],
    base: face(1, [draw(1), { op: "setPaired", all: true }]),
    upgraded: face(0, [draw(1), { op: "setPaired", all: true }], ["onceATurn"]),
  },
  {
    id: cardId("get_it_in_writing"), name: "Get It in Writing", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "book"],
    base: face(1, [draw(1), ...ifThen(atLeast({ count: "differentStatusesOn", target: chosen }, 2), fill(1))]),
    upgraded: face(1, [apply("shaken", 1), draw(1), ...ifThen(atLeast({ count: "differentStatusesOn", target: chosen }, 2), fill(1))]),
  },
];
