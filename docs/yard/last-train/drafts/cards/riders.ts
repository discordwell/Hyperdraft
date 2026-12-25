// The riders and what the run owes or is owed, for games/last-train/content/riders.ts, each with GROW's own sentence above it.
// They are read as a fitting's rules are, for as long as the rider stays or the debt runs (`TrainRun.riders`, `TrainRun.owed`: a key,
// and for a debt how many fights it has left). What is paid, taken or healed on the spot is the stop's, not a rule.
import type { Carried } from "./riders.ts";

export const RIDERS: Readonly<Record<string, Carried>> = {
  // She minds the back: the first carriage destroyed each fight comes back to your hand.
  mabel: { name: "Mabel", rules: [{ do: "on", hears: "lost", first: 1, inFight: true, then: [{ do: "return", who: "heard", to: "hand" }] }], says: "The first carriage destroyed each fight comes back to your hand." },
  // Heal 3 more after every fight.
  old_milkers: { name: "Two Old Milkers", rules: [{ do: "on", hears: "won", then: [{ do: "heal", n: 3 }] }], says: "Heal {heal} more after every fight." },
  // She stays on the cowcatcher: start each fight with 5 Block.
  cow_on_the_line: { name: "The cow on the line", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "block", n: 5 }] }], says: "Start each fight with {next} Block." },
  // At Water you may rest and work on a card, both.
  night_shift: { name: "The night shift", rules: [{ do: "while", what: "restAndWork" }] },
  // He knows the works: every Unknown stop shows what it is, and pays 15 scrip on top. (The 15 is the road's to pay.)
  ezra: { name: "Ezra", rules: [{ do: "while", what: "knowsUnknown" }] },
  // The first two cards you lay each fight cost nothing.
  nell: { name: "Nell, who greases the axles", rules: [{ do: "while", what: "freeLays", first: 2, inFight: true }] },
  // You see each foe's next two moves, not one.
  lookout: { name: "The Lookout", rules: [{ do: "while", what: "seeTwo" }] },
  // The first Highball of each fight costs no energy, and no smoke hides a foe.
  lamplighter: { name: "The Lamplighter", rules: [{ do: "while", what: "highballCost", n: 0, first: 1, inFight: true }, { do: "while", what: "noSmoke" }], says: "The first Highball of each fight costs no energy, and no smoke hides a foe." },
  // As many as will jump: lose 10 health, and start every fight from here on with 4 cows in the cab. (The 10 is the pick-up's to take.)
  top_pen: { name: "The top pen", rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 4 }] }] },
};

export const OWED: Readonly<Record<string, Carried>> = {
  // The Devil's: 1 more energy on the first turn of every fight.
  devils_energy: { name: "That fire's too small for that boiler", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }], says: "Gain {next} more energy on the first turn of every fight." },
  // The next fight starts with 2 Drag.
  bum_steer: { name: "The Bum Steer", rules: [{ do: "on", hears: "fight", then: [{ do: "drag", n: 2 }] }] },
  // The hard fights of this act start with 2 more Strength.
  signed_daisy: { name: "The Tally Office", rules: [{ do: "on", hears: "fight", then: [{ do: "strength", n: 2, to: "all" }] }] },
  // Start every fight from here on with 4 Heat.
  shovel_in_the_window: { name: "The Pay Window", rules: [{ do: "on", hears: "fight", then: [{ do: "heat", n: 4 }] }] },
  // You are late: the next fight's foes start with 1 more Strength.
  late_for_the_yard: { name: "The Dead Yard", rules: [{ do: "on", hears: "fight", then: [{ do: "strength", n: 1, to: "all" }] }] },
  // Your first turn in each of the next 3 fights has 1 less energy.
  whole_bottle: { name: "The Milk Bar", rules: [{ do: "on", hears: "fight", then: [{ do: "while", what: "moreEnergy", n: -1, till: "turnEnd" }] }], says: "Your first turn has {moreEnergy} less energy." },
  // Start every fight from here on with 2 cows in the cab.
  kitchen_hands: { name: "The Steakhouse", rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 2 }] }] },
  // They work slow without them: every fight left in this act starts with 1 Drag.
  slow_gangs: { name: "The Union Meeting", rules: [{ do: "on", hears: "fight", then: [{ do: "drag", n: 1 }] }] },
  // Its fire is loose: every fight starts with a Cinder in your hand.
  loose_boiler: { name: "The Wreck of the 4:15", rules: [{ do: "on", hears: "turnStart", first: 1, inFight: true, then: [{ do: "throw", n: 1, to: "hand" }] }] },
  // 1 more energy on your first turn in the next 3 fights.
  riders_coffee: { name: "The Riders' Camp", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }], says: "Gain {next} more energy on your first turn." },
  // The next time your health would reach 0, it is 20 and he tips his hat.
  deaths_favour: { name: "Hello Again", rules: [{ do: "while", what: "lastStand", n: 20 }] },
};
