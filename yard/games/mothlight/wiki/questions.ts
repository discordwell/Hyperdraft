// The questions a player asks of Mothlight that a page's lines leave to be worked out, how one rule meets another most of
// all, each with its answer in one line (packages/wiki/src/registry.ts `Question`). They stand on the page that answers
// them, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, a fight through the real `step`,
//   and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.
// - Every number is read from the pack, every name too. No answer says what is good to play.

import { cardTextAt, relicId } from "../../../packages/core/src/index.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { WICK_TUNING } from "../mechanics/wick.ts";

const { spark } = WICK_TUNING;
const { energy } = game.content.economy;
const card = (key: string): string => game.content.cards[cardKey(key)]!.name;
const relic = (key: string): string => game.content.relics[relicId(`moth_${key}`)]!.name;
const cost = (key: string): number => { const d = game.content.cards[cardKey(key)]!; return d.type === "junk" ? 0 : d.base.cost; };
/** The numbers in a card's words, in their order. */
const nums = (key: string): number[] => [...cardTextAt({ game, combat: null }, game.content.cards[cardKey(key)]!, 0).matchAll(/\d+/g)].map(Number);
const n = (key: string, i = 0): number => nums(key)[i]!;
const FEE = game.content.relics[relicId("moth_fee")]!.passives.statics.flatMap((s) => (s.mod === "mech" ? [s.n] : []))[0]!;

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- the wick and energy ----------------------------------------------------------------------------------------------
  "t:wick": [
    { id: "wick-two", q: "Does the wick light if I end my turn with 2 energy?", a: `No. It takes exactly 1. With 2 or more, or with 0, you gain no Flame. With the ${relic("doublewick")}, 2 counts as 1.`, also: ["what if I end my turn with 2 energy", "what if I end my turn with 0 energy", "does saving more energy give more Flame", "do I get Flame for ending on 0", "what happens if I save 2 energy"] },
    { id: "wick-keep", q: "Do I keep the energy I end my turn with?", a: `No. The wick lights and the energy is gone, and next turn you start with ${energy} again. The ${relic("jar")} keeps it.`, also: ["does the energy I save carry over", "do I still have the 1 energy next turn", "does unspent energy stay", "does leftover energy carry over"] },
  ],
  "t:wick-catches": [
    { id: "catch-end", q: "Does ending my turn with 1 energy make the wick catch?", a: "No. The wick lights then and gives you Flame. It catches when your energy comes to 1 during your turn.", also: ["is the wick catching the same as the wick lighting", "what is the difference between catches and lights", "does the wick catch at the end of my turn"] },
    { id: "catch-own", q: `Does ${card("spark")} count the catch its own cost makes?`, a: `Yes. If paying for it brings you to 1 energy, the wick has caught, and ${card("spark")} hits once more for it.`, also: [`how many times does ${card("spark")} hit`, "does a card count the catch it makes itself"] },
    { id: "catch-again", q: "Can the wick catch more than once in a turn?", a: "Yes. It catches each time your energy comes to 1 again: go down to 0, gain 1, and it catches once more.", also: ["does the wick catch only once a turn", "how many times can the wick catch", "can I make the wick catch twice"] },
  ],
  "t:energy": [
    { id: "energy-after", q: "Is “with 1 energy left” counted before or after I pay for the card?", a: `After. ${card("pilot")} costs ${cost("pilot")}, so you have 1 left if you play it with ${cost("pilot") + 1}.`, also: ["what does with 1 energy left mean", "when does a card check my energy", `how much energy do I need for ${card("pilot")} to give Flame`] },
  ],
  "t:spend-all-but-1": [
    { id: "spend-one", q: `Can I play ${card("pour")} with 1 energy?`, a: "No. A card that spends all but 1 energy needs something to spend, so you must have 2 or more.", also: [`why can't I play ${card("pour")}`, `why can't I play ${card("cupped")}`, `why can't I play ${card("sluice")}`] },
  ],
  // ---- the lantern ------------------------------------------------------------------------------------------------------
  "t:lantern": [
    { id: "win-energy", q: "What energy counts when I win a fight?", a: "What you have left after paying for the card that beats the last foe. Win with 2 energy and a card that costs 1, and 1 is left: your lantern stays lit.", also: ["is my energy counted before or after the last card", "do I need 1 energy before or after I win", "when does the lantern check my energy"] },
    { id: "win-bleed", q: "What if the last foe bleeds out after my turn?", a: "Then the energy you ended that turn with counts. If it was exactly 1, your lantern stays lit.", also: ["does the lantern stay lit if a foe dies of Bleeding", "what if the last foe dies on its own turn", "what if Bleeding wins the fight"] },
    { id: "win-miss", q: "Do I lose all my lights if I win once with other energy?", a: "Yes. The lantern goes out and no light is left in it. The next win with exactly 1 energy starts again from one light.", also: ["what happens if I miss 1 energy once", "do I lose only one light", "does my streak reset", "do I lose all my lights if I win with 2 energy"] },
    { id: "cover-dark", q: `Does ${card("cover")} light a dark lantern?`, a: "No. It keeps the lights you have, and a dark lantern has none. Upgraded, it adds a light, so that lights a dark one too.", also: [`what does ${card("cover")} do with a dark lantern`, `does ${card("cover")} add a light`] },
    { id: "fee-dark", q: `Does ${relic("fee")} take my gold after every fight?`, a: `No. You pay only when a lit lantern would go out, and only if you have ${FEE} gold.`, also: [`does ${relic("fee")} light a dark lantern`, `when does ${relic("fee")} cost gold`] },
    { id: "dark-wick", q: `Can I still gain Flame from the wick with the ${relic("dark")}?`, a: `Yes. End your turn with exactly 1 energy and you gain ${spark} Flame as ever. Only your lantern stays dark after the fight.`, also: [`does the wick work with ${relic("dark")}`, `does ${relic("dark")} stop the wick`] },
  ],
  "t:light": [
    { id: "lights-flame", q: "If a card puts out my lights, do I lose the Flame they gave me?", a: "No. You keep all your Flame for this fight. The lights are gone from your lantern.", also: [`do I lose Flame when I play ${card("ends")}`, `do I lose Flame with ${card("furnace")}`, "does putting out a light take my Flame"] },
  ],
  "t:cove": [
    { id: "rest-lantern", q: "Does resting put my lantern out?", a: "No. Your lantern is as it was when you sail on.", also: ["do I lose my lights if I rest", "does my lantern go out at a cove", "is my lantern still lit after a cove"] },
  ],
  // ---- damage and Block --------------------------------------------------------------------------------------------------
  "t:grit": [
    { id: "flame-block", q: `Does Flame add to ${card("jetty")}, which deals damage equal to my Block?`, a: "Yes. It deals your Block and your Flame together.", also: ["does Flame add to damage equal to my Block", `does Flame work with ${card("jetty")}`] },
    { id: "flame-power", q: "Does Flame make my Powers hit harder?", a: "No. A Power deals the number it says, and so does a relic.", also: ["does Flame add to Power damage", `does Flame work with ${card("pilotlight")}`, "does Flame work on relics"] },
    { id: "flame-next", q: "Does Flame I gain later add to damage already set for next turn?", a: "Yes. What counts is the Flame you have when the damage lands, so the wick's Flame this turn is in it.", also: ["does Flame add to next turn's damage", `does Flame work with ${card("ripples")}`] },
    { id: "flame-own", q: `Does the Flame ${card("pilot")} gives add to its own hit?`, a: "No. A card does what it says in order, and the hit comes first.", also: ["does a card use the Flame it gives", "in what order does a card do things"] },
  ],
  "t:block": [
    { id: "block-own", q: `Does ${card("jetty")} count the Block it gives?`, a: `Yes. The Block comes first, so with none before it you have ${n("jetty")}, and it deals ${n("jetty")}.`, also: [`how much damage does ${card("jetty")} do`, "does a card count the Block it gives itself"] },
    { id: "block-kept", q: `Do I lose my Block when ${card("shellback")} or ${card("wall")} deals damage with it?`, a: `No. They count your Block and leave it. ${card("breakers")} takes it all.`, also: ["does dealing damage equal to my Block use it up", `does ${card("wall")} use up my Block`] },
  ],
  "t:end-of-turn": [
    { id: "end-anchor", q: `Does the Block ${card("anchor")} gives when the wick lights come before the foes hit?`, a: "Yes. The wick lights as you end your turn, and the foes act after it.", also: ["does the wick light before the foes attack", `is ${card("anchor")} in time for the attack`] },
  ],
  // ---- burning ----------------------------------------------------------------------------------------------------------
  "t:burn": [
    { id: "burn-boat", q: `If I play ${card("boat")}, do I draw its ${n("boat", 1)} cards?`, a: `No. Played, it gives ${n("boat")} Block and goes to the discard pile. The cards come when something burns it.`, also: [`does playing ${card("boat")} burn it`, `how do I get the cards from ${card("boat")}`, "does when this burns happen when I play it"] },
    { id: "burn-soot", q: "Does burning Soot in a fight take it out of my deck?", a: "No. It is out of that fight, and back in your deck for the next.", also: ["how do I get rid of Soot", "can I remove Soot", "is Soot gone if I burn it"] },
    { id: "burn-empty", q: `Can I play ${card("kindling")} with no other card in my hand?`, a: `Yes. There is nothing to burn, and you still draw ${n("kindling")} cards.`, also: ["what if I have no card to burn", "do I need a card to burn"] },
    { id: "burn-power", q: `Do Powers burn when I play them under ${card("boats")}?`, a: "No. They cost nothing like the rest, and stay in play.", also: [`does ${card("boats")} burn my Powers`, "can a Power burn when I play it"] },
  ],
  "t:shop": [
    { id: "shop-burn", q: "Is burning a card at a shop the same as burning it in a fight?", a: "No. At a shop it leaves your deck for good. In a fight it is out of that fight only.", also: ["does burning a card in a fight remove it for good", "do burned cards come back", "are burned cards gone forever"] },
  ],
  // ---- marks --------------------------------------------------------------------------------------------------------------
  "t:mark": [
    { id: "mark-twice", q: `Does ${card("salt")} set off ${card("shoal")} twice?`, a: "No. A card marks a foe once for each kind of mark, and both parts are Bleeding.", also: [`does ${card("shoal")} hit twice`, "does putting on the same mark twice count twice"] },
    { id: "mark-relic", q: `Does Bleeding from the ${relic("lamp")} set off ${card("shoal")}?`, a: `No. ${card("shoal")} answers a card that marks a foe, and that Bleeding comes from a relic.`, also: ["do relics count as marking a foe", "does a Power mark a foe"] },
    { id: "mark-own", q: `Does ${card("buoy")} count the marks it puts on?`, a: "Yes. It puts them on first and counts after, so its Exposed and its Bleeding each draw a card.", also: [`how many cards does ${card("buoy")} draw`, "does a card count its own marks"] },
  ],
  "t:bleeding": [
    { id: "bleed-block", q: `Does ${card("sting")} count damage the foe's Block stops?`, a: "No. The Bleeding is as much as the health the foe lost.", also: [`how much Bleeding does ${card("sting")} give`, "is damage done counted before Block"] },
  ],
  "t:loses-its-move": [
    { id: "lost-marks", q: "If a foe loses its move, do the marks on it still wear off?", a: "Yes. It bleeds, and its Exposed and Shaken drop, as if it had moved.", also: ["does a foe still bleed if it loses its move", `does ${card("hush")} stop Bleeding`, "does Exposed last longer if the foe doesn't move"] },
  ],
  // ---- cost, staying, twice, later ----------------------------------------------------------------------------------------
  "t:stays": [
    { id: "stays-cost", q: `Is ${card("groundswell")} still cheaper after I play it?`, a: `No. It costs ${cost("groundswell")} again. The turns it stayed are counted from 0 when it comes back to your hand.`, also: ["does a card keep the turns it stayed", `does ${card("swell")} keep its damage`, "does the count of turns it stayed reset"] },
    { id: "stays-firefly", q: `Does the ${relic("coat")} keep my Fireflies?`, a: "No. A Firefly is gone when your turn ends, whatever keeps the rest of your hand.", also: ["can I keep a Firefly for next turn", `does ${card("still")} keep Fireflies`] },
  ],
  "t:costs-nothing": [
    { id: "free-made", q: `Does a card that ${card("boats")} makes free set off ${card("dance")}?`, a: "Yes. What counts is that you paid 0 for it, whatever number is printed on it.", also: ["does a discounted card count as costing nothing", "does a card brought down to 0 cost nothing"] },
    { id: "free-spend", q: `Does ${card("pour")} count as a card that costs nothing?`, a: "Yes. Its cost is 0. The energy it spends is part of what it does.", also: ["does a card that spends all but 1 energy cost nothing", `does ${card("cupped")} set off ${card("dance")}`] },
  ],
  "t:happens-twice": [
    { id: "twice-own", q: `If ${card("jetty")} happens twice, does the second time count the Block from the first?`, a: `Yes. The card starts again from where it left off: with no Block before, it deals ${n("jetty")} and then ${2 * n("jetty")}.`, also: ["does the second time count what the first time did", "what does a card that happens twice count"] },
  ],
  "t:next-turn": [
    { id: "later-block", q: "Does Block I set for next turn clear as that turn starts?", a: "No. Your old Block clears first, and the new Block comes after.", also: [`does ${card("mooring")} Block clear`, "is next turn's Block lost"] },
  ],
  "t:firefly": [
    { id: "firefly-free", q: "Does a Firefly count as a card that costs nothing?", a: `Yes. It costs ${cost("firefly")}, so each one you play sets off what answers a free card, ${card("dance")} for one.`, also: [`do Fireflies work with ${card("dance")}`, "is a Firefly free"] },
  ],
  "t:relic": [
    { id: "relic-first", q: `Does a relic that says “On turn 1” work in every fight?`, a: "Yes, once in each, on your first turn.", also: [`does ${relic("shell")} work every fight`, `is ${relic("flame")} used up`, "do relics work more than once"] },
  ],
};
