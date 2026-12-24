// The game's numbered rules as pages a player reads: each rule's words are the pack's own (content-noir/src/wiki/rules.ts,
// which its lane keeps), under a title that says what it is about, with the pointers to other rules by number taken out.
// The terms' pages name them, the page in the game opens them, and the ask file holds them (`u:<n>`).

import { wiki } from "../../../packages/content-noir/src/index.ts";
import type { AskRule } from "../../../packages/wiki/src/registry.ts";

/** What each rule is about, in a player's words. */
const TITLES: Readonly<Record<number, string>> = {
  1: "The five symbols", 2: "What a wild counts as", 3: "Symbols on a card", 4: "Kinds of card", 5: "Habits in play", 6: "Exhaust", 7: "Both", 8: "Pocket", 196: "Once a turn", 9: "Junk", 10: "Spending does no text", 11: "One upgrade a card", 151: "Symbols made wild",
  12: "Counting turns", 13: "How your turn starts", 14: "Where a drawn card goes", 15: "Playing cards", 16: "Where a played card goes", 17: "Unused energy", 18: "A full hand", 19: "An empty draw pile", 20: "Both piles empty", 21: "How your turn ends", 152: "Drawing several cards", 160: "Thirty plays a turn", 162: "Effects that wait for next turn", 164: "Cards you played this turn", 173: "Whenever you play a card",
  22: "Spending cards", 23: "The spend limit", 24: "Changing the spend limit", 25: "Where spent cards go", 26: "Hunch", 27: "Where symbols go", 28: "Symbols that don't fit", 29: "A bad hand",
  30: "Every fight has a case", 183: "Steps open together", 31: "Which steps take symbols", 32: "What a step asks for", 33: "Symbols left over from a step", 34: "Progress stays", 35: "Defeat steps", 37: "Steps with two ways", 38: "Fill", 39: "When a case closes", 40: "When closing is checked", 41: "Optional steps", 42: "Filling an optional step", 43: "What an optional step pays", 44: "Rewrite", 45: "Rewriting a filled step", 181: "Beating everyone", 182: "Last waves that come back",
  46: "Intents", 47: "The number on an intent", 48: "Enemies' patterns", 49: "The Scene", 51: "The order of the enemy turn", 52: "What an enemy does on its turn", 53: "How the enemy turn ends", 54: "Enemies that come in", 55: "Up to a number", 56: "Changing an intent", 57: "Hesitate", 58: "Beaten enemies", 59: "No pay for beating an enemy", 60: "The red track", 61: "When the red track is full", 62: "Stopping the red track", 63: "Enemies that give you Junk", 154: "The HP you'll lose", 155: "Reading an intent", 176: "Waves", 177: "A wave's turn", 178: "Waves on one turn or the next", 179: "Who is coming", 180: "When the room is empty", 184: "Bystanders", 188: "Traits",
  64: "What counts as an attack", 65: "Working out a hit", 66: "Damage that isn't an attack", 67: "Several hits, several enemies", 68: "Doing a card's parts in order", 69: "What is checked after a hit", 70: "When the target falls partway", 71: "Cards that need a target", 72: "Block", 73: "Grit", 74: "Exposed", 75: "Shaken", 76: "When Exposed and Shaken drop", 77: "Bleeding", 78: "Adding statuses together", 79: "Statuses one at a time", 156: "Statuses you apply",
  80: "Drink", 81: "Ten drinks", 82: "Sobering up", 83: "Drunk between cases", 165: "What Drunk does", 166: "Which cards are rolled", 167: "A card that misses", 168: "A card with no symbols", 169: "Cards that are always clear", 170: "Knowing before you play", 171: "When a mark ends", 172: "The Drunk warning", 174: "Marked cards still count",
  85: "Cards you have seen on top", 86: "Scry", 87: "Scrying twice", 88: "Drawing after a scry", 89: "Cards put on top", 90: "Scrying an empty pile",
  91: "How cards pair", 92: "What a wild pairs with", 93: "How long a pair lasts", 94: "Paired text", 157: "Becoming Paired", 163: "Spending a Paired card",
  95: "How a case starts", 175: "Lines people say", 96: "Closing a case", 97: "What comes back after a case", 198: "The last card you play", 98: "HP between cases", 99: "Losing", 100: "What a case pays", 101: "What a boss pays", 102: "Winning the run", 186: "Between two acts", 103: "What the casebook keeps", 104: "What goes in the casebook", 105: "Leads that remember", 189: "The kit", 190: "Getting pieces of the kit", 191: "Pieces from hard cases", 192: "Coming with too few pieces", 193: "The kit and the last boss", 194: "A case that ends with its man", 197: "Any symbol on the man himself", 195: "Somebody at the door",
  106: "Twelve days", 107: "Set days", 108: "Your days", 109: "Days off", 110: "Rest, Study and the shop", 111: "Nothing left to do", 112: "What a lead shows", 113: "The symbol on a lead", 114: "When leads come", 115: "How a day starts", 185: "Days that change the city", 116: "How many leads the map holds", 117: "Follow-up leads", 118: "Going cold", 119: "Following a lead", 120: "The big lead of day 4", 121: "Hard cases", 122: "Each case once", 158: "Leads near the act's end", 187: "Hot tips",
  123: "Odds of a card reward", 124: "Rare cards", 125: "Cards that come upgraded", 126: "What the shop sells", 127: "Prices", 128: "Starting gold",
  129: "What luck depends on",
  130: "Regular and Hard", 131: "Leads on Hard", 132: "Hard cases on Hard", 133: "Healing on Hard", 134: "Waves on Hard", 135: "The Hangover", 136: "Bigger steps on Hard", 137: "Enemies on Hard",
  138: "What a step does as it fills", 139: "Moves that change", 140: "Enemies that watch the steps", 141: "Steps with symbols already on", 142: "Which step gets rewritten", 143: "Enemies that pour you a drink", 144: "Temporary cards", 145: "Junk that lasts the act", 146: "Enemies with a name", 147: "Split leads", 148: "Soured cases", 149: "Which leads come", 150: "What the game remembers", 161: "The first case of a run",
};

/** The rules that lean on another by its number inside a sentence, and what each means by it. */
const POINTERS: Readonly<Record<number, readonly [string, string]>> = {
  26: ["Both cards included", "cards you played with Both included"],
  29: ["Both cards included", "cards you played with Both included"],
  39: [" (rule 181; on Hard, rule 137)", ""],
  61: ["its printed result happens once; it may summon enemies, Rewrite steps and set flags", "what it says happens once: an enemy comes in, a step asks for more, a later case changes, or the fight ends and pays nothing"],
  76: ["at the end of their owner's side's turn: yours at the end of your turn, enemies' after the Scene acts", "at the end of their owner's turn: yours as your turn ends, an enemy's after the Scene acts"],
  86: ["then arrange them and your window's cards as your new window, in any order", "then put them and the cards you had already seen on top, in any order"],
  126: ["at rule 123's odds after a normal case", "at the odds of a normal case's reward"],
  144: ["never becomes Paired by rule 91", "never becomes Paired"],
  147: ["its own hint symbol by rule 113", "its own hint symbol"],
  165: ["of rule 13's draw", "you draw as your turn starts"],
  166: ["in rule 13's draw", "as your turn starts"],
  169: ["Only rule 13's draw is rolled.", "Only the cards you draw as your turn starts are rolled."],
  171: ["(after rule 21) ", ""],
  179: ["after rule 55's cap where it can still cut them", "after any limit on how many can be there"],
  189: ["only by rule 191", "only for a hard case's piece"],
  192: ["(ties in rule 1's order)", "(on a tie, the first of boot, lens, lips, key and book)"],
};

const POINTER = /\s*\((?:order|rules? \d+(?:(?:,| and| to)+ \d+)*)\)/g;

const asPage = (n: number, text: string): string => {
  const [from, to] = POINTERS[n] ?? ["", ""];
  return text.replace(from, to).replace(/\*\*|\*/g, "").replace(POINTER, "").trim();
};

/** The pack's rules as a player's pages, in the pack's order. A rule that came without a title here reads under its first words. */
export const rules: readonly AskRule[] = Object.entries(wiki.rules).map(([n, text]) => {
  const page = asPage(Number(n), text);
  return { id: n, title: TITLES[Number(n)] ?? page.split(/[,.;:]/)[0]!, text: page };
});

/** Where this file and the pack no longer say the same rule. The page draws all the same: the game's test reads this, so
 * a rule its lane rewrites never takes the game down with it. */
export const behind = (all: Readonly<Record<string, string>> = wiki.rules): string[] => [
  ...Object.keys(all).filter((n) => TITLES[Number(n)] === undefined).map((n) => `rule ${n} has no title`),
  ...Object.entries(POINTERS).filter(([n, [from]]) => !(all[n] ?? "").includes(from)).map(([n, [from]]) => `rule ${n} no longer says "${from}"`),
];
