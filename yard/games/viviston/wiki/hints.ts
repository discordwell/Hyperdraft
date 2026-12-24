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
  capstan: "Throw and hit: that hurts it most, so give it your containers. Hold its chain with strong hands, at the latest when one length is left.",
  chain: "What your hands have beyond its pull tears at the ship. Let go for a turn, and its pull falls back to where it began.",
};

export const hints: Hints = {
  play: [
    "Your cards are hands. Each turn your free arms get new hands from the deck, and each hand acts once: it grabs, throws, hits or moves to something else.",
    "Hands on a ship squeeze hull off it as the turn ends. When their grip reaches its pull it's caught, and doesn't strike unless its text says it does.",
    "The page shows which bay each blow will land on. Hold a container in front of that bay, and it stops {crate}.",
    "What a hand has grabbed, it can throw next turn: a container, a wreck, a missile or a caught ship. Both lose the smaller of their two numbers.",
    "A cut opens a wound that bleeds every turn until your hands have closed it. A blunt blow takes the blood at once and leaves no wound.",
    "A hand that holds on gets 1 weaker each turn. Letting go costs nothing: a fresh hand comes next turn.",
    "Hold or stow the wrecks until the fight ends. Each one then gives you a part, blood or a container.",
    "What makes it hard: more blows come than you have hands for. Each turn you choose what to catch, what to stop and what to let through.",
    "Between fights you choose the way from stop to stop. Each day puts out one of Viviston's {lights} lights, and the darker it gets, the harder every blow is.",
    "There are three acts, each with a great ship at its end. In the last fight each light burns the ships for 1 a turn, and each container aboard lights {relights} more.",
  ].map(say),
  // The four that saved most in counted fights of acts 2 and 3.
  ways: [
    {
      name: "One great hand of Palms", cards: ["palm"],
      lines: ["Grow your Palms into Paired ones: each has more grip for every other Palm you have.", "Send none of them home. All on one ship, they catch nearly any, and they are at their best against prison ships and great ships."],
    },
    {
      name: "Throw at everybody", cards: ["bigLoudOne", "letterbox", "sling"],
      lines: ["A Stoop throws in the turn it grabs. Grown into Breaks Up, its throw hits every ship, and far harder.", "Give it containers and wrecks. Best of all, a Shutter Trap grown into All Shutters grabs all blows of a ship for it to throw."],
    },
    {
      name: "Squeeze again and again", cards: ["politeCough", "oneWithButtons"],
      lines: ["A Quick Spur squeezes its ship once for each hand that holds a ship. Grown into In Step, once more for each other hand on its own.", "So put your hands on ships, and let a Command grab last: every other hand squeezes at once, and again as the turn ends."],
    },
    {
      name: "Let go and strike", cards: ["sorryGun", "itchyPalm", "whip", "coldHands"],
      lines: ["While a Trip Hammer holds, every other hand that lets go or throws strikes a ship for the grip it had left. Running Hot, each strikes harder than the last.", "So let strong hands go while they are fresh. A Training Fibre and an Iron Jaw grow stronger each time, and a Lash hurts every ship by all that have let go."],
    },
  ],
  mistakes: [
    "You end a turn with empty hands. Let each one grab a ship, a wound or a container before you do.",
    "You put one hand on every ship. Below its pull a ship still strikes, so catch one before you start on the next.",
    "You save your containers. Hold them in front of your bays, for one that isn't broken is whole again after the fight.",
    "You stop a cut and let a blunt blow through. Of two equal ones stop the blunt one, for a hand can close a cut before it bleeds.",
    "You hold on with a tired hand. Let go with it, and next turn a fresh one comes with its full grip.",
    "You only hold a caught ship. Next turn throw it at another, and both lose hull. Until then it can take a blow in front of a bay.",
    "You end the turn as soon as the last ship breaks. A free hand can still grab its wreck, and what drifts is lost.",
    "You graft every part you see. Each takes a cubicle, and your best hands come less often. If none fits, eat the wreck or strip it.",
    "You put off growing. A part grown further helps far more than one more plain part, so do it in the drift or at a dock.",
    "You go round every prison ship. The fight is harder, but it frees somebody who can come aboard and help for the rest of the run.",
  ].map(say),
  helps: Object.fromEntries(Object.entries(HELPS).map(([id, text]) => [id, fill(text, KINDS[id]?.n ?? {})])),
};
