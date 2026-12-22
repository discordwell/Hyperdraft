// The questions a player asks of Harrow, 1931 that a page's lines leave to be worked out, how one mechanic meets another
// most of all, each with its answer in one line (packages/wiki/src/registry.ts `Question`). They stand on the page that
// answers them, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, a case of the pack through the
//   real `step`, and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.
// - Every number is read from the pack (numbers.ts).

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { REST_HP, SOUR_DAYS, eco, floor, tune } from "./numbers.ts";

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- drinking -----------------------------------------------------------------------------------------------------------
  "t:drunk": [
    { id: "drunk-now", q: "Does a drink hurt me on the turn I take it?", a: "No. Your Drunk is read as your next turn starts, so a drink on the turn that ends the case costs you nothing.", also: ["when does drunk start to matter", "is drinking bad right away", "do I miss on the turn I drink"] },
    { id: "drunk-midturn", q: "Can a card I draw in the middle of my turn miss?", a: `No. Only the ${tune.draw} cards you draw as your turn starts can miss or lose their symbols.`, also: ["do extra draws miss", "does drawing more cards while drunk risk a miss"] },
    { id: "drunk-over", q: "Am I still drunk in the next case?", a: "No. Your Drunk goes back to 0 when a case ends.", also: ["does drunk carry over", "do I sober up between cases", "does drunk reset"] },
  ],
  "t:drink": [{ id: "drink-spent", q: "Do I get drunk if I spend a Drink card?", a: "No. Spending a card only uses its symbols. You get no Drunk, and none of what the card gives.", also: ["does clipping a drink add drunk", "spend a shot of rye"] }],
  "t:miss": [
    { id: "miss-rest", q: "If my Attack misses, does the rest of the card still happen?", a: "Yes. A miss takes away the damage and nothing else.", also: ["does a missed attack still apply statuses", "do effects happen on a miss"] },
    { id: "miss-spend", q: "Can I spend a card that is going to miss?", a: "Yes. Its symbols are as good as ever, so spending it wastes nothing.", also: ["what should I do with a card that misses", "use a missing card for symbols"] },
  ],
  "t:dead-symbols": [
    { id: "dead-play", q: "Can I still play a card that has lost its symbols?", a: "Yes. It does all of its text. You just can't spend it this turn.", also: ["is a card with no symbols useless"] },
  ],

  // ---- spending and the case ------------------------------------------------------------------------------------------------
  "t:spend": [
    { id: "spend-order", q: "Does the order I spend cards in matter?", a: "No. The symbols go wherever they finish the most steps, whichever card you picked first.", also: ["which card should I clip first", "does it matter which slot I use"] },
    { id: "spend-extra", q: "What happens to symbols that don't fit a step?", a: "They are lost. They are saved only when all that is left in the open steps is somebody to beat.", also: ["do extra symbols carry over to next turn", "are leftover symbols wasted", "do unused symbols stay"] },
  ],
  "t:both": [
    { id: "both-slot", q: "Does a card with Both take one of my spend slots?", a: "No. Play it and its symbols go on the case beside the cards in your slots.", also: ["does both count toward the spend limit"] },
    { id: "both-hunch", q: "Do the symbols of a card with Both count for Hunch?", a: "Yes. They count with the symbols of the cards you spend.", also: ["can both cards trigger hunch"] },
  ],
  "t:wild": [
    { id: "wild-hunch", q: "Does a wild count as a different symbol for Hunch?", a: "No. Only boot, lens, lips, key and book count.", also: ["can a wild card help hunch"] },
    { id: "wild-pair", q: "Does a wild pair with any card?", a: "Yes, with any card that shows a symbol. Junk shows none, so it never pairs.", also: ["what does a wild card pair with"] },
  ],
  "t:floor": [{ id: "floor-one", q: "Do I get the Floor's wild if I spend only one card that doesn't fit?", a: `No. Spend at least ${floor.minSpent}, unless your spend limit is 1. Then 1 is enough.`, also: ["one card that fits nothing", "floor with a single card"] }],
  "t:rewrite": [{ id: "rewrite-keeps", q: "Do I lose what I put on a step when it is rewritten?", a: "No. What is on it stays, up to what the new step asks for.", also: ["does a rewrite reset progress", "step changed do I start over"] }],
  "t:defeat": [
    { id: "defeat-early", q: "Does it count if I beat the enemy before the step opens?", a: "Yes. The step fills as soon as it opens.", also: ["kill him before the defeat step", "defeat step already dead"] },
  ],
  "t:optional-step": [{ id: "optional-press", q: "Do my symbols go to the optional step on their own?", a: "No. They go to the case unless you press the optional step first.", also: ["how do I fill the optional step", "why didn't the optional step fill"] }],
  "t:passed": [
    { id: "passed-pay", q: "Do I get less if I beat everyone and leave the steps?", a: "No. The case closes with the same gold and the same choice of a card.", also: ["is fighting worth less than solving", "can I ignore the case and fight"] },
    { id: "passed-elite", q: "Can I close an elite case just by fighting?", a: "Not in practice. Each time you clear the room its last wave comes back, so fill the steps.", also: ["can I kill everyone in an elite fight", "can I beat a boss by fighting"] },
  ],

  "t:hp": [
    { id: "hp-back", q: "How do I get HP back?", a: `Closing a case heals ${eco.healAfterCase.regular}. Rest, on a day off, heals up to ${REST_HP}.`, also: ["how do I heal", "when do I heal", "how do I get health back", "where can I heal", "is there a way to heal"] },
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
    { id: "first-turn", q: "Do enemies attack on the first turn of a case?", a: "No. The ones a case opens with wait a turn, so nobody hits you before turn 2. A fire or a flood waits too.", also: ["can I be hit on turn 1", "do I need to block on the first turn", "why didn't they attack", "is the first turn safe"] },
    { id: "dead-acts", q: "If I beat an enemy, does it still do what it showed?", a: "No. Only enemies still standing act.", also: ["does a dead enemy attack", "kill it before it attacks"] },
  ],
  "t:just-in": [{ id: "justin-acts", q: "Does an enemy that comes in on my turn attack right away?", a: "No. It sits out the enemy turn that follows and acts on the one after.", also: ["do new enemies attack straight away", "just in enemy attack"] }],
  "t:wave": [{ id: "wave-early", q: "What if I beat everyone before the next wave is due?", a: "It comes in at once, but it doesn't act that turn.", also: ["clear the room early", "kill all before the wave"] }],
  "t:flee": [{ id: "flee-counts", q: "Does an enemy that runs away count as beaten?", a: "Yes. A step that asks you to beat it fills, and the room counts as cleared if it was the last.", also: ["does fleeing count as defeated"] }],
  "t:hesitate": [{ id: "hesitate-next", q: "If I make an enemy hesitate, does it do that move next turn instead?", a: "No. That move is skipped, and it goes on with the one after.", also: ["does hesitate delay the attack"] }],
  "t:rival": [
    { id: "rival-stop", q: "Can I stop the red track?", a: "Yes. Beat the enemy that fills it and it goes no further.", also: ["how do I stop the meter", "who fills the red track"] },
    { id: "rival-full", q: "Do I lose when the red track is full?", a: "No. What it says happens, once, and the case goes on.", also: ["what happens when the meter fills", "is the red track a timer"] },
  ],

  // ---- the run --------------------------------------------------------------------------------------------------------------
  "t:off-duty": [{ id: "off-twice", q: "Can I take two days off in a row?", a: "No. You have to follow a lead in between.", also: ["rest twice", "study then rest", "why is rest closed today"] }],
  "t:sours": [{ id: "sour-follow", q: "Can I still follow a lead that has gone sour?", a: `Yes, for ${SOUR_DAYS} days. It is harder and pays its gold, but no card.`, also: ["what does soured mean", "is a sour lead worth it"] }],
};

