// The numbered rules as the player reads them: what the game does, in the fewest exact words. The design bible
// (docs/yard/noir/bible/01-mechanics.md section 2) stays the design document, with its reasons and history; these are
// the same rules under the same numbers, which the wiki and the manual print. Retired numbers have no text here.
// The wiki's checks fail when a rule in force has no text here, when a number here is not a rule in force, and when a
// figure the bible's rule states is missing from its text here.
//
// Owner, 2026-12-06: "you don't include the process of achieving it. You only write about the end result ... You want
// to be both precise and concise."

import { dollars } from "@yard/core";
import { economy } from "../economy.ts";

const GOLD = { normal: dollars(economy.gold.normal), elite: dollars(economy.gold.elite), boss: dollars(economy.gold.boss) };

export const playerRules: Readonly<Record<number, string>> = {
  // Symbols and cards
  1: "There are five symbols: boot, lens, lips, key and book, always listed in that order.",
  2: "A wild counts as any one of the five symbols on a step, for a pair, and where a text says \"a boot card\" or the like. It adds no kind for Hunch, nor where a card counts different symbols.",
  3: "Every card shows 0 to 3 symbols; most show 1 or 2. A few show one more once upgraded.",
  4: "Every card is an Attack, a Skill, a Habit or Junk.",
  5: "A Habit is in play from the moment you play it until the case ends, and its text applies the whole time: what it does as you play it can set off its own \"Whenever\".",
  6: "**Exhaust:** after you play this card, or when an effect Exhausts it from your hand, it leaves your deck until the case ends.",
  7: "**Both:** when you play this card, its symbols are also spent at the end of the turn, and it does not count toward your spend limit.",
  8: "**Pocket:** if this card is in your hand at the end of your turn and you did not spend it, it stays in your hand, ahead of the cards you draw next, and stays Paired if it was.",
  9: "**Junk** cannot be played or spent, shows no symbols, and says when it leaves your deck.",
  10: "Spending a card never does its text, only its Spent: text, so a spent Drink adds no Drunk and gives no energy.",
  11: "Every card has one upgraded version, printed in full. A card can be upgraded once.",
  151: "An effect may make a symbol wild, such as a book under Little Black Book. It is then a wild everywhere (rule 2).",
  196: "**Once a turn:** once played, this card stays in your discard pile until your turn ends.",

  // The turn
  12: "Turn 1 is your first turn in a case. Each turn number covers your turn and the enemy turn after it.",
  13: "Your turn starts in this order: your Block is removed (not on turn 1); you lose HP to Bleeding; your Drunk is read (rule 165), then drops by 1, never below 0; your energy is set to 3; you draw 5 cards, or as many as your effects say, each but Junk rolled for a miss and for dead symbols (rule 166); start-of-turn effects happen, relics in the order you got them, then Habits in the order you played them; effects stored for this turn happen.",
  14: "Your hand is a row. Each card you draw goes to its right end.",
  15: "You play cards in any order while you have the energy to pay for them, and end your turn when you choose.",
  16: "A card you play leaves your hand at once and reaches your discard pile after its text has finished.",
  17: "Energy you do not use is lost at the end of your turn.",
  18: "Your hand holds at most 10 cards. A card you would draw into a full hand stays on top of your draw pile, and that draw ends.",
  19: "When you need to draw, your hand is not full and your draw pile is empty, your discard pile is shuffled into a new draw pile.",
  20: "If your draw pile and your discard pile are both empty, the rest of that draw is lost.",
  21: "Your turn ends in this order: you choose the cards to spend, and whether an open optional step goes first; end-of-turn effects happen; Hunch, then effects that watch for it; your symbols are placed, with any wilds those gave; the wild of a bad hand, then effects that watch for it; each spent card's Spent: text, each followed by effects that watch for that card being spent; the rest of your hand is discarded, except Pocket cards and cards an effect keeps; your Exposed and Shaken drop by 1.",
  152: "When you draw several cards, each drawn card's effects, such as Master Plan's and Matchbook's, finish before the next card is drawn.",
  160: "You can play at most 30 cards in one turn.",
  162: "Effects that happen next turn are shown until they happen.",
  164: "\"Cards you played this turn\" never counts the card that reads it.",
  173: "Effects that watch for a card you play, such as \"Whenever you play a Drink card\", happen after its text has finished (rule 16), so Needle Beer's own hits take no Grit from Mean Drunk. A relic's scry for a card you play ends that card's text, so it comes before them.",

  // Spending
  22: "At the end of your turn you may spend cards from your hand, up to your spend limit.",
  23: "Your spend limit is 2, plus increases, minus decreases, and never below 1.",
  24: "A change to your spend limit lasts only for the current turn unless it says otherwise.",
  25: "Spent cards go to your discard pile, in their order in your hand from left to right, before their symbols are placed.",
  26: "**Hunch:** if the cards you spend in a turn, Both cards included, show 4 different symbols in all, you get 1 wild; if they show all 5, you get 2.",
  27: "A card you let go on a step puts its symbols there. All your other spent symbols and wilds are placed to finish the most steps, then to leave the most progress on the steps left open, ties going to the leftmost step. The order you pick cards in never matters.",
  28: "Symbols no open step takes go to the optional step if it takes them (rule 42), and are otherwise lost. When the open beat had only a Defeat left before they were placed, they are held first, up to what the later steps still need, and placed when the next beat opens.",
  29: "**Bad hand:** if you spent 2 or more cards, or 1 while your spend limit is 1, Both cards included, and the case had no use for any symbol they showed, or for a Hunch's wilds, you get 1 wild, placed on the case, whatever the optional step took and whatever a Fill put there this turn.",

  // The case
  30: "Every case has steps, in beats that open one after another (rule 183).",
  183: "**Beats:** a case's steps come in beats. Every step of the open beat takes progress, in any order, and the next beat opens when they have all filled. A beat may do something as it opens, before its line.",
  31: "Only the steps of the open beat can take progress.",
  32: "A symbol step asks for a number of symbols and lists the ones it accepts, such as \"2 of lens or book\".",
  33: "When a beat's last step fills, the rest of your symbols, and any held, go to the next beat.",
  34: "Progress on a step stays until the case ends.",
  35: "A Defeat step or way fills when its beat is open and the one enemy it names has been defeated, before or after the beat opened.",
  37: "A step with two ways, such as \"Defeat the Ragpicker, or 3 of lips or book\", fills when either is complete. One way is always symbols.",
  38: "**Fill N** puts N wilds on the case at once, placed like spent symbols. A Fill as your turn ends and before your symbols are placed (rule 21) adds its wilds to them.",
  39: "**Victory:** the case closes the moment the last step fills and its own on-fill effect has happened, or the case is passed (rule 181; on Hard, rule 137). Nothing happens after that, not even a \"when any step fills\" reaction or the rest of the effect that filled it.",
  194: "**A case ends with its man:** when the elite or boss that the last beat asks you to beat is down for good, everybody else runs and the case closes. One who gets up does it once, and not at all when the beat's other steps are filled. A case that goes on without him says so.",
  40: "Victory is checked after every hit, every step that fills and every enemy that is defeated or flees; then the game checks whether the room is cleared (rule 180).",
  41: "An **optional step** sits beside the case, never has to be filled, pays something small when it fills, and disappears when the case ends.",
  42: "The case goes first, and the optional step takes what the case has no use for. Put the optional step first, and it takes as many of this turn's symbols and wilds as it can, leaving the case the most it can use. One that changes the fight itself, such as Hold the lamp, takes none unless you put it first.",
  43: "When an optional step fills, its printed reward happens at once; a card or relic it gives comes when the case closes, after the case's own (rule 96). What you have that happens whenever a step fills happens for this one too.",
  44: "A **Rewrite** replaces an unfilled step with the step it shows and keeps the progress already on it, up to the new step's size.",
  45: "A Rewrite aimed at a step that has filled does nothing.",
  181: "**Passing by fighting:** when an ordinary case's room is cleared and no wave is left to come, the case is passed: it closes as if its last step had filled, with the same rewards.",
  182: "When an elite or boss case's room is cleared and no wave is left to come, its last wave comes in again, up to 40 times; cleared after that, the case is passed. Each time it comes in again with no step filled since it last came, its enemies come with 2 more Grit and half again the health of the time before; otherwise as it first came.",

  // Enemies, the Scene and rivals
  46: "Enemies stand in a row, and each shows its intent: what it will do on the next enemy turn.",
  47: "An intent's number is the hit as it will land if you end your turn now. It counts your statuses after your Exposed and Shaken drop at the end of your turn, the enemy's Grit, and the statuses the intents before it in that enemy turn apply.",
  48: "Each enemy and each Scene follows a fixed pattern, given on its page. Any random choice in it is made when the intent is shown, never when it acts.",
  49: "Every case has a Scene: the room itself. It shows an intent each turn, such as \"1 Sewer Rat arrives\" or \"Fire: 4 damage to you\", and cards cannot target it.",
  51: "The enemy turn goes in this order: each enemy acts, one at a time from left to right; the Scene acts; then a wave due on the next turn comes in (rule 177).",
  52: "Each enemy acts in this order: its Block is removed, it loses HP to Bleeding, then it does its intent.",
  53: "After the Scene acts and any wave comes in, every enemy's Exposed and Shaken drop by 1 (rule 76), then every enemy and the Scene show their next intents.",
  54: "Enemies that arrive join the right end of the row; a waiting one walks there. One that arrives during your turn is **just in**: it sits out the enemy turn that follows and shows at once its intent for the one after. One that arrives during the enemy turn shows its first intent with the others (rule 53) and first acts in the next enemy turn. The enemies a case opens with are just in too, so nobody swings on turn 1, and a room that burns or floods starts on turn 2.",
  55: "An arrival that says \"up to N\" brings enemies only until N of that enemy are on the board.",
  56: "A card that changes an intent replaces only that one action. The pattern then goes on as if the original action had happened.",
  57: "**Hesitate** is an intent that does nothing.",
  58: "An enemy at 0 HP is defeated and removed at once. An enemy that flees is defeated too.",
  59: "Defeated enemies give no reward: rewards come only from closing the case.",
  60: "A **rival** has a meter of boxes beside the case. The Advance intents of the enemies its case names fill those boxes, and a Scene that drains takes boxes off it, never below 0.",
  61: "When a rival's meter first fills, its printed result happens once; it may summon enemies, Rewrite steps and set flags. A meter taken down after that never makes it happen again. You still win only by closing the case.",
  62: "An enemy stops advancing a meter when it is defeated.",
  63: "Some intents add a Junk card to your discard pile or to the top of your draw pile.",
  154: "**Incoming** is what the coming enemy turn will do to you if you end your turn now: the shown hits of the Scene and of every enemy that will live to act, in all, after your Block absorbs what it can as each hit lands.",
  155: "An intent shows its action as a glyph and a number; an arrival shows who and how many. One who does nothing if you end your turn now, whatever the reason, shows a pause.",
  176: "**Waves:** a case's enemies come in waves. The first is on the board from turn 1. Each later wave comes in on its turn, when a step's on-fill effect calls it, or when the room is cleared, whichever is first.",
  177: "A wave's turn is the first turn it is in the room: it comes in at the end of the enemy turn before, and first acts in that turn's enemy turn. A wave due on an earlier wave's turn comes the turn after.",
  178: "A wave due on \"turn N or N+1\" comes in on either at even odds, by a coin tossed as the intents of turn N−1 are shown.",
  179: "**The tell:** during the turn before a wave comes in on its turn, the screen shows who comes, fixed when the tell first shows; how many, after rule 55's cap where it can still cut them; and where from.",
  180: "The room is cleared whenever no enemy is on the board in a case with enemies. Then the first wave still to come, in the case's order, comes in at once. While beaten people lie there who will get up, a wave with a turn of its own waits for that turn.",
  184: "**Bystanders:** a person in the picture who is not in the fight, or an enemy waiting for its wave, is a bystander. Nothing targets, hits or counts one. A person may leave the picture as a step fills.",
  // Traits (story v2 BUILD R6, rule 192 there; story v3 section 5's words; Her Mark stage 4, wave b, 2026-12-10): the next
  // free number as it landed, after the hot tip (187).
  188: "**Traits:** an enemy may carry a trait, such as *Amphibious* or *Diving Dress*, drawn where statuses sit. Its tooltip says what it means, and an effect that spares its bearers names them.",

  // Damage and statuses
  64: "An attack is damage from an Attack card or from an enemy's attack intent. Damage from Skills, Habits, relics and the Scene is not an attack.",
  65: "Each hit of an attack is worked out in this order: start from its number, add the attacker's Grit, multiply by 1.5 if the target is Exposed, multiply by 2/3 if the attacker is Shaken, round down, then the target's Block absorbs what it can.",
  66: "Damage that is not an attack is changed by no status, and Block absorbs it.",
  67: "Damage that hits several times works out each hit separately. Damage aimed at several enemies hits each of them, left to right, before its next hit.",
  68: "An effect does its parts one at a time, in the order written. A part on several targets works on the targets on the board as that part starts, one at a time from left to right.",
  69: "After each hit, the game checks whether you are at 0 HP, then removes defeated enemies and fills any Defeat step they complete, then checks for victory, then whether the room is cleared (rule 180).",
  70: "If an enemy dies while an effect is aimed at it, the rest of that effect does nothing to it, but the rest of the damage of a card that targeted it hits the leftmost enemy instead. \"The target\" still means the enemy that died.",
  71: "A card that targets an enemy can be played only while an enemy is on the board, unless it also gives you something (Block, a card, energy, Grit): then it can be played with nobody there, for that alone. A card without a target can always be played.",
  72: "**Block** absorbs damage and is removed when its owner's turn starts (for an enemy, when it acts). Yours lasts through turn 1 (rule 13).",
  73: "**Grit** adds 1 damage per stack to each hit of its owner's attacks, and lasts until the case ends.",
  74: "**Exposed:** its owner takes 50% more attack damage.",
  75: "**Shaken:** its owner deals a third less attack damage.",
  76: "Exposed and Shaken each lose 1 stack at the end of their owner's side's turn: yours at the end of your turn, enemies' after the Scene acts. An enemy keeps the Exposed you put on it the first time.",
  77: "**Bleeding:** its owner loses HP equal to its stacks when its turn starts (for an enemy, when it acts), then Bleeding loses 1 stack. Block does not stop it.",
  78: "The statuses are Grit, Exposed, Shaken and Bleeding. Stacks of one status add up. Block (rule 72) and Drunk (rule 80) are not statuses, though Drunk shows under you as a debuff while it costs something (rule 172).",
  79: "Each status an effect applies triggers whatever watches for it before the next status is applied. Applying 0 stacks applies nothing, and a status a rule adds triggers nothing.",
  156: "A status \"you apply\" is one from your cards, Habits or relics. An effect that watches for statuses put on you, and any enemy's effect that watches for statuses, counts a status from anyone, unless it names an enemy.",

  // Drink
  80: "A card with **Drink N** adds N Drunk when you play it. \"Drink\" alone means Drink 1.",
  81: "At 10 Drunk you refuse another drink: you cannot play a Drink card, even one that adds no Drunk, such as one Hip Flask makes free. Your Drunk never goes above 10.",
  82: "Your Drunk drops by 1 at the start of your turn, just after it is read (rules 13 and 165).",
  83: "Your Drunk resets to 0 when a case ends.",
  165: "As your turn starts your Drunk is read, before it drops (rule 13). Up to 2 it does nothing. From 3, each Attack card of rule 13's draw may **miss**; from 4, each card's symbols may be **dead**. The chances are 20% and 0% at 3, 20% and 20% at 4, 40% and 20% at 5, 40% and 40% at 6, rising 20 points in turn, the miss first, to 80% and 80% at 10.",
  166: "Each card other than Junk that you draw in rule 13's draw is rolled as it joins your hand: an Attack card for a miss, and every card for dead symbols, each by its own roll, before its pair is checked (rule 91).",
  167: "An Attack card rolled to miss deals no damage when you play it. It does the rest of its text, counts as a played card, and can still be spent.",
  168: "A card whose symbols are dead shows no symbols: it cannot be spent, shares no symbol for a pair (rule 92) and adds no kind where symbols are counted, and a Both card played with dead symbols spends nothing at the end of the turn (rule 7). It can still be played, and an effect may give its symbols back.",
  169: "Only rule 13's draw is rolled. A card kept in your hand from the turn before, a card added to your hand, a card drawn by a start-of-turn or next-turn effect, such as Union Card's, and a card drawn later in the turn never miss and never have dead symbols.",
  170: "A card is rolled for a miss and for dead symbols as it is drawn, never when it is played. Both show before you act: an Attack card that will miss says \"Miss\" where its damage would be, and a card with dead symbols shows none.",
  171: "A card's miss and dead symbols end when your turn has ended (after rule 21) or when it leaves your hand, so a card kept in your hand is clear the next turn.",
  172: "While your Drunk gives either chance, a debuff under you shows it with both, such as \"Drunk 5: 40% miss, 20% dead symbols\". Until the enemy turn is over it also shows the Drunk your next turn will read if you end your turn now, with what your end of turn and the shown intents add (rules 47 and 154), and the turn after that if you drink no more, such as \"then Drunk 4: 20% miss, 20% dead symbols\". It adds \"if no enemy adds Drunk\" when an enemy can (rule 143), warns when hidden intents may add more, and shows nothing when the case ends first.",
  174: "A card rolled to miss or with dead symbols is otherwise a card in your hand like any other.",

  // Scry and the window
  85: "Your **window** is the cards on top of your draw pile that you have seen, in order. You can look at it at any time. A card that scries counts it after its own scry.",
  86: "**Scry N:** reveal the next N unseen cards of your draw pile all at once, then arrange them and your window's cards as your new window, in any order. Any of them can go to your discard pile instead.",
  87: "Scry stacks: a second scry shows the cards the first one kept, which you can move or discard too. Its new cards start after them.",
  88: "You draw from the front of your window first.",
  89: "A card put on top of your draw pile joins the front of your window.",
  90: "If your draw pile runs out of unseen cards during a scry, your discard pile (less the cards this scry discarded) is shuffled in below and the scry reveals on. A scry that reveals no card still counts as a scry.",

  // Pairs
  91: "When you draw a card that shares a symbol with the card just to its left in your hand, both cards become **Paired**.",
  92: "A wild shares a symbol with every card; a card with no symbols shares none.",
  93: "A card stays Paired until it leaves your hand. Playing or spending its neighbour does not change that.",
  94: "\"Paired:\" text on a card applies only while that card is Paired.",
  157: "A card you draw that pairs with the one to its left counts as one card that \"becomes Paired\", so Matchbook gives its Block once. A card in your hand that something makes Paired, or that comes back to it Paired, counts too.",
  163: "A spent card counts as Paired if it was Paired when it left your hand.",

  // Encounters and the run
  95: "A case starts in this order: the opening line, if any, is said; your deck is shuffled into your draw pile; your Drunk, Block and statuses are cleared; start-of-case effects happen in the order you got them; every enemy and the Scene show their first intents; your first turn starts.",
  175: "A case may open with a line, a beat may say one as it opens, and a step may say one as it fills, unless its speaker is an enemy neither on the board nor waiting to come in. A line shows until your next action and is never a turn.",
  96: "When you close a case, you heal 5 HP, gain its money, take any relic, choose 1 of 3 cards or skip, and then its follow-up leads join the board.",
  97: "When a case ends, Exhausted cards and Habits return to your deck, and your Drunk, Block and statuses are cleared.",
  98: "Your HP carries over between cases and cannot go above your max HP of 70.",
  99: "When your HP reaches 0 the run is lost, and the next run starts from the beginning.",
  100: `A case pays ${GOLD.normal}. An elite case pays ${GOLD.elite}, your choice of 2 relics drawn evenly from the common, uncommon and rare relics you do not own, or neither, and 1 of 5 cards: a power, a rare and 3 at elite odds (soured: a power, 2 rares). A boss case pays ${GOLD.boss}. A few cases pay by how they end, and say so.`,
  101: "After the Act 1 and Act 2 bosses you also choose 1 of 3 boss relics, or leave them, and choose your card from 3 rares, and then you heal between the acts (rule 186).",
  102: "Closing the last act's boss case wins the run and pays nothing. An earlier act's boss case ends its act after its rewards.",
  // The seam between acts (story v2 BUILD R1; Her Mark stage 4, wave a, 2026-12-09): the next free number as it landed.
  186: "Between two acts, in this order: the boss case's rewards (rule 101); the closing cutscene of the act that ended; the heal between acts, of all your missing HP (90% on Hard), rounded down; the next act's card; its opening cutscene; then the board of its day 1. A relic that stops a case's heal does not stop this one.",
  103: "A **flag** is a named fact about the run, such as \"the letter burned\". It lasts until the run ends.",
  104: "Flags are set by closing a case, filling an optional step, a rival's result, a lead going cold, or a day (rule 185), as each one says.",
  105: "A lead or case that reads a flag or the kit shows the change on the lead before you choose it, or, for a cold open or a boss, when the case starts.",
  // The kit (story v2 BUILD R4, rules 187 to 191 there; Her Mark stage 4, wave c, 2026-12-10): the next free numbers as
  // they landed, after the traits (188), in the plan's order; Act 1's two chalk steps named by their cases as the game
  // shows them (the steps' own names say "mark", which the interface's words keep for the title: vocab-text.test.ts).
  189: "**The kit:** in the last act you keep a kit of ritual pieces: the book, and at most three pieces of the other kinds (bell, candle, chant and chalk), each named for where it came from. A piece leaves the kit only by rule 191.",
  190: "Pieces come in this way: Act 1's optional step in The Jungle Under the Viaduct or in Chalk on the Water Tower puts the chalk in the kit as the last act starts; the midpoint gives the book; and a case that shows a find gives its piece as it closes if the kit lacks that kind and holds fewer than three pieces besides the book, and otherwise pays $15.",
  191: "An elite case's piece replaces the piece of its kind. If the kit holds three pieces of other kinds besides the book, you choose which of the four stays behind; leaving the new one pays $15.",
  192: "As the Ashworth House starts as the last act's boss case, before its form is chosen (rule 107), a kit with fewer than two pieces besides the book gets as many as it lacks, each the missing kind whose symbol your deck holds most (ties in rule 1's order).",
  193: "What a piece does in the last act's boss case is the case's own: at the Ashworth House, whose form is the one for the kit's kinds, each piece is one step of the first beat and can swap an action for the whole case (rule 139); in the others a piece starts one person's step with 1 symbol on it (rule 141).",

  // Days and leads
  106: "An act has 12 days, and on each day you do exactly one thing.",
  107: "Act 1's day 1 is its cold open, a fixed case, one of four (rule 150); a later act's day 1 shows the board, with the act's first case on one of its leads; in an act with a late case (Act 2) day 11 is that case; and day 12 is the act's boss, where the Ashworth House takes the form for the kit (rule 193).",
  108: "On every other day to day 11 you follow a lead from the board or take an off-duty action, except on a late case's day (rule 107).",
  109: "You may take at most 4 off-duty actions in an act: none before you have followed a lead in it, and none on the day after another. One the days left have no room for is lost: the page shows only those you can still take, and says when a lead would lose one.",
  110: "The off-duty actions are **Rest** (heal 30% of max HP, rounded down), **Study** (upgrade 2 cards) and **the shop** (buy cards and relics, or have a card removed). Looking at one first costs nothing.",
  111: "If no lead is open and you may take no off-duty action, you walk the beat: you play a random street case.",
  112: "Each lead shows its hint text, one hint symbol (one per route for a split lead), its reward, the last day it can be followed, what happens if it goes cold, and a red pencil ring if its case holds an elite.",
  113: "A lead's hint symbol is the symbol named by the most steps of its case. A step names each of its symbols once, a Defeat step or way names boot, and an optional step does not count. A tie goes to the symbol named earliest along the case, then to the first in symbol order.",
  114: "Three leads are on the board on the act's first board day (day 2 in Act 1, day 1 after it), and one new lead arrives on each day after that to day 10, unless the midpoint takes every day left (rule 120).",
  115: "Each day after the first board day starts in this order: its flags are set (rule 185), leads past their last day go cold, then the day's new lead arrives.",
  185: "Each act sets a calendar flag on days 5 and 9, and the ordinary cases that read them bring harder people.",
  195: "**Somebody at the door:** on each morning from the act's second on that no caller comes, somebody stands at the office door with one thing to sell. Buying takes no day, and he is gone when the day is.",
  116: "The board holds at most 4 leads that are not follow-ups. When another arrives, the one of them with the earliest last day is pushed out: the older on a tie, and never the midpoint or Hard's first elite. A lead pushed out vanishes; it never sours or sets a flag.",
  117: "Follow-up leads join the board whatever its size, never count toward the 4, and stay open for their full lifespan: their last day is the day they join plus their lifespan.",
  118: "A lead that goes cold leaves the board and does what it showed: it **vanishes**; it **sours** into a harder version, open for 2 days, that still pays its money and its relic but gives you 3 cards to choose from instead of 5, and vanishes if it goes cold in turn; or it has a **consequence**: a flag that changes a named later case, after which the lead's own case cannot be played. A lead that would sour with no day left to follow it, or a consequence whose flag no case still to come reads, vanishes instead, and the lead shows so.",
  119: "Following a lead plays its case. Following one route of a split lead (rule 147) closes the other route.",
  120: "Each act's midpoint lead is day 4's new lead. It never goes cold, and you must follow it on the act's last free day if it is still open then: day 11, or day 10 in an act with a late case.",
  121: "Each act offers 2 elite leads: the first arrives on a rolled day of 2, 3 or 5 (on Act 1's day 2, as one of the three leads), the second on a rolled day from 6 to 9.",
  122: "Each case is played at most once in a run, except street cases. A street case that tells one event is not offered or walked again while a street case of its act that has not been played is left.",
  158: "A lead that would sour on the boss's day, on a late case's day or when the act ends vanishes instead, and the lead shows that it vanishes. Leads still open when the act ends go cold.",
  // The hot tip (story v2 BUILD R7; Her Mark stage 4, wave a, 2026-12-09): the next free number as it landed, after the
  // seam's order (186).
  187: "**A hot tip:** the act's next elite lead that has not arrived, other than Hard's first, joins the board the next day as a follow-up and goes cold at the end of that day, and does not arrive again on its own day; with no such elite left, or none that could be followed that day, the tip pays $15 instead.",

  // Rewards, the shop and upgrades
  123: "A card reward offers 3 different cards, each common, uncommon or rare at 60/37/3% after a normal case and 50/40/10% after an elite case.",
  124: "**Rare pity:** a bonus that starts at −5 points rises by 1 for each common card offered and resets to −5 when a rare is offered. It is added to the rare chance and taken from the common chance; the rare chance never goes below 0, so the three chances always add up to 100%.",
  125: "In Act 2 each common or uncommon card offered has a 25% chance to come upgraded, and in Act 3 a 50% chance.",
  126: "The shop sells 6 cards at rule 123's odds after a normal case, without pity, one of them at half price; 3 relics you do not own, other than boss relics; one boss relic from under the counter; and one card removal, never of your last Attack card. Its stock is new after a visit where you bought something, and with each new act.",
  127: "Cards cost $50, $75 or $150 by rarity, relics $150, $250 or $300 (a shop-only relic $150), the boss relic $350, and a removal $75 plus $25 for each removal already bought this run.",
  128: "You start each run with $99.",

  // Randomness
  129: "A choice you make never changes how an unrelated random roll falls: shuffles, intents, card offers, the shop's stock, new leads, misses and dead symbols, and waves' coins are each rolled apart. The order your cards reached a pile never changes a shuffle.",

  // Difficulty
  130: "You choose Regular or Hard at the start of a run.",
  131: "On Hard, every lead is open 1 day less than on Regular, but never less than 1 day.",
  132: "On Hard, each act offers 3 elite leads. The third arrives on a rolled day from 3 to 10 other than day 4 and the other elites' days. The first never goes cold and must be followed by day 9, or day 8 in an act with a late case, so the day before the midpoint's last is always yours.",
  133: "On Hard, you heal 3 HP after a case and 90% of your missing HP between acts, rounded down.",
  134: "On Hard, every wave's turn comes 1 turn earlier, never before turn 2.",
  135: "On Hard, your starting deck holds Hangover, a Junk card that can never be removed.",
  136: "On Hard, in Acts 2 and 3 most steps ask for more symbols, hard cases and long steps the most. A step that asks for 1 symbol asks for 1 on Hard too.",
  137: "On Hard, elites and bosses have 10% more HP in Act 1, rounded up. In Acts 2 and 3 they and most others have more and hit harder. There, an ordinary case, all steps filled, waits for whoever showed a blow as your turn began: he lands it as it ends, after what the fill does. Act 3's later arrivals do something as they come.",

  // Steps, names and leads
  138: "A step may have an **on-fill** effect, which happens the moment the step fills and before your remaining symbols move on: named enemies flee, enemies arrive, the next wave comes in (rule 176), a later step is Rewritten, or an action in a pattern is swapped (rule 139).",
  139: "A pattern can swap one action for another from the moment a named step fills, or for the whole case if a named flag is set, or the kit holds a named piece, as it starts. A shown intent of the old action changes to the new one at once.",
  140: "An enemy whose text says \"when any step fills\" does that after each step's own on-fill effect, if it was present as the step filled.",
  141: "A step can start the case with symbols on it, up to its size: for each named flag that is set; for the flags of a named group, no more than the number the step names; and, in the last act, for a named piece the kit holds (rule 193).",
  142: "Each case names the step an enemy's Rewrite changes. The Rewrite may only make that step ask for more, perhaps adding that enemy's defeat. An enemy that arrives during the case Rewrites the step named for the case's first enemy of its type.",
  143: "Some enemy intents add Drunk to you, never taking it above 10. Your next turn reads it like any other Drunk.",
  144: "Some effects add a **temporary** card to your hand, or to your discard pile if your hand is full. It is not drawn, so it never becomes Paired by rule 91, and it leaves your deck when the case ends.",
  145: "A Junk card that leaves at the end of the act stays in your deck through every case until the act's boss case closes. A case's second and later copies of it are temporary. An enemy's blow brings one only if it gets through your Block.",
  146: "A case may show one of its enemies under a person's name and portrait: always the same person, or one rolled from those met in cases you have closed this run, else a fallback. An enemy that arrives later has one only if its arrival gives it. The name never changes what the enemy does, and a roll never gives a person this case has already shown.",
  147: "A **split lead** shows one text and two routes, each with its own case and its own hint symbol by rule 113.",
  148: "The harder version of a soured lead is its case with every wave's turn 1 earlier, never before turn 2, and its largest symbol step asking for 1 more symbol (the earliest on a tie; a two-way step counts by its symbols), on top of any Hard changes.",
  149: "Each day's new lead, other than the midpoint and the elite leads, is drawn from the act's leads that are not follow-ups and have not been offered. It is a street lead when none is left or when the lead drawn names a case already on the board.",
  150: "Your **profile** records how many runs you have finished and how far each got. It chooses only the Room 9 scene, Act 1's cold-open variant (one you have not seen first) and Strand's warning. The cases you met last time are kept back, so the same seed can open on others; your cards and the odds never change by it. A seeded replay names the variant it plays.",
  161: "Without a profile, Act 1's cold-open variant is chosen by the run's seed.",
};

/** The player's titles for the rule sections whose design titles say what they are for, not what they hold. */
export const playerSectionTitles: Readonly<Record<string, string>> = {
  "2.15": "Steps, names and leads",
};
