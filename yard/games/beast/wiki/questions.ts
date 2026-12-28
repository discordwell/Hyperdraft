// The questions a player asks of the Beast that a page's lines leave to be worked out, each with its answer in one line
// (packages/wiki/src/registry.ts `Question`). They stand on the page that answers them, in the game and on the hosted
// wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played or read off the run: test/questions/*.ts hold a proof for each id here, and
//   test/wiki-questions.test.ts plays them all and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, its first sentence names what it is about, and it opens with "Yes." or
//   "No." where every way of asking it can be answered so.
// - Every number and every name is read from the pack (pack.ts).
// - It says what happens, and gives no advice: 2026-12-22, a reader found three lines on these pages that told him how to play.
// - `also` are other ways to say the question, each of which the answer's first word fits too. Nothing shows them.
// - The likeliest question of a page stands first. What a card, a thing or the page itself says is no question.
// - A page of the last act (`e:beast_a3_...`) is held back until a run has come to it (packages/wiki/src/ask.ts `hiddenAct`):
//   no other page's answer names anything of that act.
//
// "Break" is the word of the marks on a thing's line (client/cage.tsx: "3 more Fright to break", "Exact break") and
// "without terrifying it" the owner's (2026-12-21, docs/yard/BRIEF.md 5.73): the pages say Fright, nerve and panic, so a
// question in those words found no page (the hosted ask, 2026-12-22). The rest are the questions of sixty a player might
// ask that the hosted ask refused or answered thinly, or that its page answered wrongly (the same day).

import { bossesOf } from "../../../packages/core/src/index.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { ACT_THREE_THINGS } from "../content/act3/things.ts";
import { TROPHIES } from "../content/relics.ts";
import { THINGS } from "../content/things.ts";
import { unitOf } from "../content/units.ts";
import { EACH } from "../mechanics/cage/foes/captain.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { DREAD_TROPHY } from "../mechanics/cage/ops/dread.ts";
import { GIVEAWAY_TROPHIES } from "../mechanics/cage/ops/giveaway.ts";
import { cageOffer } from "../mechanics/cage/pays.ts";
import { OUT_MOST } from "../mechanics/cage/rules.ts";
import { CAGE_POOL } from "../mechanics/cage/tuning.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { acts, actsNamed, bagFree, bossesBefore, bossHeals, burstShare, cage, cardName, cardPrices, cardSays, cellOf, dare, doorPrice, exampleNerve, face, hardAnAct, hardCard, hardMore, hardNerve, hardPays, hardTrophies, healsAFight, inSomeActs, listedAnd, loud, manyHits, more, numberWord, ownMarkup, readMakes, removal, restHeals, saying, share, trophyPrices, trophySays } from "./pack.ts";

/** A card's page, and a trophy's page and name. */
const c = (k: KindKey): string => `c:${kindId(k)}`;
const r = (k: TrophyKey): string => `r:${trophyId(k)}`;
const trophy = (k: TrophyKey): string => TROPHIES[k].name;
/** "once", "twice", or a number of times. */
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${numberWord(n)} times`);

/** The Fright the example of a thing's line has: any number short of its nerve. */
const SOME_FRIGHT = 10;
/** The least a loud card is for what reads "each Loud of 3 or more". */
const big = cage.bigLoud;
/** Louder! and Make Some Noise! each land a noise this often more, Louder! on its one thing. */
const LOUDER = cardSays("louder", "louder");
const AGAIN = 1;
const UP = cardSays("eleven", "loudUp");
/** What Lights Flicker makes of one Chill. */
const FLICK = cardSays("flicker", "tickNow") / 100;
/** A share in percent before what it is a share of. */
const part = (pct: number): string => (pct === 33 ? "a third" : pct === 50 ? "half" : `${pct}%`);
/** An example's extra push, the Hype Go Viral finds in one, and a thing's Fright as Double Take finds it. */
export const EXTRA = 4;
export const HYPE = 6;
const HAD = 7;
/** What The Seeker's Lamp adds to a thing aimed at. */
const LAMP = { push: trophySays("seekers_lamp", /pushes (\d+) more/), fright: trophySays("seekers_lamp", /frighten (\d+) more/) };
/** What two Deluxe Cages make of a card's bars, in percent. */
const TWO_CAGES = 100 + 2 * cardSays("deluxe_cage", "barsUp");
/** The words that take all his Hype as they count it. */
export const SPENDS = ["cooldown", "premiere"] as const;
/** The push of the Fox Captain, and the forces of a Fox and of a Red Right Hand. */
const CAPTAIN = ACT_THREE_THINGS.captain.push;
const FOX = unitOf("beast_hands")!, RED = unitOf("beast_a2_security")!;
/** What the Grey Man's sign shows after two of his moves. */
const COUNT = 2 * THINGS.grey.counts!;
/** How many bosses each act but the last may end on, one a run. */
const BOSSES = ((): string => {
  const each = [...new Set(game.content.acts.slice(0, -1).map((a) => bossesOf(a).length))];
  if (each.length !== 1) throw new Error("wiki/questions.ts: the first acts have not as many bosses each");
  return numberWord(each[0]!);
})();
/** The most cards a plain fight shows, and what a Hard fight or a boss shows always. */
const MOST = numberWord(cageOffer.span(game, "normal").most);
const ALWAYS = numberWord(cageOffer.span(game, "elite").most);

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  "t:fright": [
    {
      id: "fright-stays",
      q: "Does Fright wear off between turns?",
      a: "No. Fright stays on a thing from turn to turn, so you can take several turns to break it. A few things have a move that takes some off.",
      also: ["Does Fright go away?", "Do I have to break a thing in one turn?", "Does a thing calm down by itself?"],
    },
    {
      id: "ran-in-alone",
      q: "Why did a thing run into the cage when I didn't aim at it?",
      a: "A thing you didn't aim at runs into the cage when other Fright breaks it: a card's Loud, a card that frightens every loose thing, a trophy, or its Chills. A few things run in with another, and each says so on it.",
      also: ["Why did it run in on its own?", "Why did the other one go in the cage?"],
    },
    {
      id: "break-exact",
      q: "How do I break a thing without extra push?",
      a: "Bring its Fright to exactly the number it breaks at. The gate at the end of its Fright lights up while a card is held over it that would land right there.",
      also: [
        "How do I break an enemy without terrifying it?",
        "How do I break a thing without terrifying it?",
        "How do I get an exact break?",
        "What is an exact break?",
        "What does the gate on a thing mean?",
        "How do I catch a thing without scaring it too much?",
        "How do I cage it with no extra push?",
      ],
    },
    {
      id: "break-many",
      q: "What if two things break in the same turn?",
      a: "They share the cage. Their pushes add up, and one door shuts on all of them.",
      also: ["Can I catch more than one thing at once?", "Can two things be in the cage together?", "What happens when several things run into the cage?"],
    },
    {
      id: "nerve-numbers",
      q: "What do the numbers under a thing mean?",
      a: `The first number under a thing is its Fright and the second is where it breaks: at ${SOME_FRIGHT}/${exampleNerve} it takes ${exampleNerve - SOME_FRIGHT} more. The number by the arrow at a wall is its push in the cage.`,
      also: [`What does 0/${exampleNerve} mean?`, "What is the strip under a thing?", "How much Fright does it still need?"],
    },
  ],
  "t:panic": [
    {
      id: "past-nerve",
      q: "Is Fright past what a thing breaks at wasted?",
      a: "No, it is worse than wasted. Each point past it is extra push: the bars need one more until you calm the cage.",
      also: ["What happens if I give a thing too much Fright?", "Is overkill wasted?", "What if I scare it too much?", "What happens when I terrify a thing?", "Why does it push harder than its number?"],
    },
    {
      id: "loud-in-cage",
      q: "Does a loud card frighten what is already in the cage?",
      a: "Yes. Loud lands on everything not shut in, so noise made after a break adds extra push in the cage, and noise made before it adds none.",
      also: ["Does Loud hit things in the cage?", "Why does the thing in my cage push harder?", "Does noise add extra push?", "Should I play loud cards before or after I catch something?"],
    },
  ],
  "t:bag": [
    {
      id: "bag-size",
      q: "How many cards should my deck have?",
      a: `Up to ${bagFree} cards cost you nothing. The last boss counts your deck, and for each card over ${bagFree} each of its hits lands 1 harder.`,
      also: ["Is a big deck bad?", "Can I have too many cards?", `What does 22/${bagFree} on my deck mean?`, `What does ${bagFree + 3} +3 on my deck mean?`, "Does the size of my deck matter?"],
    },
    {
      id: "bag-lower",
      q: "How do I make my deck smaller before the last boss?",
      a: "The Shop takes a card out of your deck for prize money, and skipping a card keeps the deck as it is. Once the last boss has counted your deck, no card takes that off it.",
      also: ["How do I bring the count of my deck down?", "Can I undo the bag check?", "How do I get under the free cards?"],
    },
  ],
  "t:more-fright": [
    {
      id: "hits-count",
      q: "Does a card that frightens a thing three times count as three cards?",
      a: "Each time counts as a card you aim at it. So the more Fright it takes when aimed at, Star Power's Fright and the Hype a thing gives come each time. Its Loud lands once.",
      also: ["Does Over Your Shoulder count twice?", "Does Peekaboo count as three cards?", "Does more Fright when aimed at work on each hit?", "Does Star Power work on every hit of a card?", "What does each time counts as a card you aim at it mean?"],
    },
  ],
  "t:cage": [
    {
      id: "full-but-outside",
      q: "It has enough Fright, why won't it run in?",
      a: "A Fox Shield holds whoever stands right behind him until he runs in himself. Whoever waits outside still makes his moves.",
      also: ["Its bar is full but it stays outside", "I scared it enough and it's not in the cage", "Why is it waiting?", "Its Fright is full and it still hits me", "Why won't it run in when its Fright is full?"],
    },
    {
      id: "cage-holds",
      q: "How many things fit in the cage?",
      a: "There is no limit. All that run in press on the same bars, and one door shuts on them. A thing that won't go in beside others says so on the sign under it.",
      also: ["Can two things be in the cage at once?", "Is there room for more than one thing in the cage?", "Can I shut everything in at once?"],
    },
    {
      id: "cage-by-turn-end",
      q: "Can I leave a thing in the cage until next turn?",
      a: "No. As your turn ends the door shuts on it or it gets out, so the bars that hold it have to be up by then.",
      also: ["Is it caught as soon as it runs in?", "Can I put up the rest of the bars next turn?"],
    },
    {
      id: "caged-hurt",
      q: "Can a thing in the cage still hurt me?",
      a: "A thing in the cage can hurt you only if it gets out. When the cage bursts, everything in it gets out and makes its move that same turn. A few things get out in other ways, and each says how on it. Once the door shuts on it, it is out of the fight.",
      also: ["Do things in the cage attack?", "Why did the thing in my cage hit me?", "Does a caged thing still get its move?"],
    },
    {
      id: "two-at-once",
      q: "Is it better to catch two things at once or one at a time?",
      a: `Catching two at once pays more: a cell of two pays ${cellOf(2)} prize money, and two cells of one pay ${2 * cellOf(1)}. But one door on two needs bars for both pushes at the same time.`,
      also: ["Should I catch them together?", "Should I wait and catch several things?"],
    },
  ],
  "t:bars": [
    {
      id: "bars-needed",
      q: "How many bars do I need?",
      a: "You need as many bars as the push in the cage when your turn ends. That is the push of each thing in it, and 1 more for each Fright past what it breaks at.",
      also: ["How many bars are enough?", "How do I know if the cage will hold?"],
    },
    {
      id: "bars-stay",
      q: "Do my bars stay up next turn?",
      a: "Bars stay up from turn to turn. They go when a door shuts and takes them all, or when a thing cuts or breaks them.",
      also: ["Do bars carry over?", "Do I lose my bars at the end of the turn?", "Where did my bars go?"],
    },
    {
      id: "bars-short",
      q: "What happens if I don't have enough bars?",
      a: `If the bars are short as your turn ends, you choose. Hold the door and lose ${doorPrice} health for each bar short, and it shuts. Or let the cage burst, and everything in it gets out at ${burstShare} the Fright it breaks at, or less, and hits harder.`,
      also: ["What if the bars are short?", "What if the push is more than my bars?", "What if my bars are too few?", "What if I have too few bars?"],
    },
    {
      id: "spare-bars",
      q: "How do I get rid of bars I have too many of?",
      a: `Noise uses up spare bars: each point of Loud is 1 more push for each thing in the cage. ${cardName("rattle")} takes half your bars down.`,
      also: ["Can I take bars down again?", "I have too many bars and he slips out"],
    },
  ],
  "t:hold-the-door": [
    {
      id: "hold-missing",
      q: "Why can't I hold the door?",
      a: "Hold Door is there only while your bars are too few for what is in the cage. Even then it is gone if its price would take the last of your health, or if nothing would stay in.",
      also: ["Where is the Hold Door button?", "Why is Hold Door gone?"],
    },
    {
      id: "hold-or-burst",
      q: "Should I hold the door or let the cage burst?",
      a: `Holding the door costs ${doorPrice} health for each bar short, and what is in the cage is shut in. If the cage bursts, what gets out hits you, has to be caught again, and hits harder. The Hold Door button and the End Turn button each show all the health that end takes, the hits after it included.`,
      also: ["Is holding the door worth it?", "When should I hold the door?"],
    },
  ],
  "t:burst": [
    {
      id: "all-out",
      q: "Why did everything get out of the cage?",
      a: "Everything got out because the bars were short as your turn ended, so the cage burst. Put up as many bars as the push, or hold the door.",
      also: ["Why did the cage burst?", "Why did my cage break?"],
    },
  ],
  "t:block": [
    {
      id: "end-turn-number",
      q: "Does the health under End Turn already count my Block?",
      a: "Yes. The number is all the health you lose if you end your turn there, after your bars and your Block. Under Hold Door it has the price of the door in it too.",
      also: ["What is the minus number under End Turn?", "Is my Block already taken off the number under End Turn?", "Does the number under Hold Door have the price of the door in it?"],
    },
    {
      id: "block-bars",
      q: "Does Block protect my bars?",
      a: "No. Block only takes hits before your health does. A thing that cuts or breaks bars does it whatever Block you have.",
      also: ["Does Block stop them cutting the bars?", "Does Block help the cage?"],
    },
    {
      id: "no-dodge",
      q: "Can I dodge a hit?",
      a: "There is no dodge. Block takes a hit before your health does, a prize makes a thing lose its next move, and a thing shut in a cell is out of the fight.",
      also: ["Can I avoid a hit?", "How do I stop getting hit?", "How do I not take damage?"],
    },
  ],
  "t:loud": [
    {
      id: "loud-who",
      q: "Why did a loud card frighten a thing I didn't aim at?",
      a: "A card's Loud lands on everything not shut in, not only on the thing you aim at.",
      also: ["Why did Loud hit the other one?", "Can I choose what Loud lands on?"],
    },
    {
      id: "loud-three",
      q: `Is one Loud ${big} card better than ${numberWord(big)} Loud 1 cards?`,
      a: `They frighten each thing the same, ${big}, and cards that count this turn's Loud count them the same. But ${cardName("make_noise")} and ${cardName("speaker_stack")} only work with a Loud of ${big} or more.`,
      also: [`Why does Loud ${big} matter?`, "Do small Loud numbers add up?", "What is this turn's Loud?"],
    },
  ],
  "t:quiet": [
    {
      id: "quiet-or-loud",
      q: "Is a quiet card better than a loud one?",
      a: "They do different things. While everything is loose, a loud card's Loud frightens all of it. Once something is in the cage, Loud adds extra push there, and a quiet card adds none.",
      also: ["Should I play loud or quiet cards?", "When should I play a quiet card?"],
    },
  ],
  "t:calm": [
    {
      id: "calm-stays",
      q: "Does calming a thing let it out of the cage?",
      a: "No. A calm takes off extra push alone, so the thing stays broken, and in the cage.",
      also: ["Will Duck let a thing out?", "Can a calm free a thing?", "Does it leave the cage if I calm it?"],
    },
    {
      id: "when-calm",
      q: "When should I calm the cage?",
      a: "A calm takes off the extra push that is there as you play it, and a loud card after it adds more. Each point you take off is one bar less to put up.",
      also: ["Is calming the cage worth it?", `When do I play ${cardName("duck")}?`],
    },
  ],
  "t:intent": [
    {
      id: "just-came-in",
      q: "Does the one that just came in hit me this turn?",
      a: "Not if it came in during your turn or as you ended it: the sign over it is what it does next turn. One that comes in as a turn starts, as some do on Hard and late in Act 3, makes its move that same turn.",
      also: ["Does a new one attack right away?", "Do I need Block when another comes in?"],
    },
    {
      id: "next-move",
      q: "How do I know what a thing will do next?",
      a: `The sign over a thing shows its next move. A fist with a number is a hit for that much, and ${manyHits.times}×${manyHits.amount} is ${numberWord(manyHits.times)} hits of ${manyHits.amount}.`,
      also: ["What are the signs over their heads?", "What does the fist mean?"],
    },
    {
      id: "winds-up",
      q: "What does the hollow fist over a thing mean?",
      a: "The thing is winding up, and the number beside the hollow fist is what it hits for next turn. It hits nobody this turn, unless a full fist stands beside the hollow one. Two small arrows after the number mean that it strikes a turn later still. A thing shut in before then never lands it, and Block takes it as any hit.",
      also: ["Why does a thing do nothing on the first turn?", "What does winds up mean?", "Why is its next hit so big?"],
    },
    {
      id: "move-order",
      q: "How does a thing choose its next move?",
      a: "Each thing goes through its own moves in order, then starts again. A few open with moves of their own first, and in Act 1 many spend turn one winding up and hit harder on the next. A thing's rule may put in a move of its own. Its hover and its page say the order, and the sign over it shows the next one.",
      also: ["Do they attack at random?", "What will it do after this?", "Is there a pattern to their moves?"],
    },
    {
      id: "call-sign",
      q: "What does the door with an arrow over a thing mean?",
      a: "The door with an arrow means the thing calls one more thing into the fight on its next move. Some rooms also send more in, once you shut in the first ones, and on Hard some do as turn three starts. A dark figure is who comes next. At the door on Hard, the number over it is what it hits for first.",
      also: ["Why did another one come in?", "What is the arrow and door sign?"],
    },
  ],
  "t:hiding": [
    {
      id: "hiding-mark",
      q: "What does the question mark over a thing mean?",
      a: `The question mark means the thing is hiding, so you can't see its next move. Aim any card at it and its move shows.`,
      also: ["How do I find a hiding thing?", "How do I see a hidden intent?", "Why can't I see what it will do?"],
    },
    {
      id: "hidden-hits",
      q: "Can a thing with a question mark over it hit me this turn?",
      a: "Yes. The question mark hides its move, and it makes that move all the same. A question mark after the number under End Turn means the hidden move may cost you more.",
      also: ["Does a hiding thing still attack?", "Why did I lose more health than it said?", "What is the plus and question mark under End Turn?"],
    },
  ],
  "t:hype": [
    {
      id: "hype-flame",
      q: "What is the flame with a number beside me?",
      a: "The flame is your Hype, and the number is how much of it you have.",
      also: ["What does the fire sign mean?", "What is the number next to my camera?"],
    },
    {
      id: "hype-use",
      q: "What does Hype do?",
      a: `Hype makes some cards stronger. ${cardName("unboxing")} frightens a thing ${cardSays("unboxing", "scareByHype")} more for each Hype you have. ${cardName("cool_down")} spends all of it for Block, and ${cardName("big_reveal")} lets you pick cards from your draw pile for ${cardSays("big_reveal", "pickDraw")} Hype each. Hype does nothing without a card or a trophy that uses it.`,
      also: ["What is Hype for?", "How do I use Hype?"],
    },
    {
      id: "hype-get",
      q: "How do I get more Hype?",
      a: `Cards give you Hype: ${cardName("hype_man")} gives ${cardSays("hype_man", "hype")} and ${cardSays("hype_man", "hypeByLoose")} more for each loose thing, ${cardName("turn_it_up")} gives ${cardSays("turn_it_up", "trend")} and doubles each time one is played, ${cardName("wait_for_it")} gives ${cardSays("wait_for_it", "hypeByLeft")} for each card left in your hand as your turn ends, and ${cardName("go_viral")} doubles what you have. After ${cardName("thumbnail")} or ${cardName("like_sub")}, a thing gives you Hype each time a card frightens it.`,
      also: ["Which cards give Hype?", "How do I build Hype?"],
    },
    {
      id: "hype-spent",
      q: "Do I lose my Hype when a card uses it?",
      a: `Only when the card says it spends it: ${listedAnd(saying(...SPENDS))} spend all of it, and ${cardName("big_reveal")} ${cardSays("big_reveal", "pickDraw")} for each card you take. ${cardName("crowd_barrier")} takes 1 for each bar you are short as you hold the door. ${cardName("unboxing")} and the others count it and leave it. With the trophy ${trophy("confetti")}, the cards that spend all of it spend half.`,
      also: [`Does ${cardName("crowd_barrier")} spend my Hype?`, `Does ${cardName("unboxing")} use up the Hype?`, "Why is my Hype gone?"],
    },
    {
      id: "hype-next-fight",
      q: "Do I keep my Hype for the next fight?",
      a: "No. Every fight starts with no Hype and no bars, unless a trophy gives you some. Cards you used up are back in your deck.",
      also: ["Do my bars stay after the fight?", "Does Hype carry over between fights?"],
    },
  ],
  "t:cell": [
    {
      id: "cage-prices",
      q: `What does ${[1, 2, 3].map(cellOf).join(" ")} on the cage mean?`,
      a: `It is the prize money your cage pays once you win the fight: ${cellOf(1)} for one thing in it, ${cellOf(2)} for two, ${cellOf(3)} for three and ${cellOf(4)} for four. The lit one is what it pays as it stands.`,
      also: ["What are the numbers on the tag on my cage?", `Why does the ${cellOf(2)} light up on the cage?`, `What is the ${cellOf(4)} on the cage?`],
    },
    {
      id: "views",
      q: "What is the number by the eye at the top?",
      a: "Between fights, the number by the eye at the top is how many people are watching your video, and the one by the thumbs up is its likes. Both go up for each thing you shut in a cell. They change nothing in the game.",
      also: ["What are views for?", "What do viewers do?", "What are likes for?"],
    },
  ],
  "t:dare": [
    {
      id: "dare-lost",
      q: "What happens if I lose a dare?",
      a: `A lost dare costs you ${dare.forfeit} health at the start of the next turn, and ${dare.step} more for each dare that was still open when you took it. If the room ended with that turn, you pay at the start of the next fight.`,
      also: ["How much does a lost dare cost?", "What do I lose if I fail a dare?"],
    },
    {
      id: "dare-one-thing",
      q: "Can I win a dare for two with only one thing in the cage?",
      a: `Yes. A thing that counts as 2 is two for a dare, so shutting it in alone wins ${cardName("last_to_leave")}. ${cardName("plus_one")} makes a loose thing count as 2.`,
      also: [`Does a thing that counts as 2 win ${cardName("last_to_leave")}?`, `Does ${cardName("plus_one")} help me win a bet?`, "I only have one enemy left, can I still win my dare?"],
    },
    {
      id: "dare-at-the-boss",
      q: "I lost a dare on the boss's door, do I still pay?",
      a: `Yes. After the boss of the first ${bossesBefore} acts you heal first, and then lose the dare's health as the next act's first fight starts.`,
      also: ["Does a lost dare follow me into the next act?"],
    },
  ],
  "t:prize-money": [
    {
      id: "more-money",
      q: "How do I get more prize money?",
      a: `You get more prize money by shutting several things in one cell: one thing pays ${cellOf(1)}, two pay ${cellOf(2)}, three pay ${cellOf(3)} and four pay ${cellOf(4)}. Hard fights, bosses and won dares pay more on top.`,
      also: ["How do I make money?", "How do I earn gold?", "Why did that fight pay so little?"],
    },
    {
      id: "skip-pays",
      q: "What do I get for skipping a card?",
      a: "Skipping pays nothing, and your deck stays as it is. A card you take is drawn like any other, and takes a place in your hand.",
      also: ["What happens if I skip the cards?", "What do I get if I take no card?", "Do I get anything for skipping?", "Why would I skip a card?", "Should I skip a card?"],
    },
  ],
  "t:cornered": [
    {
      id: "out-harder",
      q: "Why does a thing hit harder after it gets out?",
      a: `A thing that got out in a burst hits ${share(cage.cornerBps)} again as hard for each burst it got out in, until a door shuts on it. ${cardName("musical_chairs")} makes everything loose hit harder the same way.`,
      also: ["Why did its attack go up?", "Why is it angrier now?"],
    },
  ],
  "t:rest": [
    {
      id: "health-back",
      q: "How do I get health back?",
      a: `You get health back at a Rest stop, ${restHeals} of your full health, and after the boss of the first ${bossesBefore} acts. A few bonuses heal a little too, and so does the trophy ${healsAFight}. Winning a fight heals nothing by itself.`,
      also: ["Where can I heal?", "How do I heal?", "Do I heal after a fight?"],
    },
    {
      id: "boss-heal",
      q: "Do I heal after a boss?",
      a: `Yes. After the boss of the first ${bossesBefore} acts you heal ${bossHeals("regular")} your missing health on Regular, and ${bossHeals("hard")} it on Hard.`,
      also: ["Does beating a boss heal me?", "Do I heal between acts?"],
    },
  ],
  "t:read": [
    {
      id: "plus-on-a-card",
      q: "What does the + behind a card's name mean?",
      a: `The card is made better, for the whole run: ${cardName("surprise")} frightens a thing ${face("surprise")}, and ${cardName("surprise")}+ ${face("surprise", "scare", "upgraded")}.`,
      also: ["What does the + on a card mean?", "What does the plus on a card mean?", `What is a ${cardName("surprise")}+?`],
    },
    {
      id: "upgrade",
      q: "How do I make a card better?",
      a: `Go to a Rest stop, the bed on the map, and choose Read in place of rest. You pick as many as ${readMakes} cards, and each stays better for the whole run. Right-click a card, or hold it, to see it made better.`,
      also: ["Where do I upgrade cards?", "How do I get upgraded cards?", "How do I see a card made better?"],
    },
    {
      id: "better-once",
      q: "Can I make the same card better twice?",
      a: "No. A card is made better once, and a Rest stop offers you only cards that aren't yet.",
      also: ["Can I upgrade a card again?", "Is there a ++ card?", "Can I read the same card two times?"],
    },
  ],
  "t:shop": [
    {
      id: "tray-press-twice",
      q: "Why didn't I get what I clicked in the Shop?",
      a: "A press only takes the tray up, so you can look at it. Then BUY, where its price was, gets you both things on it.",
      also: ["How do I buy a tray?", "Can I look at a tray without buying it?", "I clicked two trays and have nothing"],
    },
    {
      id: "shop-keeps",
      q: "Why can't I take this card out in the Shop?",
      a: `${hardCard} stays for good, and so do your last ${cardName("hello")}, your last ${cardName("duck")}, your last ${cardName("put_up_bars")} and the last card you can aim at a thing. Any other can go, one a visit.`,
      also: ["Why is this card grey at the Shop?", `It won't let me remove ${cardName("duck")}`, `Why can't I take ${cardName("hello")} out of my deck?`, "Which cards can't I remove?", "Can I take out all my starting cards?"],
    },
    {
      id: "tray-price",
      q: "What does a tray in the Shop cost?",
      a: `A tray costs what the dearer of its two things costs, and one tray is at half price. Cards cost ${cardPrices} by rarity, the Shop's own ${ownMarkup} more, and trophies ${trophyPrices}.`,
      also: ["How much does a trophy cost?", "How much is a card in the Shop?", "Is anything on sale?"],
    },
    {
      id: "removal-price",
      q: "Does taking a card out of my deck cost more each time?",
      a: `Taking a card out costs ${removal.base} prize money the first time in a run, and ${removal.step} more each time after that. The Shop takes out one card a visit.`,
      also: ["How much does it cost to remove a card?", "Does the price of removing a card go up?"],
    },
  ],
  "t:map": [
    {
      id: "same-run",
      q: "Can I play the same run again?",
      a: "No. Every new run has another map, other fights and other cards to choose from.",
      also: ["Is there a daily run?", "Can I type in a seed?", "Is there a seed?", "Is the map the same every run?", "Are the fights the same every time?"],
    },
    {
      id: "run-saved",
      q: "Is my run saved if I close the game?",
      a: "Yes. Your run is kept in this browser after every card you play, in the middle of a fight too. CONTINUE on the title page goes on from there.",
      also: ["Does the game save by itself?", "Can I stop in the middle of a fight and go on later?", "Where do I go on with my run?", "Is my run still there if I shut the page?"],
    },
    {
      id: "red-ring",
      q: "What does a red ring on the map mean?",
      a: `A red ring on the map is a Hard fight, and the number on its door is the SCP inside. It pays a trophy, one of ${hardTrophies}, and ${hardPays} more prize money. Each act has ${hardAnAct}. Take another stop on its row, and its thing goes ahead to the last boss, who may let it in on you.`,
      also: ["What is a Hard fight?", "What happens if I skip a Hard fight?", "Is a Hard fight worth it?", "What does a Hard fight pay?"],
    },
    {
      // The last act stays the wiki's secret (packages/wiki/src/ask.ts `hiddenAct`): its number is said and its name is not.
      id: "acts",
      q: "How many acts are there?",
      a: `A run has ${acts} acts, and each ends with a boss. First come ${actsNamed.join(", then ")}. The wiki leaves the last act for you to find.`,
      also: ["How long is a run?", "How many bosses are there?"],
    },
    {
      id: "next-act-keeps",
      q: "Do I keep my cards and money in the next act?",
      a: "Yes. Your deck, your prize money and your trophies all come with you. Only the map is new.",
      also: ["Do my trophies stay in the next act?", "Does everything carry over after a boss?"],
    },
    {
      id: "boss-ahead",
      q: "Can I see which boss is waiting before I get there?",
      a: `Yes. From an act's first step on, its boss's picture hangs by the last stop on the map. Each of the first ${bossesBefore} acts has ${BOSSES} bosses, and a run meets one of them.`,
      also: ["Does the map show the boss?", "Can I meet another boss next time?"],
    },
  ],
  "t:trophy": [
    {
      id: "trophies-kept",
      q: "How many trophies can I carry?",
      a: "There is no limit. Every trophy you take is one more, and you never give one up for another.",
      also: ["Is there a limit to my trophies?", "Can I have too many trophies?", "How many trophies can I have?"],
    },
    {
      id: "get-trophies",
      q: "How do I get trophies?",
      a: `You get trophies from the open lockers after your first fight, from Hard fights, from Lockers on the map, from the Shop, and from the boss of the first ${bossesBefore} acts.`,
      also: ["Where do trophies come from?", "How do I get more trophies?"],
    },
    {
      id: "trophy-left",
      q: "Will a trophy I leave come up again?",
      a: "Yes, unless it is an SCP: each of those is offered once a run. The Shop can have any other on a tray later, but none that came from a boss. Lockers, Hard fights and bosses offer it again only when they have too few others left.",
      also: ["Can I get the other trophy later?", "Can the trophy I left turn up in the Shop?"],
    },
  ],
  "t:hard": [
    {
      id: "hard-differs",
      q: "What is different on Hard?",
      a: `On Hard, each boss and each Hard fight's big thing takes at least ${hardNerve} more Fright to break. Your deck starts with ${hardCard}, a card that does nothing. After an act's boss you heal ${bossHeals("hard")} your missing health, not all of it. ${hardMore.join(" ")}`,
      also: ["How much harder is Hard?", "What does Hard change?"],
    },
    {
      id: "at-the-door-early",
      q: "If I shut them all in on turn one, does the one at the door still come?",
      a: "Yes. It comes in as soon as the others are shut in, makes no move that turn, and has to be shut in too.",
      also: ["Do I have to fight the one waiting at the door?", "Does the extra one on Hard still come if I win on the first turn?"],
    },
  ],
  // ---- the turn and its hand -------------------------------------------------------------------------------------------------
  "u:cage.hand": [
    {
      id: "see-deck",
      q: "How do I see my deck?",
      a: "Press the deck at the top of the page, or D, and you see every card you own. In a fight, press the draw pile or the discard pile to see the cards in it.",
      also: ["Where is my discard pile?", "Which cards do I have?", "How do I look at my cards?", "What is left in my draw pile?", "How many cards are in my deck?"],
    },
    {
      id: "card-order",
      q: "Does the order I play my cards in matter?",
      a: `Yes. Each card works on what is there as you play it. ${cardName("duck")} takes off half of the extra push there is by then, and nothing of what a loud card adds after it.`,
      also: ["Does the order of my cards matter?", "Does it matter which card I play first?", `Is ${cardName("duck")} better after my loud cards?`],
    },
    {
      id: "undo-card",
      q: "Can I undo a card I played?",
      a: "Yes. UNDO takes back the last thing you did, and then the one before it. It costs nothing and there is no limit to it. On Hard it stops at a card that showed you something new.",
      also: ["Can I undo?", "Is there an undo?", "Can I undo on Hard too?", "Is UNDO free?", "How do I undo?"],
    },
    {
      id: "undo-grey",
      q: "Why can't I undo my last card?",
      a: "On Hard, a card that showed you something new stays played, and so does all you did before it. It drew a card, let a new thing in, found a hiding thing, won the fight, or cost you a card taken at random. On Regular you can take back any card.",
      also: ["UNDO is greyed out", "Undo doesn't work after I drew a card", "Why can't I take that back?"],
    },
    {
      id: "undo-end-turn",
      q: "Can I take back END TURN?",
      a: "On Regular, yes. UNDO goes back over ended turns to where the fight began, and still does once you have won it, until you set out for the next stop. On Hard an ended turn stands. What you bought or picked at a stop can be taken back until you set out for the next one, on Hard only if it showed you nothing new. Hold UNDO to see the whole way back.",
      also: ["I ended my turn by mistake", "Can I undo something I bought?", "Can I undo the card I picked after a fight?", "How far back does UNDO go?", "Can I undo a whole fight?"],
    },
    {
      id: "hand-left",
      q: "Do I lose the cards I don't play?",
      a: "No. What is left in your hand goes to the discard pile as your turn ends, and you draw it again once that pile is shuffled. A card that says Stays until played waits in your hand.",
      also: ["Can I keep a card for next turn?", "What happens to my hand when I end the turn?", "Can I save my scares for later?"],
    },
    {
      id: "draw-whole-deck",
      q: "Can I draw a card again that I already played this turn?",
      a: "No. A card you have played can't be drawn until your turn is over. When your draw pile runs out, only the cards you haven't played this turn are shuffled back into it.",
      also: ["If I draw my whole deck, can I play a card twice in one turn?", "Can I go infinite?", "Does my draw pile get back the cards I played this turn?"],
    },
  ],
  "u:cage.picks": [
    {
      id: "aim-a-card",
      q: "How do I aim a card?",
      a: "Drag the card onto the thing, or press the card and then the thing. A card that asks for no thing is played anywhere in the room.",
      also: ["How do I aim?", "How do I play a card?", "How do I play a card on a thing?", "How do I choose which thing a card frightens?", "Can I aim at another thing?"],
    },
    {
      id: "aimed-all",
      q: "Does a card that frightens every loose thing count as aimed?",
      a: `No. Only a card you put on one thing is aimed at it. ${cardName("hello")} and ${cardName("conga_line")} get nothing from ${cardName("megaphone")} or ${cardName("musical_chairs")}.`,
      also: [`Does ${cardName("megaphone")} work on ${cardName("hello")}?`, `Does ${cardName("conga_line")} get the extra Fright from ${cardName("musical_chairs")}?`],
    },
  ],
  "u:cage.win": [
    {
      id: "win-fight",
      q: "How do I win a fight?",
      a: "Shut everything in the room in a cell. Frighten a thing until it breaks and runs into your cage, and have as many bars up as it pushes when your turn ends.",
      also: ["How do I play?", "When is a fight won?", "What do I have to do in a fight?", "How do I catch a thing?", "How do I get a thing into the cage?"],
    },
    {
      id: "win-run",
      q: "How do I win the run?",
      a: `Win the boss's fight at the end of each of the ${acts} acts. With the last of them the run is won. A boss's fight is won as any other is, by shutting everything in.`,
      also: ["How do I win?", "How do I win the game?", "How do I finish the game?", "What is the goal?", "What do I have to do to win?", "How do I beat the boss?"],
    },
    {
      id: "leave-a-fight",
      q: "Can I run away from a fight?",
      a: "No. It ends only when you win it or have no health left. On Regular, UNDO can take you back to its start.",
      also: ["Can I leave a fight?", "Can I flee?", "Can I get out of a fight?"],
    },
    {
      id: "why-lost",
      q: "Why did I lose?",
      a: "Press WHY DID I LOSE? on the last page of a lost run. The game plays your last fight again many times and tells you which turn lost it, and what would have been better.",
      also: ["Why did I die?", "What killed me?", "What did I do wrong?", "How do I find out why I lost?", "What should I have done?", "Which turn lost me the fight?"],
    },
    {
      id: "try-again",
      q: "Can I go back after I lose?",
      a: "Yes, on Regular. Press UNDO on the last page and you stand in the fight again, and more presses go back to where it began. On Hard a lost run is over.",
      also: ["Can I try the last fight again?", "Can I undo losing?", "Can I go on after I die?", "Do I get another try?", "Can I continue a lost run?"],
    },
    {
      id: "cards-by-cell",
      q: "Why can I only pick from two cards this time?",
      a: `Your fullest cell held only one thing, and you get one card more than it held, up to ${MOST}. After a Hard fight or a boss there are always ${ALWAYS}.`,
      also: ["How do I get more cards to choose from?", "Why were there five cards last time?", "Does catching more give me more cards?"],
    },
  ],
  "u:cage.one-hand": [
    {
      id: "one-hand-no-card",
      q: "Why did I get no new card after that room?",
      a: "A room one hand long is over after one turn and pays only what its signs show. An Unknown room that is a fight lets you choose a card, like any fight.",
      also: ["Why was that room over after one turn?", "Why didn't I get to pick a card?", "Do question mark rooms give cards?"],
    },
    {
      id: "asleep-left",
      q: "What if I do nothing in the room where they're all asleep?",
      a: "Press WALK ON, and the room is over. It costs nothing, and you win nothing. With things in your cage already the button says SHUT THE DOOR, and that costs nothing either while nobody is awake.",
      also: ["Can I just leave the sleeping ones?", "Do I lose anything if I walk past them?", "Can I skip a question mark room?"],
    },
    {
      id: "one-hand-noise",
      q: "Does noise frighten the ones that are asleep?",
      a: "Yes. Noise frightens a sleeping thing as much as any other, and can run it into the cage by itself. It wakes nobody: only what a card itself frightens wakes up.",
      also: ["Can I play a loud card in Feeding Time?", "Can I play loud cards without waking them?", "Can I catch a sleeping one with noise alone?"],
    },
    {
      id: "lift-extra-push",
      q: "Does extra push help me in the Service Lift?",
      a: "Yes. Each sign in the lift asks how hard the cage pushes as the door shuts, and extra push counts. If the cage bursts, you win nothing.",
      also: ["Do I want a big push in the lift?", "Does scaring it too much count for the prize in the lift?"],
    },
  ],

  // ---- the door, the prize, the marks and the dares --------------------------------------------------------------------------
  "t:door": [
    {
      id: "door-twice",
      q: "Can the door shut twice in one turn?",
      a: "Yes. A card can shut it in the middle of your turn, and as your turn ends it shuts on whatever has run in since. The first door takes your bars, so the second needs new ones.",
      also: [`Can I catch something else after ${cardName("slam")}?`, "Does the door still shut at the end of my turn if a card already shut it?", "Can I fill the cage again in the same turn?"],
    },
    {
      id: "out-past-the-bars",
      q: "The bars held, so why did one still get out?",
      a: `SCP-303 steps back out if it's by itself in the cage as the door shuts and anything else is still loose. It can do that ${times(OUT_MOST)} in a fight, and after that it stays in. Anything else that gets past a door says so on it.`,
      also: ["It escaped although I had enough bars", "The door shut and it's back in the room", "How often can it slip out like that?"],
    },
  ],
  "t:prize": [
    {
      id: "prize-windup",
      q: "If I give a prize to a thing that winds up, does the big hit still come?",
      a: "Yes, a turn later. The prize takes the wind-up, with anything it throws that turn, so it winds up again next turn and hits on the turn after that. Given on the turn of the hit, a prize takes the hit, and it doesn't come later.",
      also: ["Does the big hit come after a prize took the wind-up?", "What happens when a thing loses its winding up move?", "When does a prize stop the big hit?", "Is the hollow fist still coming after a prize?", "Is a prize on a wind-up wasted?"],
    },
    {
      id: "prize-burst",
      q: "If a thing with a prize gets out of the cage, does it still hit me?",
      a: "No. It has lost its next move, in the cage or out of it, so it does nothing on the turn it gets out. It hits you from the turn after.",
      also: ["Does a thing that bursts out with a prize get its move?", "Does a thing lose its prize when the cage bursts?"],
    },
  ],
  "t:forfeit": [
    {
      id: "dare-can-kill",
      q: "Can a lost dare kill me?",
      a: "Yes. It can take your last health as your next turn starts, or as your next fight starts if that door won this one.",
      also: ["What if I have 5 health and lose a dare?", "When do I pay for a lost bet?", "Can a lost bet kill me?"],
    },
    {
      id: "forfeit-block",
      q: "Does Block stop what a lost dare costs me?",
      a: `Yes, if you still have it. As your next turn starts, only Block that ${cardName("take_cover")} keeps is left. As your next fight starts, the Block your trophies start it with comes first.`,
      also: [`Can I block the ${dare.forfeit} damage from a dare?`, "Does my shield help when I lose a bet?"],
    },
  ],
  "t:chills": [
    {
      id: "chills-any-card",
      q: "Do Chills work if my first card is only bars?",
      a: "Yes. The first card you play each turn sets them off, whatever it is. A turn without a card skips them, and they stay on the thing for your next turn.",
      also: [`Does ${cardName("put_up_bars")} set off my Chills?`, "Do Chills work on a thing I don't aim at?", "Does a quiet card trigger Chills?", "When do Chills go off?", "Why did my Chills do nothing?", "What happens to my Chills if I play no card?"],
    },
    {
      id: "chills-first-card",
      q: "If my first card gives Chills, do they frighten right away?",
      a: "Yes. Your first card each turn sets off every Chill in the room, the ones it has just given too. Chills from a later card wait for your next turn.",
      also: ["When do new Chills start?", `Do Chills from ${cardName("under_bed")} frighten in the same turn?`, "Do Chills I give with my first card work this turn?"],
    },
  ],
  "t:on-camera": [
    {
      id: "chills-hype",
      q: "Do Chills give me Hype on a thing that gives Hype?",
      a: `Yes. When they frighten it with your first card, that card has frightened it and you get the Hype. ${cardName("put_up_bars")} is enough.`,
      also: ["Do Chills count as a card frightening it?", `Does ${cardName("thumbnail")} work with Chills?`, `Do ${cardName("like_sub")} and Chills work together?`],
    },
  ],
  "t:spooked": [
    {
      id: "jumpy-loud",
      q: "Does Jumpy double everything a thing takes, or only Loud?",
      a: "Only Loud, in the cage too. Quiet cards frighten a Jumpy thing as much as any other.",
      also: ["Does Jumpy work with quiet cards?", "Does a Jumpy thing take double Fright?", "Is Jumpy the same as vulnerable?"],
    },
  ],
  "t:starstruck": [
    {
      id: "star-push",
      q: "Does Starstruck make a thing push less in the cage?",
      a: "No. Starstruck makes only its hits softer. It pushes as hard as before.",
      also: ["Do I need fewer bars for a Starstruck thing?", "Is a Starstruck thing weaker in the cage?"],
    },
  ],
  "t:counts-as-2": [
    {
      id: "two-push",
      q: "Does a thing that counts as 2 push twice as hard?",
      a: "No. It still pushes as one thing, so it needs no more bars.",
      also: [`Does ${cardName("plus_one")} make it push harder?`, "Do I need more bars for a thing that counts as 2?"],
    },
  ],
  "t:mark": [
    {
      id: "marks-after-burst",
      q: "What stays on a thing when it gets out of the cage?",
      a: "All its marks stay on it, Jumpy and Starstruck among them, but only half its Chills. Its extra push is gone.",
      also: ["Are my Chills gone when the cage bursts?", "Is it still Jumpy after it breaks out?", "Does a thing lose Starstruck when it escapes?"],
    },
  ],
  "t:used-up": [
    {
      id: "same-twice",
      q: "If I play two of the same This fight card, do both work?",
      a: `Yes. They add up: with two ${cardName("deluxe_cage")}s your cards put up ${TWO_CAGES === 200 ? "twice as many" : `${TWO_CAGES}% of the`} bars. A second ${cardName("scaffolding")} puts up ${CAGE_POOL.scaffoldBars} bars each time a door shuts.`,
      also: [`Do two ${cardName("deluxe_cage")}s stack?`, `Does a second ${cardName("scaffolding")} do anything?`],
    },
    {
      id: "used-self",
      q: "Does a card count itself when it is used up?",
      a: `No. It counts the cards used up before it, and the one you give up as you play it. If ${cardName("bargain_bin")} is the first card you use up, it frightens ${cardSays("bargain_bin", "scareByUsed")} more, for the one you give up with it. With the trophy ${trophy("must_go")}, each card it counts is ${GIVEAWAY_TROPHIES.must_go.times}.`,
      also: [`Does ${cardName("bargain_bin")} count itself?`, "Is the card I am playing one of the cards used up?"],
    },
    {
      id: "pick-none",
      q: "Can I look at the cards to pick from and take none?",
      a: `Yes. Press Go back, and your card stays in your hand and costs nothing. ${cardName("big_reveal")} lists your draw pile by name, so it doesn't tell you what you draw next. ${cardName("free_samples")} shows you the same three cards until you take one.`,
      also: [`Does ${cardName("big_reveal")} show me what I draw next?`, `Can I play ${cardName("free_samples")} again to see other cards?`, "What does Go back do?"],
    },
  ],
  "t:sponsor": [
    {
      id: "lost-run-leaves",
      q: "If I lose, do I keep anything for the next run?",
      a: `No. The next run starts with the starting deck, ${game.content.economy.startGold} prize money and no trophies. Only losing on Hard in Act ${game.tunings!.asks!.lostIn} leaves something: one more sponsor's deal to choose from the next time you start there, up to three.`,
      also: ["Do I unlock things by playing?", "Do I keep my cards when I die?"],
    },
  ],

  // ---- the cards a run starts with -------------------------------------------------------------------------------------------
  [c("surprise")]: [
    {
      id: "aim-caged",
      q: `Why is my ${cardName("surprise")} grey?`,
      a: "Everything has run into the cage, and a card you aim goes on a loose thing, unless it says more. Your noise still frightens what is in the cage.",
      also: ["Why can't I aim at the thing in my cage?", "Why can't I play this card?", "Why is my card grey?", "Can I scare something that is already in the cage?"],
    },
    {
      id: "surprise-number",
      q: `Does ${cardName("surprise")} frighten for ${face("surprise")} or for ${face("surprise") + loud("surprise")}?`,
      a: `For ${face("surprise")}. The ${face("surprise")} on the card has its Loud in it already. Everything you didn't aim at takes only the Loud ${loud("surprise")}.`,
      also: ["Is the Loud added to the number on the card?", "Why did my card do more than it says?", "Does the thing I aim at get the noise too?"],
    },
    {
      id: "surprise-spare",
      q: `Where does the spare Fright of ${cardName("surprise")}+ go?`,
      a: "To the loose thing that needs the most Fright to break. If nothing else is loose, it is gone.",
      also: ["Can I choose who gets the spare Fright?", "What if nothing else is loose when I have spare Fright?", `Which thing does ${cardName("surprise")}+ hit next?`],
    },
    {
      id: "spare-still-loud",
      q: `Does ${cardName("surprise")}+ still make extra push?`,
      a: `Yes, ${loud("surprise")} at most. The rest of the spare Fright moves on, but the card's Loud still lands on the thing it broke.`,
      also: [`Why is there extra push after ${cardName("surprise")}+?`],
    },
  ],
  [c("put_up_bars")]: [
    {
      id: "card-picked-up",
      q: `Why does nothing happen when I click ${cardName("put_up_bars")}?`,
      a: "The first click only picks the card up. Click anywhere in the room to play it, or click the card again to put it back.",
      also: ["I clicked a card and it only went up", "How do I play a card that has no target?", `Why won't ${cardName("duck")} play when I click it?`],
    },
    {
      id: "bars-better-calm",
      q: `Does ${cardName("put_up_bars")}+ count a thing I never calmed?`,
      a: "Yes. A thing in the cage is calm as long as it has no extra push, so one that broke at exactly its number counts.",
      also: ["When is a thing in the cage calm?", `Is a thing calm if I never played ${cardName("duck")}?`, "What is a calm thing?"],
    },
  ],
  [c("duck")]: [
    {
      id: "duck-half",
      q: `Does ${cardName("duck")} halve the push?`,
      a: "No. It takes off half of the extra push on each thing in the cage, and a thing's own push stays. With no extra push in there it takes nothing off.",
      also: [`Why did ${cardName("duck")} not lower the push?`, "What does calm the cage halfway mean?", `Half of what does ${cardName("duck")} take off?`],
    },
    {
      id: "two-ducks",
      q: `Do two ${cardName("duck")}s take off all the extra push?`,
      a: `No. The second ${cardName("duck")} takes off half of what the first one left: ${EXTRA} extra push goes to ${EXTRA / 2}, and then to ${EXTRA / 4}.`,
      also: [`Do two ${cardName("duck")}s calm the cage completely?`, `What does a second ${cardName("duck")} do?`, "Is halfway calm twice fully calm?"],
    },
  ],
  [`c:${game.content.hardJunk}`]: [
    {
      id: "buffering-stays",
      q: `Can I get rid of ${hardCard}?`,
      a: `For a fight, yes: play it, and it's used up until the fight ends. Playing it is free. The Shop can't take it out, so it's back in your next fight.`,
      also: [`Can I take ${hardCard} out at the Shop?`, "Why do I have a card that does nothing?", "How do I remove the grey card?", `How do I get rid of ${hardCard} in a fight?`],
    },
  ],

  // ---- cards that meet -------------------------------------------------------------------------------------------------------
  [c("slam")]: [
    {
      id: "slam-empty",
      q: `What does ${cardName("slam")} do if nobody is in the cage?`,
      a: `The door stays open, your bars stay up, and every loose thing still takes ${face("slam", "scareLoose")} Fright. With too few bars the door stays open too, and then the Loud ${loud("slam")} lands on what is in the cage.`,
      also: [`Can I play ${cardName("slam")} with an empty cage?`, `Is ${cardName("slam")} wasted if the cage is empty?`, `What if my bars are too few for ${cardName("slam")}?`, `Do I lose my bars if I play ${cardName("slam")} with nothing in the cage?`],
    },
    {
      id: "slam-order",
      q: `What happens first with ${cardName("slam")}, the door or the noise?`,
      a: `The door. It shuts on everything in the cage, and only then does the card frighten what is still loose, noise and all.`,
      also: [`Does the Loud of ${cardName("slam")} push on my bars before it shuts?`, `Do I need more bars because ${cardName("slam")} is loud?`],
    },
  ],
  [c("double_take")]: [
    {
      id: "double-take-loud",
      q: `Why did ${cardName("double_take")} give more than double?`,
      a: `Its Loud comes on top. A thing at ${HAD} Fright goes to ${2 * HAD}, and then the Loud ${loud("double_take")} makes it ${2 * HAD + loud("double_take")}.`,
      also: [`Does ${cardName("double_take")}'s Loud come on top?`, `A thing had ${HAD} Fright, why isn't it ${2 * HAD} now?`],
    },
    {
      id: "double-take-star",
      q: `Does ${cardName("double_take")} double the Fright from ${cardName("megaphone")} too?`,
      a: `Yes. The extra Fright for aiming lands first, and then ${cardName("double_take")} doubles all the Fright on the thing.`,
      also: [`Does ${cardName("double_take")} count the extra Fright for being aimed at?`, `What does ${cardName("double_take")} double?`, `Does ${cardName("megaphone")} come before the doubling?`],
    },
  ],
  [c("air_horn")]: [
    {
      id: "loud-points",
      q: `Does ${cardName("air_horn")} count loud cards or Loud points?`,
      a: `The points: a Loud ${big} card counts as ${big}, and a quiet card as nothing.`,
      also: ["What does times this turn's Loud mean?", `Does ${cardName("air_horn")} count every loud card or the numbers?`],
    },
    {
      id: "echo-once",
      q: `If a Loud lands twice, does ${cardName("air_horn")} count it twice?`,
      a: `No. This turn's Loud counts the number on each card once, however often it lands. ${cardName("lights_out")} adds ${loud("lights_out")} to it, with ${cardName("louder")} or without.`,
      also: [`Does ${cardName("wall_of_sound")} count a Loud twice if it lands twice?`, "Does repeated noise count more for this turn's Loud?", `Does ${cardName("louder")} make this turn's Loud bigger?`],
    },
  ],
  [c("louder")]: [
    {
      id: "louder-noise",
      q: `Does ${cardName("louder")} make more of my Fright too, or only of the noise?`,
      a: `Only the noise, and only on the thing you aim it at. ${cardName("found_you")} then frightens that thing ${face("found_you") + LOUDER * loud("found_you")} and not ${face("found_you")}, because its Loud ${loud("found_you")} lands ${times(1 + LOUDER)}. The rest of the room hears nothing until your next turn.`,
      also: [`Does ${cardName("louder")} repeat the whole card?`, `Does ${cardName("louder")} make ${cardName("found_you")} hit ${times(1 + LOUDER)}?`, `What does ${cardName("louder")} repeat?`, `Does my cage push harder after ${cardName("louder")}?`],
    },
  ],
  [c("make_noise")]: [
    {
      id: "noise-stack",
      q: `How often does a loud card land with both ${cardName("louder")} and ${cardName("make_noise")} out?`,
      a: `On the thing you aimed ${cardName("louder")} at, its noise lands ${times(1 + LOUDER + AGAIN)} if it is Loud ${big} or more, and ${times(1 + LOUDER)} if it is less. A second ${cardName("louder")} on that thing adds ${times(LOUDER)} more.`,
      also: [`Do ${cardName("louder")} and ${cardName("make_noise")} stack?`, `Do two ${cardName("louder")} cards multiply?`, `Does ${cardName("make_noise")} work together with ${cardName("louder")}?`],
    },
  ],
  [c("musical_chairs")]: [
    {
      id: "hide-later",
      q: `Does ${cardName("musical_chairs")} work on a thing that comes in later?`,
      a: `Yes. For the rest of the fight it works on everything loose: whoever comes in later, and whoever gets out of the cage. All of them take more Fright when aimed at, and all of them hit harder. Played twice, it does both twice. In the cage a thing pushes no harder for it.`,
      also: [`Why does everything hit harder after ${cardName("musical_chairs")}?`, `Do two ${cardName("musical_chairs")} add up?`, `Does ${cardName("musical_chairs")} make the cage push harder?`],
    },
  ],
  [c("sneak_peek")]: [
    {
      id: "peek-fewer",
      q: "Why did I draw only three cards this turn?",
      a: `You played ${cardName("sneak_peek")} last turn. The two cards it draws you are a loan: your next turn deals two fewer, or one fewer for ${cardName("sneak_peek")}+. Play two, and it deals four fewer. End the fight first, and you pay nothing back. The turn after that deals ${numberWord(game.content.tuning.draw)} again.`,
      also: ["Why is my hand smaller this turn?", `Do two ${cardName("sneak_peek")} cost me two cards?`, "What does next turn, draw 2 fewer mean?"],
    },
  ],
  [c("just_a_rehearsal")]: [
    {
      id: "rehearsal-one",
      q: `Can I have two ${cardName("just_a_rehearsal")}?`,
      a: `No, a run has one. Once it is in your deck, no fight, shop or card offers you another. Nothing copies it either, and ${cardName("bury_tape")} doesn't bring it back.`,
      also: [`Why am I never offered another ${cardName("just_a_rehearsal")}?`, `Can I copy ${cardName("just_a_rehearsal")}?`, `Can ${cardName("bury_tape")} take back ${cardName("just_a_rehearsal")}?`],
    },
  ],
  [c("wall_of_sound")]: [
    {
      id: "wall-loose",
      q: `Do the things outside the cage still hear me after ${cardName("wall_of_sound")}?`,
      a: `Yes. Everything loose takes your Loud as before. Only the cage hears nothing, and every Loud you play after it this turn puts up a bar.`,
      also: [`Does ${cardName("wall_of_sound")} count the cards I played before it?`, `Does ${cardName("wall_of_sound")} make my cards quiet?`, `Does my cage push harder after ${cardName("wall_of_sound")}?`],
    },
  ],
  [c("boo")]: [
    {
      id: "boo-counts",
      q: `What does ${cardName("boo")} do to a thing that isn't about to hit me?`,
      a: `Nothing. It counts all the hits on the sign over the thing, so three hits for 4 frighten it 12, and one that is winding up isn't frightened at all. Your Block changes nothing.`,
      also: [`Does ${cardName("boo")} count every hit?`, `Why did ${cardName("boo")} do nothing?`, `Does my Block make ${cardName("boo")} weaker?`, `When do I play ${cardName("boo")}?`],
    },
  ],
  [c("cardboard_box")]: [
    {
      id: "box-noise",
      q: `Does a thing hit me after ${cardName("cardboard_box")} if it only heard my noise?`,
      a: `Yes. A Loud is Fright too, and a card you played before the box counts as well. Chills are no card, so what only they frighten doesn't hit you.`,
      also: [`Do Chills count for ${cardName("cardboard_box")}?`, `Does it matter if I frightened it before ${cardName("cardboard_box")}?`, `Why did a thing hit me after ${cardName("cardboard_box")}?`],
    },
  ],
  [c("peer_pressure")]: [
    {
      id: "peer-counts",
      q: `Who counts for ${cardName("peer_pressure")}?`,
      a: `Everything here but the thing you aim at: what is loose and what is in your cage, each by its push. What is shut in a cell does not count, so it is worth most before your first door shuts.`,
      also: [`Does ${cardName("peer_pressure")} count loose things?`, `Does ${cardName("peer_pressure")} work with an empty cage?`, `Why can't I play ${cardName("peer_pressure")}?`],
    },
  ],
  [c("clear_shelves")]: [
    {
      id: "shelves-where",
      q: `Does ${cardName("clear_shelves")} take cards out of my draw pile?`,
      a: `Yes. Every card of the name you pick is used up, in your hand, your draw pile and your discard pile, and better ones too. All of them are back in the next fight.`,
      also: [`Which cards does ${cardName("clear_shelves")} use up?`, `Do I lose the cards from ${cardName("clear_shelves")} for good?`, `Does ${cardName("clear_shelves")} use up better cards too?`],
    },
  ],
  [c("measure")]: [
    {
      id: "wasted-which-door",
      q: `Which door does ${cardName("measure")} count for?`,
      a: `The next one that shuts on your cage, this turn or later. If it needs every bar that is up, they all stay up. A door you have to hold needs every bar too.`,
      also: [`What if no door shuts this turn after ${cardName("measure")}?`, `Does ${cardName("measure")} work when I hold the door?`, `What does it mean that a door needs every bar?`],
    },
  ],
  [c("speaker_stack")]: [
    {
      id: "speaker-twice",
      q: `Does ${cardName("speaker_stack")} put up more bars if the Loud lands twice?`,
      a: `Yes. It puts up as many bars as all the noise your card made. A Loud ${big} card puts up ${big} bars, and ${big * (1 + LOUDER)} after ${cardName("louder")}. What ${trophy("echo_chamber")} or ${trophy("feedback_loop")} lands again next turn puts up none.`,
      also: [`Does ${cardName("louder")} make more bars with ${cardName("speaker_stack")}?`, `Do ${cardName("speaker_stack")} and ${cardName("make_noise")} work together?`],
    },
  ],
  [c("eleven")]: [
    {
      id: "eleven-quiet",
      q: `Does ${cardName("eleven")} make my quiet cards loud?`,
      a: `Yes. Every card you play after it this turn is ${UP} louder, so ${cardName("put_up_bars")} and ${cardName("duck")} are Loud ${UP}.`,
      also: [`Do my bars make noise after ${cardName("eleven")}?`, `Does ${cardName("eleven")} work on cards with no Loud?`, `Is ${cardName("duck")} loud after ${cardName("eleven")}?`],
    },
  ],
  [c("quiet_set")]: [
    {
      id: "hushed-fright",
      q: `Does a card frighten less when ${cardName("quiet_set")} makes it quiet?`,
      a: `Yes. The number on a card has its Loud in it, so a quiet ${cardName("surprise")} frightens ${cardSays("surprise", "scare")} and not ${face("surprise")}. ${cardName("lights_out")} is all noise, so it does nothing.`,
      also: [`Why does ${cardName("surprise")} only do ${cardSays("surprise", "scare")} after ${cardName("quiet_set")}?`, `What does ${cardName("lights_out")} do when it is quiet?`, "Do I lose Fright if my card is quiet?"],
    },
    {
      id: "quiet-after-eleven",
      q: `If I play ${cardName("eleven")} and then ${cardName("quiet_set")}, is my next card loud or quiet?`,
      a: `Quiet. That one card makes no noise, and the card after it is ${UP} louder again. ${cardName("quiet_set")} itself is Loud ${UP} there.`,
      also: [`What wins, ${cardName("eleven")} or ${cardName("quiet_set")}?`, `Does ${cardName("quiet_set")} cancel ${cardName("eleven")}?`],
    },
  ],
  [c("hold_it_in")]: [
    {
      id: "hold-two",
      q: `If I hold two ${cardName("hold_it_in")}, does one save up the other?`,
      a: `No. Each saves up the Loud of your other cards, so both have all of it. On a turn you play one, the other keeps nothing quiet and saves nothing: every card after it is as loud as its own horn says.`,
      also: [`Does ${cardName("hold_it_in")} save up what another one lets out?`, `Can I play ${cardName("hold_it_in")} and save up its Loud again?`, `Why are my cards loud while I hold ${cardName("hold_it_in")}?`],
    },
  ],
  [c("mic_drop")]: [
    {
      id: "mic-drop-last",
      q: `Does ${cardName("mic_drop")} calm the things its own noise runs in?`,
      a: "Yes. Its noise lands, what it breaks runs in, and then the whole cage is calmed. Nothing in there has any extra push left.",
      also: [`Does ${cardName("mic_drop")} take off the extra push it makes itself?`, `Is the cage calm after ${cardName("mic_drop")}?`, `Does ${cardName("mic_drop")} calm after things run in?`],
    },
  ],
  [c("pile_in")]: [
    {
      id: "pile-in-chain",
      q: `Does ${cardName("pile_in")} go on when the next thing runs in too?`,
      a: `Yes. Everything that runs in frightens the rest by ${part(cardSays("pile_in", "echo"))} of what it broke at, and that goes on until nothing more breaks.`,
      also: [`Does the card ${cardName("pile_in")} chain?`, `Do things run in by ${cardName("pile_in")} scare the rest too?`, "Can one thing set off the whole room?"],
    },
  ],
  [c("conga_line")]: [
    {
      id: "conga-loud",
      q: `Does ${cardName("conga_line")} make its noise each time it goes again?`,
      a: `No. Only its ${cardSays("conga_line", "scareRun")} Fright goes again when something runs in. The Loud ${loud("conga_line")} lands once, and if that runs something in, the ${cardSays("conga_line", "scareRun")} goes again too.`,
      also: [`Is ${cardName("conga_line")}'s Loud repeated?`, `Does the Loud ${loud("conga_line")} of ${cardName("conga_line")} land more than once?`, `Does ${cardName("conga_line")} count as more Loud when it repeats?`],
    },
  ],
  [c("deluxe_cage")]: [
    {
      id: "deluxe-double",
      q: `Does ${cardName("deluxe_cage")} work on ${cardName("double_up")}?`,
      a: `Only on the ${cardSays("double_up", "bars")} bars it puts up first, which become ${more(cardSays("double_up", "bars"), cardSays("deluxe_cage", "barsUp"))}. Then your bars double, and ${cardName("deluxe_cage")} adds nothing to that.`,
      also: [`What do ${cardName("deluxe_cage")} and ${cardName("double_up")} do together?`, `Does ${cardName("deluxe_cage")} add to the doubled bars?`],
    },
  ],
  [c("flicker")]: [
    {
      id: "flicker-first",
      q: `If ${cardName("flicker")} is my first card, do the Chills frighten twice?`,
      a: `No. It turns each Chill into ${FLICK} Fright first, and then there are no Chills left to frighten.`,
      also: [`Do Chills land before ${cardName("flicker")} uses them?`, `Do Chills still hit when I play ${cardName("flicker")} first?`, `Do I get the Chills and the ${FLICK} Fright each?`],
    },
  ],
  [c("go_viral")]: [
    {
      id: "viral-gain",
      q: `Does doubling my Hype with ${cardName("go_viral")} count as gaining Hype?`,
      a: `Yes. Going from ${HYPE} to ${2 * HYPE} is ${HYPE} Hype gained: ${HYPE} Block with ${cardName("front_row")}, and with ${cardName("superfan")} it makes ${cardName("go_viral")} ${HYPE * cardSays("superfan", "hypeLoud")} louder.`,
      also: [`Does ${cardName("go_viral")} give Block with ${cardName("front_row")}?`, `Does ${cardName("go_viral")} get louder with ${cardName("superfan")}?`, "Is doubled Hype Hype a card gives?"],
    },
  ],
  [c("previously_on")]: [
    {
      id: "extra-card",
      q: "What counts as an extra card?",
      a: `Every card that comes to your hand in a turn beyond the ${numberWord(game.content.tuning.draw)} you are dealt, whatever brings it: a card that draws, or ${trophy("clipboard")} in your first turn. The hand ${cardName("wait_for_it")} keeps doesn't count, and neither does a card that comes back to your hand once you have played it.`,
      also: ["Which cards are extra cards?", `Do ${trophy("clipboard")} count for ${cardName("previously_on")}?`, `What does ${cardName("previously_on")} count?`],
    },
  ],
  [c("night_shift")]: [
    {
      id: "night-shift-extra",
      q: `Does ${cardName("night_shift")} count for ${cardName("previously_on")}?`,
      a: `Yes. The card it draws you each turn is an extra card, so ${cardName("previously_on")} frightens ${cardSays("previously_on", "scareByDrawn")} more.`,
      also: [`Is the card ${cardName("night_shift")} draws an extra card?`, `Do ${cardName("night_shift")} and ${cardName("previously_on")} work together?`],
    },
  ],
  [c("not_you")]: [
    {
      id: "not-you-burst",
      q: `Does ${cardName("not_you")} count as the cage bursting?`,
      a: "No. The thing gets out halfway to breaking, and its hits are no harder for it. An open dare stays open.",
      also: [`Does a thing hit harder after ${cardName("not_you")} lets it out?`, `Do I lose my dare if I play ${cardName("not_you")}?`, `Is ${cardName("not_you")} a burst?`],
    },
  ],
  [c("leave_the_light_on")]: [
    {
      id: "pizza-pays",
      q: `Do I get prize money for whoever comes for ${cardName("leave_the_light_on")}?`,
      a: "No. But they count for your dares, for every card that counts what is in the cage, and for how many cards you choose from after the fight. The door has to hold them like anybody else.",
      also: [`Do the ones from ${cardName("leave_the_light_on")} count for a dare?`, `Can I win ${cardName("last_to_leave")} with ${cardName("leave_the_light_on")}?`, `Why does the cage pay 0 after ${cardName("leave_the_light_on")}?`],
    },
  ],
  [c("hundred_days")]: [
    {
      id: "hundred-dare",
      q: `Does ${cardName("hundred_days")} count as my next door for a dare?`,
      a: `Yes. It shuts in only one thing, so it loses a dare for ${cardSays("last_to_leave", "bet")} or more, unless that thing counts as 2.`,
      also: [`Does ${cardName("hundred_days")} lose me my dare?`, `Do I lose ${cardName("last_to_leave")} if I play ${cardName("hundred_days")}?`, `Does ${cardName("hundred_days")} count as shutting the door?`],
    },
  ],
  [c("double_dare")]: [
    {
      id: "double-dare-held",
      q: `Do I win ${cardName("double_dare")} if I hold the door?`,
      a: `No. A held door loses it. Your bars have to hold the push by themselves, with ${cardSays("double_dare", "betTight")} or fewer left over.`,
      also: ["I was 1 bar short and held the door, did I win the dare?", `Does holding the door count as ${cardSays("double_dare", "betTight")} bars or fewer?`],
    },
  ],
  [c("nothing_up")]: [
    {
      id: "nothing-up-counts",
      q: `Does a card I can't play lose ${cardName("nothing_up")}?`,
      a: "Yes. As the door shuts, every card still in your hand counts, whether you can play it or not.",
      also: ["Does Buffering in my hand lose the dare?", "What if my last card has nobody left to aim at?", `Do I have to play my whole hand for ${cardName("nothing_up")}?`],
    },
  ],
  [c("final_round")]: [
    {
      id: "force-fits",
      q: `Who does ${cardName("final_round")} shut in?`,
      a: `The one that pushes hardest, if your bars hold it, then each of the others that still fits beside it. After ${cardName("brace")} your Block holds with them. Whoever does not fit gets out, but that is no burst, so its hits get no harder. While you hold the card up, each that is shut in has a ring, and over the rest it says that they get out.`,
      also: [`Does ${cardName("final_round")} hold the door?`, `Does ${cardName("final_round")} cost me health?`, `Is what gets out with ${cardName("final_round")} a burst?`, `What does ${cardName("brace")} do for ${cardName("final_round")}?`],
    },
  ],

  // ---- trophies --------------------------------------------------------------------------------------------------------------
  [r("indoor")]: [
    {
      id: "indoor-quiet",
      q: `Do Loud 1 cards count as quiet with ${trophy("indoor")}?`,
      a: `Yes. They make no noise, so they are quiet: ${cardName("cold_spot")} counts them, and one can be the first Quiet card of the turn for ${trophy("laugh_track")}.`,
      also: [`Does ${cardName("cold_spot")} count Loud 1 cards if I have ${trophy("indoor")}?`, `Does ${cardName("surprise")} set off ${trophy("laugh_track")} with ${trophy("indoor")}?`, "Is a silent card a quiet card?"],
    },
  ],
  [r("found_footage")]: [
    {
      id: "footage-any-number",
      q: `Is ${trophy("found_footage")}'s price ${DREAD_TROPHY.footagePush} push for each Chill?`,
      a: `No. A thing with Chills pushes ${DREAD_TROPHY.footagePush} more, whether it has one Chill or ten.`,
      also: [`How much harder do they push with ${trophy("found_footage")}?`, "Do things push more the more Chills they have?"],
    },
  ],
  [r("seekers_lamp")]: [
    {
      id: "lamp-once",
      q: `Does ${trophy("seekers_lamp")} add ${LAMP.push} push each time I aim at a thing?`,
      a: `No. A thing you have aimed at pushes ${LAMP.push} more, however many cards you aim at it. The ${LAMP.fright} more Fright comes with every one of them.`,
      also: [`Does ${trophy("seekers_lamp")} add up?`, `If I aim three cards at it does it push ${3 * LAMP.push} more?`, "What is the price of the lamp?"],
    },
  ],

  // ---- 2026-12-28: what these five go with is his to find, so no answer names a card, a kind of card or another trophy ----
  [r("sticky_fingers")]: [
    {
      id: "fingers-draw",
      q: `Do I still draw ${numberWord(game.content.tuning.draw)} cards with ${trophy("sticky_fingers")}?`,
      a: `Yes. You draw ${numberWord(game.content.tuning.draw)} each turn, on top of the cards that stayed.`,
      also: [`Do I get a new hand each turn with ${trophy("sticky_fingers")}?`, "Do I draw as many cards if some stayed in my hand?"],
    },
    {
      id: "fingers-most",
      q: `How many cards can I hold with ${trophy("sticky_fingers")}?`,
      a: `${game.content.economy.handCap}. With that many in your hand you draw no more.`,
      also: [`What is the most cards ${trophy("sticky_fingers")} can keep?`, "How big can my hand get?"],
    },
  ],
  [r("top_hat")]: [
    {
      id: "hat-turn-end",
      q: `Does ${trophy("top_hat")} draw when my turn ends and my hand is thrown away?`,
      a: "No. It draws only during your turn.",
      also: [`Does ${trophy("top_hat")} count the end of my turn?`, `Do I get cards from ${trophy("top_hat")} if I end my turn with cards left?`],
    },
    {
      id: "hat-card-done",
      q: `When does ${trophy("top_hat")} look at my hand?`,
      a: "Once the card you played is done. If that card put another in your hand, your hand isn't empty.",
      also: [`Why did ${trophy("top_hat")} not draw after my last card?`, `When exactly does ${trophy("top_hat")} draw?`],
    },
  ],
  [r("newton")]: [
    {
      id: "cradle-whom",
      q: `Which thing does the spare Fright hit with ${trophy("newton")}?`,
      a: "The loose thing that needs the most Fright to break. If nothing else is loose, it is gone.",
      also: [`Where does the spare Fright go with ${trophy("newton")}?`, `Can I choose what ${trophy("newton")} hits?`],
    },
    {
      id: "cradle-again",
      q: `Can ${trophy("newton")} break a second thing?`,
      a: "Yes. Whatever that one has no need of goes on to the next.",
      also: [`Does ${trophy("newton")} go on more than once?`, `Can one card break three things with ${trophy("newton")}?`],
    },
    {
      id: "cradle-push",
      q: `Is there still extra push with ${trophy("newton")}?`,
      a: "Yes. Noise still adds extra push to what is in your cage already.",
      also: [`Can things still get extra push with ${trophy("newton")}?`, `Does noise still panic the cage with ${trophy("newton")}?`],
    },
  ],
  [r("baby_monitor")]: [
    {
      id: "monitor-breaks",
      q: `Can ${trophy("baby_monitor")} break a thing?`,
      a: "Yes, if the door shuts during your turn. When it shuts as your turn ends, the Fright stops 1 short.",
      also: [`Can ${trophy("baby_monitor")} make a thing run in?`, `Does ${trophy("baby_monitor")} ever run anything into the cage?`],
    },
    {
      id: "monitor-held",
      q: `Does ${trophy("baby_monitor")} work when I hold the door?`,
      a: "Yes. The door shuts all the same. If the cage bursts no door shuts, and nothing is frightened.",
      also: [`Does holding the door set off ${trophy("baby_monitor")}?`, `Does ${trophy("baby_monitor")} count a held door?`],
    },
    {
      id: "monitor-push",
      q: `Does ${trophy("baby_monitor")} count extra push?`,
      a: "Yes. It takes all the push in the cage as the door shuts, and half of that, rounded down.",
      also: [`Is extra push part of what ${trophy("baby_monitor")} halves?`, `Does ${trophy("baby_monitor")} round down?`],
    },
  ],
  [r("oven_mitts")]: [
    {
      id: "mitts-when",
      q: `Does the Block from ${trophy("oven_mitts")} stop this turn's hits?`,
      a: "Yes. You get it before anything hits you.",
      also: [`Do I get the Block from ${trophy("oven_mitts")} in time?`, `Does ${trophy("oven_mitts")} help against the hits right after END TURN?`],
    },
  ],

  // ---- the things of the first two acts --------------------------------------------------------------------------------------
  // 2026-12-24: soldiers, staff and famous numbers stand where moths, chairs and shoes stood. Who somebody is, is asked of
  // them as what they do is: a player who knows none of the names asks that first. In the game's own words, never the SCP Wiki's.
  "e:beast_moth": [
    {
      // Not "What is a D-Class?": the ask box reads "What does the D-Class do?" as the same question, and that one wants its moves.
      id: "d-class-who",
      q: "Who are the D-Class?",
      a: "A D-Class is one of the Foundation's prisoners, in orange. While he is loose he hits you like anybody else, and he runs into your cage right behind whoever runs in first.",
      also: ["Who are the men in orange?", "Who are the prisoners?"],
    },
    {
      id: "class-stays-out",
      q: "Why didn't the D-Class follow the others in?",
      a: "A Fox Shield holds a D-Class who stands right behind him, so that one stays out until the shield runs in.",
      also: ["The prisoner stayed outside", "Why won't the D-Class run into the cage?"],
    },
  ],
  "e:beast_guard": [
    {
      id: "guard-shuts",
      q: "Why did the door shut in the middle of my turn?",
      a: `Site Security has his pole on your cage's door while he is loose, and shuts it as soon as a card has run something in. With too few bars up, all that is in there walks out again, at ${burstShare} the Fright it breaks at, or less.`,
      also: ["Why did the thing I caught walk straight out again?", "Who shut my cage?", "What is the long pole on my cage?"],
    },
    {
      id: "guard-no-hold",
      q: "Can I hold the door when Site Security shuts it?",
      a: "No. When Site Security shuts the door on too few bars, nobody asks you: what ran in walks straight out. You lose no health, your bars stay up, and it hits no harder for it.",
      also: ["Can I pay health when Site Security slams the door?", "Does he ask me before he shuts the door?", "If it walks out past the guard, does it hit harder too?", "Do I lose my bars when the guard lets it out?"],
    },
    {
      id: "guard-himself",
      q: "Does Site Security shut the door when he runs in himself?",
      a: "No. In the cage he shuts nothing, so your bars can go up after he has run in. If another Site Security is still loose, that one shuts the door on him.",
      also: ["What if the guard is the one I scare in?", "Do I need my bars up before the last guard breaks?", "What if both guards run in at once?"],
    },
    {
      id: "guard-dare",
      q: "If Site Security shuts the door on one thing, do I lose my dare on two?",
      a: "Yes. His door is your next door, so it judges the dare. With too few bars the thing walks out, no door has shut, and the dare stays open.",
      also: ["Does his door count for my dare?", "What if he shuts it on my dare and my bars are short?"],
    },
  ],
  "e:beast_hands": [
    {
      id: "nine-tailed-fox",
      q: `What is ${FOX.name}?`,
      a: `${FOX.name} is Mobile Task Force ${FOX.number}, the soldiers the Foundation sends when things get out of their cells. The Fox Shield and the Fox Breacher are two of its people.`,
      also: [`Who are the ${FOX.name}?`, "Who are the soldiers?", "Who are the foxes?", "Who sent the soldiers?"],
    },
    {
      id: "unit-number",
      q: "What is the number after a soldier's name?",
      a: `The number is his Mobile Task Force's. The Foundation has many of them, each with a number and a name: ${FOX.number} is ${FOX.name}, and ${RED.number} is ${RED.name}. It changes nothing in a fight.`,
      also: [`What does ${FOX.number} mean?`, `What does ${RED.number} mean?`, "What is a Mobile Task Force?", "What does MTF mean?"],
    },
  ],
  "e:beast_a3_captain": [
    {
      id: "captain-who",
      q: "Who is the Fox Captain?",
      a: `The Fox Captain is the officer of ${FOX.name}, the one with no helmet and a red baton. In your cage he beats time with it for everyone in there, and pushes harder the more they are.`,
      also: ["Who is the officer?", "Who is the one with the red baton?"],
    },
    {
      id: "captain-pushes",
      q: "Why does the Fox Captain push harder than his number?",
      a: `Each one in the cage with him makes the Fox Captain push ${EACH} harder, soldier or not. Alone in there he pushes ${CAPTAIN}, and with two others ${CAPTAIN + 2 * EACH}.`,
      also: ["Why does he push harder?", "Why does the captain push more?", "What makes the Fox Captain push harder?", "How hard does the Fox Captain push?"],
    },
  ],
  "e:beast_a2_chair": [
    {
      id: "chair-breaks-next",
      q: "Can the Fright a Researcher passes on break the next one?",
      a: "Yes. What a Researcher doesn't need goes on to the next loose one behind him, or to the nearest in front if there is none, and can run that one in too. With nobody else loose it is gone.",
      also: ["Where does it go if I scare the Researcher too much?", "Does it pass from one Researcher to the other?", "Does extra Fright on a Researcher hit someone else?"],
    },
  ],
  "e:beast_shoes": [
    {
      id: "not-in-picture",
      q: "Why can't I see SCP-966?",
      a: "SCP-966 is in the picture for one card and out of it for the next, and while it is out nothing your next card does reaches it. The front one is out for your 2nd, 4th and 6th card of a turn, and a second one for your 1st, 3rd and 5th.",
      also: ["Where did SCP-966 go?", "Why did my card miss SCP-966?", "Why is SCP-966 invisible?", "Why can't I hit SCP-966?", "Why does SCP-966 disappear?"],
    },
    {
      id: "every-card-counts",
      q: `Does ${cardName("put_up_bars")} count as one of the cards for SCP-966?`,
      a: `Yes. Every card you play counts, whatever it does, so if you open with ${cardName("put_up_bars")}, your next card misses the front one. The count starts again each turn.`,
      also: ["Do bars cards count for every second card?", "Does a card I don't aim at SCP-966 count?"],
    },
  ],
  "e:beast_tapper": [
    {
      id: "statue-quiet",
      q: "Does SCP-650 still get into the cage if I play quiet cards?",
      a: "Yes. However many you play, SCP-650 stands in the cage as your turn ends. After one Loud card it stays out that turn.",
      also: ["Can I play cards in a turn without a sound?", "Can I play bars and have it walk in by itself?"],
    },
  ],
  "e:beast_old_wing": [
    {
      id: "old-bars",
      q: "I had enough bars, why didn't they hold SCP-4975?",
      a: `Only bars that stood as your turn began hold SCP-4975. Those you put up this turn count from next turn on.`,
      also: ["Why don't my new bars count?", "Which bars count for SCP-4975?"],
    },
  ],
  "e:beast_scp_096": [
    {
      id: "shy-noise",
      q: `Does ${cardName("hello")} make SCP-096 run at me?`,
      a: `No. Only a card you aim at SCP-096 is a look. ${cardName("hello")} is aimed at nobody, and frightens it all the same.`,
      also: ["Does a card for the whole room count as looking at it?", "Can noise set off 096?"],
    },
  ],
  "e:beast_scp_939": [
    {
      id: "blind-breath",
      q: "Why does SCP-939 bite me when I play nothing Loud?",
      a: "It hears you breathe. After three turns running without a Loud card it bites you once, after four twice, and once more for each quiet turn after that. On Hard it starts after two. One Loud card covers it, and it has to start listening again.",
      also: ["Why did 939 bite me after a quiet turn?", "How long can I stay quiet before SCP-939 finds me?", "How many turns do I have in front of SCP-939?"],
    },
    {
      id: "blind-hushed",
      q: "If something takes my noise away, does SCP-939 still bite?",
      a: `No. A card whose noise ${trophy("indoor")} takes away brings no bite. With ${trophy("earplugs")} your card is still loud outside the cage, so SCP-939 still bites for it.`,
      also: [`Does 939 hear a card under ${trophy("indoor")}?`, `Do ${trophy("earplugs")} work on the blind one?`],
    },
  ],
  "e:beast_grey": [
    {
      id: "grey-takes-card",
      q: "Is the card the Grey Man makes me lose gone for good?",
      a: "No. It goes to your discard pile, and you draw it again once that pile is shuffled. It doesn't count as used up.",
      also: ["Does he destroy my cards?", "Is a card the Grey Man throws out used up?", `Does a discarded card count for ${cardName("bargain_bin")}?`, "Is my card gone for the fight when the field takes it?"],
    },
    {
      id: "grey-sign",
      q: `What is the +${COUNT} on the Grey Man?`,
      a: `The +${COUNT} means each of the Grey Man's hits lands ${COUNT} harder. It goes up by ${THINGS.grey.counts!} with each move of his, even one a prize takes. His push stays ${THINGS.grey.push}.`,
      also: ["Why does he hit harder every turn?", "What does growing hits mean?", `Does +${COUNT} mean he pushes more?`, "Does a prize stop the Grey Man from getting stronger?"],
    },
  ],
  "e:beast_a2_scp_914": [
    {
      id: "machine-this-fight",
      q: "Does SCP-914 ruin my card for the whole run?",
      a: "No. Whatever SCP-914 does to a card lasts for this fight. After it your deck is as it was before, and you keep neither the upgrade nor the copy.",
      also: ["Does 914 destroy my card for good?", "Do I keep the card SCP-914 upgraded?", "Do I keep the copy SCP-914 made?", "What happens after the fight to a card SCP-914 changed?"],
    },
  ],
  "e:beast_a2_security": [
    {
      id: "net-does",
      q: "What does the net do?",
      a: "The net of a loose Red Right Hand takes every card past four out of your hand, and holds them until he runs into your cage. Site Security's net is only a blow, and takes no card.",
      also: ["What is the net for?", "Why do I only have four cards?", "Where did my fifth card go?", "Who has my card?", "Why are my cards in a net?"],
    },
    {
      id: "net-back",
      q: "When do I get my cards back from his net?",
      a: "The moment the Red Right Hand who has them runs into your cage. His net opens, and you can play the cards in it the same turn.",
      also: ["How do I get my cards out of the net?", "Are the cards in the net lost?"],
    },
  ],
  "e:beast_a2_quiet": [
    {
      id: "dots-name",
      q: "Why does it have dots for a name?",
      a: "●●|●●●●●|●●|● comes for whoever writes its number down, so nobody on the Site does. Count the dots in each group, and you have the number.",
      also: ["What do the dots mean?", "What is the thing with the dots called?", "What is the number of the one with the dots?"],
    },
  ],

  // ---- the things of the last act --------------------------------------------------------------------------------------------
  "e:beast_a3_gate_one": [
    {
      id: "doorman-unlocks",
      q: "I shut the last boss in, why is he out again?",
      a: `The Doorman unlocks his own cell once, whether the door or ${cardName("hundred_days")} shut it, and comes back changed. Shut him in a second time, and he stays in.`,
      also: ["Do I have to beat the Doorman twice?", `Does ${cardName("hundred_days")} hold the Doorman?`, "Is the fight not over when he is in the cage?"],
    },
  ],
  "e:beast_a3_extra_dog": [
    {
      id: "dog-gets-up",
      q: "If I catch the last other one, does SCP-023 hit me at once?",
      a: `Yes. SCP-023 looks round after the door has shut, and with nothing else loose it gets up and hits you ${times(ACT_THREE_THINGS.extra_dog.besides![0]!.times)} that same turn.`,
      also: ["Does the dog attack the turn I shut the other one in?"],
    },
  ],
  "e:beast_a3_scp_3125": [
    {
      id: "went-on-lost",
      q: "If I go on with Ruth and lose, did I still win?",
      a: "No. The whole run is lost then. Take the W after the Doorman, and the run is won.",
      also: ["Is the run won if I lose after the last boss?", "Do I lose the run if I don't go on?"],
    },
    {
      // 2026-12-25, as asked: she says that she is coming, and stands there a fight later.
      id: "where-is-ruth",
      q: "Ruth said she was coming. Where is she?",
      a: "Behind you. The airlock lets one person through at a time, and you went first.",
      also: ["Why is Ruth not in the first fight with SCP-3125?", "When does Ruth come in?"],
    },
  ],

  // 2026-12-23: a trophy that not every act offers, and nothing on its page said so. 2026-12-28: The Loud Hawk is the only one left, and its answer said
  // "only in the last act" where it is what the first boss leaves.
  ...Object.fromEntries(
    inSomeActs.map(({ id, name, from }) => [
      `r:${id}`,
      [{ id: `${id.replace(/^beast_/, "").replaceAll("_", "-")}-comes`, q: `When can I be offered ${name}?`, a: `${name} is offered ${from}.`, also: [`Where do I get ${name}?`, `Why do I never see ${name}?`] }],
    ]),
  ),
  // 2026-12-24: left its words for its page.
  [`r:${trophyId("clearance")}`]: [
    {
      id: "clearance-last",
      q: `Can ${TROPHIES.clearance.name} end my run?`,
      a: "No. It never takes your last health.",
      also: [`What if I have 1 health with ${TROPHIES.clearance.name}?`],
    },
  ],
};
