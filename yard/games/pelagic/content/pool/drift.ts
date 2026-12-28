// Drift's cards: food made and eaten, growth, and the dead that come back.

import type { Cards } from "./form.ts";
import { anyOf, cost, follower, one, trick } from "./form.ts";

export const DRIFT: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  "sea-cucumber": follower({
    name: "Sea Cucumber", animal: "sea cucumber", rarity: "common", step: 2, builds: ["gulp", "rise", "bones"], starts: true,
    cost: cost(0, "drift"), body: [0, 2], keywords: ["Gulp 2"],
    plain: {
      text: "Gulp 2. It keeps its growth all fight, wherever it goes.",
      rule: ["static keeps: 1"],
    },
    practised: {
      text: "Gulp 2, or its power if more. It keeps its growth all fight, wherever it goes.",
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
    cost: cost(1, "drift"), body: [1, 3],
    plain: {
      text: "When food drops, it gulps 1 of it.",
      rule: ["drops: gulp(me,1)"],
    },
    practised: {
      text: "When food drops, it gulps 1 for each drop this turn.",
      rule: ["drops: gulp(me,dropcount)"],
    },
    fact: "Stands on three stiff fins and lets its dinner drift to it.",
  }),

  "giant-larvacean": follower({
    name: "Giant Larvacean", animal: "giant larvacean", rarity: "common", step: 2, builds: ["rise", "vent", "bones"],
    cost: cost(1, "drift"), body: [1, 2],
    plain: {
      text: "When it leaves your floor, drop 3 food.",
      rule: ["leaves: drop(3)"],
    },
    practised: {
      text: "When it leaves your floor, drop 3 food. When any other follower does, drop 1.",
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
    name: "Swimming Cucumber", animal: "swimming cucumber", rarity: "common", step: 2, builds: ["bones", "rise", "vent"],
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
    cost: cost(1, "drift"), body: [1, 3], keywords: ["Rise"],
    plain: {
      text: "Rise. When it joins, take one of your top three cards. Spend the rest.",
      rule: ["joins: look(3,spend=1)"],
    },
    practised: {
      text: "Rise. When it joins, take one of your top three cards. Spend two: it grows 1 for each follower spent.",
      rule: ["joins: look(3,spend=1,grow=1)"],
    },
    fact: "Walks on its toes, and swims by beating its arms.",
  }),

  "stir-the-silt": trick({
    name: "Stir Up Food", rarity: "common", step: 3, builds: ["gulp", "vent", "ink"],
    cost: cost(0, "drift"),
    plain: {
      text: "Drop 1 food for each card you played this turn, this one too. Your biggest follower gulps 2.",
      rule: ["cast: drop(cards); gulp(big,2)"],
    },
    practised: {
      text: "Drop 1 food for each card you played or drew this turn, this one too. Your biggest follower gulps 2.",
      rule: ["cast: drop(cards+drawn); gulp(big,2)"],
    },
  }),

  settle: trick({
    name: "Leftovers", rarity: "common", step: 1, builds: ["gulp", "vent", "bones"],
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
      text: "Sink a follower. Two fry join. Draw a card for every 2 power it had, at least one.",
      rule: ["cast: k=max(1,pw(aim)//2); sink(aim); fry(2); draw(k)"],
      ask: one("mine"),
    },
    practised: {
      text: "Sink a follower. Two fry join. Draw a card for every 2 power it had, at least one. Your biggest grows 1 for each card.",
      rule: ["cast: k=max(1,pw(aim)//2); sink(aim); fry(2); draw(k); grow(big,k)"],
      ask: one("mine"),
    },
  }),

  "old-bones": trick({
    name: "Old Bones", rarity: "common", step: 2, builds: ["bones", "rise"],
    cost: cost(1, "drift"),
    plain: {
      text: "Take a follower back from your spent pile. This card costs 1 less for each follower that sank this turn.",
      rule: ["static off: sunk", "cast: regain(aim)"],
      ask: one("spent", "follower(it)"),
    },
    practised: {
      text: "Take a follower back from your spent pile. For each that sank this turn, the dearest one left comes too.",
      rule: ["cast: regain(aim); regain_more(sunk)"],
      ask: one("spent", "follower(it)"),
    },
  }),

  "tongue-louse": follower({
    name: "Tongue Louse", animal: "tongue louse", rarity: "common", step: 4, builds: ["gulp", "vent"],
    cost: cost(0, "drift"), body: [1, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. It gives its host Gulp 1 for each guest aboard, itself too.",
      rule: ["static host_gulp: guests(host)"],
    },
    practised: {
      text: "Guest. It gives its host Gulp 1 for each guest aboard, itself too. The host gulps as it guards too.",
      rule: ["static host_gulp: guests(host)", "static host_gulp_guard: 1"],
    },
    fact: "Eats a fish's tongue, then sits there and does the tongue's work.",
  }),

  chum: trick({
    name: "Chum", rarity: "common", step: 6, builds: ["wounds", "gulp", "vent"],
    cost: cost(1, "drift"),
    plain: {
      text: "This fight: as your turn starts, drop 1 food for each health Maren lost last turn.",
      rule: ["keep: starts: drop(lastbled)"],
    },
    practised: {
      text: "This fight: as your turn starts, drop 2 food for each health Maren lost last turn.",
      rule: ["keep: starts: drop(2*lastbled)"],
    },
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  "marine-snow": trick({
    name: "Marine Snow", rarity: "uncommon", step: 3, builds: ["gulp", "vent"],
    cost: cost(1, "drift"),
    plain: {
      text: "This fight: as your turn starts, drop 1 food, and 1 more each time.",
      rule: ["keep: starts: tally(1); drop(num)"],
    },
    practised: {
      text: "This fight: as your turn starts, drop 1 food, 1 more each time, and your biggest gulps 1 of it.",
      rule: ["keep: starts: tally(1); drop(num); gulp(big_eater,1)"],
    },
    fact: "A fall of scraps from the light above. It never stops, and most of the deep lives on it.",
  }),

  "paid-in-fish": trick({
    name: "Paid in Fish", rarity: "uncommon", step: 6, builds: ["gulp", "bones"],
    cost: cost(1, "drift"),
    plain: {
      text: "This fight: each food can pay 1 mana of a cost, but none of its colours.",
      rule: ["keep: foodpays=1"],
    },
    practised: {
      text: "This fight: each food can pay 2 mana of a cost, but none of its colours.",
      rule: ["keep: foodpays=2"],
    },
    fact: "Cleaner shrimps are paid in what they clean off. It is the oldest wage in the sea.",
  }),

  "pelican-eel": follower({
    name: "Pelican Eel", animal: "pelican eel", rarity: "uncommon", step: 3, builds: ["gulp"], starts: true,
    cost: cost(2, "drift"), body: [1, 4],
    plain: {
      text: "Your followers grow 2 for each food they eat, not 1.",
      rule: ["static eat_each: 2"],
    },
    practised: {
      text: "Your followers always grow twice as much.",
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
    name: "Gobble", rarity: "uncommon", step: 1, builds: ["gulp"],
    cost: cost(2, "drift"),
    plain: {
      text: "A follower gulps all the food.",
      rule: ["cast: gulp(aim,all)"],
      ask: one("mine"),
    },
    practised: {
      text: "A follower gulps all the food, then strikes now.",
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
      text: "When another follower joins, drop 1 food for each that joined this turn or last.",
      rule: ["joins other: drop(joined+lastjoined)"],
    },
    fact: "An animal on a stalk. When it must, it drags itself away by its arms.",
  }),

  "bone-worm": follower({
    name: "Bone Worm", animal: "bone worm", rarity: "uncommon", step: 2, builds: ["bones", "ink"],
    cost: cost(1, "drift"), body: [1, 2],
    plain: {
      text: "As your turn starts, it eats your dearest spent card and grows by its cost.",
      rule: ["starts: eatspent()"],
    },
    practised: {
      text: "As your turn starts, it eats your dearest spent card and grows by its cost. As it sinks, all of them go to your hand.",
      rule: ["starts: eatspent()", "sinks: giveback()"],
    },
    fact: "Roots into whale bone with acid. It has no mouth and no gut.",
  }),

  coelacanth: follower({
    name: "Coelacanth", animal: "coelacanth", rarity: "uncommon", step: 2, builds: ["bones"], starts: true,
    cost: cost(5, "drift"), body: [7, 6],
    plain: {
      text: "One joins free, from anywhere, for every four followers that sink in a fight.",
      rule: ["anywhere sinks yours if n%4==0: joinfree(me,n)"],
    },
    practised: {
      text: "One joins free, from anywhere, for every three followers that sink in a fight.",
      rule: ["anywhere sinks yours if n%3==0: joinfree(me,n)"],
    },
    fact: "Thought dead for 66 million years, until one came up in a net in 1938.",
  }),

  pearlfish: follower({
    name: "Pearlfish", animal: "pearlfish", rarity: "uncommon", step: 4, builds: ["gulp", "bones", "rise"],
    cost: cost(0, "drift"), body: [1, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. As it joins, its host grows 1. When the host is gone, this gets all the host had grown.",
      rule: ["joins: growhosts(1)", "hostleaves: grow(me,n)"],
    },
    practised: {
      text: "Guest. As it joins, its host grows 1. When the host is gone, this gets all the host had grown and boards your biggest.",
      rule: ["joins: growhosts(1)", "hostleaves: grow(me,n); board(me,big_other)"],
    },
    fact: "Lives inside a sea cucumber and comes out at night.",
  }),

  remora: follower({
    name: "Remora", animal: "remora", rarity: "uncommon", step: 4, builds: ["wounds", "gulp", "ink"],
    cost: cost(0, "drift"), body: [1, 1], keywords: ["Guest"],
    plain: {
      text: "Guest. When its host hurts the hunter, or the hunter hurts Maren, draw a card.",
      rule: ["hurts host if it is hunter: draw(1)", "reached if it is hunter: draw(1)"],
    },
    practised: {
      text: "Guest. When its host hurts the hunter, or the hunter hurts Maren, draw a card for every 3 damage, at least one.",
      rule: ["hurts host if it is hunter: draw(max(1,n//3))", "reached if it is hunter: draw(max(1,n//3))"],
    },
    fact: "The fin on its head is a sucker. It rides bigger animals for food and cover.",
  }),

  "flapjack-octopus": follower({
    name: "Flapjack Octopus", animal: "flapjack octopus", rarity: "uncommon", step: 2, builds: ["rise", "ink"],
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
      text: "When it sinks a kin, the kin comes to your hand, free this fight.",
      rule: ["kills: takecard(it)"],
    },
    practised: {
      text: "When it sinks a kin, the kin comes to your hand, free this fight. Draw a card.",
      rule: ["kills: takecard(it); draw(1)"],
    },
    fact: "Digests so slowly that new kinds of fish have been found whole in its stomach.",
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  "black-swallower": follower({
    name: "Black Swallower", animal: "black swallower", rarity: "rare", step: 5, builds: ["gulp", "rise"],
    cost: cost(2, "drift", "drift"), body: [2, 3],
    plain: {
      text: "When it joins, it swallows a kin and grows by its power. When it leaves, the kin comes back.",
      rule: ["joins: swallow(aim or big_kin)", "leaves: spit()"],
      ask: one("kin"),
    },
    practised: {
      text: "When it joins, it swallows a kin and grows by its power. When it leaves, the kin joins you.",
      rule: ["joins: swallow(aim or big_kin)", "leaves: spit(mine=1)"],
      ask: one("kin"),
    },
    fact: "Swallows fish ten times its own weight.",
  }),

  "what-falls": trick({
    name: "Enough for All", rarity: "rare", step: 5, builds: ["gulp", "shoal"],
    cost: cost(2, "drift", "drift"),
    plain: {
      text: "Each follower gulps all the food, as if the others had not.",
      rule: ["cast: feast(0)"],
    },
    practised: {
      text: "Each follower gulps all the food, as if the others had not. The food stays.",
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
      text: "Young 4. When it sinks, it joins again as a 6/6, and the next time as a 6/3.",
      rule: ["sinks if printed_th(me)>3: rejoin(me,0,-3)"],
    },
    practised: {
      text: "Young 4. When it sinks, it joins again as a 9/6, and the next time as a 12/3.",
      rule: ["sinks if printed_th(me)>3: rejoin(me,3,-3)"],
    },
    fact: "Eleven metres long. Drops pieces of its own tail, and lives.",
  }),

  "greenland-shark": follower({
    name: "Greenland Shark", animal: "greenland shark", rarity: "rare", step: 5, builds: ["gulp", "sting"],
    cost: cost(3, "drift"), body: [3, 5],
    plain: {
      text: "Each fight you win grows it 2 for the run.",
      rule: ["anywhere won: rungrow(2)"],
    },
    practised: {
      text: "Each fight you win grows it 2 for the run, a hard fight or a boss 4.",
      rule: ["anywhere won: rungrow(4 if hardfight else 2)"],
    },
    fact: "Lives four hundred years. It is a hundred and fifty before it has young.",
  }),

  "whale-fall": trick({
    name: "Whale Fall", rarity: "rare", step: 5, builds: ["bones", "rise"],
    cost: cost(4, "drift", "drift"),
    plain: {
      text: "Every follower that sank this fight joins again, from your hand and your deck too.",
      rule: ["cast: raise_sunk(0)"],
    },
    practised: {
      text: "Every follower that sank this fight joins again, Quick, from your hand and your deck too.",
      rule: ["cast: raise_sunk(1)"],
    },
  }),
};
