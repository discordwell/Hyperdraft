// Glow's cards: many small bodies at once, lights that flash, and a second time for what joins.

import type { Cards } from "./form.ts";
import { cost, follower, one, trick } from "./form.ts";

export const GLOW: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  krill: follower({
    name: "Krill", animal: "krill", rarity: "common", step: 2, builds: ["shoal", "rise"], starts: true,
    cost: cost(0, "glow"), body: [1, 1], keywords: ["Shoal"],
    plain: {
      text: "Shoal. As it joins, a fry joins too if another follower joined this turn.",
      rule: ["joins if joined>1: fry(1)"],
    },
    practised: {
      text: "Shoal. As it joins and as it sinks, a fry joins if another follower joined this turn.",
      rule: ["joins if joined>1: fry(1)", "sinks if joined>(stood==0): fry(1)"],
    },
    fact: "Swarms kilometres long, with small blue lights along every belly.",
  }),

  lanternfish: follower({
    name: "Lanternfish", animal: "lanternfish", rarity: "common", step: 2, builds: ["rise", "shoal"], starts: true,
    cost: cost(0, "glow"), body: [1, 1], keywords: ["Rise"],
    plain: {
      text: "Rise. Each time it goes back to your hand, it comes back 1 bigger.",
      rule: ["lifted me: keepgrow(me,1)"],
    },
    practised: {
      text: "Rise. When any follower goes back to your hand, this grows 1, even in your hand.",
      rule: ["lifted yours: keepgrow(me,1)"],
    },
    fact: "Goes up hundreds of metres every night to feed, and is gone by day.",
  }),

  "homesick-eel": follower({
    name: "Homesick Eel", animal: "eel", rarity: "common", step: 6, builds: ["ink", "rise"],
    cost: cost(1, "glow"), body: [1, 3],
    plain: {
      text: "Act: take a card you left at home to your hand.",
      rule: ["act: fetch(aim)"],
      actAsk: one("home"),
      act: "fetch a card",
    },
    practised: {
      text: "Act: take a card you left at home to your hand. It costs 1 less for each turn this has stood.",
      rule: ["act: fetch(aim); cheaper(aim,stood)"],
      actAsk: one("home"),
      act: "fetch a card",
    },
    fact: "European eels hatch in the Sargasso Sea, live for years in rivers, and swim the whole way back to breed.",
  }),

  "little-fry": trick({
    name: "Little Fry", rarity: "common", step: 2, builds: ["shoal", "rise", "ink"],
    cost: cost(0, "glow"),
    plain: {
      text: "A fry joins. Draw a card.",
      rule: ["cast: fry(1); draw(1)"],
    },
    practised: {
      text: "A fry joins. Draw a card. If it is not your first card this turn, do both again.",
      rule: ["cast: fry(1+(cards>1)); draw(1+(cards>1))"],
    },
  }),

  hatchetfish: follower({
    name: "Hatchetfish", animal: "hatchetfish", rarity: "common", step: 3, builds: ["shoal", "ink"],
    cost: cost(1, "glow"), body: [2, 2], keywords: ["Shoal"],
    plain: {
      text: "Shoal. On a turn you play a trick, nothing can block it.",
      rule: ["static clear: tricks>0"],
    },
    practised: {
      text: "Shoal. On a turn you play a trick, nothing can block any of your Shoal.",
      rule: ["static clear_shoal: tricks>0"],
    },
    fact: "Lights its belly to match the water above, so nothing below can see it.",
  }),

  moray: follower({
    name: "Moray", animal: "moray", rarity: "common", step: 2, builds: ["rise", "gulp"],
    cost: cost(2, "glow"), body: [3, 2], keywords: ["Rise"],
    plain: {
      text: "Rise. When it joins, your biggest other follower strikes now.",
      rule: ["joins: strike(big_other)"],
    },
    practised: {
      text: "Rise. When it joins or strikes, your biggest other follower strikes now.",
      rule: ["joins: strike(big_other)", "strikes: strike(big_other)"],
    },
    fact: "Hunts with groupers: one flushes the prey, the other takes it.",
  }),

  bristlemouth: follower({
    name: "Bristlemouth", animal: "bristlemouth", rarity: "common", step: 2, builds: ["shoal", "bones"], starts: true,
    cost: cost(1, "glow"), body: [1, 1], keywords: ["Shoal"],
    plain: {
      text: "Shoal. +1/+1 for each other Bristlemouth on your floor. More will be offered.",
      rule: ['static size: floor("bristlemouth")-1'],
    },
    practised: {
      text: "Shoal. +1/+1 for each other Bristlemouth on your floor or spent. More will be offered.",
      rule: ['static size: floor("bristlemouth")-1+spent("bristlemouth")'],
    },
    fact: "There are more of them than of any other animal with a spine.",
  }),

  "bomber-worm": follower({
    name: "Bomber Worm", animal: "bomber worm", rarity: "common", step: 2, builds: ["rise", "sting"],
    cost: cost(1, "glow"), body: [1, 2],
    plain: {
      text: "When it joins, Dazzle a foe.",
      rule: ["joins: dazzle(aim or big_kin)"],
      ask: one("foe"),
    },
    practised: {
      text: "When it joins and when it sinks, Dazzle a foe.",
      rule: ["joins: dazzle(aim or big_kin)", "sinks: dazzle(big_kin)"],
      ask: one("foe"),
    },
    fact: "Throws off glowing green sacs when chased, eight of them.",
  }),

  "spawning-run": trick({
    name: "Spawning Run", rarity: "common", step: 2, builds: ["shoal", "rise", "bones"],
    cost: cost(1, "glow"),
    plain: {
      text: "Two fry join. This card costs 1 less for each that joined this turn.",
      rule: ["static off: joined", "cast: fry(2)"],
    },
    practised: {
      text: "Two fry join, Quick. This card costs 1 less for each that joined this turn.",
      rule: ["static off: joined", "cast: fry(2,quick=1)"],
    },
  }),

  "light-up": trick({
    name: "Light Up", rarity: "common", step: 3, builds: ["shoal", "ink"],
    cost: cost(1, "glow"),
    plain: {
      text: "All followers have +1 power this turn for each trick you played, this one too. Draw a card.",
      rule: ["cast: pumpall(tricks,0); draw(1)"],
    },
    practised: {
      text: "All followers have +1 power this turn for each card you played, this one too. Draw a card.",
      rule: ["cast: pumpall(cards,0); draw(1)"],
    },
  }),

  "alarm-jelly": follower({
    name: "Alarm Jelly", animal: "alarm jelly", rarity: "common", step: 4, builds: ["wounds", "sting", "gulp"], starts: true,
    cost: cost(1, "glow"), body: [0, 4],
    plain: {
      text: "When a foe strikes it or Maren, your biggest other follower strikes that foe.",
      rule: ["struck if not raked: answer(big_other,it)", "reached if unguarded: answer(big_other,it)"],
    },
    practised: {
      text: "Once a turn when a foe strikes a follower, and each time one strikes Maren, your biggest besides the Jelly strikes that foe.",
      rule: ["struck yours if not raked once: answer(big_other,it)", "reached if unguarded: answer(big_other,it)"],
    },
    fact: "When something bites it, it flashes to call a bigger hunter.",
  }),

  "trailing-threads": trick({
    name: "Trailing Threads", rarity: "common", step: 4, builds: ["sting", "shoal"], starts: true,
    cost: cost(1, "glow"),
    plain: {
      text: "A foe is Stung 1 for each follower you have. Draw a card.",
      rule: ["cast: sting(aim,yours); draw(1)"],
      ask: one("foe"),
    },
    practised: {
      text: "Each foe is Stung 1 for each follower you have. Draw a card.",
      rule: ["cast: sting(foes,yours); draw(1)"],
    },
  }),

  pilotfish: follower({
    name: "Pilotfish", animal: "pilotfish", rarity: "common", step: 4, builds: ["gulp", "sting"],
    cost: cost(0, "glow"), body: [1, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. Its host can strike and still guard.",
      rule: ["static host_wake: 1"],
    },
    practised: {
      text: "Guest. Its host has Gulp 2, and can strike and still guard.",
      rule: ["static host_wake: 1", "static host_gulp: 2"],
    },
    fact: "Swims with sharks, and the sharks leave it alone.",
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  "flashlight-fish": follower({
    name: "Flashlight Fish", animal: "flashlight fish", rarity: "uncommon", step: 3, builds: ["ink", "shoal"], starts: true,
    cost: cost(1, "glow"), body: [1, 2],
    plain: {
      text: "When you play a trick, a fry joins.",
      rule: ["trick: fry(1)"],
    },
    practised: {
      text: "When you play a trick or ink, a fry joins, Quick.",
      rule: ["trick: fry(1,quick=1)", "ink: fry(1,quick=1)"],
    },
    fact: "Has a lamp under each eye with a lid it can shut.",
  }),

  "lantern-shark": follower({
    name: "Lantern Shark", animal: "lantern shark", rarity: "uncommon", step: 2, builds: ["shoal", "rise"], starts: true,
    cost: cost(2, "glow"), body: [2, 3], keywords: ["Shoal"],
    plain: {
      text: "Shoal. When three or more strike together, a fry joins in.",
      rule: ["massstrike if n>=3: fry(1,strike=1)"],
    },
    practised: {
      text: "Shoal. For every two that strike together, a fry joins in.",
      rule: ["massstrike if n>=2: fry(n//2,strike=1)"],
    },
    fact: "A shark the length of your forearm whose belly glows.",
  }),

  "orange-roughy": follower({
    name: "Orange Roughy", animal: "orange roughy", rarity: "uncommon", step: 3, builds: ["shoal", "gulp"],
    cost: cost(2, "glow", "glow"), body: [3, 4],
    plain: {
      text: "All followers have Shoal.",
      rule: ["static all_shoal: 1"],
    },
    practised: {
      text: "All followers have Shoal, and it counts those that sank this turn.",
      rule: ["static all_shoal: 1", "static shoal_dead: 1"],
    },
    fact: "Thousands gather over one undersea mountain. Some are 200 years old.",
  }),

  barreleye: follower({
    name: "Barreleye", animal: "barreleye", rarity: "uncommon", step: 1, builds: ["shoal"],
    cost: cost(2, "glow"), body: [2, 3],
    plain: {
      text: "Every second strike of yours in a turn draws you a card.",
      rule: ["strikes yours if struckcount%2==0: draw(1)"],
    },
    practised: {
      text: "Every second strike of yours in a turn draws you a card, and this grows 1.",
      rule: ["strikes yours if struckcount%2==0: draw(1); grow(me,1)"],
    },
    fact: "Looks up through the clear top of its own head.",
  }),

  "herring-ball": follower({
    name: "Herring Ball", animal: "herring ball", rarity: "uncommon", step: 2, builds: ["shoal", "bones"],
    cost: cost(2, "glow"), body: [0, 3],
    plain: {
      text: "When it joins, two fry join. When a fry sinks, this grows 1.",
      rule: ["joins: fry(2)", "sinks fry: grow(me,1)"],
    },
    practised: {
      text: "When it joins, two fry join. When a fry joins or sinks, this grows 1.",
      rule: ["joins: fry(2)", "sinks fry: grow(me,1)", "joins fry: grow(me,1)"],
    },
    fact: "A shoal under attack packs itself into a turning ball.",
  }),

  pyrosome: follower({
    name: "Pyrosome", animal: "pyrosome", rarity: "uncommon", step: 2, builds: ["rise", "bones"], starts: true,
    cost: cost(2, "glow"), body: [1, 4],
    plain: {
      text: "Once a turn, what a follower does as it joins happens twice.",
      rule: ["static twice_join: 1"],
    },
    practised: {
      text: "Once a turn, what a follower does as it joins happens twice. The same goes for sinking.",
      rule: ["static twice_join: 1", "static twice_sink: 1"],
    },
    fact: "A colony in which every member that sees a flash flashes too.",
  }),

  "strawberry-squid": follower({
    name: "Strawberry Squid", animal: "strawberry squid", rarity: "uncommon", step: 3, builds: ["ink", "gulp"],
    cost: cost(2, "glow"), body: [1, 3],
    plain: {
      text: "It strikes once for each card you drew this turn.",
      rule: ["static strikes: drawn"],
    },
    practised: {
      text: "It strikes once for each card you played or drew this turn.",
      rule: ["static strikes: drawn+cards"],
    },
    fact: "One big eye for the light above, one small eye for flashes below.",
  }),

  "cleaner-shrimp": follower({
    name: "Cleaner Shrimp", animal: "cleaner shrimp", rarity: "uncommon", step: 2, builds: ["rise", "gulp"],
    cost: cost(1, "glow"), body: [1, 1], keywords: ["Rise"],
    plain: {
      text: "Rise. When it joins, another follower gets one more strike this turn.",
      rule: ["joins: morestrike(aim or big_other,1)"],
      ask: one("mine"),
    },
    practised: {
      text: "Rise. When it joins, another follower gets one more strike this turn, and can still guard.",
      rule: ["joins: morestrike(aim or big_other,1); wake(aim or big_other)"],
      ask: one("mine"),
    },
    fact: "Works inside the mouths of fish that could swallow it.",
  }),

  "comb-jelly": follower({
    name: "Comb Jelly", animal: "comb jelly", rarity: "uncommon", step: 2, builds: ["rise", "ink"],
    cost: cost(1, "glow"), body: [1, 2],
    plain: {
      text: "When it joins, gain 1 mana of any colour for each that joined this turn, counting itself.",
      rule: ["joins: mana(joined)"],
    },
    practised: {
      text: "When it joins, gain 1 mana of any colour for each follower that joined or sank this turn, counting itself.",
      rule: ["joins: mana(joined+sunk)"],
    },
    fact: "Rows of tiny combs beat along its sides and scatter light like glass.",
  }),

  "spawn-and-die": trick({
    name: "Spawn and Die", rarity: "uncommon", step: 2, builds: ["shoal", "bones", "gulp"],
    cost: cost(0, "glow"),
    plain: {
      text: "Sink a follower. A fry joins for each point of its power.",
      rule: ["cast: w=pw(aim); sink(aim); fry(w)"],
      ask: one("mine"),
    },
    practised: {
      text: "Sink a follower. A fry joins for each point of its power and its toughness.",
      rule: ["cast: w=pw(aim)+th(aim); sink(aim); fry(w)"],
      ask: one("mine"),
    },
  }),

  "bait-ball": trick({
    name: "Bait Ball", rarity: "uncommon", step: 3, builds: ["shoal", "sting"],
    cost: cost(1, "glow"),
    plain: {
      text: "This round, all followers can strike and still guard.",
      rule: ["cast: wake_all()"],
    },
    practised: {
      text: "This round, all followers can strike and still guard. Each strike they stop draws you a card.",
      rule: ["cast: wake_all(draws=1)"],
    },
  }),

  "follow-the-light": trick({
    name: "Follow the Light", rarity: "uncommon", step: 2, builds: ["rise", "shoal"],
    cost: cost(2, "glow"),
    plain: {
      text: "Whatever your followers did as they joined this turn, they do again.",
      rule: ["cast: again_joins(1)"],
    },
    practised: {
      text: "Whatever your followers did as they joined this turn or last, they do again.",
      rule: ["cast: again_joins(2)"],
    },
  }),

  "anglers-mate": follower({
    name: "Angler's Mate", animal: "angler's mate", rarity: "uncommon", step: 4, builds: ["shoal", "gulp"],
    cost: cost(0, "glow"), body: [0, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. When its host strikes or guards, a fry joins.",
      rule: ["strikes host: fry(1)", "guards host: fry(1)"],
    },
    practised: {
      text: "Guest. When its host strikes or guards, two fry join.",
      rule: ["strikes host: fry(2)", "guards host: fry(2)"],
    },
    fact: "The tiny male bites on to his mate and never lets go. Their blood joins.",
  }),

  viperfish: follower({
    name: "Viperfish", animal: "viperfish", rarity: "uncommon", step: 4, builds: ["sting", "ink"],
    cost: cost(2, "glow"), body: [3, 4],
    plain: {
      text: "A kin you Dazzle strikes the hunter.",
      rule: ["dazzled kin: hit(hunter,pw(it))"],
    },
    practised: {
      text: "A kin you Dazzle strikes every other foe.",
      rule: ["dazzled kin: hit_others(it,pw(it))"],
    },
    fact: "Its teeth are too long to fit in its mouth.",
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  siphonophore: follower({
    name: "Siphonophore", animal: "siphonophore", rarity: "rare", step: 5, builds: ["shoal", "gulp", "sting"],
    cost: cost(2, "glow", "glow"), body: [2, 3],
    plain: {
      text: "It has every keyword your others have, and +2/+2 for each.",
      rule: ["static keywords: now"],
    },
    practised: {
      text: "It has every keyword your others have or had this fight, and +2/+2 for each.",
      rule: ["static keywords: fight"],
    },
    fact: "One animal made of many, each with a single job. Some are longer than a whale.",
  }),

  hatching: trick({
    name: "Hatching", rarity: "rare", step: 5, builds: ["shoal", "gulp"],
    cost: cost(4, "glow", "glow"),
    plain: {
      text: "Each of your fry becomes a copy of your biggest follower, without its growth.",
      rule: ["cast: hatch(0)"],
    },
    practised: {
      text: "Each of your fry becomes a copy of your biggest follower, with all its growth.",
      rule: ["cast: hatch(1)"],
    },
  }),

  "the-shoal-turns": trick({
    name: "The Shoal Turns", rarity: "rare", step: 5, builds: ["shoal", "gulp"],
    cost: cost(3, "glow", "glow"),
    plain: {
      text: "All followers strike now, new ones too. They do not tire.",
      rule: ["cast: strike_all()"],
    },
    practised: {
      text: "All followers strike now, new ones too. They do not tire. Each that hurts the hunter grows 1.",
      rule: ["cast: strike_all(grow=1)"],
    },
  }),

  "the-bloom": trick({
    name: "The Bloom", rarity: "rare", step: 5, builds: ["shoal", "bones", "rise"],
    cost: cost(3, "glow", "glow"),
    plain: {
      text: "Six fry join. When a fry sinks this turn, the hunter takes 1.",
      rule: ["cast: bloom=1; fry(6)"],
    },
    practised: {
      text: "Six fry join, Quick. When a fry sinks this turn, the hunter takes 1.",
      rule: ["cast: bloom=1; fry(6,quick=1)"],
    },
  }),

  "trade-teeth": trick({
    name: "Trade Teeth", rarity: "rare", step: 6, builds: ["shoal", "ink"],
    cost: cost(1, "glow"),
    plain: {
      text: "This round a weaker follower trades power with the hunter's hardest strike.",
      rule: ["cast: trade(aim)"],
      ask: one("mine", "pw(it)<hardest"),
    },
    practised: {
      text: "This round a weaker follower trades power with the hunter's hardest strike. Its other strikes are cut to match.",
      rule: ["cast: trade(aim,all=1)"],
      ask: one("mine", "pw(it)<hardest"),
    },
  }),
};
