// Drift's cards: food made and eaten, growth, and the dead that come back.

import type { Cards } from "./form.ts";
import { anyOf, cost, follower, maybe, one, trick } from "./form.ts";

export const DRIFT: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  "sea-cucumber": follower({
    name: "Sea Cucumber", animal: "sea cucumber", rarity: "common", step: 2, builds: ["gulp", "rise", "bones"], starts: true,
    cost: cost(0, "drift"), body: [0, 2], keywords: ["Gulp 2"],
    plain: {
      text: "Gulp 2. It keeps what it has grown wherever it goes this fight.",
      rule: ["static keeps: 1"],
    },
    practised: {
      text: "Gulp 2. It gulps as much as its power, if that is more. It keeps what it has grown wherever it goes this fight.",
      rule: ["static keeps: 1", "static gulp: max(2,pw(me))"],
    },
    fact: "Can loosen its body until it pours through a crack, and stiffen again.",
  }),

  "brittle-star": follower({
    name: "Brittle Star", animal: "brittle star", rarity: "common", step: 3, builds: ["gulp", "vent", "sting"], starts: true,
    cost: cost(1, "drift"), body: [1, 4],
    plain: {
      text: "When it is hit, drop 2 food.",
      rule: ["struck: drop(2)"],
    },
    practised: {
      text: "When it is hit, drop 1 food for each damage it takes.",
      rule: ["struck: drop(took)"],
    },
    fact: "Sheds an arm when caught, and grows it again.",
  }),

  "tripod-fish": follower({
    name: "Tripod Fish", animal: "tripod fish", rarity: "common", step: 3, builds: ["gulp", "vent"], starts: true,
    cost: cost(1, "drift"), body: [1, 2],
    plain: {
      text: "When food drops, it gulps 1 of it.",
      rule: ["drops: gulp(me,1)"],
    },
    practised: {
      text: "When food drops, it gulps 1 for each time food has dropped this turn.",
      rule: ["drops: gulp(me,dropcount)"],
    },
    fact: "Stands on three stiff fins and lets its dinner drift to it.",
  }),

  "giant-larvacean": follower({
    name: "Giant Larvacean", animal: "giant larvacean", rarity: "common", step: 2, builds: ["rise", "vent", "bones"],
    cost: cost(1, "drift"), body: [1, 2],
    plain: {
      text: "When it leaves your floor, for any reason, drop 3 food.",
      rule: ["leaves: drop(3)"],
    },
    practised: {
      text: "When it leaves your floor, drop 3 food. When any other follower leaves it, drop 1.",
      rule: ["leaves: drop(3)", "leaves other: drop(1)"],
    },
    fact: "Lives in a house of mucus as wide as a door, and throws it away when it clogs.",
  }),

  grenadier: follower({
    name: "Grenadier", animal: "grenadier", rarity: "common", step: 2, builds: ["bones", "gulp"],
    cost: cost(1, "drift"), body: [2, 1],
    plain: {
      text: "When another follower sinks, it grows 1.",
      rule: ["sinks other: grow(me,1)"],
    },
    practised: {
      text: "When anything else sinks, on either side, it grows 1.",
      rule: ["sinks any: grow(me,1)"],
    },
    fact: "The first fish to arrive wherever something has died.",
  }),

  "swimming-cucumber": follower({
    name: "Swimming Cucumber", animal: "swimming cucumber", rarity: "common", step: 2, builds: ["bones", "rise"],
    cost: cost(0, "drift"), body: [2, 1],
    plain: {
      text: "When it sinks, it goes on top of your deck.",
      rule: ["sinks: totop(me)"],
    },
    practised: {
      text: "When it sinks, it goes back to your hand.",
      rule: ["sinks: tohand(me)"],
    },
    fact: "Leaves the sea floor and swims up a kilometre, nobody knows why.",
  }),

  "feather-star": follower({
    name: "Feather Star", animal: "feather star", rarity: "common", step: 2, builds: ["rise", "bones"],
    cost: cost(1, "drift"), body: [1, 3],
    plain: {
      text: "When it joins, look at the top three cards of your deck. Take one; the others go in your spent pile.",
      rule: ["joins: look(3,spend=1)"],
    },
    practised: {
      text: "When it joins, look at the top three cards of your deck. Take one; the others go in your spent pile, and it grows 1 for each follower among them.",
      rule: ["joins: look(3,spend=1,grow=1)"],
    },
    fact: "Walks on its toes, and swims by beating its arms.",
  }),

  undertow: trick({
    name: "Undertow", rarity: "common", step: 2, builds: ["rise", "ink"],
    cost: cost(0, "drift"),
    plain: {
      text: "Take a follower back to your hand. It costs 2 less this turn.",
      rule: ["cast: lift(aim,off=2)"],
      ask: one("mine"),
    },
    practised: {
      text: "Take any number of followers back to your hand. They cost 1 less this turn.",
      rule: ["cast: lift_many(off=1)"],
      ask: anyOf("mine"),
    },
  }),

  "stir-the-silt": trick({
    name: "Stir the Silt", rarity: "common", step: 3, builds: ["gulp", "vent", "ink"],
    cost: cost(0, "drift"),
    plain: {
      text: "Drop 1 food for each card you have played this turn, this one too.",
      rule: ["cast: drop(cards)"],
    },
    practised: {
      text: "Drop 1 food for each card you have played or drawn this turn, this one too.",
      rule: ["cast: drop(cards+drawn)"],
    },
  }),

  settle: trick({
    name: "Settle", rarity: "common", step: 2, builds: ["gulp", "vent", "bones"],
    cost: cost(1, "drift"),
    plain: {
      text: "Drop 3 food. If a follower sank this turn, draw a card.",
      rule: ["cast: drop(3); draw(1 if sunk else 0)"],
    },
    practised: {
      text: "Drop 1 food for each of your sources. If a follower sank this turn, draw a card.",
      rule: ["cast: drop(sources); draw(1 if sunk else 0)"],
    },
  }),

  sinking: trick({
    name: "Sinking", rarity: "common", step: 2, builds: ["bones", "ink"],
    cost: cost(0, "drift"),
    plain: {
      text: "Sink a follower. Draw a card for every 2 power it had, at least one.",
      rule: ["cast: k=max(1,pw(aim)//2); sink(aim); draw(k)"],
      ask: one("mine"),
    },
    practised: {
      text: "Sink a follower. Draw a card for every 2 power it had, at least one. Another follower grows 1 for each.",
      rule: ["cast: k=max(1,pw(aim)//2); sink(aim); draw(k); grow(big,k)"],
      ask: one("mine"),
    },
  }),

  "old-bones": trick({
    name: "Old Bones", rarity: "common", step: 2, builds: ["bones", "rise"],
    cost: cost(1, "drift"),
    plain: {
      text: "Take a follower back from your spent pile. It costs 1 less for each follower that sank this turn.",
      rule: ["static off: sunk", "cast: regain(aim)"],
      ask: one("spent", "follower(it)"),
    },
    practised: {
      text: "Take a follower back from your spent pile, and the dearest one left there for each follower that sank this turn.",
      rule: ["cast: regain(aim); regain_more(sunk)"],
      ask: one("spent", "follower(it)"),
    },
  }),

  "tongue-louse": follower({
    name: "Tongue Louse", animal: "tongue louse", rarity: "common", step: 4, builds: ["gulp", "vent"],
    cost: cost(0, "drift"), body: [1, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. Its host has Gulp 1 for each guest it carries.",
      rule: ["static host_gulp: guests(host)"],
    },
    practised: {
      text: "Guest. Its host has Gulp 1 for each guest it carries, and gulps as it guards too.",
      rule: ["static host_gulp: guests(host)", "static host_gulp_guard: 1"],
    },
    fact: "Eats a fish's tongue, then sits there and does the tongue's work.",
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  "marine-snow": trick({
    name: "Marine Snow", rarity: "uncommon", step: 3, builds: ["gulp", "vent"],
    cost: cost(1, "drift"),
    plain: {
      text: "For the rest of the fight, as your turn starts, drop 1 food, and 1 more than the last time.",
      rule: ["keep: starts: tally(1); drop(num)"],
    },
    practised: {
      text: "For the rest of the fight, as your turn starts, drop 1 food, and 1 more than the last time. A follower gulps 1 of it.",
      rule: ["keep: starts: tally(1); drop(num); gulp(big_eater,1)"],
    },
    fact: "A fall of scraps from the light above. It never stops, and most of the deep lives on it.",
  }),

  "pelican-eel": follower({
    name: "Pelican Eel", animal: "pelican eel", rarity: "uncommon", step: 3, builds: ["gulp"], starts: true,
    cost: cost(2, "drift"), body: [1, 4],
    plain: {
      text: "Your followers grow 2 for each food they eat, not 1.",
      rule: ["static eat_each: 2"],
    },
    practised: {
      text: "Whatever makes your followers grow makes them grow twice as much.",
      rule: ["static grow_each: 2"],
    },
    fact: "Its folded mouth opens wider than the rest of its body.",
  }),

  "whiptail-gulper": follower({
    name: "Whiptail Gulper", animal: "whiptail gulper", rarity: "uncommon", step: 3, builds: ["gulp", "shoal"], starts: true,
    cost: cost(2, "drift"), body: [1, 4], keywords: ["Gulp 1"],
    plain: {
      text: "Gulp 1. When another follower eats, its power doubles this turn.",
      rule: ["eats other: double(me)"],
    },
    practised: {
      text: "Gulp 1. When any follower eats, its power doubles this turn.",
      rule: ["eats yours: double(me)"],
    },
    fact: "Mostly mouth and stomach, with a small light at the tip of its tail.",
  }),

  "basket-star": follower({
    name: "Basket Star", animal: "basket star", rarity: "uncommon", step: 3, builds: ["gulp", "ink"],
    cost: cost(2, "drift"), body: [1, 4], keywords: ["Gulp 1"],
    plain: {
      text: "Gulp 1. Each turn, the first time a follower eats, draw a card.",
      rule: ["eats yours once: draw(1)"],
    },
    practised: {
      text: "Gulp 1. Each turn, the first time each follower eats, draw a card.",
      rule: ["eats yours each: draw(1)"],
    },
    fact: "Its arms fork and fork again until they make a net.",
  }),

  gobble: trick({
    name: "Gobble", rarity: "uncommon", step: 3, builds: ["gulp"],
    cost: cost(2, "drift"),
    plain: {
      text: "A follower gulps the whole fall.",
      rule: ["cast: gulp(aim,all)"],
      ask: one("mine"),
    },
    practised: {
      text: "A follower gulps the whole fall, then strikes now.",
      rule: ["cast: gulp(aim,all); strike(aim)"],
      ask: one("mine"),
    },
  }),

  "cough-it-up": trick({
    name: "Cough It Up", rarity: "uncommon", step: 3, builds: ["gulp", "vent"],
    cost: cost(0, "drift"),
    plain: {
      text: "A follower loses what it has grown. Drop twice as much food.",
      rule: ["cast: w=gr(aim); ungrow(aim); drop(2*w)"],
      ask: one("mine"),
    },
    practised: {
      text: "All followers lose what they have grown. Drop twice as much food.",
      rule: ["cast: drop(2*ungrow_all())"],
    },
  }),

  "frilled-shark": follower({
    name: "Frilled Shark", animal: "frilled shark", rarity: "uncommon", step: 3, builds: ["gulp", "shoal"],
    cost: cost(2, "drift", "drift"), body: [1, 5],
    plain: {
      text: "It strikes three times.",
      rule: ["static strikes: 3"],
    },
    practised: {
      text: "It strikes three times, and once more for every 3 it has grown.",
      rule: ["static strikes: 3+gr(me)//3"],
    },
    fact: "300 teeth in rows, and pups carried for three years and more.",
  }),

  "splitting-star": follower({
    name: "Splitting Star", animal: "splitting star", rarity: "uncommon", step: 2, builds: ["gulp", "shoal", "bones"],
    cost: cost(1, "drift"), body: [2, 2],
    plain: {
      text: "Act: it splits in two, each half its size, rounded up.",
      rule: ["act: split(0)"],
      act: "split",
    },
    practised: {
      text: "Act: it splits in two, each as big as it was.",
      rule: ["act: split(1)"],
      act: "split",
    },
    fact: "Tears itself in half, and each half grows the arms it lacks.",
  }),

  "sea-lily": follower({
    name: "Sea Lily", animal: "sea lily", rarity: "uncommon", step: 2, builds: ["rise", "vent", "gulp"],
    cost: cost(1, "drift"), body: [0, 3],
    plain: {
      text: "When another follower joins, drop 1 food for each that joined this turn.",
      rule: ["joins other: drop(joined)"],
    },
    practised: {
      text: "When another follower joins, drop 1 food for each that joined this turn or last turn.",
      rule: ["joins other: drop(joined+lastjoined)"],
    },
    fact: "An animal on a stalk. When it must, it drags itself away by its arms.",
  }),

  "bone-worm": follower({
    name: "Bone Worm", animal: "bone worm", rarity: "uncommon", step: 2, builds: ["bones", "ink"],
    cost: cost(1, "drift"), body: [1, 2],
    plain: {
      text: "As your turn starts, it eats the dearest card in your spent pile and grows by its cost.",
      rule: ["starts: eatspent()"],
    },
    practised: {
      text: "As your turn starts, it eats the dearest card in your spent pile and grows by its cost. When it sinks, all it ate goes to your hand.",
      rule: ["starts: eatspent()", "sinks: giveback()"],
    },
    fact: "Roots into whale bone with acid. It has no mouth and no gut.",
  }),

  coelacanth: follower({
    name: "Coelacanth", animal: "coelacanth", rarity: "uncommon", step: 2, builds: ["bones"], starts: true,
    cost: cost(5, "drift"), body: [7, 6],
    plain: {
      text: "When four followers have sunk in a fight, it joins free, from wherever it is.",
      rule: ["anywhere sinks yours if n==4: joinfree(me)"],
    },
    practised: {
      text: "Each time four followers have sunk in a fight, it joins free, from wherever it is, or a copy does.",
      rule: ["anywhere sinks yours if n%4==0: joinfree(me,copy=1)"],
    },
    fact: "Thought dead for 66 million years, until one came up in a net in 1938.",
  }),

  pearlfish: follower({
    name: "Pearlfish", animal: "pearlfish", rarity: "uncommon", step: 4, builds: ["gulp", "bones", "rise"],
    cost: cost(0, "drift"), body: [1, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. When its host leaves or sinks, this keeps all the host had grown.",
      rule: ["hostleaves: grow(me,n)"],
    },
    practised: {
      text: "Guest. When its host leaves or sinks, this keeps all the host had grown and moves into your biggest other follower.",
      rule: ["hostleaves: grow(me,n); board(me,big_other)"],
    },
    fact: "Lives inside a sea cucumber and comes out at night.",
  }),

  remora: follower({
    name: "Remora", animal: "remora", rarity: "uncommon", step: 4, builds: ["gulp", "ink"],
    cost: cost(0, "drift"), body: [1, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. When its host hurts the hunter, draw a card.",
      rule: ["hurts host if it is hunter: draw(1)"],
    },
    practised: {
      text: "Guest. When its host hurts the hunter, draw a card for every 3 damage, at least one.",
      rule: ["hurts host if it is hunter: draw(max(1,n//3))"],
    },
    fact: "The fin on its head is a sucker. It rides bigger animals for food and cover.",
  }),

  "flapjack-octopus": follower({
    name: "Flapjack Octopus", animal: "flapjack octopus", rarity: "uncommon", step: 2, builds: ["rise", "ink", "vent"],
    cost: cost(1, "drift"), body: [1, 2],
    plain: {
      text: "When it joins, you can lay one more source this turn.",
      rule: ["joins: morelay(1)"],
    },
    practised: {
      text: "You can lay one more source each turn.",
      rule: ["static lays: 1"],
    },
    fact: "Flat as a dropped pancake until it swims, and then a parachute.",
  }),

  "handsaw-fish": follower({
    name: "Handsaw Fish", animal: "longnose lancetfish", rarity: "uncommon", step: 2, builds: ["bones", "rise", "gulp"],
    cost: cost(3, "drift"), body: [4, 3],
    plain: {
      text: "When it sinks a kin, that kin comes to your hand as a card, free to play this fight.",
      rule: ["kills: takecard(it)"],
    },
    practised: {
      text: "When it sinks a kin, that kin comes to your hand as a card, free to play this fight and yours for the run.",
      rule: ["kills: takecard(it,keep=1)"],
    },
    fact: "Digests so slowly that new kinds of fish have been found whole in its stomach.",
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  "black-swallower": follower({
    name: "Black Swallower", animal: "black swallower", rarity: "rare", step: 5, builds: ["gulp", "rise"],
    cost: cost(2, "drift", "drift"), body: [2, 3],
    plain: {
      text: "When it joins, it swallows a kin of any size and grows by its power. When it leaves, the kin comes back.",
      rule: ["joins: swallow(aim or big_kin)", "leaves: spit()"],
      ask: maybe("kin"),
    },
    practised: {
      text: "When it joins, it swallows a kin of any size and grows by its power. When it leaves, the kin joins you.",
      rule: ["joins: swallow(aim or big_kin)", "leaves: spit(mine=1)"],
      ask: maybe("kin"),
    },
    fact: "Swallows fish ten times its own weight.",
  }),

  "what-falls": trick({
    name: "What Falls", rarity: "rare", step: 5, builds: ["gulp", "shoal"],
    cost: cost(2, "drift", "drift"),
    plain: {
      text: "Each follower gulps the whole fall, as if the others had not.",
      rule: ["cast: feast(0)"],
    },
    practised: {
      text: "Each follower gulps the whole fall, as if the others had not. The food stays.",
      rule: ["cast: feast(1)"],
    },
  }),

  "ocean-sunfish": follower({
    name: "Ocean Sunfish", animal: "ocean sunfish", rarity: "rare", step: 5, builds: ["gulp"],
    cost: cost(5, "drift"), body: [8, 8], keywords: ["Young 6"],
    plain: {
      text: "Young 6. Each food it eats counts three times, young or grown.",
      rule: ["static self_eat: 3"],
    },
    practised: {
      text: "Young 6. Each food it eats counts once for each follower, at least three times.",
      rule: ["static self_eat: max(3,yours)"],
    },
    fact: "Grows from a speck to two tonnes.",
  }),

  "giant-oarfish": follower({
    name: "Giant Oarfish", animal: "giant oarfish", rarity: "rare", step: 5, builds: ["bones", "rise"],
    cost: cost(4, "drift", "drift"), body: [6, 9], keywords: ["Young 4"],
    plain: {
      text: "Young 4. When it sinks, it joins again at once with 3 less toughness, until it has none left.",
      rule: ["sinks if printed_th(me)>3: rejoin(me,0,-3)"],
    },
    practised: {
      text: "Young 4. When it sinks, it joins again at once with 3 less toughness and 3 more power, until it has no toughness left.",
      rule: ["sinks if printed_th(me)>3: rejoin(me,3,-3)"],
    },
    fact: "Eleven metres long. Drops pieces of its own tail, and lives.",
  }),

  "greenland-shark": follower({
    name: "Greenland Shark", animal: "greenland shark", rarity: "rare", step: 5, builds: ["gulp", "sting"],
    cost: cost(3, "drift"), body: [3, 5],
    plain: {
      text: "Win a fight with it on your floor, and it grows 1 for the rest of the run.",
      rule: ["won: rungrow(1)"],
    },
    practised: {
      text: "Win a fight with it on your floor, and it grows 1 for the rest of the run, or 3 if it struck the last blow.",
      rule: ["won: rungrow(3 if lastblow else 1)"],
    },
    fact: "Lives four hundred years. It is a hundred and fifty before it has young.",
  }),

  "whale-fall": trick({
    name: "Whale Fall", rarity: "rare", step: 5, builds: ["bones", "rise"],
    cost: cost(4, "drift", "drift"),
    plain: {
      text: "Every follower that sank this fight joins again.",
      rule: ["cast: raise_sunk(0)"],
    },
    practised: {
      text: "Every follower that sank this fight joins again, and is Quick.",
      rule: ["cast: raise_sunk(1)"],
    },
  }),
};
