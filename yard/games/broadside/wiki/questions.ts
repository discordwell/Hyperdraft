// The questions a player asks of Ponderous that a page's lines leave to be worked out, how one thing meets another most of
// all, each with its answer in one line (packages/wiki/src/registry.ts `Question`), by the page it stands on (pages.ts
// `PAGES`), the likeliest first. In the game and on the hosted wiki they stand under that page's lines, and the ask box
// gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, through the game's own `step`, and
//   fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.
// - "You" is the player, "she" the great ship, "he" the captain. Every number is read from the tables the rules read.

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { fight, run } from "../content/run.ts";
import * as core from "../play/grid/shadow/core.mjs";
import { WORDS } from "../play/grid/shadow/words.mjs";
import * as table from "../play/run/table.mjs";

// ---- the numbers, as the rules have them (play.d.ts says less of these tables than is in them) -----------------------------

/** A card's numbers. One that a card has not is missing, and `num` throws at it. */
type Card = Readonly<Partial<Record<"cost" | "go" | "hull" | "hits" | "fuel" | "run" | "brings" | "alone" | "adds" | "reach" | "mends" | "beside" | "pushes" | "far" | "boards" | "turns" | "fly", number>>>;
export const CARDS = core.CARDS as unknown as Readonly<Record<string, Card>>;
export const RULES = core.RULES as unknown as {
  readonly orders: number; readonly ahead: number; readonly reach: number; readonly full: number; readonly run: number; readonly ram: number; readonly ramCost: number; readonly twice: number;
  readonly armor: Readonly<Record<"port" | "starboard" | "bow" | "stern", number>>;
  /** The last turn of a match against one who breaks off, and of a small fight; and so many spaces apart a match is over before that. */
  readonly lasts: number; readonly long: number; readonly apart: number;
};
export const PARTS = core.PARTS as unknown as { readonly bunkers: { readonly go: number }; readonly patrol: { readonly fuel: number }; readonly rail: { readonly hits: number } };
export const { FOES } = core;
/** To change the stop she is under way to; and what a ship that was taken brings after a fight that is won. */
export const { TURNED, TAKEN } = table as unknown as { readonly TURNED: { readonly hull: number }; readonly TAKEN: { readonly steel: number } };
/** So many ships can be out, with no part that adds to it (play/grid/shadow/ships.mjs `mayOut`). */
export const OUT = 5;
/** How long and how wide a great ship is, in spaces: so many small ones find room along a side of it and at an end. */
export const LONG = 7;
export const WIDE = 3;
/** So many turns it takes his back to run, once it has a way (play/grid/shadow/ends/halves.mjs `aims`). */
export const RUNS = 2;
/** The flights as Scramble looks for them: all cost the same, so by name (core.mjs `flights`). */
export const FLIGHTS = Object.keys(WORDS.cards).filter((id) => CARDS[id]?.fly === 1 && id !== "claw" && !id.endsWith("2")).sort();

type Begins = { readonly him: { readonly crew: number; readonly bound: { readonly armor: number; readonly until: number } } };
const begins = (id: string, hard: "hard" | "regular"): Begins => fight.start(1, id, hard, { deck: [] }) as unknown as Begins;
/** How many orders a captain gives in a turn. */
export const HIS_ORDERS = { hard: begins("match.headlong", "hard").him.crew, regular: begins("match.headlong", "regular").him.crew };
/** Cold Start as he begins: so much more armor on every side, until this turn. */
export const SLEEPS = begins("match.coldstart", "hard").him.bound;

/** A card's number, by the card's id. */
export const num = (id: string, of: keyof Card): number => { const n = CARDS[id]?.[of]; if (n === undefined) throw new Error(`wiki/questions.ts: ${id} has no ${of}`); return n; };

const { CAPTAIN, END, JAM, QUIET, REGULAR, SIGNALS, WRECK, YARD } = table;
if (JAM.at !== 0.5 || JAM.brings !== 1) throw new Error("wiki/questions.ts: a hold jams at another share of her hull than half, or brings more than one card");
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = (n: number): string => { const w = WORD[n]; if (w === undefined) throw new Error(`wiki/questions.ts: ${n} has no word`); return w; };
const capital = (w: string): string => `${w.charAt(0).toUpperCase()}${w.slice(1)}`;
const orders = (n: number): string => `${word(n)} ${n === 1 ? "order" : "orders"}`;
/** What a share of something is called: his crew, and what an act's end mends. */
const share = (n: number): string => { const w = { 0.5: "half", 1: "all" }[n]; if (w === undefined) throw new Error(`wiki/questions.ts: ${n} of something has no word`); return w; };
const listed = (xs: readonly string[]): string => `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`;
const card = (id: string): string => WORDS.cards[id]!.name;
const part = (id: string): string => WORDS.parts[id]!.name;
const foe = (id: string): string => WORDS.kinds[id]!.name;
const captain = (id: string): string => run.captain(id).name;
/** How one of the ways The Other One can come is called. */
const way = (id: string): string => { const w = run.captain(id).way; if (w === undefined) throw new Error(`wiki/questions.ts: ${id} is no way of his to come`); return w; };

const FUEL = num("fighters", "fuel");
const TH: Readonly<Record<number, string>> = { 2: "second", 3: "third", 4: "fourth", 5: "fifth" };
/** Armor on a long side, and what a hit of n leaves behind it. */
const SIDE = RULES.armor.port;
const past = (n: number): number => Math.max(0, n - SIDE);
/** A Gun with something beside it, and by itself on its side. */
const GUN = num("gun", "brings");
const ALONE = GUN + num("gun", "alone");
/** A Spread is three torpedoes. */
const SPREAD = 3 * num("spread", "hits");
/** What a Long Gun brings past his armor, and what goes on into his hull behind this card in that bay. */
const LONG_GUN = past(num("long", "brings"));
const behind = (hull: number): string => { const n = Math.max(0, LONG_GUN - hull); return n === 0 ? "nothing" : String(n); };

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- a turn ------------------------------------------------------------------------------------------------------------
  "u:turn": [
    { id: "undo-back", q: "How far back can I undo?", a: "On Regular over turns, fights and stops, and out of a lost run too: as far back as the last captain you beat at the end of an act. On Hard to the start of the turn, never over End turn, and at a stop every choice until you press Go, except a look further into a wreck.", also: ["can I undo End turn", "why is Undo grey", "can I undo a lost fight", "can I take back a whole turn", "can I take back a look further in"] },
    { id: "stand-still", q: "Can I make my ship stop for a turn?", a: `No. She goes ${word(RULES.ahead)} spaces ahead every turn, and never back. In the turn of a swing she turns on the spot instead.`, also: ["can I stay where I am", "how do I brake", "can my ship go backwards"] },
    { id: "breaks-first", q: `If I break a ${foe("gunboat")} this turn, does it still shoot?`, a: "Not if your ships or torpedoes break it: they strike before it fires. What your guns break or her bow crushes has fired already.", also: ["who shoots first", "I destroyed it, why did it still hit me", "can I kill it before it fires", "if I break an enemy this turn, does it still hit me"] },
    { id: "spare-orders", q: "Do I keep the orders I don't use?", a: `No. Every turn begins with ${word(RULES.orders)}, and what was left is gone. A spare order lets a ship that is out work twice, or loads a gun that has fired.`, also: ["do orders carry over", "I have three orders and nothing to press", "what can I spend a spare order on"] },
    { id: "too-far", q: "If I send a ship too far, does it go part of the way?", a: "No, it stays where it is, and a sign shows how many spaces are missing. Send it to a space on the way instead, and on from there next turn.", also: ["out of reach, does it still move", "I sent my fighters and they never went", "what happens if it is too far away"] },
    { id: "ship-lost", q: "If a small ship is destroyed, is its card gone for good?", a: "No. It is out for this fight only, and its card is in your deck again for the next one. So are flights that ran out of fuel.", also: ["do I get my corvette back next fight", "my fighters ran out of fuel, are they lost for the run", "do dead ships come back"] },
    { id: "dodge", q: "Can I get away from a shot by moving?", a: `No. Whoever has aimed at her fires before she goes or swings. Only a torpedo and the shot of a ${foe("monitor")} can miss her, for they are on their way for a turn or more.`, also: ["can I dodge", "if I go on, does he miss", "does a swing make them miss"] },
    { id: "swing-twice", q: "Can I swing two turns in a row?", a: `Only with ${card("over")} or ${part("bowTugs")}. A swing you order comes a turn later, and until it is done you cannot order the next, so turning right round takes her four turns.`, also: ["how long does it take to turn right round", "why can't I press Swing again", "how do I make a U-turn", "how do I turn faster"] },
    { id: "swing-back", q: "Can I take back a swing I ordered last turn?", a: `No. Once that turn has ended no order takes it back, and she swings when this turn ends. A ${card("side")} only makes it wait: she swings the turn after.`, also: ["can I cancel a swing", "I ordered the wrong turn", "can I change my mind about the swing"] },
    { id: "their-own-ships", q: "Can I get them to shoot each other?", a: "Yes. A shot or a torpedo of theirs hits the first thing in its way, one of their own ships too. Only a captain's guns wait while a ship of his is before them.", also: ["do enemies hit their own ships", `can a ${foe("monitor")} hit a ${foe("gunboat")}`, "is there friendly fire"] },
    { id: "twice-home-again", q: "Can I bring a ship home so that it doesn't have to rest?", a: `Only one that goes out at once, like ${card("fighters")}: bring them aboard, send them out again for ${orders(num("fighters", "cost"))}, and they work that same turn. Any other goes out when the turn ends, and that turn is gone anyway.`, also: ["can I skip the rest turn", "does a ship still rest after it comes aboard", "if a ship has worked twice, can I send it out again at once"] },
  ],
  "u:signs": [
    { id: "times-two", q: "What does the ×2 on my ship do?", a: "For one order that ship works twice this turn. The next turn it rests and does nothing.", also: ["how do I make a ship attack twice", "why is my ship resting", "does ×2 cost an order"] },
    { id: "pale-ship", q: "What is the pale ship beside a ship?", a: `That same ship, where it will lie when this turn ends. Who stays has only an outline round itself. An outline with "next turn" beside it is where a ship will be one turn later still. She has both, ${word(RULES.ahead)} spaces ahead and ${word(2 * RULES.ahead)}, and a ${card("torpedo")} you lay now starts from the pale one.`, also: ["what do the see-through ships mean", "what is the empty outline of a ship", "where will the enemy be next turn", "I aimed my torpedo at a ship and it had moved"] },
    { id: "end-second", q: "What is the second number on End turn?", a: "What the next turn can take from her hull, not this one. The lower number is on its way already, the higher one is the most a captain can do then. You have this turn and the next to do something about it.", also: ["it says she breaks next turn, can I still stop it", "what does up to −5 mean", "what can he do next turn"] },
  ],

  // ---- against a captain -------------------------------------------------------------------------------------------------
  "u:match": [
    { id: "half-line", q: "What does the line in the middle of his hull mean?", a: `Half of his hull. With that much left or less he breaks as soon as a turn ends with none of his ships out. While one is out he goes on, and is beaten there only when turn ${word(RULES.lasts)} ends. The captain at the end of an act has no line: all of his hull has to go.`, also: ["he is at the line, why is he not beaten", "do I have to take all of his hull", "what is the white mark on his health bar", "his hull is down to half, why haven't I won"] },
    { id: "armor-once", q: "I sent four ships at his side. Why did he lose nothing?", a: `His armor takes ${SIDE} off all that hits a long side in one turn, once and not from every hit. What gets past it hits whatever lies in that bay, and an empty bay costs him hull.`, also: ["does his armor take 2 off every hit or only once", "why does my gun do only 1 to him", "my hits do nothing to the big ship", "does each bay have its own armor", "do I have to hit the same bay with everything", "is armor per hit or per side"] },
    { id: "ram-stop", q: "How do I stop him from ramming me?", a: `Lay a ${card("grapple")} on him the turn before, or send a ${card("tug")} to his bow while there is still room in front of it: it pushes him back one space, and he falls short. Ships and torpedoes in his way do not stop him, and armor does nothing against a ram.`, also: ["can I block a ram with my ships", "the −5 at my side won't go away", "how do I get out of the way of his bow", "does armor stop a ram", `does ${card("seal")} help when he rams me`, "what protects me from being rammed"] },
    { id: "ram-straight", q: "I only went straight on. Why do I ram him?", a: `She goes ${word(RULES.ahead)} spaces ahead every turn without any order, and when his ship lies there her bow goes into it. That takes ${RULES.ram} from him and ${RULES.ramCost} from her, and a red rim round her bow says so a turn before.`, also: ["how do I see a ram coming", "there is −12 at my bow and I did nothing", "why did my ship drive into him"] },
    { id: "his-swing", q: "Can I see which way he will turn?", a: "No. In the turn in which he may have ordered a swing, arrows with a question mark at his bow show where he can turn to and still hit you. Point at him to see each place he can lie. The turn after, before you give your orders, his pale ship shows where he goes.", also: ["he turned and nothing told me", "what are the arrows with a question mark at his bow", "does he know my orders when he gives his"] },
    { id: "captain-mends", q: "Does a captain get his hull back every turn like the small ones?", a: `No. What he loses stays lost for the whole match. His ${card("corvette")}s do not mend by themselves either: one at hull 1 is still at 1 the next turn.`, also: ["does damage on the big ship stay", "does the boss heal", "are his Corvettes whole again next turn"] },
    { id: "bow-plates", q: "What are the white bars in front of my bow?", a: `Her armor: ${word(RULES.armor.bow)} plates, and only against a captain. Each turn in which they stop something she loses one for the rest of the match, and she begins the next match with all ${word(RULES.armor.bow)} again.`, also: ["do I have armor too", "do I have armor in the small fights", "one of the lines at my bow is gone", "is the armor on my bow back in the next fight", "does my bow armor grow back", "can I repair the plates on my bow"] },
    { id: "half-and-far", q: "Do I still win if he is at half his hull and goes too far away?", a: `No, not while a ship of his is out. When a turn ends and his middle is more than ${RULES.apart} spaces from hers, he gets away, however little hull he has left. With none of his ships out he breaks at half his hull, however far away he is.`, also: ["what happens when we get too far apart", "can the match end before turn twelve"] },
    { id: "stern-room", q: "How many of my ships fit behind him?", a: `${capital(word(WIDE))}, side by side. ${capital(word(WIDE))} more find room at his bow, and ${word(LONG)} along each of his long sides.`, also: ["why can't I send another ship to his stern", "no room at his stern", "how many ships can attack him from behind"] },
    { id: "ships-before-guns", q: "If my small ships finish him, do his guns still go off that turn?", a: "No. Your ships and torpedoes strike before any gun fires, so he is beaten before his guns go off. His small ships still strike in the same moment as yours.", also: ["does he still shoot me in the turn he dies", "can I win before he fires", "who shoots first at the end"] },
    { id: "ram-by-swinging", q: "Is it a ram if I swing into him?", a: `Yes. Her bow swinging into him takes ${RULES.ram} hull from him and ${RULES.ramCost} from her. If her stern meets him, nobody is hurt. Either way the swing is lost, and she lies as she lay.`, also: ["can I ram him by turning", "does my bow have to go straight into him", "what happens if we touch while I swing"] },
    { id: "his-escorts", q: "Do I have to break the small ships that come with a captain?", a: "No. You have won as soon as his own hull is gone, whoever is still there with him.", also: [`do I have to beat the ${foe("screen")}s too`, "is it over when only his small ships are left"] },
    { id: "his-lost-ships", q: "When I break one of his ships, does he get it back?", a: `No. It is out for the match, as yours are. Only a captain at the end of an act gets another ${card("corvette")}, every second turn from turn ${word(RULES.lasts)} on.`, also: ["can he send out the same Frigate again", "where does his new Corvette come from", "does he run out of ships"] },
    { id: "undo-and-him", q: "If I undo my orders, does he change his?", a: "No. He has given his orders before you give yours, and they stand, whatever you order or take back.", also: ["can he see what I do and react to it", "does he do something else when I take a move back"] },
  ],
  "u:hard": [
    { id: "his-orders", q: "Does a captain get as many orders as I do?", a: `On Hard he does, ${word(HIS_ORDERS.hard)} a turn. On Regular he gets ${word(HIS_ORDERS.regular)}, and you still have ${word(RULES.orders)}.`, also: ["how many cards can he lay in a turn", "is he weaker on Regular", "what does he do differently on Hard"] },
  ],

  // ---- her words ---------------------------------------------------------------------------------------------------------
  "t:her-way": [
    { id: "own-ships", q: "Will my ship run over my own small ships?", a: "No. When she goes ahead they go along beside her, and when she swings they step out of her way, unhurt.", also: ["what happens to my ships when I swing", "do my small ships turn with me", "can I crush my own Corvette"] },
  ],
  "t:bay": [
    { id: "bay-waits", q: "Why won't my ship leave its bay?", a: `A ship goes out when the turn ends, and only ${card("fighters")} go at once. It waits in its bay while ${word(OUT)} are out already, or while a ${foe("boarder")} or a ${card("boat")} holds that bay shut.`, also: ["why is my Lead Flight still in the bay", "5 of 5 out, can I launch one more", "what does waits mean"] },
    { id: "gun-shot", q: "Is my Gun gone for good when it is shot in its bay?", a: "No. Its card goes to your used pile, and you draw it again later. It takes the whole hit in place of her hull, and that bay is shut for the next turn.", also: ["what does Gun lost mean", "does a gun in the bay take the hit for my hull", "my gun was hit before it fired"] },
    { id: "bay-part", q: "Can I still use a bay that has a part on it?", a: `Yes. A part takes no room, and you lay cards on that bay as before. The place matters only for the ${part("catapult")}, the ${part("patrol")} and the ${part("escort")}, which work at the bay they hang at.`, also: ["does a part take up the bay", "does it matter where I put a part", "do I lose the bay when I hang a part there"] },
    { id: "taken-bay", q: "Do I get back a bay that he has taken?", a: `No. It stays shut until the match is over, even when his ${card("boat")} is gone. In the next fight it is open again.`, also: ["how long does a taken bay stay shut", "is that bay still shut in the next fight", "can I free a bay he boarded"] },
  ],
  "t:fuel": [
    { id: "fuel-turns", q: "How many turns can my Fighters stay out?", a: `${capital(word(FUEL))}, and the turn you launch them is the first. If they are still out when the ${TH[FUEL]!} one ends, they are lost for this fight.`, also: ["what does Fuel 3 mean", "when do my planes run out of fuel", "does the launch turn use up fuel"] },
  ],
  "t:with-a-foe": [
    { id: "foe-again", q: "Why didn't my ship go after the same enemy again?", a: "It sets out again by itself as each turn begins, but only if it can get there in one turn. After a turn of ×2 it rests: it goes along and does nothing.", also: ["do I have to send my ships again every turn", "my ship stopped attacking", "why are my fighters idle"] },
  ],
  "t:full-side": [
    { id: "full-side-mixed", q: "Does a Close Gun count toward a full side?", a: `Yes. Any three loaded guns on one side are a full side, and each of them brings ${RULES.full} more. An empty gun does not count.`, also: ["do different guns make a full side", "do I need three of the same gun", "does Close Gun get the bonus for a full side"] },
  ],
  "t:rubble": [
    { id: "strike-from-rubble", q: "Can a ship of mine hide in rubble and still hit?", a: "Yes. In rubble it works on a foe beside it as anywhere else, and no shot or torpedo reaches it there.", also: ["can my ships attack from inside rubble", "do ships in rubble stop fighting"] },
  ],
  "t:hull": [
    { id: "hull-next", q: "Do I start the next fight with full hull?", a: `No. What she has lost is still missing in the next fight, but on Regular a small fight that is won mends ${REGULAR.mended}. Cover mends ${QUIET.mend.hull}, and a Foundry ${YARD.plates.hull} for each steel.`, also: ["how do I heal my ship", "does my hull come back after a fight", "why am I still damaged"] },
  ],

  // ---- her cards ---------------------------------------------------------------------------------------------------------
  "c:fighters": [
    { id: "fighters-home", q: "Can my Fighters come home and fight in the same turn?", a: "Yes. Send them to an open bay and they are in your hand at once, with full fuel, for no order. One order sends them out again, and they strike when the turn ends.", also: ["how do I refuel my fighters", "does it cost an order to bring a ship home", "can I land and launch again at once"] },
    { id: "fighters-shield", q: "Can my Fighters take a shot for me?", a: `Yes, from a small foe: its shot hits the first ship in the way, and ${card("fighters")} are lost with it. A captain's guns shoot past them, all but a ${card("close")}. A ${card("corvette")} in the way stops those shots as well.`, also: ["can a small ship stand in front and block", "how do I shield my ship", "do planes block bullets"] },
    { id: "fighters-meet", q: "If my Fighters and his Fighters go for each other, who is lost?", a: "Both, for neither is first. If his are busy with her or with another ship of yours, only his are lost.", also: ["do my Fighters shoot first", "do both flights die", "who wins when two flights fight"] },
  ],
  "c:bombers": [
    { id: "bombers-every-turn", q: "How can I make my Bombers hit every turn?", a: `Keep a ${card("tender")} within ${word(num("tender", "mends"))} spaces of them: it loads them whenever a turn ends. ${card("bombers2")} need none while they are within ${word(num("bombers2", "beside"))} spaces of her.`, also: ["how do I reload Bombers faster", "do Bombers have to come home every time", "what recharges my Bombers"] },
    { id: "bombers-with-again", q: "Do Bombers hit twice with Again?", a: `No. ${card("bombers")} carry one load, so they hit once, for ${num("bombers", "hits")}. A ${card("tender")} beside them loads them only when the turn ends.`, also: ["does Again double my Bombers", "can Bombers drop two bombs in one turn", "does a Repair Ship let Bombers hit twice in a turn"] },
  ],
  "c:drones": [
    { id: "drones-places", q: "Do Drones take up two of my five places?", a: "Yes. Each of the two flights takes a place. With only one place free they wait in their bay until there are two.", also: ["do Drones count as one ship or two", "can I launch Drones with four ships out", "why won't my Drones leave the bay"] },
  ],
  "c:lead": [
    { id: "lead-counts-idle", q: "Does a ship that does no damage count for Lead Flight?", a: `Yes. It counts every other ship of yours on the same foe, wherever on him that one lies, whether it hits or not. Empty ${card("bombers")}, a ${card("tender")} or a ship that rests add 1 each.`, also: ["do empty Bombers count for Lead Flight", "does a Repair Ship help Lead Flight", "does a resting ship still add to Lead Flight"] },
  ],
  "c:guard": [
    { id: "guard-before-armor", q: "Is my Guard Flight used up by a small hit that armor would have stopped anyway?", a: "Yes. It stops the first hit of the turn before any armor counts, even a hit of 1. You do not choose which hit that is.", also: ["does Guard Flight stop the hit before armor", "can I choose which hit Guard Flight stops", "does a 1 damage hit waste my Guard Flight"] },
  ],
  "c:scramble": [
    { id: "scramble-order", q: "Which two flights does Scramble bring?", a: `The first two it finds, in this order: ${listed(FLIGHTS.map(card))}. It looks among the cards still to draw, and among the used ones only when too few are there.`, also: ["can I choose the flights Scramble gives me", "is Scramble random", "does Scramble take flights from the used pile"] },
  ],
  "c:again": [
    { id: "again-and-twice", q: "If a ship already works twice and I play Again, does it work three times?", a: `No. A ship works twice in a turn at most. When you play ${card("again")}, the order you gave for that ship comes back to you.`, also: ["does Again stack with working twice", "can a ship work three times in one turn", "do I waste my order if I play Again after works twice"] },
  ],
  "c:corvette": [
    { id: "corvette-pulls", q: "Why do my Fighters hit his Corvette and not him?", a: `Because a ${card("corvette2")} of his lies next to them: whoever of yours lies beside that one can hit nothing else. A plain ${card("corvette")} pulls nobody off him.`, also: ["his Corvette pulls my Fighters off him", "I sent them to his stern and they hit something else", "why does my ship attack the wrong one"] },
    { id: "corvette-mends", q: "Does a damaged Corvette mend by itself?", a: `No. It keeps the damage as long as it is out. It is whole again when you bring it aboard by an open bay, or when a turn ends with a ${card("tender")} within ${word(num("tender", "mends"))} spaces of it.`, also: ["my ship says hull 1 of 2, does it heal", "how do I repair a small ship", "are my ships whole again next turn like theirs"] },
  ],
  "c:tug": [
    { id: "push-under-her", q: "Can I push a foe in front of her so she crushes it?", a: "Yes. She goes after the push, and what still lies in her way is crushed. A small foe can still move first, but each space it was pushed is one less that it goes.", also: ["can a Pusher shove something under my ship", "can a foe I pushed still get out of the way", "how do I run over a Gunship"] },
    { id: "hits-before-push", q: "Does my Pusher shove a foe away before my other ships hit it?", a: `No. All your ships hit first, and then the ${card("tug")} pushes. Your ships that are with that foe go after it.`, also: ["do my ships lose the foe when I push it", "do ships push first or hit first", "do my Corvettes follow a foe that is pushed"] },
  ],
  "c:boat": [
    { id: "taken-ship", q: "Does a ship I took with a Boarding Pod fight for me?", a: `No. It is out of the fight. For the first one you take in a fight you get ${TAKEN.steel} steel when you have won, and for the others nothing. If the captain gets away, you get nothing at all.`, also: ["my Pod took a ship, where is it now", "where did the Gunship go that I captured", "do I keep a ship I took for the next fight", "do I still get the steel for it if he gets away"] },
    { id: "pod-boards", q: "Does a Gunship still shoot while my Pod boards it?", a: "Yes, in the first turn it goes and fires as before. In the second it is taken before it can fire.", also: ["what does boards 1 of 2 mean", "is a ship I am boarding harmless"] },
    { id: "pod-in-one-turn", q: "Can a Boarding Pod take a ship in one turn?", a: `Yes. A ${card("boat")} that works twice counts that as ${word(num("boat", "boards"))} turns beside the ship, and takes it. ${card("again")} does that, and so does ${orders(RULES.twice)} for the Pod alone.`, also: ["does Again speed up my Boarding Pod", "does a Pod that works twice count as two turns", "can I capture a ship faster"] },
    { id: "pod-any-ship-of-his", q: "Which of a captain's small ships can my Boarding Pod take?", a: `All of them, from his ${card("fighters")} to his ${card("frigate")}. Only small foes have a size, and his ships have none.`, also: ["can my Pod capture his Frigate", "what size are his Corvettes", "can I steal a captain's ships"] },
  ],
  "c:frigate": [
    { id: "held-still-shoots", q: "Can a foe that cannot move still shoot me?", a: "Yes. It only stays where it is. It still turns toward her and fires.", also: ["does a Frigate stop a foe from firing", "is a held foe harmless", "does held mean stunned"] },
  ],
  "c:tender": [
    { id: "tender-last-fuel", q: "Can a Repair Ship save a flight that is on its last fuel?", a: `Yes. A flight that lies within ${word(num("tender", "mends"))} spaces of a ${card("tender")} when the turn ends burns no fuel, so it is not lost. Its fuel does not go up again, it only stays as it is.`, also: ["does a Repair Ship refuel in time", "do flights lose fuel next to a Repair Ship", "can I keep Fighters out forever"] },
  ],
  "c:torpedo": [
    { id: "torpedo-when", q: "How many turns does a Torpedo need to get there?", a: `One to leave its bay, and then it lies right beside her. From the next turn on it runs ${word(num("torpedo", "run"))} spaces every time a turn ends.`, also: ["when does my torpedo hit", "does a torpedo run in the turn I lay it", "why is my torpedo still beside my ship"] },
    { id: "torpedo-shot-down", q: "Can he shoot my Torpedo down?", a: `Yes. ${card("fighters")} that he sends to it take it out before it runs. A loaded gun of his shoots it down when he has ordered Fire and it lies within ${word(RULES.reach)} spaces before that bay.`, also: ["why is my torpedo gone", "what destroyed my torpedo before it hit", "how do I get a torpedo past his guns"] },
    { id: "torpedo-after-swing", q: "If she swings this turn, which way does the torpedo in my bay go?", a: "The way that bay faces after the swing. She swings first, and her bays open at the very end of the turn.", also: ["does a torpedo leave before or after I turn", "do torpedoes turn with my ship", "where does my torpedo go when I swing"] },
    { id: "torpedoes-pass", q: "Can my torpedoes run into each other?", a: "No. Your torpedoes fly past one another, so two in the same line both get there.", also: ["do my own torpedoes hit each other", "can I send two torpedoes down the same line", "does one torpedo block the next"] },
  ],
  "c:slow": [
    { id: "big-hit-loaded-bay", q: "If a Slow Torpedo hits a bay with something in it, does the rest go into his hull?", a: `No. What lies in that bay takes the whole hit, and his hull loses nothing. Only when he has ${part("bunkers")} does the hit cost him hull as well.`, also: ["is a big hit wasted on a loaded bay", "does extra damage go through a bay", "why did my 8 damage take no hull"] },
  ],
  "c:mine": [
    { id: "own-mines", q: "Do my own Mines hurt my ships?", a: "No. Your Mines go off only under foes, and your small ships pass over them. When she comes over one herself, it is gone and costs her nothing.", also: ["what happens if I sail over my own mine", "can my Corvette set off my mine", "does my mine blow up under me"] },
  ],
  "c:gun": [
    { id: "gun-when", q: "Do my guns fire before or after my ship moves?", a: "Both. Once you have pressed Fire, each loaded gun goes off at the first foe before its bay: where she lies now, after her swing, or after any space she goes. Small foes have moved by then.", also: ["I pressed Fire and nothing happened", "when do my guns shoot", "will I still be beside him when they fire", "if I fire in the turn she swings, do my guns shoot before or after the swing", "which side do I hit when I turn and fire", "can I turn and shoot in the same turn"] },
    { id: "gun-beside-ship", q: "If I lay a ship next to my Gun and fire this turn, does the Gun still hit for 5?", a: `No. Her guns fire before her bays open, so the ship still lies there and the ${card("gun")} brings ${GUN}. ${card("fighters")} leave their bay at once, and with them it stays ${ALONE}.`, also: ["does a ship leave the bay before my guns fire", "why did my Gun go from 5 to 3", "do my bays empty before I shoot", "does a ship in the next bay make my gun weaker"] },
    { id: "gun-beside-empty-gun", q: "Does my Gun still hit for 5 if there is an empty gun on that side?", a: `Yes. An empty gun counts as nothing, so the ${card("gun")} still brings ${ALONE}. A loaded gun, a ship or a torpedo in another bay of that side makes it ${GUN}.`, also: ["does an empty gun count as something in the bay", "does a fired gun take away the 2 extra", "why does my Gun show 5 with another gun next to it", "my gun got weaker when I laid another one"] },
    { id: "behind-her", q: "Can my guns hit an enemy behind my ship?", a: "No, they point only out to her sides. But when she swings, whoever was behind her lies at her side, before them. Until then, send a ship there.", also: ["can my guns shoot backwards", "he is at my stern and I have nothing", "my cards only point sideways", "what can hit an enemy behind my ship"] },
    { id: "gun-torpedo", q: "Can a gun stop a torpedo?", a: "Yes, one that is still on its way when the guns fire. The torpedoes run first, and then a gun told to fire shoots the first thing that lies before its bay.", also: ["can my guns shoot down torpedoes", "do guns hit torpedoes"] },
  ],
  "c:spread": [
    { id: "spread-and-armor", q: "Does armor take something off every torpedo of a Spread?", a: `No. Armor counts once for all that hits a side in a turn. ${card("spread")} brings ${SPREAD} when all three hit, and past the ${SIDE} on his long side ${past(SPREAD)} get through.`, also: ["is Spread three hits or one hit of 6", "is Spread useless against armor", "does 2 damage get through armor 2"] },
  ],
  "c:long": [
    { id: "long-gun-and-armor", q: "Does a Long Gun shoot through armor?", a: `No. Armor takes its ${SIDE} off a ${card("long")} too, and of ${num("long", "brings")} it leaves ${LONG_GUN}. If something lies in that bay, its hull comes off as well before the rest goes into his: ${behind(1)} behind a ${card("gun")}, ${behind(num("corvette", "hull"))} behind a ${card("corvette")}.`, also: ["does Long Gun ignore armor", "what does \"on through what it breaks\" mean on a captain", "does Long Gun pierce shields"] },
  ],
  "c:close": [
    { id: "close-gun-once", q: "If my Close Gun shoots down a torpedo, can it still hit a ship that turn?", a: "No. It shoots once a turn, at the first thing that comes near enough. When that was a torpedo, a second one gets through and no ship is hit.", also: ["how many times does a Close Gun shoot in a turn", "does Close Gun stop two torpedoes", "can Close Gun block and shoot in the same turn"] },
  ],
  "c:hold": [
    { id: "fire-after-hold", q: "Do my guns fire by themselves the turn after Hold Fire?", a: `No. You still have to press Fire that turn, for one order. ${card("hold")} only lets your guns reach ${word(num("hold", "reach"))} spaces then and bring ${num("hold", "adds")} more.`, also: ["do I still have to press Fire after Hold Fire", "does Hold Fire shoot next turn", "what does Hold Fire do next turn"] },
  ],
  "c:roll": [
    { id: "roll-and-pod", q: "Does Barrel Roll save a bay that a Boarding Pod holds?", a: `Yes. The ${card("boat")} stays at her side and has to begin again, at the bay that comes round to it. The bay it held is open again on the other side.`, also: ["how do I keep a Boarding Pod from taking my bay", "can I roll away from a Boarding Pod", "what does Barrel Roll do to a shut bay"] },
  ],
  "c:hauler": [
    { id: "hauler-ship", q: "Can a ship still attack in the turn a Hauler takes it along?", a: `Yes. It works from where the Hauler sets it down, and a ${card("frigate")} set down at his side hits him that turn and stays with him. You cannot send that ship on in the same turn.`, also: ["does a ship work after the Hauler moved it", "can the Hauler carry my Frigate to him", "why can I not send the ship the Hauler took along"] },
    { id: "hauler-mine", q: "Can a Hauler lay my Mine again where he is about to go?", a: `Yes. Set it down on a space that his way for this turn covers, and it costs him ${num("mine", "hits")} hull, past any armor.`, also: ["what do I do with a Mine he went around", "can I move a Mine that is out", "does a Mine still work after the Hauler moved it"] },
    { id: "hauler-back", q: "Can I still change where a Hauler took something?", a: "Yes, until you end the turn. Send the Hauler again, and what it had taken along lies where it was before.", also: ["I set it down in the wrong place", "how do I put back what the Hauler took", "can I send a Hauler twice in a turn"] },
    { id: "hauler-theirs", q: "What happens to a torpedo of his that my Hauler+ takes?", a: `It is yours and flies the other way, from where you set it down. It hits him like any ${card("torpedo")} of yours.`, also: ["can I send his torpedo back at him", "can the Hauler stop a torpedo", "what does Hauler+ do with a mine of his"] },
  ],
  "c:burglar": [
    { id: "burglar-when", q: "Can a Burglar stop a gun that is about to hit me?", a: `Yes. It steals before anybody shoots, so what it took does nothing in that turn: no gun fires, no torpedo leaves that bay. A ${card("close")} in the bay it goes to, or close beside it, hits the Burglar first.`, also: ["does the Burglar steal before he fires", "is a stolen gun gone before it shoots", "Burglar against a Close Gun", "when does the Burglar steal"] },
    { id: "burglar-keep", q: "Do I keep what my Burglar stole for the rest of the run?", a: `No, for this fight. It lies in your hand next turn, and from then on it is in your pile and your deck like any card of yours. He has it no more in this fight. After the fight your deck is what it was.`, also: ["does a stolen card go into my deck", "does he get his gun back", "what happens to the card the Burglar took", "stolen card after the fight"] },
    { id: "burglar-small-foes", q: "What does a Burglar steal from a small foe?", a: `The shot it has aimed, as a card: the ${card("torpedo")} of a ${foe("torpedoBoat")}, the ${card("gun")} of a ${foe("gunboat")} or a ${foe("chaser")}, the ${card("long")} of a ${foe("monitor")}, the ${card("mine")} of a ${foe("minelayer")}, ${card("fighters")} from a ${foe("carrier")}, the ${card("boat")} of a ${foe("boarder")}. A foe that has not aimed has nothing to steal.`, also: ["why can I not send my Burglar to that ship", "can the Burglar rob a Gunship", "Burglar in a fight without a captain", "it aims at nobody this turn"] },
  ],
  "c:loose": [
    { id: "loose-needs-fire", q: "My loose gun lies beside him. Why does it not hit him?", a: `It waits for Fire, like a gun in a bay. One order for Fire sets off every loaded gun, in the bays and out there, and then one order loads each again. Only a ${card("close")} goes off by itself.`, also: ["Loose Cannon does nothing", "my Loose Cannon does not shoot", "how do I fire a gun that is out as a ship", "do I need Fire for Loose Cannon"] },
    { id: "loose-lost", q: "If my loose gun is destroyed, is the gun gone for good?", a: `No, for this fight only. Then its card is in your deck again. ${card("loose")} itself is in the pile and comes round again in this fight.`, also: ["do I lose my Gun with Loose Cannon", "what happens when a loose gun is sunk", "does Loose Cannon use up the gun"] },
  ],
  "c:jettison": [
    { id: "jettison-back", q: "Do the cards I throw out with Jettison come back?", a: `Yes. They go to the used pile, like a card you have laid, and come round again in the same fight. Only what a part has put into your hand is gone.`, also: ["does Jettison lose my cards for good", "where do the cards go that I throw overboard", "is my hand empty after Jettison"] },
    { id: "jettison-ships", q: "Can my ships still act in the turn I play Jettison?", a: `Yes. ${card("jettison")} takes all ${word(RULES.orders)} orders of a turn, so nothing that costs one goes with it. Ships that are out cost none: send them before or after it.`, also: ["why can't I play Jettison after another order", "why is Jettison grey", "can I fire and play Jettison in the same turn"] },
  ],
  "c:hitrun": [
    { id: "hitrun-once", q: "Do my ships strike twice with Hit and Run?", a: `No, each works once a turn: now, and not when the turn ends. What you win is that they strike first and go twice. With ${card("again")} they work now and once more when the turn ends.`, also: ["does Hit and Run make my ships hit again", "do my ships work again at the end of the turn", "Hit and Run with Again", "why does my ship do nothing after Hit and Run"] },
    { id: "hitrun-idle", q: "What happens to a ship that had nobody to strike when I laid Hit and Run?", a: `It goes where you send it and works when the turn ends, as always. Only the ships that struck have done their work.`, also: ["can a ship strike after Hit and Run", "one of my ships was too far away for Hit and Run", "which ships work with Hit and Run"] },
  ],
  "c:wait": [
    { id: "wait-strike-back", q: "Do ships that wait strike back?", a: "No. Whoever you send at them hits them and is not hit, his guns stay silent, and a flight that waits in her way is crushed. What you break now does nothing next turn.", also: ["can I attack his ships safely after Wait for It", "do his guns fire while they wait", "can a flight dodge while it waits", "what do I do in the turn of Wait for It"] },
    { id: "wait-great", q: "Does his great ship wait too with Wait for It?", a: `No. He goes and swings as he has ordered, and he can still ram you. A mine still hits whoever comes over it, and a ${card("grapple")} that is at her hangs on.`, also: ["what does not wait with Wait for It", "can he ram me after Wait for It", "do mines wait", "does Wait for It stop the captain"] },
    { id: "wait-again", q: "Can I lay another Wait for It when they do everything twice?", a: "Yes. Then they wait that turn instead, and the turn after it they do everything twice. While they wait already you cannot lay one.", also: ["can I play two Wait for It in a row", "how do I stop the double turn", "is Wait for It once a fight for each card"] },
  ],
  "c:seam": [
    { id: "seam-one-turn-off", q: "With No Time to Weld+, does it stay open if I miss a turn?", a: `No. ${card("seam2")} keeps open only what you hit again in every turn. After one turn without a hit a small ship is whole, and so is his armor on that side.`, also: ["how long does No Time to Weld+ last", "when does his armor come back after No Time to Weld", "do I have to hit the same ship every turn"] },
  ],
  "c:ball": [
    { id: "ball-when", q: "Where does a foe have to be for the Wrecking Ball to hit it?", a: `In the quarter her bow swings through, up to ${word(num("ball", "far"))} spaces past her bow, when everybody has gone. A foe that lies there now and goes on is missed, and one that comes in is hit. The board shows the quarter as soon as you point at a swing.`, also: ["why did the Wrecking Ball miss", "how far does the Wrecking Ball reach", "does the Wrecking Ball hit before he moves"] },
    { id: "ball-bow", q: "Can I still launch torpedoes with a Wrecking Ball at her bow?", a: "Out of her bays, as always. Not from her bow: the ball hangs there until the fight is over.", also: ["can I take the Wrecking Ball down again", "does the Wrecking Ball block the tube"] },
    { id: "ball-mine", q: "Does the Wrecking Ball hit my own ships?", a: "No. It passes over them and strikes only foes and his ships.", also: ["is the Wrecking Ball dangerous for my Fighters", "friendly fire with the Wrecking Ball"] },
  ],
  "c:side": [
    { id: "under-sidestep", q: "Can a foe slip out from under a Sidestep?", a: `No. A small one that lies right beside her on that side when you lay the card stays there and is crushed. One that lies farther off goes where it meant to go. A ${foe("breaker")} is too large, and she shoves it aside.`, also: ["does Sidestep always crush what is beside her", "can fighters dodge Sidestep", "what does Sidestep do to a Breaker"] },
    { id: "sidestep-great", q: "What happens if the captain's ship lies where Sidestep would take her?", a: `She stops beside him, and it costs him nothing. With ${card("side2")} he is pushed along, ${word(num("side2", "pushes"))} hull a space and past any armor. That is no ram: she does not lie still after it.`, also: ["does Sidestep ram him", "can I push the captain with Sidestep", "does Sidestep hurt a great ship"] },
  ],
  "c:grapple": [
    { id: "grapple-off", q: "How do I get rid of the Grapple on my ship?", a: `Send a ship that hits to the ${card("grapple")}: one hit breaks it, and she goes ahead that same turn. Left alone, it lets go after ${word(num("grapple", "turns"))} turns.`, also: ["held by the Grapple, what now", "why can't my ship move", "what can break the hook on me", "if I break his Grapple, do I still move this turn"] },
    { id: "swing-waits", q: "What happens to the swing I ordered when he grapples me?", a: `It waits as long as the ${card("grapple")} holds her. In the turn in which you break it she goes ahead, and she swings the turn after.`, also: ["do I swing at once when the Grapple is gone", "is my swing lost when he holds me"] },
    { id: "held-captain", q: "If I Grapple him, can he still swing and shoot?", a: `He can shoot, but he cannot swing. A swing he has ordered waits until the ${card("grapple")} is gone, and his guns, torpedoes and small ships work as always.`, also: ["does Grapple stop his guns", "what can he do while he is held", "does being held stop everything"] },
    { id: "grapple-after-grapple", q: "Can I keep him held for the whole fight with one Grapple after another?", a: `No. You cannot lay a second ${card("grapple")} on him while the first one hangs there, and a new one holds only from the next turn. So one turn in ${word(num("grapple", "turns") + 1)} he is free.`, also: ["can I grapple him forever", "can I play a second Grapple while the first still holds", "can I stunlock a captain"] },
  ],
  "c:call": [
    { id: "called-ships", q: "If I am right with Called It, does he do nothing at all that turn?", a: `No. His ships that are out go on, for they cost him no order, and so do torpedoes on their way. But he lays no card, loads no gun and does not fire.`, also: ["do his ships still strike after Called It", "what does no orders mean for the captain", "is he safe to pass when Called It was right"] },
    { id: "called-how-long", q: "What happens to Called It if he does not swing next turn?", a: `It stands until he does, however long that is. A second ${card("call")} takes the place of the first, so you can still change sides. A swing with his ${part("bowTugs")} counts too, and takes what orders he has left.`, also: ["how long does Called It last", "what if he goes straight on after Called It", "can I change the side I named", "can I play two Called It"] },
  ],
  "c:ahead": [
    { id: "sudden-way", q: "If I play Full Burn or Swing Now, can foes still get out of my way?", a: "Small foes can: they see it at once and choose again where they go. A captain's ships cannot choose again, for he gives his orders before you give yours.", also: ["do foes dodge when I speed up", "can I surprise a foe and crush it", "do they see Swing Now coming"] },
  ],
  "c:seal": [
    { id: "fire-while-sealed", q: "Can I still fire while my bays are sealed?", a: `Yes. Her loaded guns fire out of sealed bays as always. Only what would leave its bay stays in, ${card("fighters")} too, and goes out when the next turn ends.`, also: ["does Seal the Bays stop my guns", "can I shoot with sealed bays", "does Seal the Bays lock my guns too"] },
  ],
  "c:jammed": [
    { id: "jammed-from", q: "Where did this Jammed card come from?", a: "From a fight that brought her from more than half her hull down to half or less: that puts one in your deck. It happens again only once she has been mended above half.", also: ["why do I have a card with an X", "what puts Jammed cards in my deck", "I never took this card", "why did I get a Jammed card", "how do I keep Jammed cards out of my deck", "do I get a Jammed card in every fight while I'm low on hull"] },
    { id: "jammed-and-foundry", q: "Can I get rid of a Jammed card without going to Cover?", a: `Yes. A Foundry strikes it out of your deck like any other card, for ${YARD.strike} steel and ${YARD.more} more each time after that. It never goes away by itself.`, also: ["can the Foundry take out a Jammed card", "does the Jammed card go away by itself"] },
  ],

  // ---- her parts ---------------------------------------------------------------------------------------------------------
  "r:telegraph": [
    { id: "throttle-stays", q: "Does my speed stay the same next turn after I use the Throttle?", a: "Yes. She keeps the new speed until you change it again, for the rest of the fight.", also: ["does Throttle last one turn", "does she go back to two spaces by herself", "do I have to use Throttle every turn"] },
  ],
  "r:bunkers": [
    { id: "tanks-and-fuel", q: "Do Long Tanks make my flights' fuel last longer?", a: `No. With ${part("bunkers")} every ship goes ${word(PARTS.bunkers.go)} spaces further in a turn, and its fuel stays the same. ${part("patrol")} is the part that gives flights ${PARTS.patrol.fuel} more fuel.`, also: ["do Long Tanks give more fuel", "can Fighters stay out longer with Long Tanks", "which part gives me fuel"] },
  ],
  "r:rail": [
    { id: "guard-and-boarder", q: "Does Deck Guard get rid of Boarders by itself?", a: `No. It brings ${PARTS.rail.hits} a turn, a ${foe("boarder")} takes ${FOES["boarder"]!.size} in one turn to break, and the next turn it is whole again. But with ${part("rail")} it holds no bay shut and hits nothing.`, also: ["will Deck Guard kill a Boarder if I wait", "why is the Boarder still there when I have Deck Guard"] },
    { id: "deck-guard-and-grapple", q: "Does the Deck Guard break a Grapple that hangs on me?", a: `No. The ${part("rail")} hits small foes and his small ships beside her, and a ${card("grapple")} is neither. One hit from a ship you send to it breaks it.`, also: ["does Deck Guard free me from a Grapple", "what gets a Grapple off my ship", "does Deck Guard hit the Grapple"] },
  ],
  "r:escort": [
    { id: "escort-counts", q: "Does the Frigate from Standing Escort take up one of my five places?", a: `Yes. It is one of the ${word(OUT)} that can be out. If it is lost, a new one is out when the next fight begins.`, also: ["do ships from my parts count toward the five", "if that Frigate is lost, is it back in the next fight", "does Standing Patrol leave less room for my own ships"] },
  ],

  // ---- small foes --------------------------------------------------------------------------------------------------------
  "e:flight": [
    { id: "flight-and-rubble", q: "Can Flights hit a ship I hid in the rubble?", a: `No. A ${foe("flight")} goes for the nearest ship of yours that is not in rubble. When there is none, it hits a bay.`, also: ["is my Corvette safe from Flights in the ice", "what do Flights attack when all my ships are in rubble"] },
  ],
  "e:torpedoBoat": [
    { id: "torpedo-stop", q: "How do I stop a torpedo that is coming at me?", a: `Send ${card("fighters")} to it: they take it out before it runs. Any ship of yours in its way takes the hit for her, and on rubble it breaks up.`, also: ["what can I do against a torpedo", "can a ship in the way stop a torpedo", "how do I shoot down a torpedo"] },
    { id: "launcher-broken", q: "If I break a Launcher, does its torpedo still come?", a: `Yes. A torpedo that is out runs on, ${word(RULES.run)} spaces a turn, even when the ${foe("torpedoBoat")} is gone.`, also: ["does the torpedo disappear when the ship that sent it is dead", "I killed the Launcher and still got hit"] },
  ],
  "e:monitor": [
    { id: "railgun-broken", q: "If I break the Railgun before its shot lands, is the shot gone?", a: "Yes, even in the very turn in which it is due, if your ships or torpedoes break it. Your guns go off only after that shot.", also: ["if I break the Railgun on the turn it fires, does it still hit me", "is the Railgun's shot gone when the Railgun is gone", "can my guns stop the Railgun before it shoots"] },
  ],
  "e:boarder": [
    { id: "boarder-bay", q: "Which of my bays does a Boarder go for?", a: "An empty one, as long as it can reach one that turn. It goes to a bay with something in it only when every bay in its reach is full.", also: ["how do I keep a Boarder off my bay", "does a Boarder go to an empty bay or a full one"] },
    { id: "boarder-gun", q: "Can I shoot a Boarder with the gun in the bay it is holding?", a: "No. It hits that bay before your guns go off, and the gun in it is lost. Your guns can hit it in the turn in which it comes, if you have ordered Fire.", also: ["does a gun still fire when its bay is held shut", "can a loaded gun hit the ship right in front of it"] },
  ],
  "e:half": [
    { id: "hold-the-back", q: "Can I hold his back half so that it doesn't ram me?", a: `Yes. While a ${card("frigate")} or a ${card("grapple")} holds it, it does not run, and then it needs ${word(RUNS)} turns again to come. A ${card("grapple")} holds it from the next turn on: laid in the turn in which it runs, it comes too late. Once his front is gone, only a ${card("grapple")} holds it.`, also: ["does a Grapple stop the half that rams", "can a Frigate stop his back half", "how do I stop the back of The Halves"] },
  ],

  // ---- who holds the end of an act ---------------------------------------------------------------------------------------
  "w:match.coldstart": [
    { id: "wakes-sooner", q: "Does hitting Cold Start wake him up sooner?", a: `No. One bay wakes every turn, the last one in turn ${word(SLEEPS.until)}, whatever you do to him. Until then each side of him has ${SLEEPS.armor} more armor, and then all of that goes at once.`, also: ["can I keep him asleep", "should I leave him alone while he sleeps", "does his armor come off bit by bit as he wakes"] },
  ],
  "w:match.rake": [
    { id: "both-arms", q: "What happens if I break off both of The Rake's arms?", a: "Then he can swing to either side again. But he has no arm left that crushes your small ships or takes hull from her.", also: ["can he still turn with no arms", "should I break the second arm too"] },
  ],
  "w:match.halves": [
    { id: "front-first", q: "What happens if I break the front half of The Halves first?", a: "His back goes on alone. It has no bays and gives no orders, it only rams, and you have won when its hull is gone too.", also: ["which half should I beat first", "does his back half still shoot when the front is gone", "do I have to beat both halves"] },
  ],
  "w:match.onecable": [
    { id: "cut-the-cable", q: "Can I cut the cable between us?", a: "No. Nothing cuts it and no distance ends it. It holds until one of you is beaten.", also: ["how do I get off the cable", "can I shoot the cable", "does the cable end if I get far enough away"] },
  ],
  "w:match.fall": [
    { id: "fall-to-him", q: "If I fall all the way to him, do I ram him?", a: `No. The fall stops when she lies right beside him, and it costs no hull. She rams him only when her bow meets him on the ${word(RULES.ahead)} spaces she goes by herself.`, also: ["does it hurt me when I fall into him", "what happens when I get pulled right up to him in Free Fall", "do I take damage when I reach him"] },
  ],
  "w:match.shuts": [
    { id: "ice-and-his-shots", q: "Does his ice stop his own shots too?", a: "Yes. It is rubble like any other, so his shots and torpedoes end there as yours do. His flights go over it.", also: ["can he shoot me through the ice wall", "am I safe behind his ice", "do his torpedoes get through the ice"] },
  ],
  "w:match.other": [
    { id: "other-and-foundry", q: "Does The Other One also get what I didn't buy at the Foundry?", a: "No. What you leave at a Foundry he never gets. What he carries comes from what you left lying elsewhere: cards after a fight, a captain's part, and what you saw in a wreck.", also: ["which cards does the last boss get from me", "does he get every card I skip", "should I take cards so that he doesn't get them"] },
    { id: "other-and-old-parts", q: "If I swap out a part, does the last boss get it?", a: `Yes. The part that comes off stays behind, and ${captain("match.other")} has every part you left in this run. Only when he comes as ${way("match.shuts")} or ${way("match.fall")} does he bring his own parts and nothing of yours.`, also: ["where does my old part go when I replace it", "does The Other One get parts I had"] },
  ],
  "w:match.otherLost": [
    { id: "last-lost-ship", q: "Why does the last boss have the deck from my last run?", a: `The game keeps the last ship you lost, and ${captain("match.otherLost")} can come with its deck and its parts. Nothing else goes over from one run into the next.`, also: ["does anything carry over from a run I lost", "is he always like that", "how do I get rid of my old ship as the boss"] },
  ],

  // ---- between the fights ------------------------------------------------------------------------------------------------
  "u:play": [
    { id: "map-turn", q: "Can I change where I'm going on the map?", a: `Yes, to another stop that a way leads to, for ${TURNED.hull} hull, but never back. What you choose for nothing is always the stop after the next one.`, also: ["why do I have to pick two stops", "I chose the wrong stop", "can I turn back on the map", "why does it cost hull to go to that stop"] },
  ],
  "u:stop-fight": [
    { id: "still-there", q: "The fight ended and one of them was still there. Did I win?", a: `Yes. Once no foe as large as a ${foe("gunboat")} is left the small ones break off a turn later, and after turn ${word(RULES.long)} everybody does. It counts as won, with the same steel and the same choice of cards.`, also: ["why did the enemies leave", "do I still get the reward if they get away", "do I have to destroy all of them"] },
    { id: "next-ones-early", q: "If I break them all early, do the next ones come sooner?", a: "Yes. When nobody is left, the next one comes as that turn ends. Those after it come when they are due.", also: ["do I get a free turn when nobody is left", "why did the next wave come already", "should I leave one alive until I am ready"] },
  ],
  "u:stop-captain": [
    { id: "got-away", q: "If a captain gets away, do I have to fight him again?", a: "No. The run goes on, and he does not come back in it. You only miss the card and the part he would have left you.", also: ["does he come back later in the run", "is it bad if he escapes", "do I lose the run if he gets away"] },
    { id: "captain-of-act-one", q: "Why is a captain from the first act here in the second?", a: "Because you have not met him yet in this run, and nobody you have met comes back. In the later act he has one part more and other cards.", also: ["will I meet the same captain again", "is he stronger when he shows up later", "can a captain I beat come back"] },
    { id: "has-his-part", q: "What does he leave me if I already have his part?", a: `The next of his parts that you do not have. When you have them all, his crew comes without asking and mends ${share(CAPTAIN.crew)} of what the match took, on Regular ${share(REGULAR.crew)} of it.`, also: ["can I get the same part twice", "why did I get his crew without choosing", "why was there no part after I beat him"] },
  ],
  "u:stop-wreck": [
    { id: "further-in", q: "If I look further into a wreck, do I pay again to take what I find?", a: `No. The look itself costs ${WRECK.looks[1]} hull, the next one ${WRECK.looks[2]}, and what they show costs nothing more. Only the first thing costs its ${WRECK.looks[0]} hull when you take it.`, also: ["can I take everything in a wreck", "do I lose the first thing if I look further"] },
  ],
  "u:stop-yard": [
    { id: "lose-cards", q: "How do I get rid of cards I don't want?", a: `A Foundry strikes one card out of your deck for ${YARD.strike} steel, and each time after that asks ${YARD.more} more. Cover breaks up a ship for good and mends ${QUIET.strip.hull} hull with it, and at the signal "${SIGNALS["mines"]!.name}" one card goes for nothing.`, also: ["can I lose my guns", "how do I make my deck smaller", "can I throw a card away for good"] },
    { id: "move-a-part", q: "Can I move a part to another bay later?", a: "No. You choose its bay when you get it, and it stays there. A new part hung on that bay sends the old one off for good.", also: ["can I change where my Launch Rail hangs", "can I swap two parts around", "do I lose the old part if I hang a new one on its bay"] },
  ],
  "u:stop-end": [
    { id: "next-act", q: "What do I lose when the next act starts?", a: `Nothing. Your cards, your parts and your steel stay with you. She gets ${share(END.mends)} of the hull she lacks back on Hard, and ${share(REGULAR.mends)} of it on Regular.`, also: ["do I keep my steel for the next act", "am I healed after the boss", "do my cards and parts stay with me in act 2"] },
  ],
  "u:signal-convoy": [
    { id: "follower-and-captain", q: "Does the ship that follows me come into a captain's match too?", a: `Yes. A ${foe("chaser")} is behind her when the next fight begins, and a captain's match is one. Cover or a Foundry before it does not shake it off.`, also: ["what does one more of them already behind her mean", "who is behind me when the next fight begins", "can I get around the follower by going to Cover first"] },
  ],
};
