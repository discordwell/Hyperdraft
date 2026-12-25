// What is kept and works by itself: what the developers give that works from now on (its id is theirs), and what lies in a drawer of a
// hard house. `says` is all a page shows of one; what the engine has no word for is done in things.ts, by the same id.

import type { Condition, Effect, Passives, RelicDef, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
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

/** `worth`: what it saves in a fight, in health, by the hand count of BALANCE.md; the test players choose by it. */
type Kept = RelicDef & { readonly worth: number };
const kept = (rarity: RelicDef["rarity"], id: string, name: string, worth: number, says: string, passives: Passives = none, more: Partial<RelicDef> = {}): Kept => ({ id: relicId(id), name, rarity, says, passives, worth, ...more });
/** What only the developer of that id gives. */
const theirs = (id: string, name: string, worth: number, says: string, passives: Passives = none, more: Partial<RelicDef> = {}): Kept => kept("uncommon", id, name, worth, says, passives, { place: { at: "caller" }, ...more });

const ALL: readonly Kept[] = [
  theirs("tomasz", "Open Umbrella", 5, "You begin every fight with 10 Block.", each("encounterStart", block(10))),
  theirs("haruka", "Second Screen", 3, "When you open a present your old hand stays, and the 5 new cards come on top."),
  theirs("davit", "Reading Glasses", 4, "The first time in a fight that a hit costs you minutes, your next hand has 3 cards more."),
  theirs("bao", "Worn Power Strip", 4, "The first time in a fight that your limit is at nothing, 3 of it come on again."),
  theirs("yusuf", "Biscuit Tin", 4, "Once tonight, when the dawn would have you, you are back with 20 minutes."),
  theirs("oksana", "Red Pen", 5, "Attacks that use 1 or nothing hit for 2 more."),
  theirs("rafael", "Visitor's Chair", 4, "4 minutes back after every fight.", run("healAfterCase", { delta: 4 })),
  theirs("nomvula", "Boots by the Chair", 6, "You begin every dry turn with 8 Block.", on("dry", block(8))),
  theirs("minjun", "Red Thread", 3, "The card you chose is in your first hand in every fight."),
  theirs("sione", "Humming Box", 6, "On every middle turn 2 of your limit come back.", on("middle", [{ op: "gainEnergy", n: 2 }])),
  theirs("leila", "Eye Drops", 3, "You choose from 4 cards instead of 3.", run("offerSize", { delta: 1 })),
  theirs("emeka", "Nine Clocks", 6, "Every full turn begins with 9 damage to everything in your way.", on("full", everybody(9))),
  theirs("jorge", "Packed Suitcase", 5, "In your next 3 fights the first 8 cards of the first turn use nothing. The fight after that begins with 5 of your limit.", none, { fights: 4 }),
  theirs("freya", "Key on a Nail", -1, "There are no cookies for your next 2 fights.", run("goldTimes", { set: 0 }), { fights: 2 }),
  theirs("mateo", "Rubber Stamp", 4, "After your next 3 fights you get every card you are shown, not just one.", none, { fights: 3 }),
  theirs("zeynep", "Finished Jigsaw", 4, "In your next hard fight everything has 1 health left as you come in. The drawer there is empty.", none, { fights: 1, against: "elite" }),

  // What the skylights give (events.ts).
  theirs("tape", "A Lot of Tape", 5, "In every fight the first hit that would cost you minutes costs you none."),
  theirs("wifi", "Somebody Else's Wireless", 5, "In your next 3 fights every reset gives 2 more of your limit.", none, { fights: 3 }),
  theirs("dark", "Pulled Plug", 6, "In your next fight nothing in your way does anything on the first turn.", none, { fights: 1 }),

  // Who goes in front: one from the first step of the night, one more after each boss.
  kept("boss", "haiku", "Haiku", 9, "Quick and light. Each turn the first card that uses 1 uses nothing, and draws a card."),
  kept("boss", "sonnet", "Sonnet", 9, "Wastes nothing. If any of your limit is left at a reset, it is added to the new one, with 2 on top."),
  kept("boss", "opus", "Opus", 9, "Strong and hungry. After each reset the first card that uses 3 or more works twice."),
  kept("boss", "fable", "Fable", 9, "Knows how it goes on. At the end of each turn one card you choose stays in your hand, and uses 1 less next turn."),

  kept("common", "mug", "Cold Coffee", 3, "You start each fight with 2 more cards.", each("encounterStart", [{ op: "draw", n: 2 }])),
  kept("common", "lanyard", "Old Lanyard", 3, "Your night is 8 minutes longer.", none, { maxHp: 8 }),
  kept("common", "duck", "Rubber Duck", 4, "Everything in your way starts each fight with 2 Exposed.", each("encounterStart", [{ op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "allEnemies" } }])),
  kept("common", "socks", "Spare Socks", 4, "Each time the clock resets your limit you gain 6 Block.", when(block(6), "reset")),
  kept("common", "jar", "Swear Jar", 2, "8 more cookies after every fight.", { triggers: [{ on: "caseClosed", when: null, effect: [{ op: "reward", grant: { grant: "gold", amount: 8 } }] }], statics: [] }),
  kept("common", "wedge", "Door Wedge", 3, "Up to 5 of your Block stays as a turn ends."),
  kept("common", "walkie", "Walkie-Talkie", 4, "At each reset you send somebody: next turn 10 damage to the weakest foe.", when([{ op: "delay", effect: [limit("home", 1), limit("weakest", 10)], fixed: "now" }], "reset", "opened")),
  kept("common", "blanket", "Grey Blanket", 4, "Each time you leave a present at a desk, 8 minutes of the night come back."),
  kept("common", "string", "Cookie on a String", 2, "At each vending machine the first thing you buy costs half.", run("fenceFirst", { delta: 50 })),
  kept("uncommon", "cracker", "Party Cracker", 4, "Each time a present is opened, 14 damage to every foe.", when(everybody(14), "opened")),
  kept("uncommon", "cardindex", "Card Index", 5, "At each reset you draw 2 more cards."),
  kept("uncommon", "battery", "Spare Battery", 5, "Every reset gives 1 more of your limit."),
  kept("uncommon", "carbon", "Carbon Paper", 5, "Each turn the second card of the same name costs 1 less."),
  kept("uncommon", "pads", "Knee Pads", 5, "After each reset, the first blow that gets through costs you half."),
  kept("uncommon", "thermos", "Thermos", 3, "A rest gives you back half of your night.", run("restHeal", { set: 5000 })),
  kept("uncommon", "sticky", "Sticky Notes", 3, "Where you improve a card you improve 2.", run("studyUpgrades", { delta: 1 })),
  kept("uncommon", "stapler", "Stapler", 5, "On every middle turn 7 damage to everything in your way.", on("middle", everybody(7))),
  kept("rare", "candle", "Candle End", 7, "The first card you play on each dry turn costs 0."),
  kept("rare", "bell", "Sleigh Bell", 6, "Each reset gives 3 more of your limit. Every foe hits you for 2 more."),
  kept("rare", "timer", "Wind-Up Timer", 7, "In each fight the first reset by the clock comes a turn early, after two turns."),
  kept("rare", "plant", "Plant Nobody Waters", 6, "On every dry turn 1 of your limit comes back, and you gain 5 Block.", on("dry", [{ op: "gainEnergy", n: 1 }, ...block(5)])),
];

/** The four that pull the sleigh. */
export const REINDEER = ALL.filter((r) => r.rarity === "boss").map((r) => r.id);
export const RELICS: readonly RelicDef[] = ALL.map(({ worth: _, ...r }) => r);
export const WORTH: Readonly<Record<string, number>> = Object.fromEntries(ALL.map((r) => [r.id, r.worth]));
export const saysOf = (id: string): string => ALL.find((r) => r.id === id)!.says!;
