// What she picks up and keeps. A relic's words are written by hand and hold its numbers once: `$` stands for the number
// it is made with. Its rules are names in mechanics/kinds.ts and mechanics/things.ts. How common it is says how it comes:
// common to rare in chests, shops and on hard beasts, a boss's own from the boss of its act.

import type { CaseId, Condition, Op, RelicDef, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { thing, thingDoes } from "../mechanics/things.ts";
import { atLeast, does, draw, energy, exactly, heal, inHand, isSoft, just, next, on, own, rule, strike, turnEnd, when } from "./cards/kit.ts";

type Part = Trigger | StaticMod;
/** `boss`: the fight whose beast had it on it. It is one of that boss's three every time, and nothing else gives it. */
function relic(id: string, name: string, rarity: RelicDef["rarity"] | "starter", says: string, parts: readonly Part[], boss?: string): RelicDef {
  const passives = { statics: parts.filter((p): p is StaticMod => "mod" in p), triggers: parts.filter((p): p is Trigger => "on" in p) };
  return { id: relicId(id), name, rarity: rarity as RelicDef["rarity"], says, passives, ...(boss === undefined ? {} : { place: { at: "case", cases: [boss as CaseId] } }) };
}
const more = (delta: number): StaticMod => ({ mod: "energyPerTurn", delta });
const cards = (delta: number, when?: Extract<StaticMod, { mod: "drawPerTurn" }>["when"]): StaticMod => ({ mod: "drawPerTurn", delta, ...(when === undefined ? {} : { when }) });
const change = (field: Extract<StaticMod, { mod: "economy" }>["field"], by: { readonly delta: number } | { readonly set: number }): StaticMod => ({ mod: "economy", field, ...by });
const won = (effect: Op[], is: Condition | null = null): Trigger => ({ on: "caseClosed", when: is, effect });
const crackIt = (n: number): Op => ({ op: "applyStatus", status: "exposed", stacks: n, target: { sel: "subject" } });
const came = just(own("came"));
/** Something bad stands on her. */
const marked: Condition = atLeast({ count: "differentStatusesOn", target: { sel: "player" }, among: ["exposed", "shaken", "bleeding"] }, 1);

/** What she walks in with (mechanics/things.ts gives it to every run). */
export const WEDGE = relicId("wedge");

export const relics: readonly RelicDef[] = [
  relic("wedge", "Iron Wedge", "starter", "The first time each fight that you end your turn Soft, foes do half damage until your next.", [rule("wedge")]),

  // ---- common ----------------------------------------------------------------------------------------------------------
  relic("stone", "Stomach Stone", "common", "When you moult, keep 6 Shell.", [rule("keeps", 6)]),
  relic("token", "Rag-and-Shell Token", "common", "When you win a fight, gain gold equal to the biggest shell you shed in it.", [thing("token")]),
  relic("oil", "Tilting Oil", "common", "The first card you play after a moult costs nothing.", [rule("oil")]),
  relic("bud", "Spare Bud", "common", "The first limb you lose each fight does not cost you a card.", [rule("spare", 1)]),
  relic("peg", "Claw Peg", "common", "When you lose a limb, the foe about to hit you hardest is Numb 1.", [on("limb", [thingDoes("peg", 1)])]),
  relic("jack", "Boot-jack", "common", "Moulting costs no energy while you wear 10 Shell or less.", [thing("jack", 10)]),
  relic("gauge", "Brass Gauge", "common", "If your shell is full when you end your turn, gain 1 energy next turn.", [turnEnd([next(energy(1))], exactly(own("room"), 0))]),
  relic("steel", "Butcher's Steel", "common", "Might counts twice in the first attack you play each turn.", [thing("steel", 1)]),
  relic("pauldron", "Cheap Pauldron", "common", "A foe that breaks the last of your Shell is Cracked 2.", [on("broken", [crackIt(2)])]),
  relic("shirt", "Clean Shirt", "common", "Win a fight while you are Soft and heal 6.", [won([heal(6)], isSoft)]),
  relic("hook", "Belt Hook", "common", "The leftmost card in your hand stays when your turn ends.", [{ mod: "endOfTurnKeep", which: "leftmost", to: "hand" }]),
  relic("aniseed", "Aniseed Bag", "common", "A foe that smells your moult and goes for you is Cracked 2.", [on("moulted", [thingDoes("aniseed", 2)])]),

  relic("brush", "Stiff Brush", "common", "When you draw Grit in the Joint, brush it out for the fight and draw a card.", [thing("brush")]),

  // ---- uncommon --------------------------------------------------------------------------------------------------------
  relic("silk", "Oiled Silk", "uncommon", "End your turn Soft with no cards in hand, and the next hit on you misses.", [on("dusk", [when(isSoft, does("slip", 1))], exactly(inHand, 0))]),
  relic("splint", "Withy Splint", "uncommon", "When a limb grows back, draw a card.", [on("regrown", [draw(1)])]),
  relic("couple", "Two Collars", "uncommon", "What your cards put on a foe, Cracked, Numb or Leaking, goes on the foe beside it as well.", [thing("couple")]),
  relic("bucket", "Quench Bucket", "uncommon", "Shell you have no room for goes into your cast.", [on("over", [thingDoes("fill", came)])]),
  relic("shoehorn", "Shoehorn", "uncommon", "You can moult while you are Soft.", [thing("shoehorn")]),
  relic("apron", "Butcher's Apron", "uncommon", "Health a hit takes from you counts as Shell shed in your next moult.", [on("hurt", [thingDoes("apron", came)]), on("moulted", [thingDoes("apronPays")])]),
  relic("cover", "Oilcloth Cover", "uncommon", "Walk into each fight in the Shell you walked out of the last one in, if it is more than 12.", [thing("cover")]),
  relic("sinkers", "Lead Sinkers", "uncommon", "While you wear 20 Shell or more, your hits deal 3 more damage.", [thing("sinkers", 3)]),
  relic("grindstone", "Knife-grinder's Wheel", "uncommon", "When you upgrade at a rest, upgrade 2 cards.", [change("studyUpgrades", { delta: 1 })]),
  relic("cord", "Trophy Cord", "uncommon", "Each hard fight you win from now on, your shell holds 6 more for good.", [thing("trophy", 6)]),

  relic("strap", "Bit of Strap", "uncommon", "While you are Cracked, Numb or Leaking, draw 1 more card each turn.", [cards(1, marked)]),
  relic("irons", "Climbing Irons", "uncommon", "On the road you can go to any stop in the next row.", [change("anyStop", { set: 1 })]),

  // ---- the shop's own --------------------------------------------------------------------------------------------------
  relic("ticket", "Weighbridge Ticket", "fence", "When you take none of the cards after a fight, gain 15 gold.", [thing("ticket", 15)]),
  relic("funnel", "Tin Funnel", "fence", "When you use a jar, draw 2 cards.", [thing("funnel", 2)]),

  // ---- rare ------------------------------------------------------------------------------------------------------------
  relic("cuirass", "Borrowed Cuirass", "rare", "Walk into each fight with your shell full. Your first moult in it gives no Might.", [thing("full"), rule("borrowed")]),
  relic("kettle", "Fish Kettle", "rare", "A cast left lying when your turn ends is boiled down: 1 energy next turn for every 10 Shell in it.", [on("dusk", [thingDoes("kettle", 10)])]),
  relic("broom", "Broom Handle", "rare", "When you shed 20 Shell or more, the cast stands up in front of you with half of it.", [on("moulted", [thingDoes("broom", 20)])]),
  relic("sledge", "Long Sledge", "rare", "Attacks that cost 2 or more cost 1 more, and happen twice.", [thing("sledge")]),
  relic("blanket", "Drover's Blanket", "rare", "A hit that misses you lands on the foe that threw it.", [on("missed", [strike(came)])]),
  relic("moss", "Moss Bandage", "rare", "A limb you have lost grows back at the start of each turn.", [thing("moss", 1)]),

  // ---- a boss's: strong, and with a price. The first five from any of them, the others from the one that had it ----------
  relic("bolt", "Broken Bolt", "boss", "1 more energy each turn. You do not sleep any more: a rest only upgrades.", [more(1), change("noRest", { set: 1 })]),
  relic("key", "The Key to Your Room", "boss", "You can moult twice each turn. Walk into every fight Soft.", [rule("moults", 1), thing("bare")]),
  relic("trap", "Gin Trap", "boss", "1 more energy each turn. One limb is in the trap, and no moult grows it back.", [more(1), thing("trap")]),
  relic("belt", "Long Belt", "boss", "Your hand stays when your turn ends. Draw 1 fewer card each turn.", [{ mod: "endOfTurnKeep", which: "all", to: "hand" }, cards(-1)]),
  relic("contract", "Dealer's Contract", "boss", "Hard fights leave a second relic. What you meet in them has a quarter more health.", [thing("contract")]),
  relic("horn", "Horn of the Stag", "boss", "Moulting costs no energy. Your shell holds 10 less.", [rule("freeMoult"), rule("holds", -10)], "a1_stag"),
  relic("rasp", "Wallfish Rasp", "boss", "Gain 1 Shell for every 3 damage you do to a foe's health. Cards give you no Shell.", [thing("rasp", 3)], "a1_wallfish"),
  relic("jaws", "The Hornet's Jaws", "boss", "1 more energy each turn. A limb comes off at the start of each turn, while you can spare one.", [more(1), thing("jaws")], "a1_hornet"),
  relic("hinge", "Number Nine's Hinge", "boss", "If you play no card in a turn, nothing can hit you until your next. Draw 1 fewer card each turn.", [thing("hinge"), cards(-1)], "a2_nine"),
  relic("thumb", "The Robber's Thumb", "boss", "The last card you play each turn is back in your hand next turn. Draw 1 fewer card each turn.", [thing("thumb"), cards(-1)], "a2_robber"),
  relic("fare", "Bill of Fare", "boss", "1 more energy each turn. While you are Soft, every hit on you does 4 more. You are on it, under Fish.", [more(1), rule("softHurt", 4)], "a2_victualler"),
];
