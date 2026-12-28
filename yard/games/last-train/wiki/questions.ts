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
import { FOES, HARD } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey, FoeKey } from "../content/keys.ts";
import { BOTTLES } from "../content/bottles.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { FoeWord } from "../mechanics/train/foe-words/rows.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { capital, numberWord } from "../mechanics/train/say.ts";
import { HOOKED } from "./parts.ts";
import { OWN } from "./road.ts";
import { CLIMBS_AGAIN, actOn, cardsThat, fittingNumber, limitWith, MOVES_FIRST, numberOn, spendsHeat } from "./reads.ts";

const t = trainTuning(game);
const ash = ashTuning(game);
const eco = game.content.economy;
const MOST = capital(numberWord(t.cap));
const draws = numberWord(game.content.tuning.draw);
const card = (k: CardKey): string => KINDS[k].name;
const fit = (k: FittingKey): string => FITTINGS[k].name;
const foe = (k: FoeKey): string => FOES[k].name;
/** A foe's name inside a sentence, where its article is no capital: "beat the Company Town". */
const theFoe = (k: FoeKey): string => foe(k).replace(/^The /, "the ");

/** Names in a list: "Ash Hopper, Clinker's Rake and Spark Shower". */
const listed = (xs: readonly string[], last: "and" | "or" = "and"): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)}`);
/** The deck a run starts with, by kind: "five Headbutts and five Braces". */
export const STARTS_WITH = ((): string => {
  const kinds = [...new Set(game.content.starterDeck)];
  return listed(kinds.map((id) => ((n) => `${numberWord(n)} ${game.content.cards[id]!.name}${n === 1 ? "" : "s"}`)(game.content.starterDeck.filter((x) => x === id).length)));
})();
/** The foes met before the last act that put Drag on your train. */
const DRAGS = listed(Object.values(FOES).filter((f) => f.act < 3 && f.cycle.some((m) => m.does.some((d) => "train" in d && d.train === "drag"))).map((f) => `the ${f.name.replace(/^The /, "")}`));
const TOWN = FOES.company_town.data.town!;
const BURSTS = FOES.bessemer.data.bursts!;
const QUEENS = FOES.riverboat_queen.data.bets!;
/** The first turn Doctor Sulfur hands out so many bottles on, and what each of them gives. */
const bottlesFrom = (n: number): number => FOES.medicine_show.data.bottles!.findIndex((b) => b.length === n) + 1;
const [ENERGY, DRAWS] = [BOTTLES.horsepower.played[0][0].n, BOTTLES.eye_opener.played[0][0].n];
/** The Block Doctor Sulfur's third act gives him. */
const ACTS = FOES.medicine_show.cycle.map((m) => m.name);
const SHOW_CURE = FOES.medicine_show.cycle.flatMap((m) => m.does).flatMap((d) => ("train" in d && d.train === "cure" ? [d.n ?? 0] : []))[0]!;
/** The Cinders it puts in the discard pile itself. */
const ASH = FOES.bessemer.cycle.flatMap((m) => m.does).flatMap((d) => ("train" in d && d.train === "ash" ? [d.n ?? 0] : []))[0]!;
/** The number of a foe's word on Regular, and on Hard after it, as its page has both (parts.ts). */
function onBoth(foe: FoeKey, word: FoeWord): string {
  const [regular, hard] = [FOES, HARD].map((all) => all[foe].cycle.flatMap((m) => m.does).flatMap((d) => ("train" in d && d.train === word ? [d.n ?? 0] : []))[0]!);
  return regular === hard ? `${regular}` : `${regular} (${hard} on Hard)`;
}
/** The places beside the Devil's table as the fight starts, and what his dinner hits for each of them. */
const TABLE = FOES.devil_table.data.beside!.n;
/** What each card kept adds to a hit of the Devil's in the moon. */
const MOON = FOES.devil_moon.data.moon!.kept;
const DINNER = onBoth("devil_table", "serve");
/** What the Copy Works' other hit begins at, before what its copies give. */
const COPIES = onBoth("copy_works", "copies");
/** An act's stops on the map, its boss the last. */
const STOPS = game.content.map!.rows + 1;
/** What a coupled Slingshot adds to a Cinder. */
const SLUNG = (actOn("slingshot", "coupled", "while") as { readonly n?: number }).n;
const JUNK = game.content.cards[game.content.hardJunk]!.name;
const WIDE = t.highball + t.wideOpen;

/** A hit on a carriage used to show who takes what: past its soak, with no Block. */
const BIG = t.hold + 6;
const HEAD = { played: numberOn("headbutt", "played", "hit"), coupled: numberOn("headbutt", "coupled", "hit") };
/** The Block a coupled Ash Blanket gives for each Cinder that burns. */
const PER_CINDER = ((): number => {
  const a = actOn("ash_blanket", "coupled", "on").then.find((x) => x.do === "block");
  if (a?.do !== "block") throw new Error("wiki/questions.ts: a coupled Ash Blanket gives no Block for a Cinder");
  return a.n;
})();
/** What a coupled Buckshot deals, once and with two cows aboard, and how often. */
const SHOT = { n: numberOn("buckshot", "coupled", "hit"), times: `${numberWord(actOn("buckshot", "coupled", "hit").times ?? 1)} times` };
/** The Heat a coupled Well Done waits for. */
const DONE = actOn("well_done", "coupled", "if").when.least ?? 1;

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- the train ------------------------------------------------------------------------------------------------------
  "t:train": [
    { id: "train-keeps", q: "Do my carriages stay on for the next fight?", a: `No, except a ${card("carry_on")} and the card in a ${fit("first_class_berth")}: they start each fight coupled. A ${card("carry_on")} also couples the top card of your draw pile ahead of it. Every other carriage is empty, and the cards you coupled are back in your deck.`, also: ["do coupled cards come back after a fight", "can I keep a carriage for the next fight", "why are two cards coupled already as the fight starts", "do I lose the cards I couple when the fight ends", "does my train carry over between fights", "do my cards stay on the train next fight"] },
  ],
  "t:locomotive": [
    { id: "locomotive-hit", q: "Can a foe hit the locomotive?", a: "No. No foe can hit the locomotive or the caboose. A hit lands on a carriage or on you.", also: ["can the engine be destroyed", "can my engine take damage", "does the locomotive have health"] },
    { id: "locomotive-flame", q: "What is the number by the flame on my locomotive?", a: "The number by the flame is your Heat. Some cards generate Heat and others spend it, and what you don't spend is there next turn. The flame comes with the first thing in your run that does either.", also: ["what is the fire number on my engine", "what does the number on the engine mean", "what is the flame on my train", "the flame says 6 what is that", "what is the flame"] },
  ],
  "t:carriage": [
    { id: "carriage-gap", q: "Do I have to fill my carriages in order?", a: "No. Couple a card on any empty carriage. An empty one between two others changes nothing: the train goes on to the next card.", also: ["does an empty carriage in the middle matter", "can I leave a gap in my train", "does it matter which carriage I use first", "do I have to fill my flatcars in order"] },
    { id: "carriage-full", q: "What can I do when all my carriages are full?", a: `Play cards from your hand, or take a card off your back carriage with ${card("cut_loose")}. With ${fit("swing_coupling")}, or with ${card("all_change")} coupled, you can also couple a card on a loaded carriage, and the old card goes back to your hand.`, also: ["no empty carriage", "no free flatcar", "can I replace a carriage", "my train is full", "can I lay a card on a carriage that already has one", "can I put a card on a wagon that already has one", "what if every wagon has a card", "what happens if my train is full"] },
    { id: "carriage-more", q: "How do I get more carriages?", a: `You get another carriage at each Pick-up stop on the map, for the rest of the run, up to ${numberWord(t.cap)}. ${fit("old_flatcar")} adds ${numberWord(fittingNumber("old_flatcar", "moreCars"))} more. ${fit("long_siding")} hangs ${numberWord(fittingNumber("long_siding", "boxcars"))} empty boxcars behind your train, which take hits and hold no card.`, also: ["how do I make my train longer", "how do I get a longer train", "how do I get more flatcars"] },
    { id: "carriage-most", q: "How many carriages can I have?", a: `${MOST}. Riders bring them until you have that many, and then ${OWN ? `a rider's takes the place of a plain one, and you get ${t.pickUpAtCap} money` : `${t.pickUpAtCap} money instead`}. A fitting moves that limit with your train: with ${fit("old_flatcar")} it is ${limitWith("old_flatcar")}, with ${fit("flying_switch")} or ${fit("gravity_yard")} ${limitWith("flying_switch")}.`, also: ["what is the most carriages I can have", "what is the carriage limit", "what is the maximum number of carriages", "how long can my train get", "how many flatcars can I have"] },
    { id: "carriage-few", q: "Why do I have only five carriages?", a: `You start with ${numberWord(t.startFlatcars)}, Buck brings one at the first switch, and each rider from a Pick-up brings one more. ${HOOKED} takes your back one until you beat that foe. Point at your caboose: it says how many you have, and who has one of yours.`, also: ["why do I have only four carriages", "don't I start with five carriages", "why do I have fewer carriages than I should", "I took a rider and have no more carriages than before", "shouldn't I have six carriages"] },
    { id: "carriage-free", q: "Do carriages cost energy each turn?", a: "No. You pay once, when you couple the card. After that it costs no energy, however often it activates.", also: ["do I pay for a carriage every turn", "is a coupled card free after the first turn"] },
    { id: "carriage-move", q: "Can I move my carriages around?", a: `Yes, with ${card("moove_over")}: drag a carriage to any other place, as often as you like while the card lets you. Coupled, it has the first one you move each turn activate. ${card("coupling_rod")} swaps two of them. No other card moves one. Or take your back carriage off with ${card("cut_loose")}, and couple its card on another one.`, also: ["can I move my wagons", "can I change the order of my carriages", "can I swap two cars"] },
    { id: "carriage-draw", q: "Can I draw a card while it is a carriage?", a: "No. A coupled card is out of your draw until it leaves the train or the fight ends.", also: ["does a coupled card come back to my hand", "is a carriage still in my deck", "will I draw a card I coupled"] },
    { id: "carriage-worth", q: "When is coupling a card better than playing it?", a: `When it will ride for a while. A ${card("headbutt")} deals ${HEAD.played} played. Coupled, it deals ${HEAD.coupled} as you end your turn and ${HEAD.coupled} in each pass, so by the second pass it has done as much.`, also: ["is it better to play a card or couple it", "is it better to lay or play", "play or couple", "is it better to play or lay a card", "should I lay or play a card"] },
  ],
  // ---- playing and laying ---------------------------------------------------------------------------------------------
  "t:play": [
    { id: "play-cant", q: "Why can't I play this card?", a: `It costs more energy than you have left: hover over the card, or hold it, and it says so. Or it is an ${JUNK}, which can't be played, only coupled.`, also: ["why is my card greyed out", "why won't my card play", "why can't I use a card", "the game won't let me play a card", "why can't I play this"] },
    { id: "play-lost", q: "How often does a destroyed carriage do its Play line?", a: `With ${card("go_down_swinging")} coupled, once in your turn and once more in the foes' turn. Couple the same card again and lose it again in the same turn, and it does nothing the second time. A Cinder and a boxcar have no Play line, so they do nothing.`, also: ["how often does Go Down Swinging work", "can a carriage do its Play line twice in a turn", "does Go Down Swinging work on a Cinder", "what does a Cinder do with Milk It"] },
  ],
  "t:couple": [
    { id: "lay-back", q: "Can I take back a card I coupled?", a: "Yes, until you end your turn. Press the card on its carriage, and it is back in your hand with the energy it cost. If you coupled it on a loaded carriage, or have since played a card that counts the cards you coupled, press UNDO instead.", also: ["can I undo laying a card", "I laid the wrong card", "how do I take a card back off a carriage", "how do I take a card back off a flatcar", "can I change my mind after I lay a card"] },
    { id: "lay-zero", q: "Does a 0-cost card cost anything to couple?", a: `Yes. It costs ${t.layFloor} to couple, though it is free to play. Only a card that says "Couple for 0" costs nothing.`, also: ["is it free to lay a card that costs 0", "why does my free card cost 1 to couple", "how much does it cost to couple a 0 energy card"] },
    { id: "lay-now", q: "Does a card I couple do anything before the foes act?", a: "Yes. It activates once when you end your turn, before the foes act.", also: ["does a card I lay do anything this turn", "when does a laid card start working", "does a card work the turn I couple it", "how long until a coupled card activates"] },
    { id: "lay-many", q: "How many cards can I couple at once?", a: "As many as you have energy and empty carriages for.", also: ["how many cards can I lay in one turn", "can I couple more than one card a turn", "can I lay two cards in the same turn"] },
    { id: "lay-order", q: "If I couple two cards, which activates first?", a: "The one nearer the locomotive. They activate from front to back.", also: ["what order do laid cards activate in", "does the order I lay cards in matter"] },
    { id: "lay-one-highball", q: "What if I couple a card and Highball in the same turn?", a: "It activates twice when you end your turn, once by itself and once in the Highball, and the foes act after that. Your next pass makes it three.", also: ["does a card I just laid activate in the highball", "can I lay and highball together", "does a new carriage join the highball"] },
    { id: "lay-activate", q: "Can I activate a card I coupled this turn?", a: `No. It starts as you end your turn, so ${card("double_shift")} and ${card("open_her_up")} skip it. One you couple on a loaded carriage, with ${fit("swing_coupling")} or ${card("all_change")}, is there at once, and they do activate that one.`, also: ["does Open Her Up activate a card I just laid", "can I use Double Shift on a card I just laid"] },
    { id: "lay-switch", q: `Which card does ${fit("flying_switch")} couple for free?`, a: "The first one you couple each turn, on whichever carriage. So couple the card that costs the most first.", also: ["does Flying Switch pay for my first card", "how do I get the most from Flying Switch"] },
    { id: "couple-play", q: "What is the difference between Play and Couple?", a: "Play is what a card does once, when you use it from your hand. Couple is what it does on a carriage, once you put it there: at the end of that turn and every turn after.", also: ["what do the two lines on a card mean", "why does a card have Play and Couple", "why do cards have two effects"] },
  ],
  // ---- the pass and activating ----------------------------------------------------------------------------------------
  "t:pass": [
    { id: "pass-first", q: "Is there a pass on the first turn of a fight?", a: "Yes, but your carriages are empty, so nothing happens unless you have a Berth or a Carry On.", also: ["does my train do anything on turn one", "why did nothing happen on the first turn"] },
    { id: "pass-order", q: "Does the order of my carriages matter?", a: `Yes. They activate from front to back, so a ${card("coal_shovel")} ahead of a ${card("steam_hammer")} pays for its hit in the same pass. A ${card("coal_shovel")} behind the ${card("steam_hammer")} pays for its hit in the next pass.`, also: ["where should I put a carriage", "which carriage should go first", "should heat carriages go in front"] },
    { id: "pass-draw", q: "Can I use cards a carriage draws in the pass?", a: "Yes. The pass comes before you play anything, so they are in your hand this turn.", also: ["do carriages draw before my turn", "when does Mail Car draw"] },
  ],
  "t:activate": [
    { id: "activate-number", q: "What does the number over a carriage mean?", a: "What the carriage does if it activates now. It is the hit before a foe's Block takes any of it. A second number, in outline, is what it does as your next turn starts, where that is different. What your foes will really lose is on their health.", also: ["what is the number above my carriage", "how much damage does my carriage do", "what does the outlined number mean", "why are there two numbers over my carriage"] },
    { id: "activate-boarded", q: "Can I activate a carriage a foe is standing on?", a: "No. It does nothing until the foe is beaten, whatever tries to activate it.", also: ["does Double Shift work on a boarded carriage", "can a card activate a carriage with an enemy on it"] },
    { id: "activate-dragged", q: "Can I activate a carriage that Drag is holding?", a: `Yes, once the pass is over. Play ${card("double_shift")} and your back carriage activates, Drag or no Drag.`, also: ["does Drag stop Double Shift", "can a card activate a carriage that is sitting out"] },
    { id: "activate-listens", q: `What happens if I activate a ${card("dining_car")}?`, a: `Nothing happens. ${card("dining_car")} gives energy when you draw your third card, not when it activates. ${card("salvage_crew")} and ${card("dead_mans_switch")} are the same: each waits for what its line names.`, also: ["does Double Shift work on Salvage Crew", "can I set off Dead Man's Switch with Double Shift", "does Double Shift work on Dining Car"] },
    { id: "activate-loop", q: "Can two carriages activate each other for ever?", a: "No. One card can't activate the same carriage twice in one chain, so it stops.", also: ["can I make an infinite loop", "do two Double Shifts loop"] },
    { id: "activate-rods", q: "Can one Coupling Rod activate another?", a: `Yes, but it stops there: the one it activates can't activate a ${card("coupling_rod")} in turn.`, also: ["do two Coupling Rods work together", "does Coupling Rod activate Coupling Rod"] },
  ],
  "t:repeat": [
    { id: "repeat-highball", q: "Do my carriages repeat in a Highball?", a: `Yes, each one that has already activated this turn. So a ${card("flywheel")} at the back hits hard in a Highball: every carriage ahead of it has just repeated.`, also: ["does Flywheel get stronger in a highball", "does a highball count as repeats for Flywheel"] },
    { id: "repeat-first", q: "What counts as a repeat?", a: "A repeat is a carriage that activates again in the same turn, whatever sets it off. If Drag held a carriage in the pass, the first time a card activates it is no repeat.", also: [`why didn't ${card("flywheel")} hit harder`, "is every activation by a card a repeat", "when is an activation a repeat"] },
    { id: "repeat-laid", q: "Does a card repeat the turn I couple it?", a: "Not by itself: as you end the turn, it activates for the first time. If you Highball that turn, it activates a second time, and that is a repeat.", also: ["is a new carriage a repeat", "does coupling a card count as a repeat"] },
    { id: "repeat-spends", q: `Does a repeated ${card("steam_hammer")} spend Heat again?`, a: `Yes. It spends ${numberOn("steam_hammer", "coupled", "spend")} Heat for each hit. If you don't have the Heat, the repeat does nothing.`, also: ["does Double Shift cost Heat", "do I pay Heat twice when a carriage is activated again"] },
    { id: "flywheel-where", q: `Where should I put ${card("flywheel")}?`, a: "Behind the cards that activate other carriages. It hits for the repeats made before its own turn, and in a Highball every carriage ahead of it is one. Each repeat counts once: activated again the same turn, it hits only for the repeats since.", also: ["does it matter where Flywheel rides", "why does my Flywheel carriage do no damage", "does Flywheel count the same repeat twice"] },
    { id: "bell-first", q: `What does ${fit("brass_bell")} do if my front carriage sits out?`, a: `${fit("brass_bell")} repeats the first carriage that does activate, in the pass and in a Highball.`, also: ["does Cowbell work in a highball", "which carriage does Cowbell repeat"] },
  ],
  "t:sit-out": [
    { id: "sit-out-why", q: "Why did my carriage do nothing in the pass?", a: "A carriage does nothing in the pass when a foe stands on it, or when it is near the back and Drag holds it. It also does nothing when its Couple line needs something you don't have, such as Heat, Block or a Cinder.", also: ["my carriage isn't working", "why didn't my carriage activate", "why is my back carriage not doing anything", "why didn't my car do anything this turn", "why did my car not fire", "why is my wagon not working"] },
    { id: "sit-out-hit", q: "Can a carriage that sits out still be hit?", a: "Yes. It still rides, and it still counts as your front or back carriage.", also: ["is a dragged carriage safe", "can foes destroy a carriage that isn't working"] },
    { id: "sit-out-listens", q: `Does ${card("salvage_crew")} draw while it sits out the pass?`, a: `No. A carriage that sits out does nothing in that pass, and draws again for what happens after it. ${card("dead_mans_switch")} and ${card("powder_car")} still go off when their own carriage is destroyed, and a line that changes a rule, such as ${card("dead_ringers")}', goes on in the pass too.`, also: ["does Dining Car work under Drag", "do carriages that listen still work when they sit out"] },
  ],
  // ---- Heat -----------------------------------------------------------------------------------------------------------
  "t:heat": [
    { id: "heat-carries", q: "Does Heat carry over to the next turn?", a: "Yes. It stays until you spend it or the fight ends.", also: ["do I lose my Heat at the end of the turn", "does Heat reset", "can I save up Heat", "does Heat go down"] },
    { id: "heat-hurts", q: "Does holding a lot of Heat hurt me?", a: `No, unless you played ${card("runaway_boiler")} or it activated this turn. Then you take 1 damage for every ${t.boilerEvery} Heat you have left at the end of your turn, after the cards you coupled and any Highball.`, also: ["is too much Heat bad", "can I overheat", "is there a limit on Heat"] },
    { id: "heat-short", q: "What if I don't have enough Heat for a card?", a: `It spends none and does nothing, unless its line says what it does without. ${card("steam_hammer")} is one that spends what you have: played with no Heat, it still deals ${actOn("steam_hammer", "played", "hit").plus ?? 0}.`, also: ["not enough Heat", "what happens when a carriage can't pay its Heat", "can I play Steam Hammer with no Heat"] },
    { id: "heat-same-pass", q: "Can one carriage spend the Heat another generates in the same pass?", a: "Yes, if the one that generates it is ahead of it.", also: ["is Heat ready at once", "can Steam Hammer use Coal Shovel's Heat straight away"] },
    { id: "heat-energy", q: "What is the difference between Heat and energy?", a: "Energy pays for playing and coupling cards, and it fills up again every turn. Heat is steam that some cards generate and others spend, and it stays until you spend it.", also: ["is Heat the same as energy", "does playing a card cost Heat"] },
    { id: "heat-cards", q: "Which cards need Heat, and which need Cinders?", a: `${listed(cardsThat(spendsHeat))} spend Heat. ${listed(cardsThat("burn"))} burn Cinders.`, also: ["do the fire cards need Cinders or Heat", "which cards spend Heat", "what can I spend Heat on"] },
    { id: "heat-highball", q: "Do I generate Heat again in a Highball?", a: "Yes. Every carriage does its whole Couple line again, so it generates its Heat again, and spends it again too.", also: ["do I make Heat again in a highball", "does a highball double my Heat", "do Heat carriages work in a highball"] },
  ],
  // ---- Drag -----------------------------------------------------------------------------------------------------------
  "t:drag": [
    { id: "drag-highball", q: "Does Drag stop a Highball?", a: "No. Every carriage activates past it, and then all your Drag is gone.", also: ["does a highball ignore Drag", "do dragged carriages activate in a highball", "what does Drag do to a highball"] },
    { id: "drag-clear", q: "How do I get rid of Drag?", a: `Highball, play ${card("sand_the_rails")}, or beat every foe ahead and alongside. It never wears off by itself.`, also: ["how do I remove Drag", "does Drag wear off", "does Drag go away", "how do I clear Drag", "how do I stop Drag"] },
    { id: "drag-grows", q: "Why does my Drag keep going up?", a: `Foes such as ${DRAGS} keep adding to it, and it never wears off by itself.`, also: ["why is the Drag number going up", "who gives me Drag", "why do I have so much Drag"] },
    { id: "drag-build", q: "Is it good to let Drag build up?", a: "No. Drag never helps you, and each one holds one more carriage out of the pass. One Highball clears all of it, however much there is.", also: ["should I let Drag build up", "does Drag ever help me"] },
    { id: "drag-new", q: "Does Drag stop a card I just coupled?", a: "Not this turn: it activates once when you end your turn. From the next pass on, Drag can hold it like any other carriage.", also: ["does a new carriage work under Drag", "does Drag affect coupling"] },
    { id: "drag-dead", q: "Can a dead carriage take Drag for me?", a: "Yes. Couple a Cinder at the back, and it is the carriage that sits out, so one that works doesn't.", also: ["does Drag count a Cinder on the train", "how do I protect my carriages from Drag", "does a laid Cinder count for Drag"] },
    { id: "drag-kill", q: "Does Drag go away when I beat the foe that put it there?", a: "Only if no other foe is left ahead or alongside. Otherwise it stays.", also: ["does killing the Yard Bull remove Drag", "do I keep Drag after the foe falls"] },
    { id: "drag-again", q: "If I Highball, will Drag hold my next pass?", a: "Drag holds your next pass only if a foe adds more this turn, because the Highball clears it before the foes act. So clear it on a turn when no foe is about to add Drag.", also: ["why do I still have Drag after a highball", "when should I highball to clear Drag", "when should I clear Drag"] },
  ],
  // ---- the lever ------------------------------------------------------------------------------------------------------
  "t:highball": [
    { id: "highball-before-foes", q: "Does a Highball come before the foes act?", a: `Yes, so a foe it beats makes no move. On Hard some foes are an exception, and a sign on them says so. These move before a Highball: ${listed(MOVES_FIRST)}. In the last act there are some that move before they fall.`, also: ["do my carriages hit first in a highball", "is a highball before the enemy turn", "why did it hit me before my highball"] },
    { id: "highball-boarded", q: "Does a carriage with a foe on it activate in a Highball?", a: "No. It sits out until you beat the foe. A Highball goes past Drag, not past a foe.", also: ["does a highball free a boarded carriage", "do boarded carriages activate in a highball"] },
    { id: "highball-cinders", q: "How many Cinders does a Highball drop?", a: `One for every carriage that activated in it: three carriages drop three. One a foe stands on doesn't count, and neither does a dead carriage, unless ${card("dead_ringers")} has it activate.`, also: ["how many Cinders will I get", "do I get a Cinder for every carriage", "does a dead carriage drop a Cinder", "how many Cinders does a Highball throw"] },
    { id: "highball-idle", q: "Does a carriage that did nothing in a Highball still count for its Cinders?", a: `Yes, if it activated. A ${card("steam_hammer")} with no Heat to spend counts like any other.`, also: ["does Steam Hammer drop a Cinder with no Heat", "do all my carriages drop a Cinder"] },
    { id: "highball-twice", q: "Can I Highball twice in one turn?", a: `Yes, with ${card("open_her_up")}. Play it for one, then call another as you end your turn. Each drops its own Cinders.`, also: ["can I use two highballs", "does Open Her Up stack with a highball"] },
    { id: "highball-often", q: "How often can I Highball?", a: "You can Highball every time you end your turn, if you have the energy. A fight has no limit.", also: ["how many times can I highball in one fight", "can I highball every turn", "is there a limit on highballs"] },
    { id: "highball-cost", q: "What does a Highball cost me?", a: `A Highball costs ${t.highball} energy, or ${fittingNumber("bigger_whistle", "highballCost")} with ${fit("bigger_whistle")}. It also puts a Cinder in your discard pile for every carriage that activated.`, also: ["does a highball cost anything", "is a highball free", "how much energy does a highball cost"] },
    { id: "highball-new-pass", q: "Do I still get my next pass after a Highball?", a: "Yes. The Highball is extra. The train makes its pass at the start of your next turn as always.", also: ["does a highball replace the pass", "do I lose my next pass if I highball"] },
  ],
  "t:wide-open": [
    { id: "wide-more", q: "What does Wide open do that a Highball doesn't?", a: `It sets your whole train alight first, for ${t.wideOpen} energy more. Every carriage activates twice in it and twice in your next pass, and then your whole train burns up.`, also: ["what is the difference between a Highball and Wide open", "Highball or Wide open", "is Wide open better than a Highball", "what does the last notch do"] },
    { id: "wide-lose", q: "Do I lose my train if I go Wide open?", a: `For a turn. As your next turn ends every carriage burns up, and each deals ${t.burnUp} damage to every foe. As the turn after starts the cards are back in your hand, and you can couple them again.`, also: ["does Wide open destroy my carriages", "what happens to my train after Wide open", "is my train gone after Wide open", "do I get my cards back after Wide open"] },
    { id: "wide-laid", q: "Does Wide open set a card I couple this turn alight?", a: "Yes. It is on your train by then.", also: ["does a new carriage burn with Wide open", "can I lay a card and go Wide open"] },
    { id: "wide-cinders", q: "Does Wide open drop more Cinders than a Highball?", a: "No. It drops one for every carriage, and a carriage that activates twice counts once.", also: ["how many Cinders does Wide open drop", "does an alight carriage drop two Cinders"] },
    { id: "wide-empty", q: "Can I go Wide open with no carriages?", a: "No. You need a card on your train, or one you couple this turn.", also: ["why can't I go Wide open", "why is Wide open greyed out"] },
  ],
  "t:alight": [
    { id: "alight-when", q: "When does a carriage I set alight burn up?", a: "As your next turn ends. Until then it activates twice in each pass.", also: ["how long does a carriage burn", "how long is a carriage alight", "when does my carriage burn up", "how many turns until it burns up"] },
    { id: "alight-foe", q: "A foe set my carriage alight. How long do I have?", a: "One turn. The carriage activates twice in your next pass, and burns up as that turn ends.", also: ["what do I do about a burning carriage", "a foe set my train on fire", "is it bad when a foe sets my carriage alight"] },
    { id: "alight-out", q: "Can I stop a carriage from burning up?", a: `Yes, by taking it off your train first. ${card("cut_loose")} puts your back carriage's card in your hand. ${card("fire_drill")} puts out every fire on your train. ${fit("fire_bucket")} saves the first two carriages of a fight that would burn up, and ${fit("fireproof_paint")} your front carriage every time.`, also: ["how do I put out a fire", "how do I save a burning carriage", "can I put the fire out"] },
    { id: "alight-lost", q: "Do I lose a card that burns up?", a: "No. It comes back to your hand as your next turn starts, and you can play it or couple it again. With ten cards in your hand already, it stays in your discard pile.", also: ["is a burned carriage gone for ever", "do I get my card back after it burns up"] },
    { id: "alight-again", q: "What if I set an alight carriage alight again?", a: "Nothing changes. It activates twice in a pass, not more, and it burns up when it was going to.", also: ["does lighting a carriage twice make it activate three times", "can I keep a carriage burning longer", "does Kerosene reset the fire"] },
    { id: "alight-drag", q: "Does an alight carriage activate under Drag?", a: "No. Drag holds it out of the pass like any other, and it burns up all the same. A Highball gets it moving, and it activates twice in that.", also: ["does fire beat Drag", "does an alight carriage sit out", "does an alight carriage work with a foe on it"] },
    { id: "alight-repeat", q: "Does an alight carriage's second time count as a repeat?", a: "Yes. It is the same carriage activating again in the same turn.", also: ["does Flywheel count alight carriages", "does fire count for repeats"] },
    { id: "alight-switch", q: `Does burning up set off ${card("dead_mans_switch")} and ${card("powder_car")}?`, a: "Yes. A carriage that burns up is destroyed, and that sets off either one.", also: ["does burning up count as destroyed", "what happens when Powder Car burns up"] },
  ],
  "t:cows-aboard": [
    { id: "cows-each", q: "Does a cow add to every hit a carriage makes?", a: `Yes. ${card("buckshot")} coupled deals ${SHOT.n} damage ${SHOT.times}, and with 2 cows aboard it deals ${SHOT.n + 2} damage ${SHOT.times}.`, also: ["what do cows do", "what is a cow for", "do cows work with Buckshot", "what does the number of cows mean"] },
    { id: "cows-heat", q: "Do cows make a carriage generate more Heat?", a: `No. They add to damage and Block alone. Only ${card("cowpower")} has them add to its Heat and to the cards it draws, and nothing has them add to its energy.`, also: ["do cows help Coal Shovel", "do cows make Mail Car draw more", "what does Cowpower do", "do cows add to energy"] },
    { id: "cows-lost", q: "What happens to the cows when their carriage is destroyed?", a: "They climb aboard the next carriage behind, or else the one ahead. With no carriage left they go to the cab. As your turn ends, they climb aboard the front card you coupled this turn.", also: ["do I lose my cows", "where do the cows go", "do cows burn up", "do cows die"] },
    { id: "cows-hand", q: "Do my cows help the cards I play?", a: "No. They add to their own carriage's Couple line, and to no card from your hand.", also: ["do cows count when I play a card", "do cows help my attacks"] },
    { id: "cows-none", q: `What if I play ${card("cowhand")} with no carriages?`, a: "The cow waits in the cab. As your turn ends, it climbs aboard the front card you coupled this turn.", also: ["where does the cow go if my train is empty", "what is a cow in the cab"] },
  ],
  // ---- Cinders and the ash --------------------------------------------------------------------------------------------
  "t:cinder": [
    { id: "cinder-rid", q: "How do I get rid of Cinders?", a: `Play them for ${ash.costs} energy each, burn them with ${listed(cardsThat("burn"), "or")}, or hold them and lose ${ash.burn} health for each. Each way they are gone for the rest of the fight.`, also: ["what do I do with Cinders", "how do I remove a Cinder", "how do I clear Cinders from my hand"] },
    { id: "cinder-play", q: "What does a Cinder do when I play it?", a: `By itself nothing, but it is gone. With ${fit("asbestos_gloves")} or a ${card("slingshot")} it also deals damage to the foe you drop it on, and the two add up.`, also: ["can I play a Cinder", "why would I play a Cinder", "do the Gloves and Slingshot add up", "how do I throw a Cinder at a foe"] },
    { id: "cinder-back", q: "When do the Cinders in my discard pile come back?", a: "When you draw with an empty draw pile. Your discard pile is shuffled into it, and they go in with your other cards.", also: ["when do I draw my Cinders", "do my Cinders come back", "do the Cinders in my discard pile burn me"] },
    { id: "cinder-use", q: "Can my cards use the Cinders in my discard pile?", a: "Yes, what burns or counts Cinders does. It takes those in your hand first, then those in your discard pile. To play one you have to draw it.", also: ["can I burn Cinders from the discard pile", "which Cinders do I have", "can I throw a Cinder from the discard pile"] },
    { id: "cinder-block", q: "Does Block stop a Cinder's burn?", a: "No. It costs you health, however much Block you have.", also: ["can I block Cinder damage", "does Block protect me from Cinders"] },
    { id: "cinder-laid", q: "Does a Cinder I coupled still burn me?", a: "No. On a carriage it does nothing and doesn't burn you. If that carriage is destroyed, the Cinder goes to your discard pile and can burn you once you draw it again.", also: ["is a Cinder on the train safe", "what happens when I couple a Cinder"] },
    { id: "cinder-draw", q: "Do Cinders use up my draw?", a: `Yes, one for one: a Cinder you draw is one of your ${draws} cards. The ones in your discard pile take no place until you shuffle.`, also: ["do I draw fewer cards because of Cinders", "do Cinders replace my cards", "why did I draw Cinders"] },
    { id: "cinder-why", q: "Why did I get a Cinder?", a: `A Cinder comes from a Highball or Wide open, or from one of your cards: ${listed(cardsThat("throw"), "or")}. The card says whether it goes in your discard pile or in your hand. ${foe("bessemer")} puts some in your discard pile too.`, also: ["where do Cinders come from", "why did I get a Cinder when I didn't do anything", "what gives me Cinders"] },
    { id: "cinder-gone", q: "Do Cinders stay in my deck?", a: "No. They are gone when the fight ends.", also: ["do I keep Cinders after the fight", "are Cinders permanent"] },
    { id: "cinder-burned", q: "Do I lose health when a card burns a Cinder?", a: "No. Only a Cinder still in your hand as your turn ends costs you health.", also: ["does Ash Hopper hurt me", "does burning a Cinder cost health"] },
    { id: "cinder-hopper", q: `Does a coupled ${card("ash_hopper")} burn my Cinders before they cost me health?`, a: "Yes. Each time it activates it burns every Cinder you have, in your hand and in your discard pile: as you end the turn you couple it, in the pass and in a Highball.", also: ["does Ash Hopper work as a carriage", "can a carriage burn my Cinders for me", "does Ash Hopper save me from Cinders"] },
    { id: "cinder-kill", q: "Can a Cinder's burn kill me?", a: `Yes. At ${ash.burn} health or less, one Cinder still in your hand as your turn ends is the end of your run.`, also: ["can I die to a Cinder", "is it safe to hold a Cinder at low health"] },
    { id: "cinder-win", q: "Do my Cinders burn me if I win as I end my turn?", a: "No. If your carriages beat the last foe, the fight is won before your Cinders burn.", also: ["do Cinders hurt me when I win", "do I take Cinder damage on the last turn"] },
    { id: "ash-good", q: "Are Cinders ever good for me?", a: `Yes. ${card("ash_hopper")} deals ${numberOn("ash_hopper", "played", "hit")} damage for each one it burns when you play it, and ${card("clinkers_rake")} turns one into a hit and a card. Or play them as a weapon: with ${fit("asbestos_gloves")} each deals ${fittingNumber("asbestos_gloves", "playCinders")} damage, a coupled ${card("slingshot")} adds ${SLUNG}, and with ${fit("ash_pan")} they cost nothing.`, also: ["what are Cinders good for", "can I use Cinders", "which cards use Cinders", "what does the Cinder Pan do"] },
    { id: "ash-pan-keep", q: `Does a Cinder still burn away with ${fit("ash_pan")}?`, a: `Yes, if you hold it as your turn ends, but it costs you no health. What waits for a Cinder to burn, such as a coupled ${card("ash_blanket")}, still gives you what it says.`, also: ["does the Cinder Pan stop the burn", "do I keep my Cinders with the Cinder Pan"] },
  ],
  "t:dead-carriage": [
    { id: "dead-soaks", q: "Can a dead carriage take a hit for me?", a: `Yes. It soaks up as much as ${t.hold} past your Block, like any carriage, and is destroyed.`, also: ["can I use a Cinder as a decoy", "does a dead carriage protect my other carriages"] },
    { id: "dead-work", q: "Can a dead carriage do anything?", a: `Yes, while ${card("dead_ringers")} is coupled. Then each does what the carriage ahead of it does, and in a row of them they all do the same. One at the front does nothing.`, also: ["can a Cinder on my train activate", "what do my Cinders do with Dead Ringers", "does Dead Ringers work with the Ear Tag", "does Dead Ringers work with a boxcar"] },
    { id: "dead-shift", q: `Does ${card("double_shift")} reach past a dead carriage?`, a: `No. Coupled right behind a Cinder, it does nothing. Played with a Cinder at the back, it does nothing either. With ${card("dead_ringers")} coupled, that Cinder is what it activates.`, also: ["why did Double Shift do nothing", "does Double Shift skip a Cinder", "does Double Shift work behind a dead carriage"] },
  ],
  // ---- the turn -------------------------------------------------------------------------------------------------------
  "t:start-of-turn": [
    { id: "turn-hand", q: "Do I keep the cards I don't play?", a: `No, unless something says you keep your hand, as a coupled ${card("baggage_car")} does. Otherwise it goes to your discard pile when you end your turn, and you draw ${draws} new cards.`, also: ["does my hand carry over", "can I hold a card for next turn", "what happens to cards left in my hand"] },
  ],
  "t:end-of-turn": [
    { id: "turn-order", q: "What happens first when I end my turn?", a: "The cards you coupled activate. Then a Highball or Wide open makes its pass, carriages whose time is up burn, the Cinders in your hand burn, and the foes act.", also: ["what order do things happen in at the end of my turn", "do my Cinders burn before the Highball", "do carriages burn up before the foes act"] },
    { id: "turn-left", q: "What is the second number after a foe's health?", a: "It is the health the foe will have left after your next pass, if you end your turn now. A skull on the foe means it falls. If its move is gray with a line through it, it falls before it can act.", also: ["what does the skull on a foe mean", "what is the arrow by a foe's health", "what do the two numbers by a foe's health mean"] },
    { id: "turn-last-foe", q: "If my carriages beat the last foe as I end my turn, do foes still act?", a: "No. The fight is won at once. On Hard, a foe whose sign says that it moves first has moved by then.", also: ["can I win at the end of my turn", "does the enemy attack if I kill it at the end of my turn"] },
    { id: "boiler-last-foe", q: `Does ${card("runaway_boiler")} hurt me on the turn my carriages win the fight?`, a: "No. If they beat the last foe as you end your turn, the fight is won before the damage lands.", also: ["do I take boiler damage if I win", "can Runaway Boiler kill me as I win"] },
  ],
  "t:next-turn": [
    { id: "pass-end-draw", q: "Do I lose cards a carriage draws as I end my turn?", a: `No. You draw them next turn, on top of your ${draws}. When you play ${card("open_her_up")} its Highball comes at once, so what your carriages draw in it is in your hand this turn.`, also: ["do I keep cards drawn in a highball", "what happens to a card Mail Car draws as it couples", "can I use cards a carriage draws as I end my turn"] },
    { id: "later-energy", q: "Do I lose energy a carriage gives as I end my turn?", a: `No. It is there next turn, on top of your ${eco.energy}.`, also: ["what happens to energy at the end of my turn", "is energy from a highball lost"] },
    { id: "later-whistle", q: `Do cards kept for next turn count for ${card("whistle_stop")}?`, a: `They count the turn your train draws them, not the turn you get them. So a ${card("whistle_stop")} behind a ${card("mail_car")} counts them in a Highball.`, also: ["does Whistle Stop work in a highball", "do kept cards count as extra cards"] },
  ],
  "t:energy": [
    { id: "energy-carries", q: "Does energy carry over to the next turn?", a: `No, unless something says you keep it, as a coupled ${card("carry_on")} does. Otherwise what you don't use is gone, and you start each turn with ${eco.energy}.`, also: ["can I save energy", "do I keep energy I didn't spend"] },
    { id: "energy-coupled", q: "Is energy from a carriage any use to me?", a: "Yes. In the pass it is yours to spend that turn, and energy it gives as you end your turn is there next turn.", also: ["when does a carriage give me energy", "is energy from the pass added to my turn"] },
  ],
  // ---- hits -----------------------------------------------------------------------------------------------------------
  "t:block": [
    { id: "block-carriages", q: "Does my Block protect my carriages?", a: "Yes. A hit on a carriage takes your Block first, and if that stops all of it, the carriage stays on the train.", also: ["does Block save a carriage", "how do I keep a carriage from being destroyed", "how do I protect my train"] },
    { id: "block-dodge", q: "Can I dodge a hit?", a: `No. Only ${card("holy_cow")} makes hits deal nothing, and only once a fight. Block stops a hit, and a foe you beat before it acts never hits you.`, also: ["how do I dodge", "is there a way to dodge", "can I make a foe miss", "can I avoid getting hit", "can I avoid a hit"] },
    { id: "block-carries", q: "Does Block carry over to my next turn?", a: "No. What is left goes as your next turn starts. Your carriages make theirs after that, in the pass, so you keep it for the foes' next moves.", also: ["do I lose my Block", "how long does Block last", "does Block stay"] },
    { id: "block-laid", q: "Does Block from a card I couple help this turn?", a: "Yes. The card activates as you end your turn, before the foes act.", also: ["does a coupled Brace block this turn", "is laying a Block card in time"] },
    { id: "block-boiler", q: `Does Block stop ${card("runaway_boiler")}'s damage?`, a: "No. It costs you health, however much Block you have.", also: ["can I block the boiler", "does Block help with Runaway Boiler"] },
    { id: "block-foe", q: "How long does a foe's Block last?", a: "Until that foe acts again. It stops your cards' hits and your carriages' hits alike.", also: ["does a foe lose its Block", "do my carriages get past a foe's Block", "when does enemy Block go away"] },
  ],
  "t:knocked-loose": [
    { id: "loose-why", q: "Why did my carriage come off the train?", a: `A foe's hit on it got past your Block, a foe's move took it off, or it was alight and burned up. Its card is in your discard pile, and one that burned up comes back to your hand next turn. Or the hook took it: the ${foe("hook_car")} keeps its card until you beat it.`, also: ["why did my back carriage fall off", "why did I lose a carriage", "where did my carriage go", "why did my wagon fall off", "why is my carriage gone"] },
    { id: "loose-lost", q: "Do I lose a card when its carriage is destroyed?", a: "No. It goes to your discard pile, and you can draw it and couple it again in the same fight.", also: ["is my card gone for ever", "what happens to a destroyed carriage", "do I get a carriage back after it is destroyed", "do I lose a card that is knocked loose"] },
    { id: "loose-foes", q: "Can foes destroy my carriages?", a: "Yes. A carriage is destroyed when any of a hit on it gets past your Block. Its card goes to your discard pile, so you can draw it and couple it again.", also: ["can they destroy my cars", "can my cars die", "can an enemy break my wagons"] },
    { id: "loose-soaks", q: "What soaks up a hit on a carriage?", a: `Your Block first, then the carriage, as much as ${t.hold}, then you.`, also: ["who takes the damage when a carriage is hit", "does a carriage absorb damage", "how much damage does a carriage take"] },
    { id: "loose-big", q: `How much do I take if a carriage is hit for ${BIG} and I have no Block?`, a: `${BIG - t.hold}. The carriage soaks up ${t.hold} and is destroyed, and you take the rest.`, also: ["does damage go through a carriage to me", "do I take damage when a carriage is hit"] },
    { id: "loose-any", q: "Does it take much to destroy a carriage?", a: "No. If even 1 damage gets past your Block, the carriage is destroyed.", also: ["does it take much to knock a carriage loose", "how much health does a carriage have", "do carriages have health"] },
  ],
  "t:uncouple": [
    { id: "uncouple-how", q: "Can I take a carriage off my train?", a: `Yes. ${card("cut_loose")} takes your back carriage off and puts its card back in your hand. ${card("all_change")} does it with your whole train, and your hand couples in its place. With ${fit("swing_coupling")} you can couple a card on any loaded carriage, and the old card goes back to your hand.`, also: ["how do I remove a car", "can I get rid of a car", "can I take a car off the train"] },
    { id: "uncouple-again", q: "Can I use a card again the turn I uncouple it?", a: "Yes. It is back in your hand, so you can play it or couple it for its cost. A card uncoupled as you end your turn is discarded with your hand.", also: ["can I play a carriage I took off", "can I move a carriage somewhere else"] },
    { id: "uncouple-relay", q: "If I take a carriage off and couple it again, does it activate again this turn?", a: "Yes. It activates when you end your turn, even if it already did in the pass, and that is a repeat.", also: ["can I use a carriage twice by taking it off and laying it again", "does a card I uncoupled activate again when I lay it"] },
  ],
  // ---- foes -----------------------------------------------------------------------------------------------------------
  "t:intent": [
    { id: "intent-number", q: "What does the number over a foe mean?", a: "The number by a sword is the damage its next hit will do, before your Block. The number by a fist is Strength it is about to gain.", also: ["what does the number over the enemy mean", "what is the number above a foe", "how much damage will a foe do", "how hard will the enemy hit", "what do the signs over a foe mean"] },
    { id: "intent-order", q: "How does a foe choose its next move?", a: "It doesn't choose. Every foe has a set order of moves and goes round it again. Hover over the foe, or hold it, to see its next moves in order, by their signs. Their numbers include the Strength it already has.", also: ["do foes attack at random", "what will the foe do after this", "what will the enemy do next turn", "what is this foe's attack pattern", "how do I know what the enemy will do two turns from now", "do enemies repeat their moves"] },
    { id: "intent-falls", q: "Why did a foe hit me as I beat it?", a: `On Hard some foes of the last act move before they fall. If you fell one in a turn it starts with more than half its health, it makes its move first. The sign for it is a horseshoe and a skull. Take it to half in one turn and fell it in the next, and it falls without that move.`, also: ["why did it hit me when I killed it", "why did it hit me in my own turn", "what do the horseshoe and the skull mean", "what does moves before it falls mean"] },
    { id: "intent-decoy", q: "If I couple a card at the back, does the foe hit that one instead?", a: "Yes, if it is going for your back carriage. A card you couple is on your train before the foes act, so it is the back carriage by then.", also: ["can I change which carriage a foe hits", "how do I protect my back carriage", "can I put something behind my best carriage"] },
    { id: "intent-arrow", q: "What does the arrow pointing at a carriage mean?", a: "The foe goes for a carriage. The one it will hit has the damage on it. If any of the hit gets past your Block, the carriage is destroyed: its card is torn.", also: ["what is the arrow over the carriage", "what does the arrow with a number mean"] },
    { id: "intent-none", q: "What if a foe goes for a carriage and I have none?", a: "The hit lands on you.", also: ["what happens if there is no back carriage", "does the attack miss if I have no carriages"] },
    { id: "intent-two", q: "If two foes go for my back carriage, do I lose two carriages?", a: "No. Once the first has destroyed it, the second's hit lands on you, not on the next carriage.", also: ["do two hits destroy two carriages", "what if the carriage a foe is going for is already gone"] },
  ],
  "t:aboard": [
    { id: "aboard-off", q: "How do I get a foe off my carriage?", a: `Beat the foe, and its carriage works again. Set your sight on it, and your other carriages hit it until it falls. Or take its carriage away: play ${card("cut_loose")} if it is your back one, or couple a card on it with ${fit("swing_coupling")}. The foe then has nothing to stand on, and hits you.`, also: ["can I lay a card on a carriage with a foe on it", "how do I remove a boarder", "there is an enemy on my carriage", "how do I free my carriage", "how do I get a foe off my train", "how do I knock a foe off my train", "how do I knock a Rustler off", "how do I get him off my wagon"] },
    { id: "aboard-hurts", q: "Does hitting a foe on my carriage hurt the carriage?", a: `No. Your hits never touch a carriage. A foe's hit can destroy one, and so does playing ${card("dead_mans_switch")}.`, also: ["can I damage my own carriage", "do my own hits destroy carriages"] },
    { id: "aboard-dead", q: "Can a foe climb aboard a dead carriage?", a: "Yes, if that is the carriage it is going for. Then every carriage that works goes on working.", also: ["can I use a dead carriage against boarders", "how do I stop a foe climbing aboard my best carriage"] },
    { id: "aboard-empty", q: "What does a foe aboard do if I have no carriages?", a: "It has nothing to climb aboard, so its hits land on you.", also: ["can a Rustler climb on an empty train", "should I leave my train empty against boarders"] },
    { id: "aboard-again", q: "Can a foe climb aboard another carriage later in the fight?", a: `Some do. ${listed(CLIMBS_AGAIN.map((n) => n.replace(/^The /, "the ")))} climb aboard again when that move comes round, and so do some foes of Act 3. The foe shows it first. Until then its hits land on you and all your carriages work.`, also: ["will a foe climb aboard again after I uncouple its carriage", "does a Rustler board twice", "is my next carriage safe from a boarder"] },
  ],
  "t:aim": [
    { id: "aim-who", q: "Who do my carriages hit?", a: "The foe your sight is on. Until you set the sight, that is the foe with the least health.", also: ["how do carriages choose a target", "which enemy does my train attack", "what do my carriages attack", "who do my cars shoot at", "which foe do my cars shoot", "who do my cars fire at"] },
    { id: "aim-choose", q: "Can I choose who my carriages hit?", a: "Yes. Move your sight to that foe, at any time in your turn and as often as you like. It costs nothing.", also: ["how do I make my train attack a certain foe", "can I aim my carriages", "how do I change the target of my train", "does moving the sight cost energy"] },
    { id: "aim-end", q: "If I move the sight, does my Highball hit that foe?", a: "Yes. The cards you coupled, the Highball and your next pass all hit the foe your sight is on.", also: ["does the sight work for a highball", "when does the sight count", "does the sight last until next turn"] },
    { id: "aim-falls", q: "What happens when the foe my sight is on falls?", a: "Your next hit goes to the foe with the least health, until you set the sight again.", also: ["who does my train hit after the foe falls", "do I have to move the sight every turn"] },
    { id: "aim-extra", q: "Does extra damage carry over to the next foe?", a: "No. What is left of a hit is lost. The next hit goes to the next foe.", also: ["is overkill damage wasted", "does damage spill over"] },
  ],
  "t:in-the-way": [
    { id: "aim-behind", q: "Why can't my carriages hit the foe behind?", a: "Another foe stands in the way, and takes their hits first. A card you play can hit any foe: you choose which.", also: ["can I hit a foe that is behind another", "can my cards hit any foe", "why can't I attack the guy behind", "why can't I hit the guy behind", "why can't I hit the one behind", "why can't I hit the foe behind"] },
    { id: "way-sight", q: "Why won't my sight move to that foe?", a: "A foe in the way stands before it, and your carriages can't reach past. Beat what is in the way, or play a card at the foe you want.", also: ["why can't I aim at the Town", "why can't I move the sight"] },
    { id: "way-all", q: "Does a hit on every foe get past one in the way?", a: "Yes. It lands on every foe, whether you play it or a carriage deals it.", also: ["does Spark Shower hit the Town", "can Scalding Jet hit past the models"] },
  ],
  "t:grit": [
    { id: "strength-fist", q: "What does the fist on a foe mean?", a: "The fist is Strength. By a foe's health, +1 means each of its hits does 1 more. In its next move, the fist is Strength the foe is about to gain.", also: ["what does the fist mean", "what is the +1 on enemies", "what does the fist with a number mean", "what does the fist +1 on enemies mean", "an enemy has a fist icon with 3", "what is the fist icon"] },
    { id: "strength-lose", q: "Can a foe lose its Strength?", a: `Some of it. A foe that gained Strength when a carriage was taken off your train, like ${theFoe("hangman")}, loses it when the foe holding that carriage falls. ${foe("bessemer")} has some for the Cinders in your discard pile, and loses it as they leave. Any other Strength stays for the whole fight.`, also: ["how do I remove Strength", "can I make a foe weaker", "does Strength wear off"] },
  ],
  "t:exposed": [
    { id: "flag-long", q: "How long does Flagged for 2 turns last?", a: "This turn and the next. Your carriages' hits as you end that next turn still count.", also: ["how long does Flagged last", "when does Flagged wear off", "is Flagged for 1 turn only this turn"] },
    { id: "flag-train", q: "Do my carriages do more damage to a Flagged foe?", a: "Yes. Every hit on it does half again as much, a card's or a carriage's.", also: ["does Flagged work with my train", "does Flagged count for carriages"] },
    { id: "flag-twice", q: "What if I Flag a foe that is already Flagged?", a: "The turns add up. The damage stays at half again as much.", also: ["does Flagged stack", "can I Flag a foe twice"] },
  ],
  "t:hook": [
    { id: "hook-decoy", q: "Can I choose what the hook takes?", a: "Yes. It takes the last card on your train, so couple a Cinder or a card you can spare at the back.", also: ["can the hook take a Cinder", "which carriage does the hook take"] },
    { id: "hook-stop", q: "How do I stop the hook from taking my carriage?", a: `Beat the ${foe("hook_car")}, and it takes no more. Until then it takes your back carriage every other turn, so keep a Cinder or a card you can spare at the back.`, also: ["can I stop the hook", "how do I save my carriage from the hook", "how do I protect my carriages from the hook"] },
    { id: "hook-back", q: "Do I get back the cards the hook took?", a: `Yes. They drop into your discard pile when you beat the ${foe("hook_car")}. Win the fight without beating it, and they are back in your deck.`, also: ["does the Hangman keep my cards", "are stolen carriages gone for ever", "what happens to the cards the hook takes", "where do the cards the hook takes go"] },
    { id: "hook-both", q: `Do I have to beat the ${foe("hook_car")} and ${theFoe("hangman")}?`, a: `No. When ${theFoe("hangman")} falls the fight is won, and the ${foe("hook_car")} goes with it. Beat the ${foe("hook_car")} alone, and the fight goes on.`, also: ["can I win by beating only the Hangman", "can I ignore the Hook Car"] },
  ],
  "e:riverboat_queen": [
    { id: "queen-bet", q: `What does the bet on ${theFoe("riverboat_queen")} mean?`, a: "It is how much damage she bets you can't deal her this turn. The first number is the damage you have dealt her so far, the second is her bet. Deal her that much, and she loses that much more health and doesn't hit you. Deal less, and she hits you for the number she bet. With a shield in the chip she bets on your Block instead.", also: ["how does the Riverboat Queen's bet work", "what are the numbers on the Riverboat Queen", "why does the Riverboat Queen lose health", "why didn't the Riverboat Queen hit me", "what are the chips on the Riverboat Queen"] },
    { id: "queen-block", q: `Why does ${theFoe("riverboat_queen")} bet on my Block?`, a: "She does from two thirds of her health on. A bet you haven't met by then is off. After that she bets on how much Block you have when your turn ends. Have as much as she bets, and she loses that much health and doesn't hit you. Have less, and she hits you for her bet, less your Block. If she gets there while your turn is ending, she does nothing that turn, and the bet is for your next one.", also: ["what does the shield in the chip mean", "what happens at two thirds of the Riverboat Queen's health", "why did the Riverboat Queen do nothing", "why did the Riverboat Queen's bet change", "what does the chip with a shield mean"] },
    { id: "queen-next", q: `What does ${theFoe("riverboat_queen")} bet next?`, a: `Double, each time you meet her bet. When you don't, she starts again a little above where she last started: ${QUEENS.step} more at first, and more than that late in a long fight. She does the same when she begins to bet on your Block.`, also: ["why did her bet double", "how high does the Riverboat Queen bet", "does her bet go back down", "can I wait behind Block against the Riverboat Queen"] },
    { id: "queen-counts", q: `What counts towards ${theFoe("riverboat_queen")}'s bet?`, a: "All the damage you deal her since her last turn: the pass as your turn starts, the cards you play, and the pass you get from a Highball or Wide open. The health she loses when you meet a bet doesn't count towards the next.", also: ["does Highball count towards her bet", "do my carriages count towards the bet", "what damage counts for the bet"] },
    { id: "queen-miss", q: `Do I have to meet every bet of ${theFoe("riverboat_queen")}?`, a: "No. If you don't, she hits you once for the number she bet, and Block stops that like any other hit. Her next bet is low again. So meet the low ones, and let a high one go when you have the Block for it. Save some Block cards for when she bets on that.", also: ["how do I beat the Riverboat Queen", "what if I can't deal enough damage to the Riverboat Queen", "does Block stop the Riverboat Queen", "should I miss a bet on purpose"] },
  ],
  "e:medicine_show": [
    { id: "show-bottle", q: `What are the bottles ${theFoe("medicine_show")} gives me?`, a: `Free cards for this turn only: one on turn ${bottlesFrom(1)}, two from turn ${bottlesFrom(2)} and three from turn ${bottlesFrom(3)}. ${BOTTLES.horsepower.name} gives you ${ENERGY} energy, and ${BOTTLES.eye_opener.name} draws ${DRAWS} cards. For each one you drink, he does this turn's act once more.`, also: ["what does Horsepower do", "what does Eye-Opener do", "what is the bottle in my hand", "why did Doctor Sulfur act twice", "why does he hit me twice"] },
    { id: "show-left", q: "What happens to a bottle I don't drink?", a: `${theFoe("medicine_show")} drinks it after his act and has 1 more Strength for the rest of the fight. Then it is gone: it goes to none of your piles.`, also: ["why does Doctor Sulfur get stronger", "what does the bottle over Doctor Sulfur mean", "what if I leave the bottle", "where did my bottle go"] },
    { id: "show-which", q: "Which bottles should I drink?", a: `Look at his act first. As ${ACTS[0]} a bottle costs you one more big hit, and as ${ACTS[1]} three small ones, each with all the Strength he has. As ${ACTS[2]} he doesn't hit you, but gets ${SHOW_CURE} more Block. Drink when you can block that or do without the damage, and drink them all when they let you beat him this turn.`, also: ["how do I beat Doctor Sulfur", "should I drink the bottle", "is it better to leave the bottle", "when do I drink Doctor Sulfur's bottles"] },
    { id: "show-keep", q: "Can I couple a bottle, or keep it for later?", a: "No. A bottle is played this turn or it is his. Nothing brings one back to your hand.", also: ["why can't I couple a bottle", "can I keep Horsepower", "can I put a bottle on my train"] },
  ],
  "t:model": [
    { id: "model-win", q: `Do I have to beat the models to beat ${theFoe("company_town")}?`, a: `No. When ${theFoe("company_town")} falls, its models go with it. Only the house it throws has to be beaten or run into.`, also: ["can I ignore the models", "should I kill the models or the town"] },
    { id: "model-reach", q: `How do I hit ${theFoe("company_town")} past its models?`, a: "Play cards at it. A card reaches past the models, and so does a hit on every foe. Your carriages' other hits land on a model while one stands.", also: ["my train keeps hitting the models", "why won't my carriages hit the Town", "how do I beat the Company Town", "how do I beat the Town"] },
  ],
  "e:company_town": [
    { id: "town-crane", q: `What does the crane on ${theFoe("company_town")} mean?`, a: `The crane means ${theFoe("company_town")} builds a model this turn, and its number is the health the model gets, taken out of the Town's own. It builds none while ${numberWord(t.townModels)} stand, while the house it throws is on its way or on the line, or with too little health left for the next.`, also: ["what does the Town do with the crane", "what is the crane over the Town"] },
    { id: "town-house", q: `${FOES.company_town.name} has fallen. Why isn't the fight won?`, a: "Its house is still coming. Beat it, or live through it.", also: ["why is the fight not over when the Town falls", "what is the house the Town throws", "why did the Town throw a house"] },
  ],
  "e:bessemer": [
    { id: "furnace-pan", q: `Why does ${foe("bessemer")} hit so hard?`, a: `It has 1 Strength for each Cinder in your discard pile, and your Highball puts more there. It puts ${ASH} there itself on its first turn and every third turn after. Like most foes it also gains Strength with each move.`, also: ["how does Old Bessemer get stronger", "what do Cinders do for Old Bessemer", "why is Old Bessemer getting stronger", "should I Highball against Old Bessemer"] },
    { id: "furnace-cool", q: `How do I make ${foe("bessemer")} weaker?`, a: `Get the Cinders out of your discard pile. Burn them with a card, like ${card("clinkers_rake")}. They also leave it when it is shuffled into your draw pile.`, also: ["how do I beat Old Bessemer", "how do I cool Old Bessemer down", "what works against Old Bessemer"] },
    { id: "furnace-burst", q: `When does ${foe("bessemer")} burst?`, a: `When its turn comes and there are ${BURSTS.at} Cinders or more in your discard pile. It loses ${BURSTS.per} health for each of them and doesn't attack that turn. The next time it takes ${BURSTS.at + BURSTS.step}, and ${BURSTS.step} more each time after that.`, also: ["what does the broken ring on Old Bessemer mean", "what does the number on Old Bessemer mean", "how do I make Old Bessemer burst", "should I fill my ash pan"] },
  ],
  "e:copy_works": [
    { id: "copies-hit", q: `How hard do ${theFoe("copy_works")}' copies hit?`, a: `For half the damage their carriages have dealt since the turn began, all in one hit. ${foe("copy_works")} casts them on its first turn and every second turn after. On the turns between, it hits you for ${COPIES} and its Strength, and adds that half. A carriage that deals no damage adds nothing, and cards you play don't count.`, also: ["why does the Copy Works hit so hard", "what do the copies do", "how much damage do the copies do", "do played cards count for the copies"] },
    { id: "copies-highball", q: `When should I Highball against ${theFoe("copy_works")}?`, a: `On a turn when it casts. The copies don't hit that turn, so nothing comes back to you. On a turn when they hit, half of what your Highball deals comes back.`, also: ["should I Highball against the Copy Works", "how do I beat the Copy Works", "is it bad to Highball at the Copy Works"] },
    { id: "copies-gone", q: "How do I get rid of a copy?", a: `It goes when its carriage goes, whatever takes the carriage off your train. Go Wide open on a turn when ${theFoe("copy_works")} casts, and your carriages burn up before the copies hit again.`, also: ["can I destroy the copies", "can I hit the copies", "does Wide open work against the Copy Works", "what happens to a copy when my carriage burns up"] },
    { id: "copies-new", q: "Does a carriage I just coupled have a copy?", a: `Not until ${theFoe("copy_works")} casts again. It casts every second turn, for every carriage that has no copy yet, those you coupled that turn too.`, also: ["which carriages get copied", "when does the Copy Works copy my carriages", "why does this carriage have no copy"] },
  ],
  "e:devil_table": [
    { id: "table-reach", q: "Which of my carriages can hit the Devil at his table?", a: `The front ones, as many as the number on his sign of two wagons says. The fight starts with ${TABLE}. A carriage further back does all it does but its hit, and pays nothing for that. Cards you play reach him from anywhere, and so does a carriage as it burns up.`, also: ["why does my carriage not hit the Devil", "what do the two wagons on the Devil mean", "what does the number on the Devil's table mean", "why does my Steam Hammer not hit the Devil"] },
    { id: "table-more", q: "How do I bring more carriages beside him?", a: "Highball. Each one brings up one more, and that one hits in the same pass. One made by a card counts too. A turn without a Highball drops one back, but never the first.", also: ["how do I get closer to the Devil's table", "how do I reach the Devil with my back carriages", "why did a carriage drop back"] },
    { id: "table-dinner", q: "When should I let him pull ahead?", a: `On a turn when his dinner is served: turn 1, and every third turn after that. It hits you for ${DINNER} for each of your places beside him, an empty one too, and his Strength once. On his other turns being near costs you nothing more.`, also: ["how do I beat the Devil at his table", "why does his dinner hit so hard", "should I Highball against the Devil at his table", "do empty carriages count for his dinner"] },
    { id: "table-fork", q: "Which carriage does he put his fork in?", a: "The one on the last of your places beside him, on the turn after his dinner. Your lever moves which one that is. With nobody on that place he hits you.", also: ["what is the carriage at his table", "how do I save the carriage at his table", "what does I'll Have That One do"] },
    { id: "table-half", q: "What does the Devil do at half his health?", a: "If he is at half his health or less when his turn comes, he doesn't attack that turn. He drops back along your whole train, and all your carriages are beside him. He does it once in a fight. His fork comes next, then the gravy, and his next dinner is three turns later. So bring him to half on a turn when his dinner is served, and that dinner never comes.", also: ["what does the mark on the Devil's health bar mean", "why did the Devil not attack", "why are all my carriages beside the Devil", "what does I'll Have the Lot do", "when is the Devil's next dinner"] },
  ],
  "e:devil_moon": [
    { id: "moon-dark", q: "Why does nothing hurt the Devil?", a: "The moon behind him is dark, and nothing you do can hurt him until it is lit. It is dark on turn 1. On turn 2 it is half full and your hits count as they are, on turn 3 it is full and they count double, and then it is dark again. At half his health he puts it out himself.", also: ["why is my damage 0 against the Devil", "why can't I hit the Devil in the Moon", "what does the moon on the Devil mean", "what does x0 on the Devil mean", "what does x2 on the Devil mean"] },
    { id: "moon-save", q: "What should I do while the moon is dark?", a: `Couple your hitters, play what gives you Block or cards, and save your energy. In this fight you keep the energy and the cards you don't use, however many turns you wait. He hits harder for each card you keep, so hold the few you want for the full moon. Your hand holds ${numberWord(eco.handCap)} cards, and once it is full you draw no more.`, also: ["why did I draw no cards", "why did I draw fewer cards against the Devil", "how do I beat the Devil in the Moon", "do I keep my energy against the Devil", "do I lose my cards at the end of the turn in the moon fight", "should I save energy for the full moon"] },
    { id: "moon-cards", q: "Why does the Devil hit harder for the cards in my hand?", a: `In this fight you keep the cards you don't use, and each one you keep makes him hit ${MOON} harder, or ${HARD.devil_moon.data.moon!.kept} on Hard. Play or couple one, and the number over him falls by as much. The energy you keep adds nothing, and neither does a Cinder.`, also: ["why is the Devil's hit so big", "how do I make the Devil in the Moon hit less", "do Cinders make the Devil hit harder", "does the energy I keep make the Devil hit harder"] },
    { id: "moon-when", q: "Which moon does my Highball hit him under?", a: "The one you see. The light changes as he moves at the end of your turn, after your Highball. The pass that opens your next turn hits him under the next moon, so what you couple at half moon counts double as the full one opens.", also: ["when does the moon change", "does Highball count double at full moon", "does my opening pass count double"] },
    { id: "moon-out", q: "Why did the moon go dark in the middle of my turn?", a: "The Devil was down to half his health, and there he pulls the cord. The hit that takes him to half takes no more than that, and nothing more can hurt him until you have had one turn in the dark. Then the moon is half full, and then full. He still makes the move he shows. If it was the pass that opens your turn, that turn is the dark one, and otherwise it is your next. He does it once in a fight, so as soon as he is at half, save the energy and the cards you have left.", also: ["what does the Devil in the Moon do at half his health", "what does the moon on the Devil's health bar mean", "why did my hit on the Devil do less", "why does my damage stop at half his health", "why is it dark two turns in a row"] },
    { id: "moon-marks", q: "Can I put Flagged on him in the dark?", a: "Yes. Flagged and Rattled stick to him in the dark as they do on any other turn. Only damage does nothing.", also: ["does Rattled work while the moon is dark", "do statuses work on the Devil in the dark"] },
  ],
  "e:hound": [
    { id: "hound-more", q: `Why do the ${foe("hound")}s not get fewer?`, a: `On Hard ${numberWord(HARD.hound.data.behind!)} more wait behind those you see. As one falls, the next leaps into its place at once with all its health, and it bites with the others that same turn. The number beside the paw is how many still wait. Once none waits, each that falls leaves one fewer.`, also: ["what does the paw on a foe mean", "why did another hound come", "how many hounds are there", "what does more wait behind mean"] },
  ],
  "e:night_rider": [
    { id: "rider-song", q: `Why won't a ${foe("night_rider")} fall?`, a: `On Hard it can't fall in the turn it first sings, and its song brings it back to ${HARD.night_rider.data.sings!.health} health if it has less. The sign for it is two notes. Bring it down to that much before the song, use the turn it sings in to couple cards and to Block, and fell it in the next.`, also: ["why did the Night Rider get his health back", "why does it stay at 1 health", "what do the two notes on a foe mean", "what does can't fall while it sings mean"] },
  ],
  "e:vulture": [
    { id: "vulture-bag", q: `Which carriage does a ${foe("vulture")} take?`, a: `The one that gained the most Block in your last pass, or your back carriage if none did. It hits hardest the turn after, so let it take a card you can spare. You get the card back when that ${foe("vulture")} falls.`, also: ["what do the birds take", "how do I keep my Block carriage from the Vulture", "why did the Vulture take my Cowcatcher"] },
  ],
  "t:smoke": [{ id: "smoke-see", q: "How do I see what a foe in the smoke will do?", a: `Hit it with anything this turn.`, also: ["how do I see a hidden move", "why can't I see what it will do"] }],
  // ---- counts on cards ------------------------------------------------------------------------------------------------
  "t:extra-card": [
    { id: "past-whistle", q: `Do the ${draws} cards I start the turn with count for ${card("whistle_stop")}?`, a: "No. It counts only the cards you draw after those.", also: ["does the opening draw count for Whistle Stop", "what is an extra card"] },
  ],
  "c:holy_cow": [
    { id: "holy-twice", q: `Can I play ${card("holy_cow")} twice in a fight?`, a: "Yes, but hits land as usual the second time: it stops them once a fight. A second copy stops them once more.", also: ["does Holy Cow work every turn", "how often does Holy Cow work", "why did Holy Cow do nothing"] },
  ],
  "c:dining_car": [
    { id: "dining-opening", q: `Do the ${draws} cards I start the turn with count for ${card("dining_car")}?`, a: "Yes. It counts every card you draw this turn, so as a carriage it gives you 1 energy at the start of each turn, even while Drag holds it. A foe standing on it stops it.", also: ["does the opening draw count for Dining Car", "when does Dining Car give energy"] },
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
    { id: "switch-when", q: `When does ${card("dead_mans_switch")} go off?`, a: "Whenever its own carriage is destroyed: hit, burned up, hooked, pulled off or uncoupled. It works even while it sits out.", also: ["does Dead Man's Switch work if I uncouple it", "does Dead Man's Switch work when it is hooked", "what counts as destroyed"] },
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
  "c:trip_hammer": [
    { id: "trip-first", q: `Does every card I play set off a coupled ${card("trip_hammer")}?`, a: `No. Only the first card you play each turn does, or the first two with ${card("trip_hammer")}+.`, also: ["how often does Trip Hammer activate", "does Trip Hammer hit for every card"] },
  ],
  "c:kitchen_car": [
    { id: "kitchen-self", q: `Does ${card("kitchen_car")} count itself?`, a: `Yes. Played first in a turn it deals ${numberOn("kitchen_car", "played", "hit")} damage, and played third it deals ${numberOn("kitchen_car", "played", "hit") * 3}.`, also: ["how much does Kitchen Car do", "does Kitchen Car count the card itself"] },
  ],
  "c:well_done": [
    { id: "done-short", q: `What does a coupled ${card("well_done")} do with less than ${DONE} Heat?`, a: `It generates its own Heat, and your Heat stays. Once you have ${DONE} it spends it all.`, also: ["why does Well Done do nothing", "when does Well Done hit"] },
  ],
  "c:powder_car": [
    { id: "powder-off", q: `Does ${card("powder_car")} go off if I take it off my train?`, a: "Yes. It goes off whichever way its carriage is destroyed, and taking it off counts.", also: ["does Powder Car work with Cut Loose", "how do I set off Powder Car"] },
  ],
  "c:kerosene": [
    { id: "kerosene-which", q: `Which carriage does a coupled ${card("kerosene")} set alight?`, a: `The one right ahead of it, every time ${card("kerosene")} activates. At the front of your train it sets nothing alight.`, also: ["where should I put Kerosene", "does Kerosene set itself alight"] },
  ],
  "c:cow_tipping": [
    { id: "tipping-keeps", q: `Does ${card("cow_tipping")} use up my Block?`, a: `No. You keep all of it. ${card("ram")} is the card that loses Block to hit.`, also: ["do I lose Block with Cow Tipping", "what is the difference between Cow Tipping and Steer Into It"] },
  ],
  "c:cowcatcher": [
    { id: "catcher-when", q: `When does a cow climb aboard ${card("cowcatcher")}?`, a: "Each time your Block stops the whole of a foe's hit, on you or on a carriage. If any gets through, no cow comes.", also: ["how do I get cows from Cowcatcher", "why did Cowcatcher get no cow"] },
  ],
  "c:ash_blanket": [
    { id: "blanket-held", q: `Does ${card("ash_blanket")} give Block for the Cinders that burn me?`, a: `Yes. Coupled, it gives ${PER_CINDER} Block for each Cinder that burns, whatever burns it. The ones in your hand burn before the foes act, so that Block meets their hits.`, also: ["is it good to hold Cinders with Ash Blanket", "does Ash Blanket work at the end of the turn"] },
  ],
  "c:deja_moo": [
    { id: "moo-which", q: `Which card does a coupled ${card("deja_moo")} do again?`, a: `The last card you played, this turn or an earlier one, leaving out any ${card("deja_moo")}. Once each turn, as you couple it or in the pass, it does that card's Play line at the foe your sight is on. A Highball doesn't have it do so. Its carriage shows the card.`, also: ["what does Déjà Moo repeat", "which card does Deja Moo play", "why does Déjà Moo do nothing", "does Déjà Moo work in a highball"] },
    { id: "moo-played", q: `Does ${card("deja_moo")} count as playing a card?`, a: `No. Nothing that waits for you to play a card hears it, and the card itself stays where it is. A ${card("holy_cow")} it does uses up that card's once a fight.`, also: ["does Déjà Moo set off Trip Hammer", "does Déjà Moo cost energy"] },
    { id: "moo-hooves", q: `What if the last card I played was ${card("look_no_hooves")}?`, a: `Then a coupled ${card("deja_moo")} does that each turn: no hand, and your train activates four times. Highball, and you draw your hand in the turn after. Play another card from it to end this.`, also: ["why do I never draw a hand again", "how do I get my hand back from Déjà Moo", "Déjà Moo and Look, No Hooves"] },
    { id: "moo-foe", q: `What does a foe do once ${card("deja_moo")} is over?`, a: "It goes on with the move that would have come next.", also: ["does Déjà Moo skip the foe's next move", "does a foe lose its turn to Déjà Moo"] },
  ],
  "c:youre_hired": [
    { id: "hired-who", q: `Which foes join my train with ${card("youre_hired")}?`, a: "One that falls while the number over it is damage it is about to do. A foe about to do anything else just falls, and so does one that has had its turn.", also: ["why did the foe not join my train", "can I hire a boss", "does You're Hired work on every foe"] },
    { id: "hired-number", q: "How much does a hired foe deal?", a: "The damage he was about to do you, all his hits added up, each time his carriage activates. That number stays the same for the fight, and he leaves your train after it.", also: ["does a hired foe stay in my deck", "do I keep a hired foe", "what does a Hired Hand do"] },
    { id: "hired-full", q: "What if I hire a foe and every carriage is full?", a: "He goes to your hand as a card, and you can play it or couple it for its cost.", also: ["where does a hired foe go", "why is there a Hired Hand in my hand"] },
  ],
  "c:look_no_hooves": [
    { id: "hooves-cards", q: `Do I get any cards with ${card("look_no_hooves")} coupled?`, a: "Your hand in the turn after each Highball, and any turn what your train draws or brings back to your hand. What it draws in the passes at the start of your turn is there to play that turn.", also: ["why do I have no cards", "why did I draw no hand", "why is my hand empty"] },
    { id: "hooves-stop", q: `How do I draw a hand again after I couple ${card("look_no_hooves")}?`, a: "Highball or pull Wide open, and you draw one in the turn after. To have one every turn again, take its carriage off your train, or let a foe or a fire destroy it.", also: ["how do I get rid of Look, No Hooves", "can I stop Look, No Hooves"] },
  ],
  // ---- the run --------------------------------------------------------------------------------------------------------
  "t:berth": [
    { id: "berth-first", q: "Does a Berth's carriage work on the first turn?", a: "Yes. It starts the fight coupled, before the first pass, and takes no card from your first hand.", also: ["is a Berth free", "when does the Berth card couple"] },
    { id: "berth-loose", q: "Does a Berth's carriage come back after it is destroyed?", a: "No, not in that fight. Its card goes to your discard pile, and you pay to couple it like any other. The next fight starts with it coupled again.", also: ["what if my Berth card is destroyed", "does a Berth couple its card twice"] },
    { id: "berth-sold", q: "What if I sell or take out the card my Berth keeps?", a: "The Berth is empty, and you can choose another card and carriage for it. That card starts your next fight coupled.", also: ["can I change my Berth's card", "what happens to a Berth when I remove its card"] },
  ],
  "t:water": [
    { id: "water-heal", q: "How do I heal?", a: `Stop at a station to heal ${Math.round(10000 / eco.restHeal) === 3 ? "a third" : `${eco.restHeal / 100}%`} of your full health. You also heal ${eco.healAfterCase.regular} after each fight, and all you have lost when you beat an act's boss. On Hard a fight heals ${eco.healAfterCase.hard}, and a boss ${eco.bossHealMissing.hard / 100}% of what you have lost.`, also: ["how do I get health back", "can I recover health", "do I heal between fights", "do I heal after a fight", "where can I rest"] },
    { id: "water-better", q: "How do I upgrade a card?", a: "Stop at a station and choose the engine shed instead of healing. The card you pick is upgraded for the rest of the run.", also: ["how do I make a card better", "where can I upgrade", "how do I improve my cards"] },
  ],
  "t:shop": [{ id: "shop-remove", q: "How do I take a card out of my deck?", a: `Pay the shop: ${eco.removal.base} the first time, and ${eco.removal.step} more each time after. The shop takes one card a visit. It also buys one card a visit, at half its price, but none you started with.`, also: ["how do I remove a card", "remove a card", "sell a card", "how do I get rid of a Headbutt", "how do I thin my deck", "can I sell a Headbutt"] }],
  "t:hard": [
    { id: "hard-what", q: "What changes on Hard?", a: `On Hard nearly every hit does more, and in Acts 1 and 2 the foes have more health. From Act 2 on some fights bring more foes, and some foes have a rule of their own there, which a sign on them says. You heal less after a fight and between acts, and an ${JUNK} sits in your deck.`, also: ["what does hard mode change", "how much harder is Hard"] },
  ],
  "u:train.cars": [
    { id: "carriage-when", q: "Do my carriages activate on the turn I couple them?", a: "Yes. A carriage activates once as you end the turn you couple it, then once at the start of every turn after, unless a foe stands on it or Drag holds it.", also: ["do my cars fire the turn I put them down", "does a new car fire right away", "when do my cars fire", "when do my cars go off"] },
  ],
  "t:deck": [
    { id: "deck-start", q: "What cards do I start with?", a: `You start with ${STARTS_WITH}. On Hard you also have an ${JUNK}, which can't be played and never leaves your deck.`, also: ["what is my starting deck", "how many cards do I start with", "what is in my deck at the start"] },
  ],
  "t:map": [
    { id: "map-unknown", q: "What is an Unknown stop on the map?", a: "You see what it is when you get there. Somebody is by the line, and you choose what to do. Each choice says what it gives and what it costs, and you can always keep rolling.", also: ["what does Unknown mean", "what does the question mark on the map mean", "what is at the Unknown stop"] },
  ],
  "t:boss": [
    // The last act's foes wait until a run gets there (packages/wiki/src/ask.ts `later`): the act is said and its boss is not.
    { id: "boss-last", q: "How do I beat the last boss?", a: `Its page opens when your run gets to Act ${game.content.acts.length}, with those of the act's other foes. When you meet it, hover over it, or hold it, to read the order of its moves.`, also: ["how do I beat the Devil", "how do I kill the Devil", "who is the last boss", "who is the final boss", "what does the last boss do", "how do I beat Act 3"] },
  ],
  "u:train.end": [
    { id: "run-saved", q: "Is my run saved if I stop?", a: "Yes. The game saves everything you do, even in the middle of a fight. Press CONTINUE on the title to go on where you stopped.", also: ["can I stop and play later", "does the game save", "how do I save", "can I close the game in the middle of a fight", "do I lose my run if I close the page"] },
    { id: "run-long", q: "How long is a run?", a: `A run is ${numberWord(game.content.acts.length)} acts of ${numberWord(STOPS)} stops each, and the last stop of an act is its boss. Beat the boss of Act ${game.content.acts.length} and you have won.`, also: ["how many acts are there", "how many stops are there in an act", "when does a run end", "how do I win", "how do I win the game", "how do I win a run", "what is the goal"] },
    { id: "fight-win", q: "How do I win a fight?", a: "Beat every foe. When a boss falls, its helpers leave with it.", also: ["what ends a fight", "how do I beat a fight", "do I have to kill everything"] },
  ],
  "r:flying_switch": [
    { id: "switch-riders", q: `Does ${fit("flying_switch")} stop my riders?`, a: `No. Your riders bring as many carriages as without it, and it takes one off what they come to. So a full train has ${limitWith("flying_switch")} with it, not ${numberWord(t.cap)}. ${fit("gravity_yard")} does the same.`, also: ["does Flying Switch stop riders bringing carriages", "do I still get a carriage from a rider with Flying Switch", "does Flying Switch lower my carriage limit", "does Gravity Yard stop my riders", "is Flying Switch bad if my train is full"] },
  ],
  "r:swing_coupling": [
    { id: "uncouple-swing", q: `Can I use the old card the turn I couple another on it with ${fit("swing_coupling")}?`, a: `Yes. It is back in your hand at once, to play or couple for its cost. An old Cinder burns you for ${ash.burn} if you still hold it when you end your turn.`, also: ["where does the old card go with Swing Coupling", "can I replace a Cinder with Swing Coupling", "does Swing Coupling give me the card back", "can I use the old card this turn"] },
    { id: "swing-when", q: `When does a card I couple with ${fit("swing_coupling")} activate?`, a: "When you end your turn, together with the other cards you coupled, from front to back.", also: ["does a card I lay on a carriage activate this turn", "does the new card activate at once with Swing Coupling"] },
    { id: "swing-twice", q: "Can I couple two cards on the same loaded carriage in one turn?", a: "No. A loaded carriage takes one card a turn. Next turn it takes another.", also: ["how many cards can I couple on a loaded carriage", "why can't I couple another card on this carriage", "can I swap the card again this turn"] },
  ],
};
