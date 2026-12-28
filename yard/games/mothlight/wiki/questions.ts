// The questions a player asks of Mothlight that a page's lines leave to be worked out, how one rule meets another most of
// all, each with its answer in one line (packages/wiki/src/registry.ts `Question`). They stand on the page that answers
// them, the likeliest first, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other
// words at once.
//
// - An answer is played once before it is written, in the game itself, and again where a rule it speaks of changes.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them. They get the same answer, so one that a "Yes" would
//   answer the wrong way round is no other way to say it.
// - Every number is read from the pack, every name too. No answer says what is good to play.
// - A page that is open from the start names nobody of a later act and no choice in the dark water (test/wiki.test.ts).

import { cardTextAt, computeHit } from "../../../packages/core/src/index.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { AMBUSH_FLAME, BED, choices } from "../content/road.ts";
import type { Room, Trait } from "../mechanics/foes.ts";
import type { CardData } from "../mechanics/kinds.ts";
import { WICK } from "../mechanics/kinds.ts";
import { WICK_TUNING, flameOf } from "../mechanics/wick.ts";

const { spark, carry, more, warm, beacon } = WICK_TUNING;
const { cards, relics, enemies, cases, economy: eco } = game.content;
const { energy } = eco;

// ---- cards and relics ----------------------------------------------------------------------------------------------------

const cardOf = (key: string) => cards[cardKey(key)]!;
const card = (key: string): string => cardOf(key).name;
const cost = (key: string): number => { const d = cardOf(key); return d.type === "junk" ? 0 : d.base.cost; };
const numbers = (text: string): number[] => [...text.matchAll(/\d+/g)].map(Number);
/** A number in a card's words, by its place among them. */
const n = (key: string, i = 0): number => numbers(cardTextAt({ game, combat: null }, cardOf(key), 0))[i]!;
/** The cards a card draws as it burns, which its words say as "a card". */
const drawsBurned = (key: string): number => {
  const d = cardOf(key);
  const words = d.type === "junk" ? [] : ((d.mech![WICK] as unknown as CardData).sides[0].whenBurns ?? []);
  return words.reduce((sum, op) => (op.op === "draw" && typeof op.n === "number" ? sum + op.n : sum), 0);
};
const relicOf = (key: string) => Object.values(relics).find((r) => r.id === `moth_${key}`)!;
const relic = (key: string): string => relicOf(key).name;
/** The last number in a relic's words: what it gives. */
const gives = (key: string): number => numbers(relicOf(key).says ?? "").at(-1)!;
const SOOT = cards[game.content.hardJunk]!.name;

// ---- foes ----------------------------------------------------------------------------------------------------------------

/** A foe by its act and key ("1_boss"). */
const foeOf = (key: string) => Object.values(enemies).find((e) => e.id === `moth_${key}`)!;
const foe = (key: string): string => foeOf(key).name;
/** A foe's name inside a sentence, where its article is no capital. */
const theFoe = (key: string): string => `the ${foe(key).replace(/^The /, "")}`;
/** The number of a foe's rule. */
function rule(key: string, is: Trait["is"]): number {
  const t = ((foeOf(key).mech?.["foes"] ?? []) as unknown as readonly Trait[]).find((x) => x.is === is);
  if (t === undefined || !("n" in t) || typeof t.n !== "number") throw new Error(`wiki/questions.ts: ${foe(key)} has no rule ${is} with a number`);
  return t.n;
}
/** A foe's moves by name, in their order, and what the first one's hits do. */
const moves = (key: string): string[] => foeOf(key).pattern.actions.map((a) => a.name);
const firstHit = (key: string): number => {
  const hit = foeOf(key).pattern.actions[0]!.effect.find((op) => op.op === "attack");
  if (hit?.op !== "attack" || typeof hit.amount !== "number") throw new Error(`wiki/questions.ts: ${foe(key)}'s first move is no attack`);
  return hit.amount;
};
/** How many come when the Precentor falls. */
const AFTER_HIM = ((Object.values(cases).find((c) => c.id === "moth_2_stalls")!.mech!["foes"] as unknown as Room).then![0] as readonly string[]).length;
/** The bosses an act has, as many in each. */
const BOSSES = 1 + (game.content.acts[0].others?.bosses?.length ?? 0);

// ---- numbers worked out ----------------------------------------------------------------------------------------------------

const half = (x: number): number => Math.ceil(x / 2);
const WORDS = ["none", "one", "two", "three", "four", "five"];
const word = (x: number): string => WORDS[x] ?? String(x);
const buttons = (x: number): string => `${x} ${x === 1 ? "button" : "buttons"}`;
/** First Light as a turn's first card: its cost is paid before it counts the energy. */
const BEAM = { now: n("beam") + n("beam", 1) * (energy - cost("beam")), left: energy - cost("beam") };
/** The Flame of one light, for a sum. */
const FLAME = flameOf(1);
const NONE = { grit: 0, exposed: 0, shaken: 0, bleeding: 0 };
/** Kingfisher with that Flame, on a foe that is Exposed. */
const EXPOSED = computeHit(n("diver"), { ...NONE, grit: FLAME } as never, { ...NONE, exposed: 1 } as never, true);
/** A foe's Block that takes part of Nettle Sting, and what the rest leaves. */
const STING = { block: 8, bleeding: Math.floor((n("sting") - 8) / 2) };
/** Bleeding, and a hit, to set side by side on a foe that takes half. */
const EIGHT = 8;
/** What a rest heals with the max health a run starts with, and the warm bed too, with the buttons for it. */
const NIGHT = Math.floor((eco.maxHp * eco.restHeal) / 10_000), BED_COSTS = Math.ceil((NIGHT * BED.asks) / BED.for);

// ---- the dark water --------------------------------------------------------------------------------------------------------

const changes = choices.flatMap((c) => c.answers.flatMap((a) => a.does));
/** What the first answer that takes max health takes, and the fewest lights one asks for. */
const CUT = changes.flatMap((c) => (c.do === "mostHealth" && c.n < 0 ? [-c.n] : []))[0]!;
const ASKS = Math.min(...changes.flatMap((c) => (c.do === "lanternOut" && c.least !== undefined ? [c.least] : [])));
/** Health to lose max health at. */
const HURT = 40;
const CAT = choices.find((c) => c.id === "cat")!;
const CAT_FLAME = CAT.answers.flatMap((a) => a.does).flatMap((c) => (c.do === "omen" ? [c.omen.foes?.flame ?? 0] : []))[0]!;

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- the wick and energy ----------------------------------------------------------------------------------------------
  "t:wick": [
    { id: "wick-two", q: "Does the wick light if I end my turn with 2 energy?", a: `It takes exactly 1 energy. With 2 or more, or with 0, the wick stays dark and you gain no Flame.`, also: ["what if I end my turn with 2 energy", "what if I end my turn with 0 energy", "what happens if I end my turn with zero energy", "what happens if I end my turn with no energy", "does saving more energy give more Flame", "do I get Flame for ending on 0", "what happens if I save 2 energy"] },
    { id: "wick-keep", q: "Do I keep the energy I end my turn with?", a: `It is gone, and next turn you start with ${energy} again, unless a relic of yours keeps it. If it was exactly 1, the wick has lit.`, also: ["does the energy I save carry over", "do I still have the 1 energy next turn", "does unspent energy stay", "does leftover energy carry over", "do I keep my energy", "do I lose my energy at the end of the turn", "do I lose energy when I end my turn", "what happens to energy I don't use", "do I keep energy for the next turn", "can I save energy for the next turn"] },
    { id: "wick-or-lantern", q: "What is the difference between the wick and my lantern?", a: `The wick lights when you end a turn with exactly 1 energy, and gives you ${spark} Flame for this fight. Your lantern lights when you win a fight with exactly 1 left, and gives you Flame at the start of the next one.`, also: ["is Wick lit the same as my lantern being lit", "does lighting the wick light my lantern", "I ended my turn on 1, why is my lantern still dark"] },
    { id: "two-is-flame", q: `Does the +${spark} by End turn give me ${spark} energy?`, a: `No. It is ${spark} Flame: every hit you land in the rest of this fight does ${spark} more damage. Your next turn starts with ${energy} energy as before.`, also: [`what does the flame with +${spark} next to End turn mean`, `+${spark} of what`, `do I get ${spark} more energy if I end on 1`] },
    { id: "win-no-wick", q: `If I win with 1 energy, do I get the ${spark} Flame from the wick too?`, a: `No. The fight is over before your turn ends, so the wick doesn't light. Your lantern does, and the next fight starts with ${carry} Flame, or more if it was lit already.`, also: ["does the wick light when I win", "do I get both the wick and the lantern when I win on 1"] },
  ],
  "t:wick-catches": [
    { id: "catch-end", q: "Does ending my turn with 1 energy count as coming to 1 energy?", a: "No. The wick lights then and gives you Flame. You come to 1 energy when your energy becomes 1 during your turn.", also: ["is coming to 1 energy the same as the wick lighting", "do I come to 1 energy at the end of my turn"] },
    { id: "catch-free", q: "If I am on 1 energy and play a free card, do I come to 1 energy again?", a: "No. You come to 1 energy when your energy changes to 1, and a free card leaves it where it is.", also: [`does a ${card("firefly")} set off ${card("pilotlight")} at 1 energy`, "does a 0 cost card at 1 energy count as coming to 1", `why didn't ${card("pilotlight")} go off again`] },
    { id: "catch-own", q: `Does ${card("spark")} count coming to 1 energy by its own cost?`, a: `Yes. If paying for it brings you to 1 energy, ${card("spark")} hits once more for it.`, also: ["does a card count the 1 energy it brings me to itself"] },
    { id: "catch-again", q: "Can I come to 1 energy more than once in a turn?", a: "Yes. Go down to 0, gain 1, and you have come to it once more.", also: ["can I come to 1 energy twice", "how often can I come to 1 energy in a turn"] },
  ],
  "t:energy": [
    { id: "energy-after", q: "Is “with 1 energy left” counted before or after I pay for the card?", a: `After. ${card("pilot")} costs ${cost("pilot")}, so you have 1 left if you play it with ${cost("pilot") + 1}.`, also: ["what does with 1 energy left mean", "when does a card check my energy", `how much energy do I need for ${card("pilot")} to give Flame`] },
  ],
  "t:spend-all-but-1": [
    { id: "spend-one", q: `Why can't I play ${card("pour")}?`, a: "It spends all but 1 energy, so you need 2 or more to play it.", also: [`can I play ${card("pour")} with 1 energy`, `why can't I play ${card("cupped")}`] },
  ],
  "c:moth_pour": [
    { id: "pour-twice", q: `Can I double ${card("pour")} with ${card("twins")}?`, a: `No. The first time spends your energy, so the second time has none left to spend and gives you nothing. ${card("cupped")} is the same.`, also: [`does ${card("twins")} work with ${card("cupped")}`, "does spending energy count twice if the card is doubled"] },
  ],
  "c:moth_smoulder": [
    { id: "smoulder-both", q: `With ${card("smoulder")}, do I come to 1 energy at 1 and again at 0?`, a: `Yes. Go down from 2 energy to 1 and then to 0, and ${card("pilotlight")} deals its damage both times.`, also: [`does 1 energy still count with ${card("smoulder")}`, `does ${card("smoulder")} set off ${card("pilotlight")} twice`, `does ${card("smoulder")} count both 1 and 0`] },
    { id: "smoulder-zero", q: `With ${card("smoulder")}, does 0 energy still count as 0?`, a: `Yes, as both. With 0 energy left ${card("swoop")} still hits again, and ${card("stump")} still gives you ${n("stump", 1)} energy.`, also: [`does ${card("swoop")} still hit twice with ${card("smoulder")}`, `does ${card("stump")} still give energy with ${card("smoulder")}`, `do cards that ask for 0 energy still work with ${card("smoulder")}`] },
  ],
  "c:moth_everlamp": [
    { id: "everlamp-order", q: `Does ${card("everlamp")} give its energy before my card counts what I have left?`, a: `No. Your card does all it says first, with 1 energy left. Then ${card("everlamp")} burns the top card of your draw pile and gives you 1 energy.`, also: [`does ${card("everlamp")} spoil ${card("pilot")}`, `does ${card("everlamp")} take me off 1 energy before my card counts it`, `what happens first, my card or ${card("everlamp")}`] },
  ],
  "r:moth_jar": [
    { id: "jar-and-wick", q: `Does the wick still light if the ${relic("jar")} keeps my energy?`, a: `Yes. End your turn with exactly 1 energy and you gain the ${spark} Flame and keep the 1 too: your next turn starts with ${energy + 1} energy.`, also: [`with the ${relic("jar")} do I get the Flame and keep the 1 energy`, `do I keep the 1 energy if the wick lights with the ${relic("jar")}`] },
  ],
  "r:moth_dark": [
    { id: "dark-and-wick", q: `Does the wick still light with the ${relic("dark")}?`, a: `Yes. End your turn with exactly 1 energy and you gain ${spark} Flame. But your lantern is never lit, whatever energy you win with.`, also: [`do I still want 1 energy with the ${relic("dark")}`, `do I still get the ${spark} Flame with the ${relic("dark")}`] },
  ],
  // ---- the lantern ------------------------------------------------------------------------------------------------------
  "t:lantern": [
    { id: "win-miss", q: "Why did my lantern go out?", a: `It goes out when you win a fight with more than 1 energy left, or with none, however many lights were in it. Each light heals you ${warm} as it goes. The next win with exactly 1 starts again from one light. As you set out it is dark too.`, also: ["what happens if I win with 2 energy", "what happens to my lights if I win with 0 energy", "do I lose all my lights if I win with 2 energy", "why is my lantern dark", "why did I lose my lights", "why don't I start with Flame any more"] },
    { id: "win-energy", q: "What energy counts when I win a fight?", a: "What you have left after paying for the card that beats the last foe. Win with 2 energy and a card that costs 1, and 1 is left: your lantern stays lit.", also: ["is my energy counted before or after the last card", "do I need 1 energy before or after I win", "when does the lantern check my energy"] },
    { id: "two-after-win", q: `What is the +${carry} I get after I win a fight?`, a: `It is Flame. You won with exactly 1 energy left, so your lantern is lit: the next fight starts with ${carry} Flame, and every hit you land in it does ${carry} more damage.`, also: [`what does the lantern with +${carry} mean after a fight`, `why did I start this fight with ${carry} Flame`] },
    { id: "after-lesson", q: "I lit my lantern in the tutorial, why is it dark now?", a: "Every run starts with it dark, whatever you did in the tutorial. Win a fight with exactly 1 energy left and it is lit.", also: ["where is the light I won in the lesson", "do I start the run with a light", "is my lantern lit in my first fight"] },
    { id: "won-is-over", q: "Can I still spend energy after the last foe falls?", a: "No. The fight ends the moment the last foe falls, and the energy you have then is what counts for your lantern.", also: ["I won with 2 energy, can I still get down to 1", "do I have to end my turn after I win"] },
    { id: "win-heals", q: "Why did winning heal me?", a: `Your lantern went out, and each light in it healed you ${warm}. Win with exactly 1 energy left to keep the lights instead. A lantern that a card or a stop puts out heals nothing.`, also: ["how do I heal after a fight", "is it ever good to let my lantern go out", "what do my lights heal", "should I keep my lights or let them go out", "why didn't I heal after I won with 1 energy", "do I heal if I win with exactly 1 energy"] },
    { id: "foes-dark", q: "Why does a foe start with Flame?", a: "Your lantern is dark. From Act 2 on every foe then starts with Flame. Win with exactly 1 energy left, and the next foes start without.", also: ["why do foes have Flame already", "why does the enemy start with Flame", "what happens when my lantern is dark", "how do I stop foes from starting with Flame"] },
    { id: "hand-dark", q: "Why is my first hand a card short?", a: "Your lantern is dark. From Act 2 on that costs a card of the first hand of each fight. Win with exactly 1 energy left, and the next first hand is whole.", also: ["why do I start with 4 cards", "why did I draw fewer cards on turn 1", "why is my first hand smaller", "what does the dark cost me"] },
    { id: "win-bleed", q: "What if the last foe bleeds out after my turn?", a: "Then the energy you ended that turn with counts. If it was exactly 1, your lantern stays lit.", also: ["does the lantern stay lit if a foe dies of Bleeding", "what if the last foe dies on its own turn", "what if Bleeding wins the fight"] },
    { id: "light-more-come", q: "If more foes are still to come, when do I need my 1 energy?", a: "When the last foe of the whole fight falls. The energy you have when the first ones fall makes no difference to your lantern.", also: ["does my lantern count when the first ones fall", "do I need 1 energy every time a boss falls", "when is a fight with waves won"] },
    { id: "beacon-takes", q: "Why has my lantern one light after a beacon?", a: `The beacon took the others, and gave you ${beacon} max health for each light, the one from that win too. One stays lit for the next act. Win at the beacon on any other energy and they all go out, and heal you ${warm} each.`, also: ["what happens to my lights at a beacon", "where did my lights go after the boss", "does my lantern stay lit after a boss", "do I keep my Flame in the next act"] },
  ],
  "t:light": [
    { id: "lights-flame", q: "If a card puts out my lights, do I lose the Flame they gave me?", a: "No. You keep all your Flame for this fight. The lights are gone from your lantern.", also: [`do I lose Flame when I play ${card("ends")}`, `do I lose Flame with ${card("furnace")}`, "does putting out a light take my Flame"] },
    { id: "gift-one-light", q: `My lantern was dark, and something in the dark water gave it ${flameOf(2)} Flame. How many lights is that?`, a: `One light, which gives ${flameOf(1)} Flame. The rest is for the next fight alone. Win that fight with exactly 1 energy left and you have two lights, which give ${flameOf(2)}.`, also: [`do I keep the ${flameOf(2)} Flame if I win on 1`, "how many lights did the dark water give me", "why do I start with less Flame than the event said"] },
    { id: "all-lights-go", q: `If an answer asks for a lantern with ${ASKS} lights, do I lose only ${ASKS}?`, a: `No. Your lantern goes out, however many lights were in it. With fewer than ${ASKS} you can't give that answer.`, also: ["how many lights does an event take", "I had 5 lights, do I keep 3"] },
  ],
  "r:moth_storm": [
    { id: "storm-not-lantern", q: `Is the ${relic("storm")} the lantern that has to stay lit?`, a: `No. It is a relic: end your turn with exactly 1 energy and it gives you ${gives("storm")} Block, whether your own lantern is lit or dark. Your own lantern lights when you win a fight with exactly 1 left.`, also: ["I picked a lantern, why does it say my lantern is out", `does my ${relic("storm")} stop working when my lantern goes out`, "do I have two lanterns"] },
  ],
  "c:moth_furnace": [
    { id: "furnace-win", q: "If I put out my lights in a fight, can I still win a light?", a: "Yes. Win that fight with exactly 1 energy left and your lantern has one light again.", also: [`what if I win on 1 energy after ${card("furnace")}`, `can I light my lantern again after ${card("furnace")}`] },
  ],
  "c:moth_match": [
    { id: "match-dark", q: `Does ${card("match")} count my lantern as dark if I just put it out?`, a: `Yes. After ${card("furnace")} it gives you ${n("match", 1)} Flame. ${card("ends")} puts out one light, so after that your lantern is dark only if it had no other.`, also: [`does ${card("furnace")} work with ${card("match")}`, `what does ${card("match")} give after ${card("ends")}`, "when is my lantern dark in a fight"] },
  ],
  "c:moth_leftlight": [
    { id: "leftlight-lantern", q: `Can I win on 3 energy with ${card("leftlight")} in my hand and stay lit?`, a: `Yes, on any energy but none, and upgraded on none too. Your lantern gets one more light, as on exactly 1.`, also: [`does ${card("leftlight")} keep my lantern lit`, `what does ${card("leftlight")}+ do for my lantern`] },
    { id: "leftlight-two", q: `Do two ${card("leftlight")} in my hand give two lights?`, a: "No. A win gives one light, however many of them you hold.", also: [`does ${card("leftlight")} stack`, `do I get two lights with two ${card("leftlight")}+`, `does ${card("leftlight")} work if I play it`] },
  ],
  "c:moth_toflame": [
    { id: "toflame-own-hit", q: `Does the Flame I take with ${card("toflame")} count for its own hit?`, a: `Yes. You take it first. From a foe with 6 Flame the hit does ${n("toflame") + 6}, and every later hit has that Flame too.`, also: [`what does ${card("toflame")} do to a foe with no Flame`, "can I steal a foe's Flame"] },
  ],
  "c:moth_lookthere": [
    { id: "decoy-tie", q: `Whom do the foes hit after ${card("lookthere")} if one has as much Flame as I have?`, a: "You. They hit a foe only while it has more Flame than you. A ring on the water shows whom they will hit.", also: ["can a foe hit itself", "can I make the foes hit each other", "who has the most Flame"] },
    { id: "decoy-wick", q: `Does the Flame the wick gives me as my turn ends count for ${card("lookthere")}?`, a: "Yes. The wick lights before they strike, so with exactly 1 energy left you have 2 Flame more. The ring on the water counts that in.", also: [`why did the foes hit me after ${card("lookthere")}`] },
    { id: "decoy-thief", q: `Does a thief still take my card after ${card("lookthere")}?`, a: "Yes. Only the hits go to someone else. What a move does to your cards and the marks it puts on you still come to you.", also: [`do I still get Shaken after ${card("lookthere")}`] },
  ],
  "c:moth_bow": [
    { id: "bow-counted", q: `Does my Flame count in what ${card("bow")} has left over?`, a: `It is in it already. What is left over is worked out from the blow as it landed, with your Flame and the foe's Exposed, less the foe's Block and health. The others take that number and nothing is added again. Block still stops it.`, also: [`does Exposed make ${card("bow")} bigger`, `how much does ${card("bow")} do to the others`, `does Block stop ${card("bow")}`] },
    { id: "bow-next", q: `Does ${card("bow")} go on into the next fight?`, a: "No. What is left over hits who is there now, or who comes in as the last of them falls. Where nobody comes, the fight is won and the rest is lost.", also: [`what does ${card("bow")} do to the last foe`, `does ${card("bow")} hit who comes next`] },
  ],
  "c:moth_drink": [
    { id: "drink-price", q: `Does ${card("drink")} stay as dear as it gets?`, a: `No. Next turn the first one costs ${n("drink")} Flame again. Within a turn all of them count together, so a second one costs what the first has come to.`, also: [`how often can I play ${card("drink")}`, `do two ${card("drink")} share the price`] },
  ],
  "c:moth_owe": [
    { id: "owe-more", q: `Do I still get energy from ${card("dusk")} the turn I pay ${card("owe")}?`, a: `Yes. You go down to 1 first, and the ${n("dusk", 1)} from ${card("dusk")} come on top, whichever you played first.`, also: [`what comes first, ${card("owe")} or my other cards`, `can I have more than 1 energy after ${card("owe")}`] },
    { id: "owe-wins", q: `Do I pay ${card("owe")} if I win the fight this turn?`, a: "No. Your next fight starts with all your energy.", also: [`does ${card("owe")} carry over to the next fight`] },
  ],
  "c:moth_blowout": [
    { id: "blowout-which", q: `Which hits miss after ${card("blowout")}?`, a: "The next ones that come, one for each light you put out, however hard they are. A foe that hits 3 times uses up 3. What is not used waits for the turn after. A miss takes nothing off your Block.", also: [`does ${card("blowout")} last longer than a turn`, "does a miss use up my Block", "which foe misses first"] },
  ],
  "c:moth_diver": [
    { id: "diver-last-foe", q: `Does ${card("diver")}'s energy count if it beats the last foe?`, a: `Yes. It costs ${cost("diver")} and gives 1 back as the foe falls, so you win with the energy you had before you played it. If that was exactly 1, your lantern stays lit.`, also: [`I won with ${card("diver")}, is my energy 0 or 1`, `can ${card("diver")} keep my lantern lit`] },
  ],
  "r:moth_fee": [
    { id: "fee-dark-water", q: `Does ${relic("fee")} work when an answer in the dark water puts out my lantern?`, a: `Yes. You pay ${buttons(gives("fee"))} and keep every light, and you get all that the answer gives.`, also: ["can I pay 1 button and keep my lights at an event", "do I still get the reward if my lantern stays lit"] },
    { id: "fee-card", q: `Does ${relic("fee")} work when a card puts out my last light?`, a: `Yes. You pay ${buttons(gives("fee"))} and one light stays, and the card gives you all it says.`, also: [`does ${relic("fee")} work with ${card("furnace")}`, `what does ${relic("fee")} do with ${card("ends")}`] },
  ],
  "r:moth_stone": [
    { id: "stone-bed", q: `Does sleeping in the warm bed count as resting for the ${relic("stone")}?`, a: `Yes. The warm bed puts ${gives("stone")} lights in your lantern, and if you rest there as well you get ${gives("stone")} more.`, also: ["does the warm bed light my lantern", `can I get ${2 * gives("stone")} lights at one cove`, `does ${relic("stone")} work twice if I sleep and rest`] },
  ],
  // ---- the first hand ----------------------------------------------------------------------------------------------------
  "c:moth_beam": [
    { id: "beam-less", q: `Why does ${card("beam")} do less each time I play a card?`, a: `It deals ${n("beam", 1)} more for each energy you have left after paying for it. So each energy you spend before it takes ${n("beam", 1)} off, and a card that costs nothing takes nothing off.`, also: [`why did the number on ${card("beam")} change`, `${card("beam")} said ${BEAM.now} and now it says ${BEAM.now - n("beam", 1)}`, `does it matter when I play ${card("beam")}`] },
  ],
  "t:hand": [
    { id: "hand-full", q: "Why did I get fewer Fireflies than the card says?", a: `Your hand was full. It holds ${eco.handCap} cards, and a ${card("firefly")} that finds no room isn't made.`, also: [`${card("openjar")} gave me only one ${card("firefly")}`, "does a full hand stop Fireflies"] },
  ],
  // ---- damage and Block --------------------------------------------------------------------------------------------------
  "t:grit": [
    { id: "flame-in-number", q: "Is my Flame already in the number on a card?", a: `Yes. With ${spark} Flame and ${energy} energy, ${card("beam")} says ${BEAM.now + spark}: its own ${n("beam")}, ${n("beam", 1)} for each of the ${BEAM.left} energy you will have left, and your ${spark} Flame.`, also: ["do I add my Flame to what the card says", `${card("beam")} says ${BEAM.now + spark}, but ${n("beam")} and ${n("beam", 1)} for each energy is only ${BEAM.now}`, "does the damage on a card count my Flame"] },
    { id: "flame-gone", q: "What happens to my Flame after the fight?", a: `It lasts for the whole fight and is gone after it. The next one starts with ${carry} Flame if your lantern is lit, and ${more} more for each light after the first.`, also: ["how long does Flame last", "does Flame wear off", "do I keep my Flame after a fight", "does Flame carry over to the next fight", "what happens to my Flame when I win"] },
    { id: "flame-power", q: "Does Flame make my Powers hit harder?", a: "No. A Power deals the number it says.", also: ["does Flame add to Power damage", `does Flame work with ${card("pilotlight")}`] },
    { id: "flame-next", q: "Does Flame I gain later add to damage already set for next turn?", a: "Yes. What counts is the Flame you have when the damage lands, so the wick's Flame this turn is in it.", also: ["does Flame add to next turn's damage", "does Flame count for damage next turn", `does Flame work with ${card("ripples")}`] },
    { id: "flame-bleed", q: "Does Flame make Bleeding do more?", a: "No. 4 Bleeding takes 4 health, and neither Flame nor Exposed changes that.", also: ["does Flame work with Bleeding", "does Flame add to Bleeding", "does Exposed make Bleeding do more", "does Exposed work with Bleeding"] },
    { id: "foe-flame-off", q: "Can I take Flame off a foe?", a: `Yes, with ${card("toflame")}, and all of it is yours then. Nothing else does it, and it never wears off: a foe keeps its Flame until it falls. Shaken takes a third off its hits, Flame and all.`, also: ["how do I get rid of an enemy's Flame", "does a foe's Flame wear off", "do foes lose their Flame when the one who gave it is dead"] },
    { id: "flame-own", q: `Does the Flame ${card("pilot")} gives add to its own hit?`, a: "No. A card does what it says in order, and the hit comes first.", also: ["does a card use the Flame it gives"] },
    { id: "flame-block", q: `Does Flame add to ${card("jetty")}, which deals damage equal to my Block?`, a: "Yes. It deals your Block and your Flame together.", also: ["does Flame add to damage equal to my Block", `does Flame work with ${card("jetty")}`] },
  ],
  "t:block": [
    { id: "block-next", q: "How do I keep Block for my next turn?", a: `Block clears as your next turn starts. ${card("raft")} and ${card("still")} keep it for that turn.`, also: ["does Block carry over to the next turn", "do I keep my Block", "does Block stay", "how do I keep my Block", "why did my Block disappear", "where did my Block go"] },
    { id: "block-kept", q: `Do I lose my Block when ${card("shellback")} or ${card("wall")} deals damage with it?`, a: `No. They count your Block and leave it. ${card("breakers")} takes it all.`, also: ["does dealing damage equal to my Block use it up", `does ${card("wall")} use up my Block`] },
    { id: "block-own", q: `Does ${card("jetty")} count the Block it gives?`, a: `Yes. The Block comes first, so with none before it you have ${n("jetty")}, and it deals ${n("jetty")}.`, also: ["does a card count the Block it gives itself"] },
  ],
  "t:hit": [
    { id: "spare-damage", q: "If I hit a foe for more than it has left, does the rest hit the next one?", a: `Yes, if it was the last one standing and somebody comes after it: the next foes of a fight, or the next form of a boss. The rest hits each of them as they come, less their Block. While other foes still stand the rest is lost, unless you hit with ${card("bow")}. ${theFoe("1_boss")} gets up with all the health his sign names.`, also: ["does extra damage carry over", "does overkill count on the boss that comes back"] },
  ],
  "c:moth_raft": [
    { id: "raft-all-block", q: `Does ${card("raft")} keep Block I gain after it?`, a: "Yes. All the Block the foes leave you stays for your next turn, whether you gained it before or after.", also: [`do I play ${card("fold")} before or after ${card("raft")}`, `which Block does ${card("raft")} keep`] },
  ],
  "c:moth_wave": [
    { id: "wave-whose-hit", q: `Which foe takes the damage from ${card("wave")}?`, a: "The one that hits you. Each foe takes as much as your Block stops of its own hits, and a foe that doesn't hit your Block takes nothing.", also: [`does ${card("wave")} hit every foe`, `does ${card("wave")} hurt only the foe that hits me`] },
    { id: "wave-all", q: `Does ${card("wave")} work with all my Block or only its own?`, a: "With all of it, whether you had it before or gain it after. Flame adds nothing to what the foe takes.", also: [`does ${card("wave")} count Block I had before`, `does Block I gain after ${card("wave")} count`, `does Flame add to ${card("wave")}`] },
  ],
  "c:moth_wall": [
    { id: "wall-clears", q: `Does ${card("wall")} still hit if my Block clears as the turn starts?`, a: "Yes. It hits for all the Block the foes left you. Block you set for next turn comes after that and isn't counted.", also: [`does ${card("wall")} work without ${card("raft")}`, `does ${card("wall")} count my Block before it clears`, `which Block does ${card("wall")} hit with`] },
  ],
  "c:moth_spray": [
    { id: "spray-power", q: `Does the Block from ${card("anchor")} set off ${card("spray")}?`, a: `Only as you play it. The Block it gives you later comes from a Power, and ${card("spray")} answers Block that a card gives you. Upgraded, ${card("spray")} answers all the Block you gain.`, also: [`does Block from a Power count for ${card("spray")}`, `does Block from a relic set off ${card("spray")}`] },
    { id: "spray-next", q: `Does Block a card sets for next turn set off ${card("spray")}?`, a: `Yes. ${card("mooring")} sets off ${card("spray")} as you play it, and once more when its Block comes next turn.`, also: [`does ${card("mooring")} set off ${card("spray")} twice`, `does ${card("spray")} work at the start of my turn`] },
  ],
  // ---- the turn ----------------------------------------------------------------------------------------------------------
  "t:end-of-turn": [
    { id: "end-order", q: "In which order do the foes act?", a: "From left to right, after you end your turn. Each one bleeds first, then makes the move it shows.", also: ["in which order do enemies attack", "which enemy attacks first", "which foe goes first", "in what order do foes attack", "when do foes bleed"] },
    { id: "end-anchor", q: `Does the Block ${card("anchor")} gives when the wick lights come before the foes hit?`, a: "Yes. The wick lights as you end your turn, and the foes act after it.", also: ["does the wick light before the foes attack", `is ${card("anchor")} in time for the attack`] },
  ],
  "t:intent": [
    { id: "over-foe-or-end", q: "Why is the number on End turn not the one over the foe?", a: "The number over a foe is its hit before your Block. End turn says the health you will lose: the hits of all foes less your Block, and your Bleeding on top.", also: ["does the number over a foe count my Block", "the foe says 12 and End turn says 6", "is my Block already counted in End turn"] },
  ],
  "t:fight": [
    { id: "more-come", q: "Why isn't the fight over when I beat them all?", a: "From Act 2 on, some fights have more foes, who come when the first ones have fallen. On Hard most do. Point at a foe, and “More to come” says who is next and how much health they have.", also: ["why did new enemies come", "where do the extra foes come from", "I killed everybody and there are more"] },
    { id: "come-and-strike", q: "Do the foes that come next hit me right away?", a: "In an ordinary fight they make no move in the turn they come. In a hard fight and at a beacon they strike as you end that turn, unless the foe before them bled out in its own turn.", also: ["does a new enemy attack on the turn it appears", "does the next boss strike at once", "do I have a turn before the new ones attack"] },
  ],
  // ---- burning ----------------------------------------------------------------------------------------------------------
  "t:burn": [
    { id: "burn-back", q: "Do burned cards come back after the fight?", a: `Yes. A card burned in a fight is in your deck again for the next one. A card burned at a shop is gone for good. ${card("elmo")} comes back within the fight, with the next turn.`, also: ["do burned cards come back", "do I get burned cards back", "do I get my burned cards back after a fight", "are burned cards back next fight"] },
    { id: "burn-none", q: "What if I have no other card to burn?", a: `You can still play the card. You get nothing for the card you couldn't burn, and the rest of it happens: ${card("moult")} gives no Block, and ${card("kindling")} still draws ${n("kindling")} cards.`, also: [`why did ${card("moult")} give me no Block`, `can I play ${card("kindling")} as my last card`, "does a card still work if I have nothing to burn"] },
    { id: "burn-boat", q: `If I play ${card("boat")}, do I draw its ${n("boat", 1)} cards?`, a: `No. Played, it gives ${n("boat")} Block and goes to the discard pile. The cards come when something burns it.`, also: [`does playing ${card("boat")} burn it`, "does when this burns happen when I play the card"] },
    { id: "burn-soot", q: "Does burning Soot in a fight take it out of my deck?", a: "No. It is out of that fight, and back in your deck for the next. A shop can't take it out.", also: ["can I remove Soot", "can I get rid of Soot", "is Soot gone if I burn it"] },
    { id: "burn-played", q: "Does burning a card count as playing it?", a: `No. Only the card you play counts for ${card("echo")}, ${card("stream")} and ${card("comet")}, not the ones it burns.`, also: [`do cards I burn count for ${card("echo")}`, `does burning cards help ${card("stream")}`, `does a burned card count for ${card("comet")}`] },
    { id: "burn-power", q: `Do Powers burn when I play them under ${card("boats")}?`, a: "No. They cost nothing like the rest, and stay in play.", also: [`does ${card("boats")} burn my Powers`, "can a Power burn when I play it"] },
  ],
  "t:soot": [
    { id: "soot-from-hard", q: `Why is there a ${SOOT} in my deck?`, a: `On Hard every run starts with one. Some answers in the dark water put more in your deck, and with the ${relic("chart")} so does every fight you win.`, also: [`where did this ${SOOT} come from`, `I never took a ${SOOT}`, "what is the black card I can't play"] },
  ],
  "c:moth_letters": [
    { id: "letters-played", q: `Does ${card("letters")} do anything if I just play it?`, a: `Yes. It burns as you play it, so you gain ${n("letters")} Flame and draw a card for ${cost("letters")} energy. If another card burns it, you get the same for nothing.`, also: [`can I burn ${card("letters")} by playing it`, `what happens when I play ${card("letters")}`, `do I get the Flame if I pay for ${card("letters")}`] },
    { id: "letters-twice", q: `If ${card("letters")} happens twice, do I get its Flame twice?`, a: `Yes. The card burns once, but what it does as it burns happens twice: ${2 * n("letters")} Flame and ${2 * drawsBurned("letters")} cards.`, also: [`does ${card("twins")} double what a card does when it burns`, "does what a card does when it burns happen twice too"] },
  ],
  "c:moth_boats": [
    { id: "boats-boat", q: `Does ${card("boat")} draw cards if I play it with ${card("boats")}?`, a: `Yes. With ${card("boats")} in play it burns as you play it: you gain its ${n("boat")} Block and draw ${n("boat", 1)} cards, and ${card("boats")} deals ${n("boats")} damage to every foe.`, also: [`do cards do their burn effect under ${card("boats")}`, `does ${card("driftwood")} give energy with ${card("boats")}`] },
  ],
  "c:moth_tinder": [
    { id: "tinder-own", q: `Does ${card("tinder")} draw for the card it burns itself?`, a: `Yes. You draw a card for the one it burns as you play it, and for each one that burns after that, even a ${card("dust")} you play.`, also: [`do I draw when I play ${card("tinder")}`, `does ${card("tinder")} count its own burn`, `does ${card("tinder")} draw when ${card("dust")} burns`] },
  ],
  "c:moth_driftwood": [
    { id: "driftwood-flame", q: `Does Flame add to the damage ${card("driftwood")} does when it burns?`, a: `Yes. That damage is a hit of the card like any other: with ${FLAME} Flame it deals ${n("driftwood", 2) + FLAME} to every foe.`, also: ["does Flame work on a card that burns", `does ${card("elmo")} burn harder with Flame`, "is damage from burning a hit"] },
  ],
  "r:moth_coal": [
    { id: "coal-next-turn", q: `I burned a card, why did ${relic("coal")} give me no energy?`, a: `It starts with your next turn. From then on you have 1 more energy and draw 1 more card every turn of that fight. Any burned card sets it off, even a ${card("dust")} you play.`, also: [`when does ${relic("coal")} start`, `do I get the ${relic("coal")} energy in the turn I burn a card`, `does ${card("dust")} set off ${relic("coal")}`] },
  ],
  "r:moth_snuffer": [
    { id: "snuffer-when", q: `Does the Flame from the ${relic("snuffer")} count for the rest of the card that felled the foe?`, a: "No. It is yours once the card has done all it says, so every hit of that card does the damage you saw on it.", also: [`when do I get the Flame from the ${relic("snuffer")}`, "do I get the Flame of a foe in the middle of a card"] },
  ],
  "r:moth_cork": [
    { id: "cork-power", q: `Does the ${relic("cork")} bring back a Power or a card that burned?`, a: "No. A Power stays in play and a burned card stays burned. If that was the last card you played, nothing goes on top of your draw pile that turn.", also: [`what if my last card is a Power with the ${relic("cork")}`, `does the ${relic("cork")} bring back a burned card`] },
  ],
  "r:moth_bag": [
    { id: "bag-more", q: `Does the ${relic("bag")} give me more cards on turn 1?`, a: "No. You draw as many cards as ever, and these are the first of them. If there are more of them than you draw, the rest lie on top of your draw pile.", also: [`are the cards of the ${relic("bag")} on top of my first hand`, `what happens to the ${relic("bag")} cards that do not fit in my hand`] },
  ],
  "r:moth_harbour": [
    { id: "harbour-first", q: `Which foe is the first one for the ${relic("harbour")}?`, a: "The one nearest to you that can be hurt. Your Flame adds nothing to it, and that foe's own Block stops it like any hit.", also: [`does Flame add to the ${relic("harbour")}`, `who does the ${relic("harbour")} hit`] },
  ],
  "r:moth_grate": [
    { id: "grate-firefly", q: `Do Fireflies left in my hand give Flame with the ${relic("grate")}?`, a: `Yes. They burn with the rest of the hand you don't keep, and each card gives you 1 Flame.`, also: [`does the ${relic("grate")} burn Fireflies`, `do Fireflies count for the ${relic("grate")}`] },
  ],
  // ---- marks --------------------------------------------------------------------------------------------------------------
  "t:mark": [
    { id: "marks-off-me", q: "How do I get rid of Bleeding, Exposed or Shaken on me?", a: `You lose 1 of each every turn: Bleeding as your turn starts, after it has hurt you, Exposed and Shaken as you end it. Only ${card("drift")} takes them off at once, and it puts them on every foe.`, also: ["how do I cure bleeding", "can I remove a debuff from myself", "how do I stop losing health every turn"] },
    { id: "mark-twice", q: `Does ${card("salt")} set off ${card("shoal")} twice?`, a: "No. A card marks a foe once for each kind of mark, and both parts are Bleeding.", also: ["does putting on the same mark twice count twice"] },
    { id: "mark-own", q: `Does ${card("buoy")} count the marks it puts on?`, a: "Yes. It puts them on first and counts after, so its Exposed and its Bleeding each draw a card.", also: ["does a card count its own marks"] },
  ],
  "t:exposed": [
    { id: "exposed-long", q: "How long does Exposed last on a foe?", a: "One Exposed lasts this turn and your next. Each one more lasts a turn longer.", also: ["how long does Exposed last", "how many turns does Exposed last", "when does Exposed wear off"] },
    { id: "exposed-on-me", q: "I had 2 Exposed, why did only one attack hit me harder?", a: "You lose 1 Exposed as you end your turn, before the foes hit. So 1 is gone before it counts, and with 2 you take 50% more for one turn.", also: ["how long does Exposed last on me", "does Exposed on me wear off before the foes hit"] },
    { id: "exposed-flame", q: "Does Exposed count my Flame too?", a: `Yes. Your Flame is added first, and Exposed adds half of the whole: ${n("diver")} damage and ${FLAME} Flame make ${n("diver") + FLAME}, and Exposed makes that ${EXPOSED}.`, also: ["is Flame added before or after Exposed", "what comes first, Flame or Exposed", "does Exposed work with Flame"] },
    { id: "exposed-shaken", q: "What is the difference between Exposed and Shaken?", a: "Exposed is about the damage taken: a foe with it takes half as much again. Shaken is about the damage dealt: a foe with it deals a third less.", also: ["what is the difference between Shaken and Exposed", "is Exposed the same as Shaken"] },
  ],
  "t:bleeding": [
    { id: "bleeding-past-block", q: "Why did I lose health when I had enough Block?", a: "That was Bleeding, and Block doesn't stop it. As your turn starts you lose 1 health for each Bleeding on you, and then you have 1 Bleeding less.", also: ["does Block stop Bleeding on me", "why did I lose health at the start of my turn", "my Block didn't work"] },
    { id: "bleed-half", q: "Does Bleeding do full damage to a foe that takes half?", a: `Yes. ${EIGHT} Bleeding takes ${EIGHT} health from it, where a hit of ${EIGHT} takes ${half(EIGHT)}.`, also: ["does Bleeding go through a crust", "does poison work on a foe with a shell", "does Bleeding ignore the fog"] },
  ],
  "t:loses-its-move": [
    { id: "boss-stopped", q: "Can I make a boss lose its move?", a: `Yes. ${card("hush")} and ${card("still")} work on a boss as on any other foe: it makes no move that turn.`, also: [`does ${card("hush")} work on a boss`, "can I stun the boss"] },
    { id: "lost-marks", q: "If a foe loses its move, do the marks on it still wear off?", a: "Yes. It bleeds, and its Exposed and Shaken drop, as if it had moved.", also: ["does a foe still bleed if it loses its move", "does a foe that can't move still bleed"] },
  ],
  "c:moth_shoal": [
    { id: "shoal-twice", q: `Does a doubled card set off ${card("shoal")} twice?`, a: `Yes. The card marks the foe again the second time, so a doubled ${card("salt")} sets off ${card("shoal")} twice, for ${2 * n("shoal", 1)} damage.`, also: [`does ${card("twins")} work with ${card("shoal")}`, "does a repeated card mark a foe again", `does ${card("third")} trigger ${card("shoal")} again`] },
  ],
  "c:moth_prism": [
    { id: "prism-shoal", q: `Does ${card("prism")} set off ${card("shoal")} on the other foes too?`, a: `Yes. Each foe is hit once for each kind of mark it gets: Exposed and Bleeding make ${2 * n("shoal", 1)} damage to every one of them.`, also: [`do marks spread by ${card("prism")} count for ${card("shoal")}`, `how often does ${card("shoal")} hit with ${card("prism")}`, "does copying marks count as marking a foe"] },
  ],
  "c:moth_drift": [
    { id: "drift-each", q: `Does ${card("drift")} split my marks between the foes?`, a: "No. Every foe gets all of them, and you have none left. Your Flame is no mark and stays with you.", also: [`does ${card("drift")} share out my Bleeding`, `how many marks does each foe get from ${card("drift")}`, `does ${card("drift")} give my Flame away too`] },
  ],
  "c:moth_red": [
    { id: "red-each", q: `Does ${card("red")} add to every hit of a card?`, a: `Yes. A foe with ${n("red")} Bleeding takes ${n("red") * n("red", 1)} more from each hit of ${card("echo")}, and from each ${card("firefly")}.`, also: [`does ${card("red")} work with Fireflies`, `does ${card("red")} count once or on each hit`] },
    { id: "red-power", q: `Does ${card("red")} make my Powers hit harder?`, a: "No. A Power deals the number it says, however much the foe bleeds.", also: [`does ${card("red")} work on Powers like ${card("dance")}`, `does ${card("red")} work with ${card("pilotlight")}`] },
  ],
  "c:moth_sting": [
    { id: "sting-block", q: `Does ${card("sting")} count the damage a foe's Block stopped?`, a: `No. It counts the health the foe lost. If ${STING.block} of the ${n("sting")} damage goes into its Block, it gets ${STING.bleeding} Bleeding.`, also: [`why did ${card("sting")} give so little Bleeding`, `what does ${card("sting")} do to a foe with Block`, `is ${card("sting")} worked out before Block`] },
  ],
  "t:power": [
    { id: "power-twice", q: "Can I play the same Power twice?", a: "Yes. Both stay in play, and each does all it says.", also: ["do Powers stack", "can I have two of the same Power", "do two of the same Power work together"] },
  ],
  // ---- cost, staying, twice, later ----------------------------------------------------------------------------------------
  "t:stays": [
    { id: "stays-firefly", q: `Does ${card("still")} keep my Fireflies?`, a: "No. A Firefly is gone when your turn ends, whatever keeps the rest of your hand.", also: ["can I keep a Firefly for next turn", "do Fireflies stay in my hand"] },
    { id: "stays-cost", q: `Is ${card("groundswell")} still cheaper after I play it?`, a: `No. It costs ${cost("groundswell")} again. The turns it stayed are counted from 0 when it comes back to your hand.`, also: ["does a card keep the turns it stayed", `does ${card("swell")} keep its damage`] },
  ],
  "t:costs-nothing": [
    { id: "free-made", q: `Does a card that ${card("boats")} makes free set off ${card("dance")}?`, a: "Yes. What counts is that you paid 0 for it, whatever number is printed on it.", also: ["does a discounted card count as costing nothing", "does a card brought down to 0 cost nothing"] },
    { id: "free-spend", q: `Does ${card("pour")} count as a card that costs nothing?`, a: "Yes. Its cost is 0. The energy it spends is part of what it does.", also: ["does a card that spends all but 1 energy cost nothing", `does ${card("cupped")} set off ${card("dance")}`] },
  ],
  "t:happens-twice": [
    { id: "twice-later", q: "If a card happens twice, do I get its next turn part twice too?", a: `Yes. A doubled ${card("dusk")} gives you ${2 * n("dusk")} Block now and ${2 * n("dusk", 1)} energy next turn.`, also: [`does ${card("twins")} double ${card("dusk")}`, "does a doubled card set two things for next turn", "do I get the energy next turn twice"] },
    { id: "twice-own", q: `If ${card("jetty")} happens twice, does the second time count the Block from the first?`, a: `Yes. The card starts again from where it left off: with no Block before, it deals ${n("jetty")} and then ${2 * n("jetty")}.`, also: ["does the second time count what the first time did"] },
  ],
  "c:moth_twins": [
    { id: "twins-two", q: `Can two ${card("twins")} make one card happen three times?`, a: "No. Twice is the most: your next two cards happen twice each.", also: [`do ${card("twins")} stack`, `what if I play ${card("twins")} twice`, `does ${card("twins")} work on ${card("twins")}`] },
  ],
  "c:moth_third": [
    { id: "third-counts", q: `Does ${card("third")} count the cards I played before it?`, a: "Yes, and itself too. Play it as your second card of a turn, and the very next card happens twice.", also: [`does ${card("third")} count itself`, `which card is the third one after I play ${card("third")}`, `when does ${card("third")} start counting`] },
  ],
  "t:next-turn": [
    { id: "later-block", q: "Does Block I set for next turn clear as that turn starts?", a: "No. Your old Block clears first, and the new Block comes after.", also: ["is next turn's Block lost", `does the Block of ${card("mooring")} clear before I can use it`] },
    { id: "later-win", q: `What energy counts if ${card("ripples")} beats the last foe next turn?`, a: `The energy you ended your last turn with. If that was exactly 1, your lantern stays lit, though the new turn has given you ${energy} energy.`, also: ["what if damage set for next turn wins the fight", `does my lantern stay lit if ${card("wall")} wins at the start of my turn`, "does the new turn's energy count when I win"] },
  ],
  "c:moth_highwater": [
    { id: "highwater-before", q: `Does ${card("highwater")} work on things I set before I played it?`, a: `Yes. Everything that is set as your next turn starts happens twice, whether you set it before ${card("highwater")} or after. So does its own draw: you draw 2 more cards.`, also: [`can I play ${card("highwater")} last`, `does ${card("highwater")} double ${card("ripples")} I already played`, `does ${card("highwater")} double its own card`] },
    { id: "highwater-two", q: `Do two ${card("highwater")} make things happen four times?`, a: "No. With two of them, everything set for next turn happens 3 times.", also: [`what do two ${card("highwater")} do`, `does ${card("highwater")} double ${card("highwater")}`] },
  ],
  "c:moth_under": [
    { id: "under-last", q: `Does ${card("under")} count things I set last turn?`, a: `No. They happen as your turn starts, so they are off the list by the time you play it. An upgraded ${card("ripples")} stays on it for one turn more, and still counts.`, also: ["what counts as set for next turn", `why is ${card("under")} weak on my new turn`] },
  ],
  "c:moth_comet": [
    { id: "comet-before", q: `Does ${card("comet")} count the cards I played before it?`, a: `Yes. Every card you play this turn adds ${n("comet", 1)} damage: those before it, ${card("comet")} itself and those after it.`, also: [`does ${card("comet")} count itself`, `should I play ${card("comet")} first or last`, `do cards after ${card("comet")} count`] },
    { id: "comet-flame", q: `Does Flame add to ${card("comet")} once or for each card?`, a: `Once. It is one hit however many cards it counts, so 4 cards and ${FLAME} Flame make ${4 * n("comet", 1) + FLAME} damage.`, also: [`is ${card("comet")} one hit or many`, `how much Flame does ${card("comet")} get`, `why is Flame better with ${card("echo")} than ${card("comet")}`] },
  ],
  "c:moth_spring": [
    { id: "spring-comet", q: `What happens if I play ${card("spring")} after ${card("comet")}?`, a: `${card("comet")} hits now for the cards you played before ${card("spring")}. Next turn it hits again, for every card of this turn.`, also: [`does ${card("spring")} use up what I set for next turn`, `does ${card("comet")} hit now with ${card("spring")}`, `how many cards does ${card("comet")} count with ${card("spring")}`] },
  ],
  // ---- many cards --------------------------------------------------------------------------------------------------------
  "c:moth_echo": [
    { id: "echo-first", q: `Does ${card("echo")} hit if it is my first card?`, a: "No. It hits once for each card you played before it this turn, and doesn't count itself.", also: [`why did ${card("echo")} do no damage`, `does ${card("echo")} count itself`, `how many times does ${card("echo")} hit`] },
  ],
  "c:moth_chorus": [
    { id: "chorus-firefly", q: `Do Fireflies set off ${card("chorus")}?`, a: `No. Only a card from your draw pile is drawn. A ${card("firefly")} is put in your hand, and so is an upgraded ${card("diver")} you take back.`, also: [`does getting a ${card("firefly")} count as drawing a card`, "does a card put in my hand count as drawn", `does ${card("diver")}+ coming back count as a draw`] },
  ],
  "c:moth_round": [
    { id: "round-later", q: `Does ${card("round")} work on Fireflies I get later?`, a: `Yes. Every ${card("firefly")} deals more for the rest of the fight, the ones already in your hand too. A second ${card("round")} adds to the first.`, also: ["are the Fireflies already in my hand stronger too", `do two ${card("round")} add up`, `does ${card("round")} last the whole fight`] },
  ],
  "c:moth_soundings": [
    { id: "soundings-firefly", q: `Can I save a ${card("firefly")} by putting it on my draw pile with ${card("soundings")}?`, a: `No. The ${card("firefly")} is gone the moment you put it there, and you draw the card that was on top before.`, also: [`can I keep a ${card("firefly")} for next turn with ${card("soundings")}`, `what happens to a ${card("firefly")} on top of my draw pile`, `can I draw a ${card("firefly")} again`] },
  ],
  // ---- the foes of the first act -------------------------------------------------------------------------------------------
  "e:moth_1_clam": [
    { id: "halved-already", q: "Why does my card say (halved)?", a: `The ${foe("1_clam")} takes half from the first ${rule("1_clam", "shut")} cards you play each turn, and the number on the card is halved already. Where ${card("beam")} would do ${BEAM.now}, it says ${half(BEAM.now)} and does ${half(BEAM.now)}.`, also: ["is it halved again when it hits the clam", `why does ${card("beam")} say ${half(BEAM.now)} and not ${BEAM.now}`, "why did my card do only half to the clam"] },
    { id: "clam-any-card", q: `Does ${card("dust")} count as one of the ${rule("1_clam", "shut")} cards for the ${foe("1_clam")}?`, a: `Yes. Every card you play counts, even one that costs nothing or only gives Block. After ${rule("1_clam", "shut")} cards the ${foe("1_clam")} takes full damage for the rest of the turn.`, also: ["which cards open the clam", "can I open the clam without hitting it", `does ${card("fold")} open the ${foe("1_clam")}`] },
    { id: "half-rounds-up", q: "When a foe takes half, is that rounded up or down?", a: `Up. A hit of 7 does ${half(7)}, and a hit of 5 does ${half(5)}.`, also: ["what is half of 7 when a foe takes half", `why did 7 damage do ${half(7)} to the clam`] },
  ],
  "e:moth_1_post": [
    { id: "guard-takes-it", q: `I aimed at the other foe, why did the ${foe("1_post")} take it?`, a: `The ${foe("1_post")} has Guard: it takes the first card you aim each turn, whichever foe you aim it at, even a card that deals no damage. The next card goes where you aim it.`, also: ["why did my card hit the wrong enemy", "why can't I hit the foe beside the post", `does a card with no damage use up the ${foe("1_post")}'s Guard`] },
    { id: "guard-every-foe", q: `Does a card that hits every foe use up the ${foe("1_post")}'s Guard?`, a: `No. Such a card isn't aimed at anyone. It hits every foe, and the ${foe("1_post")} still takes the next card you do aim.`, also: ["is the Guard gone after I hit everyone", `does ${card("ripples")} get rid of the Guard`] },
  ],
  "e:moth_1_crab": [
    { id: "crab-starts-again", q: `Does the ${foe("1_crab")} start next turn where I left it?`, a: `No. The cards you play turn it only for that turn. It starts your first turn on ${moves("1_crab")[0]}, your second on ${moves("1_crab")[1]} and your third on ${moves("1_crab")[2]}, whatever you played before.`, also: ["does the crab remember where I turned it", "why is the crab's move not the one after the last"] },
  ],
  "e:moth_1_gull": [
    { id: "thief-empty-hand", q: `What does the ${foe("1_gull")} take when my hand is empty?`, a: "Nothing. It takes a card you still hold as you end your turn, so with an empty hand it only hits you.", also: ["can I stop the gull from stealing a card", "does the thief take a card I have played"] },
    { id: "thief-which", q: `Which card does the ${foe("1_gull")} take?`, a: "The one in your hand that costs most as your turn ends, by the cost it shows then. Of two that cost the same it takes the one further right.", also: ["does the thief take my best card", "how do I choose what the gull steals"] },
  ],
  "e:moth_1_seal": [
    { id: "seal-and-bleeding", q: `Does Bleeding help stop the ${foe("1_seal")}?`, a: `No. It bleeds after your turn, and only the health it loses in your turn counts towards the ${rule("1_seal", "flinches")}. ${card("barb")} makes it bleed at once, and that counts.`, also: [`does Bleeding count towards the seal's ${rule("1_seal", "flinches")}`, `the seal lost ${rule("1_seal", "flinches")} health, why did it still attack`] },
  ],
  "e:moth_1_ray": [
    { id: "ray-what-attacks", q: `What counts as an attack for the ${foe("1_ray")}?`, a: `Any card that says it deals damage, so a ${card("firefly")} and ${card("jetty")} too. ${card("salt")} is none, and neither is a Power. The last card you play before you end your turn is the one it looks at, and no card at all is no attack.`, also: [`does a ${card("firefly")} count as an attack`, `does ${card("jetty")} count as an attack`, `is ${card("salt")} an attack`, "does a Power count as an attack", "is it an attack if the card gives Block as well", "what does the ray do if I play no card", "which card decides what the ray does"] },
  ],
  "e:moth_1_snuff": [
    { id: "snuffer-lantern", q: `Does ${foe("1_snuff")} put out my lantern?`, a: `No. It takes no light, no Flame and no energy from you. It hits ${rule("1_snuff", "drinks")} harder for each energy you end your turn with, and with exactly 1 the wick still lights.`, also: ["does Drinks light take my lights", "does he take my energy"] },
  ],
  "e:moth_1_port": [
    { id: "twin-bleeds", q: "If one twin has fallen and the other bleeds out, have I won?", a: `No. As your turn ends the fallen one gets up with ${rule("1_port", "twin")} health, and only then does the other one bleed. You win when both are down before you end your turn.`, also: ["can Bleeding finish the second twin", `why did ${foe("1_port")} get up when both were dead`, `does Bleeding beat ${foe("1_port")} and ${foe("1_star")}`] },
  ],
  "e:moth_1_boss": [
    { id: "king-and-lantern", q: `Can I keep my lantern lit when I beat ${theFoe("1_boss")}?`, a: `Yes. If you hold exactly 1 energy as it falls, it gets up with ${rule("1_boss", "rights")} health, but only once. Beat it a second time with exactly 1 energy left and your lantern stays lit.`, also: [`${theFoe("1_boss")} got up again, do I need 1 energy again`, `how do I win on 1 energy against ${theFoe("1_boss")}`] },
    { id: "king-bleeds", q: `Does ${theFoe("1_boss")} get up again if it bleeds out?`, a: `Only if you ended your turn with exactly 1 energy: then it gets up with ${rule("1_boss", "rights")} health. With any other energy it stays down and you have won.`, also: [`what if Bleeding kills ${theFoe("1_boss")}`, "does he still come back if he dies on his own turn", `can I stop ${theFoe("1_boss")} getting up with Bleeding`] },
  ],
  "e:moth_1_master": [
    { id: "arms-come-up", q: `Do the arms I hit on ${theFoe("1_master")} stay down?`, a: `No. All ${rule("1_master", "arms")} are up again as your next turn starts. Over it, ${firstHit("1_master")}x${rule("1_master", "arms")} means ${firstHit("1_master")} damage from each of its ${rule("1_master", "arms")} arms, and each hit on it puts one arm under.`, also: [`why does ${theFoe("1_master")} hit me ${rule("1_master", "arms")} times`, `what does ${firstHit("1_master")}x${rule("1_master", "arms")} over the octopus mean`] },
    { id: "master-block-arm", q: `If its Block stops my hit, does ${theFoe("1_master")} still lose an arm?`, a: "Yes. Each of your hits puts one arm under until your next turn, even one that its Block stops whole.", also: ["do hits on his Block count for the arms", "does a blocked hit send an arm under", "do my small hits work while he has Block"] },
  ],
  "e:moth_1_catfish": [
    { id: "fog-after-paying", q: `Does ${foe("1_catfish")} look at my energy before or after I pay for the card?`, a: `After. It takes half while you have less than ${rule("1_catfish", "fog")} energy, and you pay before the card hits. With ${energy} energy, a card that costs 1 does all its damage, and one that costs 2 does half.`, also: [`why did my big card do half to ${foe("1_catfish")}`, "how much energy do I need to hit the catfish in full", "when does the fog come"] },
  ],
  // ---- later foes ----------------------------------------------------------------------------------------------------------
  "e:moth_2_cantor": [
    { id: "cantor-not-over", q: `Is the fight over when the ${foe("2_cantor")} falls?`, a: `No. The ${foe("2_chorister")}s beside it leave, and ${AFTER_HIM} new ones come. You win when those have fallen.`, also: ["what does it mean that the others leave", `why did more ${foe("2_chorister")}s come when I beat him`] },
  ],
  "e:moth_3_urchin": [
    { id: "spines-block", q: `Does Block stop the ${foe("3_urchin")}'s spines?`, a: `Yes. Each hit from a card you play pricks you for ${rule("3_urchin", "spines")}, and your Block takes that before you lose any health.`, also: ["can I block the damage from Spines", "does Block help against Spines"] },
  ],
  "e:moth_3_whale": [
    { id: "whale-draw", q: "Can I run out of cards if the whale keeps swallowing them?", a: `No. It takes ${rule("3_whale", "swallows")} cards a turn from your draw pile, and none from your discard pile. When your draw pile is empty it takes nothing, and your discard pile is shuffled, so you still draw your ${game.content.tuning.draw} cards.`, also: ["what if the whale eats my whole deck", "what happens when my draw pile is empty and it swallows", "does it take cards from my discard pile"] },
  ],
  // What it comes back as goes unsaid until it has stood in front of the player (index.ts `comesBack`), and a question is said out loud.
  "e:moth_3_boss": [
    { id: "eclipse-bleeds", q: `If ${theFoe("3_boss")} bleeds out, which one comes next?`, a: "The energy you ended your turn with decides. 1 or more counts as holding energy, and 0 as holding none.", also: ["does it count the energy I ended my turn with", "how much energy counts as holding energy"] },
  ],
  // ---- the chart and its stops ---------------------------------------------------------------------------------------------
  "t:chart": [
    { id: "no-way-back", q: "Can I go back to a stop I sailed past?", a: "No. Every line leads on to the next row, so you visit one stop in each row and never come back.", also: ["can I turn round on the map", "can I go back to the shop", "can I visit two stops in the same row"] },
  ],
  "t:hard-fight": [
    { id: "way-round", q: "Can I get to the beacon without a hard fight?", a: "Yes, on nearly every chart. Every hard fight is marked from the start, so look ahead: from some stops every way on leads through one.", also: ["how do I go round the hard fights", "why is a hard fight the only way on"] },
  ],
  "t:dark-water": [
    { id: "ambush-flame", q: "My lantern is lit, why do these foes have Flame?", a: `Most likely it is an ambush: in dark water a fight can wait whose foes each start with Flame, ${AMBUSH_FLAME[1]} in Act 1, ${AMBUSH_FLAME[2]} in Act 2 and ${AMBUSH_FLAME[3]} in Act 3, lit lantern or not. Some answers in the dark water give foes Flame too, and so does the ${relic("crown")}.`, also: ["what is an ambush", "why do foes start with Flame in Act 1", "why did the foes in the dark water hit so hard"] },
    { id: "say-no", q: "Can I leave dark water without choosing anything?", a: "Yes. Press Sail on, and you lose nothing and get nothing. A wreck has no such button: there you take one of the three things.", also: ["can I say no", "can I skip an event"] },
  ],
  "t:health": [
    { id: "less-max", q: "If I lose max health, do I lose health, too?", a: `Only what is over your new max. With ${HURT} of ${eco.maxHp} health, losing ${CUT} max health leaves you with ${HURT} of ${eco.maxHp - CUT}.`, also: ["what happens to my health if my max health goes down", "is losing max health bad when I am hurt already", "does less max health hurt me"] },
  ],
  "t:cove": [
    { id: "bed-and-rest", q: "Can I sleep in the warm bed and still rest?", a: `Yes, if you pay for the bed first: once you have rested or upgraded a card, you can only sail on. With ${eco.maxHp} max health the bed heals up to ${NIGHT} for ${BED_COSTS} buttons, and the rest up to ${NIGHT} more for nothing.`, also: ["why pay for a warm bed when resting is free", "can I heal twice at a cove"] },
    { id: "rest-lantern", q: "Does resting put my lantern out?", a: "No. Your lantern is as it was when you sail on.", also: ["do I lose my lights if I rest", "does my lantern go out at a cove"] },
  ],
  "t:shop": [
    { id: "undo-bought", q: "Can I undo something I bought?", a: "Yes. Until you sail to the next stop, Undo gives you your buttons back, from the chart too.", also: ["can I give back what I bought", "can I undo after I left the shop"] },
    { id: "burn-price", q: "Does taking out a card get cheaper again in the next act?", a: `No. Each card you take out makes the next one cost ${eco.removal.step} more, in every shop until the run is over.`, also: ["why does removing a card cost more now", "does the removal price go back down", "does every shop have its own price for burning a card"] },
  ],
  "t:beacon": [
    { id: "same-bosses", q: "Do I meet the same bosses every run?", a: `No. Each act has ${word(BOSSES)} bosses, and a run meets one of them: one you haven't met yet, as long as there is any. The chart says which it is from the first stop.`, also: [`is it always ${theFoe("1_boss")}`, "which boss will I get", "can I choose my boss"] },
    { id: "second-form", q: "What stays when a boss comes back as something else?", a: "Everything of yours: Flame, Block, Powers, energy and the cards in your hand. The marks you put on the boss are gone, and the new form has full health.", also: ["do I keep my Flame and Block when the boss changes", "does my Bleeding stay on a boss that comes back", "does the fight start over with the second form"] },
    { id: "new-act", q: "What do I lose when a new act starts?", a: "Only lights: at most one stays in your lantern. Your cards, relics and buttons come with you.", also: ["do I keep my buttons in the next act", "do my cards and relics stay after a boss", "what carries over to Act 2"] },
  ],
  "t:relic": [
    { id: "relic-for-good", q: "Can I get rid of a relic I have?", a: "No. You keep every relic to the end of the run. A shop doesn't buy them, and nothing you meet takes one away.", also: ["can I sell a relic", "can I swap my lantern for another one", `can I drop the ${relic("dark")} again`] },
    { id: "leave-relic", q: "Can I leave all of a boss's relics?", a: `Yes. Press Leave it, and you go on without any of the ${word(eco.offerSize)}.`, also: ["can I say no to a relic", "what if all three relics have a drawback"] },
  ],
  "t:deck": [
    { id: "taken-back", q: "Do I get back a card that a foe took from me?", a: "Yes. It is back in your hand the moment that foe falls, and in your deck for the next fight.", also: ["do I get stolen cards back", "how do I get my card back from the bird", "what happens to a stolen card after the fight"] },
  ],
  // ---- the page and the run --------------------------------------------------------------------------------------------------
  "u:play-card": [
    { id: "why-not-play", q: "Why can't I play this card?", a: `It costs more energy than you have, it is a ${SOOT} or a ${card("shadow")}, or it asks for something you lack, as ${card("updraft")} asks for a Flame. Point at the card and it says which.`, also: ["why is my card dark", "the card won't let me play it", "why won't my card go"] },
    { id: "undo-card", q: "Can I take back a card I played?", a: "Yes. Undo takes back the last thing you did, then the one before it. On Hard it can't take back a card that drew another or a turn you have ended, and on Regular it can.", also: ["I dropped the wrong card, can I undo it", "why can't I undo after I drew a card", "can I undo End turn"] },
    { id: "back-to-hand", q: "Why did my card go back to my hand?", a: "You let go of it where it can't be played. A card you aim goes on a foe, and any other card goes on the sea, on Pip or on a foe.", also: ["I let go of a card and nothing happened", "where do I drop a card that gives Block", "why won't my card play when I drop it on the sea"] },
    { id: "undo-far", q: "How far back can I undo?", a: "On Regular, back to where the fight began, even after you have lost it, or to when you came to the stop you are at. On Hard, back to the last thing that showed you something new: a card you drew, a turn you ended, a stop you sailed to.", also: ["can I undo a whole fight", "can I undo after I lost", "can I take back a whole turn"] },
    { id: "undo-same", q: "If I undo and draw again, do I get other cards?", a: "No. The same cards lie on your draw pile, and the same cards are offered after the fight.", also: ["can I undo to get a better hand", "does undo change what happens next", "are the rewards different if I play the fight again"] },
  ],
  "u:win": [
    { id: "close-the-page", q: "Can I close the page in the middle of a fight and go on later?", a: "Yes. Everything you do is saved as you do it. Press Continue on the first page, in the same browser, and you are back in the same turn of the same fight.", also: ["does the game save by itself", "is my run saved if I close the page", "can I go on with my run tomorrow"] },
    { id: "after-a-loss", q: "Do I keep anything for my next run if I lose?", a: `No. Every run starts with the same cards, ${eco.maxHp} health and ${buttons(eco.startGold)}. Only winning a run on Hard opens something new: the deals.`, also: ["do I unlock new cards", "does anything carry over after I die"] },
  ],
};

/**
 * The questions on a choice in the dark water, by its address in the wiki. The file the page in the game reads holds no
 * page for one, and says no choice's name before it is met (test/wiki.test.ts), so these go with the wiki's own entries
 * (entries.ts `questions`) and not with the terms' `questions`.
 */
export const EVENT_QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  "v:cat": [
    { id: "cat-and-boss", q: `Does the Flame from ${CAT.name.replace(/^The /, "the ")} go to the boss if it is next?`, a: `No. The boss starts without it. The ${CAT_FLAME} more Flame waits for the first fight after the boss, in the next act.`, also: ["does “your next fight” mean the boss, too", "is the extra Flame gone if I fight a boss first"] },
  ],
};
