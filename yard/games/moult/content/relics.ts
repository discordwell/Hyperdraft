// What she picks up and keeps. A relic's words are written by hand and hold its numbers once: `$` stands for the number
// it is made with. Its rules are names in mechanics/kinds.ts and mechanics/things.ts. `emptiedBy` names what makes it do
// nothing: she is never handed it while she owns one of those. How common it is says how it comes:
// common to rare in chests, shops and on hard beasts, a boss's own from the boss of its act, and one of those that any
// boss may leave from Pask's cart too.

import type { CaseId, Condition, Op, RelicDef, RelicId, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { TUNING } from "../mechanics/moult.ts";
import { MOULT } from "../mechanics/kinds.ts";
import type { Asks, ThingCount } from "../mechanics/things.ts";
import { HEAVY, thing, thingDoes } from "../mechanics/things.ts";
import { atLeast, cracked, does, energy, heal, isSoft, just, left, might, next, on, own, rule, shell, strike, turnEnd, when, worn } from "./cards/kit.ts";

type Part = Trigger | StaticMod;
/** When each is handed out, by its id, as it says itself below. */
export const asks: Record<RelicId, Asks> = {};
/** `boss`: the fight whose beast had it on it. It is one of that boss's three every time, and nothing else gives it. */
export function relic(id: string, name: string, rarity: RelicDef["rarity"] | "starter", says: string, parts: readonly Part[], { boss, ...ask }: Asks & { readonly boss?: string } = {}): RelicDef {
  asks[relicId(id)] = ask;
  const passives = { statics: parts.filter((p): p is StaticMod => "mod" in p), triggers: parts.filter((p): p is Trigger => "on" in p) };
  return { id: relicId(id), name, rarity: rarity as RelicDef["rarity"], says, passives, ...(boss === undefined ? {} : { place: { at: "case", cases: [boss as CaseId] } }) };
}
const more = (delta: number): StaticMod => ({ mod: "energyPerTurn", delta });
const change = (field: Extract<StaticMod, { mod: "economy" }>["field"], by: { readonly delta: number } | { readonly set: number }): StaticMod => ({ mod: "economy", field, ...by });
const won = (effect: Op[], is: Condition | null = null): Trigger => ({ on: "caseClosed", when: is, effect });
const crackIt = (n: number): Op => ({ op: "applyStatus", status: "exposed", stacks: n, target: { sel: "subject" } });
const came = just(own("came"));

/** What she walks in with, a wattle hurdle to get down behind (2026-12-23, the lead; mechanics/things.ts gives it to every run). */
export const WEDGE = relicId("wedge");

export const relics: readonly RelicDef[] = [
  relic("wedge", "Bit of Fence", "starter", "The first time each fight you end your turn Soft, foes deal half damage until your next turn.", [rule("wedge")]),

  // ---- common ----------------------------------------------------------------------------------------------------------
  relic("stone", "Spare Shell", "common", `When you shed ${TUNING.spare} Shell or more, gain 8 straight after.`, [on("moulted", [shell(8)], atLeast(own("shedLast"), TUNING.spare)), rule("spareShell", 8)], { emptiedBy: ["grease", "bed"] }),
  relic("token", "Shell Buyer's Token", "common", "Each fight you win pays a pearl for every 4 Shell in its first moult.", [thing("token", 4)], { emptiedBy: ["grease"] }),
  relic("bud", "Extra Limb", "common", "You have a fifth limb, and draw a card more each turn for it. You walk into each fight wearing 5 less Shell.", [thing("bud"), thing("lighter", 5)]),
  relic("peg", "Wooden Arm", "common", "The first hit each fight that would take health takes a limb instead. When you lose a limb, gain 6 Shell.", [thing("peg"), on("limb", [shell(6)])]),
  relic("jack", "Shell Puller", "common", "Moulting costs no energy while you wear 10 Shell or less.", [thing("jack", 10)], { emptiedBy: ["horn", "key", "grease"] }),
  relic("gauge", "Thickness Gauge", "common", `End your turn in ${HEAVY} Shell or more and gain 1 energy next turn.`, [turnEnd([next(energy(1))], atLeast(worn, HEAVY))], { emptiedBy: ["grease"] }),
  relic("steel", "Sharpening Steel", "common", "The first attack you play each turn counts Might once more.", [thing("steel", 1)]),
  relic("pauldron", "Cheap Pauldron", "common", "A foe that breaks the last of your Shell is Cracked 2.", [on("broken", [crackIt(2)])], { emptiedBy: ["grease"] }),
  relic("shirt", "Clean Shirt", "common", "Win a fight while you are Soft and heal 6.", [won([heal(6)], isSoft)]),
  relic("hook", "Belt Hook", "common", "When your turn ends, keep the card in your hand that costs the most just then, or the leftmost of several.", [thing("hook")], { emptiedBy: ["belt"] }),
  relic("aniseed", "Bag of Stones", "common", "When you moult, every foe is Cracked 1.", [on("moulted", [cracked(1, "allEnemies")])], { emptiedBy: ["grease"] }),

  // ---- uncommon --------------------------------------------------------------------------------------------------------
  relic("splint", "Arm Splint", "uncommon", "When a limb grows back, gain 1 energy. Your second moult in a fight grows one extra.", [on("regrown", [energy(1)]), on("moulted", [thingDoes("splint")])], { emptiedBy: ["grease"] }),
  relic("moss", "Moss Bandage", "uncommon", "A limb you have lost grows back at the start of each turn. Win a fight and heal the damage of the first hit that hurt.", [thing("moss", 1), on("hurt", [thingDoes("dress", came)]), won([heal(just({ count: "mech", id: MOULT, of: "wound" satisfies ThingCount }))])]),
  relic("couple", "Chained Collars", "uncommon", "Damage left over from a kill goes on to another foe. A foe left alone, or met alone, is Cracked 2.", [thing("couple", 2)]),
  relic("blanket", "Drover's Blanket", "uncommon", "The first hit of each fight misses you. A hit that misses you lands on the foe that threw it.", [thing("lure"), on("missed", [strike(came)])]),
  relic("shoehorn", "Shoehorn", "uncommon", "You can moult more than once a turn, for 2 health each time after the first. While you are Soft, you moult as if you wore 10 Shell.", [rule("again", 2), thing("shoehorn", 10), thing("shoehornAgain", 2)]),
  relic("apron", "Bloody Apron", "uncommon", "Health you lose to hits counts as Shell shed in your next moult.", [on("hurt", [thingDoes("apron", came)]), on("moulted", [thingDoes("apronPays")])], { emptiedBy: ["grease"] }),
  relic("cover", "Oilcloth Cover", "uncommon", "You walk into each fight wearing 5 more Shell, and all you walk in with counts double on turn 1.", [thing("cover", 5)], { emptiedBy: ["grease", "cuirass", "key"] }),
  relic("sinkers", "Lead Sinkers", "uncommon", `While you wear ${HEAVY} Shell or more, your hits deal 4 more damage.`, [thing("sinkers", 4)], { emptiedBy: ["grease"] }),
  relic("grindstone", "Grindstone", "uncommon", "When you upgrade at a rest, upgrade 2 cards.", [change("studyUpgrades", { delta: 1 })], { emptiedBy: ["bolt"] }),
  relic("cord", "Trophy Cord", "uncommon", "Your first moult in a fight gives 2 more Might for each hard fight won with this. It needs Shell from last turn in it.", [thing("trophy", 2), on("moulted", [thingDoes("trophies")])], { emptiedBy: ["grease"] }),
  relic("gaff", "Quick Hook", "uncommon", "Your first attack each fight costs nothing. Attacks that cost no energy deal 4 more damage.", [thing("gaff", 4)]),
  // The next two and the Knotted Laces name no kind of card: each keeps something every run throws away, and what that is good for is
  // hers to find out (the owner, 2026-12-28: "I would like more pieces like that in general").
  relic("rags", "Rag Bag", "uncommon", "Each card you throw away at the end of your turn gives you 2 Shell.", [rule("rags", 2)]),
  relic("loop", "Wrist Loop", "uncommon", "A card that kills a foe comes back to your hand.", [thing("loop")]),
  // The lead's words (2026-12-23).
  relic("irons", "Climbing Irons", "uncommon", "On the road you can go to any stop in the next row. Where no road leads you there, the climb costs 5 health.", [change("anyStop", { delta: 1 }), thing("climb", 5)]),

  // ---- the shop's own --------------------------------------------------------------------------------------------------
  relic("ticket", "Money-Back Ticket", "fence", "When you take none of the cards after a fight, gain 3 pearls.", [thing("ticket", 3)], { emptiedBy: ["contract"] }),
  relic("creel", "Jar Basket", "fence", "Every fight you win leaves a jar.", [thing("creel")], { emptiedBy: ["contract"] }),
  relic("funnel", "Tin Funnel", "fence", "Every jar works twice.", [thing("funnel")]),

  // ---- rare ------------------------------------------------------------------------------------------------------------
  relic("oil", "Oil for New Joints", "rare", "The first card you play after a moult costs nothing.", [rule("oil")], { emptiedBy: ["grease", "fare"] }),
  // The words of Silk and Grease are the lead's (2026-12-23).
  relic("silk", "Oiled Silk", "rare", "End your turn Soft with energy left, and the first hit on you this turn misses.", [on("dusk", [when(isSoft, thingDoes("duck", 1))], atLeast(left, 1))]),
  relic("cuirass", "Borrowed Cuirass", "rare", "Walk into each fight with your shell full. The extra Shell gives no Might on turn 1. When a foe breaks the last of your Shell, pay the owner 2 pearls.", [thing("full"), on("broken", [thingDoes("owner", 2)])], { emptiedBy: ["grease"] }),
  relic("kettle", "Shell Soup Pot", "rare", "When your turn ends, an old shell still lying there is boiled. Next turn, for every 10 Shell in it, gain 1 energy and draw a card.", [on("dusk", [thingDoes("kettle", 10)])], { emptiedBy: ["grease", "lodger"] }),
  relic("broom", "Scarecrow Pole", "rare", "When you shed 20 Shell or more, the old shell stands up in front of you with all of it. You cannot attack past it or push it over this turn.", [on("moulted", [thingDoes("broom", 20)])], { emptiedBy: ["grease"] }),
  relic("laces", "Knotted Laces", "rare", "When you win a fight, your Shell stays on for the next one.", [thing("laces")], { emptiedBy: ["grease"] }),
  relic("sledge", "Sledgehammer", "rare", "Attacks with a printed cost of 2 or more cost 1 more, and happen twice.", [thing("sledge")]),

  // ---- a boss's: strong, and most with a price. The first five from any of them, the others from the one that had it ----------
  relic("bolt", "Brittle Varnish", "boss", "Every card you have is upgraded, and every card you get. You have 35 less max health.", [thing("awake"), thing("frail", 35)]),
  // Its moults cost nothing once, and two of five hand players who held it weighed nothing any more. The lead asked for a price
  // (2026-12-23): for energy, as any moult, they were worth nothing.
  relic("key", "The Key to Your Room", "boss", "You can moult 3 times each turn. Each costs 1 health and no energy. You walk into every fight having just moulted.", [rule("moults", 2), rule("freeMoult"), rule("strained", 1), thing("left")], { emptiedBy: ["grease"], ways: ["quick", "suits"] }),
  // Its price is on the moult, for that is the choice it took away: with every attack doubled four hand players of four moulted
  // and ended the fight on turn 1 (2026-12-23).
  relic("trap", "Gin Trap", "boss", "Your attacks hit twice. After a moult they hit once for the rest of that turn.", [thing("trap")], { ways: ["long", "short"] }),
  relic("belt", "Long Belt", "boss", "Your hand and your energy stay from turn to turn. You draw 1 card fewer each turn.", [{ mod: "endOfTurnKeep", which: "all", to: "hand" }, { mod: "energyCarry", cap: 99 }, thing("fewer", 1)], { ways: ["quick", "butter"] }),
  relic("contract", "Dealer's Contract", "boss", "Fights leave you no card, but a jar if you have room. Hard ones leave you two relics, each your choice of three.", [thing("contract", 2), thing("creel")]),
  relic("bed", "Camp Bed", "boss", "A moult gives twice the Might. You gain no Shell for the rest of that turn.", [rule("rate", 2), thing("bed")], { emptiedBy: ["grease"], ways: ["long"] }),
  relic("grease", "Pot of Axle Grease", "boss", "You gain no Shell any more. Each time you would, the next hit on you this turn misses. Every miss gives you 2 Might.", [thing("grease"), on("missed", [might(2)])], { emptiedBy: ["bed", "key", "lodger"], ways: ["butter"] }),
  relic("nippers", "Crabber's Nippers", "boss", "1 less energy each turn. A card you lack the energy for costs you a limb instead.", [more(-1), thing("nippers")], { ways: ["short"] }),
  relic("lodger", "Lodger", "boss", "As your turn ends, every foe takes as much damage as there is Shell in your old shell. Then half of that is gone.", [on("dusk", [thingDoes("lodger")])], { emptiedBy: ["grease", "kettle"], ways: ["suits"] }),
  relic("horn", "Horn of the Stag", "boss", "Moulting costs no energy, and no foe smells it. Your shell holds 5 less.", [rule("freeMoult"), rule("unsmelt"), rule("holds", -5)], { boss: "a1_stag" }),
  relic("rasp", "The Wallfish's Tongue", "boss", "Gain 1 Shell for every 2 damage your attacks do to a foe's health. A card you play gives you no Shell, and your shell holds 10 less.", [thing("rasp", 2), rule("holds", -10)], { boss: "a1_wallfish" }),
  relic("jaws", "The Hornet's Jaws", "boss", "1 more energy each turn. You walk into every fight a limb short.", [more(1), thing("jaws", 1)], { boss: "a1_hornet" }),
  // The lead asked for a door she shuts on a turn she chooses, for a price (2026-12-23): it paid for turns in which she did
  // nothing, and a player stood still on 3 of 8 against the King.
  relic("hinge", "Number Nine's Lid", "boss", "Once a fight, end your turn with 2 energy left, and nothing can hit you until your next turn.", [thing("hinge", 2)], { boss: "a2_nine" }),
  relic("thumb", "The Robber's Thumb", "boss", "The last card you play each turn is back in your hand next turn, and costs nothing. Fights pay you no pearls.", [thing("thumb"), change("noFightGold", { set: 1 })], { boss: "a2_robber" }),
  relic("fare", "Everything Must Go", "boss", "Your cards cost nothing. Each is gone for the fight once played.", [], { boss: "a2_victualler" }),
];
