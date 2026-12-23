// What she picks up and keeps. A relic's words are written by hand and hold its numbers once: `$` stands for the number
// it is made with. Its rules are names in mechanics/kinds.ts and mechanics/things.ts. How common it is says how it comes:
// common to rare in chests, shops and on hard beasts, a boss's own from the boss of its act.

import type { CaseId, Condition, Op, RelicDef, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { TUNING } from "../mechanics/moult.ts";
import { HEAVY, thing, thingDoes } from "../mechanics/things.ts";
import { atLeast, cracked, does, energy, heal, isSoft, just, left, next, on, own, rule, shell, strike, turnEnd, when, worn } from "./cards/kit.ts";

type Part = Trigger | StaticMod;
/** `boss`: the fight whose beast had it on it. It is one of that boss's three every time, and nothing else gives it. */
export function relic(id: string, name: string, rarity: RelicDef["rarity"] | "starter", says: string, parts: readonly Part[], boss?: string): RelicDef {
  const passives = { statics: parts.filter((p): p is StaticMod => "mod" in p), triggers: parts.filter((p): p is Trigger => "on" in p) };
  return { id: relicId(id), name, rarity: rarity as RelicDef["rarity"], says, passives, ...(boss === undefined ? {} : { place: { at: "case", cases: [boss as CaseId] } }) };
}
const more = (delta: number): StaticMod => ({ mod: "energyPerTurn", delta });
const change = (field: Extract<StaticMod, { mod: "economy" }>["field"], by: { readonly delta: number } | { readonly set: number }): StaticMod => ({ mod: "economy", field, ...by });
const won = (effect: Op[], is: Condition | null = null): Trigger => ({ on: "caseClosed", when: is, effect });
const crackIt = (n: number): Op => ({ op: "applyStatus", status: "exposed", stacks: n, target: { sel: "subject" } });
const came = just(own("came"));

/** What she walks in with (mechanics/things.ts gives it to every run). */
export const WEDGE = relicId("wedge");

export const relics: readonly RelicDef[] = [
  relic("wedge", "Iron Wedge", "starter", "The first time each fight you end your turn Soft, foes deal half damage until your next turn.", [rule("wedge")]),

  // ---- common ----------------------------------------------------------------------------------------------------------
  relic("stone", "Stomach Stone", "common", "When you moult, gain 8 Shell straight after.", [on("moulted", [shell(8)])]),
  relic("token", "Rag-and-Shell Token", "common", "When you win a fight, gain gold equal to the biggest shell you shed in it.", [thing("token")]),
  relic("bud", "Spare Bud", "common", "You have a fifth limb, and draw a card more each turn for it.", [thing("bud")]),
  relic("peg", "Claw Peg", "common", "When you lose a limb, gain 6 Shell.", [on("limb", [shell(6)])]),
  relic("jack", "Boot-jack", "common", "Moulting costs no energy while you wear 10 Shell or less.", [thing("jack", 10)]),
  relic("gauge", "Brass Gauge", "common", `End your turn in ${HEAVY} Shell or more and gain 1 energy next turn.`, [turnEnd([next(energy(1))], atLeast(worn, HEAVY))]),
  relic("steel", "Butcher's Steel", "common", "Might counts twice in the first attack you play each turn.", [thing("steel", 1)]),
  relic("pauldron", "Cheap Pauldron", "common", "A foe that breaks the last of your Shell is Cracked 2.", [on("broken", [crackIt(2)])]),
  relic("shirt", "Clean Shirt", "common", "Win a fight while you are Soft and heal 6.", [won([heal(6)], isSoft)]),
  relic("hook", "Belt Hook", "common", "The leftmost card in your hand stays when your turn ends.", [{ mod: "endOfTurnKeep", which: "leftmost", to: "hand" }]),
  relic("aniseed", "Aniseed Bag", "common", "When you moult, every foe is Cracked 1.", [on("moulted", [cracked(1, "allEnemies")])]),

  // ---- uncommon --------------------------------------------------------------------------------------------------------
  relic("splint", "Withy Splint", "uncommon", "When a limb grows back, gain 1 energy.", [on("regrown", [energy(1)])]),
  relic("moss", "Moss Bandage", "uncommon", "A limb you have lost grows back at the start of each turn.", [thing("moss", 1)]),
  relic("couple", "Two Collars", "uncommon", "What is left after a kill goes into another foe.", [thing("couple")]),
  relic("blanket", "Drover's Blanket", "uncommon", "A hit that misses you lands on the foe that threw it.", [on("missed", [strike(came)])]),
  relic("shoehorn", "Shoehorn", "uncommon", "You can moult while you are Soft.", [thing("shoehorn")]),
  relic("apron", "Butcher's Apron", "uncommon", "Health a hit takes from you counts as Shell shed in your next moult.", [on("hurt", [thingDoes("apron", came)]), on("moulted", [thingDoes("apronPays")])]),
  relic("cover", "Oilcloth Cover", "uncommon", `You walk into each fight with the Shell you had left from the last, on top of the usual ${TUNING.wears}.`, [thing("cover")]),
  relic("sinkers", "Lead Sinkers", "uncommon", `While you wear ${HEAVY} Shell or more, your hits deal 4 more damage.`, [thing("sinkers", 4)]),
  relic("grindstone", "Knife-grinder's Wheel", "uncommon", "When you upgrade at a rest, upgrade 2 cards.", [change("studyUpgrades", { delta: 1 })]),
  relic("cord", "Trophy Cord", "uncommon", "For each hard fight you win from now on, your first moult in a fight gives 2 more Might.", [thing("trophy", 2), on("moulted", [thingDoes("trophies")])]),
  relic("gaff", "Gaff", "uncommon", "Attacks that cost nothing deal 4 more damage.", [thing("gaff", 4)]),
  relic("irons", "Climbing Irons", "uncommon", "On the road you can go to any stop in the next row.", [change("anyStop", { set: 1 })]),

  // ---- the shop's own --------------------------------------------------------------------------------------------------
  relic("ticket", "Weighbridge Ticket", "fence", "When you take none of the cards after a fight, gain 15 gold.", [thing("ticket", 15)]),
  relic("creel", "Creel", "fence", "Every fight you win leaves a jar.", [thing("creel")]),
  relic("funnel", "Tin Funnel", "fence", "Whatever is in a jar works twice.", [thing("funnel")]),

  // ---- rare ------------------------------------------------------------------------------------------------------------
  relic("oil", "Tilting Oil", "rare", "The first card you play after a moult costs nothing.", [rule("oil")]),
  relic("silk", "Oiled Silk", "rare", "End your turn Soft with energy left, and the next hit on you misses.", [on("dusk", [when(isSoft, does("slip", 1))], atLeast(left, 1))]),
  relic("cuirass", "Borrowed Cuirass", "rare", "Walk into each fight with your shell full. Half of what fights pay you goes to its owner.", [thing("full"), change("goldTimes", { set: 0.5 })]),
  relic("kettle", "Fish Kettle", "rare", "When your turn ends, a cast still lying there is boiled. Next turn gain 1 energy and draw a card for every 6 Shell in it.", [on("dusk", [thingDoes("kettle", 6)])]),
  relic("broom", "Broom Handle", "rare", "When you shed 20 Shell or more, the cast stands up in front of you with all of it.", [on("moulted", [thingDoes("broom", 20)])]),
  relic("sledge", "Long Sledge", "rare", "Attacks that cost 2 or more cost 1 more, and happen twice.", [thing("sledge")]),

  // ---- a boss's: strong, and most with a price. The first five from any of them, the others from the one that had it ----------
  relic("bolt", "Broken Bolt", "boss", "1 more energy each turn. You do not sleep any more: a rest only upgrades.", [more(1), change("noRest", { set: 1 })]),
  relic("key", "The Key to Your Room", "boss", "You can moult 3 times each turn, and it costs nothing. You walk into every fight having just moulted.", [rule("moults", 2), rule("freeMoult"), thing("left")]),
  relic("trap", "Gin Trap", "boss", "Your attacks deal 3 more damage for each limb you are missing. One is in the trap, and no moult grows it back.", [thing("trap", 3)]),
  relic("belt", "Long Belt", "boss", "Your hand stays when your turn ends.", [{ mod: "endOfTurnKeep", which: "all", to: "hand" }]),
  relic("contract", "Dealer's Contract", "boss", "Hard fights leave a second relic. The foes in them have a quarter more health.", [thing("contract")]),
  relic("horn", "Horn of the Stag", "boss", "Moulting costs no energy, and no foe smells it. Your shell holds 10 less.", [rule("freeMoult"), rule("unsmelt"), rule("holds", -10)], "a1_stag"),
  relic("rasp", "Wallfish Rasp", "boss", "Gain 1 Shell for every 2 damage you do to a foe's health. Cards give you no Shell.", [thing("rasp", 2)], "a1_wallfish"),
  relic("jaws", "The Hornet's Jaws", "boss", "1 more energy each turn. You walk into every fight 2 limbs short.", [more(1), thing("jaws", 2)], "a1_hornet"),
  relic("hinge", "Number Nine's Hinge", "boss", "Play no card in a turn, and nothing can hit you until your next turn.", [thing("hinge")], "a2_nine"),
  relic("thumb", "The Robber's Thumb", "boss", "The last card you play each turn is back in your hand next turn, and costs nothing. Fights pay you no gold.", [thing("thumb"), change("noFightGold", { set: 1 })], "a2_robber"),
  relic("fare", "Bill of Fare", "boss", "1 more energy each turn. While you are Soft, every hit on you deals 4 more.", [more(1), rule("softHurt", 4)], "a2_victualler"),
];
