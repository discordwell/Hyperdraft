// Bible part 4 section 3: the 26 Grifter (lips) reward cards, in the
// section's table order. Bluff, Mark, Every Angle and Con Artist are part 1's
// samples. The last 13 are the doubled pool's (2026-12-19).
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): Bleeding enough to
// be a plan, and statuses that pay; The Long Con is uncommon.

import type { Amount, CardDef, Condition, Count, Effect, HabitFace, Op, StaticMod, Trigger } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, draw, drink, face, fill, gainEnergy, ifAttacking, ifQuiet } from "../dsl.ts";

const shakenOnTarget: Count = { count: "statusStacks", status: "shaken", target: chosen };
const perShaken = (per: number, base: number): Amount => ({ base, per, of: shakenOnTarget });
const bleedingOnTarget: Count = { count: "statusStacks", status: "bleeding", target: chosen };
const perBleeding = (per: number, base: number): Amount => ({ base, per, of: bleedingOnTarget });
const freezeAll: Op = { op: "changeIntent", target: allEnemies, to: "hesitate" };

const habit = (cost: number, trigger: Trigger): HabitFace => ({ ...face(cost, []), passives: { triggers: [trigger], statics: [] } });
/** A Habit with a play text of its own (rule 5: in play before that text happens) and any passives. */
const habitWith = (cost: number, effect: Effect, triggers: readonly Trigger[], statics: readonly StaticMod[] = []): HabitFace => ({ ...face(cost, effect), passives: { triggers, statics } });

const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const statusesOnTarget: Count = { count: "differentStatusesOn", target: chosen };
const perStatus = (per: number, base: number): Amount => ({ base, per, of: statusesOnTarget });
const raise: Op = { op: "spendLimit", delta: 1, lasts: "turn" };
const freezeTarget: Op = { op: "changeIntent", target: chosen, to: "hesitate" };

const subject = { sel: "subject" } as const;
const talkedDown: Condition = { cond: "targetAtMost", health: perShaken(10, 0) };

// 2026-12-06, BRIEF 5.10 (the owner: "there's just not enough bleed"; a power that spikes in every deck): the Grifter's
// Demon Form, Spire's Noxious Fumes. With rule 77's decay of 1 a stack grows by 2 a turn, so a boss carries about 10 as
// turn 6 starts, and every application is one Con Artist and Switchblade read. The old text (Exposed and Shaken on
// enemies do not drop) was taken on 0 of 49 offers, and rule 76 now keeps the Exposed you put on.
const theLongCon: Trigger = { on: "turnStart", when: null, effect: [apply("bleeding", 4, allEnemies)] };
// Con Artist at Spire's Sadistic Nature's size (the statuses design): taken on 0 of 61 offers at 2 for 3.
const conArtist: Trigger = { on: "statusApplied", to: "enemy", when: null, effect: [damage(5, { target: subject })] };

// The doubled pool's Grifter triggers. Words Cut Deep is the deck's second power, the one road from Exposed to
// Bleeding (T1's one edge; nothing leads back). Form F5 lets the upgrade's own Exposed set it off.
const wordGetsAround: Trigger = { on: "statusApplied", to: "enemy", status: "exposed", when: null, effect: [apply("bleeding", 4, subject)] };
const dirtOnHim: Trigger = { on: "hunch", when: null, effect: [apply("exposed", 2, allEnemies)] };
const dirtOnHimUp: Trigger = { on: "hunch", when: null, effect: [apply("exposed", 2, allEnemies), apply("bleeding", 4, allEnemies)] };
const longMemory: StaticMod = { mod: "enemyStatusesStay" };

export const grifterCards: readonly CardDef[] = [
  {
    id: cardId("bluff"), name: "Bluff", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips", "lips"],
    base: face(1, [{ op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }], ["exhaust"]),
    upgraded: face(0, [{ op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }], ["exhaust"]),
  },
  {
    // You say something you shouldn't, and nobody calls for help, takes cover or spoils the case: they all swing at you.
    id: cardId("crack_wise"), name: "Crack Wise", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips"],
    base: face(1, [block(9), { op: "goad" }]),
    upgraded: face(1, [block(9), { op: "goad" }, gainEnergy({ base: 0, per: 1, of: { count: "goaded" } })]),
  },
  {
    id: cardId("get_under_his_skin"), name: "Get Under His Skin", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("exposed", 2), { op: "takeGrit", target: chosen }]),
    upgraded: face(1, [apply("exposed", 2, allEnemies), { op: "takeGrit", target: allEnemies }]),
  },
  {
    id: cardId("cheap_shot"), name: "Cheap Shot", rarity: "common", archetype: "grifter", type: "attack", symbols: ["boot", "wild"],
    base: face(1, [damage(6), apply("bleeding", 3)]),
    upgraded: face(0, [damage(6), apply("bleeding", 3)]),
  },
  {
    id: cardId("talk_him_down"), name: "Talk Him Down", rarity: "common", archetype: "grifter", type: "skill", symbols: ["key"],
    // What a pile of Shaken is for: past 10 health for each, he puts the bottle down and walks out, an elite or a boss too.
    base: face(1, [apply("shaken", 2), { op: "if", cond: talkedDown, then: [{ op: "flee", target: chosen }], else: [] }]),
    upgraded: face(1, [apply("shaken", 2), { op: "if", cond: talkedDown, then: [{ op: "flee", target: chosen }, fill(2)], else: [] }]),
  },
  {
    // Story v3 (2026-12-08): "Mark" on screen is the title's, so the card is Size Him Up; its id, effect and picture stay.
    id: cardId("mark"), name: "Size Him Up", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["lips", "key"],
    base: face(1, [ifAttacking([apply("bleeding", 6)], [draw(2)])]),
    upgraded: face(1, [apply("bleeding", 6), ifQuiet([draw(2)])]),
  },
  {
    id: cardId("every_angle"), name: "Every Angle", rarity: "uncommon", archetype: "grifter", type: "attack", symbols: ["lens", "lips"],
    base: face(1, [damage({ base: 5, per: 5, of: { count: "differentStatusesOn", target: { sel: "chosen" } } })]),
    upgraded: face(1, [damage(7, { times: { base: 1, per: 1, of: { count: "differentStatusesOn", target: chosen } } })]),
  },
  {
    // 2026-12-06, BRIEF 5.10 (multipliers that need the base first): Spire's Catalyst, in the slot Cold Feet left when
    // it merged into Beat Him to It (act1-rulings 16-17). Exhaust is its timing, not safety: doubling on every redraw
    // is geometric, and "double now or after the stack grows" is the decision. Upgraded it works the whole room.
    id: cardId("rub_salt_in"), name: "Rub Salt In", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("bleeding", 3), apply("bleeding", perBleeding(1, 0))], ["exhaust"]),
    upgraded: face(1, [apply("bleeding", 3, allEnemies), apply("bleeding", perBleeding(1, 0), allEnemies)], ["exhaust"]),
  },
  {
    // 2026-12-06, BRIEF 5.10 (statuses that pay in damage): the Bleeding cash-in, an Attack so Grit and Exposed count, and
    // it leaves the Bleeding ticking. The old card (Shaken, and Fill 1 at 4 Shaken) was taken on 0 of 65 offers.
    id: cardId("twist_the_knife"), name: "Twist the Knife", rarity: "uncommon", archetype: "grifter", type: "attack", symbols: ["boot"],
    base: face(1, [apply("bleeding", 3), damage(perBleeding(3, 4))]),
    upgraded: face(1, [apply("bleeding", 3), damage(perBleeding(3, 4)), { op: "bleedNow", target: chosen }]),
  },
  {
    id: cardId("mutual_friend"), name: "Mutual Friend", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["book"],
    base: face(1, [ifAttacking([{ op: "turnAround", target: chosen }])], ["exhaust"]),
    upgraded: face(1, [apply("exposed", 2, allEnemies), ifAttacking([{ op: "turnAround", target: chosen }])], ["exhaust"]),
  },
  {
    id: cardId("loose_lips"), name: "Loose Lips", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["wild"],
    base: { ...face(0, [apply("shaken", 1, allEnemies)]), spent: [apply("exposed", 1, allEnemies)] },
    upgraded: { ...face(0, [apply("shaken", { base: 0, per: 1, of: { count: "enemies" } }, allEnemies)]), spent: [apply("exposed", 1, allEnemies)] },
  },
  {
    id: cardId("con_artist"), name: "Con Artist", rarity: "rare", archetype: "grifter", type: "habit", symbols: ["lips"],
    base: habit(1, conArtist),
    upgraded: habit(0, conArtist),
  },
  {
    id: cardId("the_long_con"), name: "The Long Con", rarity: "uncommon", archetype: "grifter", type: "habit", symbols: ["lips", "key"],
    base: habit(1, theLongCon),
    upgraded: habit(0, theLongCon),
  },
  {
    id: cardId("everybody_freeze"), name: "Everybody Freeze", rarity: "rare", archetype: "grifter", type: "skill", symbols: ["lips", "book"],
    base: face(1, [freezeAll], ["exhaust"]),
    upgraded: face(0, [freezeAll], ["exhaust"]),
  },
  // 2026-12-19, the owner: "I'd like you to try doubling the number of cards!" The Grifter's 13 of the doubled pool.
  {
    id: cardId("kick_him_when_down"), name: "Kick Him When He's Down", rarity: "common", archetype: "grifter", type: "attack", symbols: ["lips"],
    base: face(1, [damage(6), { op: "if", cond: { cond: "targetHurt" }, then: [damage(6, { times: 2 })], else: [] }]),
    upgraded: face(1, [damage(6), { op: "if", cond: { cond: "targetHurt" }, then: [damage(6, { times: 2 })], else: [apply("bleeding", 6)] }]),
  },
  {
    id: cardId("bad_alibi"), name: "Bad Alibi", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("exposed", 2), draw(1)]),
    upgraded: face(1, [apply("exposed", 2, allEnemies), draw(2)]),
  },
  {
    id: cardId("spill_it"), name: "Spill It", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips", "key"],
    base: face(1, [draw(perStatus(1, 1))]),
    upgraded: face(1, [apply("shaken", 1), draw(perStatus(1, 1))]),
  },
  {
    id: cardId("a_little_pressure"), name: "A Little Pressure", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips", "key"],
    // It never leaves the hand while there is energy: a whole turn on one man, or pitched when the turn is done with it.
    base: face(1, [apply("bleeding", 3), { op: "comeBack", to: "hand" }]),
    upgraded: face(1, [apply("bleeding", 3), apply("shaken", 1), { op: "comeBack", to: "hand" }]),
  },
  {
    id: cardId("word_gets_around"), name: "Words Cut Deep", rarity: "uncommon", archetype: "grifter", type: "habit", symbols: ["lips"],
    base: habit(1, wordGetsAround),
    upgraded: habitWith(1, [apply("exposed", 2, allEnemies)], [wordGetsAround]),
  },
  {
    // Exhaust on both faces (T2): a Hesitate that comes back stalls a boss every turn it is drawn.
    id: cardId("lose_his_nerve"), name: "Lose His Nerve", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["wild"],
    base: face(1, [apply("shaken", 2), { op: "if", cond: atLeast(shakenOnTarget, 3), then: [freezeTarget], else: [] }], ["exhaust"]),
    upgraded: face(1, [apply("shaken", 2, allEnemies), { op: "if", cond: atLeast(shakenOnTarget, 3), then: [freezeTarget], else: [] }], ["exhaust"]),
  },
  {
    id: cardId("bleed_him_dry"), name: "Bleed Him Dry", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["boot", "book"],
    base: face(1, [apply("bleeding", perStatus(2, 2))]),
    upgraded: { ...face(1, [apply("bleeding", perStatus(2, 2))]), spent: [apply("bleeding", 2, allEnemies)] },
  },
  {
    id: cardId("buy_him_a_drink"), name: "Buy Him a Drink", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["lips", "wild"],
    base: face(0, [apply("shaken", 2), apply("exposed", 2), drink()]),
    upgraded: face(0, [apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies), drink()]),
  },
  {
    // Put the Screws On, not Lean On Him: leaning on a man to pressure him is about 1960. The key keeps the old name
    // (2026-12-20).
    id: cardId("lean_on_him"), name: "Put the Screws On", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["boot", "lips"],
    base: face(1, [apply("shaken", 1), apply("exposed", perShaken(1, 0))]),
    upgraded: { ...face(1, [apply("shaken", 1), apply("exposed", perShaken(1, 0))]), spent: [apply("exposed", 1, allEnemies)] },
  },
  {
    id: cardId("the_dirt_on_him"), name: "The Dirt on Him", rarity: "uncommon", archetype: "grifter", type: "habit", symbols: ["lips", "book"],
    base: habitWith(1, [apply("shaken", 2)], [dirtOnHim]),
    upgraded: habitWith(1, [apply("shaken", 2, allEnemies)], [dirtOnHimUp]),
  },
  {
    id: cardId("fast_talk"), name: "Fast Talk", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["key"],
    base: face(1, [apply("shaken", 1, allEnemies), raise]),
    upgraded: face(1, [apply("shaken", 1, allEnemies), apply("exposed", 1, allEnemies), raise]),
  },
  {
    id: cardId("long_memory"), name: "Long Memory", rarity: "rare", archetype: "grifter", type: "habit", symbols: ["lens", "lips"],
    base: habitWith(1, [], [], [longMemory]),
    upgraded: habitWith(1, [apply("exposed", 2, allEnemies), apply("shaken", 2, allEnemies)], [], [longMemory]),
  },
  {
    // An Attack card, so Grit adds to each hit and Exposed multiplies it (rule 64).
    id: cardId("curtains"), name: "Curtains", rarity: "rare", archetype: "grifter", type: "attack", symbols: ["lips"],
    base: face(1, [damage(perBleeding(1, 0), { times: 3 })], ["exhaust"]),
    upgraded: face(1, [damage(perBleeding(1, 0), { times: 3 })]),
  },
];
