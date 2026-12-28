// The questions a player asks of Delve! that a page's lines leave to be worked out, how two mechanics meet most of all,
// each with its answer in a line or two (packages/wiki/src/registry.ts `Question`). They stand on the page that answers
// them, the likeliest first, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other
// words at once. A page is a term's (`t:`), a card's (`c:`), a keepsake's (`r:`), a foe's (`e:`), or a rule's or a stop's (`u:`).
//
// - Every answer is played: test/questions/*.ts hold a proof for each id here, fights of the pack's own rules and cards
//   through the real `step`, and test/wiki-questions.test.ts fails for a question with none. Change an answer and its
//   proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - Every number in an answer is read from the pack, a card's at the level a run starts at.
// - `also` are other ways to say the question, dictated and misspelled ones among them. Nothing shows them. One that asks
//   for a yes or a no wants the same one as `q`, since the answer opens with it.
//
// The questions the owner asked (docs/yard/BRIEF.md 5.50, 2026-12-18) are `give-cracks` ("how do I
// give a foe cracks?", LN452), `how-many-lights` ("how many lights do you have going at any given turn", LN444) and
// `fires-twice-on-the-face` (LN447).

import { DEALS_OFFERED, RULE_FACTORS, drawnBossesOf, starterTier } from "../../../packages/core/src/index.ts";
import { healsBetween } from "../../../packages/wiki/src/heals.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import { KING, MINERS_PICK } from "../content/act3/foes.ts";
import type { FoeKey } from "../content/foes.ts";
import { ENEMIES, foeId } from "../content/foes.ts";
import { ELITE_BOSS_HP, onHardToo } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { shareWords } from "../content/statuses.ts";
import { SHOCK } from "../mechanics/course/foes/eel.ts";
import { ruleOf } from "../mechanics/course/foes/index.ts";
import { SPLITS } from "../mechanics/course/foes/stone.ts";
import { TIMES, blastOf } from "../mechanics/course/foes/toad.ts";
import { KEEP } from "../mechanics/course/keepsakes.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS } from "../mechanics/course/kinds.ts";
import { rise } from "../mechanics/course/ops/counts.ts";
import { driveHits } from "../mechanics/course/standing.ts";
import { amountAt, digAt } from "../mechanics/course/tiers.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { numberWord, oreRaises, timesWord } from "../mechanics/course/words.ts";
import { wakingWords } from "../mechanics/noise/index.ts";
import { noiseNumber, noiseTuning } from "../mechanics/noise/tuning.ts";
import type { CourseCardData, CourseFoeData, CourseOp, Size, WallData, Whole } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { BOSS_KEEPSAKES, listed, said } from "./run.ts";

const t = courseTuning(game);
const n = noiseTuning(game);
const ECO = game.content.economy;
const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth"];

// ---- the cards' numbers ------------------------------------------------------------------------------------------------

/** The level a card starts at, and the level all the cards' numbers below are read at. */
const LEVEL = starterTier(game);
const card = (k: KindKey): string => KINDS[k].name;
const data = (k: KindKey): CourseCardData => KINDS[k].course;

type Op<K extends CourseOp["op"]> = Extract<CourseOp, { readonly op: K }>;
/** What a card does of one kind. One it no longer does stops the wiki here, so no answer goes on saying its number. */
function opOf<K extends CourseOp["op"]>(k: KindKey, op: K): Op<K> {
  const found = [...data(k).ops, ...(data(k).onBuild ?? [])].find((o): o is Op<K> => o.op === op);
  if (found === undefined) throw new Error(`wiki/questions.ts: ${card(k)} has no "${op}" any more`);
  return found;
}
/** A number of a card, at `level` where another card lifts it. */
const at = (x: Size | Whole, level = LEVEL): number => amountAt(t, x, level, LEVEL);
const wallOf = (k: KindKey): WallData => {
  const { wall } = data(k);
  if (wall === undefined) throw new Error(`wiki/questions.ts: ${card(k)} is no wall any more`);
  return wall;
};

/** What a Pick hits for as it starts and a level higher. */
export const PICK: readonly [number, number] = [at(opOf("pick", "hit").size), at(opOf("pick", "hit").size, LEVEL + 1)];
/** What a Pick hits for right after a Step Up. */
export const STEPPED = at(opOf("pick", "hit").size, LEVEL + at(opOf("shim", "tier").n));
const MATTOCK = at(opOf("mattock", "hit").size);
/** What a Mattock digs. */
export const DIGS = data("mattock").digs! * digAt(t, LEVEL);
/** The starting deck's wall: the health it stands with and gains each turn, and both just after a Step Up. */
export const WALL = { health: at(wallOf("wall").health), gains: at(wallOf("wall").mend) };
const SHIMMED = LEVEL + at(opOf("shim", "tier").n);
const AFTER_SHIM = { health: at(wallOf("wall").health, SHIMMED), gains: at(wallOf("wall").mend, SHIMMED) };
/** The hits of Drive Home with this many Cairns standing. */
export const driven = (cairns: number): number => 1 + rise(cairns);
const TAILINGS = at(wallOf("tailings").healthPer!.per);
if (opOf("scoring", "statusByNext").stacks !== "dealt") throw new Error("wiki/questions.ts: Starter Crack gives a set number of Cracks now");
const HALF_AGAIN = shareWords(RULE_FACTORS.exposed / 10000 - 1);
const LESS = shareWords(1 - RULE_FACTORS.shaken / 10000);

/** What of each blow comes from behind her on Hard. */
const HALF = shareWords(t.behindPart[1]!);
/** What the boss of Act 2 gives back on Hard of the health she is missing. */
const INTO_THREE = shareWords(healsBetween(game).find((x) => x.into === 3)!.share.hard / 10000);
/** A count that opens an answer. */
const count = (k: number): string => said(k).replace(/^./, (x) => x.toUpperCase());

// ---- the foes' ---------------------------------------------------------------------------------------------------------

const foe = (k: FoeKey) => ENEMIES.find((e) => e.id === foeId(k))!;
/** What a Starving Wolf snaps back for. */
export const SNAP = (foe("wolf").mech![COURSE] as unknown as CourseFoeData).snaps!;
/** What each ore on a Digger's back adds to each of its hits, from its own rule. */
export const HEAVIER = Number(/hits (\d+) harder/.exec(ruleOf(foeId("noonman"))[0]!)![1]);
/** The Great Tor's blow past walls: how hard, and how often. */
const HAIL = ((): { readonly amount: number; readonly times: number } => {
  const op = foe("tor").pattern.actions.find((a) => a.name === "Hail")!.effect.find((x) => x.op === "attack");
  if (op?.op !== "attack" || typeof op.amount !== "number" || typeof op.times !== "number") throw new Error("wiki/questions.ts: the Great Tor's Hail strikes nobody");
  return { amount: op.amount, times: op.times };
})();
/** The blocks in the caves, where the toad's gas has nowhere left to go. */
const CAVES = t.lengths[1]!;
/** What Hard gives a boss and a Hard fight's foes, in percent of their health. */
export const TOUGHER = ELITE_BOSS_HP / 100 - 100;
/** The bosses a run draws one of, act by act. */
const BOSSES = game.content.acts.map((a) => drawnBossesOf(a).length);

// ---- ore and noise -----------------------------------------------------------------------------------------------------

/** The noise that wakes what sleeps by the seam, act by act. */
export const WAKES = n.wakesAt.map((k) => k * n.mark);
const PLAIN = t.plainOre.map((ore, a) => `${ore}${a === 0 ? " ore" : ""} in Act ${a + 1}`);
/** The turn an Ever-Lit Stone alone wakes what sleeps in Act 1. */
const EVERLIT_WAKES = Math.ceil((WAKES[0]! * n.unit) / (KEEP.everlit.rings * n.ring));

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- the row and what stands on it ----------------------------------------------------------------------------------
  "t:work": [
    {
      id: "unlaid-cards",
      q: "What happens to the cards I don't lay?",
      a: `They go to your discard pile as the turn ends, and you draw a new hand. When the draw pile is empty, the discard pile is shuffled and you draw from it again. ${card("aside")} or Deep Pocket keeps cards in your hand for the next turn.`,
      also: [
        "What happens to my hand at the end of the turn?",
        "What do I do with cards I don't use?",
        "Where do cards go that I don't lay?",
        "When does my deck shuffle?",
        "How do I keep a card for the next turn?",
        "What happens when my draw pile is empty?",
      ],
    },
    {
      id: "undo-how-far",
      q: "How far back can I undo?",
      a: "On Regular to where the fight began, over whole turns, and between fights to where you came to this stop. On Hard to your last Work, and between fights to where you came to this stop, but a choice there that showed you something new stands.",
      also: ["Can I undo after I press Work?", "Can I take back a turn?", "How far back does undo go?", "Why can't I press Undo?", "Is undo different on Hard?", "Do I get fewer undos on Hard?", "How many undos do I have?", "Does undo run out?"],
    },
    {
      id: "after-the-last-foe",
      q: "Does my Pick still dig if a card before it wins the fight?",
      a: `No. The Work stops as the last foe falls, and no card to the right of that blow activates. That ${card("pick")} digs no ore.`,
      also: ["Do the rest of my cards activate after the last foe dies?", "Do I get the ore if the fight ends before my Pick?", "Do cards after the killing blow still work?"],
    },
    {
      id: "new-foe-mid-work",
      q: "If a new foe comes in during my Work, do my other cards hit it?",
      a: "Yes, if it steps in as the last foe falls: the cards further right activate and hit it. What your noise wakes comes in only as the Work ends, so nothing in that row hits it.",
      also: ["I killed the last one and another came, does the rest of my row hit it?", "Does my row go on into the next wave?", "Do my cards still go off when a new wave comes in?"],
    },
  ],
  "t:activate": [
    {
      id: "card-order",
      q: "Does the order of my cards matter?",
      a: `Yes. They activate from left to right, and most cards that make others stronger do it for those to their right. A ${card("pick")} right after a ${card("shim")} hits for ${STEPPED}, and one before it for ${PICK[0]}.`,
      also: [
        "Does it matter which block I lay a card on?",
        "Does the order I lay my cards in change anything?",
        "Do my cards go from left to right?",
        "Does it matter which card is first?",
      ],
    },
  ],
  "t:block": [
    {
      id: "how-many-blocks",
      q: "How many blocks do I have?",
      a: `${count(t.lengths[0]!)} in Act 1, ${said(t.lengths[1]!)} in Act 2 and ${said(t.lengths[2]!)} in Act 3. In a fight ${card("prop")} and ${card("foot")} each give you one more. Stone Annex, a keepsake, gives you ${said(KEEP.annex.blocks)} more in every fight.`,
      also: ["How do I get more blocks?", "How many cards can I lay in a turn?", "How many cards can I play each turn?", "What gives me another block?", "How do I make the row longer?"],
    },
    {
      id: "move-laid",
      q: "Can I move a card after I have laid it?",
      a: "Yes, until you press Work. Drag it to another block or back to your hand. With a mouse you can also click it, and click again where you want it. A tap on it takes it back to your hand.",
      also: ["Can I take a card back from a block?", "Can I take back a card I laid?", "Can I change where a card lies?", "Can I put a laid card back in my hand?"],
    },
  ],
  "t:next": [
    {
      id: "next-over-a-gap",
      q: "Does the next card still gain if I leave an empty block between?",
      a: `No. The next card is whatever lies on the very next block. With nothing on that block, a ${card("shim")} or a ${card("chisel")} lifts nothing.`,
      also: ["Does Step Up work over an empty block?", "Does Chisel lift a card two blocks away?", "Can the next card be further to the right?", "Is the next card the next one I laid?"],
    },
  ],
  "t:width": [
    {
      id: "mattock-no-room",
      q: "Why can't I lay my Mattock when I have two free blocks?",
      a: "A Mattock takes two blocks that touch. If something stands or lies between your free blocks, it has no room and goes back to your hand.",
      also: ["The Mattock doesn't fit", "Why does my wide card jump back to my hand?", "Can a two block card go around a wall?", "Why won't my two block card stay on the blocks?"],
    },
  ],
  "t:level": [
    {
      id: "plus-on-a-card",
      q: "What does the + behind a card's name mean?",
      a: `Each + is one level more, and the card's numbers grow with it: a ${card("pick")} hits for ${PICK[0]}, a ${card("pick")}+ for ${PICK[1]}. The forge adds a + for ore after a fight, and a night at a Rest can add one for none.`,
      also: [
        "What does the + on a card mean?",
        "What does the plus on a card mean?",
        "What does ++ mean?",
        "What is a Pick+?",
      ],
    },
    {
      id: "number-on-the-block",
      q: "Why does my Pick show a bigger number on the block than in my hand?",
      a: `On the block it shows what it will do there, with the levels that cards to its left give it. A Pick that says ${PICK[0]} in your hand hits for ${PICK[1]} to the right of a Cairn.`,
      also: ["Why does my Pick hit for so much?", "Why did the number on my card change when I laid it?", "Which number is right, the one in my hand or on the block?", "Why is my card stronger on the board?"],
    },
    {
      id: "wall-keeps-its-health",
      q: "Does a wall keep the health it got from a Step Up?",
      a: `Yes. The level lasts one turn, but the health it built stays until a foe takes it. A ${card("wall")} laid after a ${card("shim")} stands with ${AFTER_SHIM.health} instead of ${WALL.health}, and from the next turn on it gains its usual ${WALL.gains}.`,
      also: ["Does my wall stay stronger after the level is gone?", "Does my wall keep its bigger health when the Cairn is gone?", "Is the extra wall health still there next turn?"],
    },
  ],
  "t:stands": [
    {
      id: "stands-next-fight",
      q: "Do my walls and Cairns stay for the next fight?",
      a: "No. Every fight starts with empty blocks. The cards are not lost: they are all back in your deck.",
      also: ["Do I start the next fight with my walls up?", "Do I lose the cards that stand on my blocks?", "Does my Cairn carry over to the next fight?"],
    },
    {
      id: "leaves-its-block",
      q: "When does a card that stays on its block leave it?",
      a: "When the fight ends. Before that only if it is a wall that breaks, a card or a foe throws it down, or you lay a card over it. You can lay over it only when no block is free.",
      also: [
        "How do I get rid of a card that stays on its block?",
        "How do I free a block?",
        "How do I remove a Cairn?",
        "Can I lay a card over a Cairn?",
        "Can I replace a wall with another card?",
        "How long does a card stay on its block?",
        "Does a card on a block ever go away?",
        "Can I take a card back off a block?",
      ],
    },
  ],
  "t:last-block": [
    {
      id: "fires-twice-on-the-face",
      q: "What if a card activates twice and the first time empties the seam?",
      a: "The second time is not lost. With no ore left to dig, the card does the rest of its words: a Pick digs, then hits.",
      also: [
        "What happens to the second time when the seam runs out?",
        "If the first time mines the ore out, does it activate again?",
        "Is Once More wasted on a card that digs?",
        "Do I lose the second time if the ore is gone?",
        "What does a Pick do when the ore runs out?",
      ],
    },
  ],
  "t:tool": [
    {
      id: "edge-on-the-face",
      q: "Does a tool on the last block still hit?",
      a: "No, not if it digs: it takes ore in place of its hit. A tool that does not dig, such as a Chisel, hits from there as from any block, and so does one whose level is too low for the seam.",
      also: [
        "Does a Pick hit when it digs?",
        "Can a Pick dig and hit at the same time?",
        "What does a tool do on the last block?",
        "What happens if I put a Mattock on the last block?",
        "Why did my Pick not hit anything?",
      ],
    },
    {
      id: "drive-is-no-tool",
      q: "Is Drive Home a tool?",
      a: `No. ${card("drive")}, ${card("landslide")} and ${card("topple")} hit, but they are no tools. ${card("temper")} and ${card("bar")} give them nothing, and the ${card("anvil")} does not take them.`,
      also: ["Does Temper lift Drive Home?", "Does Rock Breaker work with Drive Home?", "Is every card that hits a tool?", "Can I lay Landslide on the Anvil?"],
    },
    {
      id: "two-tempers",
      q: "Do two Tempers add up?",
      a: "Yes. A tool to the right of both gains the levels of both. In each Work, each one that lifts a tool rings.",
      also: [
        "Do Tempers stack?",
        "Does Temper stack?",
        "Is a second Temper worth it?",
        "Does a second Temper do anything?",
        "Can I use two Tempers at once?",
        "What happens if I have two Tempers?",
      ],
    },
    {
      id: "honed-twice",
      q: "Does a honed card that activates twice gain two levels?",
      a: "Yes. It gains one after each time it activates, so the second is already a level higher, and it keeps both for the rest of the fight. A second Hone on it gives it two each time.",
      also: [
        "How does Hone work with Once More?",
        "Does Hone stack?",
        "Does Hone last the whole fight?",
        "Can I hone a card twice?",
        "Does a honed Cairn keep getting better?",
      ],
    },
  ],
  "t:cairn": [
    {
      id: "cairn-left",
      q: "Does a Cairn lift what stands to its left?",
      a: "No. It lifts only what is to its right, a wall that already stands there too. Build it on a block to the left of what you want lifted.",
      also: [
        "Does a Cairn lift cards on its left?",
        "Does a Cairn work both ways?",
        "Does a Karen lift what is to the left?",
        "Where should I put a Cairn?",
        "Where do I build a Cairn?",
        "What does a Cairn lift?",
        "Which way does a Cairn lift?",
        "Why did my Cairn not lift anything?",
      ],
    },
    {
      id: "lifted-cairn",
      q: "Does a Cairn that was lifted lift more?",
      a: "No. The levels a card gives go by its own level, never by one it was given, so its words always say what it gives. Raise the Cairn at the forge and it gives the next card more. A lifted card hits, guards, heals, cracks and digs for more, but it lifts no more.",
      also: [
        "Does lifting a Cairn make it lift more?",
        "Does a Once More after a Cairn give more levels?",
        "Does a lifted Step Up give more?",
        "Does lifting a lifter help?",
      ],
    },
  ],
  "u:course.found-draw": [
    {
      id: "see-deck",
      q: "How do I see my deck?",
      a: "Press the deck in the corner, or D, and you see every card you own. In a fight, press the draw pile or the discard pile to see the cards in it.",
      also: ["Where is my discard pile?", "Which cards do I have?", "How do I look at my cards?", "What is left in my draw pile?", "How many cards are in my deck?"],
    },
    {
      id: "more-cards-a-turn",
      q: "Why do I draw more cards than before?",
      a: `Because you have found more cards. You draw one more each turn for every ${said(t.drawPerFound)} different cards you took on the way, the first morning's among them. Two of the same card count once, and the cards you started with don't count.`,
      also: ["How many cards do I draw each turn?", "Why do I have seven cards now?", "How do I get a bigger hand?", "Why is my hand bigger?"],
    },
  ],

  // ---- hits, walls and Guard ------------------------------------------------------------------------------------------
  "t:front-foe": [
    {
      id: "choose-foe",
      q: "Can I choose which foe I hit?",
      a: "No. A card hits the front foe unless it says otherwise. A Chisel hits the last foe, and a Sledgehammer hits every foe.",
      also: ["Can I aim my Pick?", "Can I target the foe at the back with any card?", "How do I target the one at the back?", "Which foe do my cards hit?"],
    },
    {
      id: "hit-too-much",
      q: "Does damage left over go to the next foe?",
      a: "No. What a hit does past the health a foe has left is lost, and the next foe takes nothing. Only a Crowbar sends the rest on, twice as hard, and with a Long Handle every hit does, as hard as it is.",
      also: ["Does overkill carry over?", "I hit the wolf for way too much, where did the rest go?", "Does extra damage pass on?", "Does a big hit go through to the foe behind?"],
    },
  ],
  "t:guard": [
    {
      id: "stops-a-hit",
      q: "What stops a hit?",
      a: "Your Guard takes it first, then the wall nearest the foes, and only what is left hits you. A hit that reaches goes past your walls.",
      also: ["How do I stop a hit?", "How do I block?", "How do I defend?", "How do I stop damage?", "How do I not lose health?", "How do I protect myself?", "What takes a hit first?"],
    },
    {
      id: "guard-next-turn",
      q: "Does my Guard stay for the next turn?",
      a: "No. What is left of it is gone as your next turn starts. With a Standing Stone on your blocks you keep half, and with a Tortoise all of it.",
      also: ["Does my Block stay?", "Do I keep Guard I didn't use?", "Does Guard add up from turn to turn?", "Can I save up Guard?"],
    },
    {
      id: "guard-reach",
      q: "Does Guard stop a hit that reaches past my walls?",
      a: "Yes. Reach passes only your walls. Get Behind the Wall or a Gatepost has your walls meet it.",
      also: [
        "Does my Guard work against reach?",
        "Can I block a hit that reaches?",
        "What stops a hit that goes past my walls?",
        "How do I stop reach?",
        "Why did a hit go through my Guard and my walls?",
        "Does Guard stop attacks past the wall?",
      ],
    },
  ],
  "t:wall": [
    {
      id: "wall-any-block",
      q: "Does a wall only stop hits on its own block?",
      a: "No. A wall on any block meets a foe's hit, the wall nearest the foes first. Only a few foes strike a marked block, as a Fieldstone does with its Roll, and there the wall has to stand on that block.",
      also: ["Do I need a wall on every block?", "Does it matter which block my wall is on?", "Do I have to put the wall in front of the foe?"],
    },
    {
      id: "wall-breaks",
      q: "Does a wall that breaks stop the whole hit?",
      a: "No. It takes what its health can, and the rest goes on to your next wall, then to Wren. A battering hit uses up a wall's health twice as fast, so more of it goes on.",
      also: [
        "Is the rest of the hit lost when a wall breaks?",
        "What happens to the extra damage when a wall falls?",
        "Where does the rest of a hit go when a wall falls?",
        "Why did I get hurt behind a wall?",
        "Does a wall stop a big hit?",
        "What happens when a hit is bigger than my wall?",
      ],
    },
    {
      id: "wall-first-gain",
      q: "Does a wall gain health on the turn I lay it?",
      a: `No. This turn a Drystone Wall meets the foes with its ${WALL.health}. It gains its first ${WALL.gains} in your next Work, before they hit again.`,
      also: ["When does the +5 on my wall come?", "Why does my new wall not have 15?", "Does a wall start with the plus already on it?", "Does a wall grow right away?"],
    },
    {
      id: "wall-again",
      q: "Does a wall that falls keep the health it gained?",
      a: "No. Laid again, it stands with only the health its card says. A wall that stands up again loses it too, and has only what it gains as it next activates. Rebuild gives the card back a level higher, not its health.",
      also: [
        "Does a broken wall come back with its health?",
        "What happens to the health my wall gained when it breaks?",
        "If I lay a broken wall again is it as strong as before?",
        "Does a wall remember its health?",
        "How much health does a wall have when it stands again?",
      ],
    },
    {
      id: "two-folds",
      q: "Do two Ring Walls add up?",
      a: "Yes. Each card you lay just left of a wall adds what both Ring Walls give to its health; just right, that wall hits for as much. Both ring. Each counts the other as one of your other walls, and never itself.",
      also: [
        "Does Ring Wall stack?",
        "Do Ring Walls stack?",
        "Which walls does Ring Wall count?",
        "Is a second Ring Wall worth it?",
        "Does a Ring Wall count another Ring Wall?",
      ],
    },
  ],
  "t:snap": [
    {
      id: "snap-wall-where",
      q: "Does my wall have to be left of my hits to stop a snap?",
      a: "Yes, if you lay it this turn: it stands only once the Work comes to its block. A wall from an earlier turn stops the snap from any block. Only the Den Mother snaps past walls.",
      also: ["I laid a wall and the wolf still bit me", "Does it matter where my wall is when I hit a wolf?", "Why did it snap when I had a wall?", "Where do I put the wall, before or after my Pick?", "Does it matter which side my wall is on when I hit a foe that snaps?", "Where do I put the wall so it doesn't snap at me?", "Does the wall have to be left of my hits?"],
    },
    {
      id: "snap-once-a-hit",
      q: "Does a wolf snap back at every hit of one card?",
      a: "Yes. It snaps once for each hit it lives through, so when Drive Home hits it 4 times, it snaps at you 4 times. With a wall standing it doesn't snap at all.",
      also: ["If my card hits twice, do I get bitten twice?", "Does Drive Home get me bitten four times?", "Does a Hammer make a wolf snap twice?", "If my card hits many times, does the wolf snap each time?", "How often does it snap back, once a card or once a hit?", "Do I get hurt for every hit of my card?"],
    },
    {
      id: "cracks-snap",
      q: "Does a foe snap at me when I give it Cracks?",
      a: "No. Only a hit makes it snap, and Cracks are no hit, not when you give them and not when they take its health. With no wall standing, they hurt it safely.",
      also: [
        "Do Cracks make a foe snap?",
        "Do Cracks trigger the snap?",
        "Will it snap back if I use Cracks?",
        "Does it hit me back when Cracks hurt it?",
        "How do I hurt a foe that snaps without a wall?",
        "What does a snap do to Cracks?",
      ],
    },
  ],
  "t:from-behind": [
    {
      id: "behind-stops",
      q: "What stops a blow from behind?",
      a: "Your Guard. It meets the part from behind first, so any card that gives Guard answers it, Behind the Cairns too. A wall takes only the front part. Get Behind the Wall has your walls meet all of it for a turn.",
      also: [
        "How do I stop hits from behind?",
        "Why do I lose health behind a full wall on Hard?",
        "Why did my wall not stop the whole hit?",
        "Does a wall stop hits from behind?",
        "Does Guard stop hits from behind?",
        "What is the hole behind me?",
        "Does Behind the Cairns help against the hole?",
      ],
    },
  ],
  "t:rise": [
    {
      id: "rise-on-walls",
      q: "Do my walls hit harder with Rise?",
      a: `Yes. Your wall's hit is your hit, so each point of Rise adds 1 to it. The same goes for ${card("buttress")}, and for a wall that ${card("topple")} or ${card("rebuild")} throws.`,
      also: ["Does Rise count when a Turf Wall hits?", "Does Spit on Your Hands work for walls?", "Do Heavy Gloves help my walls hit?"],
    },
  ],
  "t:cracks": [
    {
      id: "give-cracks",
      q: "How do I give a foe Cracks?",
      a: "Lay a card that says it gives Cracks, such as Wedge. One that only adds to a foe's Cracks does nothing to a foe with none.",
      also: [
        "How do I put Cracks on an enemy?",
        "How do I get Cracks on a monster?",
        "How do I start Cracks?",
        "How do I crack a foe?",
        "What cards give Cracks?",
        "Which cards put on Cracks?",
        "Why did my card not give any Cracks?",
      ],
    },
    {
      id: "cracks-before-it-acts",
      q: "Do Cracks hurt a foe on the turn I give them?",
      a: "Yes. A foe loses health to its Cracks as its turn starts, before it acts. One that falls to them strikes nobody.",
      also: ["Do Cracks work right away?", "Can Cracks kill a foe before it hits me?", "Do Cracks hit the same turn?", "Does a foe die from Cracks before it attacks?"],
    },
    {
      id: "cracks-and-rise",
      q: "Do Cracks hurt more when I have Rise?",
      a: "No. Cracks are no hit. The foe loses 1 health for each of them, however much Rise you have and whether or not it is Undermined.",
      also: ["Does Undermined make Cracks do more damage?", "Does Spit on Your Hands work with Cracks?", "Does extra damage count for Cracks?"],
    },
  ],
  "t:exposed": [
    {
      id: "undermined-points",
      q: "Does 3 Undermined hurt a foe more than 1?",
      a: `No. Your hits on the foe do ${HALF_AGAIN} as much again with any number of points, and Blinded takes ${LESS} off its hits with any number too. The more points it has, the longer it lasts: one goes as each turn ends.`,
      also: ["Does Undermined stack?", "Do more points of Undermined add more damage?", "Is 3 Blinded stronger than 1 Blinded?"],
    },
  ],

  // ---- light and the dark ---------------------------------------------------------------------------------------------
  "t:light": [
    {
      id: "how-many-lights",
      q: "How many lights do I have?",
      a: "Look at the lamp by Wren's health, Lights lit: it counts every light standing, beside the blocks too, but not Wren's own lamp. One light already lights every foe, and more help only the cards that count them.",
      also: [
        "How many lights are lit?",
        "How many lights do I have going?",
        "How many lights do you have going at any given turn?",
        "Where do I see my lights?",
        "Do I need more than one light?",
        "Is one light enough?",
        "Does a second light do anything?",
        "Does Wren's lamp count as a light?",
        "Does a light beside the blocks still count?",
      ],
    },
    {
      id: "light-this-turn",
      q: "Does a light help on the turn I lay it?",
      a: "Yes. The foes act after the Work, so they are lit by then: on the meadow a night thing that stood in the dark loses its move, and in the caves none is Ravenous.",
      also: [
        "Does a Lampstone work right away?",
        "Does a light work the same turn?",
        "Can I still lay a light this turn to see them?",
        "Does a light start at once?",
        "When does a light start to work?",
      ],
    },
  ],
  "u:light.fell-shy": [
    {
      id: "front-not-shy",
      q: "Why did the front wolf still attack after I laid a light?",
      a: "It was not in the dark. On the meadow the front foe stands in the light of your own lamp, and a light you set takes a move only from a night thing in the dark behind it.",
      also: ["My Lampstone did not scare the wolf", "Why did the light do nothing?", "Which foes lose their turn when I lay a light?", "Why did only the back wolf lose its move?"],
    },
  ],
  "t:dark": [
    {
      id: "see-in-the-dark",
      q: "How do I see what a foe in the dark will do?",
      a: "Set a light, such as a Lampstone, and every foe's intent shows from your next turn on. On the meadow the front foe needs none, since it stands in the light of Wren's lamp.",
      also: [
        "What does the question mark over a foe mean?",
        "Why does a foe have a question mark?",
        "How do I see hidden intents?",
        "How do I see what the enemy is going to do?",
        "Why can't I see what a foe will do?",
        "Why is the intent hidden?",
        "Why can't I see their attack?",
        "What does the dark hide?",
        "How do I see in the dark?",
      ],
    },
    {
      id: "hidden-mark",
      q: "Why is there a question mark by my health?",
      a: "A foe in the dark is still going to act this turn. The number before the mark counts every hit you can see, and what stands in the dark may take more. With a light standing you see its move, and the number counts that too.",
      also: ["What does 70 → 61 ? mean?", "I lost more health than the page said", "What does the ? next to my health mean?", "Can I lose more than the number after the arrow?"],
    },
    {
      id: "move-gone",
      q: "I saw its move last turn. Why can't I see it now?",
      a: "Another foe has stepped in front of it. On the meadow your own lamp lights only the front foe, and those behind it hide their moves until you set a light.",
      also: ["Why did the foe's attack disappear?", "Something stepped in front and now I can't see the other one's move", "Why do I only see the first foe's attack?"],
    },
    {
      id: "guard-in-the-dark",
      q: "Does Guard stop a hit out of the dark?",
      a: "Yes. Guard takes it like any other hit, and a wall does too. On the meadow the dark only hides from you what the foe will do.",
      also: ["Can I block a foe I can't see?", "Does a Brace work against a foe in the dark?", "Does Guard work on a hidden attack?"],
    },
    {
      id: "next-move",
      q: "How does a foe choose its next move?",
      a: "Most foes make their moves in a set order and start again, and the rest pick each move at random. Some put in a move of their own at times: their pages say when, and their order runs on under it. Hover over a foe, or hold it, to read its moves, in the dark too. A foe that loses a move goes on to the one after it.",
      also: [
        "How does the enemy decide what to do?",
        "Do foes attack at random?",
        "What will the foe do after this move?",
        "What order do a foe's moves come in?",
        "What is this foe's attack pattern?",
        "Do enemies repeat their moves?",
        "Does a foe always start with the same move?",
        "What happens when a foe loses its next move?",
      ],
    },
  ],

  // ---- ore and noise --------------------------------------------------------------------------------------------------
  "t:dig": [
    {
      id: "lifted-dig",
      q: "Does lifting a card help it dig?",
      a: "Yes. A card digs at the level it activates at, so with a Cairn to its left it digs more ore, and it can dig ore too hard for its own level.",
      also: [
        "Does a Cairn help me dig?",
        "Does a higher level dig more ore?",
        "Do gained levels count for digging?",
        "How do I dig more ore?",
        "How do I dig a seam that is too hard?",
        "Can a level 1 Pick dig a harder seam?",
        "Why won't my Pick dig?",
      ],
    },
    {
      id: "next-card-digs",
      q: "Must the next card be on the last block for a Brace to give more?",
      a: "Yes, unless the card digs from any block, as Strip the Seam does. A Brace gives more only once the card after it has dug ore this Work. A Pick that hits, or finds the seam dug out or too hard, adds nothing.",
      also: [
        "Does the Pick after my Brace have to dig?",
        "What does a Brace give if the Pick only hits?",
        "Does the Brace have to be next to the seam?",
        "Does if the next card digs mean it must be on the last block?",
      ],
    },
  ],
  "u:course.face-covered": [
    {
      id: "wall-on-the-ore",
      q: "Can I dig with a wall on the last block?",
      a: "No. A Pick or a Mattock digs only on the last block, and the wall holds that one until it breaks. Strip the Seam digs from any block. Once no block is free you can lay a Pick over the wall and dig, but then the wall is gone.",
      also: ["My wall is in front of the ore, can I still dig?", "Why can't my Pick dig any more?", "Can I reach the ore behind my wall?", "Can I dig past a wall?"],
    },
  ],
  "t:seam": [
    {
      id: "ore-left-behind",
      q: "What happens to the ore I leave in the seam?",
      a: "You don't get it. A won fight gives you the ore you dug before the last foe fell, and the rest stays in the rock.",
      also: ["Do I get the rest of the ore when I win?", "Is the ore lost if I win too early?", "Do I have to dig all the ore before I win?"],
    },
  ],
  "u:course.stone": [
    {
      id: "laid-on-a-stone",
      q: "Does a card I lay on a stone still work?",
      a: `Yes, if it digs: a ${card("pick")}, ${card("gad")} or a ${card("claimcairn")} breaks the stone and activates. Any other card breaks it and does nothing that turn, and a wall or a ${card("cairn")} does not stand there.`,
      also: ["What happens when I lay a card on a stone?", "How do I get rid of the stones he drops?", "Why did my card do nothing on the stone?", "What happens to a wall I lay on a stone?", "What do I do with the stones on my blocks?", "Does Digging Cairn work on a stone?", "Why was my card wasted on a stone?"],
    },
  ],
  "u:course.plain-pay": [
    {
      id: "ore-without-digging",
      q: "Do I get ore from a fight if I dig none?",
      a: `Yes, from a Fight you choose on the map: ${listed(PLAIN)}, on top of what you dig. The act's first fight, the one on the fourth row, a Hard fight and the boss pay only the ore you dug.`,
      also: ["Why did I get more ore than I dug?", "Where did the extra ore come from?", "Can I raise my cards without digging?", "Does winning a fight give ore?"],
    },
  ],
  "t:ore": [
    {
      id: "burst-this-work",
      q: "Does Burst the Vein count ore I dig in the same Work?",
      a: "Yes, wherever the two cards lie. It hits after the whole row has activated, so it counts what the last card dug from the seam too, and the ore it shakes loose itself. Half the ore of that Work, rounded up, goes up in the blast, and the rest is yours. From earlier Works it counts only ore beyond the seam's own, and leaves you all you had.",
      also: [
        "Does my Pick on the last block feed Burst the Vein?",
        "Where do I lay Burst the Vein, before or after my Pick?",
        "Does Burst the Vein count the ore I just dug?",
        "Can I dig and burst in one Work?",
        "What happens to the ore Burst the Vein counts?",
      ],
    },
  ],
  "t:mark": [
    {
      id: "ore-before-it-wakes",
      q: "How much can I dig before something wakes?",
      a: `What sleeps by the seam wakes ${wakingWords(n)}, and each ore you dig is one noise. Stop an ore short of that and it sleeps on, unless a card of yours makes noise of its own.`,
      also: ["How many ore is safe to dig?", "When does the noise wake the wolf?", "How many digs until something comes?", "How much noise can I make?"],
    },
  ],
  "t:noise": [
    {
      id: "noise-falls",
      q: "Does the noise go down if I stop digging?",
      a: "No. It stays where it is for the fight unless a card that lowers it, such as Hush, takes it down. Even that never takes back a time the dark heard you.",
      also: [
        "How do I lower the noise?",
        "How do I make less noise?",
        "Does noise go away?",
        "Does the noise fall by itself?",
        "Does noise reset each turn?",
        "How do I get rid of noise?",
        "When does the noise go down?",
      ],
    },
    {
      id: "noise-next-fight",
      q: "Does my noise carry over to the next fight?",
      a: "No, each fight starts with none. But it still counts for the act: the more noise you have made, the bigger what wakes in a later fight.",
      also: ["Does the noise stay after a fight?", "Do I start the next fight with the noise I made?"],
    },
    {
      id: "dig-past-the-seam",
      q: "Does digging more than the seam holds make extra noise?",
      a: "No. A card takes only the ore that is left, and only that makes noise. Once the seam is empty, a card that digs hits instead and makes none.",
      also: [
        "Do I make noise when the seam is empty?",
        "Is there noise if there is no ore left?",
        "Does a Pick make noise on an empty seam?",
        "Does a dig past the seam make noise?",
        "Does a Mattock make extra noise if there is only a little ore?",
      ],
    },
    {
      id: "muffled-loose-ore",
      q: "Does a Muffle quiet ore I shake loose?",
      a: "No. It quiets the digs to its right, and ore shaken loose is no dig. Burst the Vein and Struck Lode are heard after a Muffle as they are without one.",
      also: [
        "Does Muffle work on Burst the Vein?",
        "Does Muffle quiet Struck Lode?",
        "Is loose ore quiet after a Muffle?",
        "Can I shake ore loose without noise?",
      ],
    },
  ],
  "t:arrival": [
    {
      id: "stop-what-comes",
      q: "Can I stop what the noise wakes?",
      a: "Yes, before it wakes. Dig less, or lay a Hush in the same Work, so that the noise stays under the last wave by the seam, and it sleeps on. Before each Work its hollow says whether it sleeps, stirs or wakes. Once it is up, a Hush is too late. Brace the Door in that Work puts its first blow off a turn. What the winning Work wakes waits with the act's boss.",
      also: [
        "How do I stop what the noise woke?",
        "How do I stop a new monster coming in?",
        "How do I stop an arrival?",
        "Can I cancel an arrival?",
        "What if I win before it gets here?",
        "Can I keep it asleep?",
        "What does it mean that it stirs?",
        "What are the waves by the seam?",
      ],
    },
    {
      id: "just-in-hits",
      q: "Does a foe that just came in hit me the same turn?",
      a: "No, not if it came in during your Work or as it ended: it sits that turn out. One that comes in as your turn starts hits at the end of that turn, like the others.",
      also: ["Does the woken wolf attack right away?", "Does what my noise wakes hit me at once?", "Do I need Guard on the turn my noise wakes something?"],
    },
    {
      id: "second-one-wakes",
      q: "If I keep digging after the wolf woke, does another one come?",
      a: "No. Your noise wakes only one foe in a fight, unless you carry an Echo Stone, and none where one you woke at an Event already stands. It still counts for the act, so what wakes in a later fight can be bigger.",
      also: ["Can my noise wake two in one fight?", "Does more noise bring more wolves?", "Will another one wake if I dig on?", "If something I woke at an Event is in my next fight, can noise wake another there?", "What does my noise do when one is already up?"],
    },
  ],
  "t:size": [
    {
      id: "woken-bigger",
      q: "Why is the wolf I woke bigger than last time?",
      a: `All the noise you make in an act adds up. For every ${n.actStep} of it, what you wake in a later fight is a size bigger: ${n.hpPerLevel / 100}% more health and ${n.hitPerLevel} more on each hit.`,
      also: ["Why do the things I wake get stronger?", "How big will the next one be?", "Does noise from old fights still count?", "Why was the wolf bigger this time?"],
    },
  ],
  "u:noise.draws-in": [
    {
      id: "wait-behind-walls",
      q: "Can I sit behind my walls and wait as long as I like?",
      a: `No. When ${n.drawsInAfter} turns in a row pass and no foe has fallen or lost a quarter of its health, the dark draws in: every foe hits 1 harder, then 2 more on top, then 4, twice as much each turn. It stops when a foe falls or has lost that much.`,
      also: ["Can I stall?", "What does the dark draws in mean?", "Why do all the foes hit harder every turn now?", "Is it safe to wait behind a big wall?", "Can I take as long as I like in a fight?", "Can I just sit behind my walls?", "Why is every foe hitting harder each turn?"],
    },
  ],

  // ---- the cards ------------------------------------------------------------------------------------------------------
  "c:delve_mattock": [
    {
      id: "mattock-half",
      q: "Does a Mattock dig if only half of it is on the last block?",
      a: `Yes. Laid on the last two blocks it digs its full number, ${DIGS} ore at level 1. Anywhere further left it hits instead.`,
      also: ["Does a wide card reach the ore?", "Where do I lay a two block card to dig?", "Can a Mattock dig from the last two blocks?"],
    },
  ],
  "c:delve_drive": [
    {
      id: "drive-fresh-cairn",
      q: "Does Drive Home count a Cairn I lay this turn?",
      a: `Yes. A Cairn laid to its left already stands when ${card("drive")} activates, so ${card("drive")} hits ${timesWord(driveHits(opOf("drive", "hitStanding"), 1))}. One laid to its right counts from your next turn on.`,
      also: ["Does a Cairn count for Drive Home right away?", "Does Drive Home see the Cairn I just put down?"],
    },
    {
      id: "third-cairn",
      q: "How often does Drive Home hit with three Cairns?",
      a: `${driven(3)} times. Each Cairn adds a hit more than the last one did: the third adds ${driven(3) - driven(2)}, and a fourth would make it ${driven(4)} times.`,
      also: ["Does a third Cairn help Drive Home?", "Do more than two Cairns do anything?", "How many hits is Drive Home with four Cairns?", "Is there a limit to Cairns for Drive Home?"],
    },
    {
      id: "drive-hits-go-on",
      q: "What happens to Drive Home's other hits when the foe dies?",
      a: "They go on to the next foe. Each hit strikes whoever stands in front by then, so none is lost while a foe is left.",
      also: ["Are Drive Home's extra hits wasted if the first enemy falls?", "Do Drive Home's hits go on to the next monster?", "Where do the leftover hits go when the foe is dead?"],
    },
  ],
  "c:delve_lamp": [
    {
      id: "lamp-gone",
      q: "Where did my Lampstone go?",
      a: "It moved beside the blocks, where it stays lit for the rest of the fight. It holds a block only in the Work you lay it in, so that block is free again.",
      also: ["Did my light go out?", "Why is my lamp not on its block any more?", "Why is the block empty after I laid a Lampstone?"],
    },
  ],
  "c:delve_rubble": [
    {
      id: "rubble-stays",
      q: "How do I get rid of the Rubble?",
      a: "Lay it: it takes a block, does nothing, and is gone until the next fight. Clear the Rubble throws out all of it in your hand at once. It never leaves your deck: no stall takes it, and the fire at a Rest won't burn it.",
      also: ["What is Rubble for?", "Can I lay Rubble?", "How do I remove Rubble from my deck?", "Why is Rubble always in my hand?", "Is Rubble gone forever when I throw it out?", "Does Clear the Rubble take the Rubble out of my deck for good?"],
    },
  ],
  "c:delve_temper": [
    {
      id: "temper-next-fight",
      q: "Does Temper start again in the next fight?",
      a: "Yes. What it grew ends with the fight, and in the next one it starts from its first number again. Only a raise at the forge stays.",
      also: ["Does Temper lose its levels after a fight?", "Does Temper go back to the start?", "Do I have to grow Temper again every fight?"],
    },
  ],
  "c:delve_shim": [
    {
      id: "shim-on-what-stands",
      q: "Can I lay a Step Up before a wall that already stands?",
      a: `Yes. What stands on the next block is the next card, however long it has been there. A ${card("wall")} just after a ${card("shim")} gains ${AFTER_SHIM.gains} health that turn, not ${WALL.gains}.`,
      also: ["Does Step Up work on a card that is already on the blocks?", "Can I level up a wall that stands there?", "Is a wall from last turn the next card?", "Can Once More repeat a card that already stands?"],
    },
  ],
  "c:delve_swing": [
    {
      id: "swing-on-what-stays",
      q: "What does Once More do with a Cairn or a wall?",
      a: `The card after ${card("swing")} activates twice that turn: a ${card("cairn")} gives the cards to its right ${2 * at(opOf("cairn", "tier").n)} levels, and a ${card("wall")} stands with ${WALL.health} health and gains ${WALL.gains} at once. A ${card("lamp")} is still one light.`,
      also: ["What happens when a Cairn activates twice?", "What does a wall do when it triggers twice?", "What happens if a lamp activates twice?", "What is the use of Once More before a card that stays?"],
    },
    {
      id: "two-swings",
      q: "What do two Once Mores in a row do?",
      a: "The card after them activates 3 times. The first makes the second activate twice, and each time the second adds one more.",
      also: ["How often does a card activate after two Once Mores?", "Does Once More stack?", "How many times does my card hit with two Once Mores before it?"],
    },
  ],
  "c:delve_doubleshift": [
    {
      id: "double-shift-and-swing",
      q: "How often does a card activate with Double Shift and Once More before it?",
      a: `4 times if ${card("doubleshift")} lies first, since ${card("swing")} then activates twice too. With ${card("swing")} first, 3 times.`,
      also: ["How many times does my card trigger with Double Shift and Once More?", "What happens when Double Shift doubles a Once More?", "How do Double Shift and Once More add up?"],
    },
  ],
  "c:delve_gap": [
    {
      id: "gap-right-after",
      q: "Where do the empty blocks have to be for Leave a Gap?",
      a: "Right after it, before any other card. The first card past them then activates once more for each empty block.",
      also: ["Does Leave a Gap count every empty block?", "Why did Leave a Gap do nothing?", "Can there be a card between Leave a Gap and the empty blocks?"],
    },
  ],
  "c:delve_landslide": [
    {
      id: "landslide-both-sides",
      q: "Does Landslide take the Cairns to its right too?",
      a: `Yes. It counts every Cairn that stands, on either side of it, a ${card("throughstone")} and a ${card("claimcairn")} too, and with Cairn Mortar every wall. They all fall. One you lay to its right in the same turn is not there yet, and stays.`,
      also: ["Does Landslide throw Cairns to its right?", "Does Landslide throw down my Cairn Wall too?", "Does Landslide throw down Digging Cairn?", "Does Landslide count my walls when I carry Cairn Mortar?"],
    },
  ],
  "c:delve_foot": [
    {
      id: "foot-again",
      q: "If Rocking Stone falls and I lay it again, do I get another block?",
      a: "No. Each Rocking Stone brings its block and its card once a fight, the first time you lay it. You keep both when the stone falls.",
      also: ["Do I keep the block when Rocking Stone is gone?", "Does Rocking Stone give a block every time I lay it?", "Can I get more and more blocks with Rocking Stone and Landslide?"],
    },
    {
      id: "foot-sides",
      q: "When is Rocking Stone the middle card?",
      a: "With as many cards on its left as on its right. Every card you lay and everything that stands counts as one, however wide it is, and empty blocks count for nothing. With nothing on either side it is the middle card too, and hits.",
      also: ["Which cards does Rocking Stone count on its left and right?", "Do walls and Cairns count for Rocking Stone?", "Does a wide card count twice for Rocking Stone?", "Does Rocking Stone hit when it stands alone?"],
    },
  ],
  "c:delve_counting": [
    {
      id: "counting-block",
      q: "Where do I put Counting Stones?",
      a: `On any block but ${opOf("counting", "blockTimes").block}. What lies on block ${opOf("counting", "blockTimes").block} activates ${timesWord(at(opOf("counting", "blockTimes").times))}, a card you lay there or a thing that stands there, whether the stones are left or right of it. Raised once, they lift it a level as well. With two Counting Stones it activates ${timesWord(2 * at(opOf("counting", "blockTimes").times) - 1)}.`,
      also: ["Does Counting Stones have to be left of block 4?", "Does Counting Stones work on a wall?", "What if Counting Stones stands on block 4?", "Do two Counting Stones add up?"],
    },
  ],
  "c:delve_mirror": [
    {
      id: "two-mirrors",
      q: "What do two Mirror Stones do?",
      a: "Every light counts 4 times: the first Mirror Stone makes it 2, and the second doubles that.",
      also: ["Do Mirror Stones stack?", "How much does a light count with two Mirror Stones?", "What does a second Mirror Stone do?"],
    },
  ],
  "c:delve_lightroom": [
    {
      id: "lightroom-beside-next",
      q: "Which card is next to Light the Room once it stands beside the blocks?",
      a: `The one on block 1. ${card("lightroom")} activates beside the blocks before any card on them, so the first block is next to it.`,
      also: ["What does Light the Room lift after it leaves its blocks?", "Which card gets the level from Light the Room on later turns?", "Where do I put the card I want Light the Room to raise?"],
    },
  ],
  "c:delve_echo": [
    {
      id: "echo-same-turn",
      q: "Does Deep Echo count noise I make in the same turn?",
      a: `No. The dark hears your noise only when the whole Work is done. ${card("echo")} goes by how often it had heard you before this turn.`,
      also: ["Can I make noise and use Deep Echo in one turn?", "Does digging before Deep Echo make it work?", "Does the dark hear me before Deep Echo activates?"],
    },
  ],
  "c:delve_noon": [
    {
      id: "hand-takes-no-levels",
      q: "Do cards that activate from my hand get my Cairn's level?",
      a: `No. A card that activates from your hand lies on no block, so it is to the right of nothing. No ${card("cairn")} or ${card("temper")} lifts it, but your Rise still adds to its hits.`,
      also: ["Does Temper lift the tools that Tool on Tool uses from my hand?", "Does Bright as Day get stronger with a Cairn?"],
    },
  ],
  "c:delve_barrow": [
    {
      id: "barrow-once-a-fight",
      q: "Can Wheelbarrow bring back a card that says Once a fight?",
      a: `No. A card that says Once a fight is gone for the rest of the fight once it activates, and ${card("barrow")} does not bring it back.`,
      also: ["Can I use Crust of Bread again with Wheelbarrow?", "Does Wheelbarrow work on Cave-In?", "Does Wheelbarrow save a once a fight card?"],
    },
  ],
  "c:delve_prop": [
    {
      id: "prop-twice",
      q: "Do I get two blocks if Set a Prop activates twice?",
      a: `Yes. It gives a block and a card each time it activates, so you have ${2 * opOf("prop", "widen").n} more of each from next turn. Once a fight means that it is gone after that turn.`,
      also: ["Does Once More work on Set a Prop?", "Can Set a Prop give two blocks?", "Does a card that says once a fight still activate twice?"],
    },
  ],
  "c:delve_spit": [
    {
      id: "spit-on-the-left",
      q: "Does Spit on Your Hands help the cards to its left?",
      a: `No. By the time it activates, the cards to its left have hit. From then on each of your hits does ${at(opOf("spit", "status").stacks)} more, for the rest of the fight.`,
      also: ["Does Spit on Your Hands work for cards before it this turn?", "Does Spit on Your Hands help all my cards wherever I lay it?"],
    },
  ],
  "c:delve_shatter": [
    {
      id: "shatter-twice",
      q: "Does Shatter hit twice after a Once More?",
      a: "No. The first hit takes all the Cracks off the foe, so the second time it finds none and does nothing.",
      also: ["Is Once More good with Shatter?", "Do I get Shatter's damage two times?", "Does doubling Shatter work?"],
    },
  ],
  "c:delve_lastjob": [
    {
      id: "last-job-on-what",
      q: "Can I lay One Last Job on a wall I lay this turn?",
      a: `No. It goes only on something that stood before this turn. That activates ${said(at(opOf("lastjob", "lastJob").n))} times in the Work, then it is thrown down and goes to your discard pile.`,
      also: ["Can I lay One Last Job on an empty block?", "Can One Last Job go on a card I just laid?", "Does what One Last Job lies on stay?"],
    },
  ],
  "c:delve_heaped": [
    {
      id: "heaped-what",
      q: "What can I lay on a Heaped Cairn?",
      a: "Any card but one whose own words lay it on something else, one each turn. That card does nothing and is gone for the fight. The Cairn counts as one more from that activation on.",
      also: ["Does the card I lay on a Heaped Cairn still activate?", "Do I get the card on a Heaped Cairn back?", "Can I lay two cards on a Heaped Cairn in one turn?", "Which card should go on a Heaped Cairn?"],
    },
  ],
  "c:delve_anvil": [
    {
      id: "anvil-again",
      q: "Can I lay the same tool on the Anvil again?",
      a: "Yes, one tool each turn. It does nothing that turn and is back in your hand the next. The levels add up and stay for the fight.",
      also: ["Do the Anvil's levels add up?", "Does a tool on the Anvil hit?", "How long does a tool from the Anvil stay higher?", "Can a card that is no tool lie on the Anvil?"],
    },
  ],
  "c:delve_capstone": [
    {
      id: "capstone-where",
      q: "What does a Cairn do under a Capstone?",
      a: "It activates in this Work on its block, then stands beside the blocks. There it activates first in each later Work and still counts as a Cairn. A wall takes a Capstone only if it is also a Cairn, and beside the blocks it is no wall any more.",
      also: ["Does a Cairn with a Capstone still count?", "Where does the Cairn go with a Capstone?", "Can I lay a Capstone on a wall?", "Why can't I lay Capstone?"],
    },
  ],
  "c:delve_grease": [
    {
      id: "grease-in-hand",
      q: "Why can't I lay Elbow Grease?",
      a: `It works from your hand. While it is there, a card that digs also hits, as it would on another block. With two of them in your hand it hits twice.`,
      also: ["What do I do with Elbow Grease?", "How do I use Elbow Grease?", "Where do I lay Elbow Grease?", "How does Elbow Grease work?"],
    },
  ],
  "c:delve_bothhands": [
    {
      id: "both-hands-levels",
      q: "Must the two cards beside Both Hands have the same level?",
      a: `No. They only have to be the same card: a ${card("pick")} and a ${card("pick")}+ both activate again, each at its own level.`,
      also: ["Do both cards next to Both Hands need the same number of pluses?", "Does Both Hands need two cards that are exactly alike?"],
    },
  ],
  "c:delve_scoring": [
    {
      id: "scoring-that-many",
      q: "How many Cracks does Starter Crack give?",
      a: `As many as the health the next card's first hit takes. A ${card("mattock")} after it takes ${MATTOCK} and so gives ${MATTOCK} Cracks. The ${at(opOf("scoring", "hit").size)} that ${card("scoring")} hits for gives none.`,
      also: ["What does that many Cracks mean on Starter Crack?", "Does Starter Crack count its own hit or the next card's?", "How many Cracks do I get from a big hit after Starter Crack?"],
    },
  ],
  "c:delve_faultline": [
    {
      id: "two-fault-lines",
      q: "What do two Fault Lines do?",
      a: `Each gives every foe ${at(opOf("faultline", "status").stacks)} Cracks as you lay it. When a foe falls, each passes on all the Cracks it had, so the next foe gains them twice.`,
      also: ["Do Fault Lines stack?", "How many Cracks go to the next foe with two Fault Lines?", "What does a second Fault Line do?"],
    },
  ],
  "c:delve_hurdle": [
    {
      id: "hurdle-line",
      q: "What does Swinging Gate do against a foe that hits several times?",
      a: "The first hit that reaches it sends the foe to the end of the line. Its other hits this turn still land. Then the next foe stands in front, and your cards that hit the front foe hit that one.",
      also: ["Does Swinging Gate stop the rest of a foe's hits?", "What does it mean that a foe goes to the end of the line?", "Does Swinging Gate do anything against a single foe?"],
    },
  ],
  "c:delve_buttress": [
    {
      id: "buttress-behind-guard",
      q: "Does Bounce Back hit back if my Guard stops the whole hit?",
      a: `No. Guard takes a blow before your walls do, and a wall the blow never reaches is not hit. ${card("shalewall")} and ${card("hurdle")} do nothing then, either.`,
      also: ["Does Shale Wall give Cracks when my Guard takes the hit?", "Does Swinging Gate send a foe back that only hits my Guard?", "Does Bounce Back work if the wall is not touched?"],
    },
  ],
  "c:delve_standing": [
    {
      id: "two-standing-stones",
      q: "Do two Standing Stones keep all my Guard?",
      a: `No. You keep half of it, however many stand. Each still gives you its own ${at(opOf("standing", "guard").size)} Guard every turn.`,
      also: ["Do Standing Stones stack?", "Does a second Standing Stone keep the other half?", "Do I keep my whole Guard with two Standing Stones?"],
    },
  ],
  "c:delve_digin": [
    {
      id: "digin-cards",
      q: "What happens to the cards I lay to the right of Hunker Down?",
      a: "Each gives its Guard and does nothing else. A wall or a Cairn laid there isn't built. What already stands there activates as always. All of them go to your discard pile, and you can draw them again.",
      also: ["Do the cards after Hunker Down still hit?", "Can I build a wall to the right of Hunker Down?", "Does Hunker Down use up my other cards?", "Do my walls still work to the right of Hunker Down?"],
    },
  ],
  "c:delve_counterweight": [
    {
      id: "guard-i-have",
      q: "Does Drop Your Guard use the Guard I already have?",
      a: "No, you keep that. It turns only the Guard that cards to its right give you this turn. Each of them hits the front foe for as much as it would have given.",
      also: ["Do cards to the left of Drop Your Guard still give me Guard?", "Do I lose my Guard with Drop Your Guard?", "How hard does a card hit after Drop Your Guard?"],
    },
  ],
  "c:delve_weakspot": [
    {
      id: "weakspot-what-counts",
      q: "What does Every Weak Spot count as health lost this turn?",
      a: "All the front foe has lost since you pressed WORK, to your cards, your walls and things and to Cracks. It does not count its own hit, or what Guard stopped, so lay it last.",
      also: ["Does Every Weak Spot count damage from walls?", "Where do I lay Every Weak Spot?", "Does Every Weak Spot count what the foe lost last turn?"],
    },
  ],
  "c:delve_drawedge": [
    {
      id: "sharpen-level",
      q: "Does Sharpen count the levels a card gets this turn?",
      a: "Yes. It takes the level the card on its left has just activated at, with all that raised it this turn. The card on its right gets that level for this turn, and one that is higher already stays as it is.",
      also: ["Does Sharpen work with Temper?", "How long does Sharpen last?", "Can Sharpen lower a card?", "Does Sharpen work on a Cairn?"],
    },
  ],
  "c:delve_turf": [
    {
      id: "turf-and-many-hits",
      q: "Does a Turf Wall hit once for every hit of Drive Home?",
      a: "No. It hits once each time the card beside it activates, however many hits that card makes. Then it loses half its health.",
      also: ["Does my wall hit four times if the card hits four times?", "Does a card with many hits make the wall hit more?"],
    },
  ],
  "c:delve_fold": [
    {
      id: "fold-any-card",
      q: "Must the card beside a wall be a hit for Ring Wall to work?",
      a: `No. Any card you lay beside a wall will do, a ${card("brace")} or a ${card("cairn")} too. Laid just left of the wall it heals the wall, and laid just right it has the wall hit.`,
      also: ["Does Ring Wall need an attack beside the wall?", "Does the wall only strike when I lay a card that hits?", "Do I need a tool next to the wall for Ring Wall?"],
    },
  ],
  "c:delve_topple": [
    {
      id: "topple-three-walls",
      q: "How much does Topple hit for with three walls?",
      a: `It hits for ${at(opOf("topple", "hit").size)}, then once for each wall it throws, each time for the health of all of them together. Three walls of ${WALL.health} make 3 hits of ${3 * WALL.health}.`,
      also: ["Does Topple hit once or once for each wall?", "What does their total mean on Topple?", "How is Topple's damage worked out?"],
    },
  ],
  "c:delve_crust": [
    {
      id: "crust-and-walls",
      q: "Does Crust of Bread count what my walls lost?",
      a: `Yes. It hits for all the health you and your walls lost last turn, added up, what a snap took in your own Work too. It heals only you, and ${at(opOf("crust", "mend").size)} at most.`,
      also: ["Does Crust of Bread hit harder when my walls take damage?", "Do wall losses count for Crust of Bread?", "Is Crust of Bread any use when only my walls got hit?", "Does Crust of Bread count health I lost to a snap?"],
    },
  ],
  "c:delve_tailings": [
    {
      id: "tailings-once",
      q: "Does Dirt Heap grow when I dig more ore later?",
      a: `No. It takes its health once, as the Work you lay it in ends: ${TAILINGS} for each ore dug or shaken loose this fight up to then. Ore you get later adds nothing.`,
      also: ["Does Dirt Heap get more health when I keep digging?", "Does Dirt Heap heal?", "Should I lay Dirt Heap before I dig?"],
    },
  ],
  "c:delve_lode": [
    {
      id: "lode-and-loose-ore",
      q: "Does Struck Lode hit for ore I shake loose?",
      a: "No. Only ore that a card digs makes it hit. Ore shaken loose is no dig, not even what it shakes loose itself each turn.",
      also: ["Does Burst the Vein set off Struck Lode?", "Does loose ore count as ore dug for Struck Lode?", "Does Struck Lode hit for its own loose ore?"],
    },
  ],

  // ---- the keepsakes --------------------------------------------------------------------------------------------------
  "r:delve_saltpouch": [
    {
      id: "pouch-and-set-aside",
      q: "Do Set Aside and Deep Pocket keep three cards together?",
      a: `No. Both keep the first cards left in your hand. ${card("aside")} already keeps the ${numberWord(KEEP.saltpouch.cards)} Deep Pocket would, so ${at(opOf("aside", "keep").n)} stay and no more.`,
      also: ["Do Set Aside and Deep Pocket add up?", "Does Deep Pocket keep one more card after Set Aside?", "Do I keep an extra card with both?"],
    },
  ],
  "r:delve_wedgebag": [
    {
      id: "wedgebag-later",
      q: "Do foes that come in later get the Cracks from my keepsake?",
      a: `Yes. With a Bag of Wedges every foe has ${KEEP.wedgebag.cracks} Cracks as it comes in: one of a second group, one another foe calls and one your noise wakes. Loose Floorboard does the same with its Undermined.`,
      also: ["Does Bag of Wedges work on the wolf I wake?", "Does Loose Floorboard count for foes that come later?"],
    },
  ],
  "r:delve_everlit": [
    {
      id: "keepsake-noise",
      q: "Does the noise of a keepsake wake things too?",
      a: `Yes. It counts like the noise of digging. An Ever-Lit Stone makes ${noiseNumber((KEEP.everlit.rings * n.ring) / n.unit)} noise every turn, so in Act 1 it wakes what sleeps by the seam on turn ${EVERLIT_WAKES} all by itself.`,
      also: ["Why did something wake when I didn't dig?", "Does Ever-Lit Stone make it louder every turn?"],
    },
  ],
  // The five of 28 December 2026. Finds which leave their use unsaid were asked for: their questions say what each does and
  // where that ends, and none says what it goes with.
  "r:delve_longhandle": [
    {
      id: "handle-goes-on",
      q: "If the next foe falls too, does the hit go on?",
      a: "Yes. It goes on for as long as something is left of it and one more foe stands behind.",
      also: ["Does Long Handle work more than once a hit?", "Can one hit fell three foes?", "Does the rest carry on to the third foe?", "Does the hit keep going with Long Handle?"],
    },
    {
      id: "handle-each-hit",
      q: "Which hits go on with a Long Handle?",
      a: "Every hit of yours that fells a foe, a wall's or any other thing's too. A card that hits twice has each hit counted by itself. What Cracks take is no hit, and nothing of it goes on.",
      also: ["Does Long Handle work with cards that hit twice?", "Does Long Handle work for walls that hit back?", "Do Cracks carry over with Long Handle?"],
    },
    {
      id: "handle-last-foe",
      q: "Where does the rest go when I fell the last foe in the line?",
      a: "To the one in front of him, if the hit was made for the last foe, as a Chisel's is. Any other hit goes from the front to the back, and with nobody behind him the rest is lost.",
      also: ["Does Long Handle work with a hit on the last foe?", "What if nobody stands behind the foe I fell?", "Does the rest of a hit go forward?"],
    },
    {
      id: "handle-crowbar",
      q: "Do Long Handle and a Crowbar add up?",
      a: "No. What is left of a Crowbar's hit goes on twice as hard, as the card says, with a Long Handle or without.",
      also: ["Does the Crowbar hit three times as hard with Long Handle?", "Does Crowbar carry over twice with Long Handle?"],
    },
  ],
  "r:delve_mould": [
    {
      id: "mould-price",
      q: "Do I pay for every copy with a Clay Mould?",
      a: "No. They all go up for the price of one.",
      also: ["Does raising three Picks cost three times the ore?", "What does it cost to raise every copy?", "Is Clay Mould more expensive at the forge?"],
    },
    {
      id: "mould-other-level",
      q: "Does a Pick+ go up too when I raise a plain Pick?",
      a: "No. With a Clay Mould only the copies at the same level go up together. The Pick+ stays as it is, until you raise that one.",
      also: ["Does Clay Mould raise copies at another level?", "Do my upgraded copies go up as well with Clay Mould?", "Does Clay Mould raise Pick and Pick+ together?"],
    },
    {
      id: "mould-at-a-rest",
      q: "Does Clay Mould work at a Rest too?",
      a: "Yes. Wherever you raise a card its copies go up with it: at the forge, at a Rest, and with a raise that costs no ore.",
      also: ["Does Clay Mould work with a free raise?", "Does the bunk raise every copy too?", "Does Clay Mould work when I raise a card overnight?"],
    },
  ],
  "r:delve_tortoise": [
    {
      id: "tortoise-adds-up",
      q: "Does the Guard I keep grow from turn to turn?",
      a: "Yes. What you have left is still there next turn, new Guard comes on top of it, and there is no limit.",
      also: ["Does Tortoise stack every turn?", "Is there a limit to the Guard Tortoise keeps?", "Can I pile up Guard with Tortoise?"],
    },
    {
      id: "tortoise-next-fight",
      q: "Do I keep my Guard for the next fight with a Tortoise?",
      a: "No. It stays from turn to turn, and is gone when the fight is over.",
      also: ["Does Tortoise carry Guard into the next fight?", "Do I start the next fight with my old Guard?"],
    },
  ],
  "r:delve_bale": [
    {
      id: "bale-which",
      q: "Which blocks count as empty for Straw Bale?",
      a: "Every block with nothing on it, the one with the ore too. A wide card fills all the blocks it lies on, and a thing you built fills its own.",
      also: ["Does the ore block count as empty?", "Does a two-block card leave an empty block?", "Is the block under a wall empty?", "Does Straw Bale count the last block?"],
    },
    {
      id: "bale-when",
      q: "Do I have the Guard of my empty blocks before a foe hits me?",
      a: "Yes, before the foes' turn. Only a foe that snaps is quicker: it bites as your card hits it, and meets the Guard of the empty blocks to the left of that card alone.",
      also: ["When does Straw Bale give its Guard?", "Does Straw Bale help against a snap?", "Do I get the 5 Guard right away?"],
    },
  ],
  "r:delve_supper": [
    {
      id: "supper-which",
      q: "Which cards count as still waiting?",
      a: "Those you laid this turn that had not activated when the last foe fell. A card in your hand doesn't count, and neither does a thing you built on an earlier turn.",
      also: ["What does still waiting mean on Early Supper?", "Do the cards in my hand heal me with Early Supper?", "Does a wall from last turn count for Early Supper?"],
    },
    {
      id: "supper-wide",
      q: "Does a wide card count twice for Early Supper?",
      a: "No. It counts as one card, however many blocks it lies on.",
      also: ["Does Mattock heal 4 with Early Supper?", "Does Early Supper count blocks or cards?"],
    },
    {
      id: "supper-full",
      q: "Can Early Supper heal me past my full health?",
      a: "No. It comes on top of what every fight you win gives back, and neither goes past your most.",
      also: ["Does Early Supper raise my health above the maximum?", "Can I go over my max health with Early Supper?"],
    },
  ],

  // ---- the foes, act by act -------------------------------------------------------------------------------------------
  "e:delve_wolf": [
    {
      id: "snap-why",
      q: "Why did I lose health when I hit the wolf?",
      a: `A Starving Wolf snaps back. Hit it while you have no wall standing and it hits you for ${SNAP} at once, in the middle of your Work. Its own move still comes after that.`,
      also: ["What does snaps back mean?", "I hit it and it hit me back", "Why did I lose more than the hit over its head?", "Why do I take damage in my own turn?", "The wolf bit me when I attacked"],
    },
  ],
  "e:delve_pebble": [
    {
      id: "roll-what-stops",
      q: "Why did the rock hit me when I had a card on its block?",
      a: "Only what still stands on that block after your Work stops a Roll. A wall does, and so does a Cairn, which is thrown down. A Pick or a Brace is gone by then, and a Lampstone has moved beside the blocks.",
      also: ["The card on the marked block did not stop the roll", "Does a Pick on that block stop the rock?", "What counts as standing on the block?", "What stops a Roll?", "Does any card on the marked block stop a Roll?", "I put a card where the rock rolls. Why did it hit me?", "What do I lay in front of the rolling rock?"],
    },
    {
      id: "guard-takes-a-roll",
      q: "Does Guard stop a rolling rock?",
      a: "Yes. With nothing standing on the marked block the rock comes at you past your walls, and your Guard takes it like any other hit.",
      also: ["Can I stop a Roll with a Brace?", "Can I block the rolling stone?", "Does Guard help against a Fieldstone?", "Does Brace work on the rock?", "Does Guard stop a Roll?", "Can I block a roll without a wall?", "Does my block help against the rolling rock?"],
    },
    {
      id: "roll-breaks-wall",
      q: "If the rock breaks my wall, does the rest of it hit me?",
      a: "No. A wall on the marked block takes the whole Roll, even one that breaks it.",
      also: ["Does a Roll go on when the wall falls?", "Is a small wall too weak to stop the rock?", "Does the Roll carry on after it breaks a wall?", "If a Roll breaks my wall, does the rest of it hit me?", "Rolling stone broke my wall, do I get hurt too?", "What happens when the rock is bigger than my wall?"],
    },
  ],
  "e:delve_stone": [
    {
      id: "stone-no-health",
      q: "Why did my hits do nothing to the Risen Stone?",
      a: "The first card you lay that hits it each Work sticks in it, and none of that card's hits does anything. Lay a second card that hits, and that one does all its damage. At three stuck cards it breaks apart and dies.",
      also: ["Does the Risen Stone split into two foes?", "What does 0/3 on the Risen Stone mean?", "Why does the giant keep all his health?", "I hit it for 32 and it lost nothing", "Why does the Risen Stone take no damage?", "How do I hurt the Risen Stone?", "Why did my hits do nothing to the stone man?", "Why won't the stone giant's health go down?", "My best card got stuck in the stone. What now?"],
    },
    {
      id: "stone-card-back",
      q: "Is the card that stuck in the stone gone?",
      a: `No. The Risen Stone keeps it until it dies, and then the card is in your hand as your next turn starts. At the ${NTH[SPLITS]} stuck card it breaks apart and dies.`,
      also: ["Did I lose my card to the stone?", "When do I get my stuck cards back?", "Did the Risen Stone destroy my card?"],
    },
    {
      id: "stone-and-every-foe",
      q: "If a card that hits every foe sticks in the stone, do the others still get hit?",
      a: "Yes. It sticks in the Risen Stone, which takes nothing from it, and hits every other foe as it always does.",
      also: ["Does a Sledgehammer stick in the Risen Stone?", "Can a card that hits everyone get stuck?", "Does a Sledgehammer still hit the wolves beside the Risen Stone?"],
    },
  ],
  "e:delve_noonman": [
    {
      id: "digger-takes-ore",
      q: "Do I lose the ore the Digger digs?",
      a: `No. A Digger carries the ore it takes out of your seam, and all of it is yours when it falls. Until then each ore on its back makes each of its hits ${HEAVIER} harder.`,
      also: ["Who is taking the ore out of my seam?", "Is my ore gone when the digger takes it?", "Why is there less ore every turn?"],
    },
    {
      id: "digger-past-a-wall",
      q: "Does a wall on the last block stop the Digger?",
      a: "No. It digs from its own side of the rock. To keep the ore, fell the Digger before its turn or dig the seam empty first.",
      also: ["How do I keep the Digger from taking my ore?", "How do I stop him stealing my ore?", "Can I wall the ore off from the Digger?", "What if I dig all the ore first?"],
    },
  ],
  "e:delve_bear": [
    {
      id: "bear-old-noise",
      q: "Does noise from the turns before make the Woken Bear hit more?",
      a: "No. It counts only the noise of this turn's Work: one blow, and one more for each noise. On the turn it roars it strikes nobody.",
      also: ["Does the bear remember how loud I was?", "Does old noise count for the bear?", "When is it safe to dig next to the bear?"],
    },
  ],
  "e:delve_delver": [
    {
      id: "great-digger-blow",
      q: "What stops the Great Digger when it comes up?",
      a: "Your Guard. Its blow comes up through the cracked block, goes past your walls and throws down whatever stands on that block.",
      also: ["Why did it hit me right through my wall?", "Does my wall stop the Great Digger?", "Where will the mole come up next?"],
    },
  ],
  "e:delve_tor": [
    {
      id: "tor-past-walls",
      q: "Why does the Great Tor hurt me behind my wall?",
      a: `Its Hail goes past your walls, for ${HAIL.amount} ${timesWord(HAIL.times)}, and its Batter wears a wall down twice as fast as other blows. Your Guard meets both.`,
      also: ["Boss hits me even with a wall up", "What gets past my wall on the first boss?", "How do I block the Great Tor?"],
    },
  ],
  "e:delve_adder": [
    {
      id: "adder-past-walls",
      q: "Why does The Adder hurt me behind my wall?",
      a: "Its neck, the piece over your last block, bites past your walls. That bite comes first, and your Guard meets it. Once the neck has fallen, your walls meet every bite.",
      also: ["The snake bites me even with a wall up", "How do I block The Adder?", "Which piece of the snake bites past walls?"],
    },
    {
      id: "adder-overkill",
      q: "Does extra damage on one piece of The Adder go on to the next?",
      a: "No. What a hit has over for its piece is lost. A card on two blocks strikes both pieces over it, and a hit on every foe strikes every piece.",
      also: ["What happens if I hit one piece for too much?", "My big hit did almost nothing to the snake. Why?", "How do I hit more than one piece of the snake?"],
    },
  ],
  "e:delve_badger": [
    {
      id: "badger-cracks",
      q: "Do Cracks wake The Badger?",
      a: `No. They take his health and he sleeps on. Any hit wakes him, and so does ${n.mark} noise.`,
      also: ["How do I hurt the badger without waking him?", "What wakes the badger up?"],
    },
    {
      id: "badger-dig",
      q: "Can I dig while The Badger sleeps?",
      a: `Yes, a little. Noise adds up from the moment he digs in, and at ${n.mark} he wakes as the Work ends. Each ore you dig is one noise, so ${n.mark - 1} ore are safe. A ${card("hush")} takes noise off again and gives you room for more.`,
      also: ["How much noise wakes the badger?", "How many ore can I dig before the badger wakes?", "Is it safe to dig next to the sleeping badger?", "How loud can I be while the badger sleeps?"],
    },
  ],
  "e:delve_eel": [
    {
      id: "eel-walls",
      q: "Do my walls make the Lake Eel's Shock worse?",
      a: `Yes. The Shock hits for ${SHOCK[0]} a block along your longest unbroken stretch${onHardToo(SHOCK, ", more on Hard")}, and a wall or a Cairn that stands counts like a card you lay. An empty block breaks the stretch.`,
      also: ["Why does the shock hurt more when I have walls?", "Does a Cairn that stands there count for the shock?", "What counts for the eel's shock?"],
    },
  ],
  "e:delve_crawler": [
    {
      id: "crawler-dig",
      q: "Can I still dig with a Crawler over the last block?",
      a: "Yes. A card that digs there takes the ore and doesn't hit the Crawler. With the seam empty it hits the Crawler over it.",
      also: ["What happens if I dig under the crawler?", "There's a thing hanging over the ore. How do I get at it?"],
    },
  ],
  "e:delve_watch": [
    {
      id: "watch-lamp-light",
      q: "Does the Stair Watch's lamp count as my light?",
      a: "Yes, as long as he stands. No night thing in the caves is Ravenous then, and a card that counts your lights counts his lamp too.",
      also: ["Does his lamp light the dark for me?", "Is the guard's lamp one of my lights?"],
    },
  ],
  "e:delve_climber": [
    {
      id: "climber-counts",
      q: "What counts as hitting the Ravine Climber?",
      a: "Any hit on it this turn, from a card or from a thing that stands. Cracks are no hit: if they are all it gets, it grabs you past your walls.",
      also: ["It grabbed me though I gave it Cracks. Why?", "How do I stop it from grabbing me?", "Do Cracks stop the grab?"],
    },
  ],
  "e:delve_foreman": [
    {
      id: "foreman-standing",
      q: "Do my standing walls count toward the Foreman's number?",
      a: "No. He counts only the cards you lay this turn. A wall or a Cairn from an earlier turn is not one of them.",
      also: ["How does the foreman count my cards?", "Does a Cairn from last turn count as a card for him?"],
    },
  ],
  "e:delve_maren": [
    {
      id: "maren-off-the-end",
      q: "Do I lose a wall that The Mason pushes off the end?",
      a: "No. It goes to your discard pile, and you draw it again like any card. Laid again, it stands with only the health its card says.",
      also: ["Where do my cards go when they fall off the end?", "My wall got pushed off the blocks, is it gone?"],
    },
  ],
  "e:delve_toad": [
    {
      id: "toad-left-alone",
      q: "What if I never set off the toad's gas?",
      a: `Its breath hits you harder for every block the gas lies over. Your walls stop it, but not on Hard. With no block left to spread to, all the gas goes off by itself. That is on turn five, or on turn three on Hard, where it spreads over two blocks a turn. It hits you past your walls for ${blastOf(false, CAVES)}, ${blastOf(true, CAVES)} on Hard, and the toad for ${timesWord(TIMES)} as much.`,
      also: ["What happens when the gas is on every block?", "Does the gas go away by itself?", "How long can I leave the gas alone?"],
    },
  ],
  "e:delve_household": [
    {
      id: "miner-cairn",
      q: "Do my Cairns make the King's Miner's pick hit harder?",
      a: `Yes, if they stand left of his pick. Each level they give adds ${MINERS_PICK.tier[0]} to its blow, ${onHardToo(MINERS_PICK.tier, `${MINERS_PICK.tier[1]} on Hard, `)}but it strikes for no more than ${MINERS_PICK.most[0]} in one turn. On Regular that goes up too once the dark draws in.`,
      also: ["Why does his pick hit me for so much?", "Does he get stronger when I make my cards stronger?"],
    },
  ],
  "e:delve_tender": [
    {
      id: "mender-cracks",
      q: "Does a foe the Mender gets up still have its Cracks?",
      a: "No. It gets up with all its health, and without the Cracks, the Guard and the Rise it had.",
      also: ["Do my Cracks stay on it when it gets up again?", "How much health does it have when it gets up again?"],
    },
  ],
  "e:delve_toll": [
    {
      id: "toll-for-good",
      q: "Do I lose a card for good when a foe takes it?",
      a: "No. When that foe falls, what it took is in your hand on your next turn. After the fight every card is in your deck again.",
      also: ["He took my best card, is it gone?", "When do I get back a card a foe took?", "What if the fight ends while he still has my card?"],
    },
  ],
  "e:delve_stowe": [
    {
      id: "king-staff",
      q: "What stops the King's blow from below?",
      a: `Only what stands on the block his staff has broken open. Anything there holds off ${KING.held} of it, or a wall as much as it has health if that is more. Your Guard and your other walls don't meet it.`,
      also: ["Why doesn't my Guard stop the King?", "The king hits me right through guard and walls", "How do I block the King's staff?"],
    },
  ],
  "e:delve_kinghouse": [
    {
      id: "house-wall-breaks",
      q: "If my wall breaks under the King's house, does the house still fall over?",
      a: "No. The wall has to have more health than the foot strikes for, so that it still stands afterwards. If it breaks, the rest of the step hits you.",
      also: ["How much health must a wall have to trip the house?", "Why didn't the house fall over?"],
    },
    {
      id: "house-kicks",
      q: "Which block does the King's house kick while it lies on the ground?",
      a: "The one where a foot came down and no wall held it. If walls held both feet, it is the left foot's block. After turn one on Hard, when only the left foot comes down, it is block 3. A wall there with more health than the kick strikes for takes all of it.",
      also: ["Why does the King's house hit me after it fell over?", "How do I stop the kick of the King's house?", "Can I trip the house again while it lies?"],
    },
  ],

  // ---- the run --------------------------------------------------------------------------------------------------------
  "u:run.fight": [
    {
      id: "on-hard",
      q: "What is different on Hard?",
      a: `From Act 2 on every fight's foes have far more health, and some hit harder. In most of those fights ${HALF} of each blow comes from behind you, where no wall stands. In every act a fight heals you less, ${ECO.healAfterCase.hard} health and not ${ECO.healAfterCase.regular}, and the boss of Act 2 gives back ${INTO_THREE} of the health you are missing, not all of it. Your deck starts with a ${game.content.cards[game.content.hardJunk]!.name}, and UNDO goes back no further than your last Work.`,
      also: ["What does Hard change?", "How much harder is Hard?", "What is the difference between Regular and Hard?", "What makes Hard harder?", "What happens if I play on Hard?"],
    },
    {
      id: "leave-a-fight",
      q: "Can I run away from a fight?",
      a: "No. It ends only when you win it or have no health left. On Regular, UNDO can take you back to its start.",
      also: ["Can I leave a fight?", "Can I flee?", "Can I get out of a fight?", "Can I skip a fight?"],
    },
    {
      id: "number-after-arrow",
      q: "What is the number after the arrow by my health?",
      a: "The health you will have when your next turn starts if you press Work now. Every hit you can see coming is already off it, less what your Guard and your walls take.",
      also: ["What does 70 → 51 mean?", "How do I see what I will lose before I press Work?", "What is the second number next to my health?", "How much damage will I take?"],
    },
    {
      id: "foe-of-the-fight",
      q: "Why did another foe come in when I made no noise?",
      a: "It belongs to the fight, and your noise has nothing to do with it. Some fights keep foes back until a set turn, or until the others have fallen. Who is still to come waits at the edge of the page from the first turn on.",
      also: ["Where did the third rock come from?", "Are there more foes than I see at the start?", "Why did a second digger turn up?", "Where did the third wolf come from?", "Why did a new monster come without digging?", "Why do more foes come after I beat them all?", "I killed everything and new ones came", "How do I know if more monsters are coming?", "Why isn't the fight over when they are all dead?"],
    },
    {
      id: "hard-act-one",
      q: "Is Act 1 any harder on Hard?",
      a: `Yes, a little. A won fight heals ${ECO.healAfterCase.hard} health and not ${ECO.healAfterCase.regular}, your deck starts with a ${game.content.cards[game.content.hardJunk]!.name}, and the boss and the foes of a Hard fight have ${TOUGHER}% more health. In An Old Tunnel the Root Gnawer is there a turn sooner and does nothing in it. Every other foe is the same as on Regular.`,
      also: ["What is different on Hard in the first act?", "Does Hard change anything in Act 1?", "Is the first act harder on Hard?", "What does Hard change in Act 1?", "Is Act 1 harder on Hard?", "Why does Hard only talk about Acts 2 and 3?"],
    },
  ],
  "t:forge": [
    {
      id: "forge-metals",
      q: "Why can't the forge raise my card when I have ore?",
      a: `Each ore stops at a level: ${oreRaises(t)}. A raise is paid whole in one ore, two kinds never add up to one price, and each kind has a price of its own.`,
      also: [
        "Why can't I forge my card?",
        "Why can't I upgrade this card?",
        "Can I pay the forge with any ore?",
        "Can I mix ore at the forge?",
        "Can I use two metals for one raise?",
        "What ore do I need to raise a card?",
        "How does the forge's price work?",
        "Can I use old ore on a better card?",
      ],
    },
    {
      id: "raise-one-copy",
      q: "Does raising one Pick raise all my Picks?",
      a: "No. The forge raises a single card, and your other Picks stay at the level they have. Only with a Clay Mould do they go up too.",
      also: ["If I upgrade a card, do the copies go up too?", "Does the forge raise every copy of a card?", "Do both my Picks get better?"],
    },
  ],
  "t:gold": [
    {
      id: "skip-pays",
      q: "What do I get for skipping a card?",
      a: "Skipping pays nothing, and your deck stays as it is. A card you take is drawn like any other, and takes a place in your hand.",
      also: ["What happens if I skip the cards?", "What do I get if I take no card?", "Do I get anything for skipping?", "Why would I skip a card?", "Should I skip a card?"],
    },
  ],
  "u:run.trader": [
    {
      id: "shop-gives",
      q: "What does a stall give me?",
      a: "One of its cards for a card of yours of the same rarity. It comes at the level of the card you give. A starting card pays for a common, with gold on top. For gold you get keepsakes and cards no fight gives, or put a card of yours through its crusher, out of your deck.",
      also: [
        "What does the shop give?",
        "What does a shop sell?",
        "What can I buy at the shop?",
        "What do I get at a stall?",
        "What does the trader give me?",
        "How do I pay for a card at the shop?",
        "How do I trade a card?",
        "How does trading work?",
        "What does a card at a stall cost?",
        "How do I trade at a stall?",
        "What does the stone crusher do?",
      ],
    },
    {
      id: "lose-a-card",
      q: "How do I get rid of a card?",
      a: "Drag it onto a card at a stall of the same rarity, or press both, and that one takes its place in your deck. To have one card fewer, pay gold to put it through a stall's crusher, or burn it at a Rest, which takes every copy of it.",
      also: [
        "How do I remove a card from my deck?",
        "How do I take a card out of my deck?",
        "Where can I remove cards?",
        "How do I make my deck smaller?",
        "How do I thin my deck?",
        "How do I sell a card?", "How do I remove a card?", "How do I get a smaller deck?",
        "How do I swap a card I don't want?",
        "How do I get rid of a starting card?",
        "How do I lose a bad card?",
      ],
    },
    {
      id: "crusher-twice",
      q: "Can I use the crusher twice at one stall?",
      a: `No. It takes one card at each stall, and each card costs ${ECO.removal.step} gold more than the one before.`,
      also: ["How many cards can I take out at a stall?", "Why does the crusher cost more now?"],
    },
    {
      id: "undo-bought",
      q: "Can I undo a card I picked or bought?",
      a: "Yes, and a keepsake or a trade too, until you set out for the next stop. On Hard a choice that showed you something new, such as how a gamble went, stands.",
      also: ["I took the wrong card after the fight", "Can I take back a trade at the stall?", "Can I give back a keepsake?"],
    },
  ],
  "u:run.rest": [
    {
      id: "burn-the-same-level",
      q: "If I burn a Pick at a Rest, do my raised Picks burn too?",
      a: "No. The fire takes every copy at the same level as the card you burn, so a Pick+ stays when your plain Picks go.",
      also: ["Does burning a card take the upgraded copies?", "Does the fire burn every Brace, Brace+ too?", "Will I lose my Pick+ if I burn a Pick?", "Does burning a card take my raised copies too?", "If I burn a Pick, do I lose my level 2 Pick?", "Which copies go when I burn a card?"],
    },
  ],
  "t:keepsake": [
    {
      id: "get-keepsakes",
      q: "How do I get keepsakes?",
      a: `Win a Hard fight and you take one of ${said(ECO.eliteRelicOffer)}; beat the boss of Act 1 or 2 and you take one of ${said(BOSS_KEEPSAKES)}. A Stall sells them for gold, and some Events give one. You keep every one you take.`,
      also: ["Where do I get keepsakes?", "How do I find more keepsakes?", "How many keepsakes can I carry?", "How do I get relics?", "What gives me a keepsake?"],
    },
  ],
  "u:run.event": [
    {
      id: "event-signs",
      q: "What do the signs at an Event mean?",
      a: "A paper tag is what a choice takes from you, and a plate with a + is what it gives. Plates side by side are a gamble: you get one of them, and the wider one is the likelier. A dark plate is nothing.",
      also: [
        "What does the sign on an Event mean?",
        "What does the paper tag mean?",
        "What do the plates at an Event mean?",
        "What does a choice at an Event cost?",
        "What are my chances at an Event?",
        "Why are there two plates next to each other?",
      ],
    },
    {
      id: "event-dies",
      q: "Can I die at an Event?",
      a: "No. You can't take a choice that could cost the last of your health, and whatever bites you or falls on you there leaves you at least 1.",
      also: ["Can digging at an Event kill me?", "What if I don't have enough health to pay for it?"],
    },
    {
      id: "tinker-takes",
      q: "Which card does The Tinker take?",
      a: "The second best of the cards you found or bought, by level and then by rarity, and never one you started with. The choice names the card before you press it.",
      also: ["Can I choose the card I swap with the tinker?", "Will he take my best card?"],
    },
  ],
  "u:run.boss": [
    {
      id: "boss-falls-first",
      q: "If I beat the boss, do I still have to kill the wolf beside him?",
      a: "No. The fight is won the moment the boss falls, and whoever stands beside him flees.",
      also: ["Do I have to kill everyone in the boss fight?", "Do I need to beat the wolf the noise sent to the boss?", "Does the fight go on after the boss dies?", "Do I have to beat everyone in a boss's fight?", "Do I have to kill the wolf next to the boss?", "What happens to the others when the boss falls?"],
    },
    {
      id: "same-boss",
      q: "Do I meet the same boss every run?",
      a: `No. Act 1 ends on one of ${said(BOSSES[0]!)} bosses and Act 2 on one of ${said(BOSSES[1]!)}, and one you have never met comes before one you have. The last boss is always the same, but he comes in one of ${said(BOSSES[2]!)} ways.`,
      also: ["Which boss will I get?", "How many bosses are there?", "Why was it a different boss this time?"],
    },
  ],
  "u:run.map": [
    {
      id: "next-act",
      q: "What do I lose when I go down to the next act?",
      a: "Nothing you carry: your cards, your ore, your gold and your keepsakes come along. The act's noise starts again at nothing, and whoever waited with its boss stays behind.",
      also: ["Do I keep my ore for the next act?", "Does my noise carry over to Act 2?", "Does the wolf I fed come along?"],
    },
  ],
  "u:run.ends": [
    {
      id: "how-to-win",
      q: "How do I win?",
      a: "Beat the boss of every act, and with the third you have won the run. A fight is won when every foe has fallen, a boss's fight as soon as the boss falls.",
      also: [
        "How do I win a fight?",
        "How do I win the run?",
        "How do I win the game?",
        "How do I beat the game?",
        "What is the goal?",
        "What do I have to do?",
        "What is the aim of the game?",
        "When have I won?",
      ],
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
      id: "same-run",
      q: "Can I play the same run again?",
      a: "No. Every new run has another map, other fights and other cards to choose from.",
      also: ["Is there a daily run?", "Can I type in a seed?", "Is there a seed?", "Is the map the same every run?", "Are the fights the same every time?"],
    },
    {
      id: "close-mid-fight",
      q: "If I close the game in the middle of a fight, do I lose it?",
      a: "No. Every step is saved as you make it, the cards you have laid too. CONTINUE on the title goes on from there.",
      also: ["Do I have to start the fight again when I come back?", "How is my run saved?", "How do I stop and go on later?"],
    },
  ],
  "t:wager": [
    {
      id: "hard-loss",
      q: "Do I get anything for losing on Hard?",
      a: `Yes, if you got as far as Act ${game.tunings!.asks!.lostIn}. Each such run lays out one wager more for your next start on Hard, up to ${said(DEALS_OFFERED)}, and a run won there lays out all ${said(DEALS_OFFERED)}.`,
      also: ["How do I unlock wagers?", "Why don't I see any wagers?", "Do I keep anything after I lose a run?"],
    },
  ],
  "u:course.first-hand": [
    {
      id: "first-pair",
      q: "Why do I choose two cards at the start?",
      a: "The first morning offers pairs: a strong card, and one that feeds it. You take both into your deck, and your first fight deals both into your first hand.",
      also: ["What is a pair?", "What are the pairs at the start?", "Why do I pick two cards at the start?", "What does the first choice do?", "What is the second card in the pair for?", "Why did my first hand have both cards?", "What does the first morning give me?"],
    },
  ],
  "u:course.dig-event": [
    {
      id: "dig-at-an-event",
      q: "What does it cost to dig an Event out?",
      a: "Noise. Each swing is on the act's count, and the higher the count, the heavier what every later fight of the act wakes. The page shows what a block holds, and what a swing at it wakes, before you press.",
      also: [
        "Should I dig an Event out to the end?",
        "What happens when I dig at an Event?",
        "How deep should I go down the well?",
        "When should I stop digging?",
        "What does the eye in the rock mean?",
        "Why did a stone wake up?",
        "Why is there a stone in my next fight?",
        "Why did I lose health climbing out of the well?",
      ],
    },
  ],
  "u:course.dig-on": [
    {
      id: "dig-on-pays",
      q: "What does digging on after a fight do?",
      a: "It gives you ore, and gives health to whoever waits with the act's boss. The button shows both before you press: the ore, and who will wait there, with the health it comes with. The louder the fight was, the more health a dig gives, and each dig there is louder than the one before. You can dig on three times after a fight, until you have taken or skipped all it offers. The one who waits steps in front of the boss on turn 2, or as soon as he has lost half his health.",
      also: [
        "Should I dig on after a fight?",
        "What does Dig on do?",
        "What is the Dig on button?",
        "How do I get more ore after a fight?",
        "How often can I dig on?",
        "Who is waiting with the boss?",
        "Why is there a wolf next to the boss on the map?",
        "Why does another monster join the boss's fight?",
      ],
    },
  ],
};
