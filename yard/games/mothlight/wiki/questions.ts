// The questions a player asks of Mothlight that a page's lines leave to be worked out, how one rule meets another most of
// all, each with its answer in one line (packages/wiki/src/registry.ts `Question`). They stand on the page that answers
// them, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, a fight through the real `step`,
//   and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.
// - Every number is read from the pack, every name too. No answer says what is good to play.
// - None rests on a relic: the relics change with the lead's tuning, and terms.ts finds what they do from their data.

import { cardTextAt } from "../../../packages/core/src/index.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { WICK_TUNING } from "../mechanics/wick.ts";

const { carry, more } = WICK_TUNING;
const { energy } = game.content.economy;
const card = (key: string): string => game.content.cards[cardKey(key)]!.name;
const cost = (key: string): number => { const d = game.content.cards[cardKey(key)]!; return d.type === "junk" ? 0 : d.base.cost; };
/** The numbers in a card's words, in their order. */
const nums = (key: string): number[] => [...cardTextAt({ game, combat: null }, game.content.cards[cardKey(key)]!, 0).matchAll(/\d+/g)].map(Number);
const n = (key: string, i = 0): number => nums(key)[i]!;

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- the wick and energy ----------------------------------------------------------------------------------------------
  "t:wick": [
    { id: "wick-two", q: "Does the wick light if I end my turn with 2 energy?", a: `It takes exactly 1 energy. With 2 or more, or with 0, the wick stays dark and you gain no Flame.`, also: ["what if I end my turn with 2 energy", "what if I end my turn with 0 energy", "what happens if I end my turn with zero energy", "what happens if I end my turn with no energy", "does saving more energy give more Flame", "do I get Flame for ending on 0", "what happens if I save 2 energy"] },
    { id: "wick-keep", q: "Do I keep the energy I end my turn with?", a: `It is gone, and next turn you start with ${energy} again, unless a relic of yours keeps it. If it was exactly 1, the wick has lit.`, also: ["does the energy I save carry over", "do I still have the 1 energy next turn", "does unspent energy stay", "does leftover energy carry over", "do I keep my energy", "do I lose my energy at the end of the turn", "do I lose energy when I end my turn", "what happens to energy I don't use", "do I keep energy for the next turn", "can I save energy for the next turn"] },
  ],
  "t:wick-catches": [
    { id: "catch-end", q: "Does ending my turn with 1 energy count as coming to 1 energy?", a: "No. The wick lights then and gives you Flame. You come to 1 energy when your energy becomes 1 during your turn.", also: ["is coming to 1 energy the same as the wick lighting", "do I come to 1 energy at the end of my turn"] },
    { id: "catch-own", q: `Does ${card("spark")} count coming to 1 energy by its own cost?`, a: `Yes. If paying for it brings you to 1 energy, ${card("spark")} hits once more for it.`, also: ["does a card count the 1 energy it brings me to itself"] },
    { id: "catch-again", q: "Can I come to 1 energy more than once in a turn?", a: "Yes. Go down to 0, gain 1, and you have come to it once more.", also: ["can I come to 1 energy twice", "how often can I come to 1 energy in a turn"] },
  ],
  "t:energy": [
    { id: "energy-after", q: "Is “with 1 energy left” counted before or after I pay for the card?", a: `After. ${card("pilot")} costs ${cost("pilot")}, so you have 1 left if you play it with ${cost("pilot") + 1}.`, also: ["what does with 1 energy left mean", "when does a card check my energy", `how much energy do I need for ${card("pilot")} to give Flame`] },
  ],
  "t:spend-all-but-1": [
    { id: "spend-one", q: `Why can't I play ${card("pour")}?`, a: "It spends all but 1 energy, so you need 2 or more to play it.", also: [`can I play ${card("pour")} with 1 energy`, `why can't I play ${card("cupped")}`] },
  ],
  // ---- the lantern ------------------------------------------------------------------------------------------------------
  "t:lantern": [
    { id: "win-energy", q: "What energy counts when I win a fight?", a: "What you have left after paying for the card that beats the last foe. Win with 2 energy and a card that costs 1, and 1 is left: your lantern stays lit.", also: ["is my energy counted before or after the last card", "do I need 1 energy before or after I win", "when does the lantern check my energy"] },
    { id: "win-bleed", q: "What if the last foe bleeds out after my turn?", a: "Then the energy you ended that turn with counts. If it was exactly 1, your lantern stays lit.", also: ["does the lantern stay lit if a foe dies of Bleeding", "what if the last foe dies on its own turn", "what if Bleeding wins the fight"] },
    { id: "win-miss", q: "Why did my lantern go out?", a: `It goes out when you win a fight with more than 1 energy left, or with none, however many lights were in it. Each light heals you ${WICK_TUNING.warm} as it goes. The next win with exactly 1 starts again from one light. As you set out it is dark too.`, also: ["what happens if I win with 2 energy", "what happens to my lights if I win with 0 energy", "do I lose all my lights if I win with 2 energy", "why is my lantern dark", "why did I lose my lights", "why don't I start with Flame any more"] },
    { id: "win-heals", q: "Why did winning heal me?", a: `Your lantern went out, and each light in it healed you ${WICK_TUNING.warm}. Win with exactly 1 energy left to keep the lights instead. A lantern that a card or a stop puts out heals nothing.`, also: ["how do I heal after a fight", "is it ever good to let my lantern go out", "what do my lights heal", "should I keep my lights or let them go out"] },
    { id: "beacon-takes", q: "Why has my lantern one light after a beacon?", a: `The beacon took the others, and gave you 2 max health for each light, the one from that win too. One stays lit for the next act. Win at the beacon on any other energy and they all go out, and heal you ${WICK_TUNING.warm} each.`, also: ["what happens to my lights at a beacon", "where did my lights go after the boss", "does my lantern stay lit after a boss", "do I keep my Flame in the next act"] },
    { id: "foes-dark", q: "Why does a foe start with Flame?", a: "Your lantern is dark. From Act 2 on every foe then starts with Flame. Win with exactly 1 energy left, and the next foes start without.", also: ["why do foes have Flame already", "why does the enemy start with Flame", "what happens when my lantern is dark", "how do I stop foes from starting with Flame"] },
    { id: "hand-dark", q: "Why is my first hand a card short?", a: "Your lantern is dark. From Act 2 on that costs a card of the first hand of each fight. Win with exactly 1 energy left, and the next first hand is whole.", also: ["why do I start with 4 cards", "why did I draw fewer cards on turn 1", "why is my first hand smaller", "what does the dark cost me"] },
    { id: "cover-dark", q: `Does ${card("cover")} light a dark lantern?`, a: "No. It keeps the lights you have, and a dark lantern has none. Upgraded, it adds a light, so that lights a dark one too.", also: [`can ${card("cover")} light my lantern`, `does ${card("cover")} add a light`] },
  ],
  "t:light": [
    { id: "lights-flame", q: "If a card puts out my lights, do I lose the Flame they gave me?", a: "No. You keep all your Flame for this fight. The lights are gone from your lantern.", also: [`do I lose Flame when I play ${card("ends")}`, `do I lose Flame with ${card("furnace")}`, "does putting out a light take my Flame"] },
  ],
  "t:cove": [
    { id: "rest-lantern", q: "Does resting put my lantern out?", a: "No. Your lantern is as it was when you sail on.", also: ["do I lose my lights if I rest", "does my lantern go out at a cove"] },
  ],
  // ---- damage and Block --------------------------------------------------------------------------------------------------
  "t:grit": [
    { id: "flame-block", q: `Does Flame add to ${card("jetty")}, which deals damage equal to my Block?`, a: "Yes. It deals your Block and your Flame together.", also: ["does Flame add to damage equal to my Block", `does Flame work with ${card("jetty")}`] },
    { id: "flame-power", q: "Does Flame make my Powers hit harder?", a: "No. A Power deals the number it says.", also: ["does Flame add to Power damage", `does Flame work with ${card("pilotlight")}`] },
    { id: "flame-bleed", q: "Does Flame make Bleeding do more?", a: "No. 4 Bleeding takes 4 health, and neither Flame nor Exposed changes that.", also: ["does Flame work with Bleeding", "does Flame add to Bleeding", "does Exposed make Bleeding do more", "does Exposed work with Bleeding"] },
    { id: "flame-next", q: "Does Flame I gain later add to damage already set for next turn?", a: "Yes. What counts is the Flame you have when the damage lands, so the wick's Flame this turn is in it.", also: ["does Flame add to next turn's damage", "does Flame count for damage next turn", `does Flame work with ${card("ripples")}`] },
    { id: "flame-own", q: `Does the Flame ${card("pilot")} gives add to its own hit?`, a: "No. A card does what it says in order, and the hit comes first.", also: ["does a card use the Flame it gives"] },
    { id: "flame-gone", q: "What happens to my Flame after the fight?", a: `It lasts for the whole fight and is gone after it. The next one starts with ${carry} Flame if your lantern is lit, and ${more} more for each light after the first.`, also: ["how long does Flame last", "does Flame wear off", "do I keep my Flame after a fight", "does Flame carry over to the next fight", "what happens to my Flame when I win"] },
  ],
  "t:block": [
    { id: "block-own", q: `Does ${card("jetty")} count the Block it gives?`, a: `Yes. The Block comes first, so with none before it you have ${n("jetty")}, and it deals ${n("jetty")}.`, also: ["does a card count the Block it gives itself"] },
    { id: "block-kept", q: `Do I lose my Block when ${card("shellback")} or ${card("wall")} deals damage with it?`, a: `No. They count your Block and leave it. ${card("breakers")} takes it all.`, also: ["does dealing damage equal to my Block use it up", `does ${card("wall")} use up my Block`] },
    { id: "block-next", q: "How do I keep Block for my next turn?", a: `Block clears as your next turn starts. ${card("raft")} and ${card("still")} keep it for that turn.`, also: ["does Block carry over to the next turn", "do I keep my Block", "does Block stay", "how do I keep my Block", "why did my Block disappear", "where did my Block go"] },
  ],
  "t:end-of-turn": [
    { id: "end-anchor", q: `Does the Block ${card("anchor")} gives when the wick lights come before the foes hit?`, a: "Yes. The wick lights as you end your turn, and the foes act after it.", also: ["does the wick light before the foes attack", `is ${card("anchor")} in time for the attack`] },
    { id: "end-order", q: "In which order do the foes act?", a: "From left to right, after you end your turn. Each one bleeds first, then makes the move it shows.", also: ["in which order do enemies attack", "which enemy attacks first", "which foe goes first", "in what order do foes attack", "when do foes bleed"] },
  ],
  // ---- burning ----------------------------------------------------------------------------------------------------------
  "t:burn": [
    { id: "burn-boat", q: `If I play ${card("boat")}, do I draw its ${n("boat", 1)} cards?`, a: `No. Played, it gives ${n("boat")} Block and goes to the discard pile. The cards come when something burns it.`, also: [`does playing ${card("boat")} burn it`, "does when this burns happen when I play the card"] },
    { id: "burn-soot", q: "Does burning Soot in a fight take it out of my deck?", a: "No. It is out of that fight, and back in your deck for the next. A shop can't take it out.", also: ["can I remove Soot", "can I get rid of Soot", "is Soot gone if I burn it"] },
    { id: "burn-back", q: "Do burned cards come back after the fight?", a: `Yes. A card burned in a fight is in your deck again for the next one. A card burned at a shop is gone for good. ${card("elmo")} comes back within the fight, with the next turn.`, also: ["do burned cards come back", "do I get burned cards back", "do I get my burned cards back after a fight", "are burned cards back next fight"] },
    { id: "burn-power", q: `Do Powers burn when I play them under ${card("boats")}?`, a: "No. They cost nothing like the rest, and stay in play.", also: [`does ${card("boats")} burn my Powers`, "can a Power burn when I play it"] },
  ],
  // ---- marks --------------------------------------------------------------------------------------------------------------
  "t:mark": [
    { id: "mark-twice", q: `Does ${card("salt")} set off ${card("shoal")} twice?`, a: "No. A card marks a foe once for each kind of mark, and both parts are Bleeding.", also: ["does putting on the same mark twice count twice"] },
    { id: "mark-own", q: `Does ${card("buoy")} count the marks it puts on?`, a: "Yes. It puts them on first and counts after, so its Exposed and its Bleeding each draw a card.", also: ["does a card count its own marks"] },
  ],
  "t:exposed": [
    { id: "exposed-long", q: "How long does Exposed last on a foe?", a: "One Exposed lasts this turn and your next. Each one more lasts a turn longer.", also: ["how long does Exposed last", "how many turns does Exposed last", "when does Exposed wear off"] },
    { id: "exposed-shaken", q: "What is the difference between Exposed and Shaken?", a: "Exposed is about the damage taken: a foe with it takes half as much again. Shaken is about the damage dealt: a foe with it deals a third less.", also: ["what is the difference between Shaken and Exposed", "is Exposed the same as Shaken"] },
  ],
  "t:loses-its-move": [
    { id: "lost-marks", q: "If a foe loses its move, do the marks on it still wear off?", a: "Yes. It bleeds, and its Exposed and Shaken drop, as if it had moved.", also: ["does a foe still bleed if it loses its move", "does a foe that can't move still bleed"] },
  ],
  "t:power": [
    { id: "power-twice", q: "Can I play the same Power twice?", a: "Yes. Both stay in play, and each does all it says.", also: ["do Powers stack", "can I have two of the same Power", "do two of the same Power work together"] },
  ],
  // ---- cost, staying, twice, later ----------------------------------------------------------------------------------------
  "t:stays": [
    { id: "stays-cost", q: `Is ${card("groundswell")} still cheaper after I play it?`, a: `No. It costs ${cost("groundswell")} again. The turns it stayed are counted from 0 when it comes back to your hand.`, also: ["does a card keep the turns it stayed", `does ${card("swell")} keep its damage`] },
    { id: "stays-firefly", q: `Does ${card("still")} keep my Fireflies?`, a: "No. A Firefly is gone when your turn ends, whatever keeps the rest of your hand.", also: ["can I keep a Firefly for next turn", "do Fireflies stay in my hand"] },
  ],
  "t:costs-nothing": [
    { id: "free-made", q: `Does a card that ${card("boats")} makes free set off ${card("dance")}?`, a: "Yes. What counts is that you paid 0 for it, whatever number is printed on it.", also: ["does a discounted card count as costing nothing", "does a card brought down to 0 cost nothing"] },
    { id: "free-spend", q: `Does ${card("pour")} count as a card that costs nothing?`, a: "Yes. Its cost is 0. The energy it spends is part of what it does.", also: ["does a card that spends all but 1 energy cost nothing", `does ${card("cupped")} set off ${card("dance")}`] },
  ],
  "t:next-turn": [
    { id: "later-block", q: "Does Block I set for next turn clear as that turn starts?", a: "No. Your old Block clears first, and the new Block comes after.", also: ["is next turn's Block lost", `does the Block of ${card("mooring")} clear before I can use it`] },
  ],
  "t:happens-twice": [
    { id: "twice-own", q: `If ${card("jetty")} happens twice, does the second time count the Block from the first?`, a: `Yes. The card starts again from where it left off: with no Block before, it deals ${n("jetty")} and then ${2 * n("jetty")}.`, also: ["does the second time count what the first time did"] },
  ],
};
