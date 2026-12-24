// The cards of no colour, which any deck can cast: Maren's own arms and ink, and the giants.

import type { Cards } from "./form.ts";
import { anyOf, cost, follower, maybe, one, some, trick } from "./form.ts";

export const NONE: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  "change-colour": trick({
    name: "Change Colour", rarity: "common", step: 3, builds: ["ink"],
    cost: cost(0),
    plain: {
      text: "Gain 1 mana of any colour. If you inked this turn, gain 1 more and draw a card.",
      rule: ["cast: mana(1+(inkedturn>0)); draw(1 if inkedturn else 0)"],
    },
    practised: {
      text: "Gain 1 mana of any colour, or 2 if you inked this turn. Whenever you ink other cards, this comes back to your hand.",
      rule: ["cast: mana(1+(inkedturn>0))", "spent ink if not myink: tohand(me)"],
    },
  }),

  "feel-around": trick({
    name: "Feel Around", rarity: "common", step: 2, builds: ["ink", "bones"],
    cost: cost(1),
    plain: {
      text: "Spend any cards from your hand. Draw as many, and one more.",
      rule: ["cast: k=spend(picked); draw(k+1)"],
      ask: anyOf("hand"),
    },
    practised: {
      text: "Spend any cards from your hand. Draw as many, and one more for each trick this turn, this one too.",
      rule: ["cast: k=spend(picked); draw(k+tricks)"],
      ask: anyOf("hand"),
    },
  }),

  grab: trick({
    name: "Grab", rarity: "common", step: 3, builds: ["gulp", "ink"],
    cost: cost(1),
    plain: {
      text: "Hold a foe still: your biggest follower strikes it and is not struck back.",
      rule: ["cast: answer(big,aim)"],
      ask: one("foe"),
    },
    practised: {
      text: "Hold a foe still: your biggest follower strikes it and is not struck back. Draw a card.",
      rule: ["cast: answer(big,aim); draw(1)"],
      ask: one("foe"),
    },
  }),

  "says-who": trick({
    name: "Says Who?", rarity: "common", step: 6, builds: ["ink"],
    cost: cost(1),
    plain: {
      text: "This round the hunter's own rule does not count. Draw a card.",
      rule: ["cast: hush(1); draw(1)"],
    },
    practised: {
      text: "This round and the next, the hunter's own rule does not count. Draw a card.",
      rule: ["cast: hush(2); draw(1)"],
    },
  }),

  "no-vacancy": trick({
    name: "No Vacancy", rarity: "common", step: 6, builds: ["ink", "shoal"],
    cost: cost(1),
    plain: {
      text: "Close one or more of your empty places for this fight and the next. Draw a card for each.",
      rule: ["cast: k=shut(); draw(k)"],
      ask: some("place", 1, "any"),
    },
    practised: {
      text: "Close one or more of your empty places for this fight and the next. Draw a card for each closed so far.",
      rule: ["cast: k=shut(); draw(closed if k>0 else 0)"],
      ask: some("place", 1, "any"),
    },
  }),

  "jet-away": trick({
    name: "Jet Away", rarity: "common", step: 2, builds: ["rise", "ink"],
    cost: cost(1),
    plain: {
      text: "You may take a follower back to your hand. The next strike at Maren misses.",
      rule: ["cast if aim: lift(aim)", "cast: miss(1)"],
      ask: maybe("mine"),
    },
    practised: {
      text: "Take any number of followers back to your hand. For each, one strike at Maren misses.",
      rule: ["cast: miss(lift_many())"],
      ask: some("mine", 1, "any"),
    },
  }),

  coffinfish: follower({
    name: "Coffinfish", animal: "coffinfish", rarity: "common", step: 3, builds: ["ink", "sting"],
    cost: cost(2), body: [1, 4],
    plain: {
      text: "It holds up to three mana you leave unspent, for your next turn.",
      rule: ["static hold: 3"],
    },
    practised: {
      text: "It holds all mana you leave unspent until you spend it.",
      rule: ["static hold: all"],
    },
    fact: "Fills its gills with water, swells up, and holds it for minutes.",
  }),

  cuttlefish: follower({
    name: "Cuttlefish", animal: "cuttlefish", rarity: "common", step: 6, builds: ["ink"],
    cost: cost(2), body: [2, 3],
    plain: {
      text: "In the ink, it counts as every card still missing.",
      rule: ["static ink_rest: 1"],
    },
    practised: {
      text: "In the ink, it counts as every card still missing, each in the colour you pick.",
      rule: ["static ink_rest: 2"],
    },
    fact: "It changes its colours in less than a second, and very likely sees none of them.",
  }),

  megamouth: follower({
    name: "Megamouth", animal: "megamouth", rarity: "common", step: 4, builds: ["shoal", "rise", "gulp"],
    cost: cost(5), body: [4, 5], keywords: ["Young 3"],
    plain: {
      text: "Young 3. When it joins, your others each grow 1.",
      rule: ["joins: growall(1)"],
    },
    practised: {
      text: "Young 3. When it joins, your others each grow 1 for each that joined this turn, counting itself.",
      rule: ["joins: growall(joined)"],
    },
    fact: "Five metres of shark that nobody had seen before 1976.",
  }),

  "sixgill-shark": follower({
    name: "Sixgill Shark", animal: "sixgill shark", rarity: "common", step: 4, builds: ["gulp", "rise"],
    cost: cost(5), body: [5, 5], keywords: ["Young 4"],
    plain: {
      text: "Young 4. When it joins, it strikes a kin and is not struck back.",
      rule: ["joins: fight(me,aim or big_kin)"],
      ask: one("kin"),
    },
    practised: {
      text: "Young 4. When it joins, it strikes each kin and is not struck back.",
      rule: ["joins: fight(me,kins)"],
    },
    fact: "Older than the dinosaurs, and in no hurry.",
  }),

  undertow: trick({
    name: "Undertow", rarity: "common", step: 2, builds: ["rise", "ink"],
    cost: cost(0),
    plain: {
      text: "Take a follower back to your hand. It costs 2 less this turn.",
      rule: ["cast: lift(aim,off=2)"],
      ask: one("mine"),
    },
    practised: {
      text: "Take any number of followers back to your hand. They cost 1 less this turn.",
      rule: ["cast: lift_many(off=1)"],
      ask: some("mine", 1, "any"),
    },
  }),

  "carry-stones": trick({
    name: "Carry Stones", rarity: "common", step: 3, builds: ["ink"],
    cost: cost(1),
    plain: {
      text: "Take two of your sources back to your hand. You can lay two more this turn.",
      rule: ["cast: carry(2); morelay(2)"],
      ask: some("sources", 1, 2),
    },
    practised: {
      text: "Take any of your sources back to your hand. You can lay that many more this turn.",
      rule: ["cast: k=carry(all); morelay(k)"],
      ask: some("sources", 1, "any"),
    },
    fact: "Octopuses build dens out of stones, and carry shells about to hide in.",
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  "turncoat-octopus": follower({
    name: "Trickster Octopus", animal: "turncoat octopus", rarity: "uncommon", step: 3, builds: ["ink", "gulp"], starts: true,
    cost: cost(2), body: [1, 3],
    plain: {
      text: "When you play a trick, its power doubles this turn.",
      rule: ["trick: double(me)"],
    },
    practised: {
      text: "When you play a trick or ink, its power doubles this turn.",
      rule: ["trick: double(me)", "ink: double(me)"],
    },
    fact: "Clear as glass until blue light touches it, and then all at once red.",
  }),

  "same-again": trick({
    name: "Same Again", rarity: "uncommon", step: 3, builds: ["ink"],
    cost: cost(1),
    plain: {
      text: "The next trick you play this turn happens twice.",
      rule: ["cast: again(1)"],
    },
    practised: {
      text: "The next trick this turn happens once more for each trick before it.",
      rule: ["cast: again(tricks)"],
    },
  }),

  "black-water": trick({
    name: "Black Water", rarity: "uncommon", step: 3, builds: ["ink"],
    cost: cost(2),
    plain: {
      text: "The hunter takes 3 for each time you inked this fight.",
      rule: ["cast: hit(hunter,3*inks)"],
    },
    practised: {
      text: "The hunter takes 3 for each card you inked with this fight.",
      rule: ["cast: hit(hunter,3*inkcards)"],
    },
  }),

  "vampire-squid": follower({
    name: "Vampire Squid", animal: "vampire squid", rarity: "uncommon", step: 3, builds: ["ink", "sting"], starts: true,
    cost: cost(3), body: [2, 4],
    plain: {
      text: "When you ink, it happens twice.",
      rule: ["static ink_twice: 1"],
    },
    practised: {
      text: "Your inks take one card fewer, at least one, and happen twice.",
      rule: ["static ink_twice: 1", "static ink_less: 1"],
    },
    fact: "Has no ink. It squirts a cloud of glowing slime, and hides in its own cloak.",
  }),

  "nine-brains": trick({
    name: "Nine Brains", rarity: "uncommon", step: 3, builds: ["ink"],
    cost: cost(1),
    plain: {
      text: "This fight: when you draw a card, the hunter takes 1. Draw a card.",
      rule: ["keep: draws: hit(hunter,1)", "cast: draw(1)"],
    },
    practised: {
      text: "This fight: when you draw a card, each foe takes 1. Draw a card.",
      rule: ["keep: draws: hit(foes,1)", "cast: draw(1)"],
    },
    fact: "An octopus has one brain for itself and one for every arm.",
  }),

  "leave-it-to-wait": trick({
    name: "Leave It to Wait", rarity: "uncommon", step: 3, builds: ["ink"],
    cost: cost(1),
    plain: {
      text: "Set aside a card from your hand. After half its cost in turns, you play it free.",
      rule: ["cast: wait(picked,half=1)"],
      ask: one("hand"),
    },
    practised: {
      text: "Set aside a card from your hand. Next turn, you play it free.",
      rule: ["cast: wait(picked,half=0)"],
      ask: one("hand"),
    },
  }),

  "bloody-belly": follower({
    name: "Bloody-Belly", animal: "bloody-belly", rarity: "uncommon", step: 2, builds: ["ink", "rise", "bones"],
    cost: cost(2), body: [1, 3],
    plain: {
      text: "When it joins, it swallows the dearest trick in your hand. When it leaves, that trick happens, free.",
      rule: ["joins: swallowtrick()", "leaves: casttrick(1)"],
    },
    practised: {
      text: "When it joins, it swallows the dearest trick in your hand. When it leaves, that trick happens twice, free.",
      rule: ["joins: swallowtrick()", "leaves: casttrick(2)"],
    },
    fact: "Its belly is red to hide the glow of what it has swallowed.",
  }),

  "shape-in-the-ink": trick({
    name: "Shape in the Ink", rarity: "uncommon", step: 3, builds: ["ink", "gulp"],
    cost: cost(1),
    plain: {
      text: "This fight: when you ink, a copy of your biggest follower joins until your next turn ends.",
      rule: ["keep: ink: ghostcopy(1)"],
    },
    practised: {
      text: "This fight: when you ink, a copy of your biggest follower joins, and stays.",
      rule: ["keep: ink: ghostcopy(0)"],
    },
    fact: "Thick ink holds the shape of an octopus while the octopus leaves.",
  }),

  manta: follower({
    name: "Manta", animal: "manta", rarity: "uncommon", step: 6, builds: ["shoal", "sting", "gulp"],
    cost: cost(4), body: [2, 5],
    plain: {
      text: "Its guests do for all your followers what they do for it.",
      rule: ["static shares: 1"],
    },
    practised: {
      text: "Every guest does for all your followers what it does for its host.",
      rule: ["static shares: 2"],
    },
    fact: "Small fish ride on it and clean it, and it comes back to the same reef for that.",
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  "eight-arms": trick({
    name: "Eight Arms", rarity: "rare", step: 5, builds: ["ink"],
    cost: cost(3),
    plain: {
      text: "This fight: the first other trick you play each turn happens twice.",
      rule: ["keep: firstagain=1"],
    },
    practised: {
      text: "This fight: the first other trick you play each turn happens once more for each trick in your arms.",
      rule: ["keep: firstagain=held"],
    },
  }),

  "one-body": trick({
    name: "One Body", rarity: "rare", step: 5, builds: ["gulp", "shoal"],
    cost: cost(1),
    plain: {
      text: "Two followers become one: one place, both bodies, all they do.",
      rule: ["cast: fuse(2)"],
      ask: some("mine", 2, 2),
    },
    practised: {
      text: "Any number of followers become one: one place, all their bodies, all they do.",
      rule: ["cast: fuse(all)"],
      ask: some("mine", 2, "any"),
    },
  }),

  "mimic-octopus": follower({
    name: "Mimic Octopus", animal: "mimic octopus", rarity: "rare", step: 5, builds: ["rise", "gulp"],
    cost: cost(4), body: [0, 1],
    plain: {
      text: "It joins as a copy of any creature, theirs too, growth and all.",
      rule: ["joins: mimic(aim,0)"],
      ask: one("any"),
    },
    practised: {
      text: "It joins as a copy of any creature, theirs too, growth and all, and is Quick.",
      rule: ["joins: mimic(aim,1)"],
      ask: one("any"),
    },
    fact: "Can pass for a sea snake, a flatfish or a lionfish, as it needs.",
  }),

  "everything-she-knows": trick({
    name: "Everything She Knows", rarity: "rare", step: 5, builds: ["ink"],
    cost: cost(4),
    plain: {
      text: "Take every trick in your spent pile back to your hand.",
      rule: ["cast: alltricks(0)"],
    },
    practised: {
      text: "Take every trick back from your spent pile. The next trick you play that costs mana is free.",
      rule: ["cast: alltricks(1)"],
    },
  }),

  "open-arms": trick({
    name: "Open Arms", rarity: "rare", step: 5, builds: ["bones", "rise"],
    cost: cost(4),
    plain: {
      text: "A kin joins you, and every other of its kind with it.",
      rule: ["cast: turnkin(aim,0)"],
      ask: one("kin"),
    },
    practised: {
      text: "A kin joins you, with every other of its kind. They are yours for the run.",
      rule: ["cast: turnkin(aim,1)"],
      ask: one("kin"),
    },
  }),

  "sperm-whale": follower({
    name: "Sperm Whale", animal: "sperm whale", rarity: "rare", step: 5, builds: ["gulp", "rise"],
    cost: cost(7), body: [9, 9], keywords: ["Young 6"],
    plain: {
      text: "Young 6. When it joins, it strikes now, and nothing blocks it.",
      rule: ["joins: strike(me,clear=1)"],
    },
    practised: {
      text: "Young 6. When it joins, all followers strike now, and nothing blocks them.",
      rule: ["joins: strike_all(clear=1)"],
    },
    fact: "Dives a mile for squid, and sleeps standing on its tail.",
  }),

  // The arm that joins is content/kit.ts's.
  "it-grows-back": trick({
    name: "It Grows Back", rarity: "rare", step: 6, builds: ["bones", "gulp"],
    cost: cost(3),
    plain: {
      text: "Maren gives an arm, 10 health: a Quick 6/6, hit whenever she is. Win while it stands, and she has it back.",
      rule: ["cast: arm()"],
    },
    practised: {
      text: "Maren gives an arm, 10 health: a Quick 6/6, 2 bigger for each 10 she lacks, hit whenever she is. Win while it stands, and she has it back.",
      rule: ["cast: arm(1)"],
    },
  }),
};
