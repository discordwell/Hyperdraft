// The cards of two colours: each is a bridge between two ways to build a deck.

import type { Cards } from "./form.ts";
import { anyOf, cost, follower, one, some, trick } from "./form.ts";

export const GOLD: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  "glass-shrimp": follower({
    name: "Glass Shrimp", animal: "glass shrimp", rarity: "common", step: 2, builds: ["rise", "gulp"],
    cost: cost(0, "glow", "drift"), body: [1, 2], keywords: ["Rise"],
    plain: {
      text: "Rise. When it joins, your biggest other follower gulps 2.",
      rule: ["joins: gulp(big_other,2)"],
    },
    practised: {
      text: "Rise. When it joins, each follower that has not eaten this turn gulps 1.",
      rule: ["joins: gulp_hungry(1)"],
    },
    fact: "Clear as water. Only its last meal shows.",
  }),

  "snipe-eel": follower({
    name: "Snipe Eel", animal: "snipe eel", rarity: "common", step: 2, builds: ["rise", "shoal", "bones"], starts: true,
    cost: cost(0, "glow", "drift"), body: [2, 2], keywords: ["Rise"],
    plain: {
      text: "Rise. When it leaves your floor, a fry joins with all it had grown.",
      rule: ["leaves: fry(1,grown=n)"],
    },
    practised: {
      text: "Rise. When it leaves your floor, two fry join, each with all it had grown.",
      rule: ["leaves: fry(2,grown=n)"],
    },
    fact: "A beak that cannot close, on a body as thin as a ribbon and longer than you.",
  }),

  "sea-spider": follower({
    name: "Sea Spider", animal: "sea spider", rarity: "common", step: 2, builds: ["bones", "gulp", "vent"], starts: true,
    cost: cost(1, "drift", "heat"), body: [2, 3],
    plain: {
      text: "Act: sink another follower. This grows by its toughness.",
      rule: ["act: k=th(aim); sink(aim); grow(me,k)"],
      act: "sink another",
      actAsk: one("mine", "it!=me"),
    },
    practised: {
      text: "Act: sink another follower. This grows by its power and its toughness.",
      rule: ["act: k=th(aim)+pw(aim); sink(aim); grow(me,k)"],
      act: "sink another",
      actAsk: one("mine", "it!=me"),
    },
    fact: "Drinks its dinner through a straw as long as its body.",
  }),

  "scale-worm": follower({
    name: "Scale Worm", animal: "scale worm", rarity: "common", step: 3, builds: ["vent", "gulp"],
    cost: cost(0, "drift", "heat"), body: [1, 3],
    plain: {
      text: "The first time you Vent each turn, drop 2 food.",
      rule: ["vents once: drop(2)"],
    },
    practised: {
      text: "Each time you Vent, drop 1 food.",
      rule: ["vents: drop(1)"],
    },
    fact: "Sheds a glowing scale when it is caught, and leaves it twitching.",
  }),

  "mauve-stinger": follower({
    name: "Mauve Stinger", animal: "mauve stinger", rarity: "common", step: 4, builds: ["sting"], starts: true,
    cost: cost(0, "glow", "heat"), body: [1, 3],
    plain: {
      text: "What hits it or blocks it is Stung 2.",
      rule: ["struck: sting(it,2)"],
    },
    practised: {
      text: "What hits it or blocks it is Stung as much as this one's power, at least 2.",
      rule: ["struck: sting(it,max(2,pw(me)))"],
    },
    fact: "A small pink jelly that glows when a wave shakes it.",
  }),

  "hot-light": trick({
    name: "Hot Light", rarity: "common", step: 2, builds: ["vent", "rise", "shoal"],
    cost: cost(0, "glow", "heat"),
    plain: {
      text: "Vent 1 for each follower that joined this turn, one at a time.",
      rule: ["cast: vent_each(joined)"],
    },
    practised: {
      text: "Vent 1 for each follower that joined or sank this turn, one at a time.",
      rule: ["cast: vent_each(joined+sunk)"],
    },
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  nautilus: follower({
    name: "Nautilus", animal: "nautilus", rarity: "uncommon", step: 2, builds: ["rise", "ink"], starts: true,
    cost: cost(1, "glow", "drift"), body: [2, 3], keywords: ["Rise"],
    plain: {
      text: "Rise. When it joins, draw a card for each time it has joined this fight.",
      rule: ["joins: draw(timesjoined(me))"],
    },
    practised: {
      text: "Rise. When it joins, draw a card for each time it has joined this fight. When any other follower joins again, draw a card.",
      rule: ["joins: draw(timesjoined(me))", "joins other if timesjoined(it)>1: draw(1)"],
    },
    fact: "Comes up every night, in a shell it has been building for twenty years.",
  }),

  "false-bottom": trick({
    name: "False Bottom", rarity: "uncommon", step: 2, builds: ["rise", "shoal", "bones"],
    cost: cost(1, "glow", "drift"),
    plain: {
      text: "For the rest of the fight, when a follower joins, the hunter takes 1 and your biggest follower grows 1.",
      rule: ["keep: joins yours: hit(hunter,1); grow(big,1)"],
    },
    practised: {
      text: "For the rest of the fight, when a follower joins, the hunter takes 1 and your biggest follower grows 1, for each that joined this turn.",
      rule: ["keep: joins yours: hit(hunter,joined); grow(big,joined)"],
    },
    fact: "Ships' sounders once showed a sea floor that rose at night. It was lanternfish.",
  }),

  "octopus-squid": follower({
    name: "Octopus Squid", animal: "octopus squid", rarity: "uncommon", step: 2, builds: ["rise", "sting"],
    cost: cost(1, "glow", "drift"), body: [3, 2],
    plain: {
      text: "When a kin blocks it or strikes it, Dazzle that kin and take this back to your hand unhurt.",
      rule: ["struck if it is not hunter: dazzle(it); escape()"],
    },
    practised: {
      text: "When a kin blocks it or strikes it, Dazzle that kin and take this back to your hand unhurt. It costs nothing next turn.",
      rule: ["struck if it is not hunter: dazzle(it); escape(free=1)"],
    },
    fact: "Leaves a glowing arm stuck to whatever bit it, and jets away.",
  }),

  salp: follower({
    name: "Salp", animal: "salp", rarity: "uncommon", step: 2, builds: ["shoal", "rise", "gulp"],
    cost: cost(0, "glow", "drift"), body: [1, 1],
    plain: {
      text: "When it joins, if there is food and room, it eats 1 and another Salp joins.",
      rule: ["joins if food>0 and room>0: k=food>0 and room>0; gulp(me,1) if k else 0; copyjoin(me,0) if k else 0"],
    },
    practised: {
      text: "When it joins, if there is food and room, it eats 1 and another Salp joins, as grown as this one.",
      rule: ["joins if food>0 and room>0: k=food>0 and room>0; gulp(me,1) if k else 0; copyjoin(me,1) if k else 0"],
    },
    fact: "Buds off chains of hundreds of itself when food is thick.",
  }),

  argonaut: follower({
    name: "Argonaut", animal: "argonaut", rarity: "uncommon", step: 2, builds: ["rise", "bones"],
    cost: cost(1, "glow", "drift"), body: [2, 3],
    plain: {
      text: "When it joins, another follower that costs less leaves and joins again.",
      rule: ["joins: rejoin_other(aim or cheap)"],
      ask: one("mine", "cost(it)<cost(me)"),
    },
    practised: {
      text: "When it joins, each follower that costs less leaves and joins again.",
      rule: ["joins: rejoin_cheap()"],
    },
    fact: "Makes a paper shell for her eggs, and rides jellyfish.",
  }),

  "king-crab": follower({
    name: "King Crab", animal: "king crab", rarity: "uncommon", step: 2, builds: ["bones", "shoal"], starts: true,
    cost: cost(0, "drift", "heat"), body: [1, 3],
    plain: {
      text: "When a follower sinks, the hunter takes damage equal to that one's power, at least 2.",
      rule: ["sinks yours: hit(hunter,max(2,pw(it)))"],
    },
    practised: {
      text: "When anything sinks, on either side, the hunter takes damage equal to that one's power, at least 2.",
      rule: ["sinks any: hit(hunter,max(2,pw(it)))"],
    },
    fact: "The young hide under sea pigs until their shells are hard.",
  }),

  "sea-pigs": follower({
    name: "Sea Pigs", animal: "sea pigs", rarity: "uncommon", step: 2, builds: ["bones", "vent", "gulp"],
    cost: cost(1, "drift", "heat"), body: [2, 3],
    plain: {
      text: "When your followers sink, they leave food for all their toughness, growth and all.",
      rule: ["static fullfood: 1"],
    },
    practised: {
      text: "When your followers sink, they leave food for all their power and toughness, growth and all.",
      rule: ["static fullfood: 2"],
    },
    fact: "Walk the mud in herds of hundreds, all facing into the current.",
  }),

  "barrel-shrimp": follower({
    name: "Barrel Shrimp", animal: "barrel shrimp", rarity: "uncommon", step: 2, builds: ["bones", "shoal", "vent"], starts: true,
    cost: cost(0, "drift", "heat"), body: [1, 2],
    plain: {
      text: "When it joins, sink another follower. From then on, a fry joins as each of your turns starts.",
      rule: ["joins: remember(th(aim or small_other)); sink(aim or small_other)", "starts: fry(1)"],
      ask: one("mine"),
    },
    practised: {
      text: "When it joins, sink another follower. From then on, a fry joins as each of your turns starts, and one more for every 3 toughness that one had.",
      rule: ["joins: remember(th(aim or small_other)); sink(aim or small_other)", "starts: fry(1+num//3)"],
      ask: one("mine"),
    },
    fact: "Hollows out a salp, moves in, and raises its young in the barrel.",
  }),

  "down-they-go": trick({
    name: "Down They Go", rarity: "uncommon", step: 2, builds: ["bones", "vent"],
    cost: cost(0, "drift", "heat"),
    plain: {
      text: "Sink any number of followers. For each, draw a card and Vent 1.",
      rule: ["cast: down(0)"],
      ask: anyOf("mine"),
    },
    practised: {
      text: "Sink any number of followers. For each, draw a card, Vent 1 and gain 1 Heat mana.",
      rule: ["cast: down(1)"],
      ask: anyOf("mine"),
    },
  }),

  "carve-the-marrow": trick({
    name: "Carve the Marrow", rarity: "uncommon", step: 2, builds: ["bones", "rise"],
    cost: cost(1, "drift", "heat"),
    plain: {
      text: "Sink a follower. What it does as it joins happens twice.",
      rule: ["cast: marrow(aim,0)"],
      ask: one("mine"),
    },
    practised: {
      text: "Sink a follower. What it does as it joins and as it sinks happens twice.",
      rule: ["cast: marrow(aim,1)"],
      ask: one("mine"),
    },
  }),

  "immortal-jelly": follower({
    name: "Immortal Jelly", animal: "immortal jelly", rarity: "uncommon", step: 2, builds: ["bones", "rise", "vent"],
    cost: cost(1, "drift", "heat"), body: [2, 2],
    plain: {
      text: "The first time it sinks each turn, it joins again.",
      rule: ["sinks once: rejoin(me,0,0)"],
    },
    practised: {
      text: "The first time it sinks each turn, it joins again, and so does the next follower to sink.",
      rule: ["sinks once: rejoin(me,0,0); savenext()"],
    },
    fact: "When it is hurt or old it turns back into a child, and starts again.",
  }),

  "the-bones-rise": trick({
    name: "The Bones Rise", rarity: "uncommon", step: 2, builds: ["bones", "gulp"],
    cost: cost(2, "drift", "heat"),
    plain: {
      text: "A follower in your spent pile joins.",
      rule: ["cast: raiseup(aim,0)"],
      ask: one("spent", "follower(it)"),
    },
    practised: {
      text: "A follower in your spent pile joins, and can act this turn.",
      rule: ["cast: raiseup(aim,1)"],
      ask: one("spent", "follower(it)"),
    },
  }),

  numb: trick({
    name: "Numb", rarity: "uncommon", step: 4, builds: ["sting", "ink"],
    cost: cost(0, "glow", "heat"),
    plain: {
      text: "A foe is Stung 3. This round its strikes are weaker by its Sting.",
      rule: ["cast: sting(aim,3); numb(aim,0)"],
      ask: one("foe"),
    },
    practised: {
      text: "A foe is Stung 3. For the rest of the fight its strikes are weaker by its Sting.",
      rule: ["cast: sting(aim,3); numb(aim,1)"],
      ask: one("foe"),
    },
  }),

  "blanket-octopus": follower({
    name: "Blanket Octopus", animal: "blanket octopus", rarity: "uncommon", step: 4, builds: ["sting", "ink"],
    cost: cost(1, "glow", "heat"), body: [3, 5],
    plain: {
      text: "Any Sting put on a follower is put on the hunter too.",
      rule: ["stung yours: sting(hunter,n)"],
    },
    practised: {
      text: "Any Sting put on a follower is put on every foe too.",
      rule: ["stung yours: sting(foes,n)"],
    },
    fact: "Tears the stinging arms off a jellyfish and carries them as whips.",
  }),

  "sea-nettle": follower({
    name: "Sea Nettle", animal: "sea nettle", rarity: "uncommon", step: 4, builds: ["sting", "shoal"], starts: true,
    cost: cost(1, "glow", "heat"), body: [1, 4],
    plain: {
      text: "When a follower hurts a foe, that foe is Stung 1.",
      rule: ["hurts yours: sting(it,1)"],
    },
    practised: {
      text: "When a follower hurts a foe, that foe is Stung 1, or 2 if nothing blocked it.",
      rule: ["hurts yours: sting(it,1 if blocked else 2)"],
    },
    fact: "Trails arms three metres long, and drifts into its dinner.",
  }),

  "boxer-crab": follower({
    name: "Boxer Crab", animal: "boxer crab", rarity: "uncommon", step: 4, builds: ["sting"],
    cost: cost(1, "glow", "heat"), body: [1, 4],
    plain: {
      text: "When it hurts a foe, that foe is Stung 1, then its Sting doubles.",
      rule: ["hurts: sting(it,1); double_sting(it)"],
    },
    practised: {
      text: "When it strikes, each foe is Stung 1, then its Sting doubles.",
      rule: ["strikes: sting(foes,1); double_sting(foes)"],
    },
    fact: "Holds a live anemone in each claw and punches with them.",
  }),

  mirrorbelly: follower({
    name: "Mirrorbelly", animal: "mirrorbelly", rarity: "uncommon", step: 4, builds: ["sting"],
    cost: cost(1, "glow", "heat"), body: [1, 4],
    plain: {
      text: "A foe that hits it takes the whole hit too, and any Sting it gives.",
      rule: ["struck: hit(it,n)", "stung if foe: sting(foe,n)"],
    },
    practised: {
      text: "A foe that hits any of your followers takes the whole hit too, and any Sting it gives.",
      rule: ["struck yours: hit(it,n)", "stung yours if foe: sting(foe,n)"],
    },
    fact: "Has a mirror under its belly that throws light back down.",
  }),

  leatherback: follower({
    name: "Leatherback", animal: "leatherback", rarity: "uncommon", step: 4, builds: ["sting"],
    cost: cost(3, "glow", "heat"), body: [4, 6], keywords: ["Young 3"],
    plain: {
      text: "Young 3. When it joins, each Stung foe takes at once all the damage its Sting still had to do.",
      rule: ["joins: cash(0)"],
    },
    practised: {
      text: "Young 3. When it joins, each Stung foe takes at once all the damage its Sting still had to do, and stays Stung.",
      rule: ["joins: cash(1)"],
    },
    fact: "Eats jellyfish, through a throat full of spikes.",
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  "night-rise": trick({
    name: "The Night Rise", rarity: "rare", step: 5, builds: ["rise", "shoal"],
    cost: cost(2, "glow", "drift"),
    plain: {
      text: "For the rest of the fight, all followers have Rise and join Quick.",
      rule: ["keep: nightrise=1"],
    },
    practised: {
      text: "For the rest of the fight, all followers have Rise, join Quick, and cost 2 less each time they rise.",
      rule: ["keep: nightrise=1", "keep: risesoff=1"],
    },
    fact: "The biggest migration on Earth happens every night.",
  }),

  upwelling: trick({
    name: "Upwelling", rarity: "rare", step: 5, builds: ["rise", "ink"],
    cost: cost(2, "glow", "drift"),
    plain: {
      text: "Take any number of followers back to your hand. For each, gain as much mana of any colour as it costs.",
      rule: ["cast: upwell()"],
      ask: some("mine", 1, "any"),
    },
    practised: {
      text: "Take any number of followers back to your hand. For each, gain as much mana of any colour as it costs, and draw a card.",
      rule: ["cast: upwell(draws=1)"],
      ask: some("mine", 1, "any"),
    },
  }),

  "beaked-whale": follower({
    name: "Beaked Whale", animal: "beaked whale", rarity: "rare", step: 5, builds: ["rise", "gulp"],
    cost: cost(3, "glow", "drift"), body: [5, 5], keywords: ["Young 4"],
    plain: {
      text: "Young 4. The first time it joins each turn, every other follower leaves and joins again, with all it has grown.",
      rule: ["joins once: rejoin_all()"],
    },
    practised: {
      // Once a turn on its strike too: with a Moray, who has it strike as she joins, each strike brought her back and every
      // hunt was over at a press (run 5201, played by hand, 2026-12-23: nine of them, "dull after the first").
      text: "Young 4. The first time it joins and the first time it strikes each turn, every other follower leaves and joins again, with all it has grown.",
      rule: ["joins once: rejoin_all()", "strikes once: rejoin_all()"],
    },
    fact: "One held its breath for three hours and forty-two minutes.",
  }),

  "firefly-squid": follower({
    name: "Firefly Squid", animal: "firefly squid", rarity: "rare", step: 5, builds: ["rise", "bones", "shoal"],
    cost: cost(2, "glow", "drift"), body: [2, 2],
    plain: {
      text: "When it joins, every follower in your spent pile that costs 2 or less joins too, Quick. As your turn ends, they all sink.",
      rule: ["joins: raise_small(2,1)", "ends: sink_raised()"],
    },
    practised: {
      text: "When it joins, and as each of your turns starts, every follower in your spent pile that costs 2 or less joins too, Quick. As your turn ends, they all sink.",
      rule: ["joins: raise_small(2,1)", "starts: raise_small(2,1)", "ends: sink_raised()"],
    },
    fact: "Comes ashore in its thousands to spawn, glows blue, and dies.",
  }),

  "the-feast": trick({
    name: "The Feast", rarity: "rare", step: 5, builds: ["bones", "shoal", "gulp"],
    cost: cost(1, "drift", "heat"),
    plain: {
      text: "For the rest of the fight, when a follower sinks, each of your other followers grows 1.",
      rule: ["keep: sinks yours: growall(1)"],
    },
    practised: {
      text: "For the rest of the fight, when a follower sinks, each of your other followers grows by its power.",
      rule: ["keep: sinks yours: growall(pw(it))"],
    },
  }),

  "lions-mane": follower({
    name: "Lion's Mane", animal: "lion's mane", rarity: "rare", step: 5, builds: ["sting"],
    cost: cost(2, "glow", "heat"), body: [2, 5],
    plain: {
      text: "When it joins, each foe is Stung 2. Sting on foes no longer wears off, and grows 1 each turn.",
      rule: ["joins: sting(foes,2)", "static stingstays: 2"],
    },
    practised: {
      text: "When it joins, each foe is Stung 2. Sting on foes no longer wears off, and grows 1 each turn, even after it has left your floor.",
      rule: ["joins: sting(foes,2); stings_stay(2)"],
    },
    fact: "Arms longer than a blue whale, and a sting that works after it is dead.",
  }),

  "giant-squid": follower({
    name: "Giant Squid", animal: "giant squid", rarity: "rare", step: 5, builds: ["sting", "bones"],
    cost: cost(4, "glow", "heat"), body: [7, 7], keywords: ["Young 5"],
    plain: {
      text: "Young 5. When it joins, every Stung or Dazzled kin joins you.",
      rule: ["joins: takekin(0)"],
    },
    practised: {
      text: "Young 5. When it joins, every Stung or Dazzled kin joins you and strikes now.",
      rule: ["joins: takekin(1)"],
    },
    fact: "Eyes as big as a dinner plate, to see a whale coming in the dark.",
  }),
};
