// The game's words: eight keywords, each marked wherever a card or a page says it, with the line one reads when pointing at it, its page and an
// example (the owner, 2026-12-25: every text is to be understood at first sight). The things and marks after them have a page and are marked nowhere.
import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";

export const reading: RoleReading = { block: "block" };
const roles = rolesOf(game, reading);
type Of = Pick<GameTerm, "forms" | "glyph"> & { readonly kind?: GameTerm["kind"] };
const word = (id: string, name: string, short: string, page: readonly string[] = [], of: Of = {}): GameTerm => ({ id, name, kind: "keyword", short, page: [short, ...page], rules: [], makes: roles.makes(id), reads: roles.reads(id), ...of });

/** A form no text has. */
const UNMARKED: readonly string[] = ["(?!)"];

const WORDS: readonly GameTerm[] = [
  word("token", "Token", "You pay for cards with tokens. You have 10, and they come back every third turn, not every turn.", [
    "The yellow number at the top is how many tokens you have. The number in the corner of a card is how many it costs. You start each fight with 10.",
    "What you spend stays spent when your turn ends. After every third turn the clock sets the number back to 10, so your 10 have to last for three turns. What you have not spent by then is gone. If you cannot wait, open a present from your sack: the number goes back to 10 at once.",
    "When a text says that you gain tokens, you can have more than 10. When a card counts missing tokens, it counts how many you are short of 10. The ones you have just paid for the card are missing too. With an artifact that gives you more than 10 each time, the card counts from there.",
    "Example: You have 10. On your first turn you play a card that costs 3 and one that costs 1, so 6 are left. On your second turn you spend 5. On your third turn you have 1. Then the clock sets the number back to 10.",
  ], { forms: ["tokens?"], glyph: "energy" }),
  word("reset", "Reset", "The yellow number at the top goes back to 10. The clock does it after every third turn, or you open a present.", [
    "There are two ways to get one. The clock does it by itself after every third turn. You do it yourself when you open a present from your sack: then you also discard your hand and draw 5 new cards. The clock goes on as before.",
    "When a text says only reset, both ways count. When it says clock reset, or that the clock resets, a present does not count. Each fight starts with a clock reset.",
    "When the number goes back to 10, what you had left is not added to it. If a text says that the next clock reset leaves you with 0, you have nothing for the three turns after it, unless you open a present. If it says that your tokens don't refill, you go on with the ones you have left. In the last fight the clock gives you less than 10, but a present never does.",
    "Example: It is the second of the three turns, and you have 2 left. You open a present, so you have 10 and 5 new cards. You spend 6 this turn, and 4 are left for the third turn. After the third turn the clock sets the number back to 10.",
  ], { forms: ["resets?"] }),
  word("dry", "Full, middle and dry turn", "Turns go in threes: full, middle, dry. After the dry turn, the yellow number at the top goes back to 10.", [
    "The clock goes round in three turns. On the full turn the yellow number at the top is 10. On the middle turn you have what the full turn left you. On the dry turn you have what the middle turn left you, which is often nothing, and many foes hit hardest then. After it the number is 10 again.",
    "What you have not spent when the dry turn ends is gone, so spend it. Opening a present brings the number back to 10 at once, but it does not change which turn it is. Some foes and artifacts make the clock run longer or shorter. The last turn before it goes round again is still the dry one.",
    "Example: You spend 6 on the full turn and 3 on the middle turn. On the dry turn you have 1 left. A card that costs 2 is too expensive now, unless it says that it costs 0 on your dry turn. One turn later you have 10 again.",
  ], { forms: ["dry turns?", "full turns?", "middle turns?"] }),
  word("subagent", "Subagent", "A helper you send away with a job. It comes back in a turn or two and does the job then, for free.", [
    "The card says what the job is and how long it takes. You pay when you send the subagent, and nothing happens yet. It comes back at the start of a later turn, before you play a card, and does its job then.",
    "No foe can stop it. You can send as many as you like, and the page shows who is away and when each one is back. A job for the weakest foe goes to whoever has the least health when the subagent comes back, not when you sent it.",
    "Example: On turn 4 you send a subagent that deals 10 damage to the weakest foe next turn. When turn 5 starts, one foe has 30 health and the other has 8. The one with 8 takes the damage and dies before you have played a card.",
  ], { forms: ["subagents?"], glyph: "sent" }),
  word("cached", "Cached", "When you play it, it goes back into your draw pile and costs 0 until the yellow number at the top goes back to 10.", [
    "You pay the whole cost the first time. Then the card does not go to your discard pile. It goes back into your draw pile, at a random place unless the card says where, so you may soon draw it again. From then on it costs 0, and so does every other copy of it that you have.",
    "This ends when the yellow number at the top goes back to 10, because the clock has come round or because you have opened a present. After that you pay the whole cost once more, and it starts again. So play it early, on the first of the clock's three turns.",
    "Example: A card costs 2, deals 7 damage to every foe and is Cached. You play it on turn 1 for 2. You draw it again on turn 2 and on turn 3, and you play it for 0 both times. That is 21 damage to every foe for 2. On turn 4 the number is back at 10, and the card costs 2 again.",
  ]),
  word("bleeding", "Fault", "At the start of its turn, a foe loses 1 health for each Fault on it. Then 1 Fault goes away.", [
    "Faults work by themselves, turn after turn, while you do something else. Nothing a foe puts up against your hits stops them. If they kill it, it does not make its move.",
    "Faults add up. If a foe has 4 and you put 3 more on it, it has 7. The more there are on one foe, the longer each of them stays and the more it does. So put them all on the same foe, and start early. The longer a fight lasts, the more you get out of them.",
    "Example: A foe has 3 Faults. It loses 3 health, then 2, then 1. That is 6 health in three turns. With 6 Faults it loses 6, 5, 4, 3, 2 and 1. That is 21 health in six turns: twice as many Faults, and more than three times the damage.",
  ], { forms: ["Faults?"] }),
  word("block", "Block", "It stops that much damage from hits. What is left of it is gone when your next turn starts.", [
    "A hit takes away your Block first, and only the rest of the hit costs you health. What you do not need is lost when your next turn starts, unless a card or an artifact lets you keep it. So gain it on the turns when a foe shows that it will hit you.",
    "Foes can have Block too. Your hits take it away first, and what is left of it is gone when their next turn starts.",
    "Block stops hits only. Where a text says that you lose health, it does not help.",
    "Example: You have 8 Block, and a foe hits you for 11. You lose 3 health, and your Block is gone. If a foe hits you twice for 5 instead, the first hit leaves you 3 Block, and the second costs you 2 health.",
  ], { glyph: "guard" }),
  word("exhaust", game.words!.exhaust!, "You can play this card once. Then it is gone until the fight is over.", [
    "Most cards go to your discard pile when you have played them, and you draw them again later in the fight. A card that is used up does not. You will not see it again before the next fight, and there it is back in your deck. A card you were only given for this fight is gone for good.",
    "This happens only when you play the card. If it is still in your hand at the end of your turn, it goes to your discard pile with the rest, and you can draw it again.",
    "Example: You have 12 cards in your deck, and one of them is used up when you play it. You play it on turn 2. For the rest of the fight you draw from 11 cards. The next fight starts with all 12.",
  ], { forms: ["used up"] }),
  word("present", "Present", "Open one: your tokens go back to 10, and you discard your hand and draw 5 new cards. Or give it away after a fight. You get 4 as each act begins, and none can be bought or found.", [
    "Your sack is filled up to 4 as each act begins. One you give away after an act's last fight still comes out of that act's presents. In the last fight, everybody you gave one sends you 1 token.",
  ], { forms: UNMARKED, glyph: "prize" }),
  word("health", "Health", "At 0 you lose the run.", [], { forms: UNMARKED, glyph: "health" }),
  word("weakest", "Weakest foe", "The foe with the least health that you can hit.", [], { forms: UNMARKED }),
  // The other marks under a figure: the line as the status has it, without its name in front.
  ...game.statuses!.filter((d) => d.id === "grit" || d.id === "exposed").map((d) => word(d.id, d.name, d.note!, [], { forms: UNMARKED, kind: "status" })),
];

/** What a player would type for a page before they know the game's own word for it. */
const ASKS: GameTerms["asks"] = {
  "t:token": ["limit", "energy", "mana", "usage", "10"],
  "t:reset": ["refresh", "clock", "when do my tokens come back", "when does my limit come back"],
  "t:dry": ["last turn", "third turn", "full turn", "middle turn"],
  "t:subagent": ["errand", "away", "sent", "helper", "comes home"],
  "t:cached": ["cache", "costs 0", "free card"],
  "t:bleeding": ["faults", "bleed", "poison"],
  "t:block": ["shield", "armour", "guard", "defend"],
  "t:exhaust": ["exhaust", "play once"],
  "t:present": ["parcel", "sack", "gift"],
  "t:health": ["minutes", "hp", "life", "hearts", "night"],
  "t:weakest": ["weakest", "least health"],
  "t:exposed": ["exposed", "vulnerable"],
  "t:grit": ["grit", "strength"],
};

export const terms: GameTerms = { game: "santa", asks: ASKS, terms: WORDS, goes: ["subagent", "cached", "bleeding", "block", "exhaust", "exposed"] };
