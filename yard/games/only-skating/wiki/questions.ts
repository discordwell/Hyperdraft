// The questions a player asks of Only Skating, each answered in a line or two the way somebody across the table would
// (packages/wiki/src/registry.ts `Question`). They stand on the page that answers them, and the ask box gives the answer
// at once to one asked in other words.
//
// - An answer opens with yes or no where the question can be answered so, and is whole without its page.
// - Every number is read from the pack, and every answer is played: test/wiki-questions.test.ts holds a proof for each id
//   here and fails for a question with none. Change an answer and its proof together.
// - `also` are other ways to say a question, `ASKS` the words a player brings for a page. Nothing shows either. The answer
//   is given to an `also` as it stands, so its own "Yes." or "No." is right for each of them: the same thing asked the
//   other way round is left out, and finds its way here by its words.
// - A page's id is a term's `t:`, a card's `c:`, a part's `r:`, a foe's `e:`, a rule's or a page's `u:` (registry.ts
//   `pageOf`). A fight has no page of its own: what is asked of one stands with the spots or with whoever is in it.
// - What the game keeps to itself is kept here: no answer names a foe she has yet to meet, says who lives in the
//   undercity, or hints at the golden hand or the last ending. The last act's foes have their pages held back until it, and
//   what is asked on them with them.

import { dealsOf, goldRange, opsIn } from "../../../packages/core/src/index.ts";
import { healsBetween } from "../../../packages/wiki/src/heals.ts";
import type { OwnPage, Question } from "../../../packages/wiki/src/registry.ts";
import { gods, story } from "../bible/story.ts";
import { BESIDE2 } from "../content/act2.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { STARTER, fight, foe, wayOf } from "../content/keys.ts";
import { MAP, STASH } from "../content/map.ts";
import { PARK_LEVEL } from "../content/park-level.ts";
import { PARTS } from "../content/parts.ts";
import { SIGN_HERE_DEF } from "../mechanics/debt/fight.ts";
import { debtPrice } from "../mechanics/debt/price.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { spinTimes } from "../mechanics/line/bar.ts";
import { THIRD } from "../mechanics/line/cardop.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { crowdAdds } from "../mechanics/line/crowd.ts";
import { DEEP } from "../mechanics/line/deep-pool.ts";
import { KEEPS_DOWN, getsUpTrait } from "../mechanics/line/habits.ts";
import { PRICE } from "../mechanics/line/priced.ts";
import { KIND_WORD, shareWord } from "../mechanics/line/say.ts";
import { gateOf } from "../mechanics/line/spot-verbs.ts";
import { heldAt } from "../mechanics/line/spots2.ts";
import { KEPT_AT, KEPT_FROM } from "../mechanics/line/spots3.ts";
import { COLLECTION, LORD, POT, plateOf } from "../mechanics/line/spots-bosses.ts";
import { stepsSaid } from "../mechanics/line/stale.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { GOD_TRICK_NAME, numberWord } from "../mechanics/line/words.ts";
import type { ActKey } from "../mechanics/types.ts";
import { KINDS, LINE } from "../mechanics/types.ts";

const t = lineTuning(game);
const d = debtTuning(game);
const eco = game.content.economy;
const draw = game.content.tuning.draw;
/** What the nth spin on the bar adds to the multiplier. */
const spinAdds = (n: number): number => spinTimes(t, n, false) - spinTimes(t, n - 1, false) + t.adds.perTrick;
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const times = (x: number): string => `×${Number(x.toFixed(2))}`;

// ---- cards, and what a landing counts ------------------------------------------------------------------------------------

const card = (k: CardKey): string => POOL[k].name;
const points = (k: CardKey): number => POOL[k].points![0];
/** What a card as dealt says of an act of its clauses: Overrotate's 3 health, Handrail's 8 Block. */
function says(k: CardKey, act: ActKey): number {
  const does = POOL[k].fx?.[0].flatMap((c) => c.do).find((x) => x.act === act);
  if (does === undefined) throw new Error(`wiki/questions.ts: ${card(k)} does not say ${act}`);
  return does.n;
}
/** What a reader's points come to with so many of what it counts. */
const reads = (k: CardKey, n: number): number => points(k) + POOL[k].reader!.per[0] * n;
/** What Slow Grind's points are after so many rides. */
const slow = (rides: number): number => points("slow_grind") * says("slow_grind", "times") ** rides;
/** What a landing's tricks are multiplied by with so many spins and so many other symbols on the bar, of `kinds` kinds in all. */
const lands = (spins: number, others = 0, kinds = 1): number => spinTimes(t, spins, false) + (spins + others) * t.adds.perTrick + (t.adds.kinds[kinds] ?? 0);
/** Two tricks of a new deck, of two kinds: their points, and what they land for. */
export const PAIR = { cards: [card("ollie_180"), card("ollie_flip")], points: points("ollie_180") + points("ollie_flip"), lands: Math.floor((points("ollie_180") + points("ollie_flip")) * lands(1, 1, 2)) } as const;
/** One flip on the bar, and a Kickflip landed with it. */
const one = lands(0, 1);
const kick = points("kickflip") * one;
const HALF = shareWord(t.stale.steps[1]!);
/** The closing-in hits of the first rides in a row. */
const closing = (n: number): number => t.closing.first * t.closing.times ** n;
const blocks = (k: CardKey): boolean => POOL[k].block !== undefined;
/** Cards by their names with how many of each: "three Ollies, two Board Ups and a Boneless". */
function counted(keys: readonly CardKey[]): string {
  const all = [...new Set(keys)].map((k) => ((n) => (n === 1 ? `${/^[AEIOU]/.test(card(k)) ? "an" : "a"} ${card(k)}` : `${numberWord(n)} ${card(k)}s`))(keys.filter((x) => x === k).length));
  return `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
}

// ---- the people against her ------------------------------------------------------------------------------------------------

const foeName = (k: FoeKey): string => game.content.enemies[foe(k)]!.name;
/** A foe's move by its place among his moves. */
const moveOf = (k: FoeKey, i: number): string => game.content.enemies[foe(k)]!.pattern.actions[i]!.name;
/** What a word of a foe's to the line says its number is, on Regular and on Hard. */
function wordOf(k: FoeKey, ev: string): readonly [regular: number, hard: number] {
  const of = (hard: boolean): number => {
    const ops = game.content.enemies[foe(k)]!.pattern.actions.flatMap((a) => opsIn(hard ? (a.hardEffect ?? a.effect) : a.effect));
    return ops.flatMap((o) => (o.op === "mech" && o.id === LINE && o.ev === ev && typeof o.n === "number" ? [o.n] : []))[0]!;
  };
  return [of(false), of(true)];
}
const [aim, hardAim] = wordOf("huntsman", "aim");
/** What Penance adds for each trick, the same on both. */
const [penance] = wordOf("sister", "penance");
/** How many Crawlers a call stops at, and how many are called in a fight. */
const calls = game.content.enemies[foe("crawler")]!.pattern.actions.flatMap((a) => opsIn(a.effect)).flatMap((o) => (o.op === "summon" ? [{ stand: o.upTo!, all: o.inAll! }] : []))[0]!;
/** How often a foe of a boss's place gets up again, in words. */
const often = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${numberWord(n)} times`);
/** Which way of Lord Alabaster's a fight is. */
const way = (k: string): string => wayOf(fight(k))!;

// ---- the road ----------------------------------------------------------------------------------------------------------------

const place = (key: string): string => game.content.cases[fight(key)]!.name;
const pays = (tier: "normal" | "elite" | "boss"): string => {
  const { lo, hi } = goldRange(eco, tier);
  return `${lo} to ${hi}`;
};
/** What a Stash may hold: its coin, and how many cards it takes out. */
const stashCoin = STASH.of.flatMap((x) => (x.gives === "gold" ? [x.n] : []))[0]!;
const stashOut = STASH.of.flatMap((x) => (x.gives === "deck" && x.does === "remove" ? [x.n] : []))[0]!;
const restHeals = Math.floor((eco.maxHp * eco.restHeal) / 10000);
/** What an act's end gives back of the health she has lost, in words, by the act it leads into and the setting. */
const back = (into: number, on: "regular" | "hard"): string => {
  const bps = healsBetween(game).find((h) => h.into === into)!.share[on];
  return bps === 10000 ? "all" : shareWord(bps / 10000);
};
/** The undercity's road: how many rows of the street it stands beside, to the first way up and to its end, and the row it leaves from. */
const [under] = MAP.detours!;
const beside = [under!.ways![0]! + 1, under!.road.length] as const;
const NTH = ["", "first", "second", "third", "fourth", "fifth"] as const;

// ---- the dark gods -------------------------------------------------------------------------------------------------------------

/** Each god with his kind: "spins for the Carver". */
const his = KINDS.map((k) => `${KIND_WORD[k].many} for ${gods[k].name}`);
/** The health of a Bailiff who comes for a first debt, in an act. */
const bailiff = (act: number): number => debtPrice(game, "grind", act, 0, []).bailiff.hp;
const most = [d.bailiff.most[0]!, d.bailiff.most[2]!] as const;
const pen = SIGN_HERE_DEF;
const penDraws = opsIn(pen.base.effect).flatMap((o) => (o.op === "draw" && typeof o.n === "number" ? [o.n] : []))[0]!;

/** The pages the game's words have and its rules, cards and terms do not. */
export const PAGES: readonly OwnPage[] = [
  {
    id: "parts",
    title: "Board parts",
    text: [
      "A board part is yours for the run, and does its work in every fight.",
      `You choose one of ${eco.eliteRelicOffer} after your first fight, after a hard fight and after a boss. A shop sells ${eco.fence.relics}, for ${eco.relicPrice.common} to ${eco.relicPrice.rare} coin.`,
      "When a part you are offered names a kind of card, your deck is drawn small under it and those cards are lit.",
    ].join("\n"),
    asks: ["part", "parts", "board part", "relic", "relics", "artifact", "artifacts", "trinket", "trinkets"],
  },
  {
    id: "undercity",
    title: "The undercity",
    text: [
      "A side road under Act 1. Two fights and a Stash, then a ladder back up, or one hard fight more.",
      "Its fights pay double coin. Nobody makes you go down.",
      "Win the hard fight at the end for a board part you can get nowhere else.",
    ].join("\n"),
    asks: ["undercity", "underground", "sewer", "sewers", "under the street", "side road"],
  },
  // The boards (deals/), each by its own sentence.
  {
    id: "deals",
    title: "Boards",
    text: [
      "Win a run on Hard, and Wheels has three boards for the next one. Take one, or ride your own.",
      "A board changes one rule for the whole run, and a win on it counts like any other.",
      ...dealsOf(game).map((b) => `${b.name}: ${b.face}`),
    ].join("\n"),
    asks: ["boards", "a board", "Wheels's boards", "after I win on Hard", "won on Hard", "take a board", "own board", ...dealsOf(game).map((b) => b.name)],
  },
];

/** The questions, by the page that answers them, the likeliest first. */
export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- a fight ---------------------------------------------------------------------------------------------------------------
  "t:fight": [
    {
      id: "win-a-fight",
      q: "How do I win a fight?",
      a: "Play cards to build up your line, then land it on a foe. A card you play hurts nobody. The landing does, and when the last foe falls you have won.",
      also: [
        "How do I win?", "How do I beat them?", "How do I kill a foe?", "How do I kill them?", "How do I attack?", "How do I hit them?", "How do I beat the enemies?", "How do I beat an enemy?", "How do I hurt them?", "How do I do damage?", "How do I deal damage?", "How do fights work?",
        "How does a fight work?", "How do I play?", "How does this game work?", "What do I do in a fight?", "What am I supposed to do?", "How do I defeat an enemy?", "How do I actually hurt people?", "How do you hurt people in this game?", "How do you actually hurt people in this game?",
        "How do I hurt anyone?", "How do I damage them?", "How do I damage an enemy?", "How do you win?", "How do you play this?", "How do I start?", "What's the point of the game?", "How do I make them lose health?", "How do I hit someone?",
      ],
    },
    {
      id: "take-a-card",
      q: "Is it bad to take a card?",
      a: `Take one your deck has a use for, and leave the rest. You draw ${draw} cards a turn, so each one you take makes the others come round less often. You can always leave all ${eco.offerSize}.`,
      also: [
        "Should I take a card?", "Should I always take a card?", "Should I always take a card after a fight?", "Do I have to take a card?", "Can I skip a card?", "Can I skip the cards?", "Can I skip the reward?", "Should I skip cards?", "Is it ok to skip a card?",
        "Is it better to skip?", "Is it good to take every card?", "Should I take every card?", "Is a small deck better?", "Should I keep my deck small?", "Do I get anything for skipping a card?",
        "Is skipping a card ok?", "Is skipping ok?", "Is it fine to skip?", "Is it fine to skip a card?", "Should I be picky with cards?", "Are more cards better?", "Is a big deck bad?", "Is a bigger deck better?", "Can I have too many cards?", "How many cards should I have?", "How big should my deck be?", "Can I say no to a card?",
      ],
    },
    {
      id: "lose-a-card",
      q: "How do I get a card out of my deck?",
      a: `A shop takes one out for ${eco.removal.base} coin, and ${eco.removal.step} more each time. A boss you beat takes one out for nothing, and a Stash may offer to take ${numberWord(stashOut)}.`,
      also: [
        "How do I get rid of a card?", "How do I get rid of cards?", "How do I remove a card?", "How do I delete a card?", "How do I throw away a card?", "How do I take a card out of my deck?", "How do I thin my deck?", "How do I make my deck smaller?",
        "How do I lose a card?", "Can I remove a card?", "Can I remove cards?", "Can I get rid of a card?", "Where do I remove a card?", "Where can I remove cards?", "How do I sell a card?", "Can I sell cards?", "How do I trash a card?",
        "Can I get rid of Ollies?", "How do I get rid of Ollies?", "How do I get rid of my Ollies?", "How do I get rid of the starter cards?", "How do I get rid of bad cards?", "Can I get rid of starter cards?", "How do I remove Ollies?", "Can I remove an Ollie?", "Can I take a card out of my deck?", "How do I drop a card for good?",
      ],
    },
    {
      id: "what-hard-changes",
      q: "What does Hard change?",
      a: "Foes have half as much health again, and in Act 1 most of their hits are twice as hard. An act's boss gives you back less of the health you've lost, and Undo goes back less far. Win on Hard, and Wheels has three boards for your next run.",
      also: [
        "What is harder on Hard?", "What's different on Hard?", "What does Hard do?", "What does Hard mode do?", "What is the difference between Regular and Hard?", "What's the difference between Regular and Hard?", "How much harder is Hard?", "How hard is Hard?", "Is Hard much harder?", "Should I play Hard?", "Should I play on Hard?",
        "Why should I play Hard?", "What do I get for winning on Hard?", "What do I get for playing Hard?", "Regular or Hard?", "Do foes have more health on Hard?", "Do they hit harder on Hard?",
      ],
    },
    {
      id: "same-order",
      q: "Do they always do their moves in the same order?",
      a: "Yes. Each of them goes round the same few moves in the same order, so his big hit comes back. In many hard fights it's bigger each time. Some open with a move they never do again.",
      also: ["Can I tell what he does the turn after this one?", "When does his big hit come again?", "Do foes have a pattern?", "Do their moves repeat?", "How do I know what he does next?"],
    },
    {
      id: "red-splash",
      q: "What does the red splash over a foe mean?",
      a: `It's how hard he hits you if you land now, before your Block. In ${way("a3-deep")} it's how hard he hits you if you ride on. Struck through, he doesn't hit you this turn. A number with an arrow is how hard he hits next turn.`,
      also: [
        "What is the red splash?", "What does the red number mean?", "What is the red number over his head?", "What is the number over a foe's head?", "What does the red star mean?", "What do the signs over his head mean?", "What are the numbers over their heads?", "What are the numbers above the enemies?", "What do the signs over the foes mean?", "What are the icons over the foes?", "What does the arrow over a foe mean?",
        "What does the crossed out splash mean?", "Why is the splash crossed out?", "How much will he hit me for?", "How hard will he hit me?", "How much damage will I take?", "What will he do next?", "What is he going to do?", "How do I see what a foe will do?",
      ],
    },
    {
      id: "hidden-move",
      q: "Why can't I see what he does next?",
      a: "Some of them hide it for as long as you ride on with a line. Land, and your next turn shows it.",
      also: ["Why can't I see his next move?", "Why is his move hidden?", "Why is his next move hidden?", "Why is there a question mark over him?", "What does the question mark over a foe mean?", "How do I see what he does next?", "Can a foe hide what it does?"],
    },
    {
      id: "close-the-game",
      q: "Can I close the game in the middle of a fight?",
      a: "Yes. The game saves after everything you do, and you come back to the same turn with the same hand.",
      also: ["Is my run saved?", "Can I stop in the middle of a fight?", "Where do I start when I come back?", "Does the game save?", "Can I quit and go on later?"],
    },
    {
      id: "easier-on-regular",
      q: "What is easier on Regular?",
      a: "Foes have about two thirds of the health they have on Hard, and in Act 1 they hit about half as hard, all but its last boss. In Acts 2 and 3 their own hits are as hard as there. You get back more health when an act ends, and there's no Pebble in your deck.",
      also: ["Do they have less health on Regular?", "Should a beginner play Hard?", "Is Regular easier?", "Should I start on Regular or Hard?"],
    },
    {
      id: "new-ones-hit",
      q: "Do the new ones hit me as soon as they come in?",
      a: `In Act 1 they do nothing the turn they come in. From Act 2 on many of them hit you once as they step in, and Block stops that hit. On Hard, where NEXT says “at 1 left”, they come as soon as only one still stands, and hit for ${BESIDE2}.`,
      also: ["I cleared the room and still got hit", "Why did the next one come in while one was still standing?", "Who hit me, they had only just come in?", "Do I need Block when I clear the room?", "Why did I get hit when I beat everybody?", "Do foes who step in attack at once?"],
    },
    {
      id: "in-one-turn",
      q: "Can I win a fight on the first turn?",
      a: "In Act 1 nearly always, if your line is big enough. Later more of them walk in, so one landing is rarely enough. Some bosses can't be beaten on turn 1 at all.",
      also: ["Can I beat a boss in one turn?", "Can I win in one turn?", "Is a first-turn win allowed?", "Can I one shot a boss?"],
    },
    {
      id: "nobody-hit-me-on-turn-one",
      q: "Why did nobody hit me on the first turn?",
      a: `In your very first fight the two ${foeName("trooper")}s only watch on turn 1. In other fights they can hit you from the first turn.`,
      also: ["Do they always wait one turn?", "Is the first turn always free?", "Why did they hit me on turn 1 this time?", "Do the foes skip the first turn?", "Can they hit me on turn 1?"],
    },
    {
      id: "lost-turn",
      q: "If he loses his turn, does he do that move next turn instead?",
      a: "No. The move he lost is gone, and next turn he does the one that comes after it.",
      also: ["Does a skipped attack come back?", "Did I only delay the hit?", "He did nothing this turn, what comes next?", "If he misses his turn, does the hit come later?", "What happens to a move he loses?"],
    },
    {
      id: "they-ran-off",
      q: "Do I still get paid if they run off and I didn't beat them all?",
      a: "Yes. The fight is won, and you get the same coin and the same cards as if you had beaten every one of them.",
      also: ["The fight ended with some of them still standing, do I get coin?", "They went home, did I win?"],
    },
    {
      id: "fight-with-no-name",
      q: "Why doesn't the map say who is in this fight?",
      a: "That fight is only chosen as you step in. It may be the one that comes after a fight you've already won.",
      also: ["This fight has no name on the map", "What is in the fight with nothing written on it?", "Can I find out who I'll fight there?", "Why does this fight have no name?"],
    },
    {
      id: "got-away",
      q: "I rode on and the fight ended. Did I win?",
      a: "Yes. At some spots you can get away with foes still standing, and the sign says how. It pays coin and a card like any fight you win.",
      also: ["Why did the fight end when I rode on?", "The fight is over and they were still standing", "Did I win if I got away?", "Do I get a reward if I get away?", "What does you're away mean?"],
    },
  ],
  // ---- the line, landing and riding on ---------------------------------------------------------------------------------------
  "t:line": [
    {
      id: "line-did-nothing",
      q: "Why did my line do nothing?",
      a: "You didn't land it. A line hurts nobody while it's up. Pick a foe and press Land. If you rode on, it's all still there for you.",
      also: [
        "Why did my line not hit?", "Why did my line do no damage?", "Why did my attack do no damage?", "Why did my cards do nothing?", "Why did my card do nothing?", "Why did my cards do no damage?", "Why am I doing no damage?", "Why is nothing happening?",
        "Why did nothing happen?", "Why didn't my card do damage?", "Why don't my cards do damage?", "Why don't my cards hurt them?", "Why do my cards do nothing?", "Why did they take no damage?", "Why didn't I hit anyone?",
        "My attack did no damage, why?", "My line did nothing, why?", "My cards do nothing?",
        "Nothing happened when I played my cards", "Nothing happened when I played a card", "Nothing happens when I play a card", "I played my cards and nothing happened", "I played a card and nothing happened", "Why does nothing happen when I play a card?", "Why does nobody lose health when I play a card?", "My cards don't do anything", "My cards don't do damage", "Why don't my tricks hurt them?", "Why isn't my damage going through?",
      ],
    },
    {
      id: "keep-the-line",
      q: "Do I lose my line if I don't land?",
      a: "No. Every card and every point stays up. You lose some symbols off the bar, and the foes hit you harder each turn you wait.",
      also: ["Do I lose my line if I ride on?", "Do I lose my line when I ride?", "Do I lose my points if I ride on?", "Do I lose my points when I ride?", "Do I lose my line at the end of my turn?", "What happens to my line if I ride on?", "What happens to my line at the end of the turn?", "Does my line reset every turn?"],
    },
    {
      id: "take-it-back",
      q: "Can I take a card back?",
      a: "Yes. Undo takes back the last thing you did: a card you played, or what you bought, took or fixed at a stop. On Regular a whole turn goes back too. On Hard a turn you've ended doesn't, nor a card that showed you something new, such as one you drew.",
      also: [
        "Can I undo?", "Can I undo a card?", "Can I undo a move?", "Can I undo a play?", "Can I take back a card?", "Can I take back a move?", "How do I undo?", "How do I undo a card?", "How do I take back a card?", "Why can't I undo?", "Is there an undo?",
        "I played the wrong card, can I take it back?", "Misclicked, can I go back?", "I misclicked, can I go back?", "I misclicked, can I undo?", "I misclicked", "Can I go back?", "Can I go back a step?", "I played the wrong card, can I undo it?", "I played the wrong card", "I clicked the wrong card",
        "Can I undo a purchase?", "Can I undo in the shop?", "I bought the wrong card", "I took the wrong card", "Can I give back what I bought?", "Can I return a card to the shop?", "Can I undo a debt?", "Can I undo a rest?",
      ],
    },
    {
      id: "undo-how-far",
      q: "How far back does Undo go?",
      a: "On Regular, to the start of the fight, even once you've won it or lost it, or to when you got to the stop you're at. Once you've gone on to the next stop, the one before stays as it is. Hold Undo to pick a moment from a list. On Hard it stays in the turn or the stop you're at.",
      also: ["Can I go back to an earlier turn?", "Can I undo a whole fight?", "Can I start the fight again?", "Can I undo a turn?", "Can I undo my turn?", "Can I undo more than one thing?", "How many times can I undo?", "Can I play a fight again?", "I took the wrong road, can I undo it?", "Can I undo a boss?"],
    },
    {
      id: "undo-a-lost-run",
      q: "I died. Can I go back a turn?",
      a: "Yes, on Regular. Undo puts you back in the fight, one turn before or as many as you like. On Hard a lost run stays lost.",
      also: ["Can I undo dying?", "Can I undo a lost run?", "I lost, can I undo?", "Can I go back after I lose?", "Can I take back the turn that killed me?", "Is a lost run over for good?", "I died, can I undo?"],
    },
    {
      id: "undo-on-hard",
      q: "Is Undo different on Hard?",
      a: "Yes. On Regular you can take back anything since the fight began, or since you got to the stop. On Hard you can take back a card that showed you nothing new, and what you did at a stop until you go on to the next. A turn you've ended stands.",
      also: ["Does Undo work on Hard?", "Can I undo on Hard?", "Is there an undo on Hard?", "What can I undo on Hard?", "Why does Undo do less on Hard?", "Can I go back a turn on Hard?"],
    },
    {
      id: "order-of-cards",
      q: "Does it matter in which order I play my cards?",
      a: `No. Points and symbols come to the same landing in any order. But a card that looks at your line, like ${card("carve")} or ${card("double_take")}, goes by what's up as you play it.`,
      also: [`Should I play the ${card("ollie")} first or last?`, "Do I have to play my spins before the big trick?", `Does an ${card("ollie")} in the middle break my combo?`, "Does the order of my cards matter?", "Does the order of tricks matter?", "Which card should I play first?", "Can I break my combo?"],
    },
    {
      id: "line-next-fight",
      q: "Does my line carry over to the next fight?",
      a: `No. When the fight is won the line and the bar are gone, and the next one starts with nothing up. With ${PARTS.long_ride_home.name} you keep a bar: if you win after turn 1, the next fight starts with the bar you had when you could first have won.`,
      also: [
        "Do I keep my line for the next fight?", "Do I keep my line after a fight?", "Does the line stay after a fight?", "Do I keep my bar for the next fight?", "Does the bar carry over to the next fight?", "What happens to my line when the fight ends?", "What happens to my line at the end of the fight?",
        "What happens to my line after the fight?", "What happens to my line when I win?", "What happens to my points when the fight ends?", "Does my line stay for the next fight?",
      ],
    },
    {
      id: "undo-and-offers",
      q: "If I undo, do I get other cards to choose from?",
      a: "No. What you are offered is settled already. Take it back as often as you like, and the same cards, parts and prices are there again.",
      also: ["Can I undo and roll the shop again?", "Can I take it back to get a better Stash?", "Does trying again change what I'm offered?", "Can I reroll the cards?", "Can I reroll the shop?"],
    },
  ],
  "t:land": [
    {
      id: "when-to-land",
      q: "When should I land?",
      a: `When it drops a foe, or when waiting costs you more than it gives. A foe you drop doesn't hit back. A turn you wait brings one more hit, ${closing(0)}, then ${closing(1)}, then ${closing(2)}.`,
      also: [
        "When do I land?", "Should I land or ride on?", "Should I land now?", "Is it better to land or ride?", "Is it better to land or ride on?", "Is it better to wait or land?", "Is it better to wait or land now?", "Is it better to land now or wait?", "Should I land now or wait?", "Should I wait or land?",
        "When is it best to land?", "When is a good time to land?", "Should I ride or land?", "When should I ride on and when should I land?", "How long should I ride?", "How long should I wait before I land?", "When is the right moment to land?", "When is the right time to land?",
        "What's the best time to land?", "How do I know when to land?", "How long should I wait to land?",
      ],
    },
    {
      id: "the-sum",
      q: "How is my damage worked out?",
      a: "Add up the points of your tricks and multiply them. Then add the damage of your plain cards, the ones with no symbol. That's the hit, and their Block comes off it.",
      also: ["How is damage worked out?", "How is damage calculated?", "How does damage work?", "How is my landing worked out?", "How is the damage calculated?", "How do points work?", "How much damage will I do?", "How much damage do I do?", "How does scoring work?", "What is the damage formula?"],
    },
    {
      id: "spare-damage",
      q: "What happens to damage left over?",
      a: "It goes on to the next foe on the right, then round from the left. Each one's Block stops some of it. A few places stop it altogether, and the sign there says so.",
      also: [
        "Can one landing hit two of them?", "Can one landing hit two foes?",
        "What happens to extra damage?", "What happens to spare damage?", "What happens to the leftover damage?", "What happens to overkill?", "Does leftover damage hit the next guy?", "Does extra damage hit the next foe?", "Does extra damage carry over?", "Does spare damage carry on?", "Does damage carry over?",
        "Does damage carry over to the next enemy?", "Is extra damage wasted?", "Is the extra damage lost?", "Is overkill wasted?", "How do I hit more than one enemy?", "How do I hit all the enemies?", "Can I hit more than one foe?", "Does a landing hit everyone?", "Does my landing hit all of them?",
        "If I overkill one does the rest hit the others?", "If I overkill one, does the rest carry over?", "Does overkill carry over?", "Does overkill hit the others?", "Does extra damage hit the others?", "Does the rest hit the next one?", "Does spare damage carry over?", "Can I hit two foes at once?", "Can I hit everyone at once?", "Does landing hit everyone?",
      ],
    },
    {
      id: "hits-after-landing",
      q: "Do they still hit me after I land?",
      a: `Yes. Everybody you leave standing does what he shows. But on a turn you land you can't wipe out, and before turn ${t.closing.enough} they don't close in.`,
      also: ["Do they still hit me when I land?", "Do they hit me when I land?", "Why did I lose health after landing?", "Do I need Block on the turn I land?", "Do they get a turn after I land?", "Do I take damage when I land?", "Should I block before I land?"],
    },
    {
      id: "number-on-land",
      q: "Is the number on LAND my damage?",
      a: "No. It's the health you lose this turn if you land, with your Block taken off already. What the landing does to a foe is on his health bar: the number there is what he's left with. Point at LAND and every bar shows what that one landing does, whoever else falls with him too.",
      also: ["What is the red number on the LAND button?", "Why does LAND say 7 when my line is 20?", "Does LAND show how much I hit for?", "What does the number on LAND mean?", "Why is the number on LAND so small?", "Where do I see how hard I hit?", "Why does LAND have a minus on it?"],
    },
    {
      id: "play-on-after-landing",
      q: "Can I play on after I land?",
      a: `No. Landing ends your turn. Only a card that lands the line for you lets you go on, and ${card("stomp")} is one.`,
      also: ["Can I play more cards after landing?", "Can I play cards after I land?", "Can I land twice in a turn?", "Can I land twice?", "Can I land more than once a turn?", "Can I keep playing after I land?", "How do I land without ending my turn?", "How do I land twice in one turn?"],
    },
    {
      id: "landing-empties",
      q: "What do I lose when I land?",
      a: "The line and the bar. You keep your Grip and your Styles, and the foes start closing in from the bottom again.",
      also: ["What happens when I land?", "What happens after I land?", "What happens to the bar when I land?", "What happens to my line when I land?", "Do I lose my line when I land?", "Do I lose my bar when I land?", "Does landing empty the bar?", "What do I keep when I land?"],
    },
    {
      id: "damage-rounds-down",
      q: "Does my damage get rounded up or down?",
      a: `Down, once, when all of it is added up. ${points("kickflip")} points at ${times(one)} come to ${kick}, and the landing hits for ${Math.floor(kick)}.`,
      also: ["Why is my hit one less than I counted?", "What happens to the half point?", `Why did ${points("kickflip")} times ${one} do ${Math.floor(kick)}?`, "Is damage rounded down?", "Is damage rounded up?", "How is damage rounded?"],
    },
    {
      id: "next-ones-and-the-rest",
      q: "Does leftover damage hit the ones who come in next?",
      a: "No. It reaches only those standing there as you land. Whoever comes in next has all their health.",
      also: ["Does overkill carry over to the next wave?", "I landed for 300 and the new guy has full health", "Does my landing reach the ones still waiting?", "Does leftover damage go to the next room?"],
    },
    {
      id: "card-landing-counts",
      q: "Does a landing a card makes count as a landing?",
      a: `Yes. ${card("stomp")}'s landing makes ${card("big_spin")} cheaper and pays a debt like any other. ${card("cannonball")} is one landing, however many foes it hits.`,
      also: ["Does Stomp make Big Spin cheaper?", "Does On a Roll count Hair Trigger's landings?", "Does Cannonball pay a debt?", "Does Cannonball count as one landing or one for each foe?"],
    },
  ],
  "t:ride": [
    {
      id: "why-ride",
      q: "Why would I ride on?",
      a: `To land something bigger. All your points stay up, and next turn you get ${eco.energy} energy and ${draw} cards to add to them. You pay with their hits and a few symbols.`,
      also: [
        "Why should I ride on?", "Why ride?", "Why ride on?", "Why should I ride?", "What's the point of riding on?", "What is the point of riding?", "What's the point of riding?", "What's the use of riding on?", "Is riding on worth it?", "Should I ride on?", "Is it good to ride on?", "Why not land every turn?", "When should I ride on?",
        "Why wouldn't I just land every turn?", "Why wouldn't I land every turn?", "Why don't I just land every turn?", "Why shouldn't I land every turn?", "Can I just land every turn?", "Is it bad to land every turn?", "What do I get for riding on?", "Is it worth waiting to land?",
      ],
    },
    {
      id: "cannot-ride",
      q: "Why can't I ride on?",
      a: "Somebody whistled at you. This turn you have to land what you've got up. Next turn you can ride again.",
      also: [
        "Why can't I ride this turn?", "Why can't I ride?", "Why can't I end my turn?", "Why is ride on greyed out?", "Why is ride on grey?", "Why do I have to land?", "Why won't it let me ride on?",
        "It won't let me ride on", "It won't let me ride", "I can't ride on", "I can't ride", "I can't ride this turn", "Why is it making me land?", "Why can I only land?",
      ],
    },
    {
      id: "cannot-land",
      q: "Why can't I land?",
      a: "There's nothing in your line. Put a card in it first, or ride on to end your turn. If somebody has grabbed you, he is the only one you can land on.",
      also: [
        "Why can't I land on him?", "Why can't I land on the other one?", "Why can't I land on anyone else?", "Why is land greyed out?", "Why can't I hit the other foe?", "Why can't I pick another foe?", "Can I land with nothing in the line?",
        "It won't let me land", "I can't land", "Why won't it let me land?",
      ],
    },
    {
      id: "number-on-ride-on",
      q: "Does the number on RIDE ON already count my Block?",
      a: `Yes. It's the health you lose if you ride: their hits and the closing-in hit, less your Block. If you'd wipe out, the ${t.wipeOut.hp} for that are in it too.`,
      also: ["Does RIDE ON count the extra hit too?", "What does the number on RIDE ON mean?", "What is the red number on RIDE ON?", "Is the wipe-out in the RIDE ON number?"],
    },
    {
      id: "ride-order",
      q: "What happens first when I ride on?",
      a: "What your cards do on a ride comes first, then the closing-in hit, then each foe's move. As your next turn starts, you spend a Grip or wipe out if a hit got through, and then symbols come off the bar.",
      also: ["Does Handrail's Block come before their hits?", "Does Death Grip's Grip come in time to save me?", "If Rot drops a foe does it still hit me?", "When do my symbols come off, before or after they hit?"],
    },
    {
      id: "lap-counts-as-ride",
      q: `Does ${card("let_it_ride")} count a lap as a ride?`,
      a: `Yes. The ${PARTS.velvet_rope.name} doesn't: a lap's closing in hits you.`,
      also: [`Does the ${PARTS.velvet_rope.name} stop a lap?`],
    },
  ],
  "u:line.mix": [
    {
      id: "spin-and-a-flip",
      q: "Is a spin and a flip better than two spins?",
      a: `Yes. A spin and a flip land at ${times(lands(1, 1, 2))}, two spins at ${times(lands(2, 0, 1))}: a second kind on the bar adds more than a second spin.`,
      also: ["Does a second kind give more than a second spin?", "Why did my flip raise the multiplier more than my spin?", "Do flips multiply too?", "Do grinds raise the multiplier?", "Does a second kind of trick add to the multiplier?"],
    },
    {
      id: "added-multiplier-lasts",
      q: "If a card adds to the multiplier, do I keep that after I land?",
      a: "No. It lasts for as long as the line is up, over every ride, and it's gone once you land.",
      also: ["How long does “add 1 to the multiplier” last?", "Do I keep Let It Ride's bonus for my next line?", "Does Caveman's multiplier stay for the next line?"],
    },
  ],
  // ---- health, Block and Grip ------------------------------------------------------------------------------------------------
  "t:health": [
    {
      id: "past-my-block",
      q: "Why did I lose health I had blocked?",
      a: `The closing-in hit comes first and uses up some of your Block, so less is left for theirs. If a hit got through and you rode with no Grip, you wiped out too: that takes ${t.wipeOut.hp} more health, and no Block stops it.`,
      also: [
        "Why did I lose health through Block?", "Why did I lose health when I had Block?", "Why did I lose more health than the hit?", "Why did I lose more health?", "Why did I lose extra health?", "Why did I take more damage than it said?", "Why did I take extra damage?", "Why did I take damage through Block?",
        "Why did my Block not work?", "Why didn't my Block work?", "Why did I still take damage?", "Why did I lose 4 health?", "I had enough Block but still got hurt?", "I blocked it but still lost health?", "I had Block but lost health?", "I blocked everything and still lost health, why?", "Why does Block not stop everything?",
        "Took damage even though I had armor", "I took damage even though I had Block", "Why did I take damage even though I had Block?", "Why did I take damage when I had Block?", "I had Block and still took damage", "I blocked and still took damage", "Why am I hurt when I had Block?", "Why did my Block do nothing?", "Why does my Block not work?",
      ],
    },
    {
      id: "heal",
      q: "How do I heal?",
      a: `At a Rest. It gives back three tenths of your most health, ${restHeals} as you start. Beating an act's boss gives you back some of the health you've lost: how much stands under him on the map. Winning any other fight heals nothing.`,
      also: [
        "How do I get health back?", "How do I get more health?", "How do I get my health back?", "How do I restore health?", "How do I recover health?", "How do I regain health?", "How do I gain health?", "Where do I heal?", "Where can I heal?", "Can I heal?", "Do I heal after a fight?", "Do I heal between fights?", "Do I get health back after a fight?",
        "Do I heal after a boss?", "Does winning a fight heal me?", "When do I heal?", "How much do I heal?", "How much does a Rest heal?", "How can I heal?",
        "Where can I heal up?", "How do I heal up?", "Where do I heal up?", "Where do I get health?", "Where can I get health back?", "What heals me?", "Can I heal in a fight?", "I'm low on health, what do I do?", "I'm almost dead, what do I do?",
      ],
    },
  ],
  "t:wipe-out": [
    {
      id: "stop-wiping-out",
      q: "How do I stop wiping out?",
      a: "Have a Grip when you ride on. Every hand trick you play gives you one. Or have so much Block that nothing gets through. A turn you land, you can't wipe out.",
      also: ["How do I not wipe out?", "How do I avoid a wipe-out?", "How do I avoid wiping out?", "How do I prevent a wipe-out?", "How do I stay on my board?", "How do I stay on the board?", "Why did I wipe out?", "Why do I keep wiping out?", "Why do I wipe out?", "How do I stop falling?", "When do I wipe out?", "How do I keep from wiping out?"],
    },
    {
      id: "wipe-out-keeps-the-line",
      q: "Do I lose my line when I wipe out?",
      a: `No. The line stays up. You lose ${t.wipeOut.hp} health and have ${numberWord(t.wipeOut.energy)} energy less next turn.`,
      also: ["Do I lose my line if I wipe out?", "Do I lose my cards when I wipe out?", "Does a wipe-out lose my line?", "Does wiping out end my line?", "What happens when I wipe out?", "What happens if I wipe out?", "What do I lose when I wipe out?", "How bad is a wipe-out?"],
    },
    {
      id: "closing-in-makes-me-fall",
      q: "Can the closing-in hit alone make me wipe out?",
      a: "Yes. With no Grip, any hit that takes health off you while you ride knocks you off, and that one is a hit too. With a Grip, it takes the Grip.",
      also: ["I wiped out from 2 damage, why?", "Does the extra hit take a Grip?", "Does the closing-in hit count as getting hit?", "Can I wipe out when nobody hit me?", "Does one damage make me wipe out?"],
    },
    {
      id: "own-health-no-fall",
      q: "Do I wipe out if my own card costs me health?",
      a: `No. Only a hit of theirs knocks you off. ${card("rail_burn")} takes its ${says("rail_burn", "lose")} health as you ride, and that costs you no Grip.`,
      also: ["Does Rail Burn's 2 health make me wipe out?", "Does Overrotate cost me a Grip?", "Does health I pay myself count as getting hit on a ride?"],
    },
    {
      id: "empty-line-wipe-out",
      q: "Can I wipe out with an empty line?",
      a: "No. With nothing up there's nothing to fall off. Their hits still hurt.",
      also: ["Can I wipe out with no line?", "Can I wipe out with nothing in the line?", "Do I need Grip with an empty line?", "Do I wipe out if my line is empty?"],
    },
    {
      id: "stop-my-own-wipe-out",
      q: "Can I stop a card of mine from wiping me out?",
      a: `Yes, with ${card("no_comply")} in the line. Grip and Block don't help: the card says you wipe out, so you do.`,
      also: [`How do I stop ${card("drop_in")} from wiping me out?`, `What stops ${card("hospital_flip")}'s wipe-out?`, "Can I play a wipe-out card safely?"],
    },
  ],
  "t:grip": [
    {
      id: "grip-lasts",
      q: "Do I keep my Grip after I land?",
      a: "Yes. It lasts until the fight ends. It only goes when something spends it.",
      also: ["Does Grip stay after I land?", "Does Grip last?", "How long does Grip last?", "Does Grip carry over to the next turn?", "Does Grip stay between turns?", "Do I keep Grip?"],
    },
    {
      id: "one-grip-a-turn",
      q: "Does every hit take a Grip?",
      a: "No. One Grip covers their whole turn, however many hits get through.",
      also: ["Does each hit take a Grip?", "Does each hit cost a Grip?", "Do I need a Grip for each hit?", "Do I lose a Grip for every hit?", "What does Grip protect me from?", "Does Grip stop damage?"],
    },
    {
      id: "how-many-grips",
      q: "How many Grips do I need?",
      a: "One for each turn you ride and something gets through. One covers their whole turn, however many hits land. A turn you block it all takes none.",
      also: ["How many Grip do I need?", "How much Grip do I need?", "How much Grip do I need to ride?", "How many Grips do I need to ride?", "How many Grips should I have?", "How much Grip should I have?", "How many Grips is enough?", "How much Grip is enough?", "How many hand tricks do I need?"],
    },
    {
      id: "grip-and-decay",
      q: "Do I lose Grip when the bar decays?",
      a: "No. The symbols come off the bar, and the Grip they gave you stays.",
      also: ["Does Grip decay?", "Does decay take my Grip?", "Do I lose Grip when I lose a hand trick?", "Do I lose my Grip when hands come off the bar?"],
    },
    {
      id: "where-grip-comes-from",
      q: "How do I get Grip?",
      a: `Play hand tricks. Each one that goes on the bar gives 1 Grip, so your ${card("nose_grab")} is good for one ride.`,
      also: ["How do I get more Grip?", "Where do I get Grip?", "Where does Grip come from?", "What gives Grip?", "What gives me Grip?", "How do I gain Grip?", "I have no Grip, how do I get some?"],
    },
    {
      id: "grip-for-put-hands",
      q: "Do I get a Grip for a hand trick another card puts on the bar?",
      a: `Yes. Every hand trick a card puts up gives you one: ${card("kitchen_sink")}'s gives one, and ${card("everything_at_once")} gives one for each hand trick it adds.`,
      also: ["Does Kitchen Sink give me a Grip?", "Does All at Once give me Grip for the doubled hand tricks?", "Does Crowd Surf give me Grip?", "Do hand tricks I didn't play give Grip?"],
    },
  ],
  "t:closing-in": [
    {
      id: "harder-every-turn",
      q: "Why do they hit harder every turn?",
      a: `Because you haven't landed. Each turn you don't, they close in with one more hit: ${closing(0)}, then ${closing(1)}, then ${closing(2)}, doubling. Land once and it starts over. From turn ${t.closing.enough} of a fight they've had enough, and close in whether you land or not.`,
      also: [
        "Why do they hit me harder every turn?", "Why do they hit harder?", "Why do they hit so hard?", "Why am I taking more damage every turn?", "Why am I taking more damage each turn?", "Why am I taking so much damage?", "Why does the damage double?", "Why is there an extra hit?", "Where does the extra hit come from?", "How do I stop them closing in?", "How do I reset the closing-in hit?", "Why did I get hit an extra time?",
        "They keep hitting me harder, why?", "Why do they keep hitting me harder?", "They hit harder every turn", "Why are they hitting harder?", "Why are their hits getting bigger?", "Why does the damage keep going up?", "Why do their hits keep growing?", "Why do they get stronger?", "Do they get stronger every turn?", "Why is the damage going up?",
      ],
    },
    {
      id: "block-the-closing-in-hit",
      q: "Does Block stop the closing-in hit?",
      a: `Yes, until turn ${t.closing.enough} of a fight. It's a hit like any other, and it comes before the foes' own. From turn ${t.closing.enough} on, no Block stops it.`,
      also: ["Can I block the closing-in hit?", "Does Block work on the closing-in hit?", "Is the closing-in hit blocked by Block?", "Does Block work when they close in?"],
    },
    {
      id: "small-landing",
      q: "Does a small landing stop them closing in too?",
      a: `Yes. Any landing sets the closing-in hit back to ${closing(0)}, even a small one that his Block stops whole. You don't have to fell anybody.`,
      also: ["Does a small landing stop the extra hit too?", "Does landing for 5 reset the closing in?", "Does a weak landing reset it?"],
    },
    {
      id: "empty-turn",
      q: "Do they close in on me when I have nothing in my line?",
      a: "Yes. They close in on every turn you don't land, and the hit doubles all the same. But with nothing up you can't wipe out.",
      also: ["Do I take the extra hit if I only block?", "Does the extra hit grow when I didn't play a trick?", "Do they close in if I don't play a card?", "Does the closing-in hit come with an empty line?"],
    },
    {
      id: "block-at-the-end",
      q: "Why does the closing-in hit go through my Block now?",
      a: `From turn ${t.closing.enough} of a fight they've had enough of you. They close in every turn then, landed or not, and no Block stops it.`,
      also: ["What does they've had enough of you mean?", "I had plenty of Block and still got hit at the end", "Does a long fight turn bad?", "Why does Block not stop them closing in?", "What happens in a long fight?", "Is there a time limit in a fight?", "Is there a time limit?", "Is there a turn limit?", "How many turns do I have?"],
    },
    {
      id: "closing-in-is-no-foe",
      q: "Does closing in count as a foe hitting me?",
      a: `No. Only a foe's own move counts as that foe hitting you. The closing-in hit sets off no ${card("sparks")}, no ${card("kick_out")} and no ${card("stunt_double")}.`,
      also: ["Does the closing-in hit set off Hot to the Touch?", "Does Kick Out land when they close in?", "Does Stunt Double work on the closing-in hit?", "What counts as a foe hitting me?"],
    },
  ],
  "t:block": [
    {
      id: "which-cards-block",
      q: "Which cards make Block?",
      a: `Most grinds do, and a few others. You start with ${counted(STARTER.filter(blocks))}.`,
      also: ["Which cards give Block?", "Cards that make Block", "Cards that give Block", "Cards with Block", "Block cards", "How do I get Block?", "How do I get more Block?", "How do I make Block?", "How do I block?", "What gives Block?", "What gives me Block?", "How do I guard myself?", "How do I defend?"],
    },
    {
      id: "block-lasts",
      q: "Does Block stay for the next turn?",
      a: `No. What's left of it goes when your turn starts. Ride with ${numberWord(t.seven20)} grinds, more than any other kind, and it stays one turn more.`,
      also: [
        "Does Block stay?", "Does Block stay for next turn?", "Does Block last?", "Does Block carry over?", "Does Block carry over to the next turn?", "Do I keep my Block?", "Do I keep Block?", "Does my Block stay?", "How long does Block last?", "How do I keep my Block?", "How do I keep Block?",
        "Why did my Block go?", "Why did my Block disappear?", "Where did my Block go?", "Do I keep my shield between turns?", "Do I keep my Block between turns?", "Does Block stay between turns?", "Do I keep Block for the next turn?", "Why is my Block gone?", "My Block is gone",
        "Does Block add up over turns?",
      ],
    },
    {
      id: "block-when-i-land",
      q: "Do I keep my Block when I land?",
      a: "Yes. It stops their hits on the turn you land as on any other, and goes when your next turn starts.",
      also: ["Does my Block still work on the turn I land?", "Does my shield still work when I land?"],
    },
    {
      id: "block-again-on-a-ride",
      q: "Do my tricks give their Block again when I ride on?",
      a: "No. A trick gives its Block once, as you play it. Only what a card says after “Ride:” happens each time you ride.",
      also: [`Does ${card("five_o")} block every turn while it is in the line?`, "Why do I only get the Block once?", "When do I get the Block from a trick?", "Does a grind in my line keep blocking?", "Do cards in my line work every turn?", "Do tricks in the line do their thing again?"],
    },
    {
      id: "block-and-the-rest",
      q: "Does Block stop a whistle, a rope or a grab?",
      a: "No. Block stops the number and nothing else. He whistles, ropes or grabs you all the same.",
      also: ["Does Block stop the whistle?", "I blocked all of it and he still grabbed me", "Does armor stop the other thing he does?", "Does Block stop a grab?", "Does Block stop the rope?", "I blocked him and he still roped me"],
    },
    {
      id: "their-block",
      q: "Does their Block go away?",
      a: "Yes. What a foe puts up stands through your next turn, and goes as his own turn comes round again. One boss keeps his until you break it.",
      also: ["Is his Block still there when I land next turn?", "How long does a foe's Block last?", "When does his Block go?"],
    },
    {
      id: "block-at-the-start",
      q: "Why do I start the fight with Block?",
      a: `${PARTS.unbending_plate.name} gives you ${t.parts.plateBlock} as each fight starts, and what's left of it stays from turn to turn. Without a part or a blessing for it you start with none.`,
      also: [`Why do I start with ${t.parts.plateBlock} Block?`, "Where does my Block come from on turn 1?", "I have Block and played nothing", "Why do I have Block already?"],
    },
  ],
  // ---- the bar ---------------------------------------------------------------------------------------------------------------
  "t:bar": [
    {
      id: "what-times-means",
      q: "What does the ×2 mean?",
      a: "It's the multiplier. As you land, the points of your tricks count that many times. Damage goes on after it as it is.",
      also: ["What does ×2.25 mean?", "What does x2.25 mean?", "What does x1 mean?", "What does the × number mean?", "What does the x mean?", "What is the x number?", "Why is my line only x1?"],
    },
    {
      id: "times-on-a-card",
      q: `What does +${spinAdds(2)}× on a card mean?`,
      a: "Play that card now and your multiplier goes up by that much. It changes as you play, because a new kind or a fourth spin brings more. Point at your multiplier and each card of the line says what it brought.",
      also: ["What is the green number on my card?", "What does the number with the × on a card mean?", "Which card raises my multiplier the most?", "Which card gives the most multiplier?", "Why does the number on my card change?", "What are the four signs on my card?", "Which card brought what to my multiplier?", "Where does my multiplier come from?"],
    },
    {
      id: "bigger-multiplier",
      q: "How do I get a bigger multiplier?",
      a: `Put up more symbols. The big steps are each new kind, and your fourth spin: ${spinAdds(4)} at once. There's no top to it.`,
      also: [
        "How do I raise the multiplier?", "How do I raise my multiplier?", "How do I get a higher multiplier?", "How do I get a big multiplier?", "How does the multiplier work?", "How is the multiplier worked out?", "How do I do more damage?", "How do I do big damage?", "How do I deal more damage?", "How do I hit harder?", "How do I get bigger landings?",
        "What's the biggest multiplier I can get?", "What's the biggest multiplier?", "What's the highest multiplier?", "What's the best multiplier?", "What raises the multiplier?", "What makes the multiplier go up?", "What does the multiplier count?", "Is there a limit to the multiplier?", "How big can the multiplier get?", "How high can the multiplier go?",
        "How do I get a huge multiplier?", "How do I get a high multiplier?", "How do I make my multiplier bigger?", "How do I make the multiplier go up?", "How do I build up the multiplier?", "How do I land for a lot?", "How do I get a huge hit?", "How do I hit really hard?", "How do I do huge damage?", "How do I get a really big landing?",
      ],
    },
    {
      id: "one-kind-or-a-mix",
      q: "Should I play one kind of trick or a mix?",
      a: `Either. Four spins land at ${times(lands(t.seven20))}, one of each kind at ${times(lands(1, 3, 4))}. Go by what your parts want.`,
      also: ["Should I play one kind or mix?", "Should I mix my tricks?", "Should I mix kinds?", "Should I mix tricks?", "Should I stick to one kind?", "Should I stick to one kind of trick?", "Is it better to mix or play one kind?", "Is it better to play one kind of trick?", "Is it good to mix kinds?", "Which kind is best?", "Which kind of trick is best?", "Which kind should I play?", "What kind of trick is best?"],
    },
    {
      id: "paid-and-the-bar-stays",
      q: `Do I still get ${card("powerslide")}'s Block if ${card("no_comply")} keeps the bar?`,
      a: `Yes. You get its ${says("powerslide", "block")} Block for each symbol, and they all stay up. ${card("push")} and ${card("bank_it")} pay out and leave the bar alone as well.`,
      also: ["Does No Comply stop Powerslide emptying the bar?", "Can I use Push twice with No Comply?", "Does All In keep my bar with No Comply in the line?", "What does “nothing leaves the bar” stop?"],
    },
  ],
  "t:spin": [
    {
      id: "two-spins-one-card",
      q: "Do two spins from one card count twice?",
      a: `Yes. What counts is how many are on the bar, not where they came from. One spin makes a landing ${times(lands(1))}, two make it ${times(lands(2))}.`,
      also: ["Does a card with two spins count twice?", "Do two spins on one card count as two?", "Do two spins on a card both count?", "If a card has two spins do they both multiply?", "If a card has two spins do both count?", "Does a 360 count as two spins?", "Does every spin count?", "Do both spins count?", "Do spins from one card count twice?", "Do spins add up?", "Do spins stack?"],
    },
    {
      id: "three-spins-or-four",
      q: "Do I need four spins?",
      a: `Get the fourth if you can. It's the big one: three spins land at ${times(lands(3))}, four at ${times(lands(4))}. But if ${times(lands(3))} drops him now, land.`,
      also: ["Do I need four spins or is three fine?", "Is three spins enough?", "Are three spins enough?", "Is it worth getting four spins?", "Is it worth waiting for four spins?", "Should I wait for four spins?", "How many spins should I have?", "How many spins do I need?", "Why do I want four spins?"],
    },
    {
      id: "spin-on-old-points",
      q: "Does a spin I play now multiply the tricks before it?",
      a: "Yes. The multiplier is worked out once, as you land, and it goes for every trick in the line, whenever you played it. A ride multiplies nothing.",
      also: ["Do new spins count for old points?", "Do my spins work on tricks from last turn?", "When are my points multiplied?", "Does a spin I play now multiply last turn's tricks too?", "Does a spin I play last still multiply the tricks before it?", "Does a spin multiply the tricks I played before it?", "Can I play my spins last?", "Do my spins still count if I play them last?"],
    },
    {
      id: "past-four-spins",
      q: "Is it worth having more than four spins?",
      a: `Yes, but the big step is behind you. Four spins land at ${times(lands(t.seven20))}, and each one after that adds ${lands(t.seven20 + 1) - lands(t.seven20)}. There's no top.`,
      also: ["Do more than four spins do anything?", "Does a fifth spin do anything?", "Does a fifth spin count?", "Is more than four spins worth it?", "What happens past four spins?", "What happens with more than four spins?"],
    },
    {
      id: "which-cards-spin",
      q: "Which cards are spins?",
      a: `In your first deck, the ${card("ollie_180")}. Cards in this wiki has all of them under Spins, and grinds, hand tricks and flips each under their own name.`,
      also: ["Which cards give a spin?", "Which cards have a spin?", "How do I get spins?", "Where do I get spins?", "What cards spin?", "How do I find more spins?"],
    },
  ],
  "t:decay": [
    {
      id: "symbols-came-off",
      q: "Why did symbols come off my bar?",
      a: "Because you rode on. After every ride the bar loses one spin, one grind and one hand trick, if they're on it. Each flip you have up saves one of them, and is spent. Your points stay.",
      also: [
        "Why did my symbols go?", "Why did my symbols disappear?", "Why did my tricks disappear?", "Why did I lose symbols?", "Why did I lose my spins?", "Why did I lose a spin?", "Why did my spins go away?", "Why did my bar go down?", "Why is my bar smaller?", "Why did my bar shrink?", "Why did my multiplier go down?", "Why did my damage go down?",
        "Where did my symbols go?", "Where did my spins go?", "Why do I lose symbols every turn?",
        "My spins are gone after riding", "My spins are gone", "My symbols are gone", "Where did my tricks go?", "Why are my spins gone?", "Why are my symbols gone after riding?", "Why are my symbols gone?", "Why did I lose symbols after riding?", "Why did my spins go after I rode on?", "I rode on and lost my spins", "Why did my bar empty?", "What happens to the bar when I ride?",
      ],
    },
    {
      id: "keep-symbols",
      q: "How do I keep my symbols on the bar?",
      a: `With flips. Each flip on the bar saves one symbol after a ride and is spent. Ride with ${numberWord(t.seven20)} flips, more than any other kind, and nothing comes off at all.`,
      also: [
        "How do I keep symbols?", "How do I keep my spins?", "How do I stop decay?", "How do I stop the bar decaying?", "How do I stop the decay?", "How do I stop losing symbols?", "How do I save symbols?", "How do I protect my bar?", "How do I protect my line?", "Are flips good?", "Are flips any good?", "What good are flips?", "What are flips good for?",
        "Why would I play flips?", "Why play flips?", "Is flip useful?", "Are flips worth it?",
      ],
    },
    {
      id: "only-flips-on-the-bar",
      q: "I only have flips on the bar. Do I lose one when I ride?",
      a: "No. A flip only goes when it saves another symbol, and with nothing but flips up there's nothing to save.",
      also: ["Does a flip save itself?", "Do flips fall off the bar?", "Are my flips used up if there is nothing to save?", "Do flips decay?", "Do I lose flips when I ride?"],
    },
    {
      id: "decay-with-everything-blocked",
      q: "Do I lose symbols even if I block everything?",
      a: "Yes. They go because you rode on, whether anybody hit you or not. Flips save them, Block and Grip don't.",
      also: ["Nothing hit me, why is a spin gone?", "Do I lose symbols if I don't get hit?", "I blocked it all and still lost a spin", "Does the bar decay when I block?"],
    },
  ],
  "t:god-trick": [
    {
      id: "do-a-god-trick",
      q: "How do I do a god trick?",
      a: `Get ${numberWord(t.seven20)} of one kind on the bar, more than of any other, and ride on. Grinds keep your Block, hand tricks hold off the closing-in hit, flips keep your bar. With spins you land instead, and that's a ${GOD_TRICK_NAME.seven20}.`,
      also: ["How do I get a god trick?", "How do I do god tricks?", "How do I do a 720?", "How do I get a 720?", "How do I do Last Rail?", "How do I do Dead Hang?", "How do I do Four Under?", "How do I do an Ultimate?", "How do I get an Ultimate?", "When do I get a god trick?"],
    },
    {
      id: "halo-three-spins",
      q: `With ${PARTS.grip_tape_halo.name}, are ${numberWord(t.seven20 - t.parts.halo)} spins a ${GOD_TRICK_NAME.seven20}?`,
      a: `Yes. Each kind you have up counts as one more, in a landing, on a ride and for a card that counts the bar. So ${numberWord(t.seven20 - t.parts.halo)} spins hit at ${times(lands(t.seven20))} and pay a debt, as ${numberWord(t.seven20)} do.`,
      also: ["Does Grip Tape Halo help me pay a debt?", "Does Grip Tape Halo count for an Ultimate?", "Does Grip Tape Halo work on a ride?", "Does Grip Tape Halo count for Carve?"],
    },
  ],
  "t:ultimate": [
    {
      id: "four-grinds-or-spins",
      q: "Do four grinds hit as hard as four spins?",
      a: `No. Four spins land at ${times(lands(t.seven20, 0, 1))}. Four grinds, four flips or four hand tricks land at ${times(lands(0, t.seven20, 1))}.`,
      also: ["I got an Ultimate and it did nothing, why?", "Why was my Ultimate so weak?", "Do four flips give x4 too?", "Why did my four grinds do so little?", "Is every Ultimate the same?", "Do four hand tricks give x4?"],
    },
  ],
  "t:trick": [
    {
      id: "damage-or-to-the-line",
      q: "What's the difference between damage and to the line?",
      a: `What goes to the line is multiplied when you land. Damage goes on after that as it is: at ×2, +${points("ollie_flip")} to the line hits for ${points("ollie_flip") * 2}, and +${points("ollie")} damage for ${points("ollie")}.`,
      also: [`Why does ${card("ollie")} say damage and ${card("ollie_flip")} say to the line?`, `Is +${points("ollie")} damage more than +${points("ollie_flip")} to the line?`, "Why did 13 points at x2 only do 20?", "Is damage multiplied?", "Are points better than damage?", "What does to the line mean?"],
    },
    {
      id: "ollie-multiplied",
      q: `Is an ${card("ollie")} multiplied?`,
      a: "No. It has no symbol, so it's no trick. Its damage goes on after the multiplying.",
      also: ["Does the multiplier work on an Ollie?", "Does spin multiply an Ollie?", "Do spins multiply my Ollie?", "Is an Ollie a trick?", "Does an Ollie count as a trick?", "Why is my Ollie not multiplied?", "Why isn't my Ollie multiplied?", "Why does spin not multiply my Ollie?", "Are plain cards multiplied?", "Do plain cards get multiplied?", "Is Ollie a trick?"],
    },
    {
      id: "repeat-is-a-trick",
      q: "Does a repeated trick count as another trick?",
      a: `Yes. A ${card("kickflip")} and a ${card("double_take")} make ${numberWord(THIRD)} tricks: the ${card("kickflip")}, the ${card("double_take")}, and the ${card("kickflip")} again. That sets off ${card("quick_feet")}.`,
      also: ["Does Double Take count towards every third trick?", "Do repeats count for Quick Feet?", "If Déjà Vu does my first trick twice, is that two tricks?", "Does a copied trick count as a trick?"],
    },
    {
      id: "own-symbol",
      q: "Does a card count the symbol it puts on the bar itself?",
      a: `Yes. Its own symbol goes up first, so ${card("roast_beef")} on an empty bar gives you ${1 + says("roast_beef", "grip")} Grip: one for its hand trick and one for counting it. Only a card that says “other”, like ${card("carve")}, leaves its own out.`,
      also: ["Does Roast Beef count its own hand trick?", "Does Where Am I? count its own spin?", "Does Flip Out count itself?", "What does “each other spin” mean?"],
    },
    {
      id: "repeat-counts-anew",
      q: `If I ${card("double_take")} ${card("carve")}, does it count my spins again?`,
      a: `Yes. It counts the bar as it is by then, with the first ${card("carve")}'s own spin on it. With one spin up, ${card("carve")} adds ${reads("carve", 1)} and then ${reads("carve", 2)}.`,
      also: ["Does Double Take copy the bonus points on a card?", "Does a repeated Showboat count the flips again?", "Does Double Take use the points the card had or work them out new?"],
    },
    {
      id: "deja-vu-and-twin-tail",
      q: `With ${card("deja_vu")} and ${PARTS.twin_tail.name}, how often does my first trick happen?`,
      a: "Three times, if it costs you 0. Each of the two makes it happen once more.",
      also: ["Do Déjà Vu and Twin Tail stack?", "Does twice and twice make four times?", "If my first trick costs 0 does it happen three or four times?"],
    },
  ],
  "t:stale": [
    {
      id: "trick-did-not-count",
      q: "Why did my trick not count?",
      a: `Most often because you played that very card before in this line. It counts ${stepsSaid(t)}, until you land. A foe can do it as well, and then it says so on him.`,
      also: [
        "Why did my trick do nothing?", "Why did this trick not count?", "Why did my trick score nothing?", "Why didn't my trick count?", "Why does my trick not count?", "Why did my card do less?", "Why did my card count half?", "Why is my card worth half?", "Why is my card worth less?",
        "Can I play the same card twice?", "Does the same card count twice?", "What happens if I play the same card twice?", "The same card twice", "Why did my card give no points?", "Why did my trick give less?", "Why did I get no points for a trick?",
      ],
    },
    {
      id: "why-half",
      q: "Why does my card only count half?",
      a: `You've played that very card before, in this line or this turn. It counts ${stepsSaid(t)}.`,
      also: [`Why does ${card("brace")} only give ${Math.ceil(POOL.brace.block![0] * t.stale.steps[1]!)} Block now?`, "Why does my card give less Block?", "Why does my card give less than it says?", "What does the 1/2 on my card mean?", "What does the 1/4 on my card mean?", "Why did my Kickflip get weaker?", "Why does my card say +3 when it was +6?", "Why does my card do nothing now?", "Why is my card worn?", "Why is my card scratched?", "What does stale mean?"],
    },
    {
      id: "fresh-after-a-ride",
      q: "Does my card count in full again after I ride on?",
      a: "No. It stays stale as long as that line is up. Land the line, and from your next turn it counts in full.",
      also: ["How do I get rid of the 1/2 on my card?", "When is my card fresh again?", "Does a stale card stay stale for the whole fight?", "How do I make a card fresh again?", "Why is my card still worth half this turn?", "How long is a card stale?"],
    },
    {
      id: "two-of-a-name",
      q: `Do two ${card("ollie_flip")}s in one line make each other weaker?`,
      a: `No. It goes by the card, not by its name, so a second ${card("ollie_flip")} counts in full. Only one you've played and drawn again counts half.`,
      also: [
        `Why does one ${card("ollie")} say +${Math.round(points("ollie") * t.stale.steps[1]!)} and the other +${points("ollie")}?`, "Is it bad to have the same card twice?", "Do two of the same card count half?", "Are two copies of a card worse?", "Do two copies of the same card make each other stale?",
        "Is my second Kickflip worth half?", "Does a second copy go stale?", "Do two cards with the same name go stale?",
      ],
    },
    {
      id: "half-of-one-symbol",
      q: "Does a card that counts half still put its symbol on the bar?",
      a: "Yes. Half of one is rounded up, so the second time it still puts up its symbol and draws its card. The third time, at a quarter, it does neither.",
      also: ["Do I still get the spin from a half card?", "Does a stale card still draw a card?", "What is half of one symbol?", "Does a half card still give a Grip?", "Does a stale card still count as a trick?"],
    },
    {
      id: "repeat-stale",
      q: "Does repeating a trick make it stale?",
      a: `No. It counts for what it did the first time: a whole one whole, a stale one ${HALF}. Only playing the card again makes it staler.`,
      also: ["Does Double Take make a trick stale?", "Does a repeat count as playing the card again?", "If a stale trick is repeated is it worth even less?"],
    },
  ],
  "t:style": [
    {
      id: "style-and-the-line",
      q: "Do I have to land a Style?",
      a: "No. A Style never joins the line. It works from the moment you play it until the fight ends.",
      also: ["Does a Style go in the line?", "Is a Style a trick?", "Do I lose a Style when I land?", "Do I lose my Style when I land?", "How long does a Style last?"],
    },
    {
      id: "same-style-twice",
      q: "Do two of the same Style both work?",
      a: `Yes. Each of them does all it says, so with two ${card("ambidextrous")} every Grip adds to the multiplier twice. A second ${card("wax")} adds nothing, since that grind is free already.`,
      also: ["Does playing a Style twice do anything?", "Do Styles stack?", "Does a second Both Hands count?", "Can I have the same Style twice?"],
    },
  ],
  // ---- her hand --------------------------------------------------------------------------------------------------------------
  "t:discard-pile": [
    {
      id: "cards-not-played",
      q: "Do I lose the cards I don't play?",
      a: "No. They go to your discard pile and come round again when the draw pile runs out. Next turn you draw a new hand.",
      also: ["Do the cards in my hand stay?", "Does my hand stay?", "Do I lose cards I don't play?", "What happens to cards I don't play?", "What happens to the cards I don't play?", "What happens to my hand?", "What happens to my hand at the end of the turn?", "Do I keep my hand?", "Do I keep cards I don't play?", "Do I keep my cards for the next turn?", "Can I keep cards for next turn?", "Can I save a card for the next turn?", "Where do my cards go?"],
    },
  ],
  "t:energy": [
    {
      id: "cannot-play-a-card",
      q: "Why can't I play this card?",
      a: `It costs more energy than you have left. You get ${eco.energy} a turn. Some foes also stop one kind of trick for a turn, and say so the turn before.`,
      also: ["Why can't I play my card?", "Why can't I play a card?", "Why is my card grey?", "Why are my cards dark?", "Why can I not play this?", "I can't play my cards", "Why won't it let me play a card?", "Why does my card do nothing when I press it?"],
    },
    {
      id: "spare-energy",
      q: "Do I keep energy I don't use?",
      a: `No. Each turn starts with ${eco.energy} again, whatever you had left. Use it if you can.`,
      also: ["Does energy carry over?", "Does energy carry over to the next turn?", "Do I keep my energy?", "Can I save energy?", "Can I save energy for the next turn?", "How much energy do I get?", "How much energy do I have?", "What happens to unused energy?"],
    },
  ],
  "t:pocket": [
    {
      id: "pocket-and-blindside",
      q: `Does Pocket save a card when ${card("blindside")} discards my hand?`,
      a: `No. Pocket only keeps a card in your hand when your turn ends. ${card("blindside")} discards it with the rest, and puts up a spin for it as for the others.`,
      also: ["Do I keep my Pocket cards if I play Curl Up?", "Does Pocket save a card from Call It a Night?"],
    },
  ],
  // ---- cards -----------------------------------------------------------------------------------------------------------------
  "c:ollie": [
    {
      id: "is-an-ollie-worth-it",
      q: `Is an ${card("ollie")} worth playing?`,
      a: `Only with energy to spare. It adds its ${POOL.ollie.points![0]} and nothing multiplies them. A trick adds to the multiplier too, so play tricks first, and take your Ollies out when you can.`,
      also: ["Is Ollie good?", "Is an Ollie any good?", "Is an Ollie good?", "Are Ollies good?", "Are Ollies bad?", "Are Ollies worth playing?", "Should I play Ollies?", "Should I play an Ollie?", "Should I keep my Ollies?", "What's the point of an Ollie?", "Is it worth playing an Ollie?"],
    },
  ],
  "c:brace": [
    {
      id: "board-up-and-the-line",
      q: `Why doesn't ${card("brace")} go into my line?`,
      a: `It's no trick and adds no damage: it gives its ${POOL.brace.block![0]} Block at once, and that's all. To land you need a card that goes in the line.`,
      also: [`I played ${card("brace")} and can't land`, `Is ${card("brace")} a trick?`, `Where did my ${card("brace")} go?`, `${card("brace")} did nothing`, `Does ${card("brace")} count for my line?`],
    },
  ],
  "c:boneless": [
    {
      id: "is-boneless-a-trick",
      q: `Is ${card("boneless")} a trick?`,
      a: `No, not until you fix it. It has no symbol, and its ${points("boneless")} damage isn't multiplied. Fixed, it puts a hand trick on the bar and its ${points("boneless")} go to the line.`,
      also: [`Why does ${card("boneless")} not give a symbol?`, `Is ${card("boneless")} multiplied?`, `Does ${card("boneless")} count as a hand trick?`],
    },
  ],
  "c:pebble": [
    {
      id: "pebble",
      q: "How do I get rid of the Pebble?",
      a: "You can't. It comes with Hard, and no shop will take it. More good cards make it turn up less.",
      also: ["Can I remove the Pebble?", "Can I get rid of the Pebble?", "How do I remove the Pebble?", "Why do I have a Pebble?", "What is the Pebble for?"],
    },
  ],
  "c:double_take": [
    {
      id: "double-take-a-landing",
      q: `Does ${card("double_take")} double a landing?`,
      a: "No. It does the last trick in your line again: its points, its symbols, its Block, whatever it drew. A landing is no trick, and after one there is none left to do.",
      also: [
        "Does Double Take copy a landing?", "Does Double Take copy my landing?", "Does Double Take repeat a landing?", "Does Double Take double my damage?", "Does Double Take double my landing?", "Does Double Take land twice?", "Does Double Take double my line?", "Can Double Take repeat a landing?", "How does Double Take work?", "What does Double Take copy?", "What does Double Take repeat?",
        "Does Double Take work with Stomp?", "Does Double Take work on Stomp?", "Does Double Take copy Stomp?", "Can I use Double Take with Stomp?", "Can I Double Take a Stomp?", "Does Double Take repeat Stomp?", "Does Stomp work with Double Take?",
      ],
    },
    {
      id: "double-take-an-ollie",
      q: `Does ${card("double_take")} work on an ${card("ollie")}?`,
      a: `No. It looks back past the ${card("ollie")} to your last trick. With no trick in the line you only get its own flip.`,
      also: ["Does Double Take copy an Ollie?", "Does Double Take repeat an Ollie?", "What does Double Take do after an Ollie?", "Can Double Take copy an Ollie?", "Why did Double Take do nothing?", "Does Double Take work on a plain card?"],
    },
    {
      id: "repeat-the-price",
      q: `Does ${card("double_take")} repeat the bad part of a card too?`,
      a: `Yes. The whole card happens again, so one that costs you health takes it a second time. You just don't pay its energy again.`,
      also: ["If I Double Take Overrotate do I lose health twice?", "Does repeating Hospital Flip wipe me out again?", "Does a repeated card cost me health again?"],
    },
    {
      id: "copy-a-copy",
      q: `Can ${card("double_take")} copy another ${card("double_take")}?`,
      a: `No. It looks back past every card that repeats another, to the last trick that doesn't. One trick and two ${card("double_take")}s is that trick three times.`,
      also: ["What if I play two Double Takes in a row?", "Does Double Take repeat Encore?", "Does Fingerflip work on Ghost Ride?", "Can I copy a copy?"],
    },
  ],
  "c:stomp": [
    {
      id: "stomp-then-ride",
      q: `If I ${card("stomp")} and then ride on, do they still close in?`,
      a: `No. You've landed this turn, so the closing-in hit doesn't come. The foes still make their own moves. From turn ${t.closing.enough} of a fight they close in every turn, landed or not.`,
      also: ["Do they close in after a landing in the middle of my turn?", "Do I have to land again at the end of the turn after Stomp?", "Do they close in after Cannonball?"],
    },
    {
      id: "stomp-and-stale",
      q: `Does landing with ${card("stomp")} make my cards fresh again?`,
      a: "No. What you've played this turn stays stale until the turn ends. Only cards you played on earlier turns are fresh at once.",
      also: ["Can I play a card twice at full if I Stomp in between?", "Does stale reset when I land mid turn?", "My card is still stale after Stomp, why?"],
    },
  ],
  "c:hospital_flip": [
    {
      id: "grip-and-a-card-that-falls",
      q: "Does Grip save me when a card says wipe out?",
      a: `No. You wipe out there and then, for ${t.wipeOut.hp} health and ${numberWord(t.wipeOut.energy)} energy less next turn, and your Grip stays. Grip only helps when their hits get through on a ride.`,
      also: [
        `Does ${card("hospital_flip")} use up a Grip?`, "I had Grip and still wiped out from my own card", `Can I play ${card("drop_in")} safely with Grip?`, `What does ${card("hospital_flip")} cost me?`, "Does a card that wipes me out use a Grip instead?",
        `Does Grip save me from ${card("hospital_flip")}'s wipe-out?`,
      ],
    },
  ],
  "c:overrotate": [
    {
      id: "block-and-a-card-that-costs-health",
      q: "Does Block stop the health a card costs me?",
      a: `No. Block only stops hits. ${card("overrotate")} takes its ${says("overrotate", "lose")} health however much Block you have.`,
      also: [`Why did ${card("overrotate")} hurt me through my Block?`, "Can I block my own card?", `Does armor help against lose ${says("overrotate", "lose")} health?`, "Does Block work on lose health?", "Can I block losing health?"],
    },
  ],
  "c:powerslide": [
    {
      id: "points-when-the-bar-is-emptied",
      q: "Do I lose my points when I empty the bar?",
      a: "No. The cards and their points stay in your line. Only the multiplier is gone, until you put new symbols up.",
      also: [`Does ${card("powerslide")} throw my line away?`, `What is left of my line after ${card("powerslide")}?`, "Is the bar the same as the line?", `Does ${card("bank_it")} empty my line?`, `Do I lose my line with ${card("powerslide")}?`, "What happens when I empty the bar?"],
    },
  ],
  "c:handrail": [
    {
      id: "repeat-ride-words",
      q: `If I repeat ${card("handrail")}, do I get its Ride Block twice?`,
      a: `Yes. The repeat is in the line beside the first, and each of them gives its ${says("handrail", "block")} Block every time you ride.`,
      also: ["Does Double Take copy what a card does when I ride?", "Do Ride effects double when a trick is repeated?", "Does a repeated trick do its Land part twice?"],
    },
  ],
  "c:slow_grind": [
    {
      id: "ride-every-time",
      q: `Does ${card("slow_grind")} triple again on the second ride?`,
      a: `Yes, on every ride with it in the line. Its ${slow(0)} points are ${slow(1)} after one ride and ${slow(2)} after two.`,
      also: ["Does Let It Ride add more each time I ride?", "Does a card's Ride effect happen every time I ride?"],
    },
  ],
  "c:lap_of_honour": [
    {
      id: "lap-and-ride",
      q: `Is ${card("lap_of_honour")} the same as riding on?`,
      a: `No. Your cards that say Ride do what they do, they close in on you once, and the next closing-in hit is twice as big, as after a ride. But it's still your turn: you can play more cards, land, or ride on as well. Nothing comes off the bar, no Grip is spent, and nobody takes his turn.`,
      also: ["Can I land after Lap of Honour?", "Does Lap of Honour cost me a turn?", "How often do they close in for two laps?"],
    },
  ],
  "c:any_second_now": [
    {
      id: "which-closing-in",
      q: `Which hit does ${card("any_second_now")} count?`,
      a: `The one you'd take if you rode on now. It doubles every turn you don't land, and the multiplier grows with it. When you land, the hit is counted first and then starts again from the smallest.`,
      also: ["What is the next closing-in hit?", "Why did Any Second Now add only 2?", "Does Any Second Now grow while it lies in the line?", "Does Lap of Honour make Any Second Now bigger?"],
    },
  ],
  "c:back_to_basics": [
    {
      id: "which-are-plain",
      q: `Which cards does ${card("back_to_basics")} multiply?`,
      a: `Your plain cards, the ones with damage and no symbol, like an Ollie. ${card("back_to_basics")} is one itself. It works for those already in the line and for those you play after it, until the line is landed or lost. Two of them don't multiply twice. Fixed, it also adds 1 to the multiplier for each of those cards.`,
      also: ["What is a plain card?", "Does Back to Basics multiply an Ollie I played before it?", "Do two Back to Basics multiply twice?", "What does a fixed Back to Basics count?", `Does Back to Basics work with ${PARTS.locals_only.name}?`],
    },
  ],
  "c:carve": [
    {
      id: "carve-later-spins",
      q: `Does ${card("carve")} go up if I play more spins after it?`,
      a: `No. It counts the spins on the bar as you play it, and its points stay at that. The spins after it still multiply it when you land.`,
      also: ["When does Carve count my spins?", "Does Showboat count flips I play later?", "Should Carve go first or last?", "Why didn't Darkslide get bigger?"],
    },
  ],
  "c:hold_tight": [
    {
      id: "hands-with-grip",
      q: "What is “a hand trick you have a Grip for”?",
      a: `The card counts your hand tricks on the bar, but no more of them than the Grip you had as you played it. With two hand tricks and one Grip, ${card("hold_tight")} counts one and adds ${reads("hold_tight", 1)}.`,
      also: ["How does Hold Tight count?", "Why did Hold Tight only give 5?", "Does Late Grab count Grip or hand tricks?", "I spent my Grip, does Hold Tight still count the hands?"],
    },
  ],
  "c:from_the_top": [
    {
      id: "which-come-back",
      q: `What do I draw after ${card("from_the_top")}?`,
      a: `The line you landed: ${card("from_the_top")} first, then the others in the order you played them, from turns before as well. If the line is longer than your hand, the last ones wait on top of the draw pile. A card that Snapped, stays in the line or is back in your hand isn't among them.`,
      also: ["Does From the Top bring back every card?", "Does From the Top bring back a card that Snaps?", "Do I have to pay for those cards again?", "In which order do my cards come back?"],
    },
  ],
  "c:crumple_zone": [
    {
      id: "one-ride",
      q: `How long does ${card("crumple_zone")} keep hits off me?`,
      a: `For one ride. No hit reaches you on it, even when your line has no points left. What gets past your Block comes off the line's points. The other tricks and their symbols stay. Then the card leaves the line, with its own points and its symbol. With two in the line, the second is there for the next ride. It doesn't help you when you land.`,
      also: ["Do I lose my tricks with Crumple Zone?", "Does Crumple Zone stop me from wiping out?", "What happens when my line has no points left?", "Does Crumple Zone work for more than one ride?"],
    },
  ],
  "c:one_of_these_days": [
    {
      id: "which-fall-counts",
      q: `Which fall makes ${card("one_of_these_days")} better?`,
      a: `The first of the fight with it in the line. A fall without it doesn't count and doesn't use it up. Two of them in the line each get their points, and they keep them for the rest of the run.`,
      also: ["How often does One of These Days get better?", "Does One of These Days keep its points after the fight?", `Does a fall from ${card("hospital_flip")} count for it?`],
    },
  ],
  "c:on_the_nose": [
    {
      id: "who-stays-out",
      q: `When does ${card("on_the_nose")} keep somebody out?`,
      a: `When you land and everybody goes down, and without this card, its points and its symbol, somebody would still stand. LAND shows it before you press. One card keeps out one lot, and if they were the last, you have won.`,
      also: ["Does On the Nose work with nobody left to come?", "Why did the next ones come in with On the Nose in my line?", "Do two of On the Nose keep out two lots?", "Can On the Nose win the fight?"],
    },
  ],
  "c:high_five": [
    {
      id: "what-it-fixes",
      q: `What does ${card("high_five")} fix?`,
      a: `The trick before it in the line. It is Fixed as you land, for this fight too. If it is Fixed already, it gets 4 more points for good. Then ${card("high_five")} is gone from your deck. With no trick before it, it fixes nothing and you keep it.`,
      also: ["Do I lose High Five?", "Is the card fixed at once?", "What if the trick before High Five is already fixed?", "Does High Five need a long line?"],
    },
  ],
  "c:doing_great": [
    {
      id: "weakest-hit",
      q: `Which hit is the weakest for ${card("doing_great")}?`,
      a: `Of all its moves that hit you, the one that would take least from you now, all its blows together. Whatever else goes with that move it does too, like Block for itself or a trick off your line. A foe with one hit keeps it. Moves that hit nobody, like calling for help, it doesn't make while it is held.`,
      also: ["Does the foe go back to its own move after You're Doing Great?", "What does You're Doing Great do to a foe with one move?", "Does a foe still call for help under You're Doing Great?", "How long does You're Doing Great last?"],
    },
  ],
  "c:vertigo": [
    {
      id: "each-turn-starts",
      q: `Do I get ${card("vertigo")}'s spins the turn I play it?`,
      a: `No. “Each turn” means as your turn starts, so the first ${numberWord(says("vertigo", "put"))} spins come next turn.`,
      also: ["When does “each turn” start?", "Vertigo did nothing, why?", "Does Crowd Surf work right away?", "Do I get Too Easy's symbols this turn?"],
    },
  ],
  "c:let_go": [
    {
      id: "own-grip-spent",
      q: `Can ${card("let_go")} spend the Grip it gives me itself?`,
      a: `Yes. The Grip from its own hand trick comes first. So even if you had none, ${card("let_go")} spends that one and adds ${says("let_go", "points")}.`,
      also: ["Does Let Go count its own hand trick?", "Can White Knuckles use the Grip it just gave me?", "Do I get the Grip before the card spends it?", "What does Let Go do with no Grip?"],
    },
  ],
  "c:grudge": [
    {
      id: "tear-loose-spends-grip",
      q: "Does tearing loose from a grab count as spending Grip?",
      a: `Yes. It spends ${t.tearLoose.grip} Grip, and ${card("grudge")} adds its ${says("grudge", "points")} for each of them.`,
      also: ["Does Grudge work when I get out of a grab?", "Does Layback give Block when I tear loose?", "If I spend 2 Grip does Grudge go off twice?"],
    },
  ],
  "c:crash_test": [
    {
      id: "crash-test-in-time",
      q: `Does ${card("crash_test")}'s Grip save me from the hit that gave it?`,
      a: `Yes. You get the ${says("crash_test", "grip")} Grip as the hit lands, and the one that keeps you up is only spent once their turn is over.`,
      also: ["Does Crash Test's Grip come in time?", "I had no Grip and got hit with Crash Test, am I safe?", "Does Crash Test keep me up on the same hit?"],
    },
  ],
  "c:chicken": [
    {
      id: "chicken-closing-in",
      q: `If ${card("chicken")} makes them lose their turn, do they still close in?`,
      a: `No. Whoever loses its turn doesn't close in either. What they would have closed in for goes on doubling, so the first ride you can't pay for hurts. From turn ${t.closing.enough} on they close in whatever you do.`,
      also: ["I still got hit after Chicken, why?", "Does the closing-in hit still come with Chicken?"],
    },
  ],
  "c:sparks": [
    {
      id: "blocked-hit-counts",
      q: `Does ${card("sparks")} work if I block the hit?`,
      a: "Yes. A hit your Block stops is still a hit, and the foe takes just as much for it.",
      also: ["Do they still take damage if my Block stops them?", "Does a blocked hit count as a hit?", "Does Stunt Double go off if I had enough Block?", "Does “when a foe hits you” work when I lose no health?"],
    },
  ],
  "c:rot": [
    {
      id: "block-and-rot",
      q: `Does their Block stop ${card("rot")}?`,
      a: `No. Where a card says a foe loses health, its Block does nothing. Where it says a foe takes so much, that is a hit and its Block stops it.`,
      also: ["Does Block stop Timber?", "What is the difference between “takes 8” and “loses 8 health”?", "Can they block Noise Complaint?", "Why did Shrapnel do nothing to him?"],
    },
  ],
  "c:dead_weight": [
    {
      id: "dead-weight-keeps-block",
      q: `Does ${card("dead_weight")} use up my Block?`,
      a: `No. You keep all of it, and the same number goes into the line. The ${POOL.dead_weight.block![0]} Block the card gives is counted too.`,
      also: ["Does Dead Weight spend my Block?", "Do I lose my Block with Dead Weight?", "Does adding my Block to the line spend it?"],
    },
  ],
  "c:broken_record": [
    {
      id: "land-what-stayed",
      q: "Can I land a card that stayed in the line without playing another?",
      a: "No. With only what stayed in the line, riding on is the one way to end your turn. Put another card in the line, and it all lands together.",
      also: ["Why does it say Put another card in the line first?", "Hung Up is still in my line, why can't I land?", "Can I land every turn with only Broken Record?", "Can I land what Run It Back kept?"],
    },
  ],
  "c:kick_out": [
    {
      id: "kick-out-no-fall",
      q: `If ${card("kick_out")} lands my line in their turn, can I still wipe out?`,
      a: "No. The line has landed and there is nothing left to fall off, even if the closing-in hit got through before it. It costs you no Grip either.",
      also: ["If Kick Out goes off, do I need a Grip?", "What happens to my line when Kick Out goes off?", "Does Kick Out land once for every hit?"],
    },
    {
      id: "kick-out-pays",
      q: `Can ${card("kick_out")} pay a debt?`,
      a: "Yes. A landing in their turn pays like any other. If what the god asks is on the bar as you're hit, the debt is paid there and then, and his Bailiff leaves.",
      also: ["Does a landing in their turn pay a debt?", "Do the gods see what Kick Out lands?", "Does Kick Out count for a feat?"],
    },
  ],
  "c:duck": [
    {
      id: "what-is-coming",
      q: `What does ${card("duck")} count as coming at me?`,
      a: `Every hit you'd take if you rode on now: the foes' own, hidden ones too, the closing-in hit, and what hangs over you if it comes down. While a move is hidden the card says “? now”. Play ${card("duck")} last, ride on, and it stops them all. From turn ${t.closing.enough} the closing-in hit isn't in it, because no Block stops that one.`,
      also: ["What is coming at me this turn?", "Why does Duck! say ? now?", "Does Duck! count a hidden move?", "Does Duck! stop what is hanging over me?", "Is Duck! enough to ride on?", "Does Duck! block the closing-in hit?", "What does Come At Me count?", "Does Come At Me count the closing-in hit?"],
    },
  ],
  "c:lunch_money": [
    {
      id: "coin-for-each-foe",
      q: `Does ${card("lunch_money")} pay for every foe the landing drops?`,
      a: `Yes. ${says("lunch_money", "coin")} coin for each foe the line drops, those the leftover damage drops too.`,
      also: ["Do I get coin if the leftover damage drops the second one?", "Does Lunch Money pay if another card did the damage?", "If I drop two foes do I get 40 coin?", "What does “when this fells a foe” mean?"],
    },
  ],
  "c:shrapnel": [
    {
      id: "landing-loses-no-symbol",
      q: `Does landing count as losing symbols for ${card("shrapnel")}?`,
      a: `No. The bar is empty after a landing, but that sets off nothing. What a ride takes off counts, a spent flip too, and so does a bar that a card empties.`,
      also: ["Does Shrapnel go off when I land?", "Do I draw from Easy Come when I land?", "What sets off Shrapnel?"],
    },
  ],
  "c:sweep_the_spot": [
    {
      id: "snap-the-pebble",
      q: `Can I Snap the Pebble with ${card("sweep_the_spot")}?`,
      a: "Yes. It's gone until the fight ends, and back in your deck for the next one.",
      also: ["Can I get the Pebble out of my hand?", "Can I throw the Pebble away in a fight?", "Does a Pebble I Snap come back next fight?"],
    },
  ],
  "c:owe_it": [
    {
      id: "to-the-line-multiplied",
      q: `Are the points from ${card("owe_it")} multiplied?`,
      a: `Yes. What it adds “to the line” is multiplied, like the points of a trick. Its ${points("owe_it")} damage isn't, and goes on after.`,
      also: ["Does the multiplier work on a plain card that says to the line?", "Is Pay Them Back multiplied?", "Why was only part of my card multiplied?"],
    },
  ],
  "c:sign_here": [
    {
      id: "sign-here-and-debt",
      q: `Does playing ${pen.name} put me in debt?`,
      a: `No. You draw ${penDraws} cards and a Bailiff walks in for this fight alone. You owe nobody for it.`,
      also: ["What is the paper the knight gave me?", "Do I owe the gods if I sign?", "Does he follow me into the next fight if I sign?", "What happens if I sign?"],
    },
  ],
  // ---- the people against her ------------------------------------------------------------------------------------------------
  "t:grabbed": [
    {
      id: "out-of-a-grab",
      q: "How do I get out of a grab?",
      a: `Drop him. Until he falls, he's the only one you can land on. Or ride on and tear loose for ${t.tearLoose.grip} Grip. If you haven't got ${t.tearLoose.grip}, you wipe out.`,
      also: [
        "How do I get loose?", "How do I break free?", "How do I get free of a grab?", "How do I escape a grab?", "What do I do when I'm grabbed?", "What do I do if I'm grabbed?", "Someone grabbed me, what do I do?", "The enemy grabbed me, what now?", "He grabbed me, what now?", "I'm grabbed, what now?", "What now, I'm grabbed?", "How do I stop being grabbed?", "How do I get him off me?",
        "He's holding me and I can't hit the other one", "He's holding me", "Somebody is holding me", "I'm grabbed, what do I do?", "I'm grabbed and can't hit the other one", "He grabbed me and I can't hit the others", "He grabbed me, what do I do?", "How do I get free?", "Can I hit the others when I'm grabbed?",
      ],
    },
    {
      id: "torn-and-hit",
      q: "If I tear loose and then get hit, what does it cost me?",
      a: `${capital(numberWord(t.tearLoose.grip))} Grip to tear loose, and one more if a hit then gets past your Block. What you can't pay is a wipe-out each time, so you can wipe out twice in one turn.`,
      also: ["Do I lose another Grip on top of the two?", "Can I wipe out twice in one turn?", "I rode out of a grab and lost all my Grip", "What does riding out of a grab cost?"],
    },
  ],
  "t:roped": [
    {
      id: "no-grinds",
      q: "Why can't I play my grinds?",
      a: "You've been roped. It's this turn only: play something else, and next turn they work again. In one place later on it's whatever kind you land most of.",
      also: ["Why can't I play a grind?", "Why can't I grind?", "Why can't I play grinds?", "Why are my grinds greyed out?", "How long am I roped?", "How long does roped last?", "Why can't I play my spins?", "Why can't I play my flips?", "Why can't I play my hand tricks?"],
    },
  ],
  "t:draw-pile": [
    {
      id: "a-good-deck",
      q: "What deck should I build?",
      a: "One whose cards go together. Pick one way: many spins, many tricks that cost 0, a lot of Block and cards that hit with it, or one of each kind of trick. Start from the best card or part you're offered early, and leave what doesn't fit. Hints has the cards for each.",
      also: ["What is the best deck?", "Best deck", "Best build", "What is a good deck?", "Which deck wins?", "What cards should I take?", "Which cards should I take?", "Which cards are good?", "What are the best cards?", "How do I build a deck?", "What should I build?", "What should my deck look like?", "Good decks"],
    },
    {
      id: "what-i-start-with",
      q: "What is in my deck when I start?",
      a: `${numberWord(STARTER.length).replace(/^./, (c) => c.toUpperCase())} cards: ${counted(STARTER)}. On Hard there is a ${game.content.cards[game.content.hardJunk]!.name} as well, and it does nothing.`,
      also: ["What do I start with?", "What cards do I start with?", "What is the starting deck?", "The starting deck", "Starting deck", "Starter deck", "Starter cards", "What is my starting deck?", "What are the starter cards?", "Which cards do I start with?"],
    },
    {
      id: "cards-a-turn",
      q: "How many cards do I draw?",
      a: `${capital(numberWord(draw))} at the start of every turn, whatever you had left in your hand. When the draw pile is empty, your discard pile is shuffled and becomes the new one.`,
      also: ["How many cards do I get each turn?", "How many cards do I draw each turn?", "How many cards do I draw a turn?", "How big is my hand?", "When do I draw cards?"],
    },
  ],
  "t:hard-fight": [
    {
      id: "hard-fight-worth-it",
      q: "Is a hard fight worth it?",
      a: `Yes, if you have the health for it. It pays a board part, one of ${eco.eliteRelicOffer}, and ${pays("elite")} coin. A plain fight pays ${pays("normal")} and, after your first, no part.`,
      also: ["Should I do hard fights?", "Should I take a hard fight?", "Should I fight a hard fight?", "Are hard fights worth it?", "Should I go for hard fights?", "What do I get from a hard fight?", "What do I get for a hard fight?", "Why would I do a hard fight?"],
    },
  ],
  "t:boss": [
    {
      id: "got-up-again",
      q: "Why did he get up again?",
      a: `It says ${getsUpTrait.name} on him: he does it once, with half his health, if you fell him with fewer than ${numberWord(KEEPS_DOWN)} kinds of trick on the bar. A few get up for reasons of their own, and it says so on them too.`,
      also: [
        "He got up again: why?", "He got up again?", "He got back up, why?", "Why did he get back up?", "Why did he get up?", "Why did he come back?", "Why did he come back to life?", "Why did the boss get up again?", "Why did the boss get back up?", "Why did the boss come back?", "Why did the boss come back to life?", "Why didn't he die?", "Why did he not die?", "Why is he still alive?",
        "Why did it get up again?", "Why did she get back up?", "Why did the foe get back up?", "Why did the enemy come back to life?", "The boss came back to life?", "The huntsman came back to life", "The huntsman got back up?", "The cook got back up?", "Why did the huntsman get back up?", "Why did the cook get back up?", "Why did Suet get back up?", "Why did the huntsman come back?", "Why did the cook come back to life?", "What does Gets Back Up mean?",
        "Boss stood back up with half health??", "The boss stood back up", "Why did the boss stand back up?", "Why did the boss stand up again?", "The boss got back up with half health", "Why did the boss come back with half health?", "I killed him and he got back up", "I beat him and he got up again", "He got back up", "The boss came back",
      ],
    },
    {
      id: "keep-him-down",
      q: "How do I keep him down?",
      a: `Have ${numberWord(KEEPS_DOWN)} kinds of trick on the bar when you land the blow that fells him. Then he stays down for good. It doesn't work on the few who get up more than once.`,
      also: [
        "How do I keep him from getting up?", "How do I keep him from getting back up?", "How do I stop him getting up?", "How do I stop him getting back up?", "How do I stop him from getting back up?", "How do I stop the boss getting back up?", "How do I stop it getting back up?", "How do I kill him for good?", "How do I finish him?", "How do I finish him off?", "How do I put him down for good?",
        "How do I keep the boss down?", "How do I keep a foe down?", "How do I keep the huntsman down?", "How do I keep the cook down?", "How do I beat someone who gets back up?", "What keeps him down?",
        "How do I make sure he stays dead?", "How do I make sure he stays down?", "How do I make him stay dead?", "How do I make him stay down?", "What stops him getting up?",
      ],
    },
    {
      id: "gets-up-once",
      q: "Will he keep getting up?",
      a: "No, most do it once and that's it. Fell him again any way you like. A few do it more often, and it says so on them.",
      also: ["Does he get up every time?", "Does he keep getting up?", "How many times does he get up?", "How many times does he get back up?", "How many times can he get up?", "Will he get up again?", "Does he get back up twice?", "Can he get up twice?"],
    },
    {
      id: "up-and-hits",
      q: "If he gets back up, does he still hit me that turn?",
      a: "Yes. He gets straight up and makes the move he was showing.",
      also: ["I knocked him down and he hit me anyway", "Do I need Block when I drop somebody who gets up?", "Does he hit me when he gets back up?"],
    },
    {
      id: "up-and-the-rest",
      q: "Does the extra damage hit him when he gets back up?",
      a: "No. What's left over goes on to whoever else stands there, and he gets up with the same health however big the landing was.",
      also: ["I did way too much, why is he at half health?", "Does overkill count when he gets up again?"],
    },
  ],
  "e:trooper": [
    {
      id: "down-the-stairs",
      q: `Is a ${foeName("trooper")} who trips on the stairs gone?`,
      a: "No. He only misses that turn. On the next one he's back up and hits you as before. It works once in a fight.",
      also: ["What happens when they trip on the stairs?", "What happens when they fall down the stairs?", "They fell down the stairs and came back", "Do they get hurt when they fall down the stairs?", "What does falling down the stairs do?", "Can I throw them down the stairs again?"],
    },
  ],
  "e:wright": [
    {
      id: "a-seized-card",
      q: `The ${foeName("wright")} took my card. Do I get it back?`,
      a: `Yes. Fell that ${foeName("wright")}, and it goes to your discard pile as your next turn starts. In the next fight it's in your deck again in any case.`,
      also: ["He stole my Kickflip", "What if the fight ends before I get my card back?", "What does Seize do?", "How do I get my card back?", `How do I get my card back from the ${foeName("wright")}?`, "What happens to a card he seizes?", "The Wright took my trick, where is it?"],
    },
  ],
  "e:attendant": [
    {
      id: "last-trick-wiped",
      q: "Why is the last trick gone from my line?",
      a: `An ${foeName("attendant")}'s ${moveOf("attendant", 0)} took it: when you ride, he wipes the last trick off your line, with its points and its symbols. The card is still in your deck and comes round again.`,
      also: ["He wiped my trick off the line", "I thought I keep my line when I ride", "Where did my last trick go?", "What does Polish do?", "How do I stop Polish?", "He took a trick off my line. Did I lose the card?", "Is a polished card gone?", "What does Polish do to my card?"],
    },
  ],
  "e:sister": [
    {
      id: "penance-counts",
      q: `Do ${card("ollie")}s make the ${foeName("sister").split(" ")[0]!}'s ${moveOf("sister", 0)} hit harder?`,
      a: `No. It hits you ${penance} more for each trick that turn, and an ${card("ollie")} is no trick. Nor is a ${card("brace")}.`,
      also: ["Why does her hit go up when I play cards?", `Does ${card("brace")} count for ${moveOf("sister", 0)}?`, "Why did the nun hit me for more than it said?", `What counts for ${moveOf("sister", 0)}?`, `How does ${moveOf("sister", 0)} work?`],
    },
  ],
  "e:sergeant": [
    {
      id: "sergeant-down",
      q: `Is the fight always over when the ${foeName("sergeant")} falls?`,
      a: `No. Only at ${place("a1-sacks")} do his men go home with him. Anywhere else the ${foeName("trooper")}s fight on.`,
      also: [`Why didn't the ${foeName("trooper")}s leave this time?`, `Should I always hit the ${foeName("sergeant")} first?`, `I beat the ${foeName("sergeant")} and the soldiers are still here`, `Do the ${foeName("trooper")}s leave when the ${foeName("sergeant")} falls?`],
    },
  ],
  "e:unpaid": [
    {
      id: "plate-by-felling",
      q: "If I drop one of his men, does a plate still come off?",
      a: `No. A plate comes off only when your Block stops all of a man's hit, and then the Wagon loses ${plateOf(false)} health, ${plateOf(true)} on Hard. One you drop is gone, and what's left of that landing goes on into the Wagon.`,
      also: ["Do I get a plate for killing a man?", "How do I get the plates off the Wagon?", "What tears a plate off the Pay Wagon?"],
    },
  ],
  "e:town_clock": [
    {
      id: "ollie-and-the-clock",
      q: `Does an ${card("ollie")} move the clock's hand?`,
      a: `No. Each trick moves it one hour, and an ${card("ollie")} is no trick. No card without a symbol moves it.`,
      also: ["Which cards move the clock?", "What can I play without moving the hand?", "Does a Block card move the clock?", "Does a Style move the clock?", "What moves the hand of the clock?"],
    },
    {
      id: "clock-land-or-ride",
      q: "Do I land or ride on at the Gatehouse Clock?",
      a: "Look at the hour. The turn costs you that much health either way. A landing has the hour added to its multiplier, and once your turn has ended the hand drops back to one: land in the middle of a turn, and the next landing of that turn has the hour too. If you ride on, it stays where it is, and your next tricks move it on from there.",
      also: ["When do I land on the clock?", "Does a landing move the hand of the clock?", "Why did the clock go back to one?", "What is the clock on my multiplier?", "Does riding on stop the clock?", "How do I beat the Gatehouse Clock?"],
    },
  ],
  "e:brother": [
    {
      id: "both-with-one",
      q: "Can one landing take both brothers down?",
      a: "No. What's left over never goes on into a brother. It does go on into a Bailiff who stands with them.",
      also: ["Can I fell both brothers at once?", "Why didn't the rest of my landing hit his brother?", "Does the extra damage hit the other brother?", "I felled one brother and the other took nothing"],
    },
  ],
  "e:old_no": [
    {
      id: "old-no-gets-up",
      q: "I had three kinds up. Why did he still get back up?",
      a: "One of his signs was still standing. While there is one he gets up every time he falls, with half his health, whatever is on your bar.",
      also: ["He has got up three times now", "He won't stay down", "Why does he get up every time?", "How do I keep Old No down?", "Why does Old No keep getting up?"],
    },
  ],
  "e:brute": [
    {
      id: "on-my-jacket",
      q: `At ${place("a2-first-scouts")}, how do I get ${foeName("brute")} off my jacket?`,
      a: `Fell him. While he holds on, a landing costs you ${heldAt(false)} health, or ${heldAt(true)} on Hard, unless it wins the fight. Or ride on: here you needn't tear loose. He takes half of what your line would have dealt, and bites you.`,
      also: [`How do I get ${foeName("brute")} off my jacket?`, "What does on your jacket mean?", "With him on your jacket", "Why does landing cost me health?", "What does it mean that I drag him along?"],
    },
  ],
  "e:crawler": [
    {
      id: "crawlers-end",
      q: "Do the Crawlers ever stop coming?",
      a: `Yes. They call nobody while ${numberWord(calls.stand)} of them stand, and once ${numberWord(calls.all)} have come in a fight that way, no call brings another.`,
      also: ["How many Crawlers are there?", "They keep calling more", "How many Crawlers can they call?", "Is there an end to the Crawlers?"],
    },
  ],
  "e:huntsman": [
    {
      id: "knife-in-one-turn",
      q: "Does damage from last turn count towards making his knife miss?",
      a: `No. Only what he loses in the turn he shows the knife counts: ${aim} health or more, ${hardAim} on Hard. The landing that ends that turn is in time.`,
      also: ["I hurt him plenty and the knife still hit me", "How do I make his knife miss?", "Why did his knife not miss?"],
    },
  ],
  "e:cook": [
    {
      id: "pot-too-small",
      q: "What if my line is too small for the pot?",
      a: `Then you can't land on it. It takes one landing of its heat or more, and it gets ${POT.grows[0]} hotter each turn it hangs there, ${POT.grows[1]} on Hard.`,
      also: ["Can I land on the pot with less than its heat?", "Why can't I tip the pot over?", "Can I hit the pot twice?", "Can I wear the pot down?", "Why can't I land on the pot?"],
    },
    {
      id: "dipped",
      q: "Why did I lose health at the end of my turn with my Block up?",
      a: `You rode on while a pot hung, and he dipped you in it: ${POT.dip[0]} health for each 100 of its heat, ${POT.dip[1]} on Hard, and Block doesn't stop it. Tip a pot that turn and nobody is dipped.`,
      also: ["He dipped me in the pot", "Why did the pot hurt me?", "Does Block stop the pot?", "How do I not get dipped?", "What does it cost to ride on under the pot?"],
    },
    {
      id: "more-than-the-pots",
      q: "What happens to a landing that is bigger than all his pots?",
      a: "What is over after the last pot goes on into him. What isn't enough for the next pot is lost.",
      also: ["Is the rest of my landing wasted?", "Can I kill him with one landing?", "Do I hit him when the last pot goes over?", "Can one landing tip all the pots?"],
    },
  ],
  "e:deep_attendant": [
    {
      id: "tricks-kept",
      q: `At ${place("a3-first-brooms")}, why do I lose health as my turn ends?`,
      a: `Every trick still in your hand as your turn ends stays there for your next one, and from turn ${KEPT_FROM} on each of them costs you ${KEPT_AT} health. Block doesn't stop it. The landing that wins the fight costs nothing. On Hard a price tag hangs there instead.`,
      also: ["Why did my cards stay in my hand?", "I had Block and still lost health", "Do I keep the tricks I don't play?", "How do I stop paying for the cards in my hand?", "Why is my hand so full?"],
    },
  ],
  "e:lord": [
    {
      id: "one-shot-the-lord",
      q: `Can one huge landing finish ${foeName("lord")}?`,
      a: `Only in ${way("a3-deep")}, from step ${DEEP.bottom} or deeper. On ${way("a3-boss")} he gets up ${often(LORD.floor.length - 1)} and in ${way("a3-collection")} ${often(COLLECTION.hp.length - 1)}, each time with full health, however big the landing was.`,
      also: ["I landed for thousands and he is still up", "Can I one-shot Lord Alabaster?", "How many times do I have to beat him?", "Does the extra damage count on his next floor?", "How often does Lord Alabaster get up?"],
    },
  ],
  "e:receiver": [
    {
      id: "block-at-the-last",
      q: "Does it help to pile up Block against the last boss?",
      a: "Only against the hit that's coming. It takes whatever Block you have left after that and wears it, and hits you harder by half as much.",
      also: ["Why does it hit harder after I blocked?", "How much Block should I have here?", "Why does it wear my Block?"],
    },
    {
      id: "block-did-nothing",
      q: "Why did my Block do nothing against the last boss?",
      a: "You rode on in a turn in which it takes all your Block before it hits. That's its first turn out and every second one after that, and a struck-out shield stands over it then. Land in those turns and your Block works.",
      also: ["It took all my Block", "It hit me through my Block", "What does the struck-out shield mean?", "When should I land in the last fight?", "When can I ride against the last boss?"],
    },
    {
      id: "bailiffs-at-the-last",
      q: "Do my Bailiffs fight beside the last boss?",
      a: `No. Everybody goes as it comes out, and no more of them come. It wears ${PARK_LEVEL.regular.owed} Block for each debt you still owe then, ${PARK_LEVEL.hard.owed} on Hard. A debt you pay with the landing that brings it out counts no more.`,
      also: ["Where did my Bailiffs go?", "Why does it come out with Block on?", "Should I fell the Bailiffs in the last fight?", "What do my debts do in the last fight?", "Do I have to beat the Bailiffs after the last boss?"],
    },
  ],
  "t:the-crowd": [
    {
      id: "crowd-counts",
      q: "What does the crowd count?",
      a: `The cards of the kind you called. The first adds ${crowdAdds(t, 1)} to your multiplier, the second ${crowdAdds(t, 2) - crowdAdds(t, 1)}, the third ${crowdAdds(t, 3) - crowdAdds(t, 2)}, and so on. A card counts once, however many symbols it has.`,
      also: ["What does the crowd want?", "How does the crowd work?", "How does the crowd bonus work?", "How does the crowd count?", "What counts for the crowd?", "Does a card with two symbols count twice for the crowd?", "Does the crowd count symbols?", "Does the crowd count cards or symbols?", "How much does the crowd add?"],
    },
    {
      id: "what-to-call",
      q: "Which kind should I call for the crowd?",
      a: "The one your deck has most of. It stands first in what you can call. They wait until you answer: no card is played and no turn ends before that.",
      also: [
        "What should I call?", "What should I tell the crowd?", "What do I tell the crowd?", "Which kind should I call?", "Which should I call?", "What should I pick for the crowd?", "Which kind should I tell the crowd?", "What do I say to the crowd?", "What should I say to the crowd?", "What if I don't answer the crowd?", "What happens if I don't call?",
        "What do I answer the crowd?", "Which kind should I pick for the crowd?", "What's the best call for the crowd?",
      ],
    },
  ],
  // ---- the places and the road -----------------------------------------------------------------------------------------------
  "t:spot": [
    {
      id: "sign-not-done",
      q: "Do I lose anything if I don't do what the sign says?",
      a: "Mostly no: you only miss what the trick pays. But a few places take health or a card from you every turn, and later there are some where every landing costs you health until you've done the trick. The sign says so.",
      also: ["Do I have to do the trick of the place?", "Can I ignore the sign and just fight?", "Do I have to do what the sign says?", "Is the sign an order?", "What happens if I ignore the spot's trick?"],
    },
    {
      id: "sign-went-dark",
      q: "There's a line through the sign. Can I still do the trick?",
      a: "No. The line says it can't be done any more in this fight: many only work while nobody has fallen yet. A tick says you've done it. Point at LAND or RIDE ON, and the line is there already if that would lose it.",
      also: ["The sign went dark. Can I still do the trick?", "What does the tick on the sign mean?", "Why is what the place pays crossed out?", "I did what the sign said and got nothing", "How long do I have for the trick of the place?", "Why did the place's trick not count?", "Why is the sign grey?", "Why is the sign faded?", "Can I do the spot's trick twice?"],
    },
    {
      id: "when-a-spot-pays",
      q: "I did the place's trick. When do I get what it pays?",
      a: "Coin comes at once. A card, a part, a Fix, a Throw or a Double comes once the fight is won. The landing that wins it can still do the trick.",
      also: ["Where is the card the sign promised?", "Did the trick in the corner count?", "Do I miss it if I win first?", "When does the spot's trick pay?", "Where is my part from the spot?"],
    },
    {
      id: "throw-and-double",
      q: "What is a Throw?",
      a: "After the fight you take one card out of your deck, for nothing. A Double makes a second one of a card you have.",
      also: ["What is a Double?", "It pays a Throw, what do I get?", "When do I get what the place pays?", "What does a Throw do?", "What does a Double do?", "What does it mean that a spot pays a Throw?"],
    },
    {
      id: "who-waits-at-the-gate",
      q: "Who is waiting at the gate?",
      a: `The boss at the end of the act. Each man you send home takes ${gateOf(false)} health off him before you get there, or ${gateOf(true)} on Hard.`,
      also: ["What does health off whoever waits at the gate mean?", "What do I get for sending his men home?", "Where is the gate?", "Who waits at the gate?", "What is at the gate?", "When does he lose that health?", "Did sending them home hurt somebody?", "Who loses health when they go home?"],
    },
    {
      id: "this-spots-kind",
      q: "Which kind of trick does a spot favour?",
      a: `One or two of spins, grinds, hand tricks and flips. They stand at the end of its sign, at the top left, where they count for more. ${PARTS.locals_only.name} makes your plain cards tricks of the first, so an ${card("ollie")} shows its symbol.`,
      also: ["What does “this spot's kind” mean?", "What is this spot's kind?", "Which kind is this spot?", "Which kind does this spot want?", "What kind is the spot?", `Why is my ${card("ollie")} a grind now?`, `What does ${PARTS.locals_only.name} do?`],
    },
    {
      id: "price-tag",
      q: "What is a price tag?",
      a: `It hangs in some rooms of Act 3 on Hard, and one kind of trick costs nothing there. Each turn, your first trick of each other kind costs you ${PRICE} health, so all three cost ${3 * PRICE}. A second one of a kind costs nothing, and Block doesn't stop it.`,
      also: ["Why did my trick cost me health?", "Why do I lose health when I play a trick?", "What does the tag on the map mean?", "How do I not pay a price tag?", "Which kind of trick costs nothing here?", "Does Block stop a price tag?"],
    },
  ],
  "t:act": [
    {
      id: "how-long-is-a-run",
      q: "How long is a run?",
      a: `${numberWord(game.content.acts.length).replace(/^./, (c) => c.toUpperCase())} acts. The first ${numberWord(game.content.acts.length - 1)} are a map with a boss at the end. The last is one Rest and one fight.`,
      also: ["How many acts are there?", "How many acts?", "How long is the game?", "How many bosses are there?", "How many levels are there?", "How far is it to the end?", "How much is left of the run?", "When does the run end?", "Which act is the last?"],
    },
    {
      id: "no-way-back",
      q: "Can I go back to a stop I passed?",
      a: "No. Every road on the map goes one way, and you visit one stop of a row. Lord Alabaster ropes off each one behind you. The next act has a map of its own.",
      also: ["Can I go back on the map?", "Can I visit every stop?", "Can I turn around on the map?", "Can I do both stops?", "I took the wrong road", "Can I change to another road on the map?", "Can I go to every stop?", "What is the red rope on the map?", "Why is a stop shut?"],
    },
    {
      id: "new-act-keeps",
      q: "What do I keep when a new act starts?",
      a: `Your cards, your parts, your coin, your blessings and your debts. You also get back ${back(2, "regular")} the health you've lost, but only ${back(4, "regular")} of it before the last fight. On Hard it's ${back(2, "hard")} going into Act 2, ${back(3, "hard")} into Act 3 and ${back(4, "hard")} before the last fight.`,
      also: ["Do I lose my coin after the boss?", "Am I back at full health in the next act?", "Do my cards and parts come with me?", "Should I spend my coin before the boss?", "Do I heal when a new act starts?"],
    },
  ],
  "t:rest": [
    {
      id: "rest-or-fix",
      q: "Should I rest or fix a card?",
      a: `Rest if the next fight could finish you. If not, fix a card: that lasts the whole run. You get one or the other.`,
      also: ["Should I heal or fix a card?", "Should I heal or upgrade?", "Should I heal or upgrade a card?", "Should I rest or upgrade?", "Should I rest or upgrade a card?", "Is it better to rest or fix a card?", "Is it better to heal or upgrade?", "Can I rest and fix a card?", "Can I do both at a Rest?", "Can I heal and fix a card?", "What should I do at a Rest?"],
    },
    {
      id: "make-a-card-better",
      q: "How do I make a card better?",
      a: "Fix it at a Rest, in place of the healing. A Stash may offer to fix two, and three of a shop's cards are fixed already. So are half the cards you're offered after a fight in Act 2, and from Act 3 on all but the rare ones.",
      also: ["How do I upgrade a card?", "How do I upgrade cards?", "How do I fix a card?", "How do I improve a card?", "Where do I upgrade cards?", "Where do I upgrade a card?", "Where do I fix a card?", "Where can I upgrade cards?", "Can I upgrade cards?", "Can I upgrade a card?", "Can I fix a card twice?"],
    },
    {
      id: "plus-by-a-name",
      q: "What is the little + next to a card's name?",
      a: "It means the card is Fixed: a better version of itself, for the rest of the run. It does more than the plain one or costs less.",
      also: ["What does Fixed mean on a card?", "What does plus mean on a card?", "Is a card with a + better?", "What does the + on a card mean?", "What is a Fixed card?", "What does a Fix do?"],
    },
  ],
  "t:shop": [
    {
      id: "what-a-shop-costs",
      q: "What does a shop cost?",
      a: `A card costs ${eco.cardPrice.common} coin, an uncommon one ${eco.cardPrice.uncommon} and a rare one ${eco.cardPrice.rare}. A card that is already fixed costs half as much again, and one card is at half price. A board part costs ${eco.relicPrice.common} to ${eco.relicPrice.rare}. The first card you have taken out of your deck costs ${eco.removal.base}.`,
      also: ["How much does the shop cost?", "How much is a card?", "How much does a card cost in the shop?", "How much is a board part?", "What does the shop sell?", "What do things cost in the shop?", "Prices in the shop", "Shop prices"],
    },
    {
      id: "two-cards-out",
      q: "Can I take two cards out at one shop?",
      a: `No. A shop takes out one card and no more, and after that the next shop asks ${eco.removal.step} coin more. A card a Stash takes out doesn't make it dearer.`,
      also: ["Can I remove more than one card here?", "It won't let me remove another card", "Does taking a card out at a Stash make the shop dearer?", "Why can't I remove another card?"],
    },
    {
      id: "shop-again",
      q: "Can I come back to this shop later?",
      a: "No. Once you've gone on to another stop it is behind you, and the next shop has a stock of its own.",
      also: ["Will he still have that part when I have more coin?", "Does the next shop sell the same things?", "Can I go back to the shop?", "Will the shop still be there later?", "Can I go to the shop later?"],
    },
    {
      id: "what-to-buy",
      q: "What should I buy?",
      a: `What goes with the tricks you already have. If nothing does, have a weak card taken out of your deck for ${eco.removal.base} coin: with fewer cards the good ones come round more often.`,
      also: ["What should I buy in the shop?", "What is worth buying?", "What is worth my coin?", "What should I spend my coin on?", "Should I buy a card or a part?", "How should I spend my coin?"],
    },
    {
      id: "where-is-the-shop",
      q: "Where is the shop?",
      a: "On the map, where Wheels stands with her cart of boards. Every act has one or more, and wherever you start a road leads to one. Later you can be past the last of them.",
      also: ["Where is the next shop?", "Where can I buy cards?", "How do I get to the shop?", "Where can I spend my coin?", "How do I find a shop?", "When does a shop come?"],
    },
  ],
  "t:coin": [
    {
      id: "more-coin",
      q: "How do I get more coin?",
      a: `Win fights. A fight pays ${pays("normal")}, a hard one ${pays("elite")}, a boss ${pays("boss")}. The undercity pays double, and a Stash may have ${stashCoin} in it.`,
      also: [
        "How do I get coin?", "How do I make coin?", "How do I earn coin?", "How do I make more coin?", "Where do I get coin?", "Where do I get more coin?", "How much coin do I get for a fight?", "How much coin does a fight pay?", "How much does a fight pay?", "What gives the most coin?", "Does skipping a card give coin?", "Do I get coin for skipping a card?",
        "How do I earn gold fast?", "How do I get gold fast?", "How do I get rich?", "How do I make money fast?", "What's the best way to get coin?", "Where does coin come from?", "How do I afford parts?", "Where do I get gold?", "Why am I always out of coin?",
      ],
    },
    {
      id: "where-did-my-coin-go",
      q: "Where did my coin go in that fight?",
      a: `One of them looted you, as a ${foeName("trooper")}'s ${moveOf("trooper", 0)} does: whatever of that hit gets past your Block, you lose in health and the same again in coin. So Block saves your coin. Only a fee, which is no hit, comes through it.`,
      also: ["Why do I have less coin than before?", "Did the soldier steal my money?", "Does Block save my coin?", "Who took my coin?", "How do I stop them stealing my coin?", "Do foes take my money?", "Does Block stop them taking my coin?", "How do I stop them stealing my gold?", "Why did I lose money in a fight?", "Why did he take my coin?"],
    },
  ],
  "u:undercity": [
    {
      id: "end-of-the-undercity",
      q: "What do I get for the last fight in the undercity?",
      a: "A board part you can get nowhere else, on top of what a hard fight pays. It isn't the same one every run.",
      also: [
        "Who comes up with me from the undercity?", "Who comes with me from the undercity?", "Who comes back up with me?", "Who comes up with me?", "Who joins me in the undercity?", "Can someone come with me from the undercity?", "What do I get at the end of the undercity?",
        "What's at the end of the undercity?", "What do I win in the undercity?", "Is it worth beating the last guy in the undercity?", "Is the last fight in the undercity worth it?", "Is the hard fight in the undercity worth it?", "Should I do the last fight in the undercity?",
        "Should I fight the last one in the undercity?", "What do I get for beating the last guy in the undercity?", "Who is at the end of the undercity?", "Should I go down?", "Is the undercity worth it?", "Is it worth going to the undercity?", "Is it worth going down?",
      ],
    },
    {
      id: "must-i-go-down",
      q: "Do I have to go down to the undercity?",
      a: "No. It's a side road, and the street goes on without you. Down there are two fights at double pay and a Stash. Then you climb out, or stay for one hard fight more.",
      also: ["Do I have to go to the undercity?", "What is down there?", "What's in the undercity?", "What do I get in the undercity?", "How do I get out of the undercity?", "How do I leave the undercity?", "How do I get to the undercity?", "Why go to the undercity?", "Where is the undercity?"],
    },
    {
      id: "street-while-under",
      q: "Do I miss anything up on the street if I go down?",
      a: `Yes, ${numberWord(beside[0])} stops of the street, or ${numberWord(beside[1])} if you stay for the hard fight. There is one way down, right after your ${NTH[under!.from]!} stop, and once you are past it you can't go down any more.`,
      also: ["What do I miss if I go to the undercity?"],
    },
  ],
  "u:deals": [
    {
      id: "after-a-lost-run",
      q: "Do I keep anything when I lose a run?",
      a: "No. The next run starts with the same cards and coin as your first one did, and losing opens nothing. Only a win on Hard does: the boards.",
      also: ["What carries over to the next run?", "Do I unlock anything by losing?", "Do my cards stay for the next run?"],
    },
  ],
  // ---- parts -----------------------------------------------------------------------------------------------------------------
  "u:parts": [
    {
      id: "parts-ask",
      q: "What do the parts ask of my deck?",
      a: "Some name a kind of card: grinds, say, or Styles. Under one of those is your deck, drawn small, with the cards of that kind lit and counted. What else goes well with a part is yours to find out. Of three you're offered, one always suits what you have.",
      also: [
        "What do parts want from my deck?", "Which part should I take?", "Which part should I pick?", "Which part should I choose?", "Which part is best?", "Which parts are good?", "How do I choose a part?", "How do I pick a part?", "How do I know which part to take?", "How do I know if a part is good?", "What are the little cards under a part?", "What do the lit cards mean?",
        "What are the lit cards under a part?", "Which board part should I take?", "What part should I take?",
      ],
    },
    {
      id: "picky-about-parts",
      q: "Are more parts better?",
      a: "More is better, as a rule. A part takes no place in your deck, and all you have work in every fight. But you only get one of the three you're shown, so take the one that does most for the cards you have.",
      also: ["Are more parts better or should I be picky?", "Should I be picky about parts?", "Should I be picky with parts?", "Should I take every part?", "Should I always take a part?", "Should I take a part?", "Can I have too many parts?", "Can I take more than one part?", "Can I take all the parts?", "Is there a limit to parts?", "Do parts stack?", "How many parts can I have?", "Is it good to have many parts?"],
    },
    {
      id: "get-parts",
      q: "How do I get more parts?",
      a: `One of ${eco.eliteRelicOffer} after your first fight, after every hard fight and after every boss. A shop has ${eco.fence.relics} for sale, for ${eco.relicPrice.common} to ${eco.relicPrice.rare} coin. Now and then a hard fight has one that otherwise only a boss leaves.`,
      also: ["How do I get a part?", "How do I get parts?", "Where do I get parts?", "Where do I find parts?", "Where can I get parts?", "When do I get a part?", "When do I get another part?", "When do I get parts?", "Where do parts come from?", "Can I buy parts?", "Do fights give parts?", "Can I get a boss's part before the boss?", "Which parts are rare?"],
    },
    {
      id: "a-part-i-left",
      q: "Will a part I left be offered again?",
      a: "Not in this act, unless a foe you still meet always has it. From the next one on it can turn up at any offer or shop again. Only one you own is never offered again.",
      also: ["Will a part I refused come back?", "Do parts I skip come back?", "Can I get a part I skipped later?", "Why am I offered the same part again?", "Why do I keep seeing the same parts?"],
    },
    {
      id: "lose-a-part",
      q: "Can I get rid of a part I don't want?",
      a: "No. A part you have taken is yours until the run ends: nobody buys it, swaps it or takes it off you. You can leave the ones you are offered.",
      also: ["Can I sell a part?", "Can I swap a part for another?", "This part is ruining my deck", "Can I drop a part?", "Can I lose a part?"],
    },
  ],
  "r:twin_tail": [
    {
      id: "twin-tail-free-now",
      q: `Does ${PARTS.twin_tail.name} work on a card that is only free right now?`,
      a: `Yes. It goes by what you pay, not by the cost printed on the card.`,
      also: ["Does Twin Tail double a grind that Wax made free?", "If something makes my trick cost 0 does it happen twice?", "Does a card made free count as costing 0?"],
    },
  ],
  "r:no_brakes": [
    {
      id: "no-brakes-wheel",
      q: "What is the wheel at the end of my line?",
      a: `That's ${PARTS.no_brakes.name}. The first trick you play in a turn says which kind. The second of that kind counts twice, the third three times, and so on, and the wheel shows how often the next one counts.`,
      also: [
        "What does the wheel in my line mean?", "What does the \u00d73 on my card mean?", "What does the \u00d72 on my card mean?", "What does the little wheel on my card mean?", "Why does my card count three times?", "Why does my card count twice?", "Why is my card worth more now?",
        "Why doesn't my trick go stale?", "How does No Brakes work?", "What does No Brakes do?", "Does it have to be the same card for No Brakes?", "Which kind does No Brakes work on?",
      ],
    },
    {
      id: "no-brakes-next-turn",
      q: `Does ${PARTS.no_brakes.name} go on counting after I ride on?`,
      a: "No. It starts again at one every turn, and your first trick says which kind. What lies in your line keeps what it counted, and a landing in the middle of a turn changes nothing.",
      also: ["Does No Brakes start over every turn?", "When does No Brakes start again?", "Can I change the kind of No Brakes?", "Does No Brakes start again when I land?", "Does No Brakes work with Stomp?", "Why is my wheel still?", "Why is my wheel bare?"],
    },
    {
      id: "no-brakes-coin",
      q: `Do coin and health count up with ${PARTS.no_brakes.name} too?`,
      a: "No. Coin, health and a Fix never count more than once, and from a card you play again they get less, as they always do.",
      also: ["Can I get endless coin with No Brakes?", "Can I heal again and again with No Brakes?", "Why do I get less coin with No Brakes?", "Does Salad Grind heal more with No Brakes?", "Does Lunch Money give more with No Brakes?"],
    },
    {
      id: "no-brakes-no-end",
      q: "How many cards can I play in one turn?",
      a: "As many as you can draw and pay for. Nothing stops a turn for being long, but it hits nobody until you land.",
      also: ["Is there a limit to the cards I play in a turn?", "Can I play cards for ever?", "Can a turn go on for ever?", "Is there a limit to No Brakes?", "How often can I go round?", "Can I go round for ever?"],
    },
  ],
  "r:razor_tail": [
    {
      id: "razor-tail-costs",
      q: "Why do my cards cost less on the first turn?",
      a: `That's ${PARTS.razor_tail.name}. On the first turn of a fight every card costs ${t.parts.razorOff} less. Your plain cards cost 0 all fight, and Snap.`,
      also: ["Why do my cards cost 0?", "Why are my cards free?", "Why is my card free?", "Why do my cards cost nothing?", "Why did my cards get dearer again?"],
    },
  ],
  "r:hand_me_downs": [
    {
      id: "hand-only-lands",
      q: `Does the hand ${PARTS.hand_me_downs.name} counts give me Grip or Block too?`,
      a: `No. The tricks in your hand count as you land, and for nothing else. They give no Grip and no Block, and none of them stays on the bar when you ride on.`,
      also: [`Why does my multiplier drop when I ride on with ${PARTS.hand_me_downs.name}?`, "Do the symbols in my hand go on the bar?", "Are the pale symbols beside my line on the bar?", "What are the pale symbols beside my line?"],
    },
  ],
  "r:magazine_shin_guards": [
    {
      id: "shins-which-block",
      q: `Which Block counts for ${PARTS.magazine_shin_guards.name}?`,
      a: `Any that you lose and didn't spend, a point each. Block a hit eats, Block that falls off as your next turn starts and Block they take from you all go on your line. Block you spend on a card of your own doesn't.`,
      also: ["Why are there points on my line and no card?", `Does Block I spend count for ${PARTS.magazine_shin_guards.name}?`, "Where do the points on my empty line come from?", "Does Block that falls off count?"],
    },
  ],
  "r:tow_rope": [
    {
      id: "tow-which-hit",
      q: `Which hit does the foe on my ${PARTS.tow_rope.name} take?`,
      a: `The very next one, all of it, before your Block. Of a blow that hits three times it's only the first, and a closing-in hit counts too. Then he's gone, and the next foe you fell takes his place. There is never more than one.`,
      also: [`Why did ${PARTS.tow_rope.name} only stop one hit?`, `I felled two foes, why does ${PARTS.tow_rope.name} stop one hit?`, "Whose head is that on my part?", `Does ${PARTS.tow_rope.name} work on the next fight?`],
    },
  ],
  "r:unbending_plate": [
    {
      id: "plate-and-takers",
      q: `I have ${PARTS.unbending_plate.name}. Can they still take my Block?`,
      a: `Yes. It only keeps your Block from falling as your turn starts. ${capital(gods.grind.name)}'s Bailiff still takes half of it before he hits, and a move that takes the Block you have left takes all of it.`,
      also: ["Why did my Block go when it is supposed to stay?", "Does the Picture Framer take Block that stays?", "Half my Block vanished before he hit me", "Can they take Block that stays?"],
    },
  ],
  // ---- the dark gods ---------------------------------------------------------------------------------------------------------
  "t:blessing": [
    {
      id: "take-a-blessing",
      q: "Should I take a blessing?",
      a: `Take one if you can pay for it. It works at once and it's yours for good. But its god's Bailiff comes to every fight and hits you, twice as hard each turn, until you land what the gods ask.`,
      also: [
        "Should I take a debt?", "Is a debt worth it?", "Is a debt worth taking?",
        "Should I take the blessing?", "Should I take blessings?", "Should I take the dark gods' blessing?", "Should I take the gods' blessing?", "Should I take the dark gods' offer?", "Should I take the gods' offer?", "Should I take a blessing from the dark gods?", "Is a blessing worth it?", "Are blessings worth it?", "Is it bad to take a blessing?", "What's the catch with blessings?",
        "Should I deal with the dark gods?", "Should I trust the dark gods?", "What does a blessing cost?", "What do blessings cost?",
        "Are the dark gods' gifts a trap?", "Are blessings a trap?", "Are the gifts a trap?", "Is a blessing a trap?", "Are blessings bad?", "Are blessings good?", "Is there a catch to blessings?", "Are the dark gods bad?", "Should I say no to the dark gods?", "What's the downside of a blessing?",
      ],
    },
    {
      id: "both-gifts",
      q: "Can I take both gifts?",
      a: `Yes. You can take ${numberWord(d.perAct)} in an act and ${numberWord(d.perRun)} in a run. Each is a debt of its own, with its own Bailiff.`,
      also: ["Can I take two blessings at once?", "Do I owe twice if I take both?", "How many blessings can I take?", "Can I take both blessings?", "Is there a limit to blessings?", "Do two blessings mean two debts?", "How many blessings can I have?"],
    },
    {
      id: "gods-take-health",
      q: "Why does a blessing cost health at the last Rest?",
      a: `Only one fight is left. So the gods take ${d.atOnce.hp} health for each blessing there and then, and you owe nothing. If you can still hold all ${numberWord(d.perRun)}, they want a debt for these too.`,
      also: ["What does a blessing cost in Act 4?", "Do I owe a debt for a blessing in Act 4?", "Does a Bailiff come for a blessing in Act 4?", "Why do the gods want my health?", "Should I take a blessing before the last fight?"],
    },
    {
      id: "hand-a-blessing-back",
      q: "Can I give a blessing back?",
      a: "No. Once you take it, it's yours, and so is the debt. You can walk on past the offer and owe nobody.",
      also: ["Can I hand a blessing back?", "Can I return a blessing?", "Can I get rid of a blessing?", "How do I get rid of a blessing?", "Do I have to take a blessing?", "Can I lose a blessing?", "Do I lose the blessing when I pay?"],
    },
    {
      id: "gods-ask-again",
      q: "If I walk on, do the gods ask me again?",
      a: "Yes. They have an offer at every Rest, and after the first fight of Act 2 and of Act 3.",
      also: ["Can I take a blessing later?", "When is the next offer of the dark gods?", "Do the gods come back?", "Where do I get blessings?", "When do the gods offer a blessing?"],
    },
    {
      id: "no-offer-here",
      q: "Why don't the gods offer me anything here?",
      a: `You can take ${numberWord(d.perAct)} blessings an act and ${numberWord(d.perRun)} a run, and after that they offer none. Paying a debt doesn't make room for another.`,
      also: ["There is no blessing at this Rest", "Where did the dark gods go?", "Can I take one more if I have paid my debt?"],
    },
  ],
  "t:debt": [
    {
      id: "pay-a-debt",
      q: "How do I pay a debt?",
      a: `In Act 1, land ${numberWord(t.seven20)} of that god's kind in one line, or one of his and one each of two others. ${capital(gods.spin.name)} wants spins, ${gods.grind.name} grinds, ${gods.hands.name} hand tricks and ${gods.flip.name} flips. Later acts ask for more.`,
      also: ["How do I pay my debt?", "How do I pay off a debt?", "How do I pay the debt?", "How do I clear a debt?", "How do I clear my debt?", "How do I get rid of a debt?", "How do I get rid of debt?", "How do I get out of debt?", "How do I get rid of a Bailiff?", "How do I get rid of the Bailiff?", "How do I get rid of Bailiffs?", "How do I stop the Bailiff?", "How do I stop the Bailiffs?", "How do I pay a Bailiff?", "How do I pay the Bailiff?", "How do I beat the Bailiff?", "Can I pay with coin?", "Can I pay a debt with coin?"],
    },
    {
      id: "after-paying",
      q: "What happens when I pay a debt?",
      a: "His Bailiff leaves and doesn't come back. You keep the blessing.",
      also: ["What happens after I pay a debt?", "What happens when I pay my debt?", "What happens when a debt is paid?", "What happens to the Bailiff when I pay?", "What do I get for paying a debt?", "Why should I pay a debt?", "Why pay a debt?", "Is it worth paying a debt?"],
    },
    {
      id: "any-four-pays",
      q: "Does any four of a kind pay my debt?",
      a: `No. In Act 1 it has to be four of that god's own kind: ${his.slice(0, -1).join(", ")} and ${his.at(-1)!}. Four that have paid once don't pay again.`,
      also: [
        "I landed a 720 and the Bailiff is still here", "I did an Ultimate, why do I still owe?", "Which four do I need for the Bailiff?", "I landed four of a kind and still owe", "Which kind does the Bailiff want?", "Why didn't my Ultimate pay the debt?", "I landed four spins. Why is my debt still there?",
        "The gods didn't take my Ultimate", "Why didn't my 720 pay the debt?", "Why didn't my landing pay the debt?", "Why is my debt not paid?",
      ],
    },
    {
      id: "debt-into-the-next-act",
      q: "What if I haven't paid my debt when the act ends?",
      a: `You still owe it, and the next act asks more. In Act 2 it's four of his kind and one of each other kind, from Act 3 on four of every kind. His Bailiff grows too: ${bailiff(1)} health in Act 1, ${bailiff(2)} in Act 2.`,
      also: ["Is my debt gone in Act 2?", "Does the debt get harder later?", "Do I have to pay before the boss?", "Do debts carry over to the next act?", "Does a debt go away?", "What does a debt cost in Act 2?", "What happens to a debt from Act 1 when I get to Act 2?", "Is a debt harder to pay later?", "Do I take my debts into the next act?"],
    },
    {
      id: "two-debts-one-landing",
      q: "Can one landing pay two debts?",
      a: `Yes. Each debt needs a feat of its own, and no symbol counts for two of them. In Act 1, four spins and four hand tricks pay ${gods.spin.name} and ${gods.hands.name} at once.`,
      also: ["If I owe two gods can I pay both at once?", "I landed the feat, why is one debt still there?"],
    },
  ],
  "t:hat-trick": [
    {
      id: "second-hat-trick",
      q: "I landed three kinds again. Why is my debt still there?",
      a: "A Hat Trick pays one debt and no more, and yours already has. In Act 1 four of that god's kind still pays this one. From Act 2 on the gods ask for more.",
      also: ["The Hat Trick didn't pay my debt", "Why did a flip and two other kinds not work this time?", "Can I pay two debts the same way?", "Does a Hat Trick work twice?", "Why didn't my three kinds pay?", "Can I pay two debts with Hat Tricks?", "I did a Hat Trick and nothing got paid", "Does a Hat Trick still pay in Act 2?"],
    },
  ],
  "t:bailiff": [
    {
      id: "knock-a-bailiff-out",
      q: "Is the debt paid if I knock the Bailiff out?",
      a: "No. He's gone for that fight and back in the next. Only the feat pays him, and it does so even with him knocked out.",
      also: [
        "Does killing the Bailiff pay the debt?", "Does knocking out a Bailiff pay the debt?", "What happens if I kill the Bailiff?", "What happens if I knock out a Bailiff?", "What happens when I beat a Bailiff?", "Can I kill the Bailiff?", "Can I just kill the Bailiff?", "Why did the Bailiff come back?", "Why does the Bailiff keep coming back?", "Why is there a Bailiff in every fight?", "Should I kill the Bailiff?",
        "The Bailiff is back again, didn't I kill him?", "The Bailiff is back again", "The Bailiff came back", "Why is the Bailiff back?", "I killed the Bailiff, why is he back?", "Didn't I kill the Bailiff?", "Can I kill the Bailiff for good?", "How do I make the Bailiff go away?",
      ],
    },
    {
      id: "land-on-anybody",
      q: "Do I have to land on the Bailiff to pay him?",
      a: "No. Land what the gods ask on anybody. It pays in the landing that wins the fight too, and with his Bailiff knocked out or not in yet.",
      also: ["Who do I land on to pay a debt?", "Does it matter who I land on for the debt?", "Do I have to hit the Bailiff to pay the debt?"],
    },
    {
      id: "two-bailiffs",
      q: "Do all my Bailiffs come at once?",
      a: `No. As a fight starts, ${numberWord(d.bailiff.door[0])} stands there in Act 1, ${numberWord(d.bailiff.door[1])} in Act 2, ${numberWord(d.bailiff.door[2])} in Act 3 and ${numberWord(d.bailiff.door[3])} in the last fight, the oldest debts first. One more walks in each turn.`,
      also: ["Do the Bailiffs all come at once?", "Do all the Bailiffs come at once?", "How many Bailiffs come?", "How many Bailiffs come to a fight?", "Which Bailiff comes first?", "What happens if I owe two debts?", "What happens if I have two debts?", "Why did another Bailiff walk in?"],
    },
    {
      id: "bailiff-and-winning",
      q: "Do I have to knock out the Bailiff to win the fight?",
      a: "Yes, or pay him: then he leaves. While he stands the fight goes on, but a boss's fight is over when the boss falls.",
      also: ["Everybody is down, why is the fight not over?", "Why does the fight go on?", "Does the fight go on when only the Bailiff is left?"],
    },
    {
      id: "bailiff-starts-small",
      q: "Does the Bailiff's hit start small again in the next fight?",
      a: `Yes. In every fight he waits out turn 1 and starts over. His hit doubles each turn he stands, up to ${most[0]} in the first two acts and ${most[1]} in the last two.`,
      also: ["How big can his hit get?", "Does he ever stop doubling?", "What is the most a Bailiff hits for?", "Is there a limit to the Bailiff's hit?"],
    },
    {
      id: "bailiff-hits-harder",
      q: "Why does the Bailiff hit harder every turn?",
      a: "His hit doubles each turn he stands. Knock him out and he's gone until the next fight. Pay the debt and he's gone for good.",
      also: ["Why did the Bailiff's hit double?", "Why does the Bailiff hit so hard?", "Why does the Bailiff's hit go up?", "Why did the Bailiff hit me for so much?", "The Bailiff hits twice as hard now, why?", "What does the Bailiff do?", "What does the Carver's Bailiff do?", "What does the Scab's Bailiff do?", "What does the Catch's Bailiff do?", "What does the Kick's Bailiff do?"],
    },
  ],
};

/** The words a player brings for a page before the game's own, by the page's id; the pages of `PAGES` hold their own. */
export const ASKS: Readonly<Record<string, readonly string[]>> = {
  "t:line": ["combo", "combos", "chain"],
  "t:block": ["shield", "shields", "armor", "armour"],
  "t:health": ["hp", "life", "hit points", "hitpoints"],
  "t:coin": ["money", "gold", "coins", "cash"],
  "t:ride": ["end my turn", "ending my turn", "end turn"],
  "t:hard-fight": ["elite", "elites"],
  "t:shop": ["store", "merchant"],
  "t:rest": ["campfire"],
  "t:stash": ["treasure", "chest"],
  "t:style": ["power", "powers"],
  "t:energy": ["mana"],
  "t:blessing": ["gift", "gifts", "boon", "boons"],
  "t:bailiff": ["debt collector"],
  "t:god-trick": ["finisher"],
  "t:pocket": ["retain"],
  "u:line.mix": ["multiplier"],
  // He rides in it, and it is him she has met.
  "e:pay_wagon": ((name) => [name, ...name.split(" ")])(story.cast.find((c) => c.id === "boss-1")!.name),
};
