// The questions a player asks of the Beast that a page's lines leave to be worked out, each with its answer in one line
// (packages/wiki/src/registry.ts `Question`). They stand on the page that answers them, in the game and on the hosted
// wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played or read off the run: test/wiki-questions.test.ts holds a proof for each id here, and fails for
//   a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, its first sentence names what it is about, and it opens with "Yes." or
//   "No." where every way of asking it can be answered so.
// - Every number and every name is read from the pack (pack.ts).
// - It says what happens, and gives no advice: 2026-12-22, a reader found three lines on these pages that told him how to play.
// - `also` are other ways to say the question. Nothing shows them.
//
// "Break" is the word of the marks on a thing's line (client/cage.tsx: "3 more Fright to break", "Exact break") and
// "without terrifying it" the owner's (2026-12-21, docs/yard/BRIEF.md 5.73): the pages say Fright, nerve and panic, so a
// question in those words found no page (the hosted ask, 2026-12-22). The rest are the questions of sixty a player might
// ask that the hosted ask refused or answered thinly, or that its page answered wrongly (the same day).

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { trophyId } from "../content/keys.ts";
import { COMMENTARY } from "../mechanics/cage/ops/show.ts";
import { acts, actsNamed, bagFree, bossesBefore, bossHeals, burstShare, cage, cardName, cardPrices, cardSays, cellOf, dare, doorPrice, exampleNerve, hardAnAct, hardCard, hardMore, hardNerve, hardPays, hardTrophies, healsAFight, inSomeActs, manyHits, numberWord, ownMarkup, readMakes, removal, restHeals, share, trophyPrices } from "./pack.ts";

/** The Fright the example of a thing's line has: any number short of its nerve. */
const SOME_FRIGHT = 10;
const hypeOf = (k: "hype_man" | "turn_it_up"): number => cardSays(k, "hype");
/** The least a loud card is for what reads "each Loud of 3 or more". */
const big = cage.bigLoud;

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
      a: "A thing you didn't aim at runs into the cage when other Fright breaks it: a card's Loud, a card that frightens every loose thing, or its Chills. A few things run in with another, and each says so on it.",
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
      a: "Each time counts as a card you aim at it. So the more Fright it takes when aimed at, Megaphone's Fright and the Hype a thing gives come each time, and Got You Again counts each time too. Its Loud lands once.",
      also: ["Does Over Your Shoulder count twice?", "Does Peekaboo count as three cards?", "Does more Fright when aimed at work on each hit?", "Does Megaphone work on every hit of a card?", "What does each time counts as a card you aim at it mean?"],
    },
  ],
  "t:cage": [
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
      a: `If the bars are short as your turn ends, you choose. Hold the door and lose ${doorPrice} health for each bar short, and it shuts. Or let the cage burst, and everything in it gets out at ${burstShare} the Fright it breaks at and hits harder.`,
      also: ["What if the bars are short?", "What if the push is more than my bars?"],
    },
  ],
  "t:hold-the-door": [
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
      id: "next-move",
      q: "How do I know what a thing will do next?",
      a: `The sign over a thing shows its next move. A fist with a number is a hit for that much, and ${manyHits.times}×${manyHits.amount} is ${numberWord(manyHits.times)} hits of ${manyHits.amount}.`,
      also: ["What are the signs over their heads?", "What does the fist mean?"],
    },
    {
      id: "winds-up",
      q: "What does the hollow fist over a thing mean?",
      a: "The thing is winding up. It hits nobody this turn, and the number beside the hollow fist is what it hits for next turn. One that strikes a turn later still has nothing over it yet: point at it, and it says when. A thing shut in before then never lands it, and Block takes it as any hit.",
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
      a: "The door with an arrow means the thing calls one more thing into the fight on its next move. Some rooms also send more in, once you shut in the first ones, and on Hard some do as turn two starts. A dark figure is who comes next. At the door on Hard, the number over it is what it hits for first.",
      also: ["Why did another one come in?", "What is the arrow and door sign?"],
    },
  ],
  "t:hiding": [
    {
      id: "hiding-mark",
      q: "What does the question mark over a thing mean?",
      a: `The question mark means the thing is hiding, so you can't see its next move. Aim any card at it and its move shows. ${cardName("found_you")} finds every hiding thing at once.`,
      also: ["How do I find a hiding thing?", "How do I see a hidden intent?", "Why can't I see what it will do?"],
    },
  ],
  "t:hype": [
    {
      id: "hype-use",
      q: "What does Hype do?",
      a: `Hype makes some cards stronger. ${cardName("unboxing")} frightens a thing ${cardSays("unboxing", "scareByHype")} more for each Hype you have. ${cardName("big_reveal")} spends all your Hype to frighten every loose thing ${cardSays("big_reveal", "reveal")} for each. Hype does nothing without a card or a trophy that uses it.`,
      also: ["What is Hype for?", "How do I use Hype?"],
    },
    {
      id: "hype-get",
      q: "How do I get more Hype?",
      a: `Cards give you Hype: ${cardName("hype_man")} gives ${hypeOf("hype_man")} and ${cardSays("hype_man", "hypeByLoose")} more for each loose thing, ${cardName("turn_it_up")} gives ${hypeOf("turn_it_up")}, ${cardName("wait_for_it")} gives ${cardSays("wait_for_it", "hypeByLeft")} for each card left in your hand as your turn ends, and ${cardName("go_viral")} doubles what you have. After ${cardName("thumbnail")} or ${cardName("like_sub")}, a thing gives you Hype each time a card frightens it.`,
      also: ["Which cards give Hype?", "How do I build Hype?"],
    },
  ],
  "t:cell": [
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
      a: `A lost dare costs you ${dare.forfeit} health at the start of the next turn, and ${dare.step} more for each dare that was still open when you took it. If the door that lost it ended the fight, you pay at the start of the next fight.`,
      also: ["How much does a lost dare cost?", "What do I lose if I fail a dare?"],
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
      a: `A thing that got out in a burst hits ${share(cage.cornerBps)} again as hard for each burst it got out in, until a door shuts on it.`,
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
      id: "upgrade",
      q: "How do I make a card better?",
      a: `Go to a Rest stop, the bed on the map, and choose Read in place of rest. You pick as many as ${readMakes} cards, and each stays better for the whole run. Right-click a card, or hold it, to see it made better.`,
      also: ["Where do I upgrade cards?", "How do I get upgraded cards?", "How do I see a card made better?"],
    },
  ],
  "t:shop": [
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
  ],
  "t:trophy": [
    {
      id: "get-trophies",
      q: "How do I get trophies?",
      a: `You get trophies from the open lockers after your first fight, from Hard fights, from Stores on the map, from the Shop, and from the boss of the first ${bossesBefore} acts.`,
      also: ["Where do trophies come from?", "How do I get more trophies?"],
    },
  ],
  "t:hard": [
    {
      id: "hard-differs",
      q: "What is different on Hard?",
      a: `On Hard, each boss and each Hard fight's big thing takes at least ${hardNerve} more Fright to break. Your deck starts with ${hardCard}, a card that can't be played. After an act's boss you heal ${bossHeals("hard")} your missing health, not all of it. ${hardMore.join(" ")}`,
      also: ["How much harder is Hard?", "What does Hard change?"],
    },
  ],
  // 2026-12-23: a trophy of Act 2 or 3 is not in Act 1's offers, and nothing on its page said so.
  ...Object.fromEntries(
    inSomeActs.map(({ id, name, from }) => [
      `r:${id}`,
      [{ id: `${id.replace(/^beast_/, "").replaceAll("_", "-")}-comes`, q: `When can I be offered ${name}?`, a: `${name} is offered ${from}.`, also: [`Where do I get ${name}?`, `Why do I never see ${name}?`] }],
    ]),
  ),
  // 2026-12-23: left its words for its page.
  [`r:${trophyId("commentary")}`]: [
    {
      id: "commentary-loud",
      q: `Why did a card that gives Hype draw nothing with ${COMMENTARY.name}?`,
      a: `It was a quiet card. The Loud that ${COMMENTARY.name} adds frightens things, but it draws nothing.`,
      also: [`Does the Loud from ${COMMENTARY.name} draw a card?`],
    },
  ],
};
