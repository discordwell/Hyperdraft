// The keepsakes: things Maren keeps for the run, each changing a rule. A keepsake's lines are the cards' own
// (mechanics/fall/lines.ts); `fight:`, `won:` and `run:` lines are read outside a turn. The pack makes each a relic whose
// `mech` is its rule.
//
// Each is worth having in most decks with no other card in hand, and one certain card makes it better: the one that rewards
// a Vent makes one, the one that rewards Gulp gives it to somebody (test/cards.test.ts, "the cards she starts with").
//
// One that waits for a part of the game not there yet says for what, and is in no offer until it comes.

import type { RelicDef } from "../../../packages/core/src/index.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { Keepsake } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import type { FightKey } from "./foes.ts";
import type { Step } from "./pool/form.ts";
import { STEPS_IN } from "./pool.ts";

/** A step of the pool (content/pool.ts), cards kept at home (`FallTuning.collection`), or a line between fights the run does not read yet. */
type Waits = Step | "home" | "run";

export type NamedKeepsake = {
  readonly name: string;
  readonly rarity: RelicDef["rarity"];
  readonly data: { readonly [FALL]: Keepsake };
  /** The boss that alone gives it, by its fight. */
  readonly of?: FightKey;
  /** What the game must have before it is offered. */
  readonly waits?: Waits;
};

const keepsake = (name: string, rarity: RelicDef["rarity"], text: string, ...rule: readonly string[]): NamedKeepsake => ({ name, rarity, data: { [FALL]: { rule, text } } });
const boss = (of: FightKey, name: string, text: string, ...rule: readonly string[]): NamedKeepsake => ({ ...keepsake(name, "boss", text, ...rule), of });
const waits = (what: Waits, k: NamedKeepsake): NamedKeepsake => ({ ...k, waits: what });

/** Any of them can be met from the first page on (the owner, 2026-12-27: "if you find a combo enabler early you can build your run around it"), but a boss's own. */
export const NAMED_KEEPSAKES: Readonly<Record<string, NamedKeepsake>> = {
  // ---- the run ---------------------------------------------------------------------------------------------------

  "mussel-shell": keepsake("Mussel Shell", "common", "+8 maximum health, and heal 8.", "run: maxhp+8"),
  "small-net": waits("run", keepsake("Small Net", "common", "Your deck may be two cards smaller.", "run: least-2")),
  "fishing-float": keepsake("Fishing Float", "common", "As a fight opens, take one of the top four cards of your deck.", "fight: look(4)"),
  "tide-table": keepsake("Tide Table", "common", "On your third turn of each fight, draw two more cards.", "starts if turn==3: draw(2)"),
  "ships-bell": keepsake("Ship's Bell", "common", "The first follower you cast each fight costs 1 less and is Quick.", "static first_less: 1"),
  spyglass: waits("run", keepsake("Spyglass", "uncommon", "Each offer shows a fourth card that goes with your deck.", "run: offer+1 leaning")),
  purse: waits("run", keepsake("Purse", "uncommon", "Every third time you pass a card, practise one of your cards.", "run: passes%3==0: practise(1)")),
  "manganese-heart": keepsake("Manganese Nodule", "uncommon", "Each fight starts with a source from your deck laid.", "fight: laynext()"),
  "twin-shells": waits("run", keepsake("Twin Shells", "rare", "The first card you take in each act comes twice.", "run: firsttake twice")),
  "sailors-ledger": keepsake("Sailor's Ledger", "rare", "As each of your first three turns ends, every mana you leave unspent heals Maren 1.", "ends if turn<=3: heal(unspent)"),

  // ---- many small ones -------------------------------------------------------------------------------------------

  "bright-pebble": keepsake("Bright Pebble", "common", "Each fight starts with a fry on your floor.", "fight: fry(1)"),
  "sea-glass": keepsake("Sea Glass", "uncommon", "When two or more followers strike together, nothing can block them.", "static mass_clear: 2"),
  "mermaids-purse": keepsake("Mermaid's Purse", "uncommon", "Every third follower to join in a fight has grown 2.", "static third_grown: 2"),
  "full-net": keepsake("Full Net", "uncommon", "Once a turn, when a follower finds no room on your floor, draw a card.", "noroom once: draw(1)"),
  "lantern-shard": keepsake("Lantern Shard", "rare", "Your biggest follower has Shoal. Shoal gives +2 for each other striker, not +1.", "static big_shoal: 1", "static shoal_each: 2"),

  // ---- out of the whale: each changes a rule of the game for the run (content/map.ts `FROM_THE_WHALE`) -----------

  // `refills`, `spurs`, `burns` and `heirs` are the bot's alone, as the bosses' `sails` below.
  abalone: keepsake("Abalone", "rare", "Any mana pays for any colour.", "static any_pays: 1"),
  "crab-pot": keepsake("Crab Pot", "rare", "Whenever your hand is empty in your turn, draw a card.", "empties: draw(1)", "static refills: 1"),
  "harpoon-head": keepsake("Harpoon Head", "rare", "Each strike that reaches Maren gives you one more mana next turn.", "reached: mana(1)", "static spurs: 1"),
  "oil-flask": keepsake("Oil Flask", "rare", "As your turn starts, each food nobody ate turns into one mana of any colour.", "dawns if food>0: foodmana()", "static burns: 1"),
  "glass-eye": keepsake("Glass Eye", "rare", "Each turn, the first follower to strike can guard too.", "static first_guards: 1"),
  "pocket-watch": keepsake("Pocket Watch", "rare", "When a follower of yours sinks, your smallest takes over all it had grown.", "sinks yours if gr(it)>0 and yours>0: grow(small,gr(it))", "static heirs: 1"),

  // ---- up and back again -----------------------------------------------------------------------------------------

  "brass-pulley": keepsake("Brass Pulley", "common", "The first follower you cast each fight gains Rise. The first you take back each turn costs 1 less.", "static first_rise: 1", "lifted yours once: cheaper(it,1)"),
  "egg-case": keepsake("Egg Case", "common", "When you cast a follower, drop 1 food.", "plays if follower(it): drop(1)"),
  cork: keepsake("Cork", "uncommon", "When a fourth follower joins in one turn, gain 2 mana of any colour and draw a card.", "joins yours if n==4: mana(2); draw(1)"),
  barnacles: keepsake("Barnacles", "uncommon", "The first follower to join each turn grows 1.", "joins yours if n==1: grow(it,1)"),
  "divers-weight": keepsake("Diver's Weight", "rare", "What the first follower you cast each fight does as it joins happens three times.", "static first_thrice: 1"),

  // ---- mouths ----------------------------------------------------------------------------------------------------

  "lunch-tin": keepsake("Lunch Tin", "common", "The first time food drops each fight, 3 more drop.", "drops oncefight: drop(3)"),
  "crab-claw": keepsake("Crab Claw", "common", "When a kin sinks, your smallest follower grows 1.", "sinks kin: grow(small,1)"),
  jawbone: keepsake("Jawbone", "uncommon", "Your biggest follower gains Gulp 1. Every Gulp eats up to 1 more.", "static big_gulp: 1", "static gulp_more: 1"),
  "gizzard-stone": keepsake("Gizzard Stone", "uncommon", "Followers gulp as they guard or eat too, at least 1. Strikers gulp first.", "static gulp_any: 1"),
  "sunken-log": keepsake("Sunken Log", "uncommon", "A follower told to eat takes up to 4 food, not 2.", "static eat: 4"),
  // The owner, 2026-12-21: "All followers gain Gulp 2.", his whole sentence.
  "hollow-stone": keepsake("Hollow Stone", "rare", "All followers gain Gulp 2.", "static all_gulp: 2"),
  "whale-tooth": waits(5, keepsake("Whale Tooth", "rare", "All followers keep their growth all fight, wherever they go.", "static all_keep: 1")),
  "crossed-spines": keepsake("Crossed Spines", "rare", "The first time each follower grows in a turn, the hunter takes 1.", "grows yours each: hit(hunter,1)"),

  // ---- fire ------------------------------------------------------------------------------------------------------

  kettle: keepsake("Ship's Stove", "common", "As your turn ends, Vent the food that fell this turn.", "ends: vent(fell)"),
  "cracked-jar": keepsake("Cracked Jar", "common", "As your turn ends, drop 1 food for each mana you leave unspent.", "ends: drop(unspent)"),
  pumice: keepsake("Pumice", "uncommon", "When a kin sinks, Vent 1. When you Vent, each kin takes 1 for every two food, at least 1.", "sinks kin: vent(1)", "vents: hit(kins,max(1,n//2))"),
  "ash-tray": keepsake("Dish of Crumbs", "uncommon", "If there is no food as your turn starts, drop 2.", "starts if food==0: drop(2)"),
  "warm-stone": keepsake("Warm Stone", "rare", "When you lay a source, drop 2 food. Each food you Vent deals 1 more for each food Vented before it this turn.", "lays: drop(2)", "static smoker: 1"),

  // ---- the dead --------------------------------------------------------------------------------------------------

  "glass-bottle": keepsake("Glass Bottle", "common", "The first follower to sink each fight leaves 3 more food.", "sinks yours oncefight: drop(3)"),
  "picked-bones": keepsake("Meaty Bones", "common", "Your followers leave 1 more food when they sink.", "sinks yours: drop(1)"),
  "rusty-bell": keepsake("Rusty Bell", "common", "The first time a follower sinks each turn, the hunter takes 2.", "sinks yours once: hit(hunter,2)"),
  "whale-rib": waits("home", keepsake("Whale Rib", "uncommon", "Each fight starts with the dearest follower you left at home in your hand, and the next dearest spent.", "fight: fromhome(1,1)")),
  "rib-cage": keepsake("Rib Cage", "uncommon", "As your fourth turn starts, the dearest spent follower joins. All that join from your spent pile are Quick and have grown 2.", "starts if turn==4: raiseup(it)", "static fromspent: 2"),
  "bit-of-amber": keepsake("Bit of Amber", "uncommon", "Once a fight, as your turn starts, your biggest follower card that sank last round joins again.", "starts oncefight: amber()"),
  "grave-goods": keepsake("Grave Goods", "rare", "Once four followers have sunk in a fight, you have one more mana each turn of it.", "sinks yours if n==4: stone(1)"),

  // ---- spines ----------------------------------------------------------------------------------------------------

  "spiny-shell": keepsake("Spiny Shell", "common", "The first time a follower is hit each round, the hunter takes 2.", "struck yours once: hit(hunter,2)"),
  "iron-filings": keepsake("Iron Coat", "uncommon", "When none of your guards sinks in a round, each of them grows 1.", "survives: growguards(1)"),
  "loose-spine": keepsake("Loose Spine", "uncommon", "The first foe to strike one of your guards each round is Stung 1.", "struck yours if not raked once: sting(it,1)"),
  "jar-of-stings": waits(4, keepsake("Jar of Stings", "rare", "The first foe a follower hurts each turn is Stung 1. Every time a foe is Stung, it is 1 more.", "hurts yours once: sting(it,1)", "static sting_more: 1")),

  // ---- ink and tricks --------------------------------------------------------------------------------------------

  "message-in-a-bottle": keepsake("Message in a Bottle", "common", "The first trick you play each fight costs nothing and happens twice.", "static firsttrick_free: 1"),
  "squid-pen": keepsake("Squid Pen", "common", "When you ink, the dearest follower in your hand of cost 2 or less joins, free.", "ink: freejoin(2)"),
  squirt: keepsake("Squirt", "uncommon", "When you ink, each foe takes 1 for each time you inked this fight.", "ink: hit(foes,inks)"),
  cuttlebone: keepsake("Cuttlebone", "uncommon", "When you ink, take back the dearest trick in your spent pile that you did not just ink.", "ink: regaintrick()"),
  "music-box": keepsake("Music Box", "uncommon", "Your first trick each turn costs 1 less.", "static trick_less: 1"),
  "moon-snail-collar": keepsake("Moon Snail Collar", "uncommon", "When you play your third card in a turn, gain 2 mana of any colour.", "plays if n==3: mana(2)"),
  inkwell: keepsake("Inkwell", "rare", "A source you ink with does what all three colours do.", "static ink_source_all: 1"),
  blot: keepsake("Blot", "rare", "On a turn you ink, no foe eats, and no kin arrives as your next turn starts.", "static blot: 1"),

  // ---- sources, guests and giants --------------------------------------------------------------------------------

  "pearl-shell": keepsake("Pearl Shell", "common", "When you lay a source, drop 1 food.", "lays: drop(1)"),
  "cracked-stone": keepsake("Cracked Stone", "uncommon", "When you lay a source, each foe takes 1.", "lays: hit(foes,1)"),
  driftwood: keepsake("Driftwood", "uncommon", "Each source you ink with, or that sinks, gives you 2 mana of any colour.", "ink if inkedsources>0: mana(2*inkedsources)", "sourcesinks: mana(2)"),
  cairn: keepsake("Cairn", "rare", "You can lay one more source each turn.", "static lays: 1"),
  "mooring-rope": waits(4, keepsake("Mooring Rope", "common", "Your guards have +0/+1. A follower with a guest has +0/+2.", "static guard_tough: 1", "static host_tough: 2")),
  "rent-book": waits(4, keepsake("Rent Book", "rare", "If you leave 2 mana unspent, your biggest follower strikes once more. One with two guests always does.", "static big_strikes: 1 if unspent>=2 else 0", "static two_guests: 1")),
  "leather-trunk": keepsake("Leather Trunk", "uncommon", "Your Young need 2 less food to grow up.", "static young_less: 2"),
  ambergris: keepsake("Ambergris", "uncommon", "When the hunter takes exactly 1, draw a card.", "bleeds if n==1: draw(1)"),
  "twin-pearl": keepsake("Twin Pearl", "rare", "The first follower you cast each fight with a printed cost of 4 or more joins with a twin, even cast young.", "static twin: 4"),

  // ---- the bosses' own -------------------------------------------------------------------------------------------

  // `sails`, `dazzles_kin`, `guards_bite`, `coils` and `rejoins` are read by the bot alone, for the turns to come (mechanics/fall/value.ts; observe.ts `BOT_ONLY`).
  "bill-chip": boss("boss-1", "Sword Tip", "Your first strike each turn has Through, and +2 power for each turn of the fight so far.", "static firststriker: 2*turn"),
  "torn-sail": boss("boss-1", "Torn Sail", "The first of your follower cards to sink each turn comes back to your hand as your next turn starts, and costs nothing that turn.", "sinks yours: sail(it)", "static sails: 1"),
  "silkys-tooth": boss("boss-1b", "Silky's Tooth", "If the hunter has lost health this turn, each of your guards bites it for 2.", "guards yours if hunterbled>0: hit(hunter,2)", "static guards_bite: 2"),
  "white-glove": boss("boss-1b", "White Glove", "If you lost 3 health or less last turn, any follower that joins is Quick and has grown 1.", "joins yours if lastbled<4: grow(it,1)", "static clean_quick: 3"),
  "long-whisker": boss("boss-1c", "Long Whisker", "As your turn ends, the most expensive card still in your hand costs 2 less for the rest of the fight.", "ends: cheaper(dear_hand,2)"),
  "stolen-catch": boss("boss-1c", "Stolen Catch", "The first turn you start with the hunter at half its health or less, draw 3 more cards. They cost nothing.", "starts if hunterhalf>0 oncefight: drawfree(3)"),
  "blue-string": boss("boss-1d", "Blue String", "If a follower of yours sank last turn, all of yours have +1 power this turn.", "starts if lastsunk>0: pumpall(1,0)"),
  "pink-sail": boss("boss-1d", "Pink Sail", "If you have four or more followers as your turn starts, draw a card.", "starts if yours>3: draw(1)"),
  "scrap-of-glims-light": boss("boss-2", "Scrap of Glim's Light", "Each turn, the first kin you Dazzle joins you, and the first time you Dazzle the hunter a fry joins.", "dazzled kin once: takeit(it)", "dazzled any if it is hunter once: fry(1)"),
  "glims-rod": boss("boss-2", "Glim's Rod", "As your turn starts, Dazzle the biggest kin, or the hunter if it is alone.", "starts: dazzle(big_kin)", "static dazzles_kin: 1"),
  "black-eyelid": boss("boss-2c", "Black Eyelid", "It holds up to two mana you leave unspent, for your next turn.", "static hold: 2"),
  "lemon-lamp": boss("boss-2c", "Lemon Lamp", "Each turn your first Glow card, your first Drift card and your first Heat card cost 1 less.", "static colour_less: 1"),
  "torn-ring": boss("boss-2d", "Torn Ring", "The first turn you start with the hunter at half its health or less, a copy of your biggest follower joins.", "starts if hunterhalf>0 oncefight: copyjoin(big,1)"),
  "stray-spark": boss("boss-2d", "Stray Spark", "As your turn starts, if the hunter lost 20 health or more last turn, gain 2 mana of any colour and draw a card.", "starts if lasthunterbled>=20: mana(2); draw(1)"),
  "rolled-up-arm": boss("boss-2b", "Rolled-Up Arm", "Each turn, your biggest follower that waits strikes twice next turn.", "ends: coil()", "static coils: 1"),
  "yellow-bell": boss("boss-2b", "Yellow Bell", "The first of your followers to sink each turn does again what it did as it joined.", "sinks yours once: rejoins(it)", "static rejoins: 1"),
};

const here = (w: Waits | undefined): boolean => w === undefined || (w === "home" ? FALL_TUNING.collection : w !== "run" && STEPS_IN.includes(w));

/** The keepsakes in the game: every one that waits for nothing more. */
export const SLICE_KEEPSAKES: Readonly<Record<string, NamedKeepsake>> = Object.fromEntries(Object.entries(NAMED_KEEPSAKES).filter(([, k]) => here(k.waits)));

/** What core itself reads of a keepsake: the most health its `run: maxhp+N` line adds as she gets it. */
export function keepsakeCore(data: NamedKeepsake["data"]): Pick<RelicDef, "maxHp"> {
  const more = data[FALL].rule.map((r) => /^run: maxhp\+(\d+)$/.exec(r)?.[1]).find((n) => n !== undefined);
  return more === undefined ? {} : { maxHp: Number(more) };
}
