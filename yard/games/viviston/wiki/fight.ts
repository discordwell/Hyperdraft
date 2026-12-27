// The fight in plain words: how a turn goes, what happens when it ends, and what each word on a part means. The numbers
// are the engine's own. What a single part does beyond its words is in exact.ts.

import { KINDS } from "../content/foes.ts";
import { GROUPS } from "../content/groups.ts";
import { TRAITS } from "../content/parts/peoples.ts";
import { RULES as LAW } from "../fight/engine.ts";
import type { Term } from "./shape.ts";
import { nameOf } from "./source.ts";
import { CITY, OUT } from "./words.ts";

const nth = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const turns = (n: number): string => (n === 1 ? "one turn" : `${["", "", "two", "three", "four"][n] ?? n} turns`);
const { dark, drift, foes, least, ribs, row } = LAW;
/** The smallest wreck there is, and the largest. */
const WRECKS = ((all: readonly number[]) => [Math.min(...all), Math.max(...all)] as const)(Object.values(KINDS).map((k) => k.wreck).filter((n) => n > 0));
/** The great one that is many ships, in the middle of a sentence: more of it can be there at once than of all others. */
export const MANY = Object.values(GROUPS).filter((g) => g.foes.length > foes).map((g) => nameOf(g.foes[0]!).replace(/^The /, "the ")).join(" or ");

/** The ribs by what is seen, as the fight itself says them (`fight/words.ts`): she lies with her head to the right. */
export const RIBS = ["the bay nearest your head", "the second bay from your head", "the middle bay", "the second bay from your tail", "the bay nearest your tail"] as const;

/** The hull of the ship in the examples. */
export const EXAMPLE = 20;

/** What the last stop can do to the next fight, beyond the line the game says. */
export const BEGIN_MORE = {
  seen: [], tired: [], rested: [],
  unseen: ["They show nothing, either. What is on its way still lands."],
  wounded: [`It is at ${RIBS[LAW.middle]}, and bleeds when the first turn ends, like any other.`],
  weak: [`Its grip is ${LAW.thin === 2 ? "twice" : `${LAW.thin} times`} as much, for squeezing and for catching, until it lets go. After that no other hand has this.`, "It is the ship at the way out itself, whoever stands beside it. No hand can grab The Winch, so there it is the chain. Of the ships of the Muster it is the first."],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** What she can do in a turn, and then what happens when it is over, in the order in which it happens. */
export const TURN = {
  hers: [
    "The free places are filled with hands from the top of the deck. The ships show what they will do.",
    "Each hand acts once: take hold of something, change from what it holds to something else, take something out of another hand, throw what it holds, or hit, if its words say so.",
    "What a hand took hold of this turn it can stow at once, and throw next turn at the earliest.",
    "A hand may let go even if it has acted, but after that it does nothing more this turn. To hold something else instead, bring it straight there.",
    // Read as true of a ship that is not caught, and nothing said how large a wreck is (three readers, 2026-12-26).
    "What you hold goes to any bay for free, a ship only once caught. If a container, wreck or missile stands there, the two change places. If it is a ship, what you bring is thrown at it.",
    `A container has ${LAW.crate}. A wreck has ${WRECKS[0]} to ${WRECKS[1]}, by the kind of ship and not by its hull: a ${nameOf("picket")} of ${KINDS["picket"]!.hull} leaves one of ${KINDS["picket"]!.wreck}. In front of a bay it stops that much, and thrown it takes that much off a ship.`,
    "The page shows the whole end of the turn before you end it.",
  ],
  ends: [
    "Every hand works on what it holds, all at once. A ship loses hull by all the grip on it, a wound gets smaller by it. Containers, wrecks, missiles and plates lose nothing.",
    CITY.works,
    "Every wound bleeds what the hands have left of it. Ships that bleed lose hull if no hand is on them.",
    "If no ship is left, you have won, and if your wounds took all your blood in that same step, 1 is left. A wreck of this turn that no hand has waits for one more turn, on which nothing bleeds. Otherwise, at 0 blood you are lost.",
    "What is on its way lands. Then each ship that was not caught when you ended the turn does what it showed. A caught one does only what its line says it does \"even caught\", or \"caught or not\". If that takes the last of your blood, you are lost.",
    "Every hand that holds something loses 1 grip, unless another hand holds that hand. At 0 it lets go.",
    "What has drifted long enough is gone. Empty hands go among the spent.",
    `From the ${nth[dark] ?? dark} turn on, a light goes out in Viviston. ${CITY.boards}`,
  ],
} as const;

/** `forms`: how any sentence says it. `inFight`: how the words of a part, a person or a ship say it; elsewhere these words mean other things. */
export type Word = Term & { readonly inFight?: readonly string[]; readonly more: readonly string[]; /** Its sign on a page in two to six words (`signs.ts`). */ readonly brief?: string };
// Tire, slip, limp and pull were four words more, and no first fight needs one of them: what they said is said in plain ones (five new players, 2026-12-26).
export const WORDS: Readonly<Record<string, Word>> = {
  hand: { name: "Hand", forms: ["hands?"], short: "One of your arms, and one card. It holds one at a time: a ship, a wound, a container, a wreck, a missile, a plate, or another hand that holds something.", more: ["Several hands may hold the same one. A hand that still holds something when the turn ends stays where it is, so one fewer is drawn.", `With ${LAW.hands} hands that hold no ship, no new one is drawn.`] },
  place: { name: "Place", forms: [], inFight: ["(?<!grows in its )[Pp]laces?"], short: "Room for one hand. You have as many as you have arms, and fill the free ones each turn.", more: ["Most hands take one, a few take two. The last hand drawn may take one more place than is free.", `Whatever takes places from you, ${least} are left.`] },
  grip: { name: "Grip", brief: "How hard this hand holds", forms: ["grips?"], short: "The number on a hand. It is how strongly it holds, and for how many turns.", more: ["When the turn ends, that much comes off the ship or the wound it holds. Then the number falls by 1, unless another hand holds this one. At 0 the hand lets go.", "When a part says that something costs it grip, that comes off besides, also while another hand holds it.", "Each time a hand is drawn it has its full number again."] },
  act: { name: "Act", forms: [], inFight: ["acts?"], short: "What a hand may do once in a turn: take hold, change to something else, take over from another hand, throw, or hit.", more: ["Letting go is not one, nor is putting something in front of a bay."] },
  grab: { name: "Grab, hold", forms: ["grab(?:s|bed|bing)?"], inFight: ["holds?", "holding"], short: "An empty hand takes hold of something, and has it until it lets go.", more: ["A full hand that has not acted can change: pull it at the hand to something else, a ship too, and it lets go of the one and takes hold of the other. Pulled off into the dark, it only lets go. Pull what it holds instead, and that is thrown, stowed or put before a bay.", "A container stands in its cubicle until a hand takes it. Any of them can be reached.", OUT] },
  // Asked for so by the lead, 2026-12-23: held and caught were taken for one thing.
  held: { name: "Held", forms: [], inFight: ["held"], short: "A hand is on it.", more: ["That alone does not catch a ship: for that, the grip on it has to fill the ring around its number."] },
  // No card says "thing" any more: it says which (asked for so by the lead, 2026-12-22).
  thing: { name: "Container, wreck or missile", forms: [], inFight: ["(?:containers?|wrecks?), (?:wrecks?|missiles?),? (?:or|and) (?:missiles?|caught ships?)"], short: "What a hand can hold and throw, and what can stand in front of a bay, beside a ship. A plate is held, struck, thrown and grown like a missile.", more: [`One hand holds a container of ${LAW.crate}, another a ship with ${EXAMPLE} hull. A part that speaks only of a container, wreck or missile does nothing to the ship.`, "Being held does not make one smaller. Being struck does."] },
  squeeze: { name: "Squeeze", forms: ["squeez(?:es?|ed|ing)"], short: "What a hand does to what it holds when the turn ends: a ship loses as much hull as the hand has grip, a wound gets that much smaller.", more: ["All hands do it at once, before anything bleeds or strikes. It does nothing to a container, a wreck, a missile or a plate, unless a part says so."] },
  // What the weapons of each people have in common (content/parts/peoples.ts). The words are the card's own.
  holdsOn: { name: TRAITS.melk.name, brief: "Stays, and a new hand comes", forms: ["Holds on(?=\\.)"], short: TRAITS.melk.text, more: ["Every weapon off a Melk ship does, but for a few that cannot.", "The other hand may be any hand, and loses grip as always. On a wound, a container, a wreck or a missile this one does too."] },
  comesBack: { name: TRAITS.bitaxi.name, brief: "There again next turn", forms: ["Comes back(?=\\.)"], short: TRAITS.bitaxi.text, more: ["Every weapon off a Bitaxi ship does. What it holds that is no ship it keeps, and loses grip as any hand does.", "It comes back though it did nothing, and also when it threw or let go. With no grip left it goes among the spent, and has all its grip again when it is drawn.", "So a ship that only it had caught does nothing that turn, and is free in the next."] },
  givesOrders: { name: TRAITS.court.name, brief: "Another hand acts again", forms: ["Gives orders(?=\\.)"], short: TRAITS.court.text, more: ["Every weapon off a ship of the Court does. The order is its own act for that turn.", "It holds that hand then, as any hand can hold another: the one below loses no grip. It can also be put on a hand that is empty, if that one has acted."] },
  "let-go": { name: "Let go", forms: ["lets? go(?: of)?", "letting go(?: of)?"], short: "A hand stops holding, whatever the reason: it was opened, it threw, it changed to something else, another hand took over, its grip ran out, or what it held is gone.", more: ["It does nothing more that turn, and goes among the spent when it ends, unless it changed to something else: then it holds that at once.", "A hand that was holding this hand lets go too.", `${nameOf("goodBoots")} leaves out a hand whose grip runs out. ${nameOf("sixtieth")} leaves out that, and one that throws.`] },
  spent: { name: "Spent", brief: "Spent hands", forms: ["the spent"], inFight: ["spent"], short: "Where empty hands go when the turn ends. When the deck is out, they are shuffled and become the deck.", more: ["Nothing brings a hand back from there before the turn ends, unless a part says so."] },
  come: { name: "A new hand comes", forms: [], inFight: ["(?:new )?hands? comes?", "come as well"], short: "It is drawn from the deck at once, though every place is full.", more: ["It can act this turn. If it still holds something when the turn ends it takes a place like any other, and fewer are drawn."] },
  pass: { name: "Pass", forms: [], inFight: ["pass(?:es|ed)?", "takes? from another hand"], short: "One hand takes what another hand holds.", more: ["Bring a hand to a container, wreck or missile that another hand holds. A ship or a wound it holds as well, unless a part or somebody aboard makes something of taking over: then it takes over there, too.", "It is the taker's one act. The giver has let go."] },
  stow: { name: "Stow", forms: ["stows?", "stowed", "stowing"], short: "A hand puts the container or wreck it holds into a cubicle of yours, also in the turn in which it took it.", more: [/* asked for so, 2026-12-27 */ "With no cubicle free, a wreck goes into the place of a container, and the same hand comes out with that container and holds it in front of its bay.", `Each hand does it once a turn, and nothing more after it. What it took out of a cubicle this turn stays out for the turn. If it is empty then, it stays through the next turn with ${LAW.stowing} less grip, though never less than 1, and no new hand comes for it. It has not let go.`, "What is stowed is safe, and is yours when the fight is won. A hand can take it out again.", "One cubicle holds one container or one wreck. Once your parts have taken every cubicle, nothing can be stowed."] },
  throw: { name: "Throw", forms: ["throws?", "throwing", "threw", "thrown"], short: "What a hand holds flies at a ship. Both lose the smaller of their two numbers.", more: [`A container has ${LAW.crate}. Thrown at a ship with ${EXAMPLE} hull, it leaves ${EXAMPLE - LAW.crate}. Thrown at one with ${LAW.crate - 2}, it breaks it.`, "A container or a wreck is gone after it, whatever was left. But in the turn in which the last ship breaks, every container that you threw at a ship comes back into your cubicles, whole.", "A ship that lives through being thrown is free again.", "A ship can be thrown if it is caught now and was caught when the last turn ended.", "A hand that can throw what it holds at a ship does not take hold of that ship. Another hand can."] },
  hit: { name: "Hit", forms: [], inFight: ["hits?", "hitting"], short: "Harm a hand does to a ship without holding it.", more: ["That is the hand's one act, and it does nothing more this turn."] },
  hurt: { name: "Hurt", forms: [], inFight: ["hurts?"], short: "A ship loses hull, whatever took it.", more: [] },
  foe: { name: "Ship", forms: [], inFight: ["ships?"], short: "One of those who strike at you. On a part, a person or an arm it means every one of them, whatever the kind.", more: ["You yourself are never called a ship there.", `At most ${foes} are there at once, but up to ${row} of ${MANY}.`] },
  hull: { name: "Hull", brief: "What a ship has left", forms: ["hulls?"], short: "What a ship has left. At 0 it breaks.", more: ["If hands held it, its wreck is in the strongest of them. If not, the wreck drifts.", "A hand that breaks it with its last grip as the turn ends keeps the wreck and that grip for one more turn.", "A ship you throw is in no hand as it breaks, so its wreck drifts."] },
  caught: { name: "Caught", brief: "Caught: it does not strike", forms: ["caught", "catch(?:es)?"], short: "The grip on it fills the ring around its number, and it does not strike this turn.", more: ["The ring shows how much it takes, and the grip of all hands on it is added up.", "What a caught ship does all the same stands in its line, as \"even caught\" or \"caught or not\".", "You can put it in front of a bay, and it takes what comes there.", "The turn after, you can throw it, if it is still caught.", "It is asked as you end the turn. A hand that lets go of the ship after that frees it only for the next turn. A ship that only a squeeze catches still acts on this one."] },
  outOfReach: { name: "Out of reach", forms: ["out of reach"], short: "No hand can grab a ship there, hit it, or throw anything at it.", more: ["What goes to every ship, or to the one with the least hull, gets there all the same.", "When it ends stands in the ship's line."] },
  weakest: { name: "The least hull", forms: ["(?:with )?the least hull"], short: "The ship with the least hull. Of two that are equal, the one further left.", more: ["Of a ship in pieces the number at it counts: what is left of the piece that this turn can break. If that one is gone already, it comes last.", "Who that is is asked at the moment it happens, not when you end the turn.", "A ship whose number is not hull is never meant: the links of The Winch's chain, for one."] },
  next: { name: "The next ship to the right", forms: [], inFight: ["next ship(?: to the right)?", "(?<=grabs |on to )the next one"], short: "The ship to the right. After the last comes the first.", more: [] },
  blunt: { name: "Blunt", forms: ["blunt blows?", "blunt"], short: "A blow of a hammer, a ram, a weight or a press. What gets through takes your blood at once and leaves no wound.", more: ["The other kind cuts: it opens a wound, which bleeds every turn until it is closed.", "Which it is stands beside its number."] },
  shot: { name: "Blow", forms: ["blows?"], short: "What a ship strikes a bay with. The line shows where, the number how hard.", more: ["What stands in front of the bay loses that much. What it cannot stop goes on into you.", "There are two kinds. An edge, a point or a saw opens a wound there, which bleeds every turn until it is closed. A hammer, a ram, a weight or a press takes that much blood at once and leaves no wound.", "Which it is stands beside its number, and one sees it at the ship."] },
  shell: { name: "Missile", forms: ["missiles?"], short: "A blow that is on its way for a turn, heavy and slow. A hand can take it before it lands, and throw it.", more: [] },
  scrape: { name: "Burn", forms: ["burns?"], short: "The heat of a ship takes blood off you when the turn ends. Nothing in front of a bay stops it, and it leaves no wound.", more: ["Few ships do it, and their line says so. Such a ship goes on while it is caught, until it breaks. A load on its hooks burns until it is taken.", "The siege does not make it larger, and it is the same on Regular."] },
  rib: { name: "Bay", brief: "A bay, where blows land", forms: ["bays?"], short: `You have ${ribs} of them, open to space, and every blow goes to one.`, more: ["Room for one ship, container, wreck or missile in front of it, and for one wound.", "Each has four cubicles, two above and two below. Every cubicle holds one container, and a hand can take any of them out. One that comes back goes to its own cubicle again.", "A part that joins you takes one cubicle, from your tail on. Two take the upper half of a bay, three the whole of it, and it is a machine then. A blow can still go to it.", "Some cubicles are behind plates at first. A find can open them."] },
  bare: { name: "Unguarded", forms: ["unguarded"], short: "Nothing stands in front of that bay. A blow there reaches you.", more: ["Whether it has a wound does not matter."] },
  stand: { name: "Stand", forms: [], inFight: ["[Ss]tands?(?! back| on its page| on the hand| after)", "standing"], short: "To be in front of a bay and take what comes there.", more: ["It needs a hand on it, unless a part says otherwise. There is room for one in front of each bay."] },
  wound: { name: "Wound", brief: "Blood lost there each turn", forms: ["wounds?", "wounded"], short: "A hole in your side, with a number. When a turn ends, you lose that much blood.", more: ["A hand on it makes it smaller first, by its grip. At 0 it is closed.", "A blow that gets through at the same bay makes it larger. One that a blow opens bleeds when the next turn ends, so there is one turn to put a hand on it.", "One that a hand or a ship's edges make bleeds as that same turn ends. Their words then say \"bleeding at once\"."] },
  bleed: { name: "Bleed", forms: ["bleeds?", "bleeding"], short: "You lose blood, each turn, by the number of every wound.", more: ["A ship can bleed too: it loses that much hull at each end of a turn when no hand is on it."] },
  open: { name: "Open wound", forms: ["open wounds?"], short: "A wound that no hand is on.", more: [] },
  number: { name: "Number", forms: [], inFight: ["numbers?", "gets? (?:that much )?smaller", "(?<=makes that )larger", "(?<=makes? it )smaller"], short: "How much is left of a container, a wreck, a missile, a plate or a wound.", more: ["It is what it stops when it is struck, and what it does when it is thrown."] },
  break: { name: "Break", forms: ["breaks?", "broken", "broke"], short: "A ship, or something you hold, is down to nothing.", more: ["A ship leaves a wreck. A container leaves nothing."] },
  plate: { name: "Plate", forms: ["plates?"], short: "Armor that some hands grow. It can be held, thrown and struck. It pays nothing when the fight ends.", more: [] },
  drift: { name: "Drift", forms: ["drifts?", "drifting", "adrift"], short: `No hand is on it. A hand can still take it this turn and in the next ${turns(drift).replace(" turns", "")}. Then it is gone.`, more: [] },
  // Not where it is The Winch's own, which hands hold as they hold a ship.
  chain: { name: "Chain", brief: "All hands that hang together", forms: ["whole chain", "in (?:its|the|a) chain", "(?:joins|end of|hand of) its chain", "the chain (?:holds|held)", "down (?:that|the) chain"], short: "All hands that hang together, two at least: a hand that holds a ship, a hand on that hand, and so on. Its chain is every hand that hangs together with it.", more: ["Only the last hand loses grip as the turn ends, for no hand holds that one. Every other keeps its own.", "When one of them lets go, every hand that hangs on it lets go too.", "Each hand in it takes its place, unless a part or somebody aboard says otherwise."] },
  finger: { name: "Finger", forms: ["fingers?"], short: "A small hand with a grip of 1. It takes no place, and is gone once it has let go.", more: ["No deck has one. Some parts make them in a fight."] },
  pays: { name: "Pay", forms: [], inFight: ["pays?"], short: "What you still hold when the fight ends is yours. Each wreck gives a part, blood or a container, and each container goes back in a cubicle.", more: ["What is in your cubicles stays yours. What drifts then is lost. When the last ship breaks, the turn goes on until you end it, so a free hand can still take its wreck.", "Every number is its own again after a fight. Nothing grown in it is carried on."] },
};
