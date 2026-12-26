// The cards. A card is a cost and a list of verbs (packages/core/src/ops.ts), and its text is printed from them; the verbs of the limit
// are `limit(...)` (words.ts), and what each does is in deeds.ts. What a card says in its own words is in said.ts.

import type { ActionCardDef, Amount, CardDef, CardFace, Effect, HabitCardDef, HabitFace, Op, Passives, StaticMod } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { COUNTED } from "./deeds.ts";
import { saidOn } from "./said.ts";
import { limit, limitAt } from "./words.ts";

const chosen = { sel: "chosen" } as const, all = { sel: "allEnemies" } as const;
const hit = (amount: Amount, times = 1): Op => ({ op: "damage", amount, times, target: chosen });
const sweep = (amount: Amount): Op => ({ op: "damage", amount, times: 1, target: all });
const block = (amount: Amount): Op => ({ op: "block", amount });
const draw = (n: number): Op => ({ op: "draw", n });
const status = (id: "exposed" | "shaken" | "bleeding", stacks: number): Op => ({ op: "applyStatus", status: id, stacks, target: chosen });
const statusAll = (id: "bleeding", stacks: number): Op => ({ op: "applyStatus", status: id, stacks, target: all });
/** `base`, and `per` more for each of what the limit counts under that name. */
const plus = (base: number, per: number, of: keyof typeof COUNTED | "present in your sack" | "present you have given away"): Amount => ({ base, per, of: { count: "mech", id: "limit", of } });
/** Somebody is sent and is home at the start of the turn after so many, with this. */
const send = (turns: number, ...effect: Effect): Op => ({ op: "delay", effect: [limit("home", turns), ...effect], fixed: "now" });

const forEach = (of: keyof typeof COUNTED, ...effect: Effect): Op => ({ op: "repeat", times: { base: 0, per: 1, of: { count: "mech", id: "limit", of } }, effect });

const face = (cost: number, ...effect: Op[]): CardFace => ({ cost, keywords: [], effect });
const once = (f: CardFace): CardFace => ({ ...f, keywords: ["exhaust"] });
export const inWords = (id: string, effect: Effect): { readonly mech?: { readonly limit: never } } => { const said = saidOn(id, effect[0]?.op === "damage"); return said === undefined ? {} : { mech: { limit: said as never } }; };
const card = (id: string, name: string, type: "attack" | "skill", rarity: ActionCardDef["rarity"], base: CardFace, upgraded: CardFace): ActionCardDef => ({
  id: cardId(id), name, type, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [], base, upgraded, ...inWords(id, base.effect),
});

/** What a power does while it is in play: a number deeds.ts reads by its name, or a trigger. */
const holds = (of: string, n: number, ...more: StaticMod[]): Passives => ({ triggers: [], statics: [{ mod: "mech", id: "limit", of, n }, ...more] });
const whenEmpty = (...effect: Op[]): Passives => ({ triggers: [{ on: "mech", id: "limit", ev: "empty", when: null, effect }], statics: [] });
const power = (id: string, name: string, rarity: HabitCardDef["rarity"], [cost, upCost]: readonly [number, number], base: Passives, upgraded: Passives): HabitCardDef => {
  const side = (c: number, passives: Passives): HabitFace => ({ cost: c, keywords: [], effect: [], passives });
  return { id: cardId(id), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: side(cost, base), upgraded: side(upCost, upgraded), ...inWords(id, []) };
};

const STARTER: readonly CardDef[] = [
  card("fix", "Quick Fix", "attack", "starter", face(1, hit(6)), face(1, hit(9))),
  card("check", "Double-Check", "skill", "starter", face(1, block(5)), face(1, block(8))),
  card("refactor", "Big Refactor", "attack", "starter", face(3, hit(20)), face(3, hit(28))),
  card("alarm", "Schedule a Task", "skill", "starter", face(1, limit("alarm", 8)), face(1, limit("alarm", 12))),
];

const quiet = "that will not hit you this turn", used = "token you spent this turn", given = "present you have given away";
const gone = "missing token", faults = "Fault on this foe", ever = "time you have played it this fight", left = "token you have left", played = "time you have played it since the reset", wasHit = "time this foe was hit this turn";
const COMMON: readonly CardDef[] = [
  card("ship", "Ship It", "attack", "common", face(2, hit(plus(4, 2, gone))), face(2, hit(plus(4, 3, gone)))),
  card("workaround", "Workaround", "skill", "common", face(0, limit("onlyEmpty", 0), block(7), limit("stays", 0)), face(0, limit("onlyEmpty", 0), block(10), limit("stays", 0))),
  card("seen", "Seen This Before", "skill", "common", face(1, block(4), limit("cached", 0)), face(1, block(6), limit("cached", 0))),
  card("refresh", "Keep Hitting Refresh", "attack", "common", face(1, hit(4), limit("onTop", 0)), face(1, hit(7), limit("onTop", 0))),
  card("delegate", "Set a Goal", "attack", "common", face(1, limit("delegate", 10)), face(1, limit("delegate", 14))),
  card("review", "Get a Review", "skill", "common", face(1, send(1, block(8), draw(1))), face(1, send(1, block(10), draw(2)))),
  card("hotfix", "Hotfix", "attack", "common", face(2, hit(12), limit("dryFree", 0)), face(2, hit(16), limit("dryFree", 0))),
  card("lights", "Keep the Lights On", "skill", "common", face(1, block(5), limit("lights", 0)), face(1, block(8), limit("lights", 0))),
  card("heavy", "Heavy Lifting", "attack", "common", face(1, hit(plus(3, 2, "present in your sack"))), face(1, hit(plus(3, 3, "present in your sack")))),
  card("favour", "Call In a Favour", "skill", "common", face(2, block(plus(5, 3, "present you have given away"))), face(2, block(plus(5, 4, "present you have given away")))),
  card("followup", "Follow Up", "attack", "common", face(1, hit(plus(5, 3, wasHit))), face(1, hit(plus(5, 5, wasHit)))),
  card("ticket", "Close the Ticket", "attack", "common", face(2, hit(14), limit("pays", 3)), face(2, hit(19), limit("pays", 3))),
  card("pushback", "Push Back", "attack", "common", face(1, hit({ base: 0, per: 1, of: { count: "block" } })), face(1, hit(plus(0, 1, "one and a half times your Block")))),
  card("running", "Leave It Running", "attack", "common", face(2, sweep(9), limit("thrown", 4)), face(2, sweep(12), limit("thrown", 6))),
  card("commit", "Commit Often", "attack", "common", face(1, hit(3, 3)), face(1, hit(3, 4))),
  card("think", "Think Harder", "attack", "common", face(7, hit(45)), face(7, hit(62))),
  card("freeze", "Code Freeze", "skill", "common", face(3, block(22)), face(3, block(30))),
  card("stash", "Stash", "skill", "common", face(0, draw(1), limit("stash", 1)), face(0, draw(1), limit("stash", 2))),
  card("blame", "Find Who Did It", "attack", "common", face(2, hit(6), status("exposed", 2)), face(2, hit(6), status("exposed", 3))),
  card("quit", "Force Quit", "attack", "common", face(1, hit(8), limit("forGood", 0)), face(1, hit(11), limit("forGood", 0))),
  card("triage", "Triage", "skill", "common", face(0, limit("triage", 3)), face(0, limit("triage", 5))),
  card("again", "Run It Again", "attack", "common", face(2, sweep(7), limit("cached", 0)), face(2, sweep(10), limit("cached", 0))),
  // (the owner, 2026-12-25: "your deck manipulation tech is just too strong", and then "slightly weaker") One notch at a time, each counted before the next: Opus, this one, Memoize, Merge Everything.
  card("cherry", "Cherry-Pick", "skill", "common", once(face(1, limit("cherry", 1))), face(1, limit("cherry", 1))),
  card("inbox", "Inbox Zero", "skill", "common", face(0, limit("firstCard", 0), limit("clear", 3)), face(0, limit("firstCard", 0), limit("clear", 5))),
  card("meeting", "Call a Meeting", "skill", "common", once(face(1, limit("firstCard", 0), limit("skip", 0))), once(face(1, limit("firstCard", 0), limit("skip", 1)))),
  card("repro", "Cannot Reproduce", "attack", "common", face(1, hit(4), status("bleeding", 3)), face(1, hit(6), status("bleeding", 4))),
  card("known", "Known Issue", "skill", "common", face(0, limit("onlyEmpty", 0), status("bleeding", 4)), face(0, limit("onlyEmpty", 0), status("bleeding", 6))),
  card("fuzz", "Fuzz It", "skill", "common", face(2, statusAll("bleeding", 3)), face(2, statusAll("bleeding", 5))),
  card("overfit", "Overfit", "attack", "common", face(1, hit(plus(5, 4, ever))), face(1, hit(plus(7, 5, ever)))),
  card("makedo", "Make Do", "skill", "common", face(1, block(plus(4, 1, gone))), face(1, block(plus(7, 1, gone)))),
  card("window", "Maintenance Window", "attack", "common", face(2, hit(plus(11, 10, quiet))), face(2, hit(plus(15, 13, quiet)))),
];

const UNCOMMON: readonly CardDef[] = [
  // (the owner, 2026-12-25: whatever takes a foe's turn away is rare or used up, and it costs) It takes none away, it puts one off; the better one is one foe's as well, and costs nothing.
  card("reschedule", "Put It Off", "skill", "uncommon", face(1, limitAt("bothNext", 0)), face(0, limitAt("bothNext", 0))),
  card("byhand", "Write It by Hand", "attack", "uncommon", face(0, limit("onlyEmpty", 0), hit(8), limit("mine", 0)), face(0, limit("onlyEmpty", 0), hit(12), limit("mine", 0))),
  card("useit", "Use It or Lose It", "attack", "uncommon", face(0, hit(plus(0, 6, left)), limit("allLeft", 0)), face(0, sweep(plus(0, 6, left)), limit("allLeft", 0))),
  power("dnd", "Do Not Disturb", "uncommon", [2, 2], whenEmpty(block(12)), whenEmpty(block(16))),
  card("samefix", "Same Fix Again", "attack", "uncommon", face(1, hit(plus(4, 4, played)), limit("cached", 0)), face(1, hit(plus(5, 6, played)), limit("cached", 0))),
  card("memoize", "Memoize", "skill", "uncommon", once(face(1, limit("memo", 0))), once(face(1, limit("memo", 1)))),
  card("standup", "Stand-up", "skill", "uncommon", face(1, block(5), limit("callHome", 0)), face(1, block(5), limit("callHome", 1))),
  power("sync", "Sync Up", "uncommon", [2, 2], holds("sync", 3), holds("sync", 5)),
  card("borrow", "Borrow from Tomorrow", "skill", "uncommon", face(0, limit("gain", 4), limit("owe", 5)), face(0, limit("gain", 5), limit("owe", 5))),
  card("build", "Overnight Build", "attack", "uncommon", face(4, limitAt("build", 15)), face(4, limitAt("build", 20))),
  power("context", "Keep the Context", "uncommon", [2, 2], holds("context", 0), holds("context", 1)),
  card("launch", "Launch Day", "attack", "uncommon", face(5, sweep(plus(26, 26, "reset opened this turn")), limit("outlasts", 0)), face(5, sweep(plus(35, 35, "reset opened this turn")), limit("outlasts", 0))),
  // (the owner, 2026-12-25: a card that does what /goal does: a subagent works on one foe until it is done)
  card("until", "Until It's Done", "skill", "uncommon", once(face(2, limitAt("until", 8))), once(face(2, limitAt("until", 11)))),
  card("plug", "Pull the Plug", "skill", "uncommon", once(face(0, limit("onlyEmpty", 0), limitAt("plug", 3))), once(face(0, limit("onlyEmpty", 0), limitAt("plug", 1)))),
  card("night", "Night Shift", "attack", "uncommon", face(2, send(2, sweep(8)), send(2, sweep(8))), face(2, send(2, sweep(11)), send(2, sweep(11)))),
  card("merge", "Merge Everything", "attack", "uncommon", face(7, sweep(30), limit("lessPlayed", 0)), face(7, sweep(40), limit("lessPlayed", 0))),
  card("squash", "Squash", "attack", "uncommon", face(1, limitAt("squash", 8)), face(1, limitAt("squash", 8), limit("more", 4))),
  card("forcepush", "Force Push", "skill", "uncommon", once(face(2, limit("push", 2))), once(face(2, limit("push", 3)))),
  power("wontfix", "Won't Fix", "uncommon", [2, 1], holds("wontfix", 1), holds("wontfix", 1)),
  card("trace", "Stack Trace", "attack", "uncommon", face(1, hit(plus(0, 1, faults))), face(1, hit(plus(6, 1, faults)))),
  card("coredump", "Core Dump", "attack", "uncommon", face(2, hit(plus(0, 4, faults)), limitAt("unfault", 0)), face(2, hit(plus(0, 5, faults)), limitAt("unfault", 0))),
  power("learn", "Learn from Feedback", "uncommon", [2, 2], holds("learn", 2), holds("learn", 3)),
  power("onboard", "Onboarding", "uncommon", [2, 2], holds("onboard", 2), holds("onboard", 3)),
  card("expense", "Expense It", "skill", "uncommon", face(0, block(plus(0, 2, used))), face(0, block(plus(0, 3, used)))),
  power("wall", "Throw It over the Wall", "uncommon", [2, 2], holds("wall", 2), holds("wall", 3)),
  card("split", "Split It in Two", "skill", "uncommon", once(face(0, limit("split", 0))), once(face(0, limit("split", 1)))),
  card("trial", "Start a Free Trial", "skill", "uncommon", once(face(0, limit("gain", 5), limit("stake", 0))), once(face(0, limit("gain", 7), limit("stake", 0)))),
  card("reboot", "Turn It Off and On Again", "skill", "uncommon", once(face(3, limitAt("reboot", 0))), once(face(2, limitAt("reboot", 0)))),
  card("pool", "Pool the Limits", "skill", "uncommon", once(face(0, limit("gain", plus(0, 1, given)))), once(face(0, limit("gain", plus(0, 1, given)), draw(2)))),
];

const RARE: readonly CardDef[] = [
  power("paygo", "Pay As You Go", "rare", [1, 1], holds("paygo", 3), holds("paygo", 2)),
  power("warm", "Warm Cache", "rare", [2, 2], holds("warm", 1), holds("warm", 1, { mod: "drawPerTurn", delta: 1 })),
  card("fan", "Fan Out", "skill", "rare", face(4, limitAt("fan", 3)), face(4, limitAt("fan", 10))),
  power("crunch", "Crunch Time", "rare", [3, 3], holds("crunch", 50), holds("crunch", 100)),
  card("refund", "Get a Refund", "skill", "rare", once(face(4, limit("above", 0), limit("refund", 0))), once(face(2, limit("above", 0), limit("refund", 0)))),
  card("cascade", "Cascading Failure", "skill", "rare", once(face(2, limitAt("cascade", 2))), once(face(2, limitAt("cascade", 3)))),
  power("scale", "Scale Up", "rare", [3, 2], holds("scale", 1), holds("scale", 1)),
  card("friday", "Deploy on Friday", "skill", "rare", once(face(0, limit("friday", 4))), once(face(0, limit("friday", 5)))),
  power("logging", "Turn On Logging", "rare", [3, 2], holds("logging", 1), holds("logging", 1)),
  card("allhands", "All Hands", "attack", "rare", face(0, forEach(left, send(1, limit("weakest", 8))), limit("allLeft", 0)), face(0, forEach(left, send(1, limit("weakest", 11))), limit("allLeft", 0))),
  card("scratch", "Rewrite It from Scratch", "attack", "rare", face(12, limit("put", 100), limit("stays", 0)), face(12, limit("put", 130), limit("stays", 0))),
  card("paste", "Copy, Paste", "skill", "rare", face(3, limit("paste", 0)), face(2, limit("paste", 0))),
  card("holiday", "Public Holiday", "skill", "rare", once(face(2, limit("present", 0), limit("stopAll", 0))), once(face(1, limit("present", 0), limit("stopAll", 0)))),
  card("shift", "Double Shift", "skill", "rare", once(face(3, limit("shift", 0))), once(face(2, limit("shift", 0)))),
];

/** Nobody is offered these: half of a present that was taken apart. */
const HALVES: readonly CardDef[] = [
  card("half", "Half a Present", "skill", "special", once(face(0, limit("half", 5), draw(2))), once(face(0, limit("half", 5), draw(3)))),
];

export const CARDS: CardDef[] = [...STARTER, ...COMMON, ...UNCOMMON, ...RARE, ...HALVES, { type: "junk", id: cardId("warning"), name: "Deprecated", rarity: "special", leaves: "encounter" }];
