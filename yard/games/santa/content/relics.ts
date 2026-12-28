// What is kept and works by itself: what the developers give that works from now on (its id is theirs), and what lies in a drawer of a
// hacker house. `says` is all a page shows of one; what the engine has no word for is done in things.ts, by the same id.

import type { Condition, Effect, Passives, RelicDef, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { nextFights, relicId } from "../../../packages/core/src/index.ts";
import { GUESTS } from "./things.ts";
import { limit } from "./words.ts";
import type { Turn } from "./night.ts";

const none: Passives = { triggers: [], statics: [] };
const each = (on: "encounterStart" | "turnStart", effect: Effect, when: Condition | null = null): Passives => ({ triggers: [{ on, when, effect } as Trigger], statics: [] });
/** As each full, each middle or each dry turn begins. */
const on = (turn: Turn, effect: Effect): Passives => each("turnStart", effect, { cond: "compare", of: { count: "mech", id: "limit", of: turn }, atLeast: 1 });
/** Each time the limit is whole again by the clock (`reset`), or a present is opened; both are a reset. */
const when = (effect: Effect, ...evs: readonly ("reset" | "opened")[]): Passives => ({ triggers: evs.map((ev) => ({ on: "mech", id: "limit", ev, when: null, effect })), statics: [] });
const run = (field: Extract<StaticMod, { mod: "economy" }>["field"], change: { readonly delta: number } | { readonly set: number }): Passives => ({ triggers: [], statics: [{ mod: "economy", field, ...change }] });
const block = (amount: number): Effect => [{ op: "block", amount }];
const everybody = (amount: number): Effect => [{ op: "damage", amount, times: 1, target: { sel: "allEnemies" } }];

/** `worth`: what it saves in a fight, in health, by the hand count of BALANCE.md; the test players choose by it. `says` null: it says another thing after each fight (`suitcaseSays`), and the engine asks the module for it. */
type Kept = RelicDef & { readonly worth: number };
const kept = (rarity: RelicDef["rarity"], id: string, name: string, worth: number, says: string | null, passives: Passives = none, more: Partial<RelicDef> = {}): Kept => ({ id: relicId(id), name, rarity, ...(says === null ? {} : { says }), passives, worth, ...more });
/** What only the developer of that id gives. */
const theirs = (id: string, name: string, worth: number, says: string | null, passives: Passives = none, more: Partial<RelicDef> = {}): Kept => kept("uncommon", id, name, worth, says, passives, { place: { at: "caller" }, ...more });

const RARE = ["candle", "bell", "timer", "plant"].map(relicId);

/** The four that pull the sleigh, each by what it does. */
const DEER = {
  haiku: ["Haiku", "Each turn, the first 2 cards you play with a normal cost of 1 cost 0."],
  sonnet: ["Sonnet", "If you have tokens left at a reset, you keep them as well as the new ones, and gain 3 more."],
  // (the owner, 2026-12-25) The second time is whole, not at half strength.
  opus: ["Opus", "After each clock reset, the first card you pay 3 or more tokens for works a second time. Cards that stay in play are not counted."],
  fable: ["Fable", "Put a card in Fable's place to keep it. It costs 1 less next turn."],
} as const;
export type Deer = keyof typeof DEER;
export const DEERS = Object.keys(DEER) as readonly Deer[];
/** The same one for a few fights (events.ts `guest`). */
const GUEST_DEER = DEERS.map((id) => theirs(`${GUESTS}${id}`, `Guest Pass: ${DEER[id][0]}`, 7, `${DEER[id][0]} pulls beside your own for {next}. ${DEER[id][1]}`, none, { fights: 3 }));

const ALL: readonly Kept[] = [
  theirs("tomasz", "Open Umbrella", 5, "You start each fight with 10 Block.", each("encounterStart", block(10))),
  theirs("haruka", "Second Screen", 3, "When you open a present, you keep your hand and draw 5 more cards."),
  theirs("davit", "Reading Glasses", 4, "The first time a hit costs you health in a fight, you draw 3 more cards next turn."),
  theirs("bao", "Worn Power Strip", 4, "The first time you drop to 0 tokens in a fight, gain 3 tokens."),
  theirs("yusuf", "Biscuit Tin", 4, "Once this run, when your health would drop to 0, it becomes 20 instead."),
  theirs("oksana", "Red Pen", 5, "Attacks with a normal cost of 0 or 1 deal 2 more damage with each hit."),
  theirs("rafael", "Visitor's Chair", 4, "You get 4 health back after each fight.", run("healAfterCase", { delta: 4 })),
  theirs("nomvula", "Boots by the Chair", 6, "At the start of each dry turn, gain 8 Block.", on("dry", block(8))),
  theirs("minjun", "Red Thread", 3, "The card you chose when you got this is in your first hand in each fight."),
  theirs("sione", "Humming Box", 6, "At the start of each middle turn, gain 2 tokens.", on("middle", [limit("gain", 2)])),
  theirs("leila", "Eye Drops", 3, "When you choose a new card, you choose from 4 instead of 3.", run("offerSize", { delta: 1 })),
  theirs("emeka", "Nine Clocks", 6, "At the start of each full turn, deal 9 damage to every foe.", on("full", everybody(9))),
  // Regression (a reader of the text, 2026-12-25): with the three behind him it still said "In your next 3 fights".
  theirs("jorge", "Packed Suitcase", 5, null, none, { fights: 4 }),
  theirs("freya", "Key on a Nail", -1, "You got 2 other artifacts with it. In return, you get no cookies from {next}, whatever else you have.", run("goldTimes", { set: 0 }), { fights: 2 }),
  // (the owner, 2026-12-25) "it should be for next 4 fights and you can choose any number of cards!"
  theirs("mateo", "Rubber Stamp", 4, "After each of {next}, you can take as many of the cards you are offered as you like.", none, { fights: 4 }),
  // (the owner, 2026-12-25: "maybe it should be a third health and you still get the artifact")
  theirs("zeynep", "Finished Jigsaw", 4, "In your next hacker house, every foe starts with a third of its health.", none, { fights: 1, against: "elite" }),

  theirs("madison", "Sticking Plaster", 4, "When a hit costs you health, you start your next turn with 2 more tokens."),
  theirs("klaus", "Wall Planner", 5, "After a turn in which you play no attack, your first hit deals double damage."),
  theirs("priya", "Name Badges", 5, "Each turn, the first subagent that comes back brings you 1 token."),
  theirs("wei", "Click Counter", 5, "In each fight, every 5th card you play gives you 1 token."),
  theirs("yuki", "Cracked Tablet", 4, "Each time you give a foe Faults, it gets 1 more."),
  theirs("luca", "Half a Bookshelf", 5, "When you have won {next}, you choose a rare artifact.", { triggers: [{ on: "caseClosed", when: { cond: "compare", of: { count: "mech", id: "limit", of: "shelf is done" }, atLeast: 1 }, effect: [{ op: "reward", grant: { grant: "relicOf", relics: RARE } }] }], statics: [] }, { fights: 3 }),

  // What the skylights give (events.ts).
  theirs("tape", "A Lot of Tape", 5, "In each fight, the first hit that would cost you health costs you none."),
  theirs("wifi", "Somebody Else's Wireless", 5, "In {next}, each reset gives you 2 more tokens.", none, { fights: 3 }),
  theirs("dark", "Pulled Plug", 6, "In your next fight, no foe does anything on turn 1.", none, { fights: 1 }),

  // Of the promotion (after.ts): one more to open, and it runs out tonight; and one of the four on trial.
  theirs("tonight", "A Reset That Expires", 5, "In {next}, you have 1 more present to open. If you don't open it there, it is gone.", none, { fights: 1 }),
  ...GUEST_DEER,

  // Who goes in front: one from the first step of the night, one more after each boss.
  ...DEERS.map((id) => kept("boss", id, DEER[id][0], 9, DEER[id][1])),

  kept("common", "mug", "Cold Coffee", 3, "You start each fight with 2 more cards."),
  kept("common", "lanyard", "Old Lanyard", 3, "Your maximum health goes up by 8, and you get 8 health back.", none, { maxHp: 8 }),
  kept("common", "duck", "Rubber Duck", 4, "On the first 3 turns of each fight, your attacks deal 50% more damage. It adds nothing on a foe that already takes 50% more."),
  kept("common", "socks", "Spare Socks", 4, "At the start of each full turn, gain 6 Block.", when(block(6), "reset")),
  kept("common", "jar", "Swear Jar", 2, "You get 8 more cookies after each fight.", { triggers: [{ on: "caseClosed", when: { cond: "compare", of: { count: "mech", id: "limit", of: "cookies are paid" }, atLeast: 1 }, effect: [{ op: "reward", grant: { grant: "gold", amount: 8 } }] }], statics: [] }),
  kept("common", "wedge", "Door Wedge", 3, "You keep up to 5 Block from one turn to the next."),
  kept("common", "walkie", "Walkie-Talkie", 4, "At each reset, send a subagent. Next turn it deals 10 damage to the weakest foe.", when([{ op: "delay", effect: [limit("home", 1), limit("weakest", 10)], fixed: "now" }], "reset", "opened")),
  kept("common", "blanket", "Grey Blanket", 4, "Each time you give a present away, you get 8 health back."),
  kept("common", "string", "Cookie on a String", 2, "At each vending machine, the first thing you buy is half price.", run("fenceFirst", { delta: 50 })),
  // While supplies last.
  kept("common", "stickers", "Sticker Pack", 4, "Every card you are offered or can buy is improved. The stickers last for {next}.", none, { fights: 4 }),
  kept("uncommon", "cracker", "Party Cracker", 4, "Each time you open a present, deal 14 damage to every foe.", when(everybody(14), "opened")),
  kept("uncommon", "cardindex", "Card Index", 5, "At each reset, draw 2 more cards."),
  kept("uncommon", "moth", "Moth in the Logbook", 5, "Every foe starts the fight with 3 Faults.", each("encounterStart", [{ op: "applyStatus", status: "bleeding", stacks: 3, target: { sel: "allEnemies" } }])),
  kept("uncommon", "handover", "Handover Notes", 4, "When a foe dies, its Faults go to the weakest foe."),
  kept("uncommon", "tuningfork", "Tuning Fork", 6, "When you play a card with a normal cost of 3 or more, your attacks deal 1 more damage for the rest of the fight."),
  kept("uncommon", "punchcard", "Punch Card", 5, "Each time you drop to 0 tokens, your attacks deal 1 more damage for the rest of the fight."),
  kept("uncommon", "glove", "Boxing Glove", 5, "When one hit of yours deals 40 damage or more, that foe deals a third less damage for 2 turns."),
  kept("uncommon", "cord", "Extension Cord", 5, "When a clock reset gives you fewer than 10 tokens, gain 3 more."),
  kept("uncommon", "battery", "Spare Battery", 5, "Each reset gives you 1 more token."),
  kept("uncommon", "carbon", "Carbon Paper", 5, "When you play several cards with the same name in a turn, only the second costs 1 less."),
  kept("uncommon", "pads", "Knee Pads", 5, "After each reset, the first hit that would cost you health costs you only half as much."),
  kept("uncommon", "thermos", "Thermos", 3, "When you rest at an office, you get back half of your maximum health instead of the usual amount.", run("restHeal", { set: 5000 })),
  kept("uncommon", "sticky", "Sticky Notes", 3, "At an office, you improve 2 cards instead of 1.", run("studyUpgrades", { delta: 1 })),
  kept("uncommon", "stapler", "Stapler", 5, "At the start of each middle turn, deal 7 damage to every foe.", on("middle", everybody(7))),
  kept("rare", "candle", "Candle End", 7, "On each dry turn, the first card you play costs 0."),
  kept("rare", "bell", "Sleigh Bell", 6, "Each reset gives you 3 more tokens. Each hit on you deals 2 more damage."),
  // New activity fills it at half speed.
  kept("rare", "meter", "Half-Speed Meter", 7, "On each full turn, your cards cost half, rounded up."),
  kept("rare", "timer", "Wind-Up Timer", 7, "In each fight, the first clock reset comes after 2 turns instead of 3, without a middle turn."),
  kept("rare", "plant", "Plant Nobody Waters", 6, "At the start of each dry turn, gain 1 token and 5 Block.", on("dry", [limit("gain", 1), ...block(5)])),
];

/** What the suitcase still does, in the fights it has left; the last of them is the one it is paid for with. */
export const suitcaseSays = (left: number): string => (left <= 1 ? "You start your next fight with 5 tokens." : `In your next ${left === 2 ? "fight" : `${left - 1} fights`}, your first 8 cards on turn 1 cost 0. In the fight after that, you start with 5 tokens.`);

/** The four that pull the sleigh. */
export const REINDEER = ALL.filter((r) => r.rarity === "boss").map((r) => r.id);
export const RELICS: readonly RelicDef[] = ALL.map(({ worth: _, ...r }) => r);
export const WORTH: Readonly<Record<string, number>> = Object.fromEntries(ALL.map((r) => [r.id, r.worth]));
/**
 * What one says before he has it, with all its fights to come. Regression (a reader of the text, 2026-12-25): Mateo's present was "After {next} you
 * get every card you are shown", on the map, at the desk and in the text.
 */
export function saysOf(id: string): string {
  const { says, fights = 1 } = ALL.find((r) => r.id === id)!;
  return says?.replace("{next}", nextFights(fights, "fight")) ?? suitcaseSays(fights);
}
