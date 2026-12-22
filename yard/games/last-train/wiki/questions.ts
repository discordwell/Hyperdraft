// The questions a player asks of Last Train that a page's lines leave to be worked out, how one mechanic meets another
// most of all, each with its answer in one line (packages/wiki/src/registry.ts `Question`). They stand on the page that
// answers them, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, a fight of the pack through the
//   real `step`, and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.
// - 2026-12-13, LN216 and LN217: the owner's words, "carriage" and "activate", as in terms.ts.
// - Every number is read from the pack.

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FOES } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey, FoeKey } from "../content/keys.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/words.ts";
import type { Act } from "../mechanics/types.ts";

const t = trainTuning(game);
const ash = ashTuning(game);
const eco = game.content.economy;
const draws = numberWord(game.content.tuning.draw);
const card = (k: CardKey): string => KINDS[k].name;
const fit = (k: FittingKey): string => FITTINGS[k].name;
const foe = (k: FoeKey): string => FOES[k].name;
/** A foe's name inside a sentence, where its article is no capital: "beat the Company Town". */
const theFoe = (k: FoeKey): string => foe(k).replace(/^The /, "the ");

/** The number of a card's first act of a kind, on a face, before it is made better; looked for inside what a spend or a burn then does. */
function n(k: CardKey, face: "played" | "coupled", what: "hit" | "heat" | "block" | "spend"): number {
  const find = (acts: readonly Act[]): number | undefined => {
    for (const a of acts) {
      if (a.do === what) return a.do === "spend" ? a.heat : (a as { readonly n: number }).n;
      const inner = a.do === "spend" ? find(a.then) : a.do === "burn" ? find(a.each) : undefined;
      if (inner !== undefined) return inner;
    }
    return undefined;
  };
  const got = find(KINDS[k][face][0]);
  if (got === undefined) throw new Error(`wiki/questions.ts: ${k}'s ${face} line has no ${what}`);
  return got;
}

/** Names in a list: "Ash Hopper, Clinker's Rake and Spark Shower". */
const listed = (xs: readonly string[], last: "and" | "or" = "and"): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)}`);
/** The deck a run starts with, by kind: "five Headbutts and five Braces". */
export const STARTS_WITH = ((): string => {
  const kinds = [...new Set(game.content.starterDeck)];
  return listed(kinds.map((id) => ((n) => `${numberWord(n)} ${game.content.cards[id]!.name}${n === 1 ? "" : "s"}`)(game.content.starterDeck.filter((x) => x === id).length)));
})();
/** The cards with an act of one of these kinds on either line, in the pack's order. */
const cardsThat = (...kinds: readonly Act["do"][]): string[] => Object.values(KINDS).filter((k) => [...k.played[0], ...k.coupled[0]].some((a) => kinds.includes(a.do))).map((k) => k.name);
/** The foes met before the last act that put Drag on your train. */
const DRAGS = listed(Object.values(FOES).filter((f) => f.act < 3 && f.cycle.some((m) => m.does.some((d) => "train" in d && d.train === "drag"))).map((f) => `the ${f.name.replace(/^The /, "")}`));
const TOWN = FOES.company_town.data.town!;
/** How much more health a boss and a hard fight's foe have on Hard: "10%". */
const TOUGHER = `${eco.hard.eliteBossHp / 100 - 100}%`;
/** An act's stops on the map, its boss the last. */
const STOPS = game.content.map!.rows + 1;

/** A hit on a carriage used to show who takes what: past its soak, with no Block. */
const BIG = t.hold + 6;
const HEAD = { played: n("headbutt", "played", "hit"), coupled: n("headbutt", "coupled", "hit") };

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- the train ------------------------------------------------------------------------------------------------------
  "t:train": [
    { id: "train-keeps", q: "Do my carriages stay on for the next fight?", a: "No. Every fight starts with empty carriages, and the cards you coupled are back in your deck.", also: ["do coupled cards come back after a fight", "do I lose the cards I couple when the fight ends", "does my train carry over between fights", "do my cards stay on the train next fight"] },
  ],
  "t:locomotive": [
    { id: "locomotive-hit", q: "Can a foe hit the locomotive?", a: "No. No foe can hit the locomotive or the caboose. A hit lands on a carriage or on you.", also: ["can the engine be destroyed", "can my engine take damage", "does the locomotive have health"] },
    { id: "locomotive-flame", q: "What is the number by the flame on my locomotive?", a: "The number by the flame is your Heat. Some cards make Heat and others spend it, and what you don't spend is there next turn.", also: ["what is the fire number on my engine", "what does the number on the engine mean", "what is the flame on my train", "the flame says 6 what is that", "what is the flame"] },
  ],
  "t:carriage": [
    { id: "carriage-gap", q: "Do I have to fill my carriages in order?", a: "No. Lay a card on any empty carriage. An empty one between two others changes nothing: the train goes on to the next card.", also: ["does an empty carriage in the middle matter", "can I leave a gap in my train", "does it matter which carriage I use first", "do I have to fill my flatcars in order"] },
    { id: "carriage-full", q: "What can I do when all my carriages are full?", a: `Play cards from your hand, or take a card off your back carriage with ${card("cut_loose")}. With ${fit("swing_coupling")} you can also lay a card on a loaded carriage, and the old card goes back to your hand.`, also: ["no empty carriage", "no free flatcar", "can I replace a carriage", "my train is full", "can I lay a card on a carriage that already has one", "can I put a card on a wagon that already has one", "what if every wagon has a card", "what happens if my train is full"] },
    { id: "carriage-more", q: "How do I get more carriages?", a: `You get another carriage at each Pick-up stop on the map, for the rest of the run, up to ${numberWord(t.cap)}. ${fit("long_siding")} adds ${numberWord(t.longSiding)} more.`, also: ["how do I make my train longer", "how do I get a longer train", "what is the most carriages I can have", "how do I get more flatcars"] },
    { id: "carriage-free", q: "Do carriages cost energy each turn?", a: "No. You pay once, when you lay the card. After that it costs no energy, however often it activates.", also: ["do I pay for a carriage every turn", "is a coupled card free after the first turn"] },
    { id: "carriage-move", q: "Can I move my carriages around?", a: `Yes. ${card("coupling_rod")} swaps two of your carriages, and no other card moves one. Or take your back carriage off with ${card("cut_loose")}, and lay its card on another one.`, also: ["can I move my wagons", "can I change the order of my carriages", "can I swap two cars"] },
    { id: "carriage-draw", q: "Can I draw a card while it is a carriage?", a: "No. A coupled card is out of your draw until it leaves the train or the fight ends.", also: ["does a coupled card come back to my hand", "is a carriage still in my deck", "will I draw a card I coupled"] },
    { id: "carriage-worth", q: "When is laying a card better than playing it?", a: `When it will ride for a while. A ${card("headbutt")} deals ${HEAD.played} played. Coupled, it deals ${HEAD.coupled} as you end your turn and ${HEAD.coupled} in each pass, so by the second pass it has done as much.`, also: ["is it better to play a card or couple it", "is it better to lay or play", "play or couple", "is it better to play or lay a card", "should I lay or play a card"] },
  ],
  // ---- playing and laying ---------------------------------------------------------------------------------------------
  "t:play": [
    { id: "play-cant", q: "Why can't I play this card?", a: `It costs more energy than you have left: hover over the card, or hold it, and it says so. Or it is a Cinder or an ${game.content.cards[game.content.hardJunk]!.name}, which can't be played, only laid.`, also: ["why is my card greyed out", "why won't my card play", "why can't I use a card", "the game won't let me play a card", "why can't I play this"] },
  ],
  "t:lay": [
    { id: "lay-back", q: "Can I take back a card I laid?", a: "Yes, until you end your turn. Press the card on its carriage, and it is back in your hand with the energy it cost. If you laid it on a loaded carriage, press UNDO instead.", also: ["can I undo laying a card", "I laid the wrong card", "how do I take a card back off a carriage", "how do I take a card back off a flatcar", "can I change my mind after I lay a card"] },
    { id: "lay-zero", q: "Does a 0-cost card cost anything to lay?", a: `Yes. It costs ${t.layFloor} to lay, though it is free to play.`, also: ["is it free to lay a card that costs 0", "why does my free card cost 1 to couple", "how much does it cost to couple a 0 energy card"] },
    { id: "lay-now", q: "Does a card I lay do anything before the foes act?", a: "Yes. It activates once when you end your turn, before the foes act.", also: ["does a card I lay do anything this turn", "when does a laid card start working", "does a card work the turn I couple it", "how long until a coupled card activates"] },
    { id: "lay-many", q: "How many cards can I lay at once?", a: "As many as you have energy and empty carriages for.", also: ["how many cards can I lay in one turn", "can I couple more than one card a turn", "can I lay two cards in the same turn"] },
    { id: "lay-order", q: "If I lay two cards, which activates first?", a: "The one nearer the locomotive. Both couple first, then they activate from front to back.", also: ["what order do laid cards activate in", "does the order I lay cards in matter"] },
    { id: "lay-one-highball", q: "What if I lay a card and highball in the same turn?", a: "It activates twice when you end your turn, once by itself and once in the highball, and the foes act after that. Your next pass makes it three.", also: ["does a card I just laid run in the highball", "can I lay and highball together", "does a new carriage join the highball"] },
    { id: "lay-activate", q: "Can I activate a card I laid this turn?", a: `No. It isn't a carriage until you end your turn, so ${card("double_shift")} and ${card("open_her_up")} skip it. A card you lay on a loaded carriage with ${fit("swing_coupling")} couples at once, and they do activate that one.`, also: ["does Open Her Up run a card I just laid", "can I use Double Shift on a card I just laid"] },
    { id: "lay-switch", q: `Which card does ${fit("flying_switch")} lay for free?`, a: `The one nearest the locomotive, whichever you laid first. Lay the card that costs the most in front. If you lay cards on loaded carriages with ${fit("swing_coupling")}, the first of those is the free one instead.`, also: ["does Flying Switch pay for my first card", "how do I get the most from Flying Switch"] },
  ],
  "t:couple": [
    { id: "couple-play", q: "What is the difference between Play and Couple?", a: "Play is what a card does once, when you use it from your hand. Couple is what it does on a carriage, once you lay it there: at the end of that turn and in every pass after.", also: ["what do the two lines on a card mean", "why does a card have Play and Couple", "why do cards have two effects"] },
  ],
  // ---- the pass and activating ----------------------------------------------------------------------------------------
  "t:pass": [
    { id: "pass-first", q: "Is there a pass on the first turn of a fight?", a: "Yes, but your carriages are empty, so nothing happens unless you have a Berth.", also: ["does my train do anything on turn one", "why did nothing happen on the first turn"] },
    { id: "pass-order", q: "Does the order of my carriages matter?", a: `Yes. They activate from front to back, so a ${card("coal_shovel")} ahead of a ${card("steam_hammer")} pays for its hit in the same pass. A ${card("coal_shovel")} behind the ${card("steam_hammer")} pays for its hit in the next pass.`, also: ["where should I put a carriage", "which carriage should go first", "should heat carriages go in front"] },
    { id: "pass-draw", q: "Can I use cards a carriage draws in the pass?", a: "Yes. The pass comes before you play anything, so they are in your hand this turn.", also: ["do carriages draw before my turn", "when does Mail Car draw"] },
    { id: "pass-end-draw", q: "Can I use cards a carriage draws as I end my turn?", a: `No. Cards a carriage draws as you end your turn go to your discard pile with the rest of your hand. But when you play ${card("open_her_up")}, its highball runs at once, so you can still play what your carriages draw in it.`, also: ["do I keep cards drawn in a highball", "what happens to a card Mail Car draws as it couples"] },
  ],
  "t:activate": [
    { id: "activate-boarded", q: "Can I activate a carriage a foe is standing on?", a: "No. It does nothing until the foe is beaten, whatever tries to activate it.", also: ["does Double Shift work on a boarded carriage", "can a card activate a carriage with an enemy on it"] },
    { id: "activate-dragged", q: "Can I activate a carriage that Drag is holding?", a: `Yes, once the pass is over. Play ${card("double_shift")} and your back carriage activates, Drag or no Drag.`, also: ["does Drag stop Double Shift", "can a card activate a carriage that is sitting out"] },
    { id: "activate-listens", q: `What happens if I activate a ${card("dining_car")}?`, a: `Nothing happens. ${card("dining_car")} gives energy when you draw your third card, not when it activates. ${card("salvage_crew")}, ${card("stokers_pride")} and ${card("dead_mans_switch")} are the same: each waits for what its line names.`, also: ["does Double Shift work on Salvage Crew", "can I set off Dead Man's Switch with Double Shift", "does Double Shift work on Dining Car"] },
    { id: "activate-loop", q: "Can two carriages activate each other for ever?", a: "No. One card can't activate the same carriage twice in one chain, so it stops.", also: ["can I make an infinite loop", "do two Double Shifts loop"] },
    { id: "activate-rods", q: "Can one Coupling Rod activate another?", a: `Yes, but it stops there: the one it activates can't activate a ${card("coupling_rod")} in turn.`, also: ["do two Coupling Rods work together", "does Coupling Rod activate Coupling Rod"] },
  ],
  "t:repeat": [
    { id: "repeat-highball", q: `Does a highball count as repeats for ${card("flywheel")}?`, a: "Yes. Each carriage that already activated this turn is a repeat when the highball runs it again.", also: ["does Flywheel get stronger in a highball", "is a highball a repeat"] },
    { id: "repeat-first", q: "What counts as a repeat?", a: "A repeat is a carriage that activates again in the same turn, whatever sets it off. If Drag held a carriage in the pass, the first time a card activates it is no repeat.", also: [`why didn't ${card("flywheel")} hit harder`, "is every activation by a card a repeat", "when is an activation a repeat"] },
    { id: "repeat-spends", q: `Does a repeated ${card("steam_hammer")} spend Heat again?`, a: `Yes. It spends ${n("steam_hammer", "coupled", "spend")} Heat for each hit. If you don't have the Heat, the repeat does nothing.`, also: ["does Double Shift cost Heat", "do I pay Heat twice when a carriage is activated again"] },
    { id: "flywheel-where", q: `Where should I put ${card("flywheel")}?`, a: "Behind the cards that activate other carriages. It counts only the repeats made before its own turn, and in a highball every carriage ahead of it is one.", also: ["does it matter where Flywheel rides", "why does my Flywheel carriage do no damage"] },
    { id: "bell-first", q: `What does ${fit("brass_bell")} do if my front carriage sits out?`, a: `${fit("brass_bell")} repeats the first carriage that does activate, in the pass and in a highball.`, also: ["does Cowbell work in a highball", "which carriage does Cowbell repeat"] },
  ],
  "t:sit-out": [
    { id: "sit-out-why", q: "Why did my carriage do nothing in the pass?", a: "A carriage does nothing in the pass when a foe stands on it, or when it is near the back and Drag holds it. It also does nothing when its Couple line needs something you don't have, such as Heat, Block or a Cinder.", also: ["my carriage isn't working", "why didn't my carriage activate", "why is my rear carriage not doing anything", "why didn't my car do anything this turn", "why did my car not fire", "why is my wagon not working"] },
    { id: "sit-out-hit", q: "Can a carriage that sits out still be hit?", a: "Yes. It still rides, and it still counts as your front or back carriage.", also: ["is a dragged carriage safe", "can foes knock loose a carriage that isn't working"] },
    { id: "sit-out-listens", q: `Does ${card("salvage_crew")} draw while it sits out the pass?`, a: `No. A carriage that sits out does nothing in that pass. Two cards still work: ${card("dead_mans_switch")} goes off when it leaves the train, and a ${card("semaphore")} that has activated once goes on aiming your train.`, also: ["does Dining Car work under Drag", "do carriages that listen still work when they sit out"] },
  ],
  // ---- Heat -----------------------------------------------------------------------------------------------------------
  "t:heat": [
    { id: "heat-carries", q: "Does Heat carry over to the next turn?", a: "Yes. It stays until you spend it or the fight ends.", also: ["do I lose my Heat at the end of the turn", "does Heat reset", "can I save up Heat", "does Heat go down"] },
    { id: "heat-hurts", q: "Does holding a lot of Heat hurt me?", a: `No, unless you played ${card("runaway_boiler")} or it activated this turn. Then you take 1 damage for every ${t.boilerEvery} Heat you have left at the end of your turn, once the cards you laid and any highball have run.`, also: ["is too much Heat bad", "can I overheat", "is there a limit on Heat"] },
    { id: "heat-short", q: "What if I don't have enough Heat for a card?", a: `It spends none. A played ${card("steam_hammer")} still deals ${KINDS.steam_hammer.played[0].flatMap((a) => (a.do === "spend" ? (a.else ?? []) : [])).flatMap((a) => (a.do === "hit" ? [a.n] : []))[0]}, because its line says so. As a carriage it does nothing.`, also: ["not enough Heat", "what happens when a carriage can't pay its Heat", "can I play Steam Hammer with no Heat"] },
    { id: "heat-same-pass", q: "Can one carriage spend the Heat another makes in the same pass?", a: "Yes, if the one that makes it is ahead of it.", also: ["is Heat ready at once", "can Steam Hammer use Coal Shovel's Heat straight away"] },
    { id: "heat-energy", q: "What is the difference between Heat and energy?", a: "Energy pays for playing and laying cards, and it fills up again every turn. Heat is fuel that some cards make and others spend, and it stays until you spend it.", also: ["is Heat the same as energy", "does playing a card cost Heat"] },
    { id: "heat-cards", q: "Which cards need Heat, and which need Cinders?", a: `${listed(cardsThat("spend", "blast"))} spend Heat. ${listed(cardsThat("burn"))} burn Cinders.`, also: ["do the fire cards need Cinders or Heat", "which cards spend Heat", "what can I spend Heat on"] },
    { id: "heat-highball", q: "Do I make Heat again in a highball?", a: "Yes. Every carriage does its whole Couple line again, so it makes its Heat again, and spends it again too.", also: ["does a highball double my Heat", "do Heat carriages work in a highball"] },
  ],
  // ---- Drag -----------------------------------------------------------------------------------------------------------
  "t:drag": [
    { id: "drag-highball", q: "Does Drag stop a highball?", a: "No. Every carriage runs past it, and then all your Drag is gone.", also: ["does a highball ignore Drag", "do dragged carriages run in a highball", "what does Drag do to a highball"] },
    { id: "drag-clear", q: "How do I get rid of Drag?", a: "Highball, or beat every foe ahead and alongside. It never wears off by itself.", also: ["how do I remove Drag", "does Drag wear off", "does Drag go away", "how do I clear Drag"] },
    { id: "drag-grows", q: "Why does my Drag keep going up?", a: `Foes such as ${DRAGS} add more Drag every other turn, and it never wears off by itself.`, also: ["why is the Drag number going up", "who gives me Drag", "why do I have so much Drag"] },
    { id: "drag-build", q: "Is it good to let Drag build up?", a: "No. Drag never helps you, and each one holds one more carriage out of the pass. One highball clears all of it, however much there is.", also: ["should I let Drag build up", "does Drag ever help me"] },
    { id: "drag-new", q: "Does Drag stop a card I just laid?", a: "Not this turn: it activates once when you end your turn. From the next pass on, Drag can hold it like any other carriage.", also: ["does a new carriage work under Drag", "does Drag affect coupling"] },
    { id: "drag-dead", q: "Can a dead carriage take Drag for me?", a: "Yes. Lay a Cinder at the back, and it is the carriage that sits out, so one that works doesn't.", also: ["does Drag count a Cinder on the train", "how do I protect my carriages from Drag", "does a laid Cinder count for Drag"] },
    { id: "drag-kill", q: "Does Drag go away when I beat the foe that put it there?", a: "Only if no other foe is left ahead or alongside. Otherwise it stays.", also: ["does killing the Yard Bull remove Drag", "do I keep Drag after the foe falls"] },
    { id: "drag-again", q: "If I highball, will Drag hold my next pass?", a: "Drag holds your next pass only if a foe adds more this turn, because the highball clears it before the foes act. So clear it on a turn when no foe's intent adds Drag.", also: ["why do I still have Drag after a highball", "when should I highball to clear Drag", "when should I clear Drag"] },
  ],
  // ---- the highball ---------------------------------------------------------------------------------------------------
  "t:highball": [
    { id: "highball-before-foes", q: "Does a highball run before the foes act?", a: "Yes. A foe it beats never makes its move.", also: ["do my carriages hit first in a highball", "is a highball before the enemy turn"] },
    { id: "highball-boarded", q: "Does a carriage with a foe on it run in a highball?", a: "No. It sits out until you beat the foe. A highball runs past Drag, not past a foe.", also: ["does a highball free a boarded carriage", "do boarded carriages activate in a highball"] },
    { id: "highball-cinders", q: "How many Cinders does a highball throw?", a: "One for each carriage that ran in it. A dead carriage throws none, and neither does one a foe stands on.", also: ["how many Cinders will I get", "do I get a Cinder for every carriage", "does a dead carriage throw a Cinder"] },
    { id: "highball-idle", q: "Does a carriage that did nothing in a highball still throw a Cinder?", a: `Yes, if it ran. A ${card("steam_hammer")} with no Heat to spend throws one all the same.`, also: ["does Steam Hammer throw a Cinder with no Heat", "do all my carriages throw a Cinder"] },
    { id: "highball-twice", q: "Can I highball twice in one turn?", a: `Yes, with ${card("open_her_up")}. Play it for one, then call another as you end your turn. Each throws its own Cinders.`, also: ["can I use two highballs", "does Open Her Up stack with a highball"] },
    { id: "highball-often", q: "How often can I highball?", a: "You can highball every time you end your turn, if you have the energy. A fight has no limit.", also: ["how many times can I highball in one fight", "can I highball every turn", "is there a limit on highballs"] },
    { id: "highball-cost", q: "What does a highball cost me?", a: `A highball costs ${t.highball} energy, or ${t.biggerWhistle} with ${fit("bigger_whistle")}. It also throws a Cinder onto your next draw for each carriage that ran.`, also: ["does a highball cost anything", "is a highball free", "how much energy does a highball cost"] },
    { id: "highball-new-pass", q: "Do I still get my next pass after a highball?", a: "Yes. The highball is extra. The train makes its pass at the start of your next turn as always.", also: ["does a highball replace the pass", "do I lose my next pass if I highball"] },
  ],
  // ---- Cinders and the ash --------------------------------------------------------------------------------------------
  "t:cinder": [
    { id: "cinder-rid", q: "How do I get rid of Cinders?", a: `Burn them with ${card("ash_hopper")}, ${card("clinkers_rake")} or ${card("spark_shower")}, lay them on empty carriages for ${t.layFloor} each, or hold them and lose ${ash.burn} health for each.`, also: ["what do I do with Cinders", "how do I remove a Cinder", "how do I clear Cinders from my hand"] },
    { id: "cinder-block", q: "Does Block stop a Cinder's burn?", a: "No. It costs you health, however much Block you have.", also: ["can I block Cinder damage", "does Block protect me from Cinders"] },
    { id: "cinder-laid", q: "Does a Cinder I laid still burn me?", a: "No. On a carriage it does nothing and doesn't burn you. If a hit destroys its carriage, it goes to your discard pile and can burn you once you draw it again.", also: ["is a Cinder on the train safe", "what happens when I couple a Cinder"] },
    { id: "cinder-draw", q: "Do Cinders use up my draw?", a: `Yes. You still draw ${draws} cards, and the Cinders on top are the first of them.`, also: ["do I draw fewer cards because of Cinders", "do Cinders replace my cards", "why did I draw Cinders"] },
    { id: "cinder-why", q: "Why did I get a Cinder?", a: `A Cinder comes from a highball, or from one of your cards: ${listed(cardsThat("throw"), "or")}. As a carriage, each of those two throws one every time it activates.`, also: ["where do Cinders come from", "why did I get a Cinder when I didn't do anything", "what gives me Cinders"] },
    { id: "cinder-gone", q: "Do Cinders stay in my deck?", a: "No. They are gone when the fight ends.", also: ["do I keep Cinders after the fight", "are Cinders permanent"] },
    { id: "cinder-burned", q: "Do I lose health when a card burns a Cinder?", a: `No. Only a Cinder still in your hand when you end your turn costs you health.`, also: ["does Ash Hopper hurt me", "does burning a Cinder cost health"] },
    { id: "cinder-hopper", q: `Does a coupled ${card("ash_hopper")} burn my Cinders before they cost me health?`, a: "Yes. Each time it activates it burns every Cinder in your hand: as it couples, in the pass and in a highball.", also: ["does Ash Hopper work as a carriage", "can a carriage burn my Cinders for me", "does Ash Hopper save me from Cinders"] },
    { id: "cinder-kill", q: "Can a Cinder's burn kill me?", a: `Yes. At ${ash.burn} health or less, one Cinder still in your hand when you end your turn ends your run as your next turn starts.`, also: ["can I die to a Cinder", "is it safe to hold a Cinder at low health"] },
  ],
  "t:ash": [
    { id: "ash-good", q: "Are Cinders ever good for me?", a: `Yes. ${card("ash_hopper")} deals ${n("ash_hopper", "played", "hit")} damage for each one it burns when you play it, ${card("clinkers_rake")} turns one into Heat, and ${fit("ash_pan")} makes ${t.ashPan} Heat a pass from each one riding on your train.`, also: ["what are Cinders good for", "can I use Cinders", "which cards use Cinders"] },
    { id: "ash-pan-drag", q: `Does ${fit("ash_pan")} still make Heat from a Cinder that sits out?`, a: "Yes. It counts every Cinder on your train, even one that Drag holds or a foe stands on.", also: ["does Drag stop Ash Pan", "does Ash Pan work with a foe on the Cinder"] },
  ],
  "t:dead-carriage": [
    { id: "dead-soaks", q: "Can a dead carriage take a hit for me?", a: `Yes. It soaks up as much as ${t.hold} past your Block, like any carriage, and is destroyed.`, also: ["can I use a Cinder as a decoy", "does a dead carriage protect my other carriages"] },
    { id: "dead-shift", q: `Does ${card("double_shift")} reach past a dead carriage?`, a: "No. Coupled right behind a Cinder, it does nothing. Played with a Cinder at the back, it does nothing either.", also: ["why did Double Shift do nothing", "does Double Shift skip a Cinder", "does Double Shift work behind a dead carriage"] },
  ],
  // ---- the turn -------------------------------------------------------------------------------------------------------
  "t:start-of-turn": [
    { id: "turn-hand", q: "Do I keep the cards I don't play?", a: `No. Your hand goes to your discard pile when you end your turn, and you draw ${draws} new cards.`, also: ["does my hand carry over", "can I hold a card for next turn", "what happens to cards left in my hand"] },
  ],
  "t:end-of-turn": [
    { id: "turn-left", q: "What is the second number after a foe's health?", a: "It is the health the foe will have left after your next pass, if you end your turn now. A skull means it will have fallen.", also: ["what does the skull on a foe mean", "what is the arrow by a foe's health", "what do the two numbers by a foe's health mean"] },
    { id: "turn-last-foe", q: "If my carriages beat the last foe as I end my turn, do foes still act?", a: "No. The fight is won at once.", also: ["can I win at the end of my turn", "does the enemy attack if I kill it at the end of my turn"] },
    { id: "boiler-last-foe", q: `Does ${card("runaway_boiler")} hurt me on the turn my carriages win the fight?`, a: "No. If they beat the last foe as you end your turn, the fight is won before the damage lands.", also: ["do I take boiler damage if I win", "can Runaway Boiler kill me as I win"] },
  ],
  "t:energy": [
    { id: "energy-carries", q: "Does energy carry over to the next turn?", a: `No. What you don't use is gone, and you start each turn with ${eco.energy}.`, also: ["can I save energy", "do I keep energy I didn't spend"] },
    { id: "energy-coupled", q: "Is energy from a carriage any use to me?", a: "Yes, when it comes in the pass: it is yours to spend that turn. Energy it gives as you end your turn is lost.", also: ["when does a carriage give me energy", "is energy from the pass added to my turn"] },
  ],
  // ---- hits -----------------------------------------------------------------------------------------------------------
  "t:block": [
    { id: "block-carriages", q: "Does my Block protect my carriages?", a: "Yes. A hit on a carriage takes your Block first, and if that stops all of it, the carriage stays on the train.", also: ["does Block save a carriage", "how do I keep a carriage from being knocked loose", "how do I protect my train"] },
    { id: "block-dodge", q: "Can I dodge a hit?", a: "No. Nothing dodges a hit. Block stops it, and a foe you beat before it acts never hits you.", also: ["how do I dodge", "is there a way to dodge", "can I make a foe miss", "can I avoid getting hit", "can I avoid a hit"] },
    { id: "block-carries", q: "Does Block carry over to my next turn?", a: "No. What is left goes as your next turn starts. Your carriages make theirs after that, in the pass, so you keep it for the foes' next moves.", also: ["do I lose my Block", "how long does Block last", "does Block stay"] },
    { id: "block-laid", q: "Does Block from a card I lay help this turn?", a: "Yes. The card activates as you end your turn, before the foes act.", also: ["does a coupled Brace block this turn", "is laying a Block card in time"] },
    { id: "block-boiler", q: `Does Block stop ${card("runaway_boiler")}'s damage?`, a: "No. It costs you health, however much Block you have.", also: ["can I block the boiler", "does Block help with Runaway Boiler"] },
    { id: "block-foe", q: "How long does a foe's Block last?", a: "Until that foe acts again. It stops your cards' hits and your carriages' hits alike.", also: ["does a foe lose its Block", "do my carriages get past a foe's Block", "when does enemy Block go away"] },
  ],
  "t:knocked-loose": [
    { id: "loose-why", q: "Why did my carriage come off the train?", a: `A foe's hit on it got past your Block, and its card is in your discard pile. Or the hook took it: the ${foe("hook_car")} keeps its card until you beat it.`, also: ["why did my rear car fall off", "why did I lose a carriage", "where did my carriage go", "why did my wagon fall off", "why is my carriage gone"] },
    { id: "loose-lost", q: "Do I lose the card of a carriage that is destroyed?", a: "No. It goes to your discard pile, and you can draw it and lay it again in the same fight.", also: ["is my card gone for ever", "do I lose a card that is knocked loose", "what happens to a destroyed carriage", "do I get a carriage back after it is knocked loose"] },
    { id: "loose-foes", q: "Can foes destroy my carriages?", a: "Yes. A carriage is destroyed when any of a hit on it gets past your Block. Its card goes to your discard pile, so you can draw it and lay it again.", also: ["can they destroy my cars", "can my cars die", "can an enemy break my wagons"] },
    { id: "loose-soaks", q: "What soaks up a hit on a carriage?", a: `Your Block first, then the carriage, as much as ${t.hold}, then you.`, also: ["who takes the damage when a carriage is hit", "does a carriage absorb damage", "how much damage does a carriage take"] },
    { id: "loose-big", q: `How much do I take if a carriage is hit for ${BIG} and I have no Block?`, a: `${BIG - t.hold}. The carriage soaks up ${t.hold} and is destroyed, and you take the rest.`, also: ["does damage go through a carriage to me", "do I take damage when a carriage is hit"] },
    { id: "loose-any", q: "Does it take much to destroy a carriage?", a: "No. If even 1 damage gets past your Block, the carriage is destroyed.", also: ["does it take much to knock a carriage loose", "how much health does a carriage have", "do carriages have health"] },
  ],
  "t:uncouple": [
    { id: "uncouple-how", q: "Can I take a carriage off my train?", a: `Yes. ${card("cut_loose")} takes your back carriage off and puts its card back in your hand. With ${fit("swing_coupling")} you can lay a card on any loaded carriage, and the old card goes back to your hand.`, also: ["how do I remove a car", "can I get rid of a car", "can I take a car off the train"] },
    { id: "uncouple-again", q: "Can I use a card again the turn I uncouple it?", a: "Yes. It is back in your hand, so you can play it or lay it for its cost. A card uncoupled as you end your turn is discarded with your hand.", also: ["can I play a carriage I took off", "can I move a card to another carriage"] },
    { id: "uncouple-relay", q: "If I take a carriage off and lay it again, does it activate again this turn?", a: "Yes. It activates when you end your turn, even if it already did in the pass, and that is a repeat.", also: ["can I use a carriage twice by taking it off and laying it again", "does a card I uncoupled activate again when I lay it"] },
  ],
  // ---- foes -----------------------------------------------------------------------------------------------------------
  "t:intent": [
    { id: "intent-number", q: "What does the number over a foe mean?", a: "The number by an arrow is the damage its next hit will do, before your Block. The number by a fist is Strength it is about to gain.", also: ["what does the number over the enemy mean", "what is the number above a foe", "how much damage will a foe do", "how hard will the enemy hit", "what do the signs over a foe mean"] },
    { id: "intent-order", q: "How does a foe choose its next move?", a: "It doesn't choose. Every foe has a set order of moves and goes round it again. Hover over the foe, or hold it, to read the order.", also: ["do foes attack at random", "what will the foe do after this", "what will the enemy do next turn", "what is this foe's attack pattern", "how do I know what the enemy will do two turns from now", "do enemies repeat their moves"] },
    { id: "intent-decoy", q: "If I lay a card at the back, does the foe hit that one instead?", a: "Yes, if it is going for your back carriage. The cards you lay couple before the foes act, so your new card is the back carriage by then.", also: ["can I change which carriage a foe hits", "how do I protect my back carriage", "how do I protect my rear carriage", "can I put something behind my best carriage"] },
    { id: "intent-arrow", q: "What does the arrow pointing at a carriage mean?", a: "The arrow on a carriage means the foe will hit one of your carriages, and the number is the damage. If any of it gets past your Block, the carriage is destroyed.", also: ["what is the arrow over the carriage", "what is the arrow over the flatcar", "what does the arrow with a number mean"] },
    { id: "intent-none", q: "What if a foe aims at a carriage and I have none?", a: "The hit lands on you.", also: ["what happens if there is no back carriage", "does the attack miss if I have no carriages"] },
    { id: "intent-two", q: "If two foes aim at my back carriage, do I lose two carriages?", a: "No. Once the first has destroyed it, the second's hit lands on you, not on the next carriage.", also: ["do two hits knock two carriages loose", "what if the carriage a foe aims at is already gone"] },
  ],
  "t:aboard": [
    { id: "aboard-off", q: "How do I get a foe off my carriage?", a: `Beat the foe, and its carriage works again. Your carriages hit it before any other foe. Or take its carriage away: play ${card("cut_loose")} if it is your back one, or lay a card on it with ${fit("swing_coupling")}. The foe then has nothing to stand on, and hits you.`, also: ["can I lay a card on a carriage with a foe on it", "how do I remove a boarder", "there is an enemy on my carriage", "how do I free my carriage", "how do I get a foe off my train", "how do I knock a foe off my train", "how do I knock a Rustler off", "how do I get him off my wagon"] },
    { id: "aboard-hurts", q: "Does hitting a foe on my carriage hurt the carriage?", a: `No. Your hits never touch a carriage. A foe's hit can destroy one, and so does playing ${card("dead_mans_switch")}.`, also: ["can I damage my own carriage", "do my own hits knock carriages loose"] },
    { id: "aboard-dead", q: "Can a foe climb onto a dead carriage?", a: "Yes, if that is the carriage it is going for. Then every carriage that works goes on working.", also: ["can I use a dead carriage against boarders", "how do I stop a foe climbing onto my best carriage"] },
    { id: "aboard-empty", q: "What does a foe aboard do if I have no carriages?", a: "It has nothing to climb onto, so its hits land on you.", also: ["can a Rustler climb on an empty train", "should I leave my train empty against boarders"] },
    { id: "aboard-again", q: "Can a foe climb onto another carriage later in the fight?", a: "No. It climbs only with its first move. With no carriage under it, its hits land on you and all your carriages work.", also: ["will a foe climb on again after I uncouple its carriage", "does a Rustler board twice", "is my next carriage safe from a boarder"] },
  ],
  "t:aim": [
    { id: "aim-who", q: "Who do my carriages hit?", a: "Your carriages hit a foe standing on a carriage first, then the first foe ahead, then the first foe alongside. A foe aboard with no carriage to stand on comes last.", also: ["how do carriages choose a target", "which enemy does my train attack", "what do my carriages attack", "who do my cars shoot at", "which foe do my cars shoot", "who do my cars fire at"] },
    { id: "aim-choose", q: "Can I choose who my carriages hit?", a: `Yes, with ${card("semaphore")}. Play it at a foe, and your train hits that one until it falls.`, also: ["how do I make my train attack a certain foe", "can I aim my carriages", "how do I change the target of my train"] },
    { id: "aim-behind", q: "Why can't I hit the foe behind?", a: "A card you play can hit any foe: you choose which. Only your carriages choose for themselves, and they hit a foe ahead before one alongside.", also: ["can I hit a foe that is behind another", "can my cards hit any foe", "why can't I attack the guy behind", "why can't I hit the guy behind", "why can't I hit the one behind"] },
    { id: "aim-extra", q: "Does extra damage carry over to the next foe?", a: "No. What is left of a hit is lost. The next hit goes to the next foe.", also: ["is overkill damage wasted", "does damage spill over"] },
    { id: "aim-two", q: `What if I play one ${card("semaphore")} and couple another?`, a: "The one you played wins while its foe stands. After that, your train hits the foe with the least health.", also: ["which Semaphore wins", "do two Semaphores work together"] },
  ],
  "t:grit": [
    { id: "strength-fist", q: "What does the fist on a foe mean?", a: "The fist is Strength. By a foe's health, +1 means each of its hits does 1 more. In its next move, the fist is Strength the foe is about to gain.", also: ["what does the fist mean", "what is the +1 on enemies", "what does the fist with a number mean", "what does the fist +1 on enemies mean", "an enemy has a fist icon with 3", "what is the fist icon"] },
    { id: "strength-lose", q: "Can a foe lose its Strength?", a: `Only ${theFoe("hangman")} can: what its hook gave it goes when the ${foe("hook_car")} falls. Any other Strength stays for the whole fight.`, also: ["how do I remove Strength", "can I make a foe weaker", "does Strength wear off"] },
  ],
  "t:hook": [
    { id: "hook-decoy", q: "Can I choose what the hook takes?", a: "Yes. It takes the last card on your train, so lay a Cinder or a card you can spare at the back.", also: ["can the hook take a Cinder", "which carriage does the hook take"] },
    { id: "hook-stop", q: "How do I stop the hook from taking my carriage?", a: `Beat the ${foe("hook_car")}, and it takes no more. Until then it takes your back carriage every other turn, so keep a Cinder or a card you can spare at the back.`, also: ["can I stop the hook", "how do I save my carriage from the hook", "how do I protect my carriages from the hook"] },
    { id: "hook-back", q: "Do I get back the cards the hook took?", a: `Yes. The ${foe("hook_car")} holds every card it takes, and they drop into your discard pile when you beat it. You can't win the fight without beating it, so you never lose one for good.`, also: ["does the Hangman keep my cards", "are stolen carriages gone for ever", "what happens to the cards the hook takes", "where do the cards the hook takes go"] },
    { id: "hook-both", q: `Do I have to beat the ${foe("hook_car")} and ${theFoe("hangman")}?`, a: "Yes. The fight is won when both have fallen, and you can beat either one first.", also: ["can I win by beating only the Hangman", "can I ignore the Hook Car"] },
  ],
  "t:model": [
    { id: "model-win", q: `Do I have to beat the models to beat ${theFoe("company_town")}?`, a: `No. When ${theFoe("company_town")} falls, the fight is won, however many models stand.`, also: ["can I ignore the models", "should I kill the models or the town"] },
    { id: "model-reach", q: `How do I hit ${theFoe("company_town")} past its models?`, a: `Aim your cards at it, or play ${card("semaphore")} on it. Left alone, your carriages hit a model first. When ${theFoe("company_town")} falls, the fight is won.`, also: ["my train keeps hitting the models", "why won't my carriages hit the Town", "how do I beat the Company Town", "how do I beat the Town"] },
  ],
  "e:company_town": [
    { id: "town-crane", q: `What does the crane on ${theFoe("company_town")} mean?`, a: `The crane means ${theFoe("company_town")} builds a model if fewer than ${numberWord(t.townModels)} stand. With ${numberWord(t.townModels)} standing, it hits you and your back carriage for ${TOWN.shell} each instead.`, also: ["what does the Town do with the crane", "what is the crane over the Town"] },
  ],
  "t:smoke": [{ id: "smoke-see", q: "How do I see what a foe in the smoke will do?", a: `Hit it with anything this turn. With ${fit("headlamp")} you always see it.`, also: ["how do I see a hidden intent", "why can't I see the intent"] }],
  // ---- counts on cards ------------------------------------------------------------------------------------------------
  "t:past-your-hand": [
    { id: "past-whistle", q: `Do the ${draws} cards I start the turn with count for ${card("whistle_stop")}?`, a: "No. It counts only the cards you draw after those.", also: ["does the opening draw count for Whistle Stop", "what does past your hand mean"] },
  ],
  "r:swing_coupling": [
    { id: "uncouple-swing", q: `Can I use the old card the turn I lay another on it with ${fit("swing_coupling")}?`, a: `Yes. It is back in your hand at once, to play or lay for its cost. An old Cinder burns you for ${ash.burn} if you still hold it when you end your turn.`, also: ["where does the old card go with Swing Coupling", "can I replace a Cinder with Swing Coupling", "does Swing Coupling give me the card back", "can I use the old card this turn"] },
    { id: "swing-when", q: `When does a card I lay with ${fit("swing_coupling")} activate?`, a: "When you end your turn, together with the other cards you laid, from front to back.", also: ["does a card I lay on a carriage activate this turn", "does the new card activate at once with Swing Coupling"] },
  ],
  "c:dining_car": [
    { id: "dining-opening", q: `Do the ${draws} cards I start the turn with count for ${card("dining_car")}?`, a: "Yes. It counts every card you draw this turn, so as a carriage it gives you 1 energy at the start of each turn, unless it sits out.", also: ["does the opening draw count for Dining Car", "when does Dining Car give energy"] },
    { id: "dining-once", q: `Can ${card("dining_car")} give energy more than once a turn?`, a: "No. Only your third card of the turn does it.", also: ["does Dining Car trigger on the sixth card"] },
  ],
  "c:double_shift": [
    { id: "shift-front", q: `What does ${card("double_shift")} do as my front carriage?`, a: `${card("double_shift")} does nothing as your front carriage. It activates the carriage ahead of it, and there is none.`, also: ["does Double Shift work on the first car", "does Double Shift work at the front", "can I put Double Shift first"] },
    { id: "shift-two", q: `What if I put one ${card("double_shift")} behind another?`, a: `With two ${card("double_shift")}s in a row, the carriage ahead of them both activates three times in a pass. With one, it activates twice.`, also: ["what happens with two Double Shifts", "can Double Shift repeat a Double Shift", "two double shifts in a row good or bad", "are two Double Shifts good"] },
  ],
  "c:coupling_rod": [
    { id: "rod-where", q: `Where should I put ${card("coupling_rod")}?`, a: `Put ${card("coupling_rod")} at the front or the back of the train. The two carriages it swaps then each activate twice in a pass. Between two carriages, the one behind it moves ahead of it, misses its own turn and activates only once.`, also: ["what is the best place for Coupling Rod", "why did a carriage miss its turn after Coupling Rod"] },
  ],
  "c:dead_mans_switch": [
    { id: "switch-when", q: `When does ${card("dead_mans_switch")} go off?`, a: "Whenever its carriage leaves the train: destroyed, hooked, pulled off or uncoupled. It works even while it sits out.", also: ["does Dead Man's Switch work if I uncouple it", "does Dead Man's Switch work when it is hooked", "what counts as destroyed"] },
    { id: "switch-drag", q: `Does Drag stop the carriages ${card("dead_mans_switch")} activates?`, a: `No. When ${card("dead_mans_switch")} is destroyed, every other carriage activates, Drag or no Drag. Only a carriage with a foe on it doesn't.`, also: ["does Dead Man's Switch work under Drag", "does Dead Man's Switch activate carriages that sit out"] },
  ],
  "c:runaway_boiler": [
    { id: "boiler-every", q: `Does ${card("runaway_boiler")} double my Heat every turn?`, a: `Yes. Coupled, ${card("runaway_boiler")} doubles your Heat in every pass. Each turn it does, you lose 1 health for every ${t.boilerEvery} Heat you have left at the end. That can kill you, and Block doesn't stop it.`, also: ["does Runaway Boiler double every turn", "does a coupled Runaway Boiler hurt me every turn", "how much does Runaway Boiler hurt me"] },
    { id: "boiler-twice", q: `If ${card("runaway_boiler")} activates twice in a turn, does it hurt twice?`, a: "Yes. Each time doubles your Heat, and each adds its own damage when you end your turn.", also: ["does Runaway Boiler damage stack", "what if I highball with Runaway Boiler"] },
  ],
  "c:salvage_crew": [
    { id: "salvage-each", q: `Does ${card("salvage_crew")} draw for every hit?`, a: "No. It draws one card each time a carriage activates and hurts a foe, however many hits it lands.", also: ["how many cards does Salvage Crew draw", "does Salvage Crew count Block"] },
    { id: "salvage-where", q: `Does ${card("salvage_crew")} have to ride behind the carriage that hits?`, a: "No. It draws for a carriage ahead of it or behind it.", also: ["where should I put Salvage Crew", "does the place of Salvage Crew matter"] },
  ],
  // ---- the run --------------------------------------------------------------------------------------------------------
  "t:berth": [
    { id: "berth-first", q: "Does a Berth's carriage work on the first turn?", a: "Yes. It couples after your first draw, before the first pass.", also: ["is a Berth free", "when does the Berth card couple"] },
    { id: "berth-loose", q: "Does a Berth's carriage come back after it is destroyed?", a: "No, not in that fight. Its card goes to your discard pile, and you pay to lay it like any other. The next fight starts with it coupled again.", also: ["what if my Berth card is knocked loose", "does a Berth couple its card twice"] },
    { id: "berth-sold", q: "What if I sell or take out the card my Berth keeps?", a: "The Berth is empty, and you can choose another card for it. That one starts your next fight coupled.", also: ["can I change my Berth's card", "what happens to a Berth when I remove its card"] },
  ],
  "t:water": [
    { id: "water-heal", q: "How do I heal?", a: `Stop at Water to heal ${Math.round(10000 / eco.restHeal) === 3 ? "a third" : `${eco.restHeal / 100}%`} of your full health. You also heal ${eco.healAfterCase.regular} after each fight, and all you have lost when you beat an act's boss. On Hard a fight heals ${eco.healAfterCase.hard}, and a boss ${eco.bossHealMissing.hard / 100}% of what you have lost.`, also: ["how do I get health back", "can I recover health", "do I heal between fights", "do I heal after a fight", "where can I rest"] },
    { id: "water-better", q: "How do I make a card better?", a: "Stop at Water and choose the engine shed in place of healing. The card you pick is better for the rest of the run.", also: ["how do I upgrade a card", "where can I upgrade", "how do I improve my cards"] },
  ],
  "t:shop": [{ id: "shop-remove", q: "How do I take a card out of my deck?", a: `Pay the shop: ${eco.removal.base} the first time, and ${eco.removal.step} more each time after. The shop takes one card a visit. The Offer in Act 2 takes a card too, and pays you for it.`, also: ["how do I remove a card", "how do I get rid of a Headbutt", "how do I thin my deck"] }],
  "t:hard": [
    { id: "hard-what", q: "What changes on Hard?", a: `On Hard, bosses and the foes of hard fights have ${TOUGHER} more health, and plain fights are the same. You heal less after a fight and between acts, and an ${game.content.cards[game.content.hardJunk]!.name} sits in your deck.`, also: ["what does hard mode change", "how much harder is Hard"] },
  ],
  "u:train.cars": [
    { id: "carriage-when", q: "Do my carriages activate on the turn I lay them?", a: "Yes. A carriage activates once as you end the turn you lay it, then once at the start of every turn after, unless a foe stands on it or Drag holds it.", also: ["do my cars fire the turn I put them down", "does a new car fire right away", "when do my cars fire", "when do my cars go off"] },
  ],
  "t:deck": [
    { id: "deck-start", q: "What cards do I start with?", a: `You start with ${STARTS_WITH}. On Hard you also have an ${game.content.cards[game.content.hardJunk]!.name}, which can't be played and never leaves your deck.`, also: ["what is my starting deck", "how many cards do I start with", "what is in my deck at the start"] },
  ],
  "t:map": [
    { id: "map-unknown", q: "What is an Unknown stop on the map?", a: `You see what it is when you get there. The only one is The Offer, in Act 2: it buys a card from you, and you can say no.`, also: ["what does Unknown mean", "what does the question mark on the map mean", "what is at the Unknown stop"] },
  ],
  "t:boss": [
    // The last act stays the wiki's secret (packages/wiki/src/ask.ts `hiddenAct`): its number is said and its boss is not.
    { id: "boss-last", q: "How do I beat the last boss?", a: `The wiki leaves the boss of Act ${game.content.acts.length} for you to find. When you meet it, hover over it, or hold it, to read the order of its moves.`, also: ["how do I beat the Devil", "how do I kill the Devil", "who is the last boss", "who is the final boss", "what does the last boss do", "how do I beat Act 3"] },
  ],
  "u:train.end": [
    { id: "run-saved", q: "Is my run saved if I stop?", a: "Yes. The game saves everything you do, even in the middle of a fight. Press CONTINUE on the title to go on where you stopped.", also: ["can I stop and play later", "does the game save", "how do I save", "can I close the game in the middle of a fight", "do I lose my run if I close the page"] },
    { id: "run-long", q: "How long is a run?", a: `A run is ${numberWord(game.content.acts.length)} acts of ${numberWord(STOPS)} stops each, and the last stop of an act is its boss. Beat the boss of Act ${game.content.acts.length} and you have won.`, also: ["how many acts are there", "how many stops are there in an act", "when does a run end", "how do I win", "how do I win the game", "how do I win a run", "what is the goal"] },
    { id: "fight-win", q: "How do I win a fight?", a: `Beat every foe. Against ${theFoe("company_town")}, beat the Town itself and the fight is won.`, also: ["what ends a fight", "how do I beat a fight", "do I have to kill everything"] },
  ],
};
