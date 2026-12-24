// Every card a deck can hold: the starter's and the plain sources here, the rest in content/pool/, a file a colour. How
// a card is written is content/pool/form.ts's; the pack makes each a card of core's (mechanics/fall/data.ts `cardDefOf`).

import { DRIFT } from "./pool/drift.ts";
import type { Cards } from "./pool/form.ts";
import { cost, follower, one, source, trick } from "./pool/form.ts";
import { GLOW } from "./pool/glow.ts";
import { GOLD } from "./pool/gold.ts";
import { HEAT } from "./pool/heat.ts";
import { NONE } from "./pool/none.ts";
import { SOURCES } from "./pool/sources.ts";

export type { NamedCard } from "./pool/form.ts";

/** The cards a run starts with, and the plain sources. */
export const STARTER_CARDS: Cards = {
  grouper: follower({
    name: "Bosun", animal: "grouper", rarity: "starter",
    fact: "He is a grouper. Groupers shake their heads at a moray to ask it along on a hunt.",
    cost: cost(1, "drift"), body: [2, 3],
    plain: {
      text: "When you play a trick, he has +1 power this turn.",
      rule: ["trick: pump(me,1,0)"],
    },
    practised: {
      text: "When you play a trick, he has +1 power this turn, and can strike and still guard.",
      rule: ["trick: pump(me,1,0); wake(me)"],
    },
  }),

  goatfish: follower({
    name: "Whisk", animal: "goatfish", rarity: "starter",
    fact: "He is a goatfish, and finds his food by feeling for it in the sand with two whiskers under his chin.",
    cost: cost(0, "glow"), body: [1, 2],
    plain: {
      text: "When he joins, look at the top two cards of your deck and take one.",
      rule: ["joins: look(2)"],
    },
    practised: {
      text: "When he joins or eats, look at the top two cards of your deck and take one.",
      rule: ["joins: look(2)", "eats: look(2)"],
    },
  }),

  rockfish: follower({
    name: "Rockfish", animal: "rockfish", rarity: "starter",
    fact: "Its spines are venomous, and some kinds live for two hundred years.",
    cost: cost(2), body: [2, 2],
    plain: {
      text: "A foe that hits it takes 1.",
      rule: ["struck: hit(it,1)"],
    },
    practised: {
      text: "A foe that hits it takes 1 and is Stung 1.",
      rule: ["struck: hit(it,1); sting(it,1)"],
    },
  }),

  wreckfish: follower({
    name: "Wreckfish", animal: "wreckfish", rarity: "starter",
    fact: "The young drift along under floating wreckage, and go down to the deep once they are big.",
    cost: cost(4), body: [4, 4], keywords: ["Young 3"],
    plain: {
      text: "Young 3. When it joins, drop 2 food.",
      rule: ["joins: drop(2)"],
    },
    practised: {
      text: "Young 3. When it joins, drop 1 food for each of your sources.",
      rule: ["joins: drop(sources)"],
    },
  }),

  nip: trick({
    name: "Nip", rarity: "starter",
    cost: cost(1),
    plain: {
      text: "2 damage to a foe. If that sinks it, drop 1 more food.",
      rule: ["cast: hit(aim,2,rich=1)"],
      ask: one("foe"),
    },
    practised: {
      text: "2 damage to a foe, and 1 more for each trick you played before it this turn.",
      rule: ["cast: hit(aim,2+tricks-1)"],
      ask: one("foe"),
    },
  }),

  scraps: trick({
    name: "Scraps", rarity: "starter",
    cost: cost(1),
    plain: {
      text: "Drop 2 food.",
      rule: ["cast: drop(2)"],
    },
    practised: {
      text: "Drop 2 food, and 2 more if anything sank this turn.",
      rule: ["cast: drop(2+2*(sunkany>0))"],
    },
  }),

  "source-glow": source({
    name: "Glow Source", rarity: "starter",
    gives: ["glow"], basic: true,
    text: "Gives 1 Glow mana each turn.",
  }),

  "source-drift": source({
    name: "Drift Source", rarity: "starter",
    gives: ["drift"], basic: true,
    text: "Gives 1 Drift mana each turn.",
  }),

  "source-heat": source({
    name: "Heat Source", rarity: "starter",
    gives: ["heat"], basic: true,
    text: "Gives 1 Heat mana each turn.",
  }),
};

/** Every card there is, by key, those not yet in the game too (content/pool.ts says which are). */
export const NAMED_CARDS: Cards = { ...STARTER_CARDS, ...GLOW, ...DRIFT, ...HEAT, ...GOLD, ...NONE, ...SOURCES };
