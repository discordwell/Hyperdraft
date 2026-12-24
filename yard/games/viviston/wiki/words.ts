// What the wiki says that the game does not: its headings, and the sentences around the game's numbers. It speaks to the player, "you", and a question asks as "I" (decided by the lead, 2026-12-24). No number is
// written here; each comes in from the data the rules read.

import type { Book } from "../rules/book.ts";

const s = (n: number, one: string, more = `${one}s`): string => `${n} ${n === 1 ? one : more}`;
const list = (xs: readonly (string | number)[], and = "and"): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${and} ${xs.at(-1)}`);
const range = (lo: number, hi: number): string => (lo === hi ? `${lo}` : `${lo} to ${hi}`);
/** What something costs: "1 container", "1 or 2 containers", "2 to 4 containers". */
const some = (lo: number, hi: number): string => (hi === lo + 1 ? `${lo} or ${hi}` : range(lo, hi));
const cost = (lo: number, hi: number): string => `${some(lo, hi)} ${hi === 1 ? "container" : "containers"}`;
/** An act inside a sentence: "the Approach". */
/** How much larger the blows and the hull are in a later act. */
const grows = (by: { readonly harder: number; readonly hull: number }, blows: string, hull: string): string =>
  [...(by.harder === 0 ? [] : [`${blows} ${Math.round(by.harder * 100)}% larger`]), ...(by.hull === 0 ? [] : [`${hull} ${Math.round(by.hull * 100)}% larger`])].join(" and ");
const inside = (act: string): string => act.replace(/^The/, "the");
const nth = (n: number): string => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh"][n] ?? `${n}th`;
const count = (n: number): string => ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? `${n}`;
const share = (x: number): string => ({ 1: "all", 0.75: "three quarters", 0.5: "half", 0.25: "a quarter" })[x] ?? `${Math.round(x * 100)}%`;

/** A share as a percentage a person reads: never 0% for what can be, nor 100% for what may not be. */
export const percent = (x: number): string => (x <= 0 ? "0%" : x < 0.01 ? "<1%" : x > 0.99 && x < 0.9995 ? ">99%" : `${Math.round(x * 100)}%`);
/** Shares of one whole, rounded so that they add up to 100. */
export const percents = (parts: readonly number[]): string[] => {
  const whole = parts.reduce((x, y) => x + y, 0), exact = parts.map((x) => (whole === 0 ? 0 : (100 * x) / whole)), out = exact.map(Math.floor);
  const short = 100 - out.reduce((x, y) => x + y, 0);
  if (whole > 0) exact.map((x, i) => [x - Math.floor(x), i] as const).sort((x, y) => y[0] - x[0]).slice(0, short).forEach(([, i]) => { out[i] = (out[i] ?? 0) + 1; });
  return out.map((n, i) => (n === 0 && (exact[i] ?? 0) > 0 ? "<1%" : `${n}%`));
};
/** The same as something that happens: "1 in 3". */
export const oneIn = (x: number): string => {
  if (x >= 0.995) return "always";
  if (x <= 0) return "never";
  if (x < 0.6) { const n = 1 / x; if (Math.abs(n - Math.round(n)) < 0.001) return `1 in ${Math.round(n)}`; if (Math.abs(n - Math.round(n)) < 0.13 || n > 6) return `about 1 in ${Math.round(n)}`; }
  return `about ${Math.round(x * 10)} in 10`;
};
export const days = (n: number): string => s(n, "day");

export type Shelf = "parts" | "people" | "ships" | "stops" | "odds" | "how";
export const BOOK = {
  title: "The wiki", index: "All of these",
  search: "Look something up",
  nothing: (what: string): string => `Nothing here is called "${what}".`,
  back: "Back",
  close: "Close",
  shelves: { how: "How it works", parts: "Parts", people: "People", ships: "Ships", stops: "Stops", odds: "Odds" } satisfies Record<Shelf, string>,
  page: "Open its page",
  signs: "The signs on this page", whole: "The whole wiki", take: "Take",
  tutorial: "Tutorial",
} as const;

export const PARTS_SAY = {
  count: (n: number, all: number): string => (n === all ? `All ${all} parts` : `${n} of ${all} parts`),
  former: (name: string): string => `Called ${name} until 24 December 2026.`,
  none: "No part is all of these at once.",
  clear: "Show all",
  views: { faces: "Gallery", list: "Side by side" },
  sort: "Order", sorts: { rarity: "Rarity", name: "Name", grip: "Grip", odds: "Easiest to meet" },
  // "Has to do with", and "×4" beside the parts she sets out with: the lead, 2026-12-22.
  filters: { from: "Comes from", rarity: "Rarity", grip: "Grip", places: "Places", says: "Has to do with" },
  exact: "Exactly", weighs: (grip: number, places: number): string => `Grip ${grip}${places > 1 ? `, takes ${count(places)} places` : ""}`,
  from: { start: "With you from the start", wreck: "Wrecks", quiet: "The drift", port: "Docks", graveyard: "Wreck fields", signal: "A signal", made: "Made in a fight" },
  carrier: "Carried by", anyone: "Any ship", anything: "Anything",
  family: { start: "You set out with it.", taken: "Cut out of ships.", grown: "You grow it yourself." },
  ranks: { hard: "A prison ship", boss: "It lies across the way out" }, signalOnly: "Only a choice that comes later brings it. It is not on any wreck, and nobody sells it.",
  // The lead asked for such a line, 2026-12-23.
  rests: "Not to be found at present: no wreck carries it and nobody sells it. A run that has it keeps it.", restsShort: "Not to be found at present",
  rarity: { starter: "Starter", common: "Common", uncommon: "Uncommon", rare: "Rare", burden: "Made in a fight" }, made: "Some parts make it in a fight. It is gone when the fight is over, and no deck has it.",
  as: { null: "As it comes", own: "Better, your own way", metal: "Better, the metal's way" },
  same: "It cannot be made better.",
  onHer: "Aboard",
  source: "Where it comes from",
  perWreck: "of its wrecks show it",
  perPort: (acts: readonly string[] | null, lo: number, hi: number, more: number): string => `of docks ${acts === null ? "" : `in ${list(acts.map(inside))} `}have it, for ${cost(lo, hi)}${more > 0 ? `, ${more} more if it is better already` : ""}`,
  perGrow: "of the times you grow something, it is one of the choices",
  perGrave: (hands: number, from: string | null): string => `of wreck fields${from === null ? "" : `, from ${from.replace(/^The/, "the")} on,`} have it, for ${s(hands, "hand")}`,
  bySignal: "joins you for a choice made there", bySome: "some of them show parts, and this can be among those",
  has: (n: number): string => `×${n} as you set out`, start: (n: number): string => `You set out with ${n === 1 ? "one" : n}. ${n === 1 ? "It takes" : "They take"} no cubicle.`,
} as const;

/** What she has, when the wiki is opened inside a run. It said "On her now" until the pages spoke to the player (decided by the lead, 2026-12-24). */
export const HERS_SAY = {
  title: "This run", only: "Aboard now", on: (n: number): string => `Aboard: ${n}`, at: (n: number, both: number): string => `Aboard: ${n}${both === 0 ? "" : both === n ? ", better both ways" : `, ${both} of them better both ways`}`,
  inAll: (n: number): string => `, ${n} aboard in all`, aboard: "Aboard now", arm: "Aboard now", nobody: "Nobody is aboard yet.", noArm: "You have none of these yet.",
} as const;

export const PEOPLE_SAY = {
  aboard: "They work for as long as they are aboard, and take no cubicle.", asks: "But:", exact: "Exactly",
  meet: "Where to meet them",
  plain: (n: number, costless: boolean): string => `One of ${n} people there are to meet, and nobody is met twice.${costless ? " Every escape pod has somebody like this one in it, who costs you nothing." : ""}`,
  locked: (n: number, act: string): string => `Locked up in one of the ${n} prison ships of ${act.replace(/^The/, "the")}. When it is beaten they ask to come aboard.`, lockedBoss: (act: string): string => `Locked up in the ship at the way out of ${act.replace(/^The/, "the")}. When it is beaten they ask to come aboard.`,
  which: "which ship it is",
  acts: (names: readonly string[]): string => `This one is met only in ${list(names.map(inline), "or")}.`,
  chances: "The chance to meet this one, if you have met nobody yet:",
  meetArm: "Where it comes from", armOnce: "A kind you passed over does not come back.", armShown: "Shown at the way out",
  at: { lifeboat: (n: number): string => `${n} are there, and one of them comes aboard.`, port: (lo: number, hi: number): string => `One stands at each dock, for ${cost(lo, hi)}.` },
  signal: "Only a signal brings them.", signalToo: "A signal can bring them, too:",
  arms: "Arms", armsOf: (act: string, kinds: readonly string[], shown: number): string => `The way out of ${inside(act)} ${kinds.length <= shown ? "always shows" : `shows ${count(shown)} of these:`} ${list(kinds)}.`, armChoice: "You choose one each time.", armOne: "You choose one.",
  start: "You set out with these.",
} as const;

export const FOE_SAYS = {
  turn: (n: number): string => `Turn ${n}`, each: "Every turn", after: (n: number): string => (n === 1 ? "Every turn after" : `Every turn from the ${nth(n + 1)} on`), first: "At first", arrives: "When it comes",
  turns: (from: number, every: number): string => `Turns ${from}, ${from + every}, ${from + 2 * every} and so on`,
  picks: (from: number, every: number): string => {
    const which = every === 1 ? "the same every turn" : every === 2 ? "these two in turn" : `these ${count(every)} in this order, over and over`;
    return from === 0 ? `${which.charAt(0).toUpperCase()}${which.slice(1)}.` : `${from === 1 ? "The first turn" : `The first ${count(from)} turns`} as shown, then ${which}.`;
  },
  noRound: "It does not come round in the same order.", once: "It does this once, and nothing else.",
  minds: "This is how it begins. The line at the top says what changes it.",
  aims: "Each bay is as likely as any other. The line shows which one before you act.",
  either: (ways: readonly string[]): string => ways.join(", or "),
  standing: (slots: readonly number[]): string => `Standing ${list(slots.map(nth), "or")} from the left`, low: "Once half of its hull is gone",
  light: "Once it is caught it can be thrown in the same turn.", meek: "The fight is won even if it is still there.",
  acts: {
    shot: (n: number, secret: boolean, later = 0): string => `Strikes for ${n}${later === 0 ? "" : later === 1 ? " next turn" : ` in ${later} turns`}${secret ? ", and nobody sees where" : ""}`, lob: (n: number): string => `Lets a missile of ${n} go, which lands when the next turn ends`, blast: (n: number, turns: number): string => `Goes off for ${n} at the end of the ${nth(turns)} turn`,
    load: (n: number, turns: number): string => (turns <= 1 ? "Gets ready" : `Gets ready for ${s(turns, "turn")}`) + (n > 0 ? ` for a blow of ${n}` : ""), call: (who: string, most: number): string => `Calls a ${who}, if fewer than ${count(most)} are there`,
    cut: (n: number): string => `Takes ${n} grip off a hand`, mend: (n: number): string => `Gets ${n} hull back`, seize: "Takes something", stick: "Sticks to a hand", lift: "Takes a container out of your fullest bay", light: "Puts out a light", leave: "Goes off with what it has", none: "Nothing",
    times: (n: number, what: string): string => (what.startsWith("Strikes") ? what.replace("Strikes", `Strikes ${n === 2 ? "twice" : `${count(n)} times`}`) : what.startsWith("Lets a missile") ? what.replace("Lets a missile", `Lets ${count(n)} missiles`).replace("lands", "land") : `${what}. The same ${n === 2 ? "once" : `${count(n - 1)} times`} more`),
  },
} as const;
export const SHIPS_SAY = {
  size: (hull: number, pull: number | null, wreck: number): string => `Hull ${hull}, ${pull === null ? "cannot be caught" : `pull ${pull}`}, wreck ${wreck}`, never: "None",
  fires: ({ how, least, most, atOnce }: { readonly how: "shot" | "blast"; readonly least: number; readonly most: number; readonly atOnce: number }): string => `${how === "blast" ? "Goes off for" : "Strikes for"} ${range(least, most)}${atOnce > 1 ? `, up to ${atOnce === 2 ? "twice" : `${count(atOnce)} times`} a turn` : ""}`, firesNot: "Does not strike",
  onlyWith: (names: readonly string[]): string => `Comes only with ${list(names, "or")}.`, elsewhere: (acts: readonly { readonly act: string; readonly harder: number; readonly hull: number }[]): string => ["These are its numbers where it is met first.", ...acts.map((a) => `In ${inside(a.act)} ${grows(a, "its blows are", "its hull is")}.`)].join(" "),
  onHard: "How hard they strike is said as on Hard, before the siege adds to it, and before anything happens that their own line speaks of.",
  ranks: { fight: "Ships", hard: "Prison ships" },
  hull: "Hull", pull: "Pull", wreck: "Its wreck", hard: "Hard", regular: "Regular", move: "What it does", when: "When", picks: "How it chooses.", siege: { shot: (steps: string): string => `The siege adds to its first blow in a turn, on both: ${steps}.`, blast: (steps: string): string => `The siege adds to it when it goes off, on both: ${steps}.` }, asOnHard: "How much larger its blows get is said for Hard.", step: (harder: number, lights: number): string => `${harder} at ${lights} lights`, called: "It stands in no fight of its own. It comes when it is called.", calls: "Called by",
  carries: "What may be cut out of it", shows: (n: number, share: readonly string[]): string => `Its wreck shows ${n} of these, and you choose: one of them, or none. Of what is shown, ${share[0]} is common, ${share[1]} uncommon and ${share[2]} rare.`,
  none: "Nothing can be cut out of it: the run ends with it.",
  stands: "Where it stands", with: "Stands with", alone: "Alone",
  one: { fight: "A ship", hard: "A prison ship" }, across: (end: string): string => `It lies across ${inside(end)}`,
  often: (how: string, act: string): string => (how === "always" ? `On every chart of ${act.replace(/^The/, "the")}.` : `On ${how} charts of ${act.replace(/^The/, "the")}.`),
  far: "Days from the way in", nearest: "nearest", farthest: "farthest",
  holds: "Whom it holds", pool: (n: number): string => `One of the ${n} people who are locked up in prison ships. When it is beaten they ask to come aboard.`, stranger: "Somebody nobody has met yet.", bossHolds: "Somebody is locked up in it. When it is beaten they ask to come aboard.", who: "who is locked up in it",
  pays: "What it pays", arm: (n: number): string => `One more arm, one of ${n} kinds.`,
  onChart: "On the chart", besideLast: "It stands beside the last ship.", soft: "It can stand next to the way in.", shut: { all: "what it is and how it fights", turns: "how it fights" },
  holdsLast: (end: string): string => `the ship at ${inside(end)}`, shipsOf: (act: string): string => `the ships of ${act.replace(/^The/, "the")}`, press: "Press to read what it is.",
} as const;

export const STOPS_SAY = {
  many: (least: number, most: number): string => (least === most ? `${least} in an act` : `${least} ${most - least > 1 ? "to" : "or"} ${most} in an act`),
  far: "Days from the way in", gives: "What it gives", choose: "Choices",
  sample: "One chart of many", another: "Draw another", drawing: "Drawing charts", reads: "Each stroke across a lane is a day. The two posts are the way in. A stop you have not made cannot be passed by. The blood a fight costs is an estimate: the same fight is played sixteen times, with your arms, parts and people as they are now and with other dice, and the card gives the middle one, and the fourth worst for when it goes badly.",
  afterwards: "It only comes after a choice at a signal, and at another stop.", lies: "What can lie there beside the parts", wants: (n: number): string => (n === 1 ? "1 hand" : `${n} hands`),
  made: (n: number): string => `Read off ${n} charts drawn by the game's own rules.`,
  costs: "Costs", gets: "Gives", nothing: "Nothing", nothingYet: "Nothing at once",
  signals: "Every signal", acts: (names: readonly string[]): string => `In ${list(names.map(inline), "or")}.`, anywhere: "In any act.",
  follows: "Follows", press: "A signal: press to read", everything: { show: "Show the choices of all", hide: "Hide the choices of all" }, shut: { signal: "what the choices cost, give and lead to", after: "the signals that only come after a choice at another" },
  chance: "Chance",
  shares: "Of the parts shown there", everyAct: "In every act", who: "Who stands there", beside: (many: string): string => `One lane away from ${many}`,
  besideSay: (n: number, one: string): string => `The share of ${one} that has at least one of these a single lane away, on ${n} charts.`, one: { fight: "a fight", hard: "a prison ship", port: "a dock", quiet: "the drift", lifeboat: "an escape pod", graveyard: "a wreck field", signal: "a signal", boss: "the way out" }, each: { fight: "fights", hard: "prison ships", port: "docks", quiet: "drifts", lifeboat: "escape pods", graveyard: "wreck fields", signal: "signals", boss: "ways out" },
} as const;

/** What a choice at a signal does beyond its price and its gain. */
/** The number a whole way is planned for: said wherever a light or the last fight stands (the lead, 2026-12-22). */
export const CITY = {
  lights: 12, containers: 7, turn: (relights: number): number => CITY.lights + CITY.containers * relights,
  fires: "In the last fight each light burns the last ship itself for 1 at the end of every turn.",
  /** Where nothing hurts the last ship itself. */
  among: "In the last fight each light burns the ship with the most hull for 1 at the end of every turn.",
  say: (relights: number): string => `${CITY.fires} Each container still aboard as you come there lights ${count(relights)} more: ${CITY.lights} lights and ${CITY.containers} containers are ${CITY.turn(relights)} a turn.`,
};
export const FOLLOWS_SAY = {
  aboard: "Comes aboard only through a signal. Press to read.",
  fuller: (n: number): string => `The room for ${n} more comes full.`, awaits: "If this act has none left, it holds for the next act.",
  fewer: "What then has no cubicle is cut loose, and you choose what. If your parts alone need more cubicles than are left, it cannot be chosen.",
  anybody: (n: number): string => `One of ${n} people, but nobody you have met.`, outOf: (n: number): string => `The three are out of ${n}, each as likely as any other. You can take none.`, oneOf: (n: number): string => `It is one of ${n}, each as likely as any other. You can say no.`,
  spare: "It cannot be chosen while you have no more parts than hands come in one turn.",
  fight: "It is with ships of this act, those you have not met first, and pays like any other.",
  shut: (act: string): string => `In ${inside(act)} it cannot be chosen, for no act comes after.`, nothing: (act: string): string => `In ${inside(act)} nothing follows.`,
  from: (name: string, orHome: boolean): string => `It follows from a choice at ${name}${orHome ? ", or when you leave a part behind for the first time in a run" : ""}.`,
  when: ({ ifFirst, at, there = "" }: { readonly ifFirst: boolean; readonly at?: { readonly of: number | null }; /** At which stop somebody who comes back stands, and when. */ readonly there?: string }): string => (at !== undefined ? (at.of === null ? "At once, if it goes well" : `At once, 1 time in ${at.of}`) : `${there.charAt(0).toUpperCase()}${there.slice(1)}${ifFirst ? ", if you have left no part behind before in this run" : ""}`),
  /** What a search says of a word that stands behind a signal's press. The lead's words, 2026-12-22. */
  found: (name: string): string => `In a signal: ${name}`, says: (typed: string): string => `It says "${typed}". Press to read.`,
} as const;

const inline = (act: string): string => act.replace(/^The/, "the");
export const ODDS_SAY = {
  title: "Odds along your way", usual: "The usual way", none: "Empty it",
  hint: "Press a stop to change it. The odds below are then those up to that stop.",
  add: (act: string): string => `Add a stop in ${inline(act)}`, stop: (n: number, act: string): string => `Stop ${n} of ${inline(act)}`, next: (act: string): string => `One more stop in ${inline(act)}`,
  full: "An act never has more of these", who: "Who stands there", any: "Whoever stands there", there: (x: number, act: string): string => `On ${percent(x)} of the charts of ${inline(act)}.`,
  grown: "Parts grown there", less: "One less", more: "One more", earlier: "Earlier", later: "Later", out: "Take it out", whole: "The whole way",
  relit: (n: number): string => `Each container still aboard lights ${count(n)} again as you come to the last stop. They are left out here.`,
  hardFirst: "A prison ship never stands beside the way in: another stop comes before it.",
  days: "Days", left: "Lights left", harder: "Their blows", drawing: "Drawing charts",
  range, plus: (lo: number, hi: number): string => (hi === 0 ? "as they are" : `${lo === hi ? `${lo}` : `${lo} to ${hi}`} harder`),
  city: "Lights when the last fight begins, before the containers light theirs", still: "Still lit",
  mark: (lights: number, harder: number): string => `${lights}: ${harder} harder`,
  made: (n: number): string => `Days are those of the quickest way found through these stops, in any order, on ${n} charts of each act, with a day for the first thing done in each drift. The slowest and the quickest tenth are left out.`,
  extra: (x: number, act: string): string => `On ${percent(x)} of the charts of ${inline(act)} one more stop lies in the way and has to be made too.`,
  dark: (cost: number, relights: number): string => `${CITY.say(relights)} At 0 lights no light burns the last ship, and each day costs ${cost} blood.`,
  as: { seen: "Seen", able: "Could take" },
  means: "Seen: it lay before you at one of these stops. Could take: you could have had it there, too, if you chose it.",
  follow: "Follow it", followed: "Followed, stop by stop", nobody: "Press the box beside a part or a person below. Their odds after every stop then stand here.",
  upto: (stop: string | null): string => (stop === null ? "After the whole way" : `After ${stop.replace(/^Stop/, "stop")}`),
  all: (n: number): string => (n === 2 ? "Both" : `All ${n}`), some: "At least one", many: (n: number): string => (n === 0 ? "None" : n === 1 ? "Just one" : `Just ${n}`),
  shows: "What this way brings", kinds: { part: "Parts", person: "People" },
  held: "Wrecks you hold when a fight ends", holds: [[1, "All"], [0.75, "Three in four"], [0.5, "Half"]] as readonly (readonly [number, string])[],
  pays: "Containers you can pay with at a dock", never: "Not on this way:",
  locked: "the odds of the people who are locked up, and which ships hold them",
  follows: "Not counted: whoever comes back because of a choice, or writes because you left a part behind. They stand at other stops and take no signal's place. As long as one is to come back for a choice of this act, no signal of it brings another, if others are left.",
  sums: (runs: number, points: number): string => `Worked out from the lists the game deals from. In ${runs.toLocaleString("en-US")} runs dealt by the game's own rules along the usual way, no figure was more than ${points} points off.`,
} as const;

/** What a hover says of a thing nobody has described yet, by what it is. */
export const TIP_SAY = {
  part: "A part.", person: "Somebody who may come aboard.", arm: "An arm: one more place for a hand.", foe: "A ship of the siege.", signal: "A stop with two or three choices.", stop: "A stop on the chart.", rule: "",
} as const;
export const FAR_SAY = (n: number, share: string): string => `${days(n)} from the way in: ${share}`;

export const HOW_SAY = { words: "The words on a part", turn: { hers: "Your turn", ends: "When you end the turn, in this order" }, turnOf: "How a turn goes",
  // 2026-12-22: "far clearer than the mouse. Why does the page never tell me these keys?" (client/fight/mount.ts)
  keysOf: "By keys", keys: ["1 to 9 take up the hand with that number.", "The arrows carry it from place to place, and each place says what would come of it.", "Enter lets go there. Escape takes it back.", "Space ends the turn. Ctrl+Z, on a Mac Command+Z, is Undo."],
} as const;

// ---------------------------------------------------------------------------
// The rules, in words that need no other word. `[name, how a sentence says it, what it is, more]`.

type N = {
  readonly start: { readonly blood: number; readonly racks: number; readonly containers: number; readonly lights: number; readonly arms: number };
  readonly eat: readonly number[]; readonly strip: number; readonly heal: number; readonly feed: { readonly blood: number; readonly containers: number; readonly days: number; readonly upTo: number }; readonly mend: number; readonly dark: number; readonly softer: number;
  /** What every blow of theirs is multiplied by, act by act, and every hull. */
  readonly strikes: readonly number[]; readonly hulls: readonly number[];
  /** At so many lights or fewer, every shot of theirs hits so much harder. */
  readonly siege: readonly { readonly lights: number; readonly harder: number }[];
  readonly shows: { readonly fight: number; readonly hard: number; readonly boss: number }; readonly weight: readonly [number, number, number]; readonly furthered: readonly number[]; readonly acts: readonly string[];
  readonly relights: number; readonly lifeboat: number; readonly grown: number; readonly crate: number; readonly arms: number; readonly armKinds: number; readonly noPerson: number; readonly home: number; /** How many parts she sets out with, and which: "Palm ×4, ...". */ readonly starters: number; readonly outset: string;
};
export type Rule = { readonly id: string; readonly group: "her" | "after" | "sea" | "run"; readonly name: string; readonly forms: readonly string[]; readonly short: string; readonly more: readonly string[]; readonly mark: string; /** Its sign on a page in two to six words (`signs.ts`). */ readonly brief?: string };
export const GROUPS_SAY = { her: "You", after: "After a fight", sea: "On the chart", run: "The run" } as const;

export const RULES = (n: N): readonly Rule[] => [
  { id: "blood", group: "her", mark: "blood", name: "Blood", brief: "Your blood; at 0 you die", forms: ["blood"], short: "Your health. At 0 the run is over.", more: [`You set out with ${n.start.blood}, which is also the most you can have until something raises it.`, "Outside a fight nothing takes the last of it."] },
  { id: "rack", group: "her", mark: "rack", name: "Cubicle", forms: ["cubicles?", "racks?"], short: "Room in your side for one container, or for one part that joined you after you set out.", more: [`You have ${n.start.racks}.`, "When a part joins and no cubicle is empty, you choose what is cut loose for it: a container, or a part that joined you before."] },
  { id: "container", group: "her", mark: "box", name: "Container", brief: "Containers aboard, to throw or pay", forms: ["containers?"], short: "Feedstock: what bodies are grown from and fed on. You pay with it at docks, throw it in fights, and deliver what is left.", more: [`You set out with ${n.start.containers}.`, `In a fight each has the number ${n.crate}: what it stops when it is struck, and what it does when it is thrown.`, "Taken out of its cubicle, it stands in front of that bay. If nothing comes there, it goes to the unguarded bay that is struck hardest.", "One that finds no empty cubicle is lost.", CITY.say(n.relights)] },
  { id: "part", group: "her", mark: "her", name: "Part", forms: ["parts?"], short: "One of your hands in a fight, and a piece of your body.", more: [`You set out with ${n.starters}: ${n.outset}. Those take no cubicle; every later one takes one.`, "Some are cut out of ships, some you grow yourself.", "Every later one leaves a piece of itself on the strip along your middle, from your tail forward."] },
  { id: "arm", group: "her", mark: "hand", name: "Arm", forms: ["arms?"], short: "Room for one of your hands in a fight. You have as many hands out at once as you have arms.", more: [`You set out with ${n.start.arms}. At the way out of each act but the last you choose one more, of ${n.armKinds} kinds. Those do something for the hand that is in them.`, "A kind you passed over does not come back.", "In a wreck field they are what you carry with."] },
  { id: "further", group: "her", mark: "own", name: "Make better", forms: ["[Mm]a(?:kes?|de) (?:(?:a|one) (?:part|hand) )?better", "gets? better"], short: "A part gets better for good, once, in one of two ways. You see both before you choose.", more: ["In the drift it takes days, with a surgeon at a dock it takes containers.", `Parts can be found that far along already, away from the docks: ${n.acts.flatMap((a, i) => ((n.furthered[i] ?? 0) > 0 ? [`${percent(n.furthered[i] as number)} of them in ${a.replace(/^The/, "the")}`] : [])).join(", ")}.`] },
  { id: "wreck", group: "after", mark: "wreck", name: "Wreck", forms: ["wrecks?"], short: "What is left of a ship that broke. If a hand holds it when the fight ends, it gives a part, or blood, or containers.", more: ["Cut a part out of it, eat it, or strip it.", "What no hand holds is lost when the fight ends.", "It may carry parts of peoples other than its own."] },
  { id: "graft", group: "after", mark: "her", name: "Graft", forms: ["graft(?:s|ed|ing)?"], short: "Take one of the parts a wreck shows. It joins you for good and takes a cubicle.", more: [`A wreck shows ${n.shows.fight} parts, that of a prison ship ${n.shows.hard}, at the way out ${n.shows.boss}, out of those its kind may carry. A ship that was called shows ${n.shows.fight} there too.`, "Of two wrecks of one kind, the second first shows what the first did not."] },
  { id: "eat", group: "after", mark: "blood", name: "Eat", forms: ["eats?", "eating", "eaten"], short: "Turn a wreck into blood.", more: [`It gives ${list(n.eat.map((x, i) => `${x} in ${(n.acts[i] ?? "").replace(/^The/, "the")}`))}.`, `On the chart, with less than ${share(n.feed.upTo)} of your blood, you can eat ${s(n.feed.containers, "container")} too: it gives ${n.feed.blood} blood, takes ${s(n.feed.days, "day")}, and never brings you past ${share(n.feed.upTo)}.`] },
  { id: "strip", group: "after", mark: "box", name: "Strip", forms: ["strips?", "stripp(?:ed|ing)"], short: `Turn a wreck into ${s(n.strip, "container")}.`, more: ["It needs an empty cubicle."] },
  { id: "rarity", group: "after", mark: "grain", name: "Common, uncommon, rare", forms: ["common", "uncommon", "rare"], short: "How often a part is shown, against the others in the same list.", more: [`For every ${n.weight[0]} times a common part comes up, an uncommon one comes up ${n.weight[1]} times and a rare one ${n.weight[2]}.`] },
  { id: "light", group: "sea", mark: "lamp", name: "Light", brief: "Lights left, one fewer each day", forms: ["lights?", "lit"], short: "A part of Viviston, the city you deliver to, that still has power. One goes out each day.", more: [`${n.start.lights} are lit when you set out.`, CITY.say(n.relights), `More than ${n.start.lights} are never lit.`, `When none is left, none burns the last ship, and each day costs ${n.dark} blood.`] },
  { id: "siege", group: "sea", mark: "lamp", name: "Harder blows", brief: "First blow of each ship harder", forms: ["siege"], short: `The fewer lights are left, the larger the first blow of each ship in a turn is: ${list(n.siege.map((x) => `${x.harder} more at ${x.lights}`))}.`, more: ["It is so for every ship, in every act, for the rest of the run.", ...n.strikes.flatMap((x, i) => { const hull = (n.hulls[i] ?? 1) - 1; return x === 1 && hull === 0 ? [] : [`However many lights are left, in ${inside(n.acts[i] ?? "")} ${grows({ harder: x - 1, hull }, "every blow is", "every hull is")} than in ${inside(n.acts[0] ?? "")}.`]; }), "What goes off is larger by it too. A burn does not."] },
  { id: "day", group: "sea", mark: "day", name: "Day", brief: "Days since you set out", forms: ["days?"], short: "What falling from stop to stop and lying still cost. Each one puts out a light.", more: ["A lane takes 1 to 3 of them. The marks on it say how many."] },
  { id: "open-water", group: "sea", mark: "gate", name: "Open space", forms: ["open space"], short: "A stop you have made. Nothing is left there, and you pass it freely.", more: ["A stop you have not made cannot be passed by: getting there means making it."] },
  { id: "aboard", group: "sea", mark: "face", name: "Somebody aboard", forms: ["aboard"], short: "A person who works for you for the rest of the run. They take no cubicle.", more: ["A prison ship frees one, an escape pod has some to choose from, a dock has one who wants to come aboard.", "You can say no to whoever a prison ship or a signal brings. What the signal cost stays paid."] },
  { id: "home", group: "sea", mark: "home", name: "Leave a part", forms: ["[Ll]eaves? (?:a|one) part", "left (?:a|no|one) part", "part you left"], short: "One part stays behind for good.", more: [`Once at each dock. The first in a run costs nothing, the second ${s(n.home, "container")}, the third ${2 * n.home}, and so on.`, "One that you leave at a signal costs nothing there, and the next at a dock costs more for it.", "If it joined after you set out, its cubicle is empty again."] },
  { id: "away", group: "sea", mark: "day", name: "A hand away", forms: ["is away"], short: "A hand you have sent out is not with you, neither in a fight nor among your parts, until the day it is back.", more: ["It comes back by itself, as it was.", "Its cubicle is free while it is away. If none is free when it is back, something is cut loose for it, and you say what.", "You can send one out only while you have more parts than hands come in one turn.", "The bar says for how many days it is away. What the chart says of a fight is reckoned without it, or with it, if it is back by then."] },
  { id: "difficulty", group: "run", mark: "hard", name: "Hard and Regular", forms: [], short: `On Regular every ship strikes for ${Math.round(n.softer * 100)}% less.`, more: ["Everything else is the same."] },
  { id: "between", group: "run", mark: "go", name: "Between two acts", forms: [], short: `${share(n.mend).replace(/^./, (c) => c.toUpperCase())} of the blood you are missing comes back.`, more: ["The next act has a chart of its own, and what was left behind is out of reach."] },
  { id: "undo", group: "run", mark: "undo", name: "Undo", forms: ["undo"], short: "Takes back the last thing you did, as many times as you like.", more: ["It stops at the last time you saw something new: a roll, a stop, a draw."] },
];
export const BEGINS = {
  group: "How the next fight begins", twice: "If you have it twice, the second is for the fight after that.", price: (n: number): string => (n === 1 ? "A choice at a signal costs this." : "Some choices at a signal cost this."), gain: (n: number): string => (n === 1 ? "A choice at a signal gives this." : "Some choices at a signal give this."), found: (what: readonly string[]): string => `${list(what, "or")} in a wreck field gives this.`,
  names: { seen: "Seen", tired: "Tired", unseen: "Unseen", rested: "Rested", wounded: "Wounded", weak: "A thin place" },
} as const;

/** What each kind of stop gives, a line for each thing, with the chance where there is one. */
export const STOP_LINES = {
  fight: (shows: number, eat: readonly number[], strip: number) => [`Every wreck you hold when it ends gives one thing, and you choose which: one of the ${shows} parts it shows, or ${list(eat, "or")} blood by the act, or ${s(strip, "container")}.`, "The ships are drawn on the chart, and so is everything they may carry."],
  hard: (shows: number, noPerson: number) => [`Every wreck you hold there shows ${shows} parts. You choose one thing for each, as after any fight.`, "Somebody is locked up in it. When it is beaten they ask to come aboard, and you say yes or no.", `When there is nobody left to meet, there are ${noPerson} containers.`],
  port: ({ deals: n, part, person, surgery, blood, each, commons, grown, furthered, home }: Book["numbers"]["port"], acts: readonly string[]) => [`${s(n.part, "part")}, ${s(n.person, "person", "people")}, ${s(n.surgery, "surgeon")} and ${n.blood === 1 ? "somebody" : n.blood} selling blood. You choose what to buy, and pay in containers.`,
    `A common part costs ${cost(...part.common)}, an uncommon one ${some(...part.uncommon)}, a rare one ${some(...part.rare)}.${furthered > 0 ? ` One that is better already costs ${furthered} more.` : ""} Somebody to come aboard costs ${some(...person)}, the surgeon ${some(...surgery)}, and a container buys ${each} blood${blood[1] > 1 ? `, up to ${blood[1] * each}` : ""}.`,
    ...(commons < acts.length ? [`Common parts are sold in ${list(acts.slice(0, commons).map(inside))} only.`] : []),
    ...(grown.some((x) => x > 0) ? [`Parts sold that are better already: ${list(acts.flatMap((a, i) => ((grown[i] ?? 0) > 0 ? [`${share(grown[i] as number)} in ${inside(a)}`] : [])))}.`] : []),
    `You can leave one part here for good: the first in a run for nothing, the second for ${s(home, "container")}, the third for ${2 * home}, and so on.`, "You can leave without buying. After that it is open space."],
  quiet: (heal: number, grown: number) => [`Heal ${heal} blood, or make one part better, or grow a new one: you choose one of ${grown}, all your own kind.`, "The first thing takes 1 day, the second 2, the third 3. You may lie there as long as you like.", "Looking costs nothing."],
  lifeboat: (n: number) => [`${n} people are there, and you see all of them. One of them comes aboard.`, "At least one of them costs you nothing.", "Whoever you leave is not met again in this run."],
  graveyard: (parts: number, salvage: number, arms: number) => [`${parts} parts and ${salvage} other things. Each wants 1 to 4 hands, and you choose what to carry off, as much as your hands can hold. You set out with ${arms}.`, "None of the other things lies there twice in a run until you have seen them all."],
  signal: (from: number, to: number) => ["Two or three choices. Each says before you press what it costs and what it gives, now or later.", `Whoever comes back because of a choice stands at another stop, never at a signal, and the chart shows their face there from the first look. You meet them before the stop itself, and it costs no day. No two stand at one stop. If none that suits them is free, they come an act later. A few come in the same act, if a stop that suits them is ${from} or ${to} days off, and the choice says so.`, "A signal is always a new one. As long as somebody is to come back for a choice of this act, no signal of it brings another back, if others are left.", "A choice you cannot pay for, or that would give you nothing now, cannot be chosen. You can go on without choosing."],
  boss: (shows: number, kinds: number, relights: number, last: string, berth: string) => [`One ship lies across it, and there is no other way out of the act. Every wreck you hold there shows ${shows} parts, or fewer if the ship was called, and you choose one thing for each.`, "Somebody is locked up in it. When it is beaten they ask to come aboard, and you say yes or no.", `It pays one more arm: you choose one of ${kinds}.`, `In ${inside(last)} it is called ${inside(berth)}, and the run ends there. ${CITY.say(relights)}`],
} as const;
/** The same in two to six words, beside its sign (`signs.ts`). */
export const STOP_BRIEFS = {
  fight: "Break ships, keep wrecks", hard: "Harder; frees somebody", port: "Containers buy parts, people", quiet: "Days buy blood or parts",
  lifeboat: "Somebody comes aboard", graveyard: "Carry off what you can", signal: "A choice, and its price", boss: "One ship bars the way",
} as const;
export const HANDS_BY = (c: number, u: number, r: number): string => `A common part wants ${s(c, "hand")}, an uncommon one ${u}, a rare one ${r}.`;

/** How many kinds of arm the way out shows (`ARMS` in rules/run.ts). */
export const ARMS_SHOWN = 3;
/** Which hand an arm from a boss has in it: an answer below, and on the pages of the arms that do something for that hand. */
export const WHICH_HAND = "Hands that come fill the arms you set out with first. Then you can choose: an empty hand that has not acted moves into it for nothing, and changes places with the one there, if that is empty and has not acted either.";

/** The words on a press that shows what would give something away. */
export const PRESS = { show: (what: string): string => `Show ${what}`, hide: (what: string): string => `Hide ${what}` } as const;

/** What a player argues about, by the rule it stands with. test/wiki.test.ts plays each answer. */
export const QUESTIONS = {
  arm: [{ id: "which-hand", q: "Which hand is in an arm I chose at a way out? Can I say?", a: WHICH_HAND, also: ["seat move swap special davit boss"] }],
  blood: [{ id: "die-outside", q: "Can I die outside a fight?", a: "No. Whatever happens there, 1 blood is left.", also: ["event kill dark lights"] }, { id: "over-full", q: "Can I heal past my most?", a: "No. What is left over is lost.", also: ["overheal max"] }],
  rack: [{ id: "no-room", q: "A part joins and no cubicle is empty. What happens?", a: "You choose what is cut loose for it: a container, or a part that joined you before.", also: ["full cubicles replace swap"] }, { id: "all-parts", q: "What if every cubicle holds a part?", a: "Then one of them is cut loose for the new one, and you choose which. The parts you set out with cannot go.", also: ["full cubicles no containers"] }, { id: "starter-frees", q: "Does a part I set out with leave an empty cubicle when I leave it at a dock?", a: "No. It never had one.", also: ["remove starter"] }],
  container: [{ id: "lost-box", q: "I take on more containers than I have room for. Do they wait?", a: "No. What finds no empty cubicle is lost.", also: ["overflow"] }],
  wreck: [{ id: "one-fate", q: "Can I cut a part out of a wreck and eat the rest?", a: "No. One thing for each wreck.", also: ["both graft eat strip"] }],
  further: [{ id: "twice", q: "Can a part be made better twice?", a: "No. Once, one way, unless somebody aboard says otherwise. Then it has both upgrades at once: all that both say, the higher grip and the smaller space.", also: ["upgrade again"] }],
  "open-water": [{ id: "sail-past", q: "Can I pass a stop without making it?", a: "No. The way there stops at the first one you have not made.", also: ["skip a stop"] }, { id: "come-back", q: "Can I come back to a dock or to the drift?", a: "No. Once you leave, it is open space.", also: ["return shop"] }],
  day: [{ id: "look-free", q: "Does looking into the drift cost a day?", a: "Only what you do there does. You can leave again at once.", also: ["rest cost"] }, { id: "more-each", q: "Does the second thing in the same drift cost more?", a: "Yes. 1 day, then 2, then 3.", also: ["heal twice"] }],
  light: [{ id: "city-fires", q: "How hard does the city burn it in the last fight?", a: "For 1 with each light, at the end of every turn. It burns the last ship itself, whatever else is there. If nothing hurts that one, it burns the ship with the most hull.", also: ["damage city guns fire per turn"] }, { id: "dark-days", q: "What happens when the last light is out?", a: "You go on, and each day costs blood instead.", also: ["zero lights"] }, { id: "lit-again", q: "Are the containers gone that light the lights again?", a: "No. They stay aboard, and can still be thrown in the last fight.", also: ["containers last stop relight"] }],
  grab: [{ id: "changes", q: "A hand holds something I no longer need held. Can it take something else in the same turn?", a: "Yes, if it has not acted yet: bring it straight there. If you let go first, it is limp.", also: ["move switch swap change release full"] }],
  squeeze: [{ id: "breaks-first", q: "A ship breaks as the turn ends. Does it still strike?", a: "No. The hands work before the ships act.", also: ["dies before it shoots order"] }],
  caught: [{ id: "last-grip", q: "A hand with 1 grip left is what catches a ship. Does the ship act this turn?", a: "No. Hands lose grip after the ships have acted.", also: ["tire order last turn"] }, { id: "squeeze-only", q: "A hand squeezes for more than its grip, or more than once a turn. Does it catch better for it?", a: "No. It catches with the number that stands on the hand, and only once. A card that makes a hand catch better says \"grip\" and not only \"squeeze\".", also: ["multiply times damage catch slow crush spur"] }],
  wound: [{ id: "held-wound", q: "Does a wound bleed while a hand is on it?", a: "Yes, by what the hand has left of it.", also: ["bleed held closed"] }],
  shot: [{ id: "too-small", q: "What stands at the bay is smaller than the blow. What then?", a: "It breaks, and the rest of the blow goes on into you.", also: ["overkill block pierce spill"] }],
  throw: [{ id: "lives-through", q: "I throw a ship and it lives. Do I still hold it?", a: "No. It is free, and does what it showed.", also: ["thrown ship survives"] }, { id: "others-on-it", q: "Two hands hold the same container and one throws it. And the other?", a: "It has let go too, and is limp.", also: ["both hands throw"] }],
  bleed: [{ id: "both-out", q: "The last ship breaks and my blood runs out as the same turn ends. Have I won?", a: "Yes. You have 1 blood left.", also: ["draw tie die win"] }],
  scrape: [{ id: "caught-scrapes", q: "Does a caught ship still burn me?", a: "Yes, one of the few that burn at all. Its line says \"caught or not\", and it goes on until that ship breaks. A fruit that is picked burns no more.", also: ["graze blood held or not"] }],
  pays: [{ id: "late-wreck", q: "The last ship breaks in my turn and its wreck drifts. Is it lost?", a: "Not until you end the turn. A hand that still has its act can take it.", also: ["loot last wreck"] }],
  aboard: [{ id: "ask-twice", q: "I leave somebody in an escape pod. Can I meet them later?", a: "No. Nobody asks twice.", also: ["see again person refuse"] }, { id: "say-no", q: "Do I have to take whoever I free?", a: "No. You can say no to anybody, and it costs nothing more.", also: ["refuse person nobody prisoner"] }],
} as const satisfies Readonly<Record<string, readonly { readonly id: string; readonly q: string; readonly a: string; readonly also: readonly string[] }[]>>;

export const words = { s, list, range, share };
