// The questions a player asks of Harrow, 1931 that a page's lines leave to be worked out, how one mechanic meets another
// most of all, each with its answer in one line (packages/wiki/src/registry.ts `Question`). They stand on the page that
// answers them, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, a case of the pack through the
//   real `step`, and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
//   One about a sign on the screen or about the save is proved in the client (its test/shared/wiki-signs.test.ts).
// - `also` are other ways to say the question. Nothing shows them.
// - Every number is read from the pack (numbers.ts).

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { DEAD_FROM, HARD_BETWEEN, HARD_HP, MISS_FROM, REST_HP, SOUR_DAYS, eco, floor, tune } from "./numbers.ts";

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- drinking -----------------------------------------------------------------------------------------------------------
  "t:drunk": [
    { id: "drunk-now", q: "Does a drink hurt me on the turn I take it?", a: "No. Your Drunk is read as your next turn starts, so a drink on the turn that ends the case costs you nothing.", also: ["when does drunk start to matter", "is drinking bad right away", "do I miss on the turn I drink"] },
    { id: "drunk-midturn", q: "Can a card I draw in the middle of my turn miss?", a: `No. Only the ${tune.draw} cards you draw as your turn starts can miss or lose their symbols.`, also: ["do extra draws miss", "does drawing more cards while drunk risk a miss"] },
    { id: "drunk-over", q: "Am I still drunk in the next case?", a: "No. Your Drunk goes back to 0 when a case ends.", also: ["does drunk carry over", "do I sober up between cases", "does drunk reset"] },
    { id: "drunk-sober", q: "How do I sober up?", a: "Your Drunk drops by 1 each turn, and goes back to 0 when the case ends. Black Coffee clears it at once. Forty Winks takes 2 off when you spend it.", also: ["how do I get rid of Drunk", "can I stop being drunk", "how do I lose drunk"] },
  ],
  "t:drink": [{ id: "drink-spent", q: "Do I get drunk if I spend a Drink card?", a: "No. Spending a card only uses its symbols. You get no Drunk, and none of what the card gives.", also: ["does clipping a drink add drunk", "spend a shot of rye"] }],
  "t:miss": [
    { id: "miss-rest", q: "If my Attack misses, does the rest of the card still happen?", a: "Yes. A miss takes away the damage and nothing else.", also: ["does a missed attack still apply statuses", "do effects happen on a miss"] },
    { id: "miss-spend", q: "Can I spend a card that is going to miss?", a: "Yes. Its symbols are as good as ever, so spending it wastes nothing.", also: ["what should I do with a card that misses", "use a missing card for symbols"] },
    { id: "miss-why", q: "Why does my Attack say Miss?", a: `You had ${MISS_FROM} Drunk or more as your turn started. The more you have, the likelier each Attack you draw is to miss.`, also: ["why do my attacks keep missing", "why does my attack do no damage", "why did my card miss"] },
  ],
  "t:dead-symbols": [
    { id: "dead-play", q: "Can I still play a card that has lost its symbols?", a: "Yes. It does all of its text. You just can't spend it this turn.", also: ["is a card with no symbols useless"] },
    { id: "dead-why", q: "Why did my card lose its symbols?", a: `You are Drunk. From ${DEAD_FROM} Drunk, a card you draw as your turn starts may lose them. You can still play it, but you can't spend it this turn.`, also: ["why is the bottom of my card empty", "why are my symbols crossed out"] },
  ],

  // ---- spending and the case ------------------------------------------------------------------------------------------------
  "t:spend": [
    { id: "spend-how", q: "How do I use a card's symbols?", a: "Spend the card: drag it into a slot instead of playing it. Its symbols go on the case when you end your turn.", also: ["how do I put a symbol on the case", "do I throw a card away for its symbol", "how do I solve a step with a card", "how do I discard a card to use its symbol"] },
    { id: "spend-order", q: "Does the order I spend cards in matter?", a: "No. The symbols go wherever they finish the most steps, whichever card you picked first.", also: ["which card should I clip first", "does it matter which slot I use"] },
    { id: "spend-extra", q: "What happens to symbols that don't fit a step?", a: "They are lost. They are saved only when all that is left in the open steps is somebody to beat.", also: ["do extra symbols carry over to next turn", "are leftover symbols wasted", "do unused symbols stay"] },
  ],
  "t:step": [
    { id: "step-why-not", q: "Why didn't my card fill the step?", a: "Playing a card puts nothing on the case, unless it says Fill or has Both. Spend it instead. The step has to be open, and ask for that symbol.", also: ["why didn't my symbol count", "why did my symbol do nothing", "why did nothing go on the case", "my symbols did not go on the step", "why is the step still empty"] },
    { id: "step-two", q: "Can one card fill two circles?", a: "Yes. Each symbol on a card fills one circle, on one step or on two that are open together.", also: ["can one card fill two circles at once", "does a card with two symbols count twice", "how many circles does a card fill"] },
  ],
  "t:case": [
    { id: "close-standing", q: "What happens to enemies still standing when the case closes?", a: "They do nothing more. The pay is the same as if you had beaten them, unless the case says it pays by how it ends.", also: ["what happens to the other monsters when the case closes", "do leftover enemies matter when I close the case", "do I have to finish off the rest"] },
  ],
  "t:both": [
    { id: "both-slot", q: "Does a card with Both take one of my spend slots?", a: "No. Play it and its symbols go on the case beside the cards in your slots.", also: ["does both count toward the spend limit"] },
    { id: "both-hunch", q: "Do the symbols of a card with Both count for Hunch?", a: "Yes. They count with the symbols of the cards you spend.", also: ["can both cards trigger hunch"] },
  ],
  "t:wild": [
    { id: "wild-hunch", q: "Does a wild count as a different symbol for Hunch?", a: "No. Only boot, lens, lips, key and book count.", also: ["can a wild card help hunch"] },
    { id: "wild-pair", q: "Does a wild pair with any card?", a: "Yes, with any card that shows a symbol. Junk shows none, so it never pairs.", also: ["what does a wild card pair with"] },
    { id: "wild-look", q: "What is the diamond symbol on a card?", a: "A wild. It counts as any one of the five symbols.", also: ["what is the diamond on my card", "what does the diamond mean", "what is the symbol with four points"] },
    { id: "wild-extra", q: "Why did I get an extra wild?", a: `You get ${tune.hunch.wilds} when the cards you spend show ${tune.hunch.threshold} different symbols, and ${tune.hunch.allFive} for all five. You get ${floor.wilds} when you spend ${floor.minSpent} or more cards and none fits. Some relics give one too.`, also: ["where do free wilds come from", "why was a wild added to my case", "where did an extra wild come from"] },
  ],
  "t:floor": [{ id: "floor-one", q: "Do I get a wild if I spend only one card that doesn't fit?", a: `No. Spend at least ${floor.minSpent}, unless your spend limit is 1. Then 1 is enough.`, also: ["one card that fits nothing", "bad hand with a single card"] }],
  "t:rewrite": [{ id: "rewrite-keeps", q: "Do I lose what I put on a step when it is rewritten?", a: "No. What is on it stays, up to what the new step asks for.", also: ["does a rewrite reset progress", "step changed do I start over"] }],
  "t:defeat": [
    { id: "defeat-early", q: "Does it count if I beat the enemy before the step opens?", a: "Yes. The step fills as soon as it opens.", also: ["kill him before the defeat step", "defeat step already dead"] },
  ],
  "t:optional-step": [{ id: "optional-press", q: "Do my symbols go to the optional step on their own?", a: "No. They go to the case unless you press the optional step first.", also: ["how do I fill the optional step", "why didn't the optional step fill"] }],
  "t:passed": [
    { id: "passed-pay", q: "Do I get less if I beat everyone and leave the steps?", a: "No. The case closes with the same money and the same choice of a card.", also: ["is fighting worth less than solving", "can I ignore the case and fight"] },
    { id: "passed-elite", q: "Can I close an elite case just by fighting?", a: "Often, once its last steps are open. Beat the one the case is about for good, and it closes. He may get up once first. A case that goes on without him says so.", also: ["can I kill everyone in an elite fight", "can I beat a boss by fighting"] },
    { id: "need-everyone", q: "Do I have to beat everyone?", a: "No. A case closes when its last step fills, even with enemies still standing.", also: ["must I kill all the enemies", "can I win without killing anybody"] },
  ],

  "t:hp": [
    { id: "hp-back", q: "How do I get HP back?", a: `Closing a case heals ${eco.healAfterCase.regular}, or ${eco.healAfterCase.hard} on Hard. Rest, on a day off, heals up to ${REST_HP}.`, also: ["how do I heal", "when do I heal", "how do I get health back", "where can I heal", "is there a way to heal"] },
  ],

  // ---- the cards ------------------------------------------------------------------------------------------------------------
  "t:paired": [
    { id: "paired-neighbour", q: "Does a card stop being Paired if I play the one next to it?", a: "No. It stays Paired until it leaves your hand.", also: ["do I have to play paired cards together", "break a pair"] },
    { id: "paired-across", q: "Do cards pair across a card that sits between them?", a: "No. Only the card just to the left of the one you draw counts.", also: ["pair with a card further away"] },
  ],
  "t:draw": [{ id: "draw-full", q: "What happens if I draw with a full hand?", a: `Nothing is lost. At ${eco.handCap} cards you stop drawing, and the next card stays on top of your draw pile.`, also: ["hand limit", "do I burn cards with a full hand"] }],
  "t:pocket": [{ id: "pocket-draw", q: "Do I draw fewer cards if I kept a Pocket card?", a: `No. You still draw ${tune.draw}, until your hand holds ${eco.handCap}.`, also: ["does keeping a card cost me a draw"] }],
  "t:exhaust": [{ id: "exhaust-back", q: "Do I get Exhausted cards back?", a: "Yes. They are in your deck again for the next case.", also: ["is an exhausted card gone for good", "does exhaust remove a card forever"] }],
  "t:habit": [{ id: "habit-next", q: "Do my Habits stay in play for the next case?", a: "No. They go back into your deck when a case ends, and you have to play them again.", also: ["does a habit last the whole run", "are habits permanent"] }],
  "t:energy": [{ id: "energy-save", q: "Can I save energy for the next turn?", a: `No. What you don't use is lost, and each turn starts with ${eco.energy}. A few relics change that, and say so.`, also: ["does energy carry over", "keep energy"] }],

  // ---- the fight ------------------------------------------------------------------------------------------------------------
  "t:block": [
    { id: "block-fire", q: "Does Block stop fire?", a: "Yes. Block stops all damage from the Scene as it stops an enemy's hit.", also: ["does block work on the room", "does block stop water", "does block stop smoke"] },
    { id: "dodge", q: "Can I dodge a hit?", a: "No. Block takes the damage, and an enemy you beat before it acts never hits you.", also: ["how do I avoid damage", "is there a way to evade"] },
  ],
  "t:bleeding": [
    { id: "bleeding-block", q: "Does Block stop Bleeding?", a: "No. The HP is lost past any Block.", also: ["can a shielded enemy bleed"] },
    { id: "bleeding-kill", q: "Can Bleeding beat an enemy before it acts?", a: "Yes. An enemy bleeds first, and one that falls to 0 HP does nothing.", also: ["does bleeding kill before the attack", "when does an enemy bleed"] },
  ],
  "t:grit": [{ id: "grit-skill", q: "Does Grit add to damage from a relic?", a: "No. Grit adds only to the hits of an attack. A relic, a Habit or a Skill deals what it says.", also: ["does strength boost skills", "does grit boost habits", "does grit work on every damage"] }],
  "t:exposed": [
    { id: "exposed-one", q: "Is 1 Exposed on an enemy gone before my next turn?", a: "No. An enemy you make Exposed skips the first drop, so 1 lasts through your next turn as well.", also: ["how long does exposed last", "is one exposed enough"] },
  ],
  "t:enemy-turn": [
    { id: "first-turn", q: "Do enemies attack on the first turn of a case?", a: "No. The ones a case opens with wait a turn, so nobody hits you before turn 2. A fire or a flood waits too.", also: ["can I be hit on turn 1", "do I need to block on the first turn", "why didn't they attack", "is the first turn safe", "do enemies attack on the first turn", "do enemies attack on turn 1"] },
    { id: "dead-acts", q: "If I beat an enemy, does it still do what it showed?", a: "No. Only enemies still standing act.", also: ["does a dead enemy attack", "kill it before it attacks"] },
    { id: "stop-attack", q: "How do I stop an enemy from attacking?", a: "Beat it first, or make it hesitate with a card such as Bluff. Some enemies also show, beside their move, what they take to sit a turn out.", also: ["can I cancel an attack", "how do I make an enemy skip its turn", "can I stun an enemy", "how do I stop an attack"] },
  ],
  "t:intent": [
    { id: "intent-more", q: "Why did an enemy hit me for more than it showed?", a: "The number is what each hit takes, so 2×8 is 16. Other enemies, the Scene and Bleeding take HP too. The number by the broken heart adds up every hit after your Block, but not Bleeding.", also: ["why did he hit me for more than it said", "why did I take more damage than the number", "the attack did more than it showed"] },
  ],
  "t:just-in": [{ id: "justin-acts", q: "Does an enemy that comes in on my turn attack right away?", a: "No. It sits out the enemy turn that follows and acts on the one after.", also: ["do new enemies attack straight away", "just in enemy attack"] }],
  "t:tell": [
    { id: "door-sign", q: "What does the door with a person and a number mean?", a: "Enemies are coming in, and the number is how many. The sign shows one turn before they come.", also: ["what is the door icon", "what does the little man by the door mean", "what is the door with a person and a 1"] },
  ],
  "t:wave": [
    { id: "wave-early", q: "What if I beat everyone before the next wave is due?", a: "It comes in at once, but it doesn't act that turn.", also: ["clear the room early", "kill all before the wave"] },
    { id: "wave-when", q: "How do I know when more enemies are coming?", a: "A sign with a door shows who is coming, one turn before they do. Beat everyone first and they come in at once.", also: ["when is the next wave", "when do more guys come in", "when do the next enemies come"] },
    { id: "wave-end", q: "Do the enemies ever stop coming?", a: "In an ordinary case, yes. Beat every wave and the case closes. In an elite or a boss case the last wave most often comes back, until you fill the steps or beat the one the case is about.", also: ["do enemies keep coming forever", "how many waves are there", "are the waves endless"] },
  ],
  "t:flee": [
    { id: "flee-counts", q: "Does an enemy that runs away count as beaten?", a: "Yes. A step that asks you to beat it fills, and the room counts as cleared if it was the last.", also: ["does fleeing count as defeated"] },
    { id: "flee-pay", q: "Do I miss out if an enemy runs away?", a: "No. Beating an enemy pays nothing by itself, and one that runs away counts as beaten.", also: ["do I lose gold when somebody leaves", "an enemy ran off, is that bad", "does an enemy who ran away cost me money"] },
  ],
  "t:hesitate": [{ id: "hesitate-next", q: "If I make an enemy hesitate, does it do that move next turn instead?", a: "No. That move is skipped, and it goes on with the one after.", also: ["does hesitate delay the attack"] }],
  "t:rival": [
    { id: "rival-stop", q: "Can I stop the red track?", a: "Yes. Beat the enemy that fills it and it goes no further.", also: ["how do I stop the meter", "who fills the red track"] },
    { id: "rival-full", q: "Do I lose when the red track is full?", a: "No. What it says happens, once, and most cases go on after it. If it says the fight ends, the case closes and pays nothing, and your run goes on.", also: ["is the red track a timer", "does a full red track end the case"] },
    { id: "rival-what", q: "What can happen when the red track is full?", a: "An enemy comes in, a step asks for more, a later case changes, or the fight ends and pays nothing. Hover over the track, or hold it, to see which.", also: ["what happens when the meter fills", "what does a full meter do", "is a full red track bad", "what happens if the rival fills up"] },
  ],

  // ---- the run --------------------------------------------------------------------------------------------------------------
  "t:off-duty": [
    { id: "off-twice", q: "Can I take two days off in a row?", a: "No. You have to follow a lead in between.", also: ["rest twice", "study then rest"] },
    { id: "off-locked", q: "Why is the shop locked today?", a: "You can't take a day off, so Rest, Study and the shop are shut. It is so before your first lead of an act, on the day after a day off, with none left, and on a day you must follow a lead.", also: ["why is the shop locked", "why is rest closed today", "what does the padlock mean", "why can't I rest"] },
  ],
  "t:lead": [
    { id: "lead-dots", q: "What is the number on a calendar leaf on a lead?", a: "The last day it is open. A lit leaf is today, a red ring means it has to be followed by that day.", also: ["what does the number under a lead mean", "what is the small calendar on a lead", "how long is a lead open"] },
  ],
  "t:goes-cold": [
    { id: "cold-ignore", q: "What happens to a lead I don't follow?", a: "It goes cold after its last day and is gone. A lemon on its card means that it will come back harder, and a snowflake that a later case will change.", also: ["what happens if a lead is ignored", "is it bad to skip a lead", "what if I leave a lead alone"] },
  ],
  "t:vanishes": [
    { id: "just-gone", q: "What if a lead has no lemon and no snowflake?", a: "After its last day the lead is gone for good. Nothing else happens.", also: ["what happens to a lead with no mark", "does a lead just disappear", "is anything lost when a lead vanishes"] },
  ],
  "t:sours": [
    { id: "sour-follow", q: "Can I still follow a lead that has gone sour?", a: `Yes, for ${SOUR_DAYS} days. It is harder and pays its money, but no card.`, also: ["what does soured mean", "is a sour lead worth it"] },
    { id: "lemon", q: "What does the lemon on a lead mean?", a: `After its last day the lead comes back harder, for ${SOUR_DAYS} more days, and pays no card.`, also: ["what is the lemon", "what is the yellow fruit on a lead"] },
  ],
  "t:consequence": [
    { id: "snowflake", q: "What does the snowflake on a lead mean?", a: "If you leave the lead until it goes cold, a later case changes. The lead says how.", also: ["what is the snowflake", "what is the star on the map", "what is the snow on a lead"] },
  ],
  "t:boss": [
    { id: "boss-how", q: "How do I beat a boss?", a: "Fill every step of the case. That takes symbols, and one step needs the boss brought down to 0 HP.", also: ["what do I need for a boss", "do I have to kill the boss"] },
    { id: "boss-heal", q: "Do I get HP back after a boss?", a: `Yes, after the bosses of Acts 1 and 2. You get back all the HP you have lost, or ${HARD_BETWEEN} of it on Hard.`, also: ["do I heal after a boss", "does beating a boss heal me", "is my health full in the next act"] },
  ],
  "e:ragman": [
    { id: "ragman-how", q: "How do I beat the Ragman?", a: "Bring him down to 0 HP, and fill the other steps of the case. It takes both.", also: ["any tips for the ragman", "ragman is too hard"] },
  ],
  "c:bruise": [
    { id: "bruise-gone", q: "How do I get rid of a Bruise?", a: "It leaves your deck by itself when the case ends. You never have to pay the shop for it.", also: ["does a bruise stay in my deck", "can the shop take out a bruise"] },
  ],
  "t:fence": [
    { id: "shop-sell", q: "Can I sell a card or a relic?", a: "No. The shop buys nothing from you. To be rid of a card, pay for a card removal.", also: ["can I sell a card", "can I sell a relic", "how do I sell cards", "can I get gold for a card"] },
  ],
  "t:hard": [
    { id: "hard-what", q: "What changes on Hard?", a: `Elites and bosses have ${HARD_HP} more HP, waves come a turn sooner and leads go cold a day sooner. You heal less, each act has ${eco.hard.elites} elites, and a Hangover starts in your deck.`, also: ["what is different on hard", "how much harder is hard mode", "is hard worth it"] },
  ],
  "t:profile": [
    { id: "save-run", q: "Is my run saved if I stop?", a: "Yes, after everything you do. CONTINUE on the title takes you back to it, in the same browser.", also: ["is my run saved", "is my game saved", "can I save and come back later", "can I close the game in the middle of a run", "where is my save"] },
  ],
};

