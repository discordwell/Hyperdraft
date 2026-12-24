// The questions a player asks of Only Skating, each answered in one line the way somebody across the table would
// (packages/wiki/src/registry.ts `Question`). They stand on the page that answers them, and the ask box gives the answer
// at once to one asked in other words.
//
// - An answer opens with yes or no where the question can be answered so, and is whole without its page.
// - Every number is read from the pack, and every answer is played: test/wiki-questions.test.ts holds a proof for each id
//   here and fails for a question with none. Change an answer and its proof together.
// - `also` are other ways to say a question, `ASKS` the words a player brings for a page. Nothing shows either.
// - What the game keeps to itself is kept here: no answer names a foe she has yet to meet, says who lives in the
//   undercity, or hints at the golden hand or the last ending.

import { dealsOf, goldRange } from "../../../packages/core/src/index.ts";
import type { OwnPage, Question } from "../../../packages/wiki/src/registry.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER } from "../content/keys.ts";
import { STASH } from "../content/map.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { spinTimes } from "../mechanics/line/bar.ts";
import { crowdAdds } from "../mechanics/line/crowd.ts";
import { KEEPS_DOWN, getsUpTrait } from "../mechanics/line/habits.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { GOD_TRICK_NAME, numberWord } from "../mechanics/line/words.ts";

const t = lineTuning(game);
const d = debtTuning(game);
const eco = game.content.economy;
const draw = game.content.tuning.draw;
const card = (k: CardKey): string => POOL[k].name;
const times = (x: number): string => `×${Number(x.toFixed(2))}`;
const pays = (tier: "normal" | "elite" | "boss"): string => {
  const { lo, hi } = goldRange(eco, tier);
  return `${lo} to ${hi}`;
};
/** What a Stash may hold: its coin, and how many cards it takes out. */
const stashCoin = STASH.of.flatMap((x) => (x.gives === "gold" ? [x.n] : []))[0]!;
const stashOut = STASH.of.flatMap((x) => (x.gives === "deck" && x.does === "remove" ? [x.n] : []))[0]!;
const restHeals = Math.floor((eco.maxHp * eco.restHeal) / 10000);
/** The closing-in hits of the first rides in a row. */
const closing = (n: number): number => t.closing.first * t.closing.times ** n;
const blocks = (k: CardKey): boolean => POOL[k].block !== undefined;
/** Cards by their names with how many of each: "three Ollies, two Board Ups and a Boneless". */
function counted(keys: readonly CardKey[]): string {
  const all = [...new Set(keys)].map((k) => ((n) => (n === 1 ? `${/^[AEIOU]/.test(card(k)) ? "an" : "a"} ${card(k)}` : `${numberWord(n)} ${card(k)}s`))(keys.filter((x) => x === k).length));
  return `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
}
/** What a bar of `spins` spins alone does to a landing, each symbol's own share in it. */
const spun = (spins: number): number => spinTimes(t, spins, false) + spins * t.adds.perTrick;
/** What one symbol of each of the four kinds does. */
const mixed = spinTimes(t, 1, false) + 4 * t.adds.perTrick + t.adds.kinds[4]!;

/** The pages the game's words have and its rules, cards and terms do not. */
export const PAGES: readonly OwnPage[] = [
  {
    id: "parts",
    title: "Board parts",
    text: [
      "A board part is yours for the run, and does its work in every fight.",
      `You choose one of ${eco.eliteRelicOffer} after your first fight, after a hard fight and after a boss. A shop sells ${eco.fence.relics}, for ${eco.relicPrice.common} to ${eco.relicPrice.rare} coin.`,
      "Under a part you are offered your deck is drawn small, and the cards it works with are lit.",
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

/** The questions, by the page that answers them, in the order the page shows them. */
export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  "t:fight": [
    {
      id: "win-a-fight",
      q: "How do I win a fight?",
      a: "Play cards to build up your line, then land it on a foe. A card you play hurts nobody. The landing does, and when the last foe falls you have won.",
      also: [
        "How do I win?", "How do I beat them?", "How do I kill a foe?", "How do I kill them?", "How do I attack?", "How do I hit them?", "How do I beat the enemies?", "How do I beat an enemy?", "How do I hurt them?",
        "How do I do damage?", "How do I deal damage?", "How do fights work?", "How does a fight work?", "How do I play?", "How does this game work?", "What do I do in a fight?", "What do I do?", "What am I supposed to do?", "How do I defeat an enemy?",
        "How do I actually hurt people?", "How do you hurt people in this game?", "How do you actually hurt people in this game?", "How do I hurt anyone?", "How do I damage them?", "How do I damage an enemy?", "How do you win?", "How do you play this?", "How do I start?", "What's the point of the game?", "How do I make them lose health?", "How do I hit someone?",
      ],
    },
    {
      id: "take-a-card",
      q: "Is it bad to take a card?",
      a: `Only if your deck has no use for it. You draw ${draw} cards a turn, so each one you take makes the others come round less often. You can always leave all ${eco.offerSize}.`,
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
      a: "Foes have half as much health again, and most of their hits are twice as hard. You heal a little less between acts, and Undo goes back less far. Win on Hard, and Wheels has three boards for your next run.",
      also: [
        "What is harder on Hard?", "What's different on Hard?", "What does Hard do?", "What does Hard mode do?", "What is the difference between Regular and Hard?", "What's the difference between Regular and Hard?", "How much harder is Hard?", "How hard is Hard?", "Is Hard much harder?", "Should I play Hard?", "Should I play on Hard?",
        "Why should I play Hard?", "What do I get for winning on Hard?", "What do I get for playing Hard?", "Regular or Hard?", "Do foes have more health on Hard?", "Do they hit harder on Hard?",
      ],
    },
    {
      id: "in-one-turn",
      q: "Can I win a fight on the first turn?",
      a: "Yes. Nothing stops you if your line is big enough, not even against a boss.",
      also: ["Can I beat a boss in one turn?", "Can I win in one turn?", "Is a first-turn win allowed?", "Can I one shot a boss?"],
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
      also: ["Do I lose my line if I ride on?", "Do I lose my line when I ride?", "Do I lose my points if I ride on?", "Do I lose my points when I ride?", "Do I keep my line if I ride on?", "Do I keep my line?", "Does my line stay?", "Do I lose my line at the end of my turn?", "Does my line reset each turn?", "What happens to my line if I ride on?", "What happens to my line at the end of the turn?"],
    },
    {
      id: "line-next-fight",
      q: "Does my line carry over to the next fight?",
      a: "No. When the fight is won the line and the bar are gone, and you start the next one with nothing up.",
      also: [
        "Do I keep my line for the next fight?", "Do I keep my line after a fight?", "Does the line stay after a fight?", "Do I keep my bar for the next fight?", "Does the bar carry over to the next fight?", "What happens to my line when the fight ends?",
        "What happens to my line at the end of the fight?", "What happens to my line after the fight?", "What happens to my line when I win?", "What happens to my points when the fight ends?", "Do I lose my line when the fight ends?", "Does my line reset after a fight?", "Does my line stay for the next fight?",
      ],
    },
    {
      id: "take-it-back",
      q: "Can I take a card back?",
      a: "Yes, with Undo. On Regular it goes back over anything, as far as the last act's boss: hold it to see the whole way. On Hard it takes back what you just played, and at a stop whatever you bought, took or fixed. There it can't once you were shown something new, such as a card you drew, or have ended your turn.",
      also: [
        "Can I undo?", "Can I undo a card?", "Can I undo a move?", "Can I undo my turn?", "Can I undo a play?", "Can I take back a card?", "Can I take back a move?", "How do I undo?", "How do I undo a card?", "How do I take back a card?", "Why can't I undo?", "Is there an undo?", "I played the wrong card, can I take it back?",
        "Misclicked, can I go back?", "I misclicked, can I go back?", "I misclicked, can I undo?", "I misclicked", "Can I go back?", "Can I go back a step?", "I played the wrong card, can I undo it?", "I played the wrong card", "I clicked the wrong card", "Can I undo a landing?",
        "Can I undo a purchase?", "Can I undo in the shop?", "I bought the wrong card", "I took the wrong card", "Can I give back what I bought?", "Can I return a card to the shop?", "Can I undo a debt?", "Can I undo a rest?", "How far does Undo go back?", "How far can I go back?", "Can I undo a whole fight?", "Can I undo my last turn?", "Can I start the fight again?", "Can I try a fight again?",
      ],
    },
  ],
  "t:land": [
    {
      id: "when-to-land",
      q: "When should I land?",
      a: `When it drops a foe, or when waiting costs you more than it gives. A foe you drop doesn't hit back. A turn you wait brings one more hit, ${closing(0)}, then ${closing(1)}, then ${closing(2)}.`,
      also: [
        "When do I land?", "Should I land or ride on?", "Should I land now?", "Should I land every turn?", "Is it better to land or ride?", "Is it better to land or ride on?", "Is it better to wait or land?", "Is it better to wait or land now?", "Is it better to land now or wait?",
        "Should I land now or wait?", "Should I wait or land?", "When is it best to land?", "When is a good time to land?", "Should I ride or land?", "When should I ride on and when should I land?", "How long should I ride?", "How long should I wait before I land?",
        "When is the right moment to land?", "When is the right time to land?", "What's the best time to land?", "How do I know when to land?", "How long should I wait to land?",
      ],
    },
    {
      id: "play-on-after-landing",
      q: "Can I play on after I land?",
      a: `No. Landing ends your turn. Only a card that lands the line for you lets you go on, and ${card("stomp")} is one.`,
      also: ["Can I play more cards after landing?", "Can I play cards after I land?", "Can I land twice in a turn?", "Can I land twice?", "Can I land more than once a turn?", "Can I keep playing after I land?", "Does landing end my turn?", "Does landing end the turn?", "How do I land without ending my turn?", "How do I land twice in one turn?", "Is my turn over when I land?"],
    },
    {
      id: "landing-empties",
      q: "What do I lose when I land?",
      a: "The line and the bar. You keep your Grip and your Styles, and the foes start closing in from the bottom again.",
      also: ["What happens when I land?", "What happens after I land?", "What happens to the bar when I land?", "What happens to my line when I land?", "Do I lose my line when I land?", "Do I lose my bar when I land?", "Does landing empty the bar?", "What do I keep when I land?"],
    },
    {
      id: "spare-damage",
      q: "What happens to damage left over?",
      a: "It goes on to the next foe on the right, then round from the left. Each one's Block stops some of it.",
      also: [
        "What happens to extra damage?", "What happens to spare damage?", "What happens to the leftover damage?", "What happens to overkill?", "Does leftover damage hit the next guy?", "Does extra damage hit the next foe?", "Does extra damage carry over?", "Does spare damage carry on?", "Does damage carry over?",
        "Does damage carry over to the next enemy?", "Is extra damage wasted?", "Is the extra damage lost?", "Is overkill wasted?", "How do I hit more than one enemy?", "How do I hit all the enemies?", "Can I hit more than one foe?", "Does a landing hit everyone?", "Does my landing hit all of them?",
        "If I overkill one does the rest hit the others?", "If I overkill one, does the rest carry over?", "Does overkill carry over?", "Does overkill hit the others?", "Does extra damage hit the others?", "Does the rest hit the next one?", "Does spare damage carry over?", "Can I hit two foes at once?", "Can I hit everyone at once?", "Does landing hit everyone?",
      ],
    },
    {
      id: "the-sum",
      q: "How is my damage worked out?",
      a: "Add up the points of your tricks and multiply them. Then add the damage of your plain cards, the ones with no symbol. That's the hit, and their Block comes off it.",
      also: ["How is damage worked out?", "How is damage calculated?", "How does damage work?", "How is my landing worked out?", "How is the damage calculated?", "How do points work?", "How much damage will I do?", "How much damage do I do?", "How does scoring work?", "What is the damage formula?"],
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
      a: "There's nothing in your line. Play a card first, or ride on to end your turn. If somebody has grabbed you, he is the only one you can land on.",
      also: [
        "Why can't I land on him?", "Why can't I land on the other one?", "Why can't I land on anyone else?", "Why is land greyed out?", "Why can't I hit the other foe?", "Why can't I pick another foe?", "Can I land with nothing in the line?",
        "It won't let me land", "I can't land", "Why won't it let me land?",
      ],
    },
  ],
  "t:health": [
    {
      id: "past-my-block",
      q: "Why did I lose health I had blocked?",
      a: `You wiped out. One hit got past your Block while you rode with no Grip. That takes ${t.wipeOut.hp} more health, and Block does nothing against it.`,
      also: [
        "Why did I lose health through Block?", "Why did I lose health when I had Block?", "Why did I lose more health than the hit?", "Why did I lose more health?", "Why did I lose extra health?", "Why did I take more damage than it said?", "Why did I take extra damage?", "Why did I take damage through Block?",
        "Why did my Block not work?", "Why didn't my Block work?", "Why did I still take damage?", "Why did I lose 4 health?", "I had enough Block but still got hurt?", "I blocked it but still lost health?", "I had Block but lost health?", "I blocked everything and still lost health, why?", "Why does Block not stop everything?",
        "Took damage even though I had armor", "I took damage even though I had Block", "Why did I take damage even though I had Block?", "Why did I take damage when I had Block?", "I had Block and still took damage", "I blocked and still took damage", "Why am I hurt when I had Block?", "Why did my Block do nothing?", "Why does my Block not work?",
      ],
    },
    {
      id: "heal",
      q: "How do I heal?",
      a: `At a Rest. It gives back three tenths of your most health, ${restHeals} as you start. Beating an act's boss heals you too, and by more. Winning any other fight heals nothing.`,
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
      also: ["Do I lose my line if I wipe out?", "Do I lose my cards when I wipe out?", "Does a wipe-out lose my line?", "Does wiping out end my line?", "What happens when I wipe out?", "What happens if I wipe out?", "What do I lose when I wipe out?", "Is it bad to wipe out?", "How bad is a wipe-out?"],
    },
    {
      id: "empty-line-wipe-out",
      q: "Can I wipe out with an empty line?",
      a: "No. With nothing up there's nothing to fall off. Their hits still hurt.",
      also: ["Can I wipe out with no line?", "Can I wipe out with nothing in the line?", "Do I need Grip with an empty line?", "Do I wipe out if my line is empty?"],
    },
  ],
  "t:grip": [
    {
      id: "grip-lasts",
      q: "Do I keep my Grip after I land?",
      a: "Yes. It lasts until the fight ends. It only goes when something spends it.",
      also: ["Does Grip stay after I land?", "Do I lose Grip when I land?", "Do I lose my Grip when I land?", "Does Grip last?", "How long does Grip last?", "Does Grip carry over to the next turn?", "Does Grip stay between turns?", "Do I keep Grip?", "Does landing take my Grip?"],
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
  ],
  "t:decay": [
    {
      id: "symbols-came-off",
      q: "Why did symbols come off my bar?",
      a: "Because you rode on. After every ride the bar loses one symbol of each kind on it, unless a flip saves it. Your points never go down.",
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
      a: "Yes. It's a hit like any other. It comes first, before the foes' own.",
      also: ["Can I block the closing-in hit?", "Does Block work on the closing-in hit?", "Is the closing-in hit blocked by Block?", "Does Block work when they close in?"],
    },
  ],
  "t:spin": [
    {
      id: "two-spins-one-card",
      q: "Do two spins from one card count twice?",
      a: `Yes. What counts is how many are on the bar, not where they came from. One spin makes a landing ${times(spun(1))}, two make it ${times(spun(2))}.`,
      also: ["Does a card with two spins count twice?", "Do two spins on one card count as two?", "Do two spins on a card both count?", "If a card has two spins do they both multiply?", "If a card has two spins do both count?", "Does a 360 count as two spins?", "Does every spin count?", "Do both spins count?", "Do spins from one card count twice?", "Do spins add up?", "Do spins stack?"],
    },
    {
      id: "three-spins-or-four",
      q: "Do I need four spins?",
      a: `Get the fourth if you can. It's the big one: three spins land at ${times(spun(3))}, four at ${times(spun(4))}. But if ${times(spun(3))} drops him now, land.`,
      also: ["Do I need four spins or is three fine?", "Is three spins enough?", "Are three spins enough?", "Is it worth getting four spins?", "Is it worth waiting for four spins?", "Should I wait for four spins?", "How many spins should I have?", "How many spins do I need?", "Why do I want four spins?"],
    },
    {
      id: "past-four-spins",
      q: "Is it worth having more than four spins?",
      a: `Yes, but the big step is behind you. Four spins multiply by ${t.spin.plain.at720}, and each one after that adds ${t.spin.plain.past}. There's no top.`,
      also: [
        "Do more than four spins do anything?", "Does a fifth spin do anything?", "Does a fifth spin count?", "Is there a limit to spins?", "Is there a maximum number of spins?", "How many spins can I have?", "Is more than four spins worth it?", "What happens past four spins?", "What happens with more than four spins?",
        "Is four spins the most?",
      ],
    },
  ],
  "t:bar": [
    {
      id: "bigger-multiplier",
      q: "How do I get a bigger multiplier?",
      a: `Put more on the bar. Every symbol adds ${t.adds.perTrick}, spins multiply on top of that, and having two, three or four kinds adds ${t.adds.kinds[2]}, ${t.adds.kinds[3]} or ${t.adds.kinds[4]}. There's no top to it.`,
      also: [
        "How do I raise the multiplier?", "How do I raise my multiplier?", "How do I get a higher multiplier?", "How do I get a big multiplier?", "How does the multiplier work?", "How is the multiplier worked out?", "How do I do more damage?", "How do I do big damage?", "How do I deal more damage?", "How do I hit harder?", "How do I get bigger landings?",
        "What's the biggest multiplier I can get?", "What's the biggest multiplier?", "What's the highest multiplier?", "What's the best multiplier?", "What raises the multiplier?", "What makes the multiplier go up?", "What does the multiplier count?", "Is there a limit to the multiplier?", "How big can the multiplier get?", "How high can the multiplier go?",
        "How do I get a huge multiplier?", "How do I get a high multiplier?", "How do I make my multiplier bigger?", "How do I make the multiplier go up?", "How do I build up the multiplier?", "How do I land for a lot?", "How do I get a huge hit?", "How do I hit really hard?", "How do I do huge damage?", "How do I get a really big landing?",
      ],
    },
    {
      id: "one-kind-or-a-mix",
      q: "Should I play one kind of trick or a mix?",
      a: `Either works. Four spins land at ${times(spun(t.seven20))}, one of each kind at ${times(mixed)}. Look at what your parts want and go that way.`,
      also: ["Should I play one kind or mix?", "Should I mix my tricks?", "Should I mix kinds?", "Should I mix tricks?", "Should I stick to one kind?", "Should I stick to one kind of trick?", "Is it better to mix or play one kind?", "Is it better to play one kind of trick?", "Is it good to mix kinds?", "Which kind is best?", "Which kind of trick is best?", "Which kind should I play?", "What deck should I build?", "What kind of trick is best?"],
    },
  ],
  "t:trick": [
    {
      id: "ollie-multiplied",
      q: `Is an ${card("ollie")} multiplied?`,
      a: "No. It has no symbol, so it's no trick. Its damage goes on after the multiplying.",
      also: ["Does the multiplier work on an Ollie?", "Does spin multiply an Ollie?", "Do spins multiply my Ollie?", "Is an Ollie a trick?", "Does an Ollie count as a trick?", "Why is my Ollie not multiplied?", "Why isn't my Ollie multiplied?", "Why does spin not multiply my Ollie?", "Are plain cards multiplied?", "Do plain cards get multiplied?", "Are Ollies bad?", "Is Ollie a trick?"],
    },
  ],
  "c:ollie": [
    {
      id: "is-an-ollie-worth-it",
      q: `Is an ${card("ollie")} worth playing?`,
      a: `Only with energy to spare. It adds its ${POOL.ollie.points![0]} and nothing multiplies them. A trick adds to the multiplier too, so play tricks first, and take your Ollies out when you can.`,
      also: ["Is Ollie good?", "Is an Ollie any good?", "Is an Ollie good?", "Are Ollies good?", "Are Ollies bad?", "Are Ollies worth playing?", "Should I play Ollies?", "Should I play an Ollie?", "Should I keep my Ollies?", "What's the point of an Ollie?", "Is it worth playing an Ollie?"],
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
  ],
  "t:stale": [
    {
      id: "trick-did-not-count",
      q: "Why did my trick not count?",
      a: "Most often because that very card is in your line already: you drew it again and played it again. It counts half, then a quarter, then nothing, until you land. Another card of the same name counts in full. A foe can do it as well, and then it says so on him.",
      also: [
        "Why did my trick do nothing?", "Why did this trick not count?", "Why did my trick score nothing?", "Why didn't my trick count?", "Why does my trick not count?", "Why did my card do less?", "Why did my card count half?", "Why is my card worth half?", "Why is my card worth less?",
        "Can I play the same card twice?", "Does the same card count twice?", "What happens if I play the same card twice?", "The same card twice", "Why did my card give no points?", "Why did my trick give less?", "Why did I get no points for a trick?",
      ],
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
        "Does Block stay?", "Does Block stay for next turn?", "Does Block last?", "Does Block carry over?", "Does Block carry over to the next turn?", "Do I keep my Block?", "Do I keep Block?", "Do I lose my Block?", "Do I lose Block every turn?", "Does my Block stay?", "How long does Block last?", "How do I keep my Block?", "How do I keep Block?", "Why did my Block go?", "Why did my Block disappear?", "Where did my Block go?",
        "Do I keep my shield between turns?", "Do I keep my Block between turns?", "Does Block stay between turns?", "Do I keep Block for the next turn?", "Do I lose my Block every turn?", "Why is my Block gone?", "My Block is gone", "Does Block add up over turns?",
      ],
    },
  ],
  "t:god-trick": [
    {
      id: "do-a-god-trick",
      q: "How do I do a god trick?",
      a: `Get ${numberWord(t.seven20)} of one kind on the bar, and more of it than of any other. Then ride on. With spins you land instead, and that's a ${GOD_TRICK_NAME.seven20}.`,
      also: ["How do I get a god trick?", "How do I do god tricks?", "How do I do a 720?", "How do I get a 720?", "How do I do Last Rail?", "How do I do Dead Hang?", "How do I do Four Under?", "How do I do an Ultimate?", "How do I get an Ultimate?", "When do I get a god trick?"],
    },
  ],
  "t:boss": [
    {
      id: "got-up-again",
      q: "Why did he get up again?",
      a: `Some of the big ones do, each in his own way, and it says so on him. If it says ${getsUpTrait.name}, you felled him with fewer than ${numberWord(KEEPS_DOWN)} kinds of trick on the bar. He is up with half his health.`,
      also: [
        "He got up again: why?", "He got up again?", "He got back up, why?", "Why did he get back up?", "Why did he get up?", "Why did he come back?", "Why did he come back to life?", "Why did the boss get up again?", "Why did the boss get back up?", "Why did the boss come back?", "Why did the boss come back to life?", "Why didn't he die?", "Why did he not die?", "Why is he still alive?",
        "Why did it get up again?", "Why did she get back up?", "Why did the foe get back up?", "Why did the enemy come back to life?", "The boss came back to life?", "The huntsman came back to life", "The huntsman got back up?", "The cook got back up?", "Why did the huntsman get back up?", "Why did the cook get back up?", "Why did Suet get back up?", "Why did the huntsman come back?", "Why did the cook come back to life?", "What does Gets Back Up mean?",
        "Boss stood back up with half health??", "The boss stood back up", "Why did the boss stand back up?", "Why did the boss stand up again?", "The boss got back up with half health", "Why did the boss come back with half health?", "I killed him and he got back up", "I beat him and he got up again", "He got back up", "The boss came back",
      ],
    },
    {
      id: "keep-him-down",
      q: "How do I keep him down?",
      a: `If it says ${getsUpTrait.name} on him, have ${numberWord(KEEPS_DOWN)} kinds of trick on the bar when you land the blow that fells him. Then he stays down for good. Another gets up for another reason: read what it says on him.`,
      also: [
        "How do I keep him from getting up?", "How do I keep him from getting back up?", "How do I stop him getting up?", "How do I stop him getting back up?", "How do I stop him from getting back up?", "How do I stop the boss getting back up?", "How do I stop it getting back up?", "How do I kill him for good?", "How do I finish him?", "How do I finish him off?", "How do I put him down for good?",
        "How do I keep the boss down?", "How do I keep a foe down?", "How do I keep the huntsman down?", "How do I keep the cook down?", "How do I beat someone who gets back up?", "What keeps him down?",
        "How do I make sure he stays dead?", "How do I make sure he stays down?", "How do I make him stay dead?", "How do I make him stay down?", "What stops him getting up?",
      ],
    },
    {
      id: "gets-up-once",
      q: "Will he keep getting up?",
      a: `If it says ${getsUpTrait.name} on him, once, and that's it: fell him again any way you like. Others get up every time, until you have done what it says on them.`,
      also: ["Does he get up every time?", "Does he keep getting up?", "How many times does he get up?", "How many times does he get back up?", "How many times can he get up?", "Will he get up again?", "Does he get back up twice?", "Can he get up twice?"],
    },
  ],
  "t:act": [
    {
      id: "how-long-is-a-run",
      q: "How long is a run?",
      a: `${numberWord(game.content.acts.length).replace(/^./, (c) => c.toUpperCase())} acts. The first ${numberWord(game.content.acts.length - 1)} are a map with a boss at the end. The last is one Rest and one fight.`,
      also: ["How many acts are there?", "How many acts?", "How long is the game?", "How many bosses are there?", "How many levels are there?", "How far is it to the end?", "How much is left of the run?", "When does the run end?", "Which act is the last?"],
    },
  ],
  "t:draw-pile": [
    {
      id: "what-i-start-with",
      q: "What is in my deck when I start?",
      a: `${numberWord(STARTER.length).replace(/^./, (c) => c.toUpperCase())} cards: ${counted(STARTER)}. On Hard there is a ${game.content.cards[game.content.hardJunk]!.name} as well, and it does nothing.`,
      also: ["What do I start with?", "What cards do I start with?", "What is the starting deck?", "The starting deck", "Starting deck", "Starter deck", "Starter cards", "What is my starting deck?", "What are the starter cards?", "Which cards do I start with?"],
    },
  ],
  "t:hard-fight": [
    {
      id: "hard-fight-worth-it",
      q: "Is a hard fight worth it?",
      a: `Yes, if you have the health for it. It pays a board part, one of ${eco.eliteRelicOffer}, and ${pays("elite")} coin. A plain fight pays ${pays("normal")} and, after your first, no part.`,
      also: ["Should I do hard fights?", "Should I take a hard fight?", "Should I fight a hard fight?", "Are hard fights worth it?", "Should I go for hard fights?", "What do I get from a hard fight?", "What do I get for a hard fight?", "Should I avoid hard fights?", "Why would I do a hard fight?"],
    },
  ],
  "u:parts": [
    {
      id: "parts-ask",
      q: "What do the parts ask of my deck?",
      a: "Some are for one kind of card. Under one of those is your deck, drawn small, with the cards it works with lit and counted. The rest ask nothing of any one card. Of three you're offered, one always suits what you have.",
      also: [
        "What do parts want from my deck?", "Which part should I take?", "Which part should I pick?", "Which part should I choose?", "Which part is best?", "Which parts are good?", "How do I choose a part?", "How do I pick a part?", "How do I know which part to take?", "How do I know if a part is good?", "What are the little cards under a part?", "What do the lit cards mean?",
        "What are the lit cards under a part?", "Which board part should I take?", "What part should I take?",
      ],
    },
    {
      id: "picky-about-parts",
      q: "Are more parts better?",
      a: "Yes, as a rule. A part takes no place in your deck, and all you have work in every fight. But you only get one of the three you're shown, so take the one your deck works with.",
      also: ["Are more parts better or should I be picky?", "Should I be picky about parts?", "Should I be picky with parts?", "Should I take every part?", "Should I always take a part?", "Should I take a part?", "Can I have too many parts?", "Can I take more than one part?", "Can I take all the parts?", "Is there a limit to parts?", "Do parts stack?", "How many parts can I have?", "Is it good to have many parts?"],
    },
    {
      id: "get-parts",
      q: "How do I get more parts?",
      a: `One of ${eco.eliteRelicOffer} after your first fight, after every hard fight and after every boss. A shop has ${eco.fence.relics} for sale, for ${eco.relicPrice.common} to ${eco.relicPrice.rare} coin.`,
      also: ["How do I get a part?", "How do I get parts?", "Where do I get parts?", "Where do I find parts?", "Where can I get parts?", "When do I get a part?", "When do I get another part?", "When do I get parts?", "Where do parts come from?", "Can I buy parts?", "Do fights give parts?"],
    },
    {
      id: "a-part-i-left",
      q: "Will a part I left be offered again?",
      a: "It can be. A part you leave stays among the rest and may turn up at any later offer or shop. Only one you own is never offered again.",
      also: ["Will a part I refused come back?", "If I leave a part, is it gone?", "Do parts I skip come back?", "Can I get a part I skipped later?", "Why am I offered the same part again?", "Why do I keep seeing the same parts?"],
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
  ],
  "t:the-crowd": [
    {
      id: "crowd-counts",
      q: "What does the crowd count?",
      a: `The cards of the kind you called. The first adds ${crowdAdds(t, 1)} to your multiplier, the second ${crowdAdds(t, 2) - crowdAdds(t, 1)}, the third ${crowdAdds(t, 3) - crowdAdds(t, 2)}, and so on. A card counts once, however many symbols it has.`,
      also: ["What does the crowd do?", "What does the crowd want?", "How does the crowd work?", "How does the crowd bonus work?", "How does the crowd count?", "What counts for the crowd?", "Does a card with two symbols count twice for the crowd?", "Does the crowd count symbols?", "Does the crowd count cards or symbols?", "How much does the crowd add?"],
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
  "u:undercity": [
    {
      id: "end-of-the-undercity",
      q: "What do I get for the last fight in the undercity?",
      a: "A board part you can get nowhere else, on top of what a hard fight pays. It isn't the same one every run.",
      also: [
        "Who comes up with me from the undercity?", "Who comes with me from the undercity?", "Who comes back up with me?", "Who comes up with me?", "Who joins me in the undercity?", "Can someone come with me from the undercity?", "What do I get at the end of the undercity?", "What's at the end of the undercity?", "What do I win in the undercity?",
        "Is it worth beating the last guy in the undercity?", "Is the last fight in the undercity worth it?", "Is the hard fight in the undercity worth it?", "Should I do the last fight in the undercity?", "Should I fight the last one in the undercity?", "What do I get for beating the last guy in the undercity?", "Who is at the end of the undercity?",
      ],
    },
    {
      id: "must-i-go-down",
      q: "Do I have to go down to the undercity?",
      a: "No. It's a side road, and the street goes on without you. Down there are two fights at double pay and a Stash. Then you climb out, or stay for one hard fight more.",
      also: ["Do I have to go to the undercity?", "Should I go to the undercity?", "Should I go down to the undercity?", "Should I go down?", "Is the undercity worth it?", "Is it worth going to the undercity?", "Is it worth going down?", "Can I skip the undercity?", "Can I leave the undercity early?", "What is down there?", "What's in the undercity?", "What do I get in the undercity?", "How do I get out of the undercity?", "How do I leave the undercity?", "How do I get to the undercity?", "Why go to the undercity?", "Where is the undercity?"],
    },
  ],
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
  ],
  "t:roped": [
    {
      id: "no-grinds",
      q: "Why can't I play my grinds?",
      a: "You've been roped. It's this turn only. Play something else, and next turn they work again.",
      also: ["Why can't I play a grind?", "Why can't I grind?", "Why can't I play grinds?", "Why are my grinds greyed out?", "How long am I roped?", "How long does roped last?"],
    },
  ],
  "t:style": [
    {
      id: "style-and-the-line",
      q: "Do I have to land a Style?",
      a: "No. A Style never joins the line. It works from the moment you play it until the fight ends.",
      also: ["Does a Style go in the line?", "Is a Style a trick?", "Do Styles stay after I land?", "Do I lose a Style when I land?", "Do I lose my Style when I land?", "Does a Style stay after I land?", "How long does a Style last?", "Do Styles last all fight?"],
    },
  ],
  "t:discard-pile": [
    {
      id: "cards-not-played",
      q: "Do I lose the cards I don't play?",
      a: "No. They go to your discard pile and come round again when the draw pile runs out. Next turn you draw a new hand.",
      also: ["Do I lose cards I don't play?", "What happens to cards I don't play?", "What happens to the cards I don't play?", "What happens to my hand?", "What happens to my hand at the end of the turn?", "Do I keep my hand?", "Do I keep cards I don't play?", "Do I keep my cards for the next turn?", "Can I keep cards for next turn?", "Can I save a card for the next turn?", "Where do my cards go?"],
    },
  ],
  "t:shop": [
    {
      id: "what-a-shop-costs",
      q: "What does a shop cost?",
      a: `A card costs ${eco.cardPrice.common} coin, an uncommon one ${eco.cardPrice.uncommon} and a rare one ${eco.cardPrice.rare}. A card that is already fixed costs half as much again, and one card is at half price. A board part costs ${eco.relicPrice.common} to ${eco.relicPrice.rare}. The first card you have taken out of your deck costs ${eco.removal.base}.`,
      also: ["How much does the shop cost?", "How much is a card?", "How much does a card cost in the shop?", "How much is a board part?", "What can I buy?", "What does the shop sell?", "What do things cost in the shop?", "Prices in the shop", "Shop prices", "What should I buy?"],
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
      also: ["Does energy carry over?", "Does energy carry over to the next turn?", "Do I keep my energy?", "Do I lose energy I don't use?", "Can I save energy?", "Can I save energy for the next turn?", "How much energy do I get?", "How much energy do I have?", "What happens to unused energy?"],
    },
  ],
  "t:blessing": [
    {
      id: "take-a-blessing",
      q: "Should I take a blessing?",
      a: `Yes, if you can pay for it. It works at once and it's yours for good. But its god's Bailiff comes to every fight and hits you, twice as hard each turn, until you land what the gods ask.`,
      also: [
        "Should I take the blessing?", "Should I take blessings?", "Should I take the dark gods' blessing?", "Should I take the gods' blessing?", "Should I take the dark gods' offer?", "Should I take the gods' offer?", "Should I take a blessing from the dark gods?", "Is a blessing worth it?", "Are blessings worth it?", "Is it bad to take a blessing?", "What's the catch with blessings?",
        "Should I deal with the dark gods?", "Should I trust the dark gods?", "What does a blessing cost?", "What do blessings cost?",
        "Are the dark gods' gifts a trap?", "Are blessings a trap?", "Are the gifts a trap?", "Is a blessing a trap?", "Are blessings bad?", "Are blessings good?", "Is there a catch to blessings?", "Are the dark gods bad?", "Should I say no to the dark gods?", "What's the downside of a blessing?",
      ],
    },
    {
      id: "hand-a-blessing-back",
      q: "Can I give a blessing back?",
      a: "No. Once you take it, it's yours, and so is the debt. You can walk on past the offer and owe nobody.",
      also: ["Can I hand a blessing back?", "Can I return a blessing?", "Can I get rid of a blessing?", "How do I get rid of a blessing?", "Can I say no to the gods?", "Can I refuse a blessing?", "Do I have to take a blessing?", "Can I lose a blessing?", "Do I lose the blessing when I pay?"],
    },
  ],
  "t:debt": [
    {
      id: "pay-a-debt",
      q: "How do I pay a debt?",
      a: "Land the feat the gods ask in this act, with that god's kind in it. In Act 1 that's four of one kind, or one each of three.",
      also: ["How do I pay my debt?", "How do I pay off a debt?", "How do I pay the debt?", "How do I clear a debt?", "How do I clear my debt?", "How do I get rid of a debt?", "How do I get rid of debt?", "How do I get out of debt?", "How do I get rid of a Bailiff?", "How do I get rid of the Bailiff?", "How do I get rid of Bailiffs?", "How do I stop the Bailiff?", "How do I stop the Bailiffs?", "How do I pay a Bailiff?", "How do I pay the Bailiff?", "How do I beat the Bailiff?", "Can I pay with coin?", "Can I pay a debt with coin?"],
    },
    {
      id: "after-paying",
      q: "What happens when I pay a debt?",
      a: "His Bailiff leaves and doesn't come back. You keep the blessing.",
      also: ["What happens after I pay a debt?", "What happens when I pay my debt?", "What happens when a debt is paid?", "What happens to the Bailiff when I pay?", "What do I get for paying a debt?", "Why should I pay a debt?", "Why pay a debt?", "Is it worth paying a debt?"],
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
      id: "two-bailiffs",
      q: "Do all my Bailiffs come at once?",
      a: `No. As a fight starts, ${numberWord(d.bailiff.door[0])} stands there in Act 1, ${numberWord(d.bailiff.door[1])} in Act 2, ${numberWord(d.bailiff.door[2])} in Act 3 and ${numberWord(d.bailiff.door[3])} at the Last Park, the oldest debts first. One more walks in each turn.`,
      also: ["Do the Bailiffs all come at once?", "Do all the Bailiffs come at once?", "How many Bailiffs come?", "How many Bailiffs come to a fight?", "Which Bailiff comes first?", "What happens if I owe two debts?", "What happens if I have two debts?", "Why did another Bailiff walk in?"],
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
