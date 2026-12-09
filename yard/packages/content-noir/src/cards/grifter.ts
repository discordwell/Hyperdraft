// Bible part 4 section 3: the 13 Grifter (lips) reward cards, in the
// section's table order. Bluff, Mark, Every Angle and Con Artist are part 1's
// samples.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): Bleeding enough to
// be a plan, and statuses that pay; The Long Con is uncommon.

import type { Amount, CardDef, Count, HabitFace, Op, Trigger } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, chosen, damage, face } from "../dsl.ts";

const shakenOnTarget: Count = { count: "statusStacks", status: "shaken", target: chosen };
const perShaken = (per: number, base: number): Amount => ({ base, per, of: shakenOnTarget });
const bleedingOnTarget: Count = { count: "statusStacks", status: "bleeding", target: chosen };
const perBleeding = (per: number, base: number): Amount => ({ base, per, of: bleedingOnTarget });
const freezeAll: Op = { op: "changeIntent", target: allEnemies, to: "hesitate" };

const habit = (cost: number, trigger: Trigger): HabitFace => ({ ...face(cost, []), passives: { triggers: [trigger], statics: [] } });

const subject = { sel: "subject" } as const;

// 2026-12-06, BRIEF 5.10 (the owner: "there's just not enough bleed"; a power that spikes in every deck): the Grifter's
// Demon Form, Spire's Noxious Fumes. With rule 77's decay of 1 a stack grows by 2 a turn, so a boss carries about 10 as
// turn 6 starts, and every application is one Con Artist and Switchblade read. The old text (Exposed and Shaken on
// enemies do not drop) was taken on 0 of 49 offers, and rule 76 now keeps the Exposed you put on.
const theLongCon: Trigger = { on: "turnStart", when: null, effect: [apply("bleeding", 4, allEnemies)] };
// Con Artist at Spire's Sadistic Nature's size (the statuses design): taken on 0 of 61 offers at 2 for 3.
const conArtist: Trigger = { on: "statusApplied", to: "enemy", when: null, effect: [damage(5, { target: subject })] };

export const grifterCards: readonly CardDef[] = [
  {
    id: cardId("bluff"), name: "Bluff", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips", "lips"],
    base: face(1, [{ op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }], ["exhaust"]),
    upgraded: face(0, [{ op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }], ["exhaust"]),
  },
  {
    id: cardId("get_under_his_skin"), name: "Get Under His Skin", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("exposed", 3), apply("shaken", 1)]),
    upgraded: face(1, [apply("exposed", 4), apply("shaken", 2)]),
  },
  {
    id: cardId("cheap_shot"), name: "Cheap Shot", rarity: "common", archetype: "grifter", type: "attack", symbols: ["boot", "wild"],
    base: face(1, [damage(6), apply("bleeding", 3)]),
    upgraded: face(1, [damage(9), apply("bleeding", 4)]),
  },
  {
    id: cardId("talk_him_down"), name: "Talk Him Down", rarity: "common", archetype: "grifter", type: "skill", symbols: ["key"],
    base: face(1, [apply("shaken", 1), block(perShaken(2, 2))]),
    upgraded: face(1, [apply("shaken", 2), block(perShaken(2, 2))]),
  },
  {
    // Story v3 (2026-12-08): "Mark" on screen is the title's, so the card is Size Him Up; its id, effect and picture stay.
    id: cardId("mark"), name: "Size Him Up", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["lips", "key"],
    base: face(1, [apply("bleeding", 5)]),
    upgraded: face(1, [apply("bleeding", 8)]),
  },
  {
    id: cardId("every_angle"), name: "Every Angle", rarity: "uncommon", archetype: "grifter", type: "attack", symbols: ["lens", "lips"],
    base: face(1, [damage({ base: 5, per: 5, of: { count: "differentStatusesOn", target: { sel: "chosen" } } })]),
    upgraded: face(1, [damage({ base: 6, per: 6, of: { count: "differentStatusesOn", target: { sel: "chosen" } } })]),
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
    upgraded: face(1, [apply("bleeding", 4), damage(perBleeding(4, 4))]),
  },
  {
    id: cardId("mutual_friend"), name: "Mutual Friend", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["book"],
    base: face(1, [apply("exposed", 2), apply("shaken", 1), apply("bleeding", 2)]),
    upgraded: face(1, [apply("exposed", 3), apply("shaken", 2), apply("bleeding", 3)]),
  },
  {
    id: cardId("loose_lips"), name: "Loose Lips", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["wild"],
    base: face(0, [apply("shaken", 1, allEnemies)]),
    upgraded: face(0, [apply("shaken", 2, allEnemies)]),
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
];
