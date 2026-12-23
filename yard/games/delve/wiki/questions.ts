// The questions a player asks of Delve! that a page's lines leave to be worked out, how two mechanics meet most of all,
// each with its answer in a line or two (packages/wiki/src/registry.ts `Question`). They stand on the page that answers
// them, in the game and on the hosted wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, fights of the pack's own rules and
//   cards through the real `step`, and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
//   It says no number: the cards' and the foes' numbers move.
// - `also` are other ways to say the question, dictated and misspelled ones among them. Nothing shows them. One that asks
//   for a yes or a no wants the same one as `q`, since the answer opens with it.
//
// The questions the owner asked (docs/yard/BRIEF.md 5.50, 2026-12-18) are `give-cracks` ("how do I
// give a foe cracks?", LN452), `how-many-lights` ("how many lights do you have going at any given turn", LN444) and
// `fires-twice-on-the-face` (LN447).

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { oreRaises } from "../mechanics/course/words.ts";

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  "t:cracks": [
    {
      id: "give-cracks",
      q: "How do I give a foe Cracks?",
      a: "Lay a card whose words say a foe gains Cracks, such as Wedge. A card that adds them only to a foe that has some does nothing to a foe with none.",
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
  ],
  "t:snap": [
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
      a: "Yes. The foes act after the Work, so they are lit when they hit: on the meadow your Guard takes their hits, and in the caves no night thing is Ravenous.",
      also: [
        "Does a Lampstone work right away?",
        "Does a light work the same turn?",
        "Can I still lay a light this turn to see them?",
        "Does a light start at once?",
        "When does a light start to work?",
        "Will a light stop them hitting through my Guard this turn?",
      ],
    },
  ],
  "t:dark": [
    {
      id: "see-in-the-dark",
      q: "How do I see what a foe in the dark will do?",
      a: "Set a light, such as a Lampstone, and every foe's intent shows from your next turn on. On the meadow the front foe needs none, since it stands in the light of Wren's lamp.",
      also: [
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
      id: "next-move",
      q: "How does a foe choose its next move?",
      a: "Most foes make their moves in a set order and start again, and the rest pick each move at random. The King's Miner nearest you uses his pick instead, on every other turn where a fight opens with two of them, and a Lamp-eater feeds when it has a light of yours to eat. Their order runs on under it. Hover over a foe, or hold it, to read its moves, in the dark too. A foe that loses a move goes on to the one after it.",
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
      a: "No. The levels a card gives go by its own level, never by one it was given, so its words always say what it gives. Raise the Cairn at the forge and it gives the next card more. What a lifted card does more of is hit, guard, heal, crack and dig.",
      also: [
        "Does lifting a Cairn make it lift more?",
        "Does a Swing Through after a Cairn give more levels?",
        "Does a lifted Shim give more?",
        "Does lifting a lifter help?",
      ],
    },
  ],
  "t:guard": [
    {
      id: "guard-reach",
      q: "Does Guard stop a hit that reaches past my walls?",
      a: "Yes. Reach passes only your walls. But on the meadow a foe in the dark also hits past Guard, so there a hit that reaches meets neither until you set a light. Get Behind the Wall or a Gatepost has your walls meet it.",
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
  "t:from-behind": [
    {
      id: "behind-stops",
      q: "What stops a blow from behind?",
      a: "Your Guard. It meets the part from behind first, so any card that gives Guard answers it, Stand Behind the Stones too. A wall takes only the front part. Get Behind the Wall has your walls meet all of it for a turn.",
      also: [
        "How do I stop hits from behind?",
        "Why do I lose health behind a full wall on Hard?",
        "Why did my wall not stop the whole hit?",
        "Does a wall stop hits from behind?",
        "Does Guard stop hits from behind?",
        "What is the hole behind me?",
        "Does Stand Behind the Stones help against the hole?",
      ],
    },
  ],
  "t:wall": [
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
      q: "Do two Raise the Folds add up?",
      a: "Yes. Each card you lay just left of a wall adds what both Folds give to its health; just right, that wall hits for as much. Both ring. Neither counts the other: each counts only your walls that are no Fold.",
      also: [
        "Does Raise the Fold stack?",
        "Do Folds stack?",
        "Does Raise the Fold count another Fold?",
        "Is a second Raise the Fold worth it?",
        "Why does my Fold count too few walls?",
        "Why does it say one other wall stands when I have three walls?",
      ],
    },
  ],
  "t:stands": [
    {
      id: "leaves-its-block",
      q: "When does a card that stays on its block leave it?",
      a: "When the fight ends, and before that only if it is a wall that breaks, a card throws it down, or you lay a card over it. You can lay over it only when no block is free.",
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
        "Is Swing Through wasted on a card that digs?",
        "Do I lose the second time if the ore is gone?",
        "What does a Pick do when the ore runs out?",
      ],
    },
  ],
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
      a: "Yes, unless the card digs from any block, as Hammer and Gad does. A Brace gives more only once the card after it has dug ore this Work. A Pick that hits, or finds the seam dug out or too hard, adds nothing.",
      also: [
        "Does the Pick after my Brace have to dig?",
        "Does a Brace work if the Pick only hits?",
        "Does the Brace have to be next to the seam?",
        "Does if the next card digs mean it must be on the last block?",
      ],
    },
  ],
  "t:ore": [
    {
      id: "burst-this-work",
      q: "Does Burst the Vein count ore I dig in the same Work?",
      a: "Yes, wherever the two cards lie. It hits after the whole row has activated, so it counts what the last card dug from the seam too, and the ore it shakes loose itself. Half the ore of that Work, rounded up, goes up in the blast, and the rest is yours. From earlier Works it counts only ore beyond the seam's own, and leaves you all you had.",
      also: [
        "Does my Pick on the last block feed Burst the Vein?",
        "Does it matter if I lay Burst the Vein before my Pick?",
        "Does Burst the Vein count the ore I just dug?",
        "Can I dig and burst in one Work?",
        "Do I keep the ore Burst the Vein counts?",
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
      id: "drawn-edge",
      q: "Does Temper lift a card I sharpen?",
      a: "Yes. In that Work it is a tool for every card that counts or lifts tools, a Temper to its left too, and it counts as more than one. Lay it again without Sharpen and it is itself again.",
      also: [
        "Does Sharpen work with Temper?",
        "Does Sharpen make a Cairn a tool?",
        "Is a card after Sharpen a tool?",
        "Does Anvil lift a card I sharpen?",
        "Does Sharpen last?",
      ],
    },
    {
      id: "honed-twice",
      q: "Does a honed card that activates twice gain two levels?",
      a: "Yes. It gains one after each time it activates, so the second is already a level higher, and it keeps both for the rest of the fight. A second Hone on it gives it two each time.",
      also: [
        "How does Hone work with Swing Through?",
        "Does Hone stack?",
        "Does Hone last the whole fight?",
        "Can I hone a card twice?",
        "Does a honed Cairn keep getting better?",
      ],
    },
  ],
  "t:noise": [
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
      a: "No. It quiets the digs to its right, and ore shaken loose is no dig. Shake Loose and Struck Lode are heard after a Muffle as they are without one.",
      also: [
        "Does Muffle work on Shake Loose?",
        "Does Muffle quiet Struck Lode?",
        "Is loose ore quiet after a Muffle?",
        "Can I shake ore loose without noise?",
      ],
    },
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
  ],
  "t:forge": [
    {
      id: "forge-metals",
      q: "Why can't the forge raise my card when I have ore?",
      a: `Each ore stops at a level: ${oreRaises(COURSE_TUNING)}. A raise is paid whole in one ore, two kinds never add up to one price, and each kind has a price of its own.`,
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
      a: "It gives you ore, and gives health to whoever waits with the act's boss. The button shows both before you press: the ore, and who will wait there, with the health it comes with. The louder the fight was, the more health a dig gives, and each dig there is louder than the one before. It steps in front of the boss on turn 2, or as soon as he has lost half his health.",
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
