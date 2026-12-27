// What the wiki tells a player beside the rules: how to play, ways to win, what beginners get wrong, what helps against each ship
// (asked for so, 2026-12-24). Every line follows from the rules or from fights counted with players/; a rule that changes takes its
// line here with it. In each list what a player meets first comes first, and no line names a ship.

import { KINDS } from "../content/foes.ts";
import { NUMBERS } from "../content/numbers.ts";
import { RULES } from "../fight/engine.ts";
import { fill } from "../rules/fill.ts";

/** The form is that of every game (packages/wiki/src/hints.ts on yard-trunk). Written out here until this branch has it. */
export type Way = { readonly name: string; readonly lines: readonly string[]; readonly cards?: readonly string[]; readonly relics?: readonly string[] };
export type Hints = { readonly play: readonly string[]; readonly ways: readonly Way[]; readonly mistakes: readonly string[]; readonly helps: Readonly<Record<string, string>> };

const n = { crate: RULES.crate, lights: NUMBERS.start.lights, relights: NUMBERS.relights };
const say = (text: string): string => fill(text, n);

/** By the id of the ship, with its own numbers in it. */
const HELPS: Readonly<Record<string, string>> = {
  picket: "It strikes only every other turn. Have it caught, or a container in front of that bay, as that turn ends. Use the turn between for the others.",
  bailiff: "When it has taken something, catch or break it that turn, and it drops it. It can't take what is stowed.",
  tagalong: "Grab its missiles before they land, and throw them back. To get at it, catch the other ship with the most hull, then keep a hand on it.",
  bumboat: "It does no harm by itself. Catch it before you throw at anybody else, or leave it for last.",
  grinder: "Put a container in front of the bay it grinds, or catch it: then it starts small again somewhere else. Left alone, it soon goes through anything.",
  greaser: "Throw at it, and squeeze it with the hands you have left. They slide off as the turn ends, so fresh ones come.",
  wrecker: "Go at it first. Caught, it takes no wreck. Until then hold or stow every wreck, for each one it takes makes its blows larger.",
  limpet: "Catch it early, and it lets your hand go. That takes other hands than the one it sticks to.",
  fireship: "Go at it before the others. Catch it and throw it at another ship, which you can do in the same turn, or break it.",
  seenAndNotHeard: "Put every hand you can on it, and break it within a few turns. The first one shows where it strikes: put a container there.",
  ifEveryoneDidThat: "Take hold of it with many hands until it's caught. For that you get one new hand fewer, but what you throw comes back as blows.",
  handsToYourself: "Put enough hands on it to catch it in one turn, or none. While it isn't caught, each hand on it costs you a wound.",
  usualChannels: "Begin each turn with two acts that can wait, and close your wounds. When it has torn loose, catch it or put a container in front of the bay it rams.",
  clerk: "Leave it until you have hands to spare, for the large ship costs you more. One or two hands catch it.",
  muster: "Finish as many as you can each turn, for every one you break or catch makes the others' blows smaller. A thrown container breaks one.",
  capstan: "Keep your strong hands on its chain: that hurts it most, and once the chain is caught you aren't hauled in. Throw what you have besides.",
  chain: "All that your hands squeeze on it tears at the ship, caught or not. Let go for a turn, and it is as easy to catch as at first.",
  boom: "Hurt two in the same turn, or what you took off the one comes back at once. On Hard, break two in the same turn. Throw at whichever your hands can't reach. On Hard, have containers in the bays it strikes as it comes.",
  bosun: "On Regular leave it for last: it strikes nobody, and few others are little to strike {times:times}. On Hard catch it first, or those you hold strike too.",
  cutter: "Have it caught as the turn ends, and don't leave it for last. If you can't, or on Hard, hold on with weak hands only, for it cuts the strongest. On Hard, have containers in the bays it strikes as it comes.",
  kettle: "Break it early, with all you can squeeze, throw and hit: its blow is {times:times} as large every turn. A Ship Hook or a grip that grows can catch it.",
  loft: "Break the others first. As it breaks, {rest:word} small ships come out: have hands ready. On Hard don't wait: more come out though you hold it.",
  pigeon: "One or two hands catch it, and a caught one can stand in front of a bay.",
  bouncer: "Don't leave it for last. One strong hand gets through, if it squeezes or hits for {least} or more. So does a caught ship you throw, but no container alone.",
  tick: "It burns you all the while, so don't leave it for last, but don't put all your hands on it either. Keep one on every wound, or it mends by what they bleed.",
  pressBoat: "Go at it early and have it caught as the turn ends, for then it takes no hand. If it has one, catch or break it, and you get it back.",
  knowYourStation: "Nothing hurts it while a smaller one stands. Break them from the smallest up, and catch or cover against the large ones meanwhile.",
  turretA: "Break this one first. While it stands, nothing hurts the others.",
  turretB: "It comes second. Before that hands can catch it, but not hurt it.",
  turretC: "It comes third. Before that hands can catch it, but not hurt it.",
  turretD: "It comes fourth. Before that hands can catch it, but not hurt it.",
  thankYouForWaiting: "Put hands on it that hold for long. What they squeeze as a turn ends is no act of yours, so from then on you can do little, and it still breaks.",
  leastSaid: "Put many hands on it from the first turn. A strong one does little more than a weak one, and every turn you wait each does less.",
  properDistance: "Haul the tether in with as many hands as you can, for each hauls one length, however weak. Break or catch the small ships as they come.",
  cable: "Each hand hauls in one length, however weak it is. So use weak ones.",
  porter: "Go at it as soon as it comes. Two or three hands catch it.",
  glasshouse: "One lump of iron thrown back breaks no plate alone: throw more in the same turn. On Hard, break the last of a row when you have hands free for five wounds.",
  orchard: "Keep a hand or two free for its hooks every turn, also while you hold it. A load that isn't at the top is worth a hand, too: it burns you no more.",
  monitor: "Don't put all your hands on it first, for others hit harder. But don't leave it to the end: it puts out lights even while it's caught. On Hard, have containers in the bays it strikes as it comes.",
  oyster: "Take hold of it as it opens, and keep a hand on it: then it stays open and can be hurt. Don't leave it for last.",
  hospital: "Leave it alone and break the others. You don't have to break it, and hands on it do more elsewhere.",
  blockship: "Put {hands:word} hands on it as soon as it's there, and it's gone as that turn ends. Until then you can only hit the others or throw at them.",
  ram: "Go at the others first. It strikes only every {turns:nth} turn: have it caught as that turn ends, and spend no hands on catching it before.",
  duellist: "Go at the others first. It lets one hand near it a turn, so use a strong one, and once only its own kind are left, they leave. On Hard, have containers in the bays it strikes as it comes.",
  lighter: "Don't leave it for last, for it lifts a container every turn. Broken, it drops them all, and what no hand takes before the fight is over is lost. On Hard, have containers in the bays it strikes as it comes.",
  relief: "Don't begin with it, for it only waits. Have it caught when another ship breaks, or it takes the wreck and does that one's work.",
  lightsOutAtNine: "Put {hands:word} hands more on it than it takes to catch it, for that many it puts to sleep: those that have held on longest. Change them often.",
  wipeYourFeet: "Throw at it in the turn it passes over: the fewer hands hold then, the smaller its next blow. Then put containers in front of the bay it goes for.",
  weDontDoThatHere: "Put many hands on it in the first turn, for in the second you can't. Throw in the second and the third. Then it begins again.",
  everythingInItsPlace: "Put your hands on shutters that are shut, not on the ship itself. Throw at the ship, and send your Swarmers to an open shutter.",
  station: "Put a hand on one while it's shut, and it stays shut. You don't have to break any.",
  appeal: "Every hand on it takes its grip off their blows at once, and with it caught the others can be caught, too. Break the one that is out before the next one comes: each gives you blood back.",
  talok: "Look at the sign over his ship first, and do something else that turn: that hurts it twice as much. A few small throws are enough to make him ready for throwing, and then every hand can take hold of him.",
  sentence: "Take hull off it from the first turn, for each time it falls with a share of what it has left. Throw the blocks that come loose back at it.",
};

export const hints: Hints = {
  play: [
    "You are a living freighter, bringing weapons to Viviston, a city under siege. Ships bar the way, and you fight them with your hands.",
    "Your cards are those hands. Each turn your free arms get new ones from the deck, and each acts once: it grabs, throws, hits or moves to something else.",
    "Hands on a ship squeeze hull off it as the turn ends. When their grip fills the ring around its number, it's caught, and doesn't strike unless its text says it does.",
    "When a ship is about to strike, the page shows which bay it will hit. Hold a container in front of that bay, and it stops {crate}.",
    "What a hand has grabbed, it can throw next turn: a container, a wreck, a missile or a caught ship. Both lose the smaller of their two numbers.",
    "A cut opens a wound that bleeds every turn until your hands have closed it. A blunt blow takes the blood at once and leaves no wound.",
    "A hand that holds on gets 1 weaker each turn. Letting go costs nothing: a fresh hand comes next turn.",
    "Hold or stow the wrecks until the fight ends. Each one then gives you a part, blood or a container.",
    "What makes it hard: more blows come than you have hands for. Each turn you choose what to catch, what to stop and what to let through.",
    "Between fights you choose the way from stop to stop. Each day puts out one of Viviston's {lights} lights, and the darker it gets, the harder the ships strike.",
    "There are three acts, each with a great ship at its end. The last battle is for the city's lights: they send you Swarmers, and with all {lights} lit you win. Each container of weapons you bring lights {relights}.",
  ].map(say),
  // Those that saved most in counted fights of acts 2 and 3.
  ways: [
    {
      name: "Throw at everybody", cards: ["letterbox", "bigLoudOne", "sling"],
      lines: ["A Shutter Trap made better as All Shutters grabs all the blows of a ship as one missile, once a fight. Next turn you can throw that.", "A Throwing Spar made better as Breaks Up hits every ship, with the numbers of all you throw that turn. So throw the missile and all else in one turn."],
    },
    {
      name: "Squeeze again and again", cards: ["politeCough", "oneWithButtons"],
      lines: ["A Triple Edge squeezes its ship three times for each other hand that holds a ship. Made better as In Step, once more for each on its own.", "So put your hands on ships, and let a Command grab last: every other hand squeezes at once, and again as the turn ends."],
    },
    {
      name: "Let go and strike", cards: ["sorryGun", "goodRiddance", "whip", "coldHands"],
      lines: ["While Parting Blow holds, each other hand that lets go or throws strikes a ship for its grip. Running Hot adds more for each after the first in a turn.", "So let hands go while they are fresh. Good Riddance gains grip by it for this turn, a Chain Stopper for good, and a Sweeping Lash hurts more for each."],
    },
  ],
  mistakes: [
    "You end a turn with empty hands. Let each one grab a ship, a wound or a container before you do.",
    "You put one hand on every ship. A ship whose ring isn't full still strikes, so catch one before you start on the next.",
    "You save your containers. Hold them in front of your bays, for one that isn't broken is whole again after the fight.",
    "You stop a cut and let a blunt blow through. Of two equal ones stop the blunt one: a cut bleeds a turn later, and hands can make it smaller first.",
    "You hold on with a hand that has hardly any grip left. Let go with it, and next turn a new one comes with its full grip.",
    "You only hold a caught ship. Next turn throw it at another, and both lose hull. Until then it can take a blow in front of a bay.",
    "You end the turn as soon as the last ship breaks. A free hand can still grab its wreck, and what drifts is lost.",
    "You graft every part you see. Each takes a cubicle, and your best hands come less often. If none fits, eat the wreck or strip it.",
    "You put off making parts better. That helps more than one more plain part and takes no cubicle, so do it in the drift or at a dock.",
    "You go around every prison ship. The fight is harder, but it frees somebody who can come aboard and help for the rest of the run.",
  ].map(say),
  helps: Object.fromEntries(Object.entries(HELPS).map(([id, text]) => [id, fill(text, KINDS[id]?.n ?? {})])),
};
