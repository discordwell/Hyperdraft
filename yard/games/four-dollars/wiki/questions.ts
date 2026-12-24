// The questions a player asks of Harrow, 1931 that a page's lines leave to be worked out, how one mechanic meets another
// most of all, each with its answer in one line (packages/wiki/src/registry.ts `Question`). They stand on the page that
// answers them, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts wants a proof for each id here (its own and test/questions/*.ts), a
//   case of the pack through the real `step`, and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
//   One about a sign on the screen, about UNDO or about the save is proved in the client (its test/shared/wiki-signs.test.ts
//   and wiki-undo.test.ts).
// - `also` are other ways to say the question. Nothing shows them.
// - A case, a kind of lead and whoever is at the door have no page of their own: what is asked of them stands on the lead's
//   and the day's.
// - Every number is read from the pack (numbers.ts, reads.ts).

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { ACTS, CASES_GROW, DEAD_FROM, HARD_BETWEEN, LESS, MISS_FROM, MORE, ON_HIM, REST, SOUR_DAYS, SOUR_DAYS_HARD, SOUR_FEWER, cardName, eco, floor, missAt, pays, relicName, tune } from "./numbers.ts";
import { A_BOX, BRAKE, CASH, CRASH, DRINK, GRAB, GUARD, HAY, HEAVIER, INTEREST, JAB, KID, LAST_TAG, LIES, MEAN, MORE_MEN, PAPER, PIPE, PLUMB, PROOF, PUNCH, ROUGH_UP, SNOOP, SWEET_TALK, SWING, everyTurn, exposed, hug, says, shaken, stepName } from "./reads.ts";

const card = cardName;
const relic = relicName;
/** "30, 45 and 60". */
const inTurn = (xs: readonly number[]): string => `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;
const HOUSE = "the_ashworth_house_candle_chalk";

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- a first evening: the game itself ---------------------------------------------------------------------------------------
  "t:act": [
    { id: "win-how", q: "How do I win?", a: `The run has ${ACTS} acts of ${eco.daysPerAct} days, and each ends with a boss. Close the last boss's case and you have won.`, also: ["what is the goal of the game", "how do I win the game", "how do I win the run", "how do I beat the game", "what is the goal of the game", "what am I supposed to do", "when have I won"] },
    { id: "run-long", q: "How long is a run?", a: `${ACTS} acts of ${eco.daysPerAct} days. Each day you follow one lead or take a day off, and you have ${eco.offDutyPerAct} days off in each act.`, also: ["how many days is a run", "how many acts are there", "how many cases are in a run", "how long does the game take", "when does the run end"] },
  ],
  "t:turn": [{ id: "first-do", q: "What do I do first?", a: `See which symbols the open step asks for. Put up to ${tune.spendLimit} cards that show them in the slots, play others with your ${eco.energy} energy, and press END TURN.`, also: ["what should I do first", "what do I do on my turn", "what do I do now", "how do I start", "how do I play", "how does this game work"] }],
  "t:spend-limit": [{ id: "spend-two", q: `Why can't I spend more than ${tune.spendLimit} cards?`, a: `Your spend limit is ${tune.spendLimit} a turn. Some cards and relics raise it.`, also: ["why can I only spend two cards", "how many cards can I spend", "why are there only two slots", "how do I spend three cards", "how do I get more slots"] }],
  "t:removal": [{ id: "remove-how", q: "How do I remove a card?", a: `Take a day off for the shop and pay for a card removal: $${eco.removal.base} the first time, and $${eco.removal.step} more each time after.`, also: ["how do I get rid of a card", "how do I get rid of a bad card", "how do I take a card out of my deck", "how do I make my deck smaller", "where can I remove cards", "how much does it cost to remove a card"] }],
  "t:gold": [{ id: "money-how", q: "How do I get money?", a: `Close cases. An ordinary one pays ${pays("normal")}, a hard case ${pays("elite")} and a boss ${pays("boss")}.`, also: ["how do I get gold", "how do I earn money", "how much does a case pay", "where does money come from", "how do I get more money"] }],

  // ---- drinking -----------------------------------------------------------------------------------------------------------
  "t:drunk": [
    { id: "drunk-now", q: "Does a drink hurt me on the turn I take it?", a: "No. Your Drunk is read as your next turn starts, so a drink on the turn that ends the case costs you nothing.", also: ["when does drunk start to matter", "is drinking bad right away", "do I miss on the turn I drink"] },
    { id: "drunk-safe", q: "How much can I drink before I start to miss?", a: `Up to ${MISS_FROM - 1} Drunk nothing happens. Start a turn at ${MISS_FROM} and each Attack you draw has a ${missAt(MISS_FROM)} chance to miss, and more Drunk makes that likelier.`, also: ["is one Shot of Rye safe", "how many drinks are too many"] },
    { id: "drunk-sober", q: "How do I sober up?", a: "Your Drunk drops by 1 each turn, and goes back to 0 when the case ends. Black Coffee clears it at once. Forty Winks takes 2 off when you spend it.", also: ["how do I get rid of Drunk", "can I stop being drunk", "how do I lose drunk"] },
    { id: "drunk-over", q: "Am I still drunk in the next case?", a: "No. Your Drunk goes back to 0 when a case ends.", also: ["does drunk carry over", "am I still drunk in the next fight"] },
    { id: "drunk-midturn", q: "Can a card I draw in the middle of my turn miss?", a: `No. Only the ${tune.draw} cards you draw as your turn starts can miss or lose their symbols.`, also: ["do extra draws miss", "does drawing more cards while drunk risk a miss"] },
  ],
  "t:drink": [{ id: "drink-spent", q: "Do I get drunk if I spend a Drink card?", a: "No. Spending a card only uses its symbols. You get no Drunk, and none of what the card gives.", also: ["does clipping a drink add drunk", "spend a shot of rye"] }],
  "t:miss": [
    { id: "miss-why", q: "Why does my Attack say Miss?", a: `You had ${MISS_FROM} Drunk or more as your turn started. The more you have, the likelier each Attack you draw is to miss.`, also: ["why do my attacks keep missing", "why does my attack do no damage", "why did my card miss"] },
    { id: "miss-rest", q: "If my Attack misses, does the rest of the card still happen?", a: "Yes. A miss takes away the damage and nothing else.", also: ["does a missed attack still apply statuses", "do effects happen on a miss"] },
    { id: "miss-spend", q: "Can I spend a card that is going to miss?", a: "Yes. Its symbols are as good as ever, so spending it wastes nothing.", also: ["what should I do with a card that misses", "use a missing card for symbols"] },
  ],
  "t:dead-symbols": [
    { id: "dead-why", q: "Why did my card lose its symbols?", a: `You are Drunk. From ${DEAD_FROM} Drunk, a card you draw as your turn starts may lose them. You can still play it, but you can't spend it this turn.`, also: ["why is the bottom of my card empty", "why are my symbols crossed out"] },
    { id: "dead-play", q: "Can I still play a card that has lost its symbols?", a: "Yes. It does all of its text. You just can't spend it this turn.", also: ["can I use a card with no symbols"] },
  ],
  "c:black_coffee": [{ id: "coffee-marks", q: "If I drink Black Coffee, do the cards in my hand stop missing?", a: "No. The cards you hold still miss, or stay without symbols, until your turn ends. The ones it draws are clear.", also: ["does sobering up fix my hand", "drunk is 0 but my attack still misses", "does smelling salts bring back my symbols"] }],

  // ---- spending and the case ------------------------------------------------------------------------------------------------
  "t:spend": [
    { id: "play-or-spend", q: "What is the difference between playing a card and spending it?", a: "Playing it costs energy and does what the card says. Spending it costs nothing and puts its symbols on the case, and of its text only what comes after Spent happens.", also: ["what is the difference between play and spend", "should I play a card or spend it", "play or spend", "what does spending a card do", "does spending a card cost energy", "does a card do its text when I spend it"] },
    { id: "spend-how", q: "How do I use a card's symbols?", a: "Spend the card: drag it into a slot instead of playing it. Its symbols go on the case when you end your turn.", also: ["how do I put a symbol on the case", "do I throw a card away for its symbol", "how do I solve a step with a card", "how do I discard a card to use its symbol"] },
    { id: "spend-gone", q: "Is a card I spend gone for good?", a: "No. It goes to your discard pile, and you can draw it again in the same case.", also: ["do I get the card back after I spend it", "where does a card go when I spend it", "do I lose a card when I spend it", "does clipping a card destroy it", "does spending a card take it out of my deck"] },
    { id: "spend-extra", q: "What happens to symbols that don't fit a step?", a: "The optional step takes any it can use, and the rest are lost. They are saved only when all that is left in the open steps is somebody to beat. With five men any symbol goes on him once every other step is full.", also: ["do extra symbols carry over to next turn", "are leftover symbols wasted", "do unused symbols stay"] },
    { id: "spend-order", q: "Does the order I spend cards in matter?", a: "No. The symbols go wherever they finish the most steps, whichever card you picked first.", also: ["which card should I clip first", "does it matter which slot I use"] },
  ],
  "t:spent": [{ id: "spent-closing", q: "If my cards close the case, does their Spent text still happen?", a: "No. The case is over the moment its last step fills, and Spent text comes after that. On Hard it does happen where somebody still has a blow to land.", also: ["does spent text work on the last turn", "do I get the spent bonus when I win", "what happens after the last step fills"] }],
  "t:step": [
    { id: "step-why-not", q: "Why didn't my card fill the step?", a: "Playing a card puts nothing on the case, unless it says Fill or has Both. Spend it instead. The step has to be open, and ask for that symbol.", also: ["why didn't my symbol count", "why did my symbol do nothing", "why did nothing go on the case", "my symbols did not go on the step", "why is the step still empty"] },
    { id: "step-slash", q: "Do I need both symbols when there is a slash between them?", a: "No. Either one will do. Each circle takes one of the symbols beside it, and you can mix them.", also: ["boot or key, or boot and key", "what does the slash on a step mean", "what does the line between two symbols mean"] },
    { id: "step-two", q: "Can one card fill two circles?", a: "Yes. Each symbol on a card fills one circle, on one step or on two that are open together.", also: ["can one card fill two circles at once", "does a card with two symbols count twice", "how many circles does a card fill"] },
  ],
  "t:beat": [{ id: "beat-rest", q: "If I spend more symbols than a step needs, does the rest go to the next step?", a: "Yes, once every open step is full. The symbols left over go on to the next steps in the same turn.", also: ["can I fill two steps in one turn", "do extra symbols go on to the next step", "can I solve two steps at once"] }],
  "t:case": [
    { id: "case-end", q: "How do I end a case?", a: "Fill its steps. It closes the moment the last one is full. Where a fist stands beside the steps, it also closes when you have beaten everybody.", also: ["how do I close a case", "how do I finish a case", "how do I win a case", "how do I win a fight", "how do I solve a case", "when does a case end", "when is the fight over"] },
    { id: "close-standing", q: "What happens to enemies still standing when the case closes?", a: "They do nothing more, though on Hard a blow already shown may still land. The pay is the same as if you had beaten them, unless the case says it pays by how it ends.", also: ["what happens to the other monsters when the case closes", "do leftover enemies matter when I close the case", "do I have to finish off the rest"] },
  ],
  "t:both": [
    { id: "both-slot", q: "Does a card with Both take one of my spend slots?", a: "No. Play it and its symbols go on the case beside the cards in your slots.", also: ["does both count toward the spend limit"] },
    { id: "both-spent-text", q: "If I play a card that has Both, does its Spent text happen too?", a: "Yes. You get the rest of the card as you play it, and its Spent text as your turn ends.", also: ["does both trigger the spent effect", "play a both card do I get what it says after Spent", "inside job on haymaker do I get the grit"] },
    { id: "both-is-spent", q: "Does playing a card with Both count as spending a card?", a: "Yes. It counts as your turn ends, and whatever goes off when you spend a card goes off for it then.", also: ["does both set off steel toes", "does filing system count both cards", "is a both card spent or played"] },
    { id: "both-hunch", q: "Do the symbols of a card with Both count for Hunch?", a: "Yes. They count with the symbols of the cards you spend.", also: ["can both cards trigger hunch"] },
  ],
  "c:inside_job": [{ id: "both-each-play", q: "If I play the same Jab twice with Inside Job, does its boot count twice?", a: "Yes. An upgraded Jab comes back to your hand, and with an upgraded Inside Job each play of it puts another boot on the case as your turn ends.", also: ["inside job and jab over and over", "does a card that comes back put its symbol on the case each time", "can one card with both count more than once"] }],
  "t:wild": [
    { id: "wild-look", q: "What is the symbol made of four small ones on a card?", a: "A wild. It counts as any one of the five symbols.", also: ["what is the joker on my card", "what are the four little pictures on a card", "what does lens boot key and lips together mean"] },
    { id: "wild-extra", q: "Why did I get an extra wild?", a: `You get ${tune.hunch.wilds} when the cards you spend show ${tune.hunch.threshold} different symbols, and ${tune.hunch.allFive} for all five. You get ${floor.wilds} when you spend ${floor.minSpent} or more cards and none fits. Some relics give one too.`, also: ["where do free wilds come from", "why was a wild added to my case", "where did an extra wild come from"] },
    { id: "wild-hunch", q: "Does a wild count as a different symbol for Hunch?", a: "No. Only boot, lens, lips, key and book count.", also: ["can a wild card help hunch"] },
    { id: "wild-pair", q: "Does a wild pair with any card?", a: "Yes, with any card that shows a symbol. Junk shows none, so it never pairs.", also: ["what does a wild card pair with"] },
  ],
  "t:hunch": [{ id: "hunch-two", q: "Can I get two Hunches in one turn?", a: `Yes. ${card("deduce")} gives you one as you play it, and the cards you spend that turn can still give you another.`, also: ["can I still get a hunch after deduce", "more than one hunch a turn"] }],
  "r:little_black_book": [{ id: "address-hunch", q: "Does my book still count for Hunch if I have the Address Book?", a: "No. Your books are wilds then, and a wild is no different symbol. You can still get a Hunch with boot, lens, lips and key.", also: ["address book and hunch", "can I still get all five symbols with address book"] }],
  "t:floor": [
    { id: "floor-one-fits", q: "If one of my two cards fits and the other doesn't, do I still get a wild?", a: `No. You get the wild only when you spend ${floor.minSpent} or more cards and none of them puts anything on the case.`, also: ["why did I get no wild this time", "where did my free clue go", "one card fits and one is useless"] },
    { id: "floor-one", q: "Do I get a wild if I spend only one card that doesn't fit?", a: `No. Spend at least ${floor.minSpent}, unless your spend limit is 1. Then 1 is enough.`, also: ["one card that fits nothing", "bad hand with a single card"] },
  ],
  "t:rewrite": [{ id: "rewrite-keeps", q: "Do I lose what I put on a step when it is rewritten?", a: "No. What is on it stays, up to what the new step asks for.", also: ["does a rewrite reset progress", "step changed do I start over"] }],
  "t:optional-step": [{ id: "optional-press", q: "Do my symbols go to the optional step on their own?", a: "Yes, whatever the case has no use for. Press the optional step first and it takes them before the case does. A few take nothing until you press them.", also: ["how do I fill the optional step", "why didn't the optional step fill", "can leftover symbols fill the dashed step", "what is the dashed step beside the case"] }],
  "c:airtight_case": [{ id: "airtight-optional", q: "Does the optional step count as a filled step for Airtight Case?", a: `Yes. Once it is filled it adds ${says("airtight_case", "damage").per} damage, as every other filled step does.`, also: ["which steps count as filled", "does index cards count the optional step", "how many filled steps do I have"] }],
  "c:closing_in": [{ id: "closing-in-where", q: "Why didn't Closing In come back when I filled a step?", a: "It comes back from your discard pile, and when it filled the step itself. One still in your draw pile stays there, and one you hold as END TURN fills a step is discarded like the rest.", also: ["does closing in come back from my draw pile", "closing in did not return", "where does closing in have to be"] }],

  // ---- beating them -----------------------------------------------------------------------------------------------------------
  "t:passed": [
    { id: "need-everyone", q: "Do I have to beat everyone?", a: "No. A case closes when its last step fills, even with enemies still standing.", also: ["do I have to kill everyone", "must I kill all the enemies", "do I need to kill everybody to win"] },
    { id: "fist-what", q: "What is the fist beside the steps?", a: "It is the other way to close the case: beat everybody. Each hat under it is one enemy left to beat, and a bar across it means somebody is still to come.", also: ["why is the fist crossed out", "what does the fist with the little men mean", "what are the hats under the fist"] },
    { id: "passed-more", q: "Why didn't the case close when I beat everyone?", a: "More of them were still to come. An ordinary case closes when everybody is down and nobody is left to come.", also: ["I beat the last man and three more came in", "I killed them all and new ones stood there", "the room was empty and it went on"] },
    { id: "passed-pay", q: "Do I get less if I beat everyone and leave the steps?", a: "No, unless the lead or the case says it pays by how it ends. Otherwise you get the same money and the same choice of a card.", also: ["is fighting worth less than solving", "is it worse to fight than to solve"] },
    { id: "passed-elite", q: "Can I close a hard case just by fighting?", a: "Often, once its last steps are open. Beat the one the case is about for good, and it closes. He may get up once first. A case that goes on without him says so.", also: ["can I kill everyone in a hard case", "can I kill everyone in an elite fight", "can I beat a boss by fighting"] },
    { id: "floor-over", q: "Is the case over if everybody is lying on the floor?", a: "Yes, if there is a fist beside the steps with no bar across it. Then the case closes as the last one falls. With no fist, or a bar across it, the case goes on and they get up again.", also: ["they are all down but the fight goes on", "everyone is beaten, why isn't it won", "do men who will get up count as beaten"] },
  ],
  "t:defeat": [
    { id: "any-on-him", q: "When can I put any symbol on the man himself?", a: `Once every other step of his case is full. So it is with Captain Royce, the Ragman, the Professor, Victor and Soldier Dace: each symbol is worth ${ON_HIM} of his health, and what you hit counts with it.`, also: ["he has so much health, do I have to kill him", "can I put symbols on Captain Royce", "what is the number under the boss's health", "how do I beat the Ragman without attacks", "what do I spend cards on when every step is full"] },
    { id: "getup-why", q: "Why did a man I beat get up again?", a: `In Act 3 most of them do, and a few do before that, such as Victor. Most lie still for your next ${LIES} turns and then stand with half their HP. Hover over the sign beside his statuses to see when he will.`, also: ["why did he get up again", "why did he stand up again", "he came back to life", "do enemies revive", "I killed him and he is back"] },
    { id: "getup-keep", q: "How do I keep a man down for good?", a: `In an ordinary case, the one a step asks you to beat stays down. Any other gets up, unless Lt. Strand or Mr. Plumb takes him away or you have ${relic("a_broken_mirror")}.`, also: ["how do I stop them from getting up", "how do I kill him so he stays dead", "can I stop enemies reviving"] },
    { id: "getup-clean", q: "When a man gets up again, is he still Exposed or Bleeding?", a: "No. Exposed, Shaken and Bleeding are all gone when he stands, and so is any Grit he had.", also: ["do statuses stay when he comes back", "does bleeding carry on after he gets up", "does he keep his Grit when he revives"] },
    { id: "defeat-early", q: "Does it count if I beat the enemy before the step opens?", a: "Yes. The step fills as soon as it opens.", also: ["kill him before the defeat step", "defeat step already dead"] },
  ],
  "t:flee": [
    { id: "flee-counts", q: "Does an enemy that runs away count as beaten?", a: "Yes. A step that asks you to beat it fills, and the room counts as cleared if it was the last.", also: ["does fleeing count as defeated"] },
    { id: "flee-pay", q: "Do I miss out if an enemy runs away?", a: "No. Beating an enemy pays nothing by itself, and one that runs away counts as beaten.", also: ["do I lose gold when somebody leaves", "an enemy ran off, is that bad", "does an enemy who ran away cost me money"] },
  ],

  // ---- the turn -------------------------------------------------------------------------------------------------------------
  "t:undo": [
    { id: "undo-why", q: "Why can't I undo?", a: "On Regular you are as far back as it goes: at the start of the run, or where the last boss fell. On Hard you have seen something new: a card you drew or scried, somebody who came in, or a new turn.", also: ["why is UNDO gray", "why can't I take back a card I played", "undo after drawing a card"] },
    { id: "undo-far", q: "How far back can I undo?", a: "On Regular, as far back as the last boss you beat, or to the start of the run. On Hard, back to the last new thing you saw: a card drawn, a scry, somebody coming in or a new turn. Once you do something on a new day there, the day before stands.", also: ["how many times can I undo", "can I undo a whole turn", "can I undo to the start of the fight", "is undo different on hard", "can I undo on hard", "can I take back a day off on Hard"] },
    { id: "undo-card", q: "Can I take back a card I picked, or something I bought?", a: "Yes. UNDO takes it back. On Hard, only until you go out to a case or do something on the next day.", also: ["I took the wrong card", "can I undo buying something", "can I undo a reward", "undo a purchase", "can I return a card to the shop", "bought the wrong relic", "can I undo at the shop"] },
  ],
  "t:energy": [
    { id: "play-cant", q: "Why can't I play this card?", a: `It costs more energy than you have left, it is Junk, or it needs somebody to hit and nobody is there. At ${tune.drunkCap} Drunk you can't play a Drink card either.`, also: ["my card goes back to my hand", "why is my card gray", "nobody to hit", "why won't my card play"] },
    { id: "energy-save", q: "Can I save energy for the next turn?", a: `No. What you don't use is lost, and each turn starts with ${eco.energy}. A few relics change that, and say so.`, also: ["does energy carry over", "keep energy"] },
  ],
  "t:draw": [
    { id: "draw-many", q: "How many cards do I draw?", a: `${tune.draw}, as each of your turns starts. What you still hold as your turn ends is discarded, unless it has Pocket.`, also: ["how many cards do I get each turn", "do cards stay in my hand", "do I keep my hand", "do I keep the cards I didn't play", "where did the rest of my hand go", "when do I draw new cards"] },
    { id: "draw-full", q: "What happens if I draw with a full hand?", a: `Nothing is lost. At ${eco.handCap} cards you stop drawing, and the next card stays on top of your draw pile.`, also: ["hand limit", "do I burn cards with a full hand"] },
  ],

  // ---- the words on a card ----------------------------------------------------------------------------------------------------
  "t:paired": [
    { id: "paired-chain", q: "What does the little chain between two cards mean?", a: "The two are Paired: they share a symbol, and you drew one right beside the other. The chain shows only while you have a card or a relic that asks for it.", also: ["why are two of my cards tied together", "what is the line between my cards", "what is the link between two cards"] },
    { id: "paired-neighbour", q: "Does a card stop being Paired if I play the one next to it?", a: "No. It stays Paired until it leaves your hand.", also: ["do I have to play paired cards together", "break a pair"] },
    { id: "paired-spend", q: "Do I get anything for spending two Paired cards together?", a: `No. Their symbols count as they do on any two cards. Only a card or a relic that says so pays for it, such as ${card("cut_me_in")}.`, also: ["is a pair worth more on the case", "bonus for handing in both cards"] },
    { id: "paired-across", q: "Do cards pair across a card that sits between them?", a: "No. Only the card just to the left of the one you draw counts.", also: ["pair with a card further away"] },
  ],
  "t:pocket": [
    { id: "pocket-draw", q: "Do I draw fewer cards if I kept a Pocket card?", a: `No. You still draw ${tune.draw}, until your hand holds ${eco.handCap}.`, also: ["does keeping a card cost me a draw"] },
    { id: "pocket-pairs", q: "Can a card I kept pair with the cards I draw next turn?", a: "Yes. The first card you draw lies next to the last one you kept, and the two pair if they share a symbol.", also: ["how do I get blackjack paired", "does a pocket card pair with my new hand", "keep a card so it pairs next turn"] },
  ],
  "t:scry": [{ id: "scry-gone", q: "Is a card I throw out in a scry gone?", a: "No. It goes to your discard pile, and you can draw it again once that is shuffled into a new draw pile.", also: ["does scry delete cards", "do I lose the cards I discard when I scry"] }],
  "t:window": [{ id: "window-how", q: "How do I get cards into my window?", a: "Scry. The cards you keep are your window until you draw them, and so is any card you put on top of your draw pile.", also: ["what is a window", "why is my window empty", "why does Canvass say window"] }],
  "t:exhaust": [{ id: "exhaust-back", q: "Do I get Exhausted cards back?", a: "Yes. They are in your deck again for the next case.", also: ["are exhausted cards back after the case", "do I have an exhausted card again in the next fight"] }],
  "t:habit": [{ id: "habit-next", q: "Do my Habits stay in play for the next case?", a: "No. They go back into your deck when a case ends, and you have to play them again.", also: ["does a habit last the whole run", "are habits permanent"] }],
  "t:deck": [{ id: "deck-small", q: "How big should my deck be?", a: "The smaller it is, the more often you draw each card. You may leave the cards you are offered, and the shop takes a card out for money.", also: ["is a small deck better", "how many cards should I have", "should I take every card", "is it bad to have too many cards"] }],
  "t:upgrade": [{ id: "upgrade-how", q: "How do I upgrade a card?", a: `Take a day off for Study, and pick ${eco.studyUpgrades} cards. A few cases pay an upgrade too, and now and then somebody at your door sells one.`, also: ["where can I make my cards better", "how do I get a better Jab"] }],
  "t:rare-pity": [{ id: "rarity-corner", q: "What does the blue corner on a card mean?", a: "The card is uncommon. A gold corner with a star is a rare card, and an upgraded one has a + after its name.", also: ["what is the star in the corner", "is a card with a diamond upgraded", "why is this card's frame blue"] }],

  // ---- one card or relic with another -------------------------------------------------------------------------------------------
  "c:jab": [{ id: "jab-unpaired", q: "Is an upgraded Jab still Paired when it comes back to my hand?", a: "No. A card stops being Paired when it leaves your hand, and one that comes back isn't drawn, so it doesn't pair again.", also: ["does a card stay paired if it goes back to my hand", "jab lost its chain", "kickback with jab"] }],
  "c:rough_up": [{ id: "rough-own", q: "Does Rough Up hit harder because of its own Exposed?", a: `No. It deals its ${ROUGH_UP} first and puts the Exposed on after. The next hit is the first to count it.`, also: [`does the ${ROUGH_UP} count the Exposed it gives`, "Rough Up first or Jab first"] }],
  "c:sweet_talk": [{ id: "sweet-first", q: "Does Sweet Talk still help if I play it on turn 1?", a: `Yes. It puts ${SWEET_TALK} Shaken on him, and only 1 is gone when he first swings on turn 2. That swing is ${LESS} smaller.`, also: ["does shaken last until they swing", "is it worth playing Sweet Talk on the first turn"] }],
  "c:snoop": [{ id: "snoop-first", q: "Does Snoop draw the card I put first?", a: `Yes. You put the ${SNOOP} cards in order, and then Snoop draws the first of them.`, also: ["does Snoop draw from the cards I just looked at", "scry then draw, which card do I get"] }],
  "c:tail_him": [{ id: "tail-first", q: "Does Tail Him draw a card on turn 1?", a: "Yes. Nobody attacks on turn 1, so he isn't about to, whatever number he shows.", also: ["tail him on the first turn", "does Tail Him draw when his number is gray"] }],
  "c:tip_off": [{ id: "tip-first-turn", q: "Why does Tip-Off draw nothing on my first turn?", a: "The enemies a case opens with wait a turn, so on turn 1 nobody is about to attack. What they show is for turn 2.", also: ["does anybody count as about to attack on turn 1", "is an enemy about to attack on the first turn", "sleeve card gave me no block", "eyes open gave me no energy"] }],
  "c:haymaker": [
    { id: "haymaker-grit", q: "Do I get Haymaker's Grit when I play it?", a: "No. What stands after Spent: happens when you spend the card on the case. Played, Haymaker only deals its damage.", also: ["why didn't Haymaker give me Grit", "does Spent: happen when I play the card"] },
    { id: "haymaker-each", q: "Does Haymaker count my Grit twice?", a: `Yes. Each Grit is ${HAY + 1} more damage: ${HAY} from the card, and the 1 it adds to every hit.`, also: ["how much does grit add to haymaker", "is it 3 or 4 damage per grit on haymaker", "does strength count on top of haymaker's bonus"] },
  ],
  "c:double_shift": [
    { id: "shift-drunk", q: "If Double Shift doubles a drink, do I get drunk twice?", a: `Yes. Everything on the card happens twice, so a ${card("bourbon")} gives you ${2 * DRINK.energy} energy and ${2 * DRINK.drunk} Drunk.`, also: ["does double shift double the drunk", "double shift on bourbon", "does playing a drink twice make me more drunk"] },
    { id: "shift-shift", q: "If I play two Double Shifts, does the next card happen three times?", a: "No. It happens twice, as it does with one Double Shift.", also: ["do double shifts stack", "two double shifts in a row", "can I make a card happen 4 times"] },
    { id: "shift-habit", q: "What does Double Shift do with a Habit?", a: "What the Habit does as you play it happens twice. What it does for the rest of the case still happens once each time.", also: ["does double shift give me the habit twice", "can I double a power card", "double shift on bad temper"] },
  ],
  "c:mean_drunk": [{ id: "shift-one-drink", q: "Does a drink doubled by Double Shift set off Mean Drunk twice?", a: `No. It is still one Drink card you played, so you gain ${MEAN} Grit, not ${2 * MEAN}.`, also: ["does mean drunk trigger twice with double shift", "does a doubled card count as two cards", "does bar tab draw 2 with double shift"] }],
  "c:second_look": [{ id: "look-scries", q: "Does Second Look count as two scries?", a: `Yes. Whatever goes off when you scry goes off for each of them, so ${card("long_way_round")} draws ${2 * says("long_way_round", "draw").base} cards.`, also: ["does second look draw 2 with long way round", "does pocket loupe count twice on second look", "scry 2 scry 2 is that one scry or two"] }],
  "c:long_way_round": [{ id: "long-way-first", q: "Does Long Way Round draw before Dragnet counts my window?", a: "Yes. The card you draw comes off your window as soon as you have scried, and Dragnet counts what is left.", also: ["why did dragnet do less damage", "does long way round shrink my window", "scry then count which happens first"] }],
  "c:every_angle": [{ id: "angle-grit", q: "Does an enemy's own Grit count as a status for Every Angle?", a: "Yes. Grit, Exposed, Shaken and Bleeding each count once, whoever put them on him. Block doesn't.", also: ["what counts as a different status", "does squeeze count his grit"] }],
  "c:combination": [{ id: "combination-self", q: "Does Combination count itself?", a: "No. It counts the cards you played before it this turn, so as your first card it does nothing.", also: ["why did combination do no damage", "combination as my first card", "does snap judgment count itself"] }],
  "c:stiff_arm": [{ id: "stiff-keeps", q: "Does Stiff-Arm use up my Block?", a: "No. You keep all your Block, and it still stops their hits this turn.", also: ["do I lose my block when I hit with it", "does stiff arm spend my block", "is my shield gone after stiff-arm"] }],
  "c:gumshoe": [{ id: "gumshoe-blocked", q: "Do I get the Block from an upgraded Gumshoe if he blocks my hit?", a: "Yes. You gain Block for the whole hit, however much of it his own Block stops.", also: ["does blocked damage count as damage dealt", "gumshoe against a guy with block", "gumshoe block equal to damage dealt"] }],
  "c:short_fuse": [{ id: "hothead-once", q: "If I gain 3 Grit at once, does Hothead hit three times?", a: `No. It hits once each time you gain Grit, however much you gain. ${card("mean_streak")} and the ${relic("range_finder")} work the same way.`, also: ["does hothead go off for each grit", "hothead once per grit or once per gain", "does mean streak bleed them for every point of grit"] }],
  "c:dutch_courage": [{ id: "dutch-twice", q: "Does doubling my Grit count as gaining Grit?", a: `Yes. ${card("dutch_courage")} gains you some and then doubles it, so it sets off ${card("short_fuse")} twice.`, also: ["does dutch courage set off hothead twice", "dutch courage with range finder", "does double your grit trigger mean streak"] }],
  "c:con_artist": [{ id: "con-each", q: "If a card puts on Shaken and Exposed, does Con Artist hit twice?", a: `Yes. It hits once for each status you put on, so 2 Shaken and 2 Exposed from ${card("buy_him_a_drink")} are 2 hits.`, also: ["does con artist hit for each status", "con artist and buy him a drink", "is it 5 damage per status or per card"] }],
  "c:word_gets_around": [{ id: "words-con", q: "Does the Bleeding from Words Cut Deep set off Con Artist too?", a: `Yes. ${card("con_artist")} hits for the Exposed you put on, and again for the Bleeding that comes with it.`, also: ["do habits set each other off", "words cut deep with switchblade", "does con artist work on bleeding from a habit"] }],
  "c:back_alley_rules": [
    { id: "alley-block", q: "Does Back Alley Rules still work if my Block stops the whole hit?", a: "Yes. It hits back whenever an enemy attacks you, whether you lose HP or not.", also: ["does back alley rules work if I take no damage", "does it count as an attack if I block it all", "does every move he makes work when I block"] },
    { id: "alley-hits", q: "If he hits me three times, does Back Alley Rules hit back three times?", a: "No. It hits him back once, after the last of his hits.", also: ["does back alley rules count every hit", "thorns on multi hit attacks", "does back alley work once per attack or per hit"] },
  ],
  "c:last_man_standing": [{ id: "habits-order", q: "Does the Block from Rainy Day Fund count for Last Man Standing?", a: `Only if you played ${card("rainy_day_fund")} first. Your Habits go off in the order you played them.`, also: ["what order do my habits go off in", "which end of turn effect happens first", "last man standing did no damage"] }],
  "c:switcheroo": [
    { id: "switch-when", q: "Should I play Switcheroo first or last?", a: `Either. Played first, it gives you ${tune.spendLimit} energy and lets you spend ${eco.energy} cards. Played once your energy is gone, it gives you ${tune.spendLimit} energy back and leaves you 1 card to spend.`, also: ["when do I play switcheroo", "switcheroo before or after my other cards", "how do I get energy out of switcheroo"] },
    { id: "switch-zero", q: "If I have no energy left, does Switcheroo take my spend limit to 0?", a: "No. You can always spend 1 card, except while you are cuffed to the witness.", also: ["can my spend limit be 0", "switcheroo with no energy", "does switcheroo take away all my spends"] },
  ],
  "c:the_old_one_two": [
    { id: "one-two-limit", q: "Does The Old One-Two use up one of my spends?", a: `No. The card you spend with it is extra. You can still spend ${tune.spendLimit} more when you end your turn.`, also: ["does the old one-two count against my spend limit", "how many cards can I spend after the old one-two", "is the second card free"] },
    { id: "one-two-him", q: "Can the card beside The Old One-Two go on the man himself?", a: "Yes, once every other step is full, and past your spend limit too. If that is enough, the case closes there and then.", also: ["old one-two on Captain Royce", "can the old one-two close the case"] },
    { id: "one-two-hunch", q: "Does the card I spend with The Old One-Two count for Hunch?", a: "Yes. Its symbols are counted with those of the cards you spend at the end of the turn.", also: ["old one-two and hunch", "does the extra card count as spent", "do its symbols count for 4 different symbols"] },
  ],
  "c:come_on_in": [
    { id: "come-act", q: `Do the ones I let in with ${card("come_on_in")} hit me this turn?`, a: "No. Whoever comes in on your turn does nothing in the enemy turn after it. If they were due next turn anyway, calling them costs you nothing.", also: ["does come on in make them attack sooner", "when do the enemies I call in attack", "when is come on in free"] },
    { id: "come-none", q: `Why can't I play ${card("come_on_in")}?`, a: "Nobody is left to come in this case. You can still put it on the case for its symbols.", also: ["come on in can't be played", "come on in when there are no more enemies"] },
  ],
  "c:sleep_on_it": [
    { id: "sleep-both", q: `Can I still put anything on the case the turn I play ${card("sleep_on_it")}?`, a: "Yes, with a Fill or a card with Both: neither uses your spend limit. A card you spend at the end of the turn does, and so does one you give to an enemy. Then nothing counts twice next turn.", also: ["what breaks sleep on it", "does both count as spending for sleep on it", "sleep on it and fill"] },
    { id: "sleep-two", q: `Do two ${card("sleep_on_it")} count four times?`, a: "No, twice is the most. Play the second one next turn or the turn after.", also: ["sleep on it twice", "do two sleep on it stack"] },
    { id: "sleep-fill", q: `Does ${card("sleep_on_it")} double my Fill cards next turn?`, a: "Only the upgraded one. It doubles the wild of a Hunch and of two cards that fit nothing as well. The plain one doubles only the symbols on the cards you spend.", also: ["sleep on it and hunch", "what does the upgrade of sleep on it do", "does fill count twice"] },
  ],
  "c:pin_it_on_him": [
    { id: "pin-when", q: `Does it matter whether I hit him before I play ${card("pin_it_on_him")}?`, a: "Yes. It counts the health he has as you play it, so play it first and hit him afterwards.", also: ["when does pin it on him count his health", "pin it on him before or after I hit him", "why did pin it on him give so few"] },
    { id: "pin-leaves", q: `Do I get anything from ${card("pin_it_on_him")} if he walks out by himself?`, a: "No, and not if a step you fill sends him off either. He has to be beaten, or made to flee by a card, a relic or somebody who owes you. If he is beaten in the enemy turn, that counts too.", also: ["pin it on him and he fled", "pin it on him when a step makes him run", "does talk him down work with pin it on him"] },
  ],
  "c:crack_wise": [
    { id: "crack-who", q: `Which enemies does ${card("crack_wise")} make attack me?`, a: "Everybody about to do anything else: block, drink, call for more people, spoil the case. What he meant to do is lost. One who has just come in, who Hesitates or who never attacks keeps his move.", also: ["what does crack wise do", "does crack wise work on an enemy that blocks", "crack wise on someone who just came in"] },
    { id: "crack-next", q: `What does an enemy do the turn after ${card("crack_wise")}?`, a: "The attack that came next for him anyway. So he can hit you with the same one twice running.", also: ["does crack wise use up his next attack", "what comes after crack wise"] },
  ],
  "c:drunk_and_disorderly": [
    { id: "disorderly-miss", q: `Does an Attack that hits everybody with ${card("drunk_and_disorderly")} still count as a miss?`, a: `Yes. ${relic("bootleggers_truck")} and ${card("ricochet")} still go off. Only the damage is another: it hits every enemy.`, also: ["drunk and disorderly with ricochet", "is it still a miss for bootlegger's truck", "what happens to a miss with drunk and disorderly"] },
    { id: "disorderly-sober", q: `Is ${card("drunk_and_disorderly")} any use when I am sober?`, a: `No. Nothing misses below ${MISS_FROM} Drunk, and with ${relic("iron_liver")} nothing misses at all.`, also: ["drunk and disorderly without drinks", "does drunk and disorderly work with iron liver", "when is drunk and disorderly bad"] },
  ],
  "c:the_murder_weapon": [
    { id: "murder-back", q: "Do I get the symbols back after The Murder Weapon?", a: "Only with the upgraded card, and only if the hit defeats him. Otherwise you have to find them again. Where his fall ends the case, it ends all the same.", also: ["what happens to the symbols I take off", "does the murder weapon undo my case", "is it worth taking symbols off the case"] },
    { id: "murder-done", q: "Can The Murder Weapon take symbols off a step that is done?", a: "No. Off every step you can still work on, the optional one too, but not off a man himself. With nothing to take it is a plain hit.", also: ["murder weapon on a finished step", "why can't I take symbols off", "murder weapon with an empty case"] },
  ],
  "c:the_fix_is_in": [{ id: "fix-piles", q: "Does my unused spend limit keep piling up with The Fix Is In?", a: `Yes. Spend nothing for two turns, and on the third you can spend ${3 * tune.spendLimit} cards.`, also: ["how many spends can I save up", "does the fix is in stack every turn", "save my spends for later"] }],
  "c:called_shot": [{ id: "called-gone", q: "What if the man I aimed Called Shot at is gone by next turn?", a: "The shot isn't lost. It hits whoever has the most HP then.", also: ["is called shot wasted if he dies", "who does called shot hit", "called shot target died"] }],
  "c:midnight_oil": [{ id: "next-turn-lost", q: "Do \"next turn\" effects carry over into the next case?", a: "No. Whatever waits for your next turn is gone when the case closes.", also: ["do I draw the cards in the next fight", "next turn energy when the fight ends"] }],
  "c:hangover": [{ id: "hangover-exhaust", q: "Can I Exhaust a Hangover?", a: "Yes. You are rid of it until the case ends, and then it is back in your deck. Nothing takes it out for good.", also: ["how do I get rid of the hangover", "can I exhaust junk", "how do I get rid of a hangover", "can I burn a bruise"] }],
  "c:bruise": [
    { id: "bruise-gone", q: "How do I get rid of a Bruise?", a: "It leaves your deck by itself when the case ends. You never have to pay the shop for it.", also: ["does a bruise stay in my deck", "can the shop take out a bruise"] },
    { id: "bruise-block", q: "Can Block keep a Bruise out of my deck?", a: "No. The Ragpicker's Rags isn't a hit, so you get the Bruise whatever Block you have. Beat him first or make him hesitate, and you get none.", also: ["how do I stop the Ragpicker's Rags", "where did this Bruise come from"] },
  ],
  "r:lead_pipe": [
    { id: "pipe-again", q: "If a man gets up and I beat him again, does Lead Pipe count him twice?", a: `Yes. ${relic("lead_pipe")} gives you ${PIPE} Grit each time he falls on your turn. ${relic("gold_tooth")}, ${relic("fight_card")} and ${relic("prize_belt")} count every fall too.`, also: ["does a relic work again on the same enemy", "do I get Grit every time he falls", "Gold Tooth and enemies that get up"] },
    { id: "pipe-bleeds", q: "If an enemy bleeds to death, does Lead Pipe give me Grit?", a: "No. An enemy bleeds on its own turn, and Lead Pipe counts only the ones that fall on yours.", also: ["does a bleeding kill count for gold tooth", "does poison killing him count as my kill", "lead pipe didn't give me grit"] },
  ],
  "r:steel_toes": [{ id: "toes-wild", q: "Does a wild count as a boot card for Steel Toes?", a: "Yes. A card with a wild on it counts as a boot card when you spend it.", also: ["does a wild trigger steel toes", "does working stiff work with a wild", "is a wild card a boot card"] }],
  "r:hip_flask": [{ id: "flask-drink", q: "Does the free drink from Hip Flask still set off Mean Drunk?", a: "Yes. It adds no Drunk, but it is still a Drink card you played.", also: ["does a drink with no drunk count as a drink", "hip flask and bar tab", "is the hip flask drink still a drink card"] }],
  "r:ashtray": [{ id: "ashtray-pocket", q: "Will the Ashtray burn a card I meant to keep with Pocket?", a: "Yes. It Exhausts the leftmost card left in your hand, and Pocket doesn't save that one.", also: ["ashtray exhausted my blackjack", "does the ashtray take a pocket card", "ashtray and pocket"] }],
  "r:smoked_glasses": [{ id: "glasses-heart", q: "With Smoked Glasses, does the number by the broken heart still show what I'll lose?", a: "No. It still counts what the room does, but no enemy's hit, so you can lose more than it says.", also: ["can I see damage without intents", "how do I know what hits me with smoked glasses", "heart number shows 0 with smoked glasses"] }],
  "r:float": [{ id: "headstart-heal", q: "Does Head Start stop all my healing?", a: `No. It stops only what would heal you as a case closes, and the ${relic("shoeshine_kit")} counts as that. Rest still heals you, and so does the end of an act.`, also: ["does Shoeshine Kit still heal me with Head Start", "does Head Start stop the heal between acts", "does Head Start stop Rest"] }],

  // ---- Block and the statuses -------------------------------------------------------------------------------------------------
  "t:block": [
    { id: "block-next", q: "Can I save up Block for the next turn?", a: "No. It stands through the enemy turn, and what is left is gone as your next turn starts.", also: ["does Block carry over to the next turn", "does Block carry over", "can I keep block", "do I keep my Block", "does my Block stay until my next turn", "why is my block gone", "is Block from turn 1 still there on turn 2"] },
    { id: "block-hits", q: "If an enemy hits me 2×6, does my 5 Block stop 5 of each hit?", a: "No. Block is used up as it stops damage. The first 6 takes all 5 of it and 1 gets through, and the second hit lands whole.", also: ["does block work on every hit", "how much block do I need for 2x6", "block against several hits"] },
    { id: "block-fire", q: "Does Block stop fire?", a: "Yes. Block stops all damage from the Scene as it stops an enemy's hit.", also: ["does block work on the room", "does block stop water", "does block stop smoke"] },
    { id: "block-his", q: "How long does an enemy keep his Block?", a: "Until his own next turn. It stands through your whole turn and goes just before he makes his next move.", also: ["does his shield go away", "should I wait until his Block is gone", "when does enemy Block reset"] },
    { id: "dodge", q: "Can I dodge a hit?", a: "No. Block takes the damage, and an enemy you beat before it acts never hits you.", also: ["how do I avoid damage", "is there a way to evade"] },
  ],
  "t:exposed": [
    { id: "exposed-more", q: "Does more Exposed make my hits bigger?", a: `No. Your hits are ${MORE} bigger with 1 Exposed on him, and the same with 3. More of it only lasts longer.`, also: ["does exposed stack", "do I do double damage with 2 Exposed"] },
    { id: "exposed-one", q: "Is 1 Exposed on an enemy gone before my next turn?", a: "No. An enemy you make Exposed skips the first drop, so 1 lasts through your next turn as well.", also: ["how long does exposed last", "does 1 exposed wear off before I can use it"] },
    { id: "exposed-mine", q: "If I have 2 Exposed, how many of their turns does it last?", a: "One. Yours drops by 1 as your own turn ends, before they act. At 2 they still hit you harder this turn, and at 1 they don't.", also: ["how long am I exposed", "when does Exposed on me go away"] },
  ],
  "t:shaken": [{ id: "shaken-jab", q: `Why does my Jab do only ${shaken(JAB)} damage?`, a: `You are Shaken. Each hit of your attacks is ${LESS} smaller, so ${JAB} becomes ${shaken(JAB)}, and your Shaken drops by 1 as each of your turns ends.`, also: ["why did the number on my card go down", "why do I hit for less", "my attacks got weaker"] }],
  "t:bleeding": [
    { id: "bleeding-block", q: "Does Block stop Bleeding?", a: "No. The HP is lost past any Block.", also: ["does a shield stop bleeding"] },
    { id: "bleeding-kill", q: "Can Bleeding beat an enemy before it acts?", a: "Yes. An enemy bleeds first, and one that falls to 0 HP does nothing.", also: ["does bleeding kill before the attack", "when does an enemy bleed"] },
  ],
  "t:grit": [{ id: "grit-skill", q: "Does Grit add to damage from a relic?", a: "No. Grit adds only to the hits of an attack. A relic, a Habit or a Skill deals what it says.", also: ["does strength boost skills", "does grit boost habits", "does grit work on every damage"] }],

  // ---- their turn -------------------------------------------------------------------------------------------------------------
  "t:enemy-turn": [
    { id: "first-turn", q: "Do enemies attack on the first turn of a case?", a: "No. The ones a case opens with wait a turn, and so does a fire or a flood. Only The Powder Shed and, on Hard, The Reading Room can take HP on turn 1.", also: ["can I be hit on turn 1", "do I need to block on the first turn", "why didn't they attack", "do enemies attack on the first turn", "do enemies attack on turn 1"] },
    { id: "stop-attack", q: "How do I stop an enemy from attacking?", a: "Beat it first, or make it hesitate with a card such as Bluff. Some enemies also show, beside their move, what they take to sit a turn out.", also: ["how do I stop him hitting me", "how do I stop an enemy from hitting me", "can I cancel an attack", "how do I make an enemy skip its turn", "can I stun an enemy", "how do I stop an attack"] },
    { id: "dead-acts", q: "If I beat an enemy, does it still do what it showed?", a: "No. Only enemies still standing act.", also: ["does a dead enemy attack", "kill it before it attacks"] },
  ],
  "t:intent": [
    { id: "intent-more", q: "Why did an enemy hit me for more than it showed?", a: "The number is what each hit takes, so 2×8 is 16. Other enemies, the Scene and Bleeding take HP too. The number by the broken heart adds all of it up, after your Block.", also: ["why did he hit me for more than it said", "why did I take more damage than the number", "the attack did more than it showed"] },
  ],
  "t:just-in": [
    { id: "justin-arrow", q: "Why is an enemy's number gray, with an arrow in front?", a: "That is what he does next turn. If it is all he shows, he has only just come in, and he does nothing as this turn ends.", also: ["why is his number gray", "what is the arrow beside the number", "why didn't he do what it said"] },
    { id: "justin-acts", q: "Does an enemy that comes in on my turn attack right away?", a: "No. It sits out the enemy turn that follows and acts on the one after.", also: ["do new enemies attack straight away", "just in enemy attack"] },
  ],
  "t:hesitate": [
    { id: "hesitate-next", q: "If I make an enemy hesitate, does it do that move next turn instead?", a: "No. That move is skipped, and it goes on with the one after.", also: ["does hesitate delay the attack"] },
    { id: "hesitate-all", q: "If I make an enemy hesitate, does he still get his Grit or Block?", a: "No. He loses the whole move: no hit, no Grit and no Block.", also: ["does he still get stronger when he hesitates", "does he still gain Block after a Bluff", "does he still power up when he hesitates"] },
    { id: "hesitate-quiet", q: "Is an enemy that Hesitates still about to attack?", a: `No. After a ${card("bluff")}, ${card("double_cross")} deals him its ${says("double_cross", "damage").base}, and ${card("telegraphed")} gives you no Block.`, also: ["bluff first and then double cross", "does a bluffed enemy count as about to attack", "bluff first and then size him up"] },
  ],
  "t:tell": [
    { id: "door-sign", q: "What does the door with a person and a number mean?", a: "Enemies are coming in, and the number is how many. The sign shows one turn before they come.", also: ["what is the door icon", "what does the little man by the door mean", "what is the door with a person and a 1"] },
  ],
  "t:wave": [
    { id: "wave-when", q: "How do I know when more enemies are coming?", a: "A sign with a door shows who is coming, one turn before they do. They may come sooner, with no sign, when you clear the room or a step calls them in.", also: ["when is the next wave", "when do more guys come in", "when do the next enemies come"] },
    { id: "wave-early", q: "What if I beat everyone before the next wave is due?", a: "It comes in at once, but it doesn't act that turn. If somebody is lying there who will get up again, it waits for its own turn.", also: ["clear the room early", "kill all before the wave"] },
    { id: "wave-end", q: "Do the enemies ever stop coming?", a: "In an ordinary case, yes. Beat every wave and the case closes. In a hard case or a boss's the last wave most often comes back, until you fill the steps or beat the one the case is about.", also: ["do enemies keep coming forever", "how many waves are there", "are the waves endless"] },
  ],
  "t:bystander": [{ id: "waiting-hit", q: "Can I hit the man waiting in the doorway?", a: "No. No card reaches him until his wave comes in. Somebody who is only in the picture, like the landlady, never comes in and can't be hit at all.", also: ["why can't I attack the dark figure", "can I hit the landlady", "can I hit them before they come in"] }],
  "t:scene": [{ id: "scene-them", q: "Does the fire or the water hurt the enemies too?", a: "No, nearly every room hits only you. At Sluice Gate Nine the water hits the Deep Shift and the Torpedoes as well.", also: ["does the flood hit them as well", "do enemies burn", "who does the room damage"] }],
  "t:rival": [
    { id: "rival-stop", q: "Can I stop the red track?", a: "Yes. Beat the enemy that fills it and it goes no further.", also: ["how do I stop the meter", "who fills the red track"] },
    { id: "rival-full", q: "Do I lose when the red track is full?", a: "No. What it says happens, once, and most cases go on after it. If it says the fight ends, the case closes and pays nothing, and your run goes on.", also: ["is the red track a timer", "does a full red track end the case"] },
    { id: "rival-what", q: "What can happen when the red track is full?", a: "An enemy comes in, a step asks for more, a later case changes, or the fight ends and pays nothing. Hover over the track, or hold it, to see which.", also: ["what happens when the bar fills up", "what happens when the meter fills", "what does a full meter do", "is a full red track bad", "what happens if the rival fills up"] },
  ],

  // ---- the people -------------------------------------------------------------------------------------------------------------
  "e:goon": [{ id: "goon-second", q: `Why does the second Goon hit for ${exposed(PUNCH)} when his punch is ${PUNCH}?`, a: `The first Goon's Grab puts ${GRAB.exposed} Exposed on you before the second one swings. Exposed makes a hit ${MORE} bigger, so ${PUNCH} becomes ${exposed(PUNCH)}.`, also: ["why did his number go up", "why does one goon hit harder than the other"] }],
  "e:mugger": [{ id: "mugger-grows", q: "Why does the Mugger hit harder every turn?", a: `Each time he swings he also gains ${SWING.grit} Grit, and each Grit adds 1 damage. He hits for ${SWING.hit}, then ${SWING.hit + SWING.grit}, then ${SWING.hit + 2 * SWING.grit}, and so on until you beat him.`, also: ["does the mugger get stronger", `what is the +${SWING.grit} beside the club`] }],
  "e:nightbird": [{ id: "nightbird-mack", q: "If I beat the one who calls the others in, do the others leave?", a: "No. The Mack the Nightbird whistled for stays and fights on. He never comes if you beat her before her first whistle.", also: ["kill the summoner first", "do the men he called go away when he is dead", "does the Mack leave if I beat the Nightbird"] }],
  "e:fingers_farrow": [{ id: "fingers-back", q: "Do I get back the cards Fingers took?", a: "Yes, all of them. Turn out his pockets and they come to your hand and cost nothing to play. When the case closes, any he still has are back in your deck.", also: ["are the cards Fingers took in my deck again afterwards", "how do I get my Gumshoe back"] }],
  "e:lester": [{ id: "lester-down", q: "What happens if I beat the driver?", a: `Nobody is driving, and the car crashes as each of your turns ends: ${CRASH} to everybody in it and to you, and your Block counts. The step becomes “${BRAKE}”.`, also: [`why did I take ${CRASH} damage in the car`, "why did we crash", "should the man at the wheel stay up"] }],
  "e:silk_dunphy": [{ id: "dunphy-spent", q: "Do the cards I spend count for Dunphy's number?", a: "No. Only the cards still in your hand as the turn ends count, by what they cost. A card that costs 0 adds nothing.", also: ["do cards in my slots count as cards in my hand", "does a 0-cost card count in the card game"] }],
  "e:victor": [{ id: "victor-block", q: "If Victor hugs me while I have Block, does the Block still stop any of it?", a: `Yes, but you lose more HP than with no Block at all. The Hug hits for ${hug(0)}, plus twice your Block. With ${GUARD} Block that is ${hug(GUARD)}, and you lose ${hug(GUARD) - GUARD}.`, also: ["bear hug with block", "should I have no block against the hug", "does block help against victor"] }],
  "e:big_sal": [{ id: "sal-goons", q: "If I beat the man he called, does he just call another one?", a: `Yes. ${everyTurn("big_sal")} Big Sal calls a Goon, if none is standing. Once you fill “${stepName("big_sals_back_office", "the_ledger")}” his Goons leave and he calls no more.`, also: ["does Big Sal keep bringing Goons", "will he summon again", "is it worth killing the Goon"] }],
  "e:professor": [{ id: "professor-half", q: "Why does the Professor take only half of my hits again?", a: `One of his Pickpockets is standing again, and while one is he takes half of every hit. ${everyTurn("professor")} he calls another, if none is there.`, also: ["why is my damage halved", "I beat his boys and he still takes half", "half damage on the professor"] }],
  "e:ragman": [
    { id: "ragman-how", q: "How do I beat the Ragman?", a: "Fill the steps before the last ones, and bring him down to 0 HP. The case closes as he falls, even if a step beside his is still empty.", also: ["any tips for the ragman", "ragman is too hard"] },
    { id: "interest-due", q: `What does “${INTEREST.first}” mean?`, a: `It counts the turns until the room starts to help the Ragman. Then he gains ${INTEREST.grit} Grit, and every turn after that 1 more than the turn before, even when he hesitates.`, also: ["what happens when the interest is due", "why does the Ragman hit harder the longer it takes", "what is the countdown in the Ragman's room", "does Bluff stop the interest", "how do I stop the interest"] },
  ],
  "e:mayor_hale": [{ id: "hale-water", q: "Why does the water hit harder every turn at the Mayor's gate?", a: `Each time Mayor Hale opens the gate he fills a box of the red track, and each box adds ${A_BOX} to the water's hit. Fill “${stepName("sluice_gate_nine", "close_it")}” and the water stops hitting you.`, also: ["how do I make the water go down", "how do I stop the flood", "why does the water do more damage now"] }],
  "e:the_man_at_the_gate": [{ id: "gate-card", q: "Is the card I give the man at the gate gone for good?", a: "Yes. When the case closes it is out of your deck for the rest of the run.", also: ["have I lost the card I paid at the gate", "do I lose the card on Hill Road", "he kept my dearest card"] }],
  "e:ezra_lott": [{ id: "tags-back", q: "Do I get my relics back after the Bailiff?", a: `Yes. A tag turns a relic off for this fight only. But the one he ties his ${LAST_TAG} tag on he takes with him for good, and then the case pays nothing.`, also: ["he put a tag on my relic, is it gone", "do tagged relics come back", "why does my relic not work"] }],
  "e:ashworth": [{ id: "ashworth-on", q: "I beat Ashworth. Why isn't it over?", a: `In the Ashworth House his fall doesn't end the case. You still have to fill “${stepName(HOUSE, "open_the_windows")}” and then “${stepName(HOUSE, "back_through_the_glass")}”, and the house goes on hitting you, harder every turn.`, also: ["Ashworth is dead but the case goes on", "what do I do after beating the last boss", "the last boss fell and the house still hits me"] }],
  "e:ashworths_reflection": [{ id: "reflection-beat", q: "If Ashworth's Reflection is already out, do I have to beat it?", a: "No. No step asks for it, so the case closes with it still standing. It doesn't leave when Ashworth falls.", also: ["do I need to kill the reflection", "second Ashworth came out of the mirror", "does the reflection leave when he falls"] }],

  // ---- the boss ---------------------------------------------------------------------------------------------------------------
  "t:boss": [
    { id: "boss-when", q: "When does the boss come?", a: `On day ${eco.daysPerAct}, the last day of each act.`, also: ["when is the boss", "what day is the boss", "how long until the boss", "how many days until the boss", "how many bosses are there"] },
    { id: "boss-how", q: "How do I beat a boss?", a: "Fill the steps before the last ones, and bring the boss down to 0 HP. When he is down for good the case closes, even if a step beside his is still empty. A case that goes on without him says so.", also: ["what do I need for a boss", "do I have to kill the boss", "if I beat the boss, do I still have to fill the other steps", "does the fight end when the boss dies", "boss is dead, what about the rest of the case"] },
    { id: "boss-early", q: "Can I hurt the boss before the step that asks for him is open?", a: "Yes, and the damage stays. You can even beat him early: the case then closes as soon as the steps before the last ones are filled.", also: ["does early damage on the boss count", "should I hit the Ragman right away", "what if I beat the boss before his step opens"] },
    { id: "boss-heal", q: "Do I get HP back after a boss?", a: `Yes, after the bosses of Acts 1 and 2. You get back all the HP you have lost, or ${HARD_BETWEEN} of it on Hard.`, also: ["do I heal after a boss", "does beating a boss heal me", "is my health full in the next act"] },
    { id: "boss-same", q: "Is the boss of an act the same every run?", a: "No. Act 1 ends with the Ragman or Captain Royce, and the later acts have several bosses too. The Ragman waits on the roofs if he was warned, or else in his vault if you found Sorkin's tickets, or else in his loft.", also: ["why did I get a different boss", "why was the Ragman on the roof this time", "is it always the Ragman at the end of Act 1"] },
    { id: "errand-man", q: "After a Crook's Errand, do I have to beat his man at the boss too?", a: "No. No step asks for him, so the case can close with him still standing.", also: ["who is the extra man in the boss fight", "what does crook's errand do to the boss", "must I beat the crook's man"] },
  ],

  // ---- the days and the leads -------------------------------------------------------------------------------------------------
  "t:hp": [
    { id: "hp-back", q: "How do I get HP back?", a: `Closing a case heals ${eco.healAfterCase.regular}, or ${eco.healAfterCase.hard} on Hard. Rest, on a day off, heals ${REST} of your full HP.`, also: ["how do I heal", "when do I heal", "how do I get health back", "where can I heal", "is there a way to heal"] },
  ],
  "t:day": [
    { id: "day-harder", q: "Do cases get harder if I wait?", a: `Yes. In Act 1 some have one man more from day ${MORE_MEN}, and in others everybody has ${HEAVIER.by} more HP from day ${HEAVIER.from}. In ${CASES_GROW.acts} their HP goes up day by day until day ${CASES_GROW.until}.`, also: ["why do Goons have more health now", "one of his men is in some of your cases, what does that mean", `why is there one more man from day ${MORE_MEN}`] },
    { id: "visitor-day", q: "Does answering somebody at the office use up my day?", a: "No. You answer him, and the day is still yours. Only an answer that says it costs a day takes one.", also: ["do visitors take a day", "does a visit cost a day", "do I lose my day to a visitor"] },
    { id: "visitor-again", q: "If I turn a visitor down, does he come back another day?", a: "No. Whoever comes in to talk makes that offer once in a run, whatever you answer. Only the ones who sell at your door can come again, and not before the next act.", also: ["can I say no now and yes later", "can I take his offer on another day", "will Rosa ask again"] },
    { id: "door-day", q: "Can I buy from the man at my door and still follow a lead today?", a: "Yes. Buying from him takes none of the day. He is gone tomorrow, whether you buy or not.", also: ["can I buy at the door and go out the same day", "who is the man at my office door"] },
  ],
  "t:off-duty": [
    { id: "off-locked", q: "Why is the shop locked today?", a: "You can't take a day off, so Rest, Study and the shop are shut. It is so before your first lead of an act, on the day after a day off, with none left, and on a day you must follow a lead.", also: ["why is the shop locked", "why is rest closed today", "what does the padlock mean", "why can't I rest"] },
    { id: "off-red", q: "Why is my number of days off red?", a: "Follow a lead today and you lose one of them. You can't take two in a row, so too few days are left to take them all.", also: ["do I lose a day off if I wait", "how many days off do I have left", "what are the dots beside the days"] },
    { id: "off-twice", q: "Can I take two days off in a row?", a: "No. You have to follow a lead in between.", also: ["rest twice", "study then rest"] },
    { id: "rest-leads", q: "If I rest, do my leads get a day older?", a: "Yes. A day off is a day like any other, so a lead on its last day goes cold if you take one.", also: ["do leads go cold while I rest", "does a day off use up a day on the leads", "will I lose a lead if I go to the shop"] },
  ],
  "t:lead": [
    { id: "lead-dots", q: "What is the number on a calendar leaf on a lead?", a: "The last day it is open. A lit leaf is today, a red ring means it has to be followed by that day.", also: ["what does the number under a lead mean", "what is the small calendar on a lead", "how long is a lead open"] },
    { id: "quiet-hit", q: "Can I hit people in a Quiet Job?", a: "Yes. A wound changes nothing, and neither does somebody who runs off. Beat one of them down to 0 HP and the job pays nothing.", also: ["can I hurt somebody in a Quiet Job", "does a Quiet Job still pay if somebody runs off"] },
    { id: "proof-where", q: "Where do I use the proof I found?", a: `In Act 3. In the case it opens with, “${stepName("the_civic_improvement_ball", "serve_the_papers")}” starts with 1 circle filled for each piece you have, up to ${PROOF}. If Lt. Strand comes to your door, what you tell him counts it too.`, also: ["what does Evidence do", "how much proof can I use", "what is evidence good for"] },
  ],
  "t:goes-cold": [
    { id: "cold-ignore", q: "What happens to a lead I don't follow?", a: "It goes cold after its last day and is gone. A wilted plant on its card means that it will come back harder, and a snowflake that a later case will change.", also: ["what happens if a lead is ignored", "is it bad to skip a lead", "what if I leave a lead alone"] },
    { id: "pushed-off", q: "A new lead pushed an old one off the map. Does it go cold?", a: "No. It is just gone. It doesn't come back harder, and no later case changes for it.", also: ["my lead disappeared before its last day", "what happens when the map is full", "fifth lead came and one is gone", "does the snowflake still count if the lead is pushed off"] },
  ],
  "t:vanishes": [
    { id: "just-gone", q: "What if a lead has no wilted plant and no snowflake?", a: "After its last day the lead is gone for good. Nothing else happens.", also: ["what happens to a lead with no mark", "does a lead just disappear", "is anything lost when a lead vanishes"] },
  ],
  "t:sours": [
    { id: "sour-look", q: "What does the wilted plant on a lead mean?", a: `After its last day the lead comes back harder, for ${SOUR_DAYS} more days, or ${SOUR_DAYS_HARD} on Hard. It still pays its money and its relic, but offers ${SOUR_FEWER} fewer cards.`, also: ["what is the dying flower", "what is the flowerpot on a lead", "what is the yellow sign on a lead"] },
    { id: "sour-follow", q: "Can I still follow a lead that has gone sour?", a: `Yes, for ${SOUR_DAYS} days, or ${SOUR_DAYS_HARD} on Hard. Its biggest step asks for 1 more symbol and its waves come a turn sooner.`, also: ["what does soured mean", "is a sour lead worth it"] },
  ],
  "t:consequence": [
    { id: "snowflake", q: "What does the snowflake on a lead mean?", a: "If you leave the lead until it goes cold, a later case changes. The lead says how.", also: ["what is the snowflake", "what is the star on the map", "what is the snow on a lead"] },
  ],

  // ---- what you get and keep --------------------------------------------------------------------------------------------------
  "t:card-reward": [
    { id: "card-none", q: "Why did I get no card after that case?", a: `Some leads pay no card, and a lead shows what it pays before you follow it. ${CASH.name} pays its money as you go in, and nothing more when the case closes.`, also: ["Cash Up Front gave me no card", "do all cases pay a card"] },
    { id: "card-choice", q: "How many cards can I choose from after a case?", a: `${eco.offerSize}, as a rule. You take one of them, or none.`, also: ["how many cards are offered", "how many cards do I get to pick from", "how many cards does a reward show"] },
  ],
  "t:fence": [
    { id: "shop-look", q: "If I only look in the shop, will it have the same things later?", a: "Yes. A look costs no day, and the goods stay the same for the rest of the act until you buy something.", also: ["can I look in the shop without spending a day", "does the shop have the same goods tomorrow"] },
    { id: "shop-sell", q: "Can I sell a card or a relic?", a: "No. The shop buys nothing from you. To be rid of a card, pay for a card removal.", also: ["can I sell a card", "can I sell a relic", "how do I sell cards", "can I get gold for a card"] },
  ],
  "t:favor": [
    { id: "favor-keeps", q: "Does a favor run out if I save it?", a: "No. It keeps until you use it, in the next case and in the next act too.", also: ["is Kid Donnelly gone if I don't use him in this case", "do I lose my favors when the act ends"] },
    { id: "favor-later", q: "Does somebody who owes me do more if I save him for a later act?", a: `Only two of them do. Kid Donnelly hits for ${inTurn(KID)} in Acts 1, 2 and 3, and Mr. Plumb takes away somebody with up to ${inTurn(PLUMB)} HP. The others do the same in every act.`, also: ["should I keep a favor for later", "does Kid Donnelly get stronger"] },
  ],
  "c:owed_captain_toomey": [{ id: "toomey-cost", q: "If Captain Toomey ends the fight, what do I lose?", a: `The lead and the day. You get no money, no card and no HP for the case, and your run goes on. In a boss case you can't ask ${card("owed_captain_toomey")}.`, also: ["what happens if I leave a case", "can I follow that lead again after Toomey", "does Toomey cost me the run"] }],
  "t:relic": [{ id: "ticket-back", q: "Do I get my relic back from Sorkin's ticket?", a: "No. The relic you leave with him is gone for the run. On Act 3's first morning the ticket gets you 1 of 3 boss relics instead.", also: ["does Sorkin give my relic back", "what does the pawn ticket at Sorkin's give me", "can I use the relic while it is pawned"] }],
  "c:sealed_letter": [{ id: "letter-gone", q: "If the shop takes out the Sealed Letter, do I still get the card?", a: "No. The letter has to be in your deck on Act 3's first morning. Without it nobody comes, and you get nothing for it.", also: ["does the letter still pay if I remove it", "lost the sealed letter before act 3"] }],
  "c:signed_statement": [{ id: "statement-gone", q: "If I get rid of a Signed Statement, does the last boss still ask for more?", a: `No. Only the ones still in your deck when the last boss's case starts count. Each makes its biggest step ask for ${PAPER} symbol more.`, also: ["how do I get rid of a signed statement", "does a statement I removed still count", "what does the paper I signed do"] }],
  "t:flag": [{ id: "casebook-number", q: "What is the red number on the casebook?", a: "How many lines in it are new since you last opened it. Open it and the number is gone.", also: ["what does the 5 on the folder mean", "do I have to read the casebook"] }],
  "t:profile": [
    { id: "save-run", q: "Is my run saved if I stop?", a: "Yes, after everything you do. CONTINUE on the title takes you back to it, in the same browser.", also: ["is my run saved", "is my game saved", "can I save and come back later", "can I close the game in the middle of a run", "where is my save"] },
    { id: "lose-keep", q: "What do I keep when I lose a run?", a: `Nothing you can play with. The next run starts as the first one did, with the same few cards, $${eco.startGold} and no relic.`, also: ["what happens when I die", "do I lose my deck when I die", "what happens if I lose", "what happens if I die", "when I die", "what if I lose", "I died", "game over", "do I start over when I die", "do I unlock anything when I lose"] },
  ],
  "t:hard": [
    { id: "hard-what", q: "What changes on Hard?", a: `Hard cases and bosses have more HP, and in Act 3 so has nearly everybody. Waves come a turn sooner and leads go cold a day sooner. From Act 2 on enemies hit harder and steps ask for more. You heal less, each act has ${eco.hard.elites} hard cases, and a Hangover starts in your deck.`, also: ["what is different on hard", "how much harder is hard mode", "is hard worth it"] },
    { id: "hard-last", q: "On Hard, why did he still hit me after I filled the last step?", a: "From Act 2 on, closing most ordinary cases on Hard doesn't stop a blow that is already shown. Whoever shows one lands it, and then the case closes.", also: ["I closed the case and still took damage", "I solved the case and he hit me anyway", "he swung after it was over"] },
    { id: "hard-last-die", q: "Can I die from a blow that lands as the case closes?", a: "Yes, on Hard. If it takes your last HP the run is lost, even with every step filled. Your Block stops it like any other hit.", also: ["can the last blow kill me", "do I lose if I hit 0 when I fill the last step", "does Block help against the last blow on Hard"] },
  ],
};
