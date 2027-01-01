// The wiki's quick start (packages/wiki/src/pack.ts `differ`): what a player of other card games knows already, then what is
// not so here, each with its rules. Its numbers are the rules' own.

import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { game } from "../content/index.ts";
import { spinTimes } from "../mechanics/line/bar.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { numberWord } from "../mechanics/line/words.ts";

const t = lineTuning(game);
const eco = game.content.economy;
const closing = [0, 1, 2, 3].map((n) => t.closing.first * t.closing.times ** n);

export const START: NonNullable<PackWikiData["differ"]> = {
  lede: "Your cards build one line. Land it on a foe, or ride on and build it higher.",
  standard: [
    `Each turn you draw ${numberWord(game.content.tuning.draw)} cards and have ${numberWord(eco.energy)} energy to play them with.`,
    "Block stops hits until your next turn. Health you lose stays lost after the fight.",
    "You see what every foe will do before you end your turn.",
    `After a fight you take one of ${numberWord(eco.offerSize)} cards, or none.`,
    "Each act is a map of fights, shops and rests, with a boss at its end. In Act 3 it is always the Collector, and the map says from the start how he'll fight this time.",
  ],
  different: [
    { title: "A card hits nobody", text: "It goes into your line. When you land, the foe you pick takes the whole line, and what fells him carries on to the next.", rules: ["line.trick", "line.landing"] },
    { title: "Your turn ends when you land or ride on", text: `Landing spends the line. Riding on keeps it for next turn, but each turn you don't land they close in with one more hit: ${closing.slice(0, -1).join(", ")}, ${closing.at(-1)}, twice as much every time.`, rules: ["line.end", "line.closing"] },
    { title: "You need Grip to ride", text: `If they hurt you while your line rides, it costs a Grip. With none you wipe out: ${t.wipeOut.hp} more health, and ${numberWord(t.wipeOut.energy)} energy less next turn. Hand tricks give Grip, and Block keeps you from needing it.`, rules: ["line.grip", "line.wipe-out"] },
    { title: "Tricks multiply the landing", text: `Spins, grinds, hand tricks and flips each leave a symbol in your line, and every symbol makes the landing bigger. Mix the four kinds, or stack one: four spins alone make a 720, which multiplies by ${spinTimes(t, t.seven20, false) + t.seven20 * t.adds.perTrick}.`, rules: ["line.spin", "line.mix", "line.ultimate"] },
    { title: "Every fight has a place", text: "Some places have a trick of their own that pays when you do it. It is said large as the fight opens, and its sign stays in the top left corner.", rules: ["line.spot"] },
    { title: "The gods' gifts are debts", text: "A blessing is strong and works at once. For three stops nobody comes for it. Then its god's daemon is on your road. Beat him and you're quits. Go round him, and he stands beside the act's boss.", rules: ["debt.debt", "debt.road", "debt.gate", "debt.feat"] },
  ],
};
