// Heat's cards: food burned, followers spent, and blows in the middle of the turn.

import type { Cards } from "./form.ts";
import { anyOf, cost, follower, one, some, trick } from "./form.ts";

export const HEAT: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  "vent-shrimp": follower({
    name: "Vent Shrimp", animal: "vent shrimp", rarity: "common", step: 2, builds: ["vent", "bones", "rise"], starts: true,
    cost: cost(0, "heat"), body: [1, 1],
    plain: {
      text: "When you Vent, it joins from your spent pile, free.",
      rule: ["spent vents: joinfree(me)"],
    },
    practised: {
      text: "When you Vent, it joins free from your spent pile, hand or deck.",
      rule: ["anywhere vents: joinfree(me)"],
    },
    fact: "Has no eyes, but a patch on its back that sees the glow of a vent.",
  }),

  "giant-tube-worm": follower({
    name: "Giant Tube Worm", animal: "giant tube worm", rarity: "common", step: 3, builds: ["vent", "gulp", "sting"], starts: true,
    cost: cost(1, "heat"), body: [0, 4],
    plain: {
      text: "It cannot eat. As your turn ends, Vent 1. It grows 1 for each food you Vent.",
      rule: ["static noeat: 1", "ends: vent(1)", "vents: grow(me,n)"],
    },
    practised: {
      text: "It cannot eat. As your turn ends, Vent 1. When you Vent, it and your smallest other grow as much.",
      rule: ["static noeat: 1", "ends: vent(1)", "vents: grow(me,n); grow(small_other,n)"],
    },
    fact: "No mouth, no gut, and as tall as a man in two years.",
  }),

  eelpout: follower({
    name: "Eelpout", animal: "eelpout", rarity: "common", step: 2, builds: ["vent", "bones"],
    cost: cost(1, "heat"), body: [2, 2],
    plain: {
      text: "When it joins, and when it sinks, Vent 2.",
      rule: ["joins: vent(2)", "sinks: vent(2)"],
    },
    practised: {
      text: "When it joins, and when it sinks, Vent as much as its power.",
      rule: ["joins: vent(pw(me))", "sinks: vent(pw(me))"],
    },
    fact: "Lies among the tube worms and picks off what it likes.",
  }),

  "scaly-snail": follower({
    name: "Scaly Snail", animal: "scaly snail", rarity: "common", step: 4, builds: ["sting", "vent"],
    cost: cost(1, "heat"), body: [1, 3],
    plain: {
      text: "Each hit on it is 1 smaller for each Heat source you have.",
      rule: ["static shell: heat"],
    },
    practised: {
      text: "Each hit on it is 1 smaller for each Heat source you have. What that stops hits the striker.",
      rule: ["static shell: heat", "static shell_back: 1"],
    },
    fact: "The only animal with iron in its shell and its foot.",
  }),

  "yeti-crab": follower({
    name: "Yeti Crab", animal: "yeti crab", rarity: "common", step: 3, builds: ["vent", "ink"],
    cost: cost(1, "heat"), body: [1, 3],
    plain: {
      text: "Act: gain 1 mana of any colour, and 1 more if you Vented this turn.",
      rule: ["act: mana(1+(vented>0))"],
      act: "gain mana",
    },
    practised: {
      text: "Act: gain 1 mana of any colour, and 1 more for each Vent this turn.",
      rule: ["act: mana(1+vented)"],
      act: "gain mana",
    },
    fact: "Farms bacteria on its hairy claws, and waves them over the seep to feed them.",
  }),

  "trench-amphipod": follower({
    name: "Trench Amphipod", animal: "trench amphipod", rarity: "common", step: 3, builds: ["wounds", "vent", "gulp", "ink"], starts: true,
    cost: cost(0, "heat"), body: [1, 1],
    plain: {
      text: "When you lay a source, its power doubles this turn. When a strike reaches Maren, it grows 1.",
      rule: ["lays: double(me)", "reached: grow(me,1)"],
    },
    practised: {
      text: "When you lay a source, it grows 1 and its power doubles this turn. When a strike reaches Maren, it grows 2.",
      rule: ["lays: grow(me,1); double(me)", "reached: grow(me,2)"],
    },
    fact: "Wears a coat of aluminium in the deepest trench there is, and smells a meal from far off.",
  }),

  "kitefin-shark": follower({
    name: "Kitefin Shark", animal: "kitefin shark", rarity: "common", step: 1, builds: ["bones", "rise"],
    cost: cost(2, "heat"), body: [3, 2],
    plain: {
      text: "When it joins, the hunter takes 1 for each follower that sank this fight.",
      rule: ["joins: hit(hunter,mysunk)"],
    },
    practised: {
      text: "When it joins, the hunter takes 1 for everything that sank this fight.",
      rule: ["joins: hit(hunter,allsunk)"],
    },
    fact: "The biggest animal with a backbone that makes its own light.",
  }),

  spout: trick({
    name: "Spout", rarity: "common", step: 3, builds: ["vent", "ink"],
    cost: cost(0, "heat"),
    plain: {
      text: "Drop 1 food, then Vent 2. Draw a card.",
      rule: ["cast: drop(1); vent(2); draw(1)"],
    },
    practised: {
      text: "Drop 1 food, then Vent 2, and 2 more for each Vent before it this turn. Draw a card.",
      rule: ["cast: drop(1); vent(2+2*vented); draw(1)"],
    },
  }),

  "boil-up": trick({
    name: "Boil Up", rarity: "common", step: 2, builds: ["vent", "bones"],
    cost: cost(1, "heat"),
    plain: {
      text: "Drop 1 food, then Vent 1. Do it again.",
      rule: ["cast: boil(2)"],
    },
    practised: {
      text: "Drop 1 food, then Vent 1. Do it again, and once more for each follower that sank this turn.",
      rule: ["cast: boil(2+sunk)"],
    },
  }),

  jet: trick({
    name: "Jet", rarity: "common", step: 3, builds: ["ink", "vent"],
    cost: cost(1, "heat"),
    plain: {
      text: "4 damage to a foe. If you Vented this turn, it comes back to your hand.",
      rule: ["cast: hit(aim,4); comeback(vented>0)"],
      ask: one("foe"),
    },
    practised: {
      text: "4 damage to a foe, 1 more each time you play it again this fight. If you Vented this turn, it comes back to your hand.",
      rule: ["cast: hit(aim,4+played); comeback(vented>0)"],
      ask: one("foe"),
    },
  }),

  punch: trick({
    name: "Punch", rarity: "common", step: 3, builds: ["gulp", "ink", "sting"],
    cost: cost(1, "heat"),
    plain: {
      text: "A follower grows 1, then strikes now.",
      rule: ["cast: grow(aim,1); strike(aim)"],
      ask: one("mine"),
    },
    practised: {
      text: "A follower grows 1, then strikes now, and nothing blocks it.",
      rule: ["cast: grow(aim,1); strike(aim,clear=1)"],
      ask: one("mine"),
    },
    fact: "Octopuses that hunt with fish punch the ones that are not helping.",
  }),

  "fire-urchin": follower({
    name: "Fire Urchin", animal: "fire urchin", rarity: "common", step: 4, builds: ["sting", "gulp"], starts: true,
    cost: cost(0, "heat"), body: [0, 2], keywords: ["Guest"],
    plain: {
      text: "Guest. What strikes its host is Stung 2.",
      rule: ["struck host if not raked: sting(it,2)"],
    },
    practised: {
      text: "Guest. What strikes its host is Stung as much as it dealt, at least 2.",
      rule: ["struck host if not raked: sting(it,max(2,took))"],
    },
    fact: "Carrier crabs hold one on their backs with their last pair of legs.",
  }),

  "hoff-crab": follower({
    name: "Hoff Crab", animal: "hoff crab", rarity: "common", step: 4, builds: ["sting", "shoal"],
    cost: cost(1, "heat"), body: [1, 3],
    plain: {
      text: "When it guards, it has +1/+1 for each other guard.",
      rule: ["static guard_each: 1"],
    },
    practised: {
      text: "When it guards, your guards each have +1/+1 for each other guard.",
      rule: ["static guard_all: 1"],
    },
    fact: "Crowds the warm rock beside a vent, six hundred to the square metre.",
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  ventworm: follower({
    name: "Ventworm", animal: "pompeii worm", rarity: "uncommon", step: 2, builds: ["vent", "bones"], starts: true,
    cost: cost(2, "heat"), body: [1, 4],
    plain: {
      text: "As your turn ends, drop 1 food, then Vent half the food, rounded up.",
      rule: ["ends: drop(1); vent((food+1)//2)"],
    },
    practised: {
      text: "As your turn ends, drop 1 food, then Vent half the food, rounded up. Your smallest grows as much.",
      rule: ["ends: drop(1); vent((food+1)//2); grow(small,burnednow)"],
    },
    fact: "Lives in water hot enough to cook it, with its head out in the cold.",
  }),

  opah: follower({
    name: "Opah", animal: "opah", rarity: "uncommon", step: 3, builds: ["vent", "gulp"],
    cost: cost(2, "heat"), body: [3, 3],
    plain: {
      text: "It strikes once more for each Vent this turn.",
      rule: ["static strikes: 1+vented"],
    },
    practised: {
      text: "It strikes once more for each food Vented this turn.",
      rule: ["static strikes: 1+burned"],
    },
    fact: "The only fish known to be warm right through.",
  }),

  "vent-skate": follower({
    name: "Vent Skate", animal: "vent skate", rarity: "uncommon", step: 2, builds: ["vent", "rise", "shoal"], starts: true,
    cost: cost(2, "heat"), body: [1, 4],
    plain: {
      text: "When you Vent, a 2/2 pup joins.",
      rule: ["vents: pup(2)"],
    },
    practised: {
      text: "When you Vent, a pup joins, as big as the food burned, at least 2/2.",
      rule: ["vents: pup(max(2,n))"],
    },
    fact: "Lays its eggs beside hot vents, so that they hatch years sooner.",
  }),

  "hot-plume": trick({
    name: "Hot Plume", rarity: "uncommon", step: 3, builds: ["vent"],
    cost: cost(2, "heat", "heat"),
    plain: {
      text: "Vent all the food. Each kin takes 1 for every three food burned.",
      rule: ["cast: vent(all); hit(kins,burnednow//3)"],
    },
    practised: {
      text: "Vent all the food. Each kin takes 1 for each food burned.",
      rule: ["cast: vent(all); hit(kins,burnednow)"],
    },
  }),

  cannonball: trick({
    name: "Cannonball", rarity: "uncommon", step: 2, builds: ["bones", "gulp"],
    cost: cost(1, "heat"),
    plain: {
      text: "Sink a follower. Two fry join. The hunter takes the power it had.",
      rule: ["cast: w=pw(aim); sink(aim); fry(2); hit(hunter,w)"],
      ask: one("mine"),
    },
    practised: {
      text: "Sink a follower. Two fry join. The hunter takes the power and toughness it had.",
      rule: ["cast: w=pw(aim)+th(aim); sink(aim); fry(2); hit(hunter,w)"],
      ask: one("mine"),
    },
  }),

  "squat-lobster": follower({
    name: "Squat Lobster", animal: "squat lobster", rarity: "uncommon", step: 2, builds: ["gulp", "rise"],
    cost: cost(1, "heat"), body: [2, 2],
    plain: {
      text: "When it joins, sink any sources. It grows 3 for each.",
      rule: ["joins: eatsources(picked,3)"],
      ask: anyOf("sources"),
    },
    practised: {
      text: "When it joins, sink any sources. It grows 3 for each. When it sinks, lay them again.",
      rule: ["joins: eatsources(picked,3)", "sinks: relay()"],
      ask: anyOf("sources"),
    },
    fact: "One kind eats nothing but trees that have sunk to the bottom.",
  }),

  "humboldt-squid": follower({
    name: "Humboldt Squid", animal: "humboldt squid", rarity: "uncommon", step: 2, builds: ["bones", "gulp", "shoal"], starts: true,
    cost: cost(2, "heat"), body: [3, 3],
    plain: {
      text: "Before it strikes, it sinks your smallest other and grows by that one's power.",
      rule: ["strikes: cannibal(0)"],
    },
    practised: {
      text: "Before it strikes, it sinks your smallest other and grows by that one's power plus toughness.",
      rule: ["strikes: cannibal(1)"],
    },
    fact: "Turns on its own wounded in the middle of a hunt.",
  }),

  "deep-mantis-shrimp": follower({
    name: "Mantis Shrimp", animal: "mantis shrimp", rarity: "uncommon", step: 4, builds: ["gulp", "sting"],
    cost: cost(2, "heat"), body: [3, 4],
    plain: {
      text: "It strikes once more for each guest it carries.",
      rule: ["static strikes: 1+guests(me)"],
    },
    practised: {
      text: "It can carry three guests, and strikes once more for each.",
      rule: ["static strikes: 1+guests(me)", "static room: 3"],
    },
    fact: "Its claw takes off like a bullet, and the water flashes behind it.",
  }),

  "scald-them": trick({
    name: "Scald Them", rarity: "uncommon", step: 3, builds: ["vent", "sting"],
    cost: cost(1, "heat"),
    plain: {
      text: "2 damage to every foe. For each that sinks, Vent 1.",
      rule: ["cast: k=hit(foes,2); vent_each(k)"],
    },
    practised: {
      text: "2 damage to every foe, and again if you Vented this turn. Vent 1 for each that sinks.",
      rule: ["cast: v=vented; k=hit(foes,2); k+=hit(foes,2) if v else 0; vent_each(k)"],
    },
  }),

  "jelly-bloom": trick({
    name: "Jelly Bloom", rarity: "uncommon", step: 4, builds: ["sting", "shoal", "bones"],
    cost: cost(1, "heat"),
    plain: {
      text: "Each foe is Stung 3, and each of your followers 1. Draw a card.",
      rule: ["cast: sting(foes,3); sting(followers,1); draw(1)"],
    },
    practised: {
      text: "Each foe is Stung 3, each of your followers 1, and the hunter 1 more for each follower you have. Draw a card.",
      rule: ["cast: sting(foes,3); sting(followers,1); sting(hunter,yours); draw(1)"],
    },
  }),

  "snapping-shrimp": follower({
    name: "Snapping Shrimp", animal: "snapping shrimp", rarity: "uncommon", step: 3, builds: ["ink", "vent"], starts: true,
    cost: cost(1, "heat"), body: [1, 2],
    plain: {
      text: "When you play a trick, the hunter takes 1 for each trick this turn.",
      rule: ["trick: hit(hunter,tricks)"],
    },
    practised: {
      text: "When you play a trick, each foe takes 1 for each trick this turn.",
      rule: ["trick: hit(foes,tricks)"],
    },
    fact: "Its claw snaps shut so fast that the bubble it makes is nearly as hot as the sun.",
  }),

  "cloak-anemone": follower({
    name: "Cloak Anemone", animal: "cloak anemone", rarity: "uncommon", step: 4, builds: ["bones", "gulp", "sting"],
    cost: cost(0, "heat"), body: [0, 2], keywords: ["Guest"],
    plain: {
      text: "Guest. When its host would sink, this sinks instead, and the host grows 2.",
      rule: ["static ward: 1", "static ward_grows: 2"],
    },
    practised: {
      text: "Guest. When its host would sink, this sinks instead, goes to your hand, and the host grows 2.",
      rule: ["static ward: 2", "static ward_grows: 2"],
    },
    fact: "Grows over a hermit crab's shell, and goes where the crab goes.",
  }),

  "loneliest-whale": follower({
    name: "The Loneliest Whale", animal: "whale", rarity: "uncommon", step: 6, builds: ["gulp", "bones"],
    cost: cost(3, "heat"), body: [1, 1],
    plain: {
      text: "+2/+2 for each empty place on your floor.",
      rule: ["static size: 2*max(0,room)"],
    },
    practised: {
      text: "All your followers have +2/+2 for each empty place on your floor.",
      rule: ["static all_size: 2*max(0,room)"],
    },
    fact: "Since 1989 microphones in the Pacific have heard a whale that calls at 52 hertz, higher than any other of its size. Nobody has seen it.",
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  "old-seep-worm": follower({
    name: "Old Seep Worm", animal: "old seep worm", rarity: "rare", step: 5, builds: ["vent", "ink"],
    cost: cost(1, "heat"), body: [0, 3],
    plain: {
      text: "Act: gain 2 Heat mana for each turn it has stood.",
      rule: ['act: mana(2*stood,"heat")'],
      act: "gain mana",
    },
    practised: {
      text: "Act: gain 2 mana of any colour for each turn it has stood.",
      rule: ["act: mana(2*stood)"],
      act: "gain mana",
    },
    fact: "Grows a hand's width in ten years. The oldest are 250.",
  }),

  "pearl-octopus": follower({
    name: "Pearl Octopus", animal: "pearl octopus", rarity: "rare", step: 5, builds: ["vent", "bones", "gulp"],
    cost: cost(2, "heat"), body: [1, 4],
    plain: {
      text: "Each turn, your first Vent sets off what followers and tricks in your arms do as turns start and end.",
      rule: ["vents once: allnow(1)"],
    },
    practised: {
      text: "Each turn, your first Vent twice sets off what followers and tricks in your arms do as turns start and end.",
      rule: ["vents once: allnow(2)"],
    },
    fact: "Nests in warm springs, where its eggs hatch in two years and not in eight.",
  }),

  "black-smoker": trick({
    name: "Black Smoker", rarity: "rare", step: 5, builds: ["vent"],
    cost: cost(2, "heat"),
    plain: {
      text: "This fight: each food you Vent deals 1 more for each food Vented before it this turn.",
      rule: ["keep: smoker=burned"],
    },
    practised: {
      text: "This fight: each food you Vent deals 1 more for each food Vented before it this fight.",
      rule: ["keep: smoker=burnedfight"],
    },
  }),

  "elephant-seal": follower({
    name: "Elephant Seal", animal: "elephant seal", rarity: "rare", step: 5, builds: ["gulp", "vent", "ink"],
    cost: cost(3, "heat"), body: [4, 5], keywords: ["Quick"],
    plain: {
      text: "Quick. Act: gain 1 mana of any colour for each it has grown.",
      rule: ["act: mana(gr(me))"],
      act: "gain mana",
    },
    practised: {
      text: "Quick. Act: gain 1 mana of any colour for each your followers have grown.",
      rule: ["act: mana(allgrown)"],
      act: "gain mana",
    },
    fact: "Dives two kilometres down, again and again, for months.",
  }),

  quake: trick({
    name: "Quake", rarity: "rare", step: 5, builds: ["vent", "ink"],
    cost: cost(2, "heat"),
    plain: {
      text: "Sink any of your sources. The hunter takes 3 for each.",
      rule: ["cast: hit(hunter,3*sinksources(picked))"],
      ask: some("sources", 1, "any"),
    },
    practised: {
      text: "Sink any of your sources. The hunter takes 3 for each. Then lay them all again.",
      rule: ["cast: k=sinksources(picked); hit(hunter,3*k); relay(k)"],
      ask: some("sources", 1, "any"),
    },
  }),

  stargazer: follower({
    name: "Stargazer", animal: "stargazer", rarity: "rare", step: 6, builds: ["wounds", "sting", "shoal"],
    cost: cost(3, "heat"), body: [3, 4],
    plain: {
      text: "When a strike nobody guards reaches Maren, all your followers that wait strike that foe.",
      rule: ["reached if unguarded: waiters(it)"],
    },
    practised: {
      text: "When a strike nobody guards reaches Maren, all your followers that wait strike that foe. Once a turn they grow 1 first.",
      rule: ["reached if unguarded once: growwaiters(1)", "reached if unguarded: waiters(it)"],
    },
    fact: "Buries itself until only its eyes and mouth are out. Some kinds give electric shocks.",
  }),
};
