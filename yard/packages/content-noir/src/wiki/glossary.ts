// Her Mark's glossary: every keyword, status, symbol and term the cards, relics, intents, cases and rules use, each
// with a short definition and the rules that give it in full. A term that is a genre behaviour names it (`canonical`,
// the harness's shared list in @yard/core wiki.ts); the rest are this game's own. The wiki links every use of a term
// to its entry and shows the definition on hover; a term added here is linked everywhere with no other change.
//
// `glyph` names the game's own symbol drawing (the client's symbol table).

import type { WikiTerm } from "@yard/core";
import { dollars } from "@yard/core";
import { economy } from "../economy.ts";

export const glossary: readonly WikiTerm[] = [
  // The five symbols and the wild
  { id: "boot", name: "Boot", kind: "symbol", glyph: "boot", short: "One of the five symbols: brute strength. A Defeat step counts as boot for a lead's hint.", forms: ["boots?"], rules: [1, 113] },
  { id: "lens", name: "Lens", kind: "symbol", glyph: "lens", short: "One of the five symbols: looking.", forms: ["lens", "lenses"], rules: [1] },
  { id: "lips", name: "Lips", kind: "symbol", glyph: "lips", short: "One of the five symbols: talking.", forms: ["lips"], rules: [1] },
  { id: "key", name: "Key", kind: "symbol", glyph: "key", short: "One of the five symbols: getting in.", forms: ["keys?"], rules: [1] },
  { id: "book", name: "Book", kind: "symbol", glyph: "book", short: "One of the five symbols: knowing.", forms: ["books?"], rules: [1] },
  { id: "wild", name: "Wild", kind: "symbol", glyph: "wild", short: "Counts as any one symbol on a step or for a pair. It is never one of the different symbols that a Hunch or a card counts.", forms: ["wilds?"], rules: [2, 151, 92] },

  // Statuses
  { id: "grit", name: "Grit", kind: "status", glyph: "grit", canonical: "attackBonus", short: "+1 damage per stack on each hit of its owner's attacks, for the rest of the case.", rules: [73, 65] },
  { id: "exposed", name: "Exposed", kind: "status", glyph: "exposed", canonical: "takeMore", short: "Takes 50% more attack damage. Drops by 1 as its owner's turn ends; one you put on an enemy skips its first drop.", rules: [74, 76, 65] },
  { id: "shaken", name: "Shaken", kind: "status", glyph: "shaken", canonical: "dealLess", short: "Deals a third less attack damage. Drops by 1 at the end of its owner's turn.", rules: [75, 76, 65] },
  { id: "bleeding", name: "Bleeding", kind: "status", glyph: "bleeding", canonical: "damageOverTime", short: "Loses HP equal to its stacks as its owner's turn starts, then drops by 1. Block does not stop it.", rules: [77] },
  { id: "drunk", name: "Drunk", kind: "keyword", glyph: "drunk", short: "How much you have drunk. As your turn starts, from 3 Drunk each Attack card you draw may miss, and from 4 any card you draw may have dead symbols. Drops by 1 each turn; at 10 you refuse another drink.", rules: [165, 80, 81, 82, 83, 172], forms: ["Drunk"] },

  // Card words
  { id: "block", name: "Block", kind: "keyword", glyph: "shield", canonical: "block", short: "Absorbs damage. Removed when its owner's turn starts; yours lasts through turn 1.", rules: [72, 66] },
  { id: "exhaust", name: "Exhaust", kind: "keyword", glyph: "exhaust", canonical: "exhaust", short: "After you play it, the card leaves your deck until the case ends.", forms: ["Exhaust", "Exhausts", "Exhausted"], rules: [6, 97] },
  { id: "once-a-turn", name: "Once a turn", kind: "keyword", short: "Once played, the card stays in your discard pile until your turn ends.", rules: [196, 19] },
  { id: "both", name: "Both", kind: "keyword", short: "When you play this card, its symbols are also spent at the end of the turn. It does not count toward your spend limit.", rules: [7] },
  { id: "pocket", name: "Pocket", kind: "keyword", canonical: "retain", short: "Stays in your hand at the end of your turn if you did not spend it.", rules: [8] },
  { id: "spent", name: "Spent:", kind: "keyword", short: "Text that happens when you spend the card, at the end of your turn. Spending does nothing else a card says.", forms: ["Spent:"], rules: [10, 21] },
  { id: "paired", name: "Paired", kind: "keyword", glyph: "link", short: "A card you draw that shares a symbol with the card to its left: both are Paired until they leave your hand. Paired: text applies only then.", forms: ["Paired", "Pair", "pairs?"], rules: [91, 92, 93, 94, 157, 163] },
  { id: "drink", name: "Drink", kind: "keyword", glyph: "pour", short: "Drink N adds N Drunk when you play the card. Drink alone is Drink 1.", forms: ["Drink", "drinks?"], rules: [80, 81] },
  { id: "miss", name: "Miss", kind: "keyword", glyph: "miss", short: "An Attack card drawn while Drunk may miss: it deals no damage this turn, does the rest of its text, and can still be spent.", forms: ["miss", "misses", "missed"], rules: [167, 165, 171] },
  { id: "dead-symbols", name: "Dead symbols", kind: "keyword", glyph: "dead", short: "A card drawn while Drunk may show no symbols this turn: it cannot be spent, but can still be played.", forms: ["dead symbols", "dead"], rules: [168, 165, 171] },
  { id: "scry", name: "Scry", kind: "keyword", glyph: "eye", canonical: "scry", short: "Reveal the next N unseen cards of your draw pile at once, then order them and your window, discarding any. A short draw pile shuffles your discard pile in.", forms: ["Scry", "scry", "scries", "scried"], rules: [86, 87, 90] },
  { id: "window", name: "Window", kind: "keyword", glyph: "window", short: "The cards on top of your draw pile you have seen, in order. You draw from its front.", forms: ["window"], rules: [85, 88, 89] },
  { id: "fill", name: "Fill", kind: "keyword", short: "Fill N puts N wilds on the case at once.", forms: ["Fill(?= (?:\\d|N\\b))"], rules: [38] },
  { id: "temporary", name: "Temporary", kind: "keyword", canonical: "temporary", short: "A card added to your hand for this case only. It is never drawn, so never Paired.", forms: ["temporary"], rules: [144] },
  { id: "draw", name: "Draw", kind: "keyword", canonical: "draw", short: "Take the next card of your draw pile into the right end of your hand. You draw 5 as your turn starts.", forms: ["Draw", "draws?", "drew", "drawn"], rules: [13, 14, 18, 19, 20] },
  { id: "discard", name: "Discard", kind: "keyword", canonical: "discard", short: "Move a card from your hand to your discard pile. The rest of your hand is discarded as your turn ends.", forms: ["Discard", "discards?", "discarded"], rules: [21, 16] },
  { id: "upgrade", name: "Upgrade", kind: "keyword", glyph: "upgrade", canonical: "upgrade", short: "Every card but Junk has one upgraded version, printed in full. A card can be upgraded once.", forms: ["upgrades?", "upgraded"], rules: [11, 110, 125] },

  // Card types
  { id: "attack", name: "Attack", kind: "term", canonical: "attackCard", short: "A card type. Its damage is an attack, which Grit, Exposed and Shaken change.", forms: ["Attack", "Attacks"], rules: [4, 64] },
  { id: "skill", name: "Skill", kind: "term", canonical: "skillCard", short: "A card type. Its damage is not an attack.", forms: ["Skill", "Skills"], rules: [4, 64] },
  { id: "habit", name: "Habit", kind: "term", canonical: "power", short: "A card type that stays in play after you play it until the case ends; its text applies the whole time.", forms: ["Habit", "Habits"], rules: [5, 97] },
  { id: "junk", name: "Junk", kind: "term", glyph: "junk", canonical: "curse", short: "A card that cannot be played or spent and shows no symbols. Each says when it leaves your deck.", rules: [9, 63, 145] },

  // The turn and spending
  { id: "energy", name: "Energy", kind: "term", canonical: "energy", short: "Pays for cards you play. Set to 3 as your turn starts; what you do not use is lost.", forms: ["energy"], rules: [13, 15, 17] },
  { id: "hand", name: "Hand", kind: "term", canonical: "hand", short: "Your cards, in a row. At most 10.", forms: ["hand"], rules: [14, 18] },
  { id: "spend", name: "Spend", kind: "term", glyph: "spend", short: "As your turn ends, put cards from your hand on the case for their symbols. A card is played or spent, not both, unless it has Both.", forms: ["spend", "spends", "spending"], rules: [22, 25, 10] },
  { id: "spend-limit", name: "Spend limit", kind: "term", short: "How many cards you may spend in a turn: 2, never below 1.", forms: ["spend limit"], rules: [23, 24] },
  { id: "hunch", name: "Hunch", kind: "term", short: "Spend cards showing 4 different symbols in a turn for 1 wild; all 5 for 2.", rules: [26] },
  { id: "floor", name: "Bad hand", kind: "term", short: "Spend 2 or more cards (1 at a spend limit of 1) and place nothing: you get 1 wild on the case.", rules: [29] },

  // The case
  { id: "case", name: "Case", kind: "term", glyph: "folder", short: "A day's work: steps you fill with symbols. It closes the moment its last step fills.", forms: ["case", "cases"], rules: [30, 39] },
  { id: "step", name: "Step", kind: "term", glyph: "pip", short: "A part of the case: a number of the symbols it lists, or an enemy's defeat. Progress on it stays.", forms: ["steps?"], rules: [32, 34, 35, 37] },
  { id: "beat", name: "Beat", kind: "term", glyph: "chevron", short: "A group of steps open together. The next beat opens when all of them have filled.", forms: ["(?<!walk(?:ing)? the )beats?"], rules: [183, 31, 33] },
  { id: "defeat", name: "Defeat step", kind: "term", glyph: "ko", short: "A step, or one way of a step, that fills once the enemy it names is defeated, before or after it opens.", forms: ["Defeat"], rules: [35, 37, 28, 194] },
  { id: "held", name: "Held symbols", kind: "term", short: "When only a Defeat is left in the open beat, symbols that fit no step wait for the next beat, or, with five men, go on him (rule 197).", forms: ["held symbols", "(?<=(?:are|is|be) )held"], rules: [28, 33, 197] },
  // Story v3 10.3: rule 41's glossary says an optional step "pays something small when it fills" (R7, 2026-12-09).
  { id: "optional-step", name: "Optional step", kind: "term", glyph: "first", short: "A step beside the case that pays something small when it fills. It takes what the case has no use for. Press it, or drop a card on it, and it goes first.", forms: ["optional steps?"], rules: [41, 42, 43] },
  { id: "rewrite", name: "Rewrite", kind: "term", glyph: "rewrite", short: "Replaces an unfilled step with another, keeping its progress.", forms: ["Rewrite", "Rewrites", "Rewritten"], rules: [44, 45, 142] },
  { id: "on-fill", name: "On-fill", kind: "term", short: "What a step does the moment it fills: enemies flee or arrive, a wave comes in, a step is Rewritten, or a move changes.", forms: ["on-fill"], rules: [138, 139] },
  { id: "passed", name: "Passing by fighting", kind: "term", glyph: "rout", short: "Clear an ordinary case's room with no wave left to come and it closes, with the same rewards. Elite and boss cases send their last wave again.", forms: ["passed", "Passing by fighting"], rules: [181, 182] },
  { id: "victory", name: "Victory", kind: "term", short: "The case closes the moment its last step fills, everyone in it is beaten, or the elite or boss its last beat asks for is down. Nothing happens after.", rules: [39, 194, 40] },

  // Enemies and the room
  { id: "intent", name: "Intent", kind: "term", canonical: "intent", short: "What an enemy or the Scene will do on the next enemy turn, shown as a glyph and a number.", forms: ["intents?"], rules: [46, 47, 155] },
  { id: "scene", name: "Scene", kind: "term", short: "The room itself. It shows an intent each turn and acts after the enemies; cards cannot target it.", forms: ["Scenes?"], rules: [49, 51] },
  { id: "just-in", name: "Just in", kind: "term", glyph: "justIn", short: "An enemy that came in during your turn: it sits out the next enemy turn, and its intent is its move for the turn after.", forms: ["just in"], rules: [54] },
  { id: "wave", name: "Wave", kind: "term", glyph: "arrive", short: "A group of a case's enemies. Later waves come in on their turn, when a step calls them, or when the room is cleared.", forms: ["waves?"], rules: [176, 177, 178, 180] },
  { id: "tell", name: "Tell", kind: "term", short: "The turn before a wave comes in, the screen shows who comes, how many and from where.", forms: ["tell"], rules: [179] },
  { id: "bystander", name: "Bystander", kind: "term", short: "Someone in the picture who is not in the fight, or an enemy waiting for its wave. Nothing targets, hits or counts one.", forms: ["bystanders?"], rules: [184] },
  { id: "incoming", name: "Incoming", kind: "term", glyph: "loss", short: "The HP the coming enemy turn will take from you if you end your turn now, after your Block.", rules: [154] },
  { id: "hesitate", name: "Hesitate", kind: "term", glyph: "hesitate", short: "An intent that does nothing.", rules: [57] },
  { id: "rival", name: "Rival", kind: "term", glyph: "meter", short: "A meter of boxes beside the case, filled by named enemies' Advance intents; a Scene that drains takes boxes off it. Full, its result happens once.", forms: ["rivals?", "rival's"], rules: [60, 61, 62] },
  { id: "advance", name: "Advance", kind: "term", glyph: "advance", short: "An intent that fills a rival's boxes.", forms: ["Advance"], rules: [60, 62] },
  // Traits (rule 188; story v2 BUILD R6, Her Mark stage 4, wave b): each trait's line is its tooltip, as the content says it.
  { id: "trait", name: "Trait", kind: "term", short: "Something an enemy carries where statuses sit, with no count. It never changes and does nothing by itself.", forms: ["traits?"], rules: [188] },
  { id: "amphibious", name: "Amphibious", kind: "term", short: "A trait: the water doesn't hurt him.", forms: ["Amphibious"], rules: [188] },
  { id: "diving-dress", name: "Diving Dress", kind: "term", short: "A trait: the water can't reach him.", forms: ["Diving Dress"], rules: [188] },
  { id: "flee", name: "Flee", kind: "term", glyph: "flee", short: "An enemy that flees leaves the fight and counts as defeated.", forms: ["flees?", "fled"], rules: [58] },

  // The run
  { id: "lead", name: "Lead", kind: "term", short: "A case on the board you may follow on a day: its hint, hint symbol, reward and last day are shown.", forms: ["leads?"], rules: [112, 113, 119] },
  { id: "day", name: "Day", kind: "term", short: "An act has 12. Each day you follow one lead or take one off-duty action.", forms: ["days?"], rules: [106, 107, 108] },
  { id: "off-duty", name: "Off duty", kind: "term", canonical: "restSite", short: "A day of Rest, Study or the shop instead of a lead: at most 4 an act, none before your first lead of the act, never two days running.", forms: ["off-duty"], rules: [109, 110] },
  { id: "rest", name: "Rest", kind: "term", canonical: "rest", short: "Off duty: heal 30% of your max HP.", rules: [110] },
  { id: "study", name: "Study", kind: "term", glyph: "upgrade", canonical: "smith", short: "Off duty: upgrade 2 cards.", rules: [110] },
  { id: "fence", name: "Shop", kind: "term", canonical: "shop", short: "Off duty: cards, relics and a card removal, new stock every visit.", forms: ["shop"], rules: [110, 126, 127] },
  { id: "relic", name: "Relic", kind: "term", glyph: "relic", canonical: "relic", short: "A lasting item. Elite cases pay a choice of 2, the Act 1 and Act 2 bosses 1 of 3; the shop sells them.", forms: ["relics?"], rules: [100, 101, 126] },
  { id: "elite", name: "Elite", kind: "term", canonical: "elite", short: `A harder case ringed on its lead in red pencil. It pays ${dollars(economy.gold.elite)}, a choice of 2 relics and a choice of 5 cards. On Hard the first must be followed.`, forms: ["elites?"], rules: [100, 112, 121, 132] },
  { id: "boss", name: "Boss", kind: "term", canonical: "boss", short: "Day 12's case, which ends the act.", forms: ["boss", "bosses", "boss's"], rules: [107, 101, 102] },
  { id: "cold-open", name: "Cold open", kind: "term", short: "Act 1's first case, on day 1.", forms: ["cold open", "cold-open"], rules: [107] },
  { id: "follow-up", name: "Follow-up lead", kind: "term", short: "A lead a closed case adds. It joins the board whatever its size and stays open its full lifespan.", forms: ["follow-ups?"], rules: [96, 117] },
  // The hot tip (story v2 BUILD R7; story v3 10.3's words, 2026-12-09).
  { id: "hot-tip", name: "Hot tip", kind: "term", glyph: "tip", short: "An optional step's pay: an elite lead tomorrow, for one day. Follow it that day, or it is gone for the rest of the act. With no elite left, $15.", forms: ["hot tips?"], rules: [187] },
  { id: "midpoint", name: "Midpoint lead", kind: "term", short: "Day 4's new lead. It never goes cold and must be followed by day 11, or day 10 in an act with a late case.", forms: ["midpoint"], rules: [120] },
  // The late case (rule 107; story v2 BUILD R2, Her Mark stage 4, wave b).
  { id: "late-case", name: "Late case", kind: "term", short: "A fixed case on day 11 of an act that has one (Act 2). The act's leads must be followed a day earlier.", forms: ["late cases?"], rules: [107, 120, 132] },
  { id: "split-lead", name: "Split lead", kind: "term", short: "One lead with two routes, each its own case. Following one closes the other.", forms: ["split leads?"], rules: [147, 119] },
  { id: "street-case", name: "Street case", kind: "term", short: "A random case you play when you walk the beat. Street cases may be played more than once.", forms: ["street cases?", "street leads?"], rules: [111, 122] },
  { id: "goes-cold", name: "Goes cold", kind: "term", short: "A lead past its last day leaves the board: it vanishes, sours, or has a consequence.", forms: ["goes cold", "go cold", "going cold"], rules: [118, 115, 158] },
  { id: "vanishes", name: "Vanishes", kind: "term", short: "A lead that goes cold and is simply gone.", forms: ["vanish", "vanishes"], rules: [118] },
  { id: "sours", name: "Sours", kind: "term", glyph: "sour", short: "A lead that goes cold and comes back harder for 2 days. It pays the same, with 3 cards to choose from and not 5.", forms: ["sours?", "soured", "souring"], rules: [118, 148] },
  { id: "consequence", name: "Consequence", kind: "term", glyph: "consequence", short: "A lead that goes cold sets a flag that changes a later case.", forms: ["consequences?"], rules: [118] },
  { id: "flag", name: "Flag", kind: "term", glyph: "clue", short: "A named fact about the run, set by what you do, that later cases read.", forms: ["flags?"], rules: [103, 104, 105] },
  // The kit (rules 189-193; story v2 BUILD R4, Her Mark stage 4, wave c). Lower case only, so the Shoeshine Kit is no use;
  // "the book" in the kit's rules is the piece, not the symbol, so the piece's entry takes those words whole.
  { id: "kit", name: "Kit", kind: "term", short: "The last act's ritual pieces: the book and up to three others, one of each kind.", forms: ["(?:kits?)"], rules: [189, 190, 191, 192, 193] },
  { id: "piece", name: "Piece", kind: "term", short: "Part of the kit: the book, a bell (boot), a candle (lens), a chant (lips) or chalk (key).", forms: ["(?:pieces?)", "(?:the book)"], rules: [189, 190, 193] },
  { id: "gold", name: "Money", kind: "term", glyph: "coin", canonical: "gold", short: "What the shop takes. You start with $99.", forms: ["money"], rules: [100, 127, 128] },
  { id: "rare-pity", name: "Rare pity", kind: "term", short: "Each common card offered makes a rare more likely, until a rare is offered.", rules: [124] },
  { id: "hard", name: "Hard", kind: "term", short: "The harder difficulty, chosen as a run starts: shorter leads, a third elite, less healing, earlier waves, Hangover in your deck, tougher elites and bosses.", rules: [130, 131, 132, 133, 134, 135, 136, 137] },
  { id: "profile", name: "Profile", kind: "term", short: "Your record of finished runs. It picks only which story scenes you see, never what a seed deals.", forms: ["profile"], rules: [150, 161] },
];
