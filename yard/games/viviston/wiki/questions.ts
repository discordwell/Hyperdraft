// The questions a player asks that a page's own lines leave to be worked out, each with its answer in one line
// (packages/wiki/src/registry.ts `Question`), by the page that answers them (wiki/pages.ts): `t:` a rule, a word or a stop,
// `c:` a part, `a:` an arm, `e:` a ship. The pages show them (client/handbook/bits.tsx `Asked`), and the search finds a
// page by them. The likeliest question stands first.
//
// - Every answer is played: test/questions/*.ts holds a proof for each id here, and test/wiki-questions.test.ts fails for a
//   question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes" or "No" where the question can be answered so.
// - What the page says in so many words already is no question here, nor what the card says.
// - `also` are other ways to say the question, in a player's own words. Nothing shows them.
// - Every name and number that can be tuned is read from the pack.

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { NUMBERS } from "../content/numbers.ts";
import { PEOPLE } from "../content/people.ts";
import { SALVAGE } from "../content/salvage.ts";
import { DICE } from "../fight/cost.ts";
import { RULES as LAW } from "../fight/engine.ts";
import { IN_BAY } from "../rules/cubicles.ts";
import { fill } from "../rules/fill.ts";
import { hitsIn } from "../rules/reckon.ts";
import { harderAt } from "../rules/siege.ts";
import type { Difficulty } from "../rules/types.ts";
import { ACT_NAMES, actsOf, besideLast, book, homeOf, nameOf } from "./source.ts";
import { inside, list, WHICH_HAND, words } from "./words.ts";

const { start, port, relights } = NUMBERS;
const word = (x: number): string => fill("{x:word}", { x }).toLowerCase();
const nth = (x: number): string => fill("{x:nth}", { x }).toLowerCase();
const times = (x: number): string => fill("{x:times}", { x }).toLowerCase();
const up = (s: string): string => s.replace(/^./, (c) => c.toUpperCase());
/** A name in the middle of a sentence: "the Harrow". */
const amid = (id: string): string => nameOf(id).replace(/^The /, "the ");
const an = (name: string): string => `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;
const ship = (foe: string, key: string): number => Number(KINDS[foe]!.n[key]);
const grip = (part: string): number => PARTS[part]!.grip;
/** A number of a part as its card has it. */
const of = (part: string, key: string): number => Number(PARTS[part]!.n[key]);

const [great, suture, sling, ram, stopper, parting] = [nameOf("greatArm"), nameOf("seam"), nameOf("sling"), nameOf("bootScraper"), nameOf("coldHands"), nameOf("sorryGun")];
const [engine, perch, feeder, command, plate, rebuttal] = [nameOf("goodBoots"), nameOf("hatStand"), nameOf("mother"), nameOf("oneWithButtons"), nameOf("frontDoor"), nameOf("sundayBest")];
const [triple, flaying, rod, hook, clot, cradle, joint, thin, gullet] = [nameOf("politeCough"), nameOf("goodSilver"), nameOf("bigLoudOne"), nameOf("coatHooks"), nameOf("cork"), nameOf("lap"), nameOf("davit"), nameOf("softSpot"), nameOf("gullet")];
const [cramp, phantom, shears, submission, override] = [nameOf("lastGasp"), nameOf("phantomLimb"), nameOf("tinOpener"), nameOf("hush"), nameOf("captainsChair")];
const [ahead, falseRib, pileUp, convoy, glass, hostage, pouch, norm, dark] = [nameOf("deadAhead"), nameOf("falseRib"), nameOf("pileUp"), nameOf("convoyLine"), nameOf("burningGlass"), nameOf("dogLead"), nameOf("pouch"), nameOf("norm"), PARTS["burningGlass"]!.own!.name];
const [snatcher, lurker, boarder, fuse, slick, raider, eclipse, catcher] = [nameOf("bailiff"), nameOf("tagalong"), nameOf("limpet"), nameOf("fireship"), nameOf("greaser"), nameOf("picket"), nameOf("monitor"), nameOf("bumboat")];
const looter = nameOf("lighter");
const [harrow, capstan, glasshouse, precedent, eider] = [amid("usualChannels"), amid("capstan"), amid("glasshouse"), nameOf("ifEveryoneDidThat"), nameOf("leastSaid")];
const [breastbone, vise, keeper, tow, keelhaul] = [nameOf("breastbone"), nameOf("cargoVise"), nameOf("doorstop"), nameOf("inTow"), nameOf("keelhaul")];
const sunny = PEOPLE.sunny.fight.n as { readonly pay: number; readonly take: number };

/** The ship and the hands of the example: how many turns those hands keep it caught. */
export const HOLD = { pull: 8, hands: 2, grip: 5 } as const;
export const holdsFor = ({ pull, hands, grip: g }: { readonly pull: number; readonly hands: number; readonly grip: number }): number => Array.from({ length: g }, (_, i) => hands * (g - i)).filter((all) => all >= pull).length;
/** A caught ship that is free next turn, as the page writes it: the grip two hands of 6 will have on it then, and its pull. */
export const NEXT = { grip: 10, pull: 12 } as const;
/** What a planter of the Glasshouse has, before the siege adds to it. */
export const planterOn = (d: Difficulty): number => Math.round(ship("glasshouse", "pot") * hitsIn(book, homeOf("glasshouse"), d));
/** A ship that strikes twice, and the lights at which its blows are told. */
export const DARKER = { foe: "greaser", lights: 20 } as const;
/** What each of its blows is on Hard, before the siege adds to the first. */
const blow = Math.round(ship(DARKER.foe, "hit") * hitsIn(book, homeOf(DARKER.foe), "hard"));
/** The great ships that can stand at the end of the last act. */
export const LAST: readonly string[] = Object.values(book.groups).filter((g) => g.rank === "boss" && g.act === NUMBERS.acts).map((g) => g.foes[0] as string);
/** The ships whose own blows are blunt, by the act they are met in. The last ship's way of striking is a surprise, and is not told here (asked for so, 2026-12-24). */
export const BLUNT: readonly (readonly string[])[] = ACT_NAMES.map((_, i) => Object.keys(KINDS).filter((id) => KINDS[id]!.blunt === true && !LAST.includes(id) && !besideLast(id) && actsOf(id).includes(i + 1)));
/** The lights that one relay mirror lights. */
export const MIRROR: number = SALVAGE.beacon.does[0].n;

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- hands ----------------------------------------------------------------------------------------------------------
  "t:hand": [
    { id: "no-new-hand", q: "Why did no new hand come this turn?", a: `A new hand comes only for a place that is free, and a hand that still holds something as the turn ends keeps its place. While all ${word(start.arms)} hold, none comes.`, also: ["why don't I draw any cards", "it said 5 new hands and now it says 0", "I get no cards when all my hands are holding"] },
    { id: "hand-on-hand", q: "What happens if I put a hand on one of my own hands?", a: "The hand underneath keeps its grip as the turn ends. The one on top loses 1 as always, and its own grip does nothing to the ship. A hand that holds nothing can't be held.", also: ["can a hand hold another hand", "why can I drag a Palm onto my other hand", "does the second hand help to catch the ship", "when a hand holds a hand, which one gets weaker", "in a chain of hands who tires", `if ${perch} and ${feeder} are on the same hand do both tire`, "does a held hand lose grip"] },
  ],
  "c:greatArm": [
    { id: "four-hands", q: "Why do I only get four hands when I have five arms?", a: `A ${great} takes ${word(PARTS["greatArm"]!.places)} places, so only ${word(start.arms - PARTS["greatArm"]!.places)} more hands come to fill your ${word(start.arms)} arms. If it is the last one drawn, ${word(start.arms - 1)} are out beside it.`, also: ["I drew one hand too few", "why do I have four cards and not five", `does the ${great} use up two hands`] },
  ],
  "t:arm": [
    { id: "which-hand", q: "Can I choose which hand goes into the new arm I took at a way out?", a: `Yes. ${WHICH_HAND}`, also: ["which hand is in an arm I chose", "seat move swap special davit boss"] },
  ],
  "t:let-go": [
    { id: "open-hand", q: "How do I make a hand let go?", a: "Pull it off what it holds, to where there is nothing. It lets go even if it has had its act, is limp until the turn ends, and next turn a new hand comes in its place.", also: ["how do I take my hand off a ship", "can I drop what I'm holding", "when does a new hand come after I let go"] },
  ],
  "t:grab": [
    { id: "changes", q: "A hand holds something I no longer need held. Can it take something else in the same turn?", a: "Yes, if it has not acted yet: bring it straight there. If you let go first, it is limp.", also: ["move switch swap change release full"] },
  ],
  "t:grip": [
    { id: "grip-lasts", q: "Does a hand that got stronger in the fight stay stronger?", a: "Only for that fight. Every hand begins the next one with the grip on its card.", also: ["do I keep the extra grip", "is the grip from a fruit permanent", "does the bonus carry over to the next fight"] },
  ],

  // ---- holding, catching, throwing ------------------------------------------------------------------------------------
  "t:held": [
    { id: "held-not-caught", q: "I have two hands on the ship. Why did it still strike me?", a: "It strikes until it is caught, and a hand on it is not enough for that. All the grip on it together has to reach its pull, the number beside its hull.", also: ["why did it still hit me", "I'm holding it and it still shoots", "why does a ship attack while I hold it", "isn't a ship I hold caught"] },
    { id: "top-hand-on-ship", q: "A hand of mine holds another one that is on a ship. Is it on the ship, too?", a: `No. Only a hand that holds the ship itself is on it. ${triple}, ${flaying}, ${override} and ${nameOf("wiebke")} all leave out one that holds another hand.`, also: ["is a hand on top of my hand on the ship, too", "does a hand on top of my hand count as a hand on the ship", `does ${perch} count as holding the ship`, `does ${feeder} count for ${override}`, "does Wiebke count a hand on a hand"] },
  ],
  "t:pull": [
    { id: "next-turns-grip", q: `There is a small ${NEXT.grip}/${NEXT.pull} beside a ship I've caught. Is it loose?`, a: `No, this turn it is caught and doesn't strike. The small numbers are next turn's: your hands will have a grip of ${NEXT.grip} on it then, and it takes ${NEXT.pull} to hold it.`, also: ["what is the red number next to a caught ship", "what does the arrow with 9/12 mean", "it says 10 of 12 but it is caught"] },
  ],
  "t:caught": [
    { id: "caught-how-long", q: "How long does a ship stay caught?", a: `As long as the grip of all hands on it is at least its pull, and each hand loses 1 grip as the turn ends. ${up(word(HOLD.hands))} hands with a grip of ${HOLD.grip} each keep a ship with a pull of ${HOLD.pull} caught for ${word(holdsFor(HOLD))} turns.`, also: ["when does a caught ship get loose again", "is it still caught next turn", "why did the enemy break free"] },
    { id: "last-grip", q: "A hand with 1 grip left is what catches a ship. Does the ship act this turn?", a: "No. Hands lose grip after the ships have acted.", also: ["tire order last turn"] },
    { id: "squeeze-only", q: "A hand squeezes for more than its grip, or more than once a turn. Does it also catch better?", a: "No. It catches with the number that stands on the hand, and only once. A card that makes a hand catch better says \"grip\" and not only \"squeeze\".", also: ["multiply times damage catch slow crush spur"] },
  ],
  "t:squeeze": [
    { id: "more-than-the-pull", q: "Is grip wasted once a ship is caught?", a: "No. As the turn ends the ship loses as much hull as all the grip on it, however low its pull is.", also: ["do more hands on a caught ship do anything", "is extra grip lost when the ring is full", "is 13 grip on a pull of 8 too much"] },
    { id: "breaks-first", q: "A ship breaks as the turn ends. Does it still strike?", a: "No. The hands work before the ships act.", also: ["dies before it shoots order"] },
  ],
  "t:throw": [
    { id: "just-picked-up", q: "Why can't I throw the container I just picked up?", a: `Taking hold was that hand's act, so it can throw next turn. Of the hands you set out with, only a ${sling} throws a container in the turn it grabs it.`, also: [`why won't my ${suture} throw`, "which hand can throw at once", "the container won't go at the ship"] },
    { id: "just-caught", q: "Why can't I throw the ship I just caught?", a: "It has to stay caught in your hands through the end of a turn first. You can throw it next turn, if it is caught then too.", also: ["the caught ship won't fly", "how long do I have to hold a ship before I can throw it", "can I catch and throw in the same turn"] },
    { id: "last-throw", q: "I broke the last ship with a container. Have I lost it?", a: "No. Every container that you threw at a ship in that turn comes back, whether it broke the ship or not, with the number it had before. A wreck, a missile or a ship that you threw does not.", also: ["do I lose the container I win with", "is it better to squeeze the last ship so I keep my containers", "should I stay a turn longer to save my containers", "which throws come back"] },
    { id: "lives-through", q: "I throw a ship and it lives. Do I still hold it?", a: "No. It is free, and does what it showed.", also: ["thrown ship survives"] },
    { id: "others-on-it", q: "Two hands hold the same container and one throws it. What about the other?", a: "It has let go too, and is limp.", also: ["both hands throw", "does throwing count as letting go", "do let go cards work when I throw"] },
  ],
  "t:hit": [
    { id: "what-is-a-hit", q: "Is a throw or a squeeze a hit, too?", a: `No. A hit is what a hand does to a ship by its own words, as ${ram} and ${PARTS["palm"]!.metal!.name} do. A hurt is whatever takes hull off a ship: a squeeze, a throw or a hit.`, also: ["what counts as a hit", "is a throw a hit", "is squeezing a hit", "what is the difference between a hit and a hurt"] },
  ],
  "t:finger": [
    { id: "fingers-are-hands", q: "Are Fingers hands, too?", a: `Yes. One on a ship makes ${triple} squeeze more, one on what ${nameOf("heaveHo")} throws makes that throw harder, and one that lets go sets off ${parting}.`, also: ["do Fingers count as hands", `does a Finger count for ${triple}`, `does ${nameOf("heaveHo")} count Fingers`, `does ${parting} work when a Finger lets go`] },
  ],

  // ---- the ships, and how a fight ends ----------------------------------------------------------------------------------
  "t:break": [
    { id: "catch-enough", q: "Do I have to break every ship, or is it enough to catch them all?", a: "You have to break them. A caught ship doesn't strike, but the fight goes on until it is broken.", also: ["do I win if every enemy is caught", "can I win by just holding them", "how do I end the fight"] },
  ],
  "t:hull": [
    { id: "hull-back", q: "Does a ship get its hull back if I let go of it?", a: "No. What you took off it stays off, unless a ship's own line says otherwise.", also: ["do enemies heal", "do ships repair themselves", "is the damage gone if I let go"] },
  ],
  "t:fight": [
    { id: "still-to-come", q: "What is the dark ship that does nothing yet?", a: "It comes in as many turns as it says, and nothing reaches it before that. If you break all the others first, it comes next turn, and the fight goes on until it is broken, too.", also: ["what is the dark ship that comes in 2 turns", "can I hit a ship that isn't there yet", "why isn't the fight over when no ship is left", "if I break everything before the last ship arrives, have I won", "can I win before the next enemy comes"] },
    { id: "map-says-15-blood", q: "The map says about 15 blood. Is that sure?", a: `No. The game plays that fight ${word(DICE)} times beforehand, with all you have now and other dice each time, and the chart says roughly what the middle one cost.`, also: ["how does the map know what a fight costs", "it says it kills me, should I stay away", "I lost no blood though it said 15"] },
    { id: "run-away", q: "Can I run away from a fight?", a: "No. It goes on until you've won or your blood is at 0.", also: ["can I flee", "can I leave a fight early", "is there a way out of a fight I am losing"] },
  ],
  "t:shell": [
    { id: "missiles-on-the-way", q: `I've caught the ${lurker}. Do the missiles on their way still land?`, a: `Yes, as this turn ends, even if the ${lurker} is broken by then, unless that was the last ship. A missile that a hand of yours takes hold of doesn't land.`, also: ["does catching the ship stop its missiles", "I broke the ship that fired them", "do missiles disappear when the enemy dies", `does killing the ${lurker} stop its missiles`, "I broke it and still got hit", "how do I stop a missile that is on its way"] },
    { id: "missile-is-a-blow", q: "Is a missile a blow, too?", a: `Yes, as it lands. ${plate} stops it, ${rebuttal} sends it back to the ship that let it go, and at the middle bay ${nameOf("warden")} stops it, too.`, also: ["does a missile count as a blow", `does ${rebuttal} send a missile back`, `does ${plate} stop a missile`, `does ${nameOf("warden")} stop missiles`, `does ${nameOf("fatLip")} work on a missile`] },
  ],

  // ---- wounds and blood -----------------------------------------------------------------------------------------------
  "t:shot": [
    { id: "when-it-bleeds", q: "I was cut for 18. When do I lose the blood?", a: "At the end of the next turn, and of every turn after it until the wound is closed. A hammer, a ram, a weight or a press takes the blood at once and leaves no wound.", also: ["why did I lose no blood when it hit me", "do I lose it now or next turn", "why did the hammer take blood at once and the knife didn't"] },
    { id: "too-small", q: "What stands at the bay is smaller than the blow. What then?", a: "It breaks, and the rest of the blow goes on into you.", also: ["overkill block pierce spill"] },
  ],
  "t:wound": [
    { id: "closes-by-itself", q: "Do wounds close by themselves?", a: "No. A wound bleeds by its whole number at the end of every turn until it is closed. A hand on it makes it smaller by its grip each time, and it stays that small when the hand is gone.", also: ["will it stop bleeding if I wait", "does a wound heal over time", "how long does a wound bleed", "if I take my hand off a wound, does it open again", "do I have to hold a wound the whole fight"] },
    { id: "wounds-next-fight", q: "Do I take my wounds into the next fight?", a: "No. Your wounds are gone once the fight is won, and nothing bleeds on the chart. Only the blood you lost stays lost.", also: ["do I keep bleeding on the map", "do wounds stay after a fight", "do I have to close every wound before I win"] },
    { id: "held-wound", q: "Does a wound bleed while a hand is on it?", a: "Yes, by what the hand has left of it.", also: ["bleed held closed"] },
  ],
  "t:bleed": [
    { id: "bleed-after-last", q: "Do my wounds still bleed on the turn the last ship breaks?", a: "Yes. As that turn ends every wound bleeds what your hands have left of it, and only then have you won. It can't kill you any more: 1 blood is left.", also: ["why did I lose blood after I won", "can I die on the turn I win", "what comes first, bleeding or winning", "draw tie die win"] },
  ],
  "t:scrape": [
    { id: "caught-scrapes", q: "Does a caught ship still burn me?", a: "Yes, if its line says \"caught or not\". It goes on until that ship breaks. Few ships burn you at all, and a fruit that is picked burns no more.", also: ["graze blood held or not"] },
  ],
  "t:blood": [
    { id: "die-outside", q: "Can I die outside a fight?", a: "No. Whatever happens there, 1 blood is left.", also: ["event kill dark lights"] },
    { id: "over-full", q: "Can I heal past my full blood?", a: "No. What is left over is lost.", also: ["overheal max"] },
  ],

  // ---- containers and wrecks ------------------------------------------------------------------------------------------
  "t:container": [
    { id: "containers-after", q: "Do I get my containers back after a fight?", a: "Yes. Every one that is in a cubicle or in a hand as it ends is yours, and whole again, and so is every one you threw in that turn. Those you threw before, those that broke and those adrift are lost.", also: ["is a cracked container whole again after the fight", "are containers I threw gone for good", "what happens to a container I'm still holding at the end"] },
    { id: "struck-container", q: "Why did my container only do 3 damage?", a: "It had been struck before. A container keeps the number it has left until the fight is over, even in its cubicle, and that is what it does when you throw it.", also: [`a container should do ${LAW.crate}`, "my container looks whole but hits for less", "is a container whole again when I stow it"] },
    { id: "arrive-with-none", q: "Do I lose if I come to the last stop with no containers?", a: `No. You win if the last ship breaks, whatever you have left. But each container still aboard as you come there lights ${word(relights)} of the city's lights again, and every light burns that ship for 1 a turn.`, also: ["how many containers do I have to deliver", "is it bad to throw my cargo", "what are the containers for at the end"] },
    { id: "lost-box", q: "I take on more containers than I have room for. Do they wait?", a: "No. What finds no empty cubicle is lost.", also: ["overflow"] },
  ],
  "t:drift": [
    { id: "drifts-off", q: "My hand let go of a container. Is it gone?", a: `No. It drifts, and any hand can take it again this turn and in the next ${word(LAW.drift)}. After that it is gone, for it never goes back into its cubicle by itself.`, also: ["my container floated away", "why do I have fewer containers than before", "does it go back into its cubicle by itself"] },
  ],
  "t:stand": [
    { id: "shield-breaks-first", q: "The ship I held in front of my bay broke before the blow came. Am I open now?", a: "No. Its wreck stays in your strongest hand on it, in front of the same bay, and stops as much as its own number. Only the rest of the blow reaches you.", also: ["my shield ship died, does the blow hit me", "I squeezed my own shield to death", "what blocks when the caught ship breaks first"] },
    { id: "two-before-a-bay", q: "Can I put two containers in front of one bay?", a: "No. There is room for one. Bring a second there and the two change places, so the first can end up in front of no bay.", also: ["my second container pushed the first one away", "can I stack shields", "can two containers block the same blow"] },
  ],
  "t:rib": [
    { id: "cargo-stops-nothing", q: "Do the containers in my side stop blows?", a: "No. A blow goes past them into you and leaves them whole. Only what stands in front of the bay stops it.", also: ["is a bay with containers in it protected", "do blows break the containers in my bays", "is an empty bay weaker"] },
    { id: "bay-or-cubicle", q: "What is the difference between a bay and a cubicle?", a: `A bay is one of the ${word(LAW.ribs)} openings in your side where blows land. A cubicle is room for one container or one part, and each bay has ${word(IN_BAY)}.`, also: ["what is a bay", "what is a cubicle", "where do my parts go"] },
  ],
  "t:rack": [
    { id: "no-room", q: "A part joins and no cubicle is empty. What happens?", a: "You choose what is cut loose for it: a container, or a part that joined you before.", also: ["full cubicles replace swap"] },
    { id: "all-parts", q: "What if every cubicle holds a part?", a: "Then one of them is cut loose for the new one, and you choose which. The parts you set out with cannot go.", also: ["full cubicles no containers"] },
    { id: "starter-frees", q: "Does a part I set out with leave an empty cubicle when I leave it at a dock?", a: "No. It never had one.", also: ["remove starter"] },
  ],
  "t:wreck": [
    { id: "struck-wreck", q: "Does a wreck still give me a part after I blocked with it?", a: "Yes. What is left of it gives as much as a whole one, if you still have it when the fight ends. One that is down to 0 is gone, and so is one you threw.", also: ["is a damaged wreck worth less", "can I use a wreck as a shield", "do I still get a part for a wreck I threw"] },
    { id: "one-fate", q: "Can I cut a part out of a wreck and eat the rest?", a: "No. One thing for each wreck.", also: ["both graft eat strip"] },
  ],
  "t:slip": [
    { id: "slip-on-the-last-turn", q: "My hand on the wreck is at 1 when the last ship breaks. Do I lose the wreck?", a: "No. The fight is won before your hands lose any grip, so that hand still holds the wreck, and it is yours.", also: ["does a hand still slip when the fight is won", "will I drop my loot on the last turn", "my hand slips this turn, is the wreck gone"] },
  ],
  "t:pays": [
    { id: "late-wreck", q: "The last ship breaks in my turn and its wreck drifts. Is it lost?", a: "Not until you end the turn. A hand that still has its act can take it.", also: ["loot last wreck"] },
  ],

  // ---- parts ------------------------------------------------------------------------------------------------------------
  "c:sorryGun": [
    { id: "no-parting-blow", q: `Why did my ${parting} not strike?`, a: "It strikes for the grip the other hand had left, and a hand that slips has none. It also has to be holding something itself when the other lets go.", also: [`does ${parting} hit when a hand slips`, "my hand let go and nothing was hit"] },
    { id: "parting-every-hand", q: `Three hands hold a ship and I throw it. Does ${parting} strike three times?`, a: `Yes, if ${parting} itself holds something else. All three let go, and each strikes the ship with the least hull for the grip it had left.`, also: [`does ${parting} work when I throw a ship`, `does ${parting} count every hand on what I throw`, "do all hands let go when I throw", "who counts as the one that threw"] },
  ],
  "c:breastbone": [
    { id: "breastbone-uncaught", q: `Do I have to catch a ship first for ${breastbone}?`, a: `No, not with this hand. Drag the ship it holds in front of the middle bay, and there half the pull catches it. For a ship in your other hands you do.`, also: [`how do I get a ship in front of the middle bay`, `does the ship have to be caught for ${breastbone}`, `how do I catch a strong ship with ${breastbone}`] },
    { id: "breastbone-other-hand", q: `Does ${breastbone} have to hold the ship itself?`, a: `No. While it holds anything, a container too, any ship in front of the middle bay has half its pull, whichever hands are on it.`, also: [`where do I put ${breastbone}`, `does ${breastbone} work on a ship in another hand`, `can ${breastbone} hold a container`] },
    { id: "breastbone-taken-away", q: "What happens if I drag the ship away from the middle bay?", a: `It has its whole pull again at once. If the grip on it is less than that, it comes loose, and it is also loose if a container changes places with it.`, also: [`why did my ship come loose with ${breastbone}`, "does the ship stay caught at another bay", "half the pull is gone"] },
    { id: "breastbone-twice", q: `Do two of ${breastbone} leave a quarter of the pull?`, a: "No. A ship's pull is halved once, however many of them hold.", also: [`does ${breastbone} stack`, `two ${breastbone}`] },
  ],
  "c:cargoVise": [
    { id: "vise-used-up", q: `Are the containers used up when ${vise} squeezes?`, a: "No. They keep their number and guard their bays, and make it squeeze harder again next turn.", also: [`does ${vise} break my containers`, `do the containers beside the ship lose anything`] },
    { id: "vise-catches", q: `Does ${vise} help me to catch a ship?`, a: "No. Containers beside the ship make its squeeze harder and leave its grip as it is.", also: [`does ${vise} give grip`, `is ${vise} good for holding`] },
    { id: "vise-no-hand", q: "Does a hand have to hold the container beside the ship?", a: `No. One that stands there by itself, where a ${keeper} left it, makes ${vise} squeeze harder too. One that drifts doesn't.`, also: [`do containers with no hand on them count for ${vise}`, `does ${keeper} work with ${vise}`] },
  ],
  "c:keelhaul": [
    { id: "keelhaul-way", q: `How do I get the longest way out of ${keelhaul}?`, a: "Set the ship down at one end of your bays and drag it to the other. Setting it down is free and squeezes nothing; the way to the other end goes past four bays.", also: [`why did ${keelhaul} do nothing`, `how do I use ${keelhaul}`, "where do I put the ship first", `how many bays does ${keelhaul} squeeze`] },
    { id: "keelhaul-loose", q: "Why did the ship come loose after I dragged it?", a: `Every hand on it loses grip at each bay, and at the end what was left was less than its pull. On the way it can't come loose, so it still went past every bay. A shorter way leaves your hands more grip.`, also: [`why did my ship come loose with ${keelhaul}`, `does the ship come loose on the way with ${keelhaul}`, "my hands slipped after I dragged the ship"] },
    { id: "keelhaul-guards", q: "Do my containers get out of the way when I drag a ship past them?", a: `No. They stay at their bays, and ${vise} squeezes harder by them on the way. Only the one at the bay where you let go of the ship changes places with it.`, also: [`does ${keelhaul} break my containers`, `can I drag a ship past a container`, `does ${vise} work with ${keelhaul}`] },
  ],
  "c:inTow": [
    { id: "tow-loose", q: "Why do my hands take their places again next turn?", a: `Either ${tow} slipped, for it tires like any hand, or nothing stands by your tail any more: a ship came loose there, or a container broke.`, also: [`why did ${tow} not work`, `why did I get no new hands with ${tow}`, "the ship by my tail came loose"] },
    { id: "tow-uncaught", q: `Does ${tow} work on a ship that can't be caught?`, a: "Yes. Put a container or a wreck in front of the bay nearest your tail, and no hand on that ship takes a place.", also: [`can I tow a ship I can't catch`, `${tow} on a ship that isn't caught`, "how do I get more hands on a ship I can't catch"] },
    { id: "tow-when", q: `Do I get new hands at once with ${tow}?`, a: "No. The places are free at once, and new hands come into them as the next turn begins.", also: [`when do the new hands come with ${tow}`, `${tow} and no new hands this turn`] },
    { id: "tow-other-hand", q: `Does ${tow} have to hold that ship itself?`, a: "Yes. Hands on a ship that it doesn't hold take their places as always. What stands by your tail can be anything.", also: [`where do I put ${tow}`, `can ${tow} hold a container`] },
  ],
  "c:coldHands": [
    { id: "stopper-emptied", q: `How do I get something out of a ${stopper}?`, a: `Grab the same ship, container or wreck with another hand, and throw it next turn. The ${stopper} is off it then, too. A container or a wreck it can also stow itself, but not on the turn it grabbed it.`, also: [`my ${stopper} is stuck on a wreck`, `can another hand throw the ship my ${stopper} holds`, `${stopper} can't throw, is the ship stuck`, `does ${stopper} ever let go`, `can I ever free ${stopper}`] },
    { id: "stopper-shaken-off", q: `Can a ship make my ${stopper} let go?`, a: `No. It holds on when ${nameOf("wipeYourFeet")} passes over you, and when a ${slick} slides out of your other hands. But a ${snatcher} can take the container out of it, and a ${nameOf("pressBoat")} the hand itself.`, also: [`does ${nameOf("wipeYourFeet")} open ${stopper}`, `does ${stopper} slide off a ${slick}`, `does ${harrow} shake off ${stopper}`] },
  ],
  "c:goodBoots": [
    { id: "engine-needs-a-hand", q: `Does ${engine} do anything if I put it on a ship?`, a: `No. There it is a plain hand with ${grip("goodBoots")} grip. It works on a hand that holds something, and so do ${perch} and ${feeder}.`, also: [`where do I put ${engine}`, "why does my ship not get squeezed twice", `do ${perch} and ${feeder} work on a ship`] },
  ],
  "c:bootScraper": [
    { id: "ram-head-no-hold", q: `Can ${ram} hit a ship that no hand can grab?`, a: `Yes. No hand gets hold of ${capstan}, and ${ram} hits it all the same. Only a ship that is out of reach can't be hit, as a ${lurker} behind another ship.`, also: [`can I hit ${capstan}`, "can I throw at a ship I can't hold", `does ${ram} work on a ship out of reach`] },
  ],
  "c:frontDoor": [
    { id: "plate-other-throws", q: `Does ${plate}'s extra damage work if another hand throws the container?`, a: `Yes, if ${plate} is still on it as it flies, for a throw belongs to every hand on what is thrown. If the other hand took it over, the extra is lost.`, also: [`who has to throw for ${plate}`, `can ${sling} throw what ${plate} holds`, "do I lose the stopped blow if a different hand throws"] },
  ],
  "c:bigLoudOne": [
    { id: "rod-order", q: `Does it matter whether I throw ${rod} first or last?`, a: "No. Every other throw of the turn makes it larger, the ones before it and the ones after it. A ship you throw adds the hull it has.", also: [`does ${rod} count the throws I made before it`, `do later throws make ${rod} harder`, "does the order of my throws matter", `does ${rod} get harder if I throw a ship`, `does ${rod} count how many I throw or how big they are`] },
  ],
  "c:seam": [
    { id: "suture-and-feeder", q: `Does ${suture} triple the grip it gets from ${feeder}?`, a: `No. Only its own grip is worth ${times(of("seam", "x"))} as much on a wound, and the rest is added after that: ${grip("seam")} grip closes ${grip("seam") * of("seam", "x")}, and a ${feeder} with ${grip("mother")} grip adds ${of("mother", "x") * grip("mother")}.`, also: ["what comes first, adding grip or tripling it", `does ${suture} times three count extra grip`, `does ${feeder} work on a wound`] },
  ],
  "c:gullet": [
    { id: "gullet-hull", q: `Can ${gullet} swallow a ship with a very large hull, too?`, a: "Yes. The hull makes no difference, at the way out neither. The ship only has to stay caught before that bay for two turns, so you need hands for its pull.", also: [`does ${gullet} work on a boss`, "is there a limit to how large a ship it can swallow", `does ${gullet} kill at once`] },
    { id: "gullet-hand", q: "Is a bay empty when I hold its only container in a hand?", a: `Yes. Only what is stored in the bay makes it full. ${gullet} puts a new container into that cubicle, too, and the one in your hand goes to another free cubicle.`, also: ["how do I get an empty bay", `where does ${gullet} work`, "how do I empty a bay"] },
    { id: "gullet-prisoner", q: `If ${gullet} swallows a prison ship, is whoever was in it lost?`, a: "No. They ask to come aboard once the fight is won. Only the wreck is lost, with its parts.", also: [`do I still get the person if I use ${gullet}`, "what do I lose when a ship is swallowed"] },
  ],
  "c:softSpot": [
    { id: "thin-ships", q: `Which ships strike blunt blows, so that ${thin} is worth taking?`, a: `${BLUNT.map((ids, i) => `In ${inside(ACT_NAMES[i]!)}: ${list(ids.map(amid))}.`).join(" ")}`, also: [`when is ${thin} good`, `should I take ${thin}`, "which ships are blunt", "where do I meet blunt blows"] },
    { id: "thin-when", q: `Does a wound from ${thin} bleed on the turn it opens?`, a: "No. Your wounds have bled before the blows come. You have the whole next turn to close it or to use it, and what is left bleeds as that turn ends.", also: ["how long do I have to close the new wound", `does ${thin} only put the damage off`] },
    { id: "thin-empty", q: `Does ${thin} work if what it holds is gone by the end of the turn?`, a: "No. Your hands squeeze before the blows come. If its wound closes by that, it holds nothing any more, and a blunt blow takes blood. Put it on something that stays: a ship, a container or a larger wound.", also: [`why did ${thin} not work`, `what should ${thin} hold`, "the wound it held closed and I lost blood"] },
    { id: "thin-cuts", q: `Does ${thin} make a cut smaller, too?`, a: "No. A cut opens a wound as large as what gets through, with it or without it. Only a blunt blow is halved.", also: [`does ${thin} work on every ship`, "does it halve wounds"] },
  ],
  "c:cork": [
    { id: "close-under-clot", q: `How do I close a wound that has a ${clot} on it?`, a: `Let go with the ${clot}, and other hands on that wound close it as the same turn ends. While the ${clot} is on it, no squeeze makes it smaller, and neither does ${nameOf("colin")}.`, also: [`can I close a wound while a ${clot} is on it`, `does ${suture} work under a ${clot}`, `does ${nameOf("colin")} close a wound with a ${clot} on it`] },
  ],
  "c:goodSilver": [
    { id: "flaying-and-command", q: `${command} makes my hands squeeze. Does ${flaying} add its damage for each of them?`, a: "Yes. Each hand's squeeze is a hurt of its own then. Only as the turn ends do all of them make one hurt together, and it adds its damage once.", also: [`does ${flaying} add its damage for every hand that squeezes, or only once`, "are three hands squeezing one hurt or three", `does each squeeze count for ${flaying}`, `what is a hurt for ${flaying}`] },
  ],
  "c:lastGasp": [
    { id: "cramp-one-turn", q: `Does ${cramp} keep its grip of ${of("lastGasp", "x")} for more than one turn?`, a: `No. At a grip of ${of("lastGasp", "last")} it holds and squeezes with ${of("lastGasp", "x")}, and as that turn ends it slips. Only with another hand on it does it stay so, because then it doesn't tire.`, also: [`how long does ${cramp} hold with ${of("lastGasp", "x")}`, `does ${perch} keep ${cramp} at ${of("lastGasp", "x")}`, `does ${cramp} go from ${of("lastGasp", "x")} down to ${of("lastGasp", "x") - 1}`] },
  ],
  "c:tinOpener": [
    { id: "shears-two-wrecks", q: `Can I get two wrecks from one ship with ${shears}?`, a: "Yes, if the ship was unhurt as it tore. The piece is one, and when the ship breaks later it leaves its own. Off a ship that has lost hull before, the piece pays nothing. If the tear itself breaks the ship, there is only the ship's own wreck.", also: [`does the piece from ${shears} count as the wreck`, `does a ship still leave a wreck after ${shears}`, `do I get paid twice with ${shears}`] },
  ],
  "c:hush": [
    { id: "submission-uncatchable", q: `Does ${submission} win if one ship can't be caught?`, a: `No. It asks for every ship, and nothing catches a ${slick} or ${capstan}. Once such a ship is broken, it goes by the ones that are left.`, also: [`does ${submission} work on a boss`, `does ${submission} work on ${capstan}`, `can I win with ${submission} against a ${slick}`] },
  ],
  "c:captainsChair": [
    { id: "override-idle-ship", q: `Does ${override} work on a turn when the ship would not strike?`, a: `No. The ship strikes with the blows it shows for this turn. A ${raider} that is only getting ready strikes nobody.`, also: [`does ${override} make a ${raider} strike every turn`, `what does ${override} strike with`, `why did ${override} do nothing this turn`] },
  ],
  "c:phantomLimb": [
    { id: "phantom-no-slip", q: `Has ${phantom} slipped when it holds on at ${of("phantomLimb", "one")}?`, a: `No, so nothing happens that answers a slip: ${nameOf("luis")} adds no grip, and ${nameOf("ulla")} leaves no line.`, also: [`does ${phantom} count as a slip`, `does Luis work with ${phantom}`, `does Ulla leave a line for ${phantom}`] },
  ],
  "c:deadAhead": [
    { id: "ram-uncaught", q: `Does the ship have to be caught for ${ahead}?`, a: `No. Drag any ship it holds in front of the bay nearest your head, and it is rammed each turn. A ship that is not caught still strikes, and it stands in front of no other bay.`, also: [`why does ${ahead} not ram`, `how do I get a ship in front of the bay at my head`, `does a ship that ${ahead} rams still strike`] },
    { id: "ram-containers-out", q: `Do containers in my hands add to the ram of ${ahead}?`, a: `No. Only the ones that stand in their places in your bays as the turn ends add to it. If a ${pouch} grabs one and stows it in the same turn, it is one of them again.`, also: [`does a container I throw count for ${ahead}`, "which containers count for the ram", "do containers in front of a bay count"] },
    { id: "ram-no-squeeze", q: `Is the ram of ${ahead} a squeeze?`, a: `No. A ${slick} takes only half from a squeeze, but all of the ram. And ${norm} has every hand on that ship squeeze when it is rammed.`, also: [`does ${ahead} work on a ${slick}`, `does ${norm} work with ${ahead}`, "is ramming a hit"] },
  ],
  "c:falseRib": [
    { id: "gap-one-left", q: `What if I catch one of the two ships after I laid ${falseRib} on the bay?`, a: "The blow of the other one reaches you. It takes blows of two ships, and a caught ship doesn't strike.", also: [`${falseRib} did nothing`, "why did the blow come through", `can I hold one of the ships ${falseRib} uses`] },
    { id: "gap-one-ship-twice", q: `Does ${falseRib} work on one ship that strikes a bay twice?`, a: "No. The blows have to come from two ships or more.", also: [`why can't ${falseRib} grab that bay`, `does ${falseRib} work against a single ship`] },
    { id: "gap-breaks", q: `If one ship breaks by ${falseRib}, is the other one still hit?`, a: "Yes. Both strike in the same moment, so the blow of the one that breaks lands, too.", also: ["who strikes first", `can ${falseRib} break both ships`] },
  ],
  "c:pileUp": [
    { id: "pile-who-throws", q: `Does ${pileUp} have to throw the ship itself?`, a: "No. Any hand can throw it, as long as this one is out and hasn't let go this turn. It can be empty or hold something else.", also: [`does ${pileUp} need to hold the ship`, `what does ${pileUp} do while it is empty`] },
    { id: "pile-container", q: `Does ${pileUp} work when I throw a container at a ship?`, a: "No. It works only when you throw a ship.", also: ["does a thrown wreck stop a ship", `does ${pileUp} work with a missile`] },
    { id: "pile-on", q: `Can I throw the ship that was hit at the next one with ${pileUp}?`, a: `Yes, with a hand that can throw a ship in the turn it is caught, as ${PARTS["sling"]!.metal!.name} can. Then that one is caught, too. Each hand throws once, so it ends with your hands.`, also: [`can ${pileUp} make a chain`, "how do I throw a ship I caught this turn", `does ${pileUp} work twice in one turn`] },
    { id: "pile-kept-blow", q: `Does the ship that ${pileUp} stopped strike twice as hard next turn?`, a: "No. The blow it had for this turn is gone, and next turn it does what it would have done anyway.", also: ["is the blow only put off", "when does the stopped ship strike again"] },
  ],
  "c:convoyLine": [
    { id: "convoy-at-once", q: `Do ships get caught at once when ${convoy} takes hold?`, a: "Yes, each one on which your hands have as much grip as the held ship has pull. A ship that is caught like this doesn't strike this turn.", also: [`when does ${convoy} start to work`, "does the pull change this turn", "can I catch a big ship with one hand"] },
    { id: "convoy-small-breaks", q: `What happens when the ship that ${convoy} holds breaks?`, a: "Every other ship has its own pull again at once. One that your hands hold with less grip than that is loose, and strikes.", also: ["should I keep the small ship alive", `what if ${convoy} lets go`, "my ships came loose"] },
    { id: "convoy-uncatchable", q: `Can I catch a ${slick} with ${convoy}?`, a: `No. A ship that nothing catches stays so. If ${convoy} holds such a ship itself, it does nothing.`, also: [`does ${convoy} work on ${capstan}`, `what if ${convoy} holds a ${slick}`] },
  ],
  "c:burningGlass": [
    { id: "glass-lights-back", q: `Do the lights that ${glass} puts out come back after the fight?`, a: "No. They are out for the rest of the run. Every light that still burns in the last fight hurts a ship there each turn, so they are missing then.", also: [`what does ${glass} cost`, "do the city's lights come back", "is it worth three lights"] },
    { id: "glass-two", q: `Can two hands with ${glass} both call in one fight?`, a: "Yes, each of them once. The second one finds three lights fewer.", also: [`is ${glass} once a fight for all copies`, `do two copies of ${glass} work`] },
    { id: "glass-drawn-again", q: `Can ${glass} call again when I draw it a second time in the same fight?`, a: `No. Once a fight goes for the card, however often it is drawn. The same goes for ${dark}.`, also: [`does ${glass} reset`, "does it work again next turn"] },
  ],
  "c:lap": [
    { id: "cradle-the-but", q: `On a ${cradle}, does a person's "But" happen twice, too?`, a: `No. Only what they do for you happens twice. ${nameOf("sunny")} on a ${cradle} gives ${word(2 * sunny.pay)} containers for a quick fight, and still takes ${word(sunny.take)} for a slow one.`, also: [`does the downside double on a ${cradle}`, `does Sunny take two containers on a ${cradle}`, "is the bad half doubled too"] },
  ],
  "a:davit": [
    { id: "joint-out", q: `How do I get a hand out of the ${joint}?`, a: "Throw what it holds, or stow it if it's a container or a wreck. The hand also comes free when what it holds is gone, like a wound that has closed.", also: ["why can't I let go with this hand", `can the hand in the ${joint} go to another ship`, "is my hand stuck in there for ever"] },
    { id: "hook-in-the-joint", q: `Does ${hook} still slip in the ${joint}?`, a: "No. There it holds on, so its ship stays caught turn after turn, and it costs you no new hand.", also: [`can I keep a ship caught with ${hook} and ${joint}`, `which wins, ${hook} or ${joint}`, `does ${hook} cost a new hand in the ${joint}`] },
  ],

  // ---- the ships by name ------------------------------------------------------------------------------------------------
  "e:bailiff": [
    { id: "snatched", q: `The ${snatcher} flew off with my wreck. Do I get it back?`, a: "No. What it leaves with is lost, and it leaves you no wreck of its own. If no other ship is left, the fight is won all the same.", also: ["is the fight won if it leaves", `how do I get back what the ${snatcher} took`, "it stole my container and is gone", `do I have to kill the ${snatcher}`, "what if the last enemy leaves"] },
    { id: "takes-shield", q: `Can the ${snatcher} take the container I am holding in front of a bay?`, a: `Yes, if it is what you've held longest. That bay is unguarded then for every ship that strikes after the ${snatcher}.`, also: [`how do I stop the ${snatcher} from stealing`, "does it steal my shield", "is a container safe while it blocks a hit"] },
  ],
  "e:tagalong": [
    { id: "lurkers-only", q: `What if only ${lurker}s are left? Can I reach them then?`, a: "Yes. With no other kind of ship there, hands, throws and hits all get to them.", also: [`why can't I attack the ${lurker}`, "who do I catch if the big ship is dead", `how do I hit the ${lurker}`] },
  ],
  "e:limpet": [
    { id: "stuck-hand", q: `Do I get one hand fewer each turn while the ${boarder} sits on one of mine?`, a: `Yes. The stuck hand keeps its place, and can neither act nor squeeze. Once other hands catch or break the ${boarder}, it can act in that same turn.`, also: [`how do I get my hand back from the ${boarder}`, "does a stuck hand still take a place", "can the stuck hand still squeeze"] },
  ],
  "e:fireship": [
    { id: "throw-the-fuse", q: `Do I have to wait a turn before I throw the ${fuse}?`, a: "Yes, if every hand on it took hold this turn, for that was their act. A hand that is on it from the turn before can throw it as soon as it is caught.", also: [`can I throw the ${fuse} as soon as I catch it`] },
    { id: "fuse-blocked", q: `Can a container stop the ${fuse} when it goes off?`, a: `Only in part. It goes off at one bay, and a container in front of that bay takes ${LAW.crate} of it. The rest gets through to you.`, also: ["can I block the explosion", `does a shield help against the ${fuse}`, `where does the ${fuse} explode`] },
    { id: "fuse-wreck", q: `Do I get the ${fuse}'s wreck if it goes off?`, a: "No, it leaves nothing. Broken before that, or thrown at another ship, it leaves a wreck like any other.", also: [`does the ${fuse} leave a wreck when it explodes`, `do I get loot from the ${fuse}`, `what if I let the ${fuse} blow up`] },
  ],
  "e:bumboat": [
    { id: "catcher-left-over", q: `Do I have to beat the ${catcher} to win the fight?`, a: `No. The fight is won once every other ship is broken. What the ${catcher} has kept since an earlier turn is lost then, unless you caught or broke it before.`, also: [`the ${catcher} is still there, why is the fight over`, "do I get my containers back if the fight ends without it", `can I leave the ${catcher} alone`] },
  ],
  "e:usualChannels": [
    { id: "harrow-late", q: `Which of my acts does ${harrow} hold up?`, a: `Until it is caught, your first ${word(ship("usualChannels", "late"))} grabs or throws of a turn, whatever they are for: a ship, a wound or a container. They happen only as the next turn begins. A hit, as from ${ram}, comes at once.`, also: [`does ${harrow} hold up my throws too`, `does putting a hand on a wound come a turn late against ${harrow}`, `why did my container not fly at ${harrow}`, `is a throw a hit for ${harrow}`, `can I heal in time against ${harrow}`, "does taking a container count as one of the first two"] },
    { id: "hand-that-waits", q: `My hand has to wait a turn at ${harrow}. Does it squeeze next turn?`, a: "Yes. It takes hold as the next turn begins and squeezes as that turn ends. It keeps its place until then, so no new hand comes for it.", also: ["what does the dotted line on my grey hand mean", "does a late hand take up a place", "is a hand that waits lost"] },
  ],
  "e:capstan": [
    { id: "hurt-the-capstan", q: `No hand can grab ${capstan}. How do I hurt it?`, a: `With hands on its chain: all they squeeze comes off ${capstan} itself, whether they catch the chain or not. Throws and hits reach it, too.`, also: [`does ${ram} work on ${capstan}`, `can I throw containers at ${capstan}`, "do I have to catch the chain to hurt it"] },
    { id: "thin-capstan", q: `I know where the ship at the way out is thin, and it is ${capstan}. What do I get from that?`, a: `The first hand on its chain has ${times(LAW.thin)} its grip there, until it lets go. It catches the chain sooner, and takes ${times(LAW.thin)} as much off ${capstan}.`, also: [`where is ${capstan} thin`, `does the thin place work on ${capstan}`, "no hand can grab it, so what is the thin place for"] },
  ],
  "e:lighter": [
    { id: "looter-last", q: `The ${looter} breaks last. Do I get my containers back?`, a: "Only those a hand of yours takes before the fight is over. If you break it in your turn, with a throw or a hit, your free hands can still take what it drops. If it breaks as the turn ends, all that it had is lost.", also: [`does the ${looter} give my containers back`, `I killed the ${looter} and my cargo is gone`, "where are the containers it took"] },
  ],
  "e:chain": [
    { id: "command-on-the-chain", q: `Does ${command} work on ${capstan}'s chain?`, a: `Yes. Every other hand on the chain squeezes at once and tears at ${capstan}, and again as the turn ends.`, also: ["does the chain count as a ship", `does ${PARTS["greatArm"]!.metal!.name} squeeze the chain at once`, "can I squeeze the chain twice in a turn"] },
  ],
  "e:ifEveryoneDidThat": [
    { id: "only-holding-on", q: `What does ${precedent} do back if my hands just keep holding?`, a: "Nothing: it only strikes, as it does every turn. Holding on is no act, and it answers only hands that took hold, threw or hit in the turn before.", also: ["what is it that I did most", `is holding on a squeeze for ${precedent}`] },
  ],
  "e:leastSaid": [
    { id: "triple-and-eider", q: `Does ${triple} get round the ${eider}'s limit?`, a: `Yes. The limit holds for each squeeze by itself, so every squeeze of ${triple} can take that much, and so can every one that ${command} sets off.`, also: [`is ${triple} one hit or many against the ${eider}`, "does the limit count for each squeeze or each hand", `does ${command} help against the ${eider}`] },
  ],
  "e:orchard": [
    { id: "fruit-hand", q: "Can the hand that picked a fruit do anything else this turn?", a: "No, picking it is that hand's act. A container it picked can be thrown next turn, a hand that got grip stays for the next turn too, and one that got blood is spent.", also: ["does picking a fruit use up my hand", "can I throw the container I just picked", "does the hand stay after I pick a fruit"] },
  ],
  "t:boss": [
    { id: "last-caught", q: "Can I catch the last ship?", a: `That depends on the ship: of the ${word(LAST.length)} that can lie there, one is caught like any other, and nothing catches the other ${word(LAST.length - 1)}.`, also: ["is it possible to hold the final boss", "does catching work in the last fight", "how do I stop the last boss from attacking"] },
  ],

  // ---- the lights and the days ------------------------------------------------------------------------------------------
  "t:light": [
    { id: "fight-takes-no-day", q: "Does a fight cost a day?", a: `No, however long it lasts. But from its ${nth(LAW.dark)} turn on a light goes out as each turn ends, and ${an(eclipse)} puts one out every ${nth(ship("monitor", "every"))} turn besides, caught or not.`, also: ["why did a light go out in the middle of the fight", "do lights go out while I fight", "does a long fight cost me lights", "do turns cost lights"] },
    { id: "lights-again", q: "Can a light be lit again once it is out?", a: `Yes. ${nameOf("beacon")} in a wreck field lights ${MIRROR}, and some choices at signals light more. At the last stop each container aboard lights ${relights}.`, also: ["how do I get lights back", `do the lights the ${eclipse} put out come back`, "can I heal the city"] },
    { id: "dark-days", q: "What happens when the last light is out?", a: "You go on, and each day costs blood instead.", also: ["zero lights"] },
    { id: "city-fires", q: "How hard does the city burn the last ship?", a: "For 1 with each light, at the end of every turn, whatever else is there. If nothing can hurt the last ship itself, the city burns the ship with the most hull instead.", also: ["damage city guns fire per turn"] },
    { id: "lit-again", q: "My containers light lights again at the last stop. Are they used up?", a: "No. They stay aboard, and you can still throw them in the last fight.", also: ["containers last stop relight"] },
  ],
  "t:siege": [
    { id: "every-blow", q: "The city is darker. Is every blow of a ship larger now?", a: `No, only the first blow of each ship in a turn. ${up(an(nameOf(DARKER.foe)))} that strikes ${times(ship(DARKER.foe, "bays"))} for ${blow} strikes for ${blow + harderAt(DARKER.lights)} and ${blow} at ${DARKER.lights} lights.`, also: ["what is the +2 beside the lights", "why is only one of its two blows bigger", "does the siege add to each blow"] },
  ],
  "t:day": [
    { id: "look-free", q: "Does looking into the drift cost a day?", a: "No, only what you do there does. You can leave again at once.", also: ["rest cost"] },
    { id: "more-each", q: "Does the second thing in the same drift cost more?", a: "Yes. 1 day, then 2, then 3.", also: ["heal twice"] },
  ],
  "t:open-water": [
    { id: "sail-past", q: "Can I pass a stop without making it?", a: "No. Whichever way you go, you stop at the first one you haven't made yet.", also: ["skip a stop"] },
    { id: "back-days", q: "Does going back the way I came cost days again?", a: "Yes. A lane costs its days each time you take it. Passing a stop you have made adds nothing to that.", also: ["is it free to pass stops I already made", "do I pay for the same lane twice", "does backtracking cost lights"] },
    { id: "come-back", q: "Can I come back to a dock or to the drift?", a: "No. Once you leave, it is open space.", also: ["return shop"] },
  ],

  // ---- the stops --------------------------------------------------------------------------------------------------------
  "t:hard": [
    { id: "wreck-prisoner", q: "Do I have to hold the wreck to free the prisoner?", a: "No. Once the fight is won they ask to come aboard, with or without the wreck. At a way out you get the new arm without the wreck, too.", also: ["do I still get the person if the wreck drifts off", "do I still get the new arm if I lose the boss's wreck", "what if my hands are empty when the prison ship breaks"] },
  ],
  "t:quiet": [
    { id: "grow-none", q: "If I grow a part and take none of the three, do I get the day back?", a: `No. The day has gone by before you see the ${word(NUMBERS.rules.grown)}, and taking none of them doesn't bring it back.`, also: ["does looking at new parts cost a day", "can I see the three parts first", "what if I don't like any of them"] },
  ],
  "t:lifeboat": [
    { id: "pod-nobody", q: "Can I leave the escape pod without taking anybody?", a: `No. One of the ${word(NUMBERS.lifeboat)} comes aboard, and you choose who. At least one of them costs you nothing.`, also: ["can I refuse all three", "do I have to take one of them", "can I skip the escape pod"] },
  ],
  "t:graveyard": [
    { id: "arms-in-a-wreck-field", q: "I have more than ten hands. Why can I only carry with five in a wreck field?", a: `There you carry with your arms, and not with your parts. You set out with ${word(start.arms)}, and none of your parts is tired or missing in the next fight.`, also: ["what does '2 hands' mean in the wreck field", "are my hands tired after a wreck field", "how much can I take from a wreck field"] },
  ],
  "t:signal": [
    { id: "waiting-missed", q: "Somebody is waiting for me at a stop. What if I never go there?", a: "They are gone when the act ends, and don't wait in the next one. What the choice cost you stays paid.", also: ["do they come back in the next act if I miss them", "is it bad to skip the face on the map", "do I lose what I paid for them"] },
  ],

  // ---- the run ----------------------------------------------------------------------------------------------------------
  "t:home": [
    { id: "get-rid-of-a-hand", q: "How do I get rid of a hand I don't want?", a: `At each dock you can leave one part behind for good. The first in a run costs nothing, and each one after it ${words.s(port.home, "container")} more than the one before.`, also: ["can I remove a card from my deck", `can I throw away a ${sling} for good`, "how do I make my deck smaller"] },
    // Who only comes after a choice is named on no page (test/wiki.test.ts), so this one names nobody.
    { id: "face-in-act-2", q: "What is the small face at the dock that says act 2?", a: "It shows who comes back because of that choice, and when. The first part you leave behind in a run brings a letter in the next act.", also: ["what does 'a letter in act 2' mean", "what is the face beside a choice", "I left a part and now somebody comes back"] },
  ],
  "t:further": [
    { id: "the-metals-way", q: 'What is "the metal\'s way"?', a: 'One of the two ways to make a part better. The other is "your own way". Each does something different for every part, and you see both before you choose.', also: ["what is the difference between my own way and the metal's way", "what is my own way"] },
    { id: "twice", q: "Can a part be made better twice?", a: "No. Once, one way, unless somebody aboard says otherwise. Then it has both upgrades at once: all that both say, the higher grip and the smaller space.", also: ["upgrade again"] },
  ],
  "t:aboard": [
    { id: "crowd", q: "Is there a limit to how many people I can have aboard?", a: "No. Nobody takes a cubicle, and nobody has to leave for somebody new.", also: ["how many relics can I have", "do people take up a cubicle", "do I have to swap somebody out"] },
    { id: "say-no", q: "Do I have to take whoever I free?", a: "No. You can say no, and it costs nothing more.", also: ["refuse person nobody prisoner"] },
    { id: "ask-twice", q: "I leave somebody in an escape pod. Can I meet them later?", a: "No. Nobody asks twice.", also: ["see again person refuse"] },
  ],
  "t:away": [
    { id: "lent-arm", q: "If I lend out an arm, do I have one hand fewer every turn?", a: "No. One part is gone from your deck until it is back. As many hands come each turn as before, and you can carry as much from a wreck field.", also: ["what do I lose while my hand is away", "do I draw less while my arm is lent out", "can I carry less at a wreck field while it is away"] },
  ],
  "t:between": [
    { id: "act-lost", q: "What do I lose when I go to the next act?", a: `Only what you left on the chart: the stops you didn't make, and whoever waited at one. Your parts, people, containers and lights come with you, and ${words.share(NUMBERS.mend.hard)} of the blood you are missing comes back.`, also: ["do the stops I skipped come back", "do I keep my people and parts", "can I go back after beating the boss", "does my blood heal between acts"] },
  ],
  "t:begin-unseen": [
    { id: "unseen-boss", q: "Does 'they do nothing on the first turn' work on the ship at the way out, too?", a: "Yes. It waits for your next fight, whichever that is and however many days off.", also: [`does the ${nameOf("logbook").replace(/^A /, "")} work on a boss`, "can I save it for the boss", "does it wear off if I don't fight soon"] },
  ],
  "t:difficulty": [
    { id: "undo-on-regular", q: "How much further does Undo go on Regular?", a: "As far back as the last boss: over the ends of turns, whole fights, stops and even a lost run. On Hard it stops at the last time you saw something new.", also: ["what is different on Regular", "can I undo a whole fight", "can I undo when I died", "why can't I undo on Hard"] },
    { id: "regular-missiles", q: "On Regular, do missiles I throw back do less, too?", a: `Yes. A missile hurts by the number it came with, and a planter of ${glasshouse} comes with ${planterOn("regular")} on Regular and ${planterOn("hard")} on Hard. Your hands, containers and wrecks do the same on both.`, also: ["is Regular harder in any way", `do planters hurt ${glasshouse} less on Regular`, "does Regular change my own damage"] },
  ],
  "t:undo": [
    { id: "end-of-turn", q: "Can I take back the end of a turn?", a: "Yes, on Regular. On Hard it stands, for it has shown you what comes next.", also: ["I ended the turn too early", "can I undo ending the turn", "can I replay the last turn"] },
    { id: "one-hand-back", q: "Can I take back one hand and leave the others where they are?", a: "Yes, as long as you've seen nothing new since. Press that hand and its act is taken back, with whatever rested on it. Or pull it elsewhere and it does that instead.", also: ["do I have to undo everything to fix one hand", "can I move a hand that has already acted", "I put the wrong hand on it"] },
  ],
};
