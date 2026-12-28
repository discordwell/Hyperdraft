// The road: an act is a sea chart of nine rows and then its beacon. What stands on it, how often, and what waits in the
// dark water. Fights are read from the coasts by act and tier, so one added there is on the road without a word here.

import type { ActNo, CaseId, MapRules } from "../../../packages/core/src/index.ts";
import { enemies, fights } from "./coasts.ts";

// ---- the chart ---------------------------------------------------------------------------------------------------

const ROWS = 9;
/** The first row, by act and counted from 0, a fight of its heavier half may stand on: the first few find a run with ten weak cards, in Act 1 the first five (2026-12-24). */
const HEAVY_FROM: Readonly<Record<ActNo, number>> = { 1: 5, 2: 3, 3: 3, 4: 3 };

/**
 * Rooms of the lighter half that wait all the same, and the first row each may stand on, counted from 0. Act 2 opens on The Drowned Choir, The Porch or The Cistern:
 * over 200 of a beginner's runs its first two rooms ended 72 of 152 meetings, 40 of 96 in the first, and there these three ended 2 of 26, The Long
 * Stair, The Nave and Weathercock 13 of 31. The other five ended 42 of 65 wherever they stood. Whoever knows the game loses 8 to 10 health in either
 * room and nobody falls there (`players`, 2026-12-24).
 */
const WAITS: Readonly<Record<string, number>> = {
  moth_2_stair: 1, moth_2_nave: 1, moth_2_mast: 1, moth_2_pool: 3, moth_2_pier: 3, moth_2_stoup: 3, moth_2_pulpit: 3, moth_2_rafters: 3,
};

const weight = (kase: (typeof fights)[number]): number =>
  kase.enemies.reduce((sum, slot) => { const foe = enemies.find(enemy => enemy.id === slot.enemy)!; return sum + (foe.hardBaseHp ?? foe.hp); }, 0);

/** The heavier half of each act's ordinary fights, by the health that waits there, and those of the lighter half that are harder than they look. */
const caseRows: Readonly<Record<CaseId, number>> = Object.fromEntries(([1, 2, 3] as ActNo[]).flatMap(act => {
  const plain = fights.filter(kase => kase.act === act && kase.tier === "normal").sort((a, b) => weight(a) - weight(b));
  return plain.flatMap((kase, n) => { const from = n >= Math.ceil(plain.length / 2) ? HEAVY_FROM[act] : WAITS[kase.id]; return from === undefined ? [] : [[kase.id, from] as const]; });
}));

/**
 * The hard fights a chart deals: those with a foe that no ordinary fight of the act has. "The hard fight was two of the bird
 * I had just beaten" (a stranger, 2026-12-23). A room left out is met again once a foe of its own stands in it, and a run
 * that was dealt it before still can meet it.
 */
export const hardFights: readonly CaseId[] = fights.filter((kase) => {
  const plain = new Set(fights.filter((f) => f.act === kase.act && f.tier === "normal").flatMap((f) => f.enemies.map((e) => e.enemy)));
  return kase.tier === "elite" && kase.enemies.some((e) => !plain.has(e.enemy));
}).map((kase) => kase.id);

/**
 * What a warm bed asks: so many buttons `for` so much health. It heals as a rest does and leaves the cove's own choice open: sold in
 * its place, at 7 buttons to full it left rest and wings no choice, and at one for 5 health five nights of six it healed what
 * the free rest beside it did; and runs end with 9 to 30 of them and nothing to buy (first players, 2026-12-22). At 3 for 10 three players took the bed and
 * the training at every cove (2026-12-22): at 2 for 5 a night from half health costs what a relic does.
 */
export const BED = { asks: 2, for: 5 };

/**
 * What a shop pays for one light out of the lantern. Less than the Oil Boat, which has to be found and takes them all. A
 * long streak paid only the player who was winning already, a relic cost more than most purses held, and a last shop met
 * with 14 gold, 1 button now, sold nothing (three guests, 2026-12-23): here light held back buys what money cannot. It bought
 * the whole lantern or nothing, for half of this a light, and nobody sold it, 0 of 33 (readings, the same day).
 */
export const SALE = { each: 3 };

/** What each foe of an ambush starts with, by act: it pays better than the fight beside it, and hits harder. */
export const AMBUSH_FLAME: Readonly<Record<ActNo, number>> = { 1: 2, 2: 3, 3: 4, 4: 4 };

export const road: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 10 },
    hard: { does: { does: "fight", tier: "elite", cases: hardFights }, word: "Hard fight", weight: 5 },
    cove: { does: { does: "either", of: ["rest", "study"] }, word: "Cove", weight: 3 },
    shop: { does: { does: "fence" }, word: "Shop", weight: 3 },
    wreck: { does: { does: "event", says: "a relic or buttons" }, word: "Wreck", weight: 1 },
    dark: { does: { does: "event", says: "a choice" }, word: "Dark water", weight: 7, hidden: true },
    ambush: { does: { does: "fight", tier: "normal", pays: { gold: { min: 3, max: 4 }, card: "elite" } }, word: "Ambush", weight: 3, hidden: true },
  },
  last: { word: "Beacon" },
  unknown: "Dark water",
  rows: ROWS,
  width: [2, 4],
  shared: true,
  spacing: {
    first: ["fight"],
    beforeLast: ["cove", "shop", "dark", "ambush"],
    lastFork: "cove",
    // After an act's first fight a cove is in reach, from every way (2026-12-24): the second room of Act 2 ended 45 of the 85
    // beginners who came to it, with 33 health and no way to more.
    forks: [{ row: 1, kind: "cove", acts: [2, 3, 4] }],
    from: { hard: 3, cove: 4, shop: 3, wreck: 3, dark: 1, ambush: 1 },
    notTwice: ["hard", "cove", "shop", "wreck", "ambush"],
  },
  counts: { hard: { least: 2, most: 3, ways: 2 }, shop: { least: 2, most: 3 }, wreck: { most: 1 }, dark: { least: 3, most: 6 } },
  once: true,
  caseRows,
  waits: ["rooms"],
};

// ---- the choices in the dark -------------------------------------------------------------------------------------

export type Plan = "glow" | "guard" | "ash" | "brine" | "tide" | "wing";

/** What a fight ahead starts with: on each foe, or on Pip. `fights`: how many, or the act's own beacon. */
export type Omen = {
  readonly fights: number | "beacon";
  readonly foes?: { readonly bleeding?: number; readonly flame?: number };
  readonly you?: { readonly flame?: number; readonly draw?: number; readonly energy?: number };
};

/** One thing an answer does. The page says it in the same words for every answer (mechanics/road.ts `says`), so what it says is what it does. */
export type Change =
  | { readonly do: "gold"; readonly n: number }
  | { readonly do: "allGold"; readonly least: number }
  | { readonly do: "health"; readonly n: number | "all" }
  | { readonly do: "mostHealth"; readonly n: number }
  /** Lights the lantern if it is out, and the next fight starts with the Flame of `n` lights more. */
  | { readonly do: "lantern"; readonly n: number }
  /** `least`: only a lantern with so many lights will do, so what one fight lit does not buy a rare card. */
  | { readonly do: "lanternOut"; readonly goldEach?: number; readonly least?: number }
  | { readonly do: "card"; readonly plan: Plan; readonly rarity: "uncommon" | "rare"; readonly better?: true }
  | { readonly do: "relic"; readonly pick?: number }
  | { readonly do: "soot"; readonly n: number }
  /** The player picks the card; `good`: only an uncommon or a rare one will do. */
  | { readonly do: "burn"; readonly good?: true }
  /** Cards the page names, the same whenever it is asked. */
  | { readonly do: "better"; readonly n: number }
  | { readonly do: "everyBetter"; readonly card: string }
  | { readonly do: "sail" }
  | { readonly do: "omen"; readonly omen: Omen }
  /** Nothing now: what it is for waits in another act (`Choice.after`), and `says` where. */
  | { readonly do: "later"; readonly says: string };

export type Answer = { readonly id: string; readonly says: string; readonly does: readonly Change[] };
/** Whom Pip can help so that they are at every cove of the run from then on: the harbour cat, the jellyfish of the net, the moth out of its jar, the little moths, the hermit in Pip's old shell, and his sister's letter in its bottle. */
export type Friend = "cat" | "jelly" | "moth" | "moths" | "crab" | "letter";
/** `line`: what is there, where its choices need it said: a second line under each did nothing but sound (the owner on another of these games, 2026-12-23: "There are a lot of words and they just mean nothing."). */
export type Choice = {
  readonly id: string; readonly act: ActNo; readonly name: string; readonly line: string; readonly answers: readonly Answer[];
  /**
   * It waits only for a run that gave one of these answers in an act before, by the choice they are of: whom Pip helped or robbed finds Pip again
   * (the owner, 2026-12-27: "You have to include pieces that, when you read them, they're connected"). It pays better than others do, for it was earned.
   */
  readonly after?: Readonly<Record<string, readonly string[]>>;
  /** What is there instead of `line` for whoever earned it by an answer at this choice. */
  readonly told?: Readonly<Record<string, string>>;
  /** Who is Pip's friend after which of its answers. */
  readonly friend?: { readonly who: Friend; readonly by: readonly string[] };
};

const gold = (n: number): Change => ({ do: "gold", n });
const lose = (n: number): Change => ({ do: "health", n: -n });
const heal = (n: number | "all"): Change => ({ do: "health", n });
const most = (n: number): Change => ({ do: "mostHealth", n });
const brighter = (n: number): Change => ({ do: "lantern", n });
const out: Change = { do: "lanternOut" };
const outAfter = (least: number): Change => ({ do: "lanternOut", least });
const rare = (plan: Plan): Change => ({ do: "card", plan, rarity: "rare" });
const uncommon = (plan: Plan): Change => ({ do: "card", plan, rarity: "uncommon" });
const relic: Change = { do: "relic" };
const soot = (n: number): Change => ({ do: "soot", n });
const burn: Change = { do: "burn" };
const better = (n: number): Change => ({ do: "better", n });
const sail: Change = { do: "sail" };
const omen = (fights: Omen["fights"], what: Omit<Omen, "fights">): Change => ({ do: "omen", omen: { fights, ...what } });
const later = (says: string): Change => ({ do: "later", says });
const answer = (id: string, says: string, ...does: Change[]): Answer => ({ id, says, does });

export const choices: readonly Choice[] = [
  // Glass Harbour
  { id: "falselight", act: 1, name: "The False Light", line: "A fire on the rocks, lit to wreck ships. Nobody is guarding it.", answers: [
    answer("take", "Take its flame", lose(5), brighter(2)),
    answer("rob", "Rob the camp", soot(1), gold(5)),
    answer("dry", "Dry your wings", heal(14)),
  ] },
  { id: "window", act: 1, name: "A Lit Window", line: "An empty house, a candle still lit, and a bed.", answers: [
    answer("sleep", "Sleep in the dark", out, heal(26)),
    answer("read", "Read until dawn", lose(8), better(2)),
    answer("candle", "Pay for the candle", gold(-3), brighter(2)),
  ] },
  { id: "gap", act: 1, name: "The Gap in the Wall", line: "The harbour wall is broken, and the sea comes through.", answers: [
    answer("stand", "Stand in the gap", most(-12), { do: "everyBetter", card: "fold" }),
    answer("stone", "Carry a stone away", lose(4), uncommon("guard")),
    answer("swim", "Swim through", sail),
  ] },
  { id: "fire", act: 1, name: "The Beach Fire", line: "A driftwood fire, almost burnt out.", answers: [
    answer("feed", "Feed it", lose(5), burn),
    answer("coals", "Carry the coals", soot(2), rare("ash")),
    answer("cook", "Cook on it", heal(12)),
  ] },
  { id: "cat", act: 1, name: "The Harbour Cat", line: "She has a feather in her mouth.", friend: { who: "cat", by: ["follow", "play"] }, answers: [
    answer("back", "Take the feather", lose(8), { do: "card", plan: "wing", rarity: "uncommon", better: true }),
    answer("follow", "Follow her home", omen(1, { foes: { flame: 3 } }), gold(5)),
    answer("play", "Play with her", outAfter(2), better(2)),
  ] },
  { id: "net", act: 1, name: "The Stinging Net", line: "A net of live jellyfish, and something bright under them.", friend: { who: "jelly", by: ["cut"] }, answers: [
    answer("reach", "Reach in", lose(9), gold(6)),
    answer("drag", "Drag it behind you", omen(2, { foes: { bleeding: 5 }, you: { draw: -1 } })),
    answer("cut", "Cut one loose", soot(1), uncommon("brine")),
  ] },
  { id: "jar", act: 1, name: "A Moth in a Jar", line: "Somebody hung it over the quay for a lamp. The moth in it is alive.", friend: { who: "moth", by: ["open"] }, answers: [
    answer("open", "Let it out", lose(4), uncommon("wing")),
    answer("take", "Take it for a lamp", soot(1), brighter(3)),
    answer("sit", "Keep it company", heal(12)),
  ] },
  { id: "bottle", act: 1, name: "A Bottle", line: "There is a letter in it, in your sister's hand.", friend: { who: "letter", by: ["read", "write"] }, answers: [
    answer("read", "Read it till you know it by heart", lose(3), better(1)),
    answer("write", "Write back", gold(-2), later("Her answer waits in Act 3")),
    answer("sell", "Sell the bottle", gold(3)),
  ] },
  // The Drowned Choir
  { id: "loft", act: 2, name: "The Choir Loft", line: "The drowned are singing. One place is empty.", answers: [
    answer("low", "Take your place", most(-7), rare("tide")),
    answer("high", "Hum along", omen(2, { you: { energy: 1, draw: -1 } })),
    answer("listen", "Listen to the end", out, heal(28)),
  ] },
  { id: "oil", act: 2, name: "The Oil Boat", line: "A boat full of lamp oil, adrift.", answers: [
    answer("buy", "Buy oil", gold(-4), brighter(3)),
    answer("sell", "Sell your flame", { do: "lanternOut", goldEach: 4 }),
    answer("oars", "Take the oars", lose(4), sail),
  ] },
  { id: "hermit", act: 2, name: "The Hermit", line: "A crab living in a church bell. It has a spare.", friend: { who: "crab", by: ["give"] }, answers: [
    answer("spare", "Wear the spare", soot(2), most(12)),
    answer("give", "Give it your shell", most(-13), relic),
    answer("still", "Learn to stand still", lose(10), rare("guard")),
  ] },
  { id: "burnt", act: 2, name: "The Burnt Boat", line: "The strongbox did not burn.", answers: [
    answer("dig", "Dig it out", soot(2), relic),
    answer("light", "Light it again", lose(10), burn, rare("ash")),
    answer("sift", "Sift the ash", gold(4)),
  ] },
  { id: "moths", act: 2, name: "The Little Ones", line: "Small moths, all going to your lantern.", friend: { who: "moths", by: ["give"] }, answers: [
    answer("give", "Give them your light", outAfter(2), rare("wing")),
    answer("fly", "Fly with them", lose(4), better(1), sail),
    answer("keep", "Keep them off", lose(5), brighter(2)),
  ] },
  { id: "rope", act: 2, name: "The Bell Rope", line: "It goes down into the water. Something below pulls on it.", answers: [
    answer("pull", "Pull back", omen(1, { foes: { flame: 3 } }), better(2)),
    answer("down", "Climb down", lose(11), rare("glow")),
    answer("tie", "Tie your lantern to it", outAfter(2), gold(8)),
  ] },
  { id: "stowaway", act: 2, name: "The Stowaway", line: "The harbour cat is asleep in your boat. She has been there since the harbour.", after: { cat: ["play", "follow"] }, friend: { who: "cat", by: ["sleep", "nose", "hunt"] }, answers: [
    answer("sleep", "Let her sleep", heal(18)),
    answer("nose", "Row where she looks", gold(3), sail),
    answer("hunt", "Let her keep watch", omen(3, { you: { draw: 1 } })),
  ] },
  // Midnight Sound
  { id: "shark", act: 3, name: "The Old Shark", line: "A big old shark swims round your boat.", answers: [
    answer("bite", "Let it bite, once", lose(13), omen("beacon", { foes: { bleeding: 18 } })),
    answer("tooth", "Pull a tooth", most(-7), rare("brine")),
    answer("throw", "Throw it a good card", { do: "burn", good: true }, omen(3, { foes: { bleeding: 6 } })),
  ] },
  { id: "keeper", act: 3, name: "The Last Keeper", line: "He keeps one small light burning.", answers: [
    answer("take", "Take his light", soot(1), omen(3, { you: { flame: 4 } })),
    answer("give", "Give him yours", outAfter(3), relic),
    answer("sleep", "Let him sleep", heal(16)),
  ] },
  { id: "slack", act: 3, name: "Slack Water", line: "The sea has gone still.", answers: [
    // At the beacon, wherever it is met: as Flame for the next two fights a test player took it with only the boss left to feel it (2026-12-22).
    answer("stay", "Stay", omen("beacon", { foes: { flame: 6 } }), heal("all")),
    answer("row", "Row", lose(9), better(2)),
    answer("wait", "Wait for the turn", outAfter(2), rare("tide")),
  ] },
  { id: "voice", act: 3, name: "A Voice You Know", line: "Something under the water calls you in your sister's voice.", answers: [
    answer("answer", "Answer it", lose(12), omen("beacon", { you: { flame: 8 } })),
    answer("light", "Hold up your light", outAfter(2), most(12)),
    answer("ears", "Do not listen", omen(1, { you: { draw: -2 } }), burn),
  ] },
  { id: "wake", act: 3, name: "The Ferry's Wake", line: "The ferry passed here an hour ago.", answers: [
    answer("after", "Go after her", lose(6), better(1), sail),
    answer("light", "Light the way", lose(7), brighter(3)),
    answer("search", "Search the wake", omen(2, { you: { draw: -1 } }), gold(5)),
  ] },
  { id: "names", act: 3, name: "The Names on the Wall", line: "Every keeper left a name here, and one thing.", answers: [
    answer("card", "Leave a good card", lose(8), { do: "burn", good: true }, relic),
    answer("gold", "Leave your buttons", { do: "allGold", least: 6 }, better(3)),
    answer("name", "Leave only your name", heal(14)),
  ] },
  { id: "grown", act: 3, name: "The One You Cut Loose", line: "She is bigger than your boat now, and she knows you.", after: { net: ["cut"] }, friend: { who: "jelly", by: ["ride", "sting", "ahead"] }, answers: [
    answer("ride", "Let her carry you", heal(16), sail),
    answer("sting", "Ask her for a sting", lose(5), rare("brine")),
    answer("ahead", "Let her swim ahead", omen(3, { foes: { bleeding: 5 } })),
  ] },
  { id: "lights", act: 3, name: "They Came Back", line: "The small moths you helped, and each has a light now.", after: { jar: ["open"], moths: ["give"] },
    // One moth let out is not "the small moths you helped" (a player's look, 2026-12-28).
    told: { jar: "The moth you let out of its jar has brought the others, and each has a light now." }, friend: { who: "moths", by: ["take", "dance", "lead"] }, answers: [
    answer("take", "Fill your lantern", brighter(5)),
    answer("dance", "Fly with them", lose(6), rare("wing")),
    answer("lead", "Let them lead", omen(2, { you: { energy: 1 } }), sail),
  ] },
  { id: "reply", act: 3, name: "Her Answer", line: "The same bottle, a new letter, and something wrapped in her scarf.", after: { bottle: ["write"] }, friend: { who: "letter", by: ["open", "read", "light"] }, answers: [
    answer("open", "Open the scarf", relic),
    answer("read", "Read the letter", better(3)),
    answer("light", "Read what she knows of the Eclipse", omen("beacon", { you: { flame: 10 } })),
  ] },
];

/** The same by act, for the kit to deal: what a player never met comes first (packages/core run/deal.ts). */
export const asks: NonNullable<MapRules["asks"]> = Object.fromEntries(([1, 2, 3] as const).map((act) => [act, choices.filter((c) => c.act === act).map((c) => c.id)]));

/** What a choice waits for, as one says it: "play with the Harbour Cat" is an answer and whose it is; null for one that waits for nothing. */
export const earnedBy = (c: Choice): readonly { readonly of: Choice; readonly says: string }[] =>
  Object.entries(c.after ?? {}).flatMap(([id, answers]) => { const of = choices.find((x) => x.id === id)!; return answers.map((a) => ({ of, says: of.answers.find((x) => x.id === a)!.says })); });

/** A wreck, the same on every coast: no fight, one thing to carry away. */
export const wreck: Omit<Choice, "act"> = { id: "wreck", name: "A Wreck", line: "You can carry one thing.", answers: [
  answer("first", "Take it", { do: "relic", pick: 0 }),
  answer("second", "Take it", { do: "relic", pick: 1 }),
  answer("gold", "Take the buttons", gold(9)),
] };
