// What the coast gives up: the eight lanterns a run is offered three of, what is found along it, and what its beacons hold.

import type { Op, RelicDef, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { WICK } from "../mechanics/kinds.ts";
import { sweep, block, draw, oil, feeds, grit, status, does, atLeast, exactly, heat, scale, plays, burned, sparked, own, just, on, rule, turnEnd, turnStart, when } from "./cards/kit.ts";

/** `light`: no use to a lantern that is never lit. */
function relic(key: string, name: string, rarity: RelicDef["rarity"], says: string, parts: readonly (Trigger | StaticMod)[], light = false): RelicDef {
  const passives = { statics: parts.filter((p): p is StaticMod => "mod" in p), triggers: parts.filter((p): p is Trigger => "on" in p) };
  return { id: relicId(`moth_${key}`), name, rarity, says, passives, ...(light ? { mech: { [WICK]: { light: true } } } : {}) };
}
type While = Extract<StaticMod, { mod: "energyPerTurn" }>["when"];
const more = (delta: number, when?: While): StaticMod => ({ mod: "energyPerTurn", delta, ...(when ? { when } : {}) });
const cards = (delta: number, when?: While): StaticMod => ({ mod: "drawPerTurn", delta, ...(when ? { when } : {}) });
/** A gift at the start of each fight, with nothing asked for it. */
const first = (...effect: Op[]): Trigger => ({ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect });
const keep = (which: "leftmost" | "all"): StaticMod => ({ mod: "endOfTurnKeep", which, to: "hand" });

/** A beacon's that a whole deck can be built on: it may be found before one too, seldom, one an act at most (`RelicDef.found`). The beacon's others only pay in energy, cards or health. */
const early = (...r: Parameters<typeof relic>): RelicDef => ({ ...relic(...r), found: true });
/** `acts: []` keeps a lantern out of what is found later. */
const lantern = (...r: Parameters<typeof relic>): RelicDef => ({ ...relic(...r), acts: [] });
/** The turns the Turning Lamp comes round on: further than any fight goes. */
const ROUNDS = Array.from({ length: 12 }, (_, i) => 3 * (i + 1));
export const lanterns = [
  lantern("flint", "Twin Flint", "rare", "On turn 1, gain 1 energy and draw a card.", [first(oil(1), draw(1))]),
  lantern("storm", "Storm Lantern", "rare", "When you end your turn with 1 energy, gain 8 Block.", [turnEnd([block(8)], sparked)]),
  lantern("coal", "Hot Coals", "rare", "Once a card has burned in a fight, gain 1 more energy and draw 1 more card each turn.", [more(1, atLeast(burned, 1)), cards(1, atLeast(burned, 1))]),
  lantern("jar", "Oil Jar", "rare", "Energy you do not spend stays for your next turn.", [{ mod: "energyCarry", cap: 10 }]),
  lantern("paper", "Paper Lantern", "rare", "The fourth card you play each turn gives 1 energy.", [on("played", [oil(1)], exactly(plays, 4))]),
  // Three more, each for a kind that had none to begin with: with five and three of them offered, two runs in a row began with
  // the same choice (from film, 2026-12-24).
  lantern("port", "Red Lantern", "rare", "Each time you come to 1 energy, apply 2 Bleeding to every foe.", [on("catch", [status("bleeding", 2, "allEnemies")])]),
  lantern("turning", "Turning Lamp", "rare", "Every third turn, gain 2 energy and draw a card.", ROUNDS.map((turn): Trigger => ({ on: "turnStart", when: { cond: "turnIs", turn }, effect: [oil(2), draw(1)] }))),
  lantern("bullseye", "Bullseye Lantern", "rare", "On turn 1, gain 2 Flame. With 1 energy left, Flame counts twice in your hits.", [first(grit(2)), rule("bullseye")]),
];
const firefly: Op = does("firefly");
export const relics = [
  ...lanterns,
  relic("fee", "Lamplighter's Fee", "common", "When your lantern would go out, pay 1 button and it stays lit.", [rule("fee", 1)], true),
  relic("owl", "Owl Feather", "common", "After a turn you end with no energy, draw 1 more card.", [cards(1, exactly(own("ended"), 0))]),
  relic("stone", "Warm Stone", "common", "Resting adds 3 lights to your lantern.", [rule("stone", 3)], true),
  relic("shell", "Limpet", "common", "On turn 1, gain 10 Block.", [first(block(10))]),
  relic("kite", "Paper Kite", "common", "On turn 1, draw 2 cards.", [first(draw(2))]),
  relic("wick", "Dry Wick", "common", "On turn 1, gain 1 energy.", [first(oil(1))]),
  relic("spyglass", "Spyglass", "common", "On turn 1, apply 2 Exposed to every foe.", [first(status("exposed", 2, "allEnemies"))]),
  relic("ashpan", "Ash Pan", "common", "When you draw Soot or a Shadow, it burns and you draw a card.", [rule("ashpan")]),
  relic("rope", "Charred Rope", "common", "Whenever a card burns, gain 2 Block.", [on("burned", [block(2)])]),
  relic("gaff", "Hungry Leech", "common", "On turn 1, apply 2 Bleeding to every foe. When a foe falls, twice its marks go to another foe.", [first(status("bleeding", 2, "allEnemies")), rule("gaff", 2)]),
  relic("hook", "Clothes Peg", "common", "When your turn ends, the leftmost card in your hand stays.", [keep("leftmost")]),
  relic("vane", "Weather Vane", "common", "On turn 1, put a Firefly in your hand. The first card you play each turn that costs nothing draws a card.", [first(firefly), on("free", [draw(1)], exactly(own("free"), 1))]),
  // This one and the three at the uncommons' end: good for anybody, and what goes well with them is said nowhere (the owner,
  // 2026-12-28: "I do like my "unstated combos" where you kind of have to figure it out").
  relic("harbour", "Harbour Wall", "common", "When your turn starts, the Block you lose hits the first foe.", [rule("harbour")]),
  relic("porch", "Porch Lamp", "uncommon", "While your lantern is lit, your first card each turn costs 1 less.", [rule("porch", 1)], true),
  relic("flame", "Blue Flame", "uncommon", "On turn 1, gain 2 Flame.", [first(grit(2))]),
  relic("tide", "Rip Tide", "uncommon", "On turn 1, deal 9 damage to every foe.", [first(sweep(9))]),
  relic("honey", "Honey Pot", "uncommon", "When you win a fight, heal 3.", [{ on: "caseClosed", when: null, effect: [{ op: "heal", amount: 3 }] }]),
  relic("trimmer", "Wick Trimmer", "uncommon", "Each time you come to 1 energy, draw a card.", [on("catch", [draw(1)])]),
  relic("lens", "Ground Lens", "uncommon", "First Light and Afterglow hit every foe.", [rule("lens")]),
  relic("whale", "Whalebone", "uncommon", "When your Block stops a whole attack, gain 2 Flame.", [rule("whale", 2)]),
  relic("warmnest", "Warm Nest", "uncommon", "Whenever you play a Cocoon, put a Firefly in your hand.", [on("played", [firefly], exactly(own("cocoon"), 1))]),
  relic("float", "Glass Float", "uncommon", "After a turn of 3 cards or fewer, gain 1 more energy. After a longer one, gain 5 Block.", [more(1, { cond: "compare", of: own("lastPlays"), atMost: 3 }), { on: "turnStart", when: atLeast(own("lastPlays"), 4), effect: [when({ cond: "compare", of: own("lastPlays"), atMost: 98 }, block(5))] }]),
  relic("table", "Tide Table", "uncommon", "When your turn ends, gain 4 Block, and 4 more for each thing set for next turn.", [turnEnd([block(scale(own("lines"), 4, 4))])]),
  relic("chime", "Wind Chime", "uncommon", "When your turn ends, deal 2 damage to every foe for each card you played.", [turnEnd([sweep(just(plays, 2))])]),
  relic("lamp", "Salt Lamp", "uncommon", "Whenever you gain Flame, every foe gets 3 Bleeding.", [on("flame", [status("bleeding", 3, "allEnemies")])]),
  relic("snuffer", "Candle Snuffer", "uncommon", "When a foe falls, you gain its Flame.", [rule("snuffer")]),
  relic("cork", "Old Cork", "uncommon", "The last card you play each turn goes on top of your draw pile.", [rule("cork")]),
  relic("bag", "Oilskin Bag", "uncommon", "The cards in your hand when you win are the first you draw next fight.", [rule("bag")]),
  relic("doublewick", "Double Wick", "rare", "2 energy counts as 1, but not as you win. Each time you come to 1 or 2 energy, gain 3 Block.", [rule("asOne", 2), on("catch", [block(3)])]),
  relic("reading", "Reading Lamp", "rare", "Cards you take while your lantern is lit come upgraded.", [rule("reading")], true),
  relic("line", "Sounding Line", "rare", "On turn 1, apply 1 Shaken to every foe. For each kind of mark a card puts on a foe, gain 2 Flame.", [first(status("shaken", 1, "allEnemies")), on("marked", [grit(2)])]),
  relic("dial", "Moon Dial", "rare", "On turns 1 and 2, gain 1 energy. Each turn, the first thing you set for next turn happens now as well.", [first(oil(1)), { on: "turnStart", when: { cond: "turnIs", turn: 2 }, effect: [oil(1)] }, rule("dial")]),
  relic("fireflyjar", "Firefly Jar", "rare", "Each turn starts with a Firefly in your hand.", [turnStart([firefly])]),
  relic("plimsoll", "Plimsoll Line", "rare", "With fewer than 15 cards in your deck, 1 more energy each turn. With more than 24, draw 2 more cards.", [more(1, { cond: "compare", of: own("deck"), atMost: 14 }), cards(2, atLeast(own("deck"), 25))]),
  // It was a lantern to set out with, offered on the page after the lesson that teaches to win on 1 energy: more energy, more
  // cards, "and that rule gone. I took it, of course, and Hard was not hard after that" (a stranger, 2026-12-23).
  early("dark", "Dark Lantern", "boss", "Gain 1 more energy and draw 1 more card each turn. Your lantern never stays lit, but the dark no longer takes a card from you or gives foes Flame.", [more(1), cards(1), rule("neverLit")]),
  relic("star", "North Star", "boss", "1 more energy each turn. Your lantern holds only 1 light.", [more(1), rule("star", 1)], true),
  relic("chart", "Star Chart", "boss", "Draw 2 more cards each turn. Every fight you win puts a Soot in your deck.", [cards(2), rule("chart")]),
  relic("clock", "Tide Clock", "boss", "2 more energy each turn. Draw 1 fewer card each turn.", [more(2), cards(-1)]),
  early("candle", "Black Candle", "boss", "The first card each turn that brings you to 1 energy happens twice, then burns. Powers and cards that spend all but 1 energy are passed over.", [rule("candle")]),
  relic("crown", "Coral Crown", "boss", "1 more energy each turn. On turn 1, every foe gains 2 Flame.", [more(1), first(feeds(2))]),
  early("bell", "Drowned Bell", "boss", "On turn 1, apply 3 Bleeding to every foe. Marks on foes never fade.", [first(status("bleeding", 3, "allEnemies")), { mod: "statusesStay", side: "enemies" }]),
  early("coat", "Storm Glass", "boss", "Your hand stays when your turn ends.", [keep("all")]),
  // With seven of these a run was shown six, and every run chose among the same (three guests, 2026-12-23). Each gives up something the others keep.
  relic("ballast", "Ballast Stone", "boss", "1 more energy each turn. Cards that cost nothing cost 1.", [more(1), rule("ballast")]),
  early("grate", "Ember Grate", "boss", "Cards left in your hand when your turn ends burn. For each, gain 1 Flame.", [rule("grate")]),
  early("glass", "Burning Glass", "boss", "Whenever a card gives you Block, gain 1 more for each Flame you have. When your turn starts, lose half your Flame.", [on("cardBlock", [block(just(heat))]), rule("glass")]),
  relic("wreck", "Wrecker's Lamp", "boss", "Foes come with a fifth of their health gone. Fights pay no buttons.", [rule("wreck", 5), { mod: "economy", field: "noFightGold", set: 1 }]),
  early("chain", "Anchor Chain", "boss", "Your Block stays from turn to turn. You cannot rest.", [rule("chain"), { mod: "economy", field: "noRest", set: 1 }]),
];
