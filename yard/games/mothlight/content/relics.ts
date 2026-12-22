// What the coast gives up: the six lanterns a run starts with three of, what is found along it, and what its beacons hold.

import type { Op, RelicDef, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { WICK } from "../mechanics/kinds.ts";
import { sweep, block, draw, oil, grit, status, does, atLeast, exactly, plays, burned, sparked, own, just, on, rule, turnEnd, turnStart } from "./cards/kit.ts";

/** `light`: no use to a lantern that is never lit. */
function relic(key: string, name: string, rarity: RelicDef["rarity"], says: string, parts: readonly (Trigger | StaticMod)[], light = false): RelicDef {
  const passives = { statics: parts.filter((p): p is StaticMod => "mod" in p), triggers: parts.filter((p): p is Trigger => "on" in p) };
  return { id: relicId(`moth_${key}`), name, rarity, says, passives, ...(light ? { mech: { [WICK]: { light: true } } } : {}) };
}
type While = Extract<StaticMod, { mod: "energyPerTurn" }>["when"];
const more = (delta: number, when?: While): StaticMod => ({ mod: "energyPerTurn", delta, ...(when ? { when } : {}) });
const cards = (delta: number, when?: While): StaticMod => ({ mod: "drawPerTurn", delta, ...(when ? { when } : {}) });
const keep = (which: "leftmost" | "all"): StaticMod => ({ mod: "endOfTurnKeep", which, to: "hand" });

/** `acts: []` keeps a lantern out of what is found later. */
const lantern = (...r: Parameters<typeof relic>): RelicDef => ({ ...relic(...r), acts: [] });
export const lanterns = [
  lantern("flint", "Twin Flint", "rare", "Whenever the wick catches, draw a card.", [on("catch", [draw(1)])]),
  lantern("storm", "Storm Lantern", "rare", "When you end your turn with 1 energy, gain 5 Block.", [turnEnd([block(5)], sparked)]),
  lantern("coal", "Hot Coals", "rare", "Once 2 cards have burned in a fight, gain 1 more energy each turn.", [more(1, atLeast(burned, 2))]),
  lantern("dark", "Dark Lantern", "rare", "Gain 1 more energy each turn. Your lantern never stays lit.", [more(1), rule("neverLit")]),
  lantern("jar", "Oil Jar", "rare", "Energy you do not spend stays for your next turn.", [{ mod: "energyCarry", cap: 10 }]),
  lantern("paper", "Paper Lantern", "rare", "The fifth card you play each turn gives 1 energy.", [on("played", [oil(1)], exactly(plays, 5))]),
];
const firefly: Op = does("firefly");
export const relics = [
  ...lanterns,
  relic("fee", "Lamplighter's Fee", "common", "When your lantern would go out, pay 15 gold and it stays lit.", [rule("fee", 15)], true),
  relic("owl", "Owl Feather", "common", "While your lantern is dark, draw 1 more card each turn.", [cards(1, exactly(own("lights"), 0))]),
  relic("stone", "Warm Stone", "common", "Resting puts 2 lights in your lantern.", [rule("stone", 2)], true),
  relic("shell", "Limpet", "common", "Block you have when you win is there when the next fight starts.", [rule("limpet")]),
  relic("ashpan", "Ash Pan", "common", "When you draw Soot or a Shadow, it burns and you draw a card.", [rule("ashpan")]),
  relic("rope", "Charred Rope", "common", "Whenever a card burns, gain 2 Block.", [on("burned", [block(2)])]),
  relic("gaff", "Gaff Hook", "common", "When a foe falls, its marks go to another foe.", [rule("gaff")]),
  relic("hook", "Lantern Hook", "common", "When your turn ends, the leftmost card in your hand stays.", [keep("leftmost")]),
  relic("kite", "Paper Kite", "common", "The first card you play each turn that costs nothing draws a card.", [on("free", [draw(1)], exactly(own("free"), 1))]),
  relic("porch", "Porch Lamp", "uncommon", "While your lantern is lit, your first card each turn costs 1 less.", [rule("porch", 1)], true),
  relic("flame", "Blue Flame", "uncommon", "Winning with 0 energy keeps your lantern lit, but adds no light.", [rule("blue")], true),
  relic("lens", "Ground Lens", "uncommon", "First Light hits every foe.", [rule("lens")]),
  relic("whale", "Whalebone", "uncommon", "When your Block stops a whole attack, gain 2 Flame.", [rule("whale", 2)]),
  relic("warmnest", "Warm Nest", "uncommon", "Whenever you play a Cocoon, put a Firefly in your hand.", [on("played", [firefly], exactly(own("cocoon"), 1))]),
  relic("tide", "Glass Float", "uncommon", "After a turn of 2 cards or fewer, gain 1 more energy.", [more(1, { cond: "compare", of: own("lastPlays"), atMost: 2 })]),
  relic("table", "Tide Table", "uncommon", "When your turn ends, gain 5 Block for each thing set for next turn.", [turnEnd([block(just(own("lines"), 5))])]),
  relic("chime", "Wind Chime", "uncommon", "When your turn ends, deal 2 damage to every foe for each card you played.", [turnEnd([sweep(just(plays, 2))])]),
  relic("lamp", "Salt Lamp", "uncommon", "Whenever you gain Flame, every foe gets 2 Bleeding.", [on("flame", [status("bleeding", 2, "allEnemies")])]),
  relic("wick", "Double Wick", "rare", "2 energy counts as 1.", [rule("asOne", 2)]),
  relic("reading", "Reading Lamp", "rare", "Cards you take while your lantern is lit come upgraded.", [rule("reading")], true),
  relic("line", "Sounding Line", "rare", "Whenever a card marks a foe, gain 1 Flame.", [on("marked", [grit(1)])]),
  relic("dial", "Moon Dial", "rare", "The first thing you set for next turn in a fight comes again every turn.", [rule("dial")]),
  relic("fireflyjar", "Firefly Jar", "rare", "Each turn starts with a Firefly in your hand.", [turnStart([firefly])]),
  relic("plimsoll", "Plimsoll Line", "rare", "With fewer than 15 cards in your deck, 1 more energy each turn. With more than 25, draw 2 more cards.", [more(1, { cond: "compare", of: own("deck"), atMost: 14 }), cards(2, atLeast(own("deck"), 26))]),
  relic("star", "North Star", "boss", "1 more energy each turn. Your lantern holds no more than 3 lights.", [more(1), rule("star", 3)], true),
  relic("chart", "Star Chart", "boss", "Draw 2 more cards each turn. Every fight you win puts a Soot in your deck.", [cards(2), rule("chart")]),
  relic("clock", "Tide Clock", "boss", "2 more energy each turn. Draw 2 fewer cards each turn.", [more(2), cards(-2)]),
  relic("candle", "Black Candle", "boss", "The card that brings you to 1 energy happens twice. End a turn on any other number and lose 3 health.", [rule("candle", 3)]),
  relic("crown", "Coral Crown", "boss", "Marks never fade, on foes or on you.", [{ mod: "statusesStay" }]),
  relic("coat", "Storm Glass", "boss", "Your hand stays when your turn ends. Draw 2 fewer cards each turn.", [keep("all"), cards(-2)]),
];
