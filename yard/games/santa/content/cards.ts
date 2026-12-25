// The cards. A card is a cost and a list of verbs (packages/core/src/ops.ts), and its text is printed from them; the verbs of the limit
// are `limit(...)` (words.ts), and what each does and says is in deeds.ts. A card that says it better in its own words has them beside it.

import type { ActionCardDef, Amount, CardDef, CardFace, Effect, HabitCardDef, HabitFace, Op, Passives, StaticMod } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { COUNTED, Said } from "./deeds.ts";
import { limit, limitAt } from "./words.ts";

const chosen = { sel: "chosen" } as const, all = { sel: "allEnemies" } as const;
const hit = (amount: Amount, times = 1): Op => ({ op: "damage", amount, times, target: chosen });
const sweep = (amount: Amount): Op => ({ op: "damage", amount, times: 1, target: all });
const block = (amount: Amount): Op => ({ op: "block", amount });
const draw = (n: number): Op => ({ op: "draw", n });
const status = (id: "exposed" | "shaken" | "bleeding", stacks: number): Op => ({ op: "applyStatus", status: id, stacks, target: chosen });
/** `base`, and `per` more for each of what the limit counts under that name. */
const plus = (base: number, per: number, of: keyof typeof COUNTED | "present in the sack" | "present you have given tonight"): Amount => ({ base, per, of: { count: "mech", id: "limit", of } });
/** Somebody is sent and is home at the start of the turn after so many, with this. */
const send = (turns: number, ...effect: Effect): Op => ({ op: "delay", effect: [limit("home", turns), ...effect], fixed: "now" });

const forEach = (of: keyof typeof COUNTED, ...effect: Effect): Op => ({ op: "repeat", times: { base: 0, per: 1, of: { count: "mech", id: "limit", of } }, effect });

const face = (cost: number, ...effect: Op[]): CardFace => ({ cost, keywords: [], effect });
const once = (f: CardFace): CardFace => ({ ...f, keywords: ["exhaust"] });
type More = Said & { readonly mech?: never };
const card = (id: string, name: string, type: "attack" | "skill", rarity: ActionCardDef["rarity"], base: CardFace, upgraded: CardFace, said?: More): ActionCardDef => ({
  id: cardId(id), name, type, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [], base, upgraded, ...(said === undefined ? {} : { mech: { limit: said as never } }),
});

/** What a power does while it is in play: a number deeds.ts reads by its name, or a trigger. */
const holds = (of: string, n: number, ...more: StaticMod[]): Passives => ({ triggers: [], statics: [{ mod: "mech", id: "limit", of, n }, ...more] });
const whenEmpty = (...effect: Op[]): Passives => ({ triggers: [{ on: "mech", id: "limit", ev: "empty", when: null, effect }], statics: [] });
const power = (id: string, name: string, rarity: HabitCardDef["rarity"], [cost, upCost]: readonly [number, number], base: Passives, upgraded: Passives, says: readonly [string, string], effect: Effect = []): HabitCardDef => {
  const side = (c: number, passives: Passives): HabitFace => ({ cost: c, keywords: [], effect, passives });
  return { id: cardId(id), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: side(cost, base), upgraded: side(upCost, upgraded), mech: { limit: { says } as never } };
};

const STARTER: readonly CardDef[] = [
  card("fix", "Quick Fix", "attack", "starter", face(1, hit(6)), face(1, hit(9))),
  card("check", "Double-Check", "skill", "starter", face(1, block(5)), face(1, block(8))),
  card("refactor", "Big Refactor", "attack", "starter", face(3, hit(20)), face(3, hit(28))),
  card("alarm", "Set an Alarm", "skill", "starter", face(1, limit("alarm", 8)), face(1, limit("alarm", 12))),
];

const quiet = "that will not hit you this turn", used = "1 of your limit you used this turn", given = "present you have given tonight";
const gone = "1 gone from your limit", left = "1 left of your limit", played = "time you have played it since the reset", wasHit = "time this foe was hit this turn";
const COMMON: readonly CardDef[] = [
  card("ship", "Ship It", "attack", "common", face(2, hit(plus(4, 2, gone))), face(2, hit(plus(4, 3, gone)))),
  card("workaround", "Workaround", "skill", "common", face(0, limit("onlyEmpty", 0), block(7), limit("stays", 0)), face(0, limit("onlyEmpty", 0), block(10), limit("stays", 0))),
  card("seen", "Seen This Before", "skill", "common", face(1, block(4), limit("cached", 0)), face(1, block(6), limit("cached", 0))),
  card("refresh", "Keep Hitting Refresh", "attack", "common", face(1, hit(4), limit("onTop", 0)), face(1, hit(7), limit("onTop", 0))),
  card("delegate", "Delegate", "attack", "common", face(1, limit("delegate", 10)), face(1, limit("delegate", 14))),
  card("review", "Get a Review", "skill", "common", face(1, send(1, block(8), draw(1))), face(1, send(1, block(10), draw(2))), { says: ["Send a subagent: next turn you gain 8 Block and draw 1 card.", "Send a subagent: next turn you gain 10 Block and draw 2 cards."] }),
  card("hotfix", "Hotfix", "attack", "common", face(2, hit(12), limit("dryFree", 0)), face(2, hit(16), limit("dryFree", 0))),
  card("lights", "Keep the Lights On", "skill", "common", face(1, block(5), limit("lights", 0)), face(1, block(8), limit("lights", 0))),
  card("reschedule", "Reschedule", "skill", "common", face(1, limitAt("bothNext", 0)), face(1, limit("bothNext", 1))),
  card("heavy", "Heavy Lifting", "attack", "common", face(1, hit(plus(3, 2, "present in the sack"))), face(1, hit(plus(3, 3, "present in the sack")))),
  card("favour", "Call In a Favour", "skill", "common", face(2, block(plus(5, 3, "present you have given tonight"))), face(2, block(plus(5, 4, "present you have given tonight")))),
  card("followup", "Follow Up", "attack", "common", face(1, hit(plus(5, 3, wasHit))), face(1, hit(plus(5, 5, wasHit)))),
  card("ticket", "Close the Ticket", "attack", "common", face(2, hit(14), limit("pays", 3)), face(2, hit(19), limit("pays", 3))),
  card("pushback", "Push Back", "attack", "common", face(1, hit({ base: 0, per: 1, of: { count: "block" } })), face(1, hit(plus(0, 1, "one and a half times your Block")))),
  card("running", "Leave It Running", "attack", "common", face(2, sweep(9), limit("thrown", 4)), face(2, sweep(12), limit("thrown", 6)), {
    says: ["Deal 9 damage to every foe. If you discard it, it deals 4 to every foe.", "Deal 12 damage to every foe. If you discard it, it deals 6 to every foe."],
    hand: ["Deal # damage to every foe. If you discard it, it deals 4 to every foe.", "Deal # damage to every foe. If you discard it, it deals 6 to every foe."],
  }),
  card("commit", "Commit Often", "attack", "common", face(1, hit(3, 3)), face(1, hit(3, 4))),
  card("think", "Think Harder", "attack", "common", face(7, hit(45)), face(7, hit(62))),
  card("freeze", "Code Freeze", "skill", "common", face(3, block(22)), face(3, block(30))),
  card("stash", "Stash", "skill", "common", face(0, limit("stash", 1), draw(1)), face(0, limit("stash", 2), draw(1))),
  card("blame", "Find Who Did It", "attack", "common", face(2, hit(6), status("exposed", 2)), face(2, hit(6), status("exposed", 3))),
  card("quit", "Force Quit", "attack", "common", face(1, hit(8), limit("forGood", 0)), face(1, hit(11), limit("forGood", 0))),
  card("triage", "Triage", "skill", "common", face(0, limit("triage", 3)), face(0, limit("triage", 5))),
  card("again", "Run It Again", "attack", "common", face(2, sweep(7), limit("cached", 0)), face(2, sweep(10), limit("cached", 0)), {
    says: ["Deal 7 damage to every foe. Goes back into your draw pile at cost 0 until the reset.", "Deal 10 damage to every foe. Goes back into your draw pile at cost 0 until the reset."],
    hand: ["Deal # damage to every foe. Goes back into your draw pile at cost 0 until the reset.", "Deal # damage to every foe. Goes back into your draw pile at cost 0 until the reset."],
  }),
  // (the owner, 2026-12-25: "your deck manipulation tech is just too strong") This one, Memoize and Merge Everything gave the biggest card of a deck for next to nothing on every turn.
  card("cherry", "Cherry-Pick", "skill", "common", once(face(1, limit("cherry", 1))), face(1, limit("cherry", 1))),
  card("inbox", "Inbox Zero", "skill", "common", face(0, limit("firstCard", 0), limit("clear", 3)), face(0, limit("firstCard", 0), limit("clear", 5))),
  card("meeting", "Call a Meeting", "skill", "common", once(face(1, limit("firstCard", 0), limit("skip", 0))), once(face(1, limit("firstCard", 0), limit("skip", 1))), {
    says: ["Only as your first card. You and the foes skip this turn; the clock does not.", "First card only. You and the foes skip this turn, the clock does not. Keep your hand."],
  }),
  card("window", "Maintenance Window", "attack", "common", face(2, hit(plus(11, 10, quiet))), face(2, hit(plus(15, 13, quiet))), {
    says: ["Deal 11 damage. If the foe does not mean to hit you this turn, 21.", "Deal 15 damage. If the foe does not mean to hit you this turn, 28."],
  }),
];

const UNCOMMON: readonly CardDef[] = [
  card("byhand", "Write It by Hand", "attack", "uncommon", face(0, limit("onlyEmpty", 0), hit(8), limit("mine", 0)), face(0, limit("onlyEmpty", 0), hit(12), limit("mine", 0))),
  card("useit", "Use It or Lose It", "attack", "uncommon", face(0, hit(plus(0, 6, left)), limit("allLeft", 0)), face(0, sweep(plus(0, 6, left)), limit("allLeft", 0)), {
    says: ["Use all that is left of your limit: 6 damage for each 1.", "Use all that is left of your limit: 6 damage to every foe for each 1."],
    hand: ["Use all that is left of your limit: 6 damage for each 1. Now #.", "Use all that is left of your limit: 6 damage to every foe for each 1. Now #."],
  }),
  power("dnd", "Do Not Disturb", "uncommon", [2, 2], whenEmpty(block(12)), whenEmpty(block(16)), ["Each time your limit reaches 0, gain 12 Block.", "Each time your limit reaches 0, gain 16 Block."]),
  card("samefix", "Same Fix Again", "attack", "uncommon", face(1, hit(plus(4, 4, played)), limit("cached", 0)), face(1, hit(plus(5, 6, played)), limit("cached", 0)), {
    says: ["Deal 4 damage. Until the reset it deals 4 more each time, and goes back into your draw pile at cost 0.", "Deal 5 damage. Until the reset it deals 6 more each time, and goes back into your draw pile at cost 0."],
    hand: ["Deal # damage. Until the reset it deals 4 more each time, and goes back into your draw pile at cost 0.", "Deal # damage. Until the reset it deals 6 more each time, and goes back into your draw pile at cost 0."],
  }),
  card("memoize", "Memoize", "skill", "uncommon", once(face(1, limit("memo", 0))), once(face(0, limit("memo", 0)))),
  card("standup", "Stand-up", "skill", "uncommon", face(1, block(5), limit("callHome", 0)), face(1, block(5), limit("callHome", 1))),
  power("sync", "Sync Up", "uncommon", [2, 2], holds("sync", 3), holds("sync", 5), ["Each turn the first subagent to come home deals 3 damage to every foe, the second 6, the third 9.", "Each turn the first subagent to come home deals 5 damage to every foe, the second 10, the third 15."]),
  card("borrow", "Borrow from Tomorrow", "skill", "uncommon", face(0, limit("gain", 4), limit("owe", 5)), face(0, limit("gain", 5), limit("owe", 5))),
  card("build", "Overnight Build", "attack", "uncommon", face(4, limitAt("build", 15)), face(4, limitAt("build", 20)), {
    says: ["At the next reset, 45 damage. Played on the middle turn 30, on the dry turn 15.", "At the next reset, 60 damage. Played on the middle turn 40, on the dry turn 20."],
    hand: ["At the next reset, # damage.", "At the next reset, # damage."],
  }),
  power("context", "Keep the Context", "uncommon", [2, 2], holds("context", 0), holds("context", 1), ["At each reset you keep your hand and draw 5 cards on top of it.", "At each reset you keep your hand and draw 5 on top. The first card you play after it costs 0."]),
  card("launch", "Launch Day", "attack", "uncommon", face(5, sweep(plus(26, 26, "reset opened this turn"))), face(5, sweep(plus(35, 35, "reset opened this turn"))), {
    says: ["Deal 26 damage to every foe. Twice as much if you opened a present this turn.", "Deal 35 damage to every foe. Twice as much if you opened a present this turn."],
    hand: ["Deal # damage to every foe.", "Deal # damage to every foe."],
  }),
  card("plug", "Pull the Plug", "skill", "uncommon", once(face(0, limit("onlyEmpty", 0), limitAt("plug", 3))), once(face(0, limit("onlyEmpty", 0), limitAt("plug", 1)))),
  card("night", "Night Shift", "attack", "uncommon", face(2, send(2, sweep(8)), send(2, sweep(8))), face(2, send(2, sweep(11)), send(2, sweep(11))), {
    says: ["Send two subagents. In 2 turns each deals 8 damage to every foe.", "Send two subagents. In 2 turns each deals 11 damage to every foe."],
  }),
  card("merge", "Merge Everything", "attack", "uncommon", face(7, sweep(30), limit("lessUsed", 0)), face(7, sweep(40), limit("lessUsed", 0)), {
    says: ["Deal 30 damage to every foe. Costs 1 less for each 1 of your limit you used this turn.", "Deal 40 damage to every foe. Costs 1 less for each 1 of your limit you used this turn."],
    hand: ["Deal # damage to every foe. Costs 1 less for each 1 of your limit you used this turn.", "Deal # damage to every foe. Costs 1 less for each 1 of your limit you used this turn."],
  }),
  card("squash", "Squash", "attack", "uncommon", face(1, limitAt("squash", 8)), face(1, limitAt("squash", 8), limit("more", 4)), {
    says: ["Deal 8 damage as your turn ends. Your later attacks this turn join it as one blow.", "Deal 8 damage as your turn ends. Your later attacks join it as one blow, each with 4 more."],
  }),
  card("expense", "Expense It", "skill", "uncommon", face(0, block(plus(0, 2, used))), face(0, block(plus(0, 3, used)))),
  power("wall", "Throw It over the Wall", "uncommon", [2, 2], holds("wall", 2), holds("wall", 3), ["Each card you discard deals 2 damage to the weakest foe.", "Each card you discard deals 3 damage to the weakest foe."]),
  card("split", "Split It in Two", "skill", "uncommon", once(face(0, limit("split", 0))), once(face(0, limit("split", 1)))),
  card("trial", "Start a Free Trial", "skill", "uncommon", once(face(0, limit("gain", 5), limit("stake", 0))), once(face(0, limit("gain", 7), limit("stake", 0))), {
    says: ["Needs a present. 5 more of your limit. If you lose health before the next reset, that present is gone.", "Needs a present. 7 more of your limit. If you lose health before the next reset, that present is gone."],
  }),
  card("reboot", "Turn It Off and On Again", "skill", "uncommon", once(face(3, limitAt("reboot", 0))), once(face(2, limitAt("reboot", 0)))),
  card("pool", "Pool the Limits", "skill", "uncommon", once(face(0, limit("gain", plus(0, 1, given)))), once(face(0, limit("gain", plus(0, 1, given)), draw(2))), {
    says: ["You get 1 of your limit for each present you left tonight.", "You get 1 of your limit for each present you left tonight. Draw 2 cards."],
    hand: ["You get 1 of your limit for each present you left tonight. Now #.", "You get 1 of your limit for each present you left tonight. Now #. Draw 2 cards."],
  }),
];

const RARE: readonly CardDef[] = [
  power("paygo", "Pay As You Go", "rare", [1, 1], holds("paygo", 3), holds("paygo", 2), ["You can play cards your limit does not cover. Each 1 that is missing costs 3 minutes.", "You can play cards your limit does not cover. Each 1 that is missing costs 2 minutes."]),
  power("warm", "Warm Cache", "rare", [3, 3], holds("warm", 1), holds("warm", 1, { mod: "drawPerTurn", delta: 1 }), ["Choose an attack that costs 2 or less: this fight it costs 0. Cards that cost 0 until the reset still cost 0 after it.", "Choose an attack that costs 2 or less: this fight it costs 0. Cards that cost 0 until the reset still cost 0 after it. Draw 1 more card each turn."], [limit("pick", 0)]),
  card("fan", "Fan Out", "skill", "rare", face(4, limitAt("fan", 3)), face(4, limitAt("fan", 10))),
  power("crunch", "Crunch Time", "rare", [3, 3], holds("crunch", 50), holds("crunch", 100), ["On the dry turn your attacks cost 1 less and deal 50% more damage.", "On the dry turn your attacks cost 1 less and deal twice the damage."]),
  card("refund", "Get a Refund", "skill", "rare", once(face(4, limit("above", 0), limit("refund", 0))), once(face(2, limit("above", 0), limit("refund", 0)))),
  card("friday", "Deploy on Friday", "skill", "rare", once(face(0, limit("friday", 4))), once(face(0, limit("friday", 5)))),
  power("logging", "Turn On Logging", "rare", [3, 2], holds("logging", 1), holds("logging", 1), ["Each time you hit a foe, it gets 1 Fault.", "Each time you hit a foe, it gets 1 Fault."]),
  card("allhands", "All Hands", "attack", "rare", face(0, forEach(left, send(1, limit("weakest", 8))), limit("allLeft", 0)), face(0, forEach(left, send(1, limit("weakest", 11))), limit("allLeft", 0)), {
    says: ["Send a subagent for each 1 left of your limit. Next turn each deals 8 damage to the weakest foe.", "Send a subagent for each 1 left of your limit. Next turn each deals 11 damage to the weakest foe."],
  }),
  card("scratch", "Rewrite It from Scratch", "attack", "rare", face(12, limit("put", 100), limit("stays", 0)), face(12, limit("put", 130), limit("stays", 0)), {
    says: ["Stays in your hand. Put in limit on any turn. Once 12 are in, it deals 100 damage.", "Stays in your hand. Put in limit on any turn. Once 12 are in, it deals 130 damage."],
  }),
  card("paste", "Copy, Paste", "skill", "rare", face(3, limit("paste", 0)), face(2, limit("paste", 0))),
  card("holiday", "Public Holiday", "skill", "rare", once(face(2, limit("present", 0), limit("stopAll", 0))), once(face(1, limit("present", 0), limit("stopAll", 0)))),
  card("shift", "Double Shift", "skill", "rare", once(face(3, limit("shift", 0))), once(face(2, limit("shift", 0)))),
];

/** Nobody is offered these: half of a present that was taken apart. */
const HALVES: readonly CardDef[] = [
  card("half", "Half a Present", "skill", "special", once(face(0, limit("half", 5), draw(2))), once(face(0, limit("half", 5), draw(3))), {
    says: ["You have 5 more of your limit. Draw 2 cards. It counts as a present.", "You have 5 more of your limit. Draw 3 cards. It counts as a present."],
  }),
];

export const CARDS: CardDef[] = [...STARTER, ...COMMON, ...UNCOMMON, ...RARE, ...HALVES, { type: "junk", id: cardId("warning"), name: "Deprecated", rarity: "special", leaves: "encounter" }];
