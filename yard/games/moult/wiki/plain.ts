// The plain things a newcomer asks before any of those in questions.ts, which are about one thing with another. They stand
// under them on the same pages. Every number is read from the pack.

import { RACK } from "../../../packages/core/src/index.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { QUESTIONS } from "./questions.ts";
import { N, card, relic } from "./reads.ts";

const { economy: eco, tuning } = game.content, { wears, limbs } = N;

const PLAIN: Readonly<Record<string, readonly Question[]>> = {
  "t:holds": [
    { id: "shell-quiet", q: "Should I put on Shell when nobody is about to hit me?", a: "Yes. It is still on you next turn, and a moult then gives twice as much for it.", also: ["is shell wasted", "block when nothing attacks"] },
    { id: "shell-start", q: "Why do I have Shell on before I have played a card?", a: `You walk into every fight with ${wears} on.`, also: ["how much shell do I start with"] },
  ],
  "t:moult": [
    { id: "moult-first", q: "Should I attack first or moult first?", a: "Moult first, most of the time. The Might it gives counts only for the hits you make after it. But a hit that kills now may save you a turn, and your Shell keeps for a bigger moult.", also: ["order of moult and attack"] },
    { id: "moult-after", q: "What stops the blows after I have moulted?", a: `Not much, until you put on new Shell. The ${relic("wedge")}, which you start with, halves them once a fight. Keep a card that gives Shell, or moult on a turn when little is coming.`, also: ["I die after moulting", "naked after a moult", "is moulting dangerous"] },
  ],
  "t:soft": [
    { id: "soft-how", q: "How do I get Soft?", a: "Have no Shell on. You are Soft after a moult, and when the foes have knocked the last of it off.", also: ["what makes me soft", "why can't I play this card"] },
    { id: "soft-good", q: "Is it bad to be Soft?", a: `Every blow lands on you, so it is dangerous. But some cards are only good then. ${card("slip")} makes the next hit miss.`, also: ["why would I want to be soft"] },
  ],
  "t:limb": [
    { id: "limb-lost", q: "How do I lose a limb?", a: `Some foes tear one off, and some of your own cards cost one. ${card("arm")} is such a card.`, also: ["where did my arm go", "why did I lose an arm"] },
    { id: "limb-all", q: "What happens if I lose every limb?", a: `You can't. Of your ${limbs} you never lose the last.`, also: ["no limbs left", "do I die without limbs"] },
  ],
  "t:energy": [
    { id: "energy-save", q: "Can I save energy for the next turn?", a: `No. What you don't use is gone, and you get ${eco.energy} again.`, also: ["does energy carry over"] },
    { id: "energy-hand", q: "Do I keep the cards I haven't played?", a: `No. They go when your turn ends, and you draw ${tuning.draw} new ones. They come round again when you have drawn all the others.`, also: ["what happens to my hand", "discard at end of turn"] },
    { id: "hand-most", q: "How many cards can I hold?", a: `${eco.handCap}. What you would draw past that stays where it is.`, also: ["hand size", "maximum hand", "why did I draw fewer cards"] },
    { id: "plays-most", q: "How many cards can I play in a turn?", a: `${eco.playsPerTurn.limit}. From the ${eco.playsPerTurn.shownFrom}th on, a sign under you says how many are left.`, also: ["card limit per turn", "why can't I play any more cards"] },
  ],
  "t:goes": [
    { id: "goes-back", q: "Do I get a card back that is gone once played?", a: "Yes, in the next fight. It is out only until this one ends.", also: ["did I lose my card for good"] },
  ],
  "t:exposed": [
    { id: "exposed-long", q: "How long does Cracked last?", a: "As many turns as its number says. It goes down by 1 each turn, and a foe keeps all of it on the turn you put it on.", also: ["when does cracked end"] },
  ],
  "t:stop-rest": [
    { id: "heal", q: "How do I heal?", a: `A rest gives back ${eco.restHeal / 100}% of your health. On Regular you also heal ${eco.healAfterCase.regular} after each fight you win, and everything when a boss falls.`, also: ["get health back", "how do I get hp", "low health"] },
    { id: "rest-which", q: "Should I heal or upgrade a card?", a: "Heal if you are badly hurt and the next stop is a boss. Early in an act, with most of your health left, an upgrade is worth more.", also: ["rest or upgrade"] },
  ],
  "t:stop-shop": [
    { id: "card-out", q: "How do I get a card out of my deck?", a: `Pay for it in a shop. The first costs ${eco.removal.base} pearls, and each one after it ${eco.removal.step} more.`, also: ["remove a card", "make my deck smaller", "delete a card"] },
    { id: "jars", q: "What is a jar?", a: `A thing you use once in a fight, on your turn, for no energy. You can carry ${RACK}. Shops sell them, and some fights leave one.`, also: ["potion", "how do I use a jar", "where do I get jars"] },
  ],
  "t:stop-fight": [
    { id: "card-none", q: "Do I have to take a card after a fight?", a: "No. Leave them all if none goes with what you have: a small deck shows you your best cards more often.", also: ["skip a card", "is it bad to take a card"] },
  ],
  "t:stop-hard": [
    { id: "hard-worth", q: "Is a hard fight worth it?", a: "It always pays a relic, which a plain fight never does. Go when you have most of your health, and not when you are hurt.", also: ["should I fight elites", "how do I get relics"] },
  ],
  "t:stop-event": [
    { id: "event-no", q: "Can I say no at an event?", a: "Yes. You can always walk on, and it costs nothing.", also: ["skip an event", "leave an event"] },
  ],
};

/** All that a page answers. */
export const ASKED: Readonly<Record<string, readonly Question[]>> = Object.fromEntries([...new Set([...Object.keys(QUESTIONS), ...Object.keys(PLAIN)])].map((page) => [page, [...(QUESTIONS[page] ?? []), ...(PLAIN[page] ?? [])]]));
