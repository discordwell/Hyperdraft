// The new events, each whole in itself: nobody in them comes back (asked for so, 2026-12-24). What stands at the head of `signals.ts` holds here as well.
// Look first at what there is at the gate of a city under siege, and already funny, strange or frightening; then say what you do about it with your hands. The reasons: story/REASONS.md.
// An event of several pages: a choice leads to them (`leads`, `risk`), and each says whose page it is (`inside`). The first answer of such a page is what the choice before it promises, in the same numbers.

import type { Signal } from "./signals.ts";

export const NEW_TALES = {
  // The Approach.
  // D'han, thrown clear as her hand came down on his boarding party, one of Talok's (asked for so, 2026-12-26). He is met this once.
  onYourBack: {
    acts: [1],
    day: 5,
    picture: "From above: somebody in a hardsuit, flat and perfectly still between a red and a blue container, and one of your fingers coming down to touch him.",
    says: ["A Melk has been lying on your back since you left the station.", "He was sent to take you, and his air is running out."],
    choices: [
      { id: "food", label: "Give him rations; ask what is ahead", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "weak" }, { v: "next", how: "unseen" }] },
      { id: "cutters", label: "Take his cutters; he uses them first", price: [{ v: "hurt", n: 7 }], gain: [{ v: "card", id: "jackInTheBox" }] },
      { id: "sell", label: "Sell him to Talok, who then finds you", price: [{ v: "next", how: "seen" }], gain: [{ v: "cargo", n: 3 }] },
    ],
  },
  bet: {
    acts: [1],
    picture: "A Raider with all four engines burning, and one of your hands shut around its bow.",
    says: ["A Melk crew bets that no hand of yours can hold their ship for two days.", "The stronger the hand, the more they put up."],
    choices: [
      { id: "hold", label: "Hold their ship with one hand", price: [{ v: "away", days: 2, whose: "chosen" }], gain: [{ v: "wins", per: 2 }] },
      { id: "lose", label: "Let them win, and hear them boast", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "weak" }, { v: "next", how: "rested" }] },
    ],
  },
  gangs: {
    acts: [1],
    picture: "A Grinder and a Boarder locked together in front of you, and neither looks at you.",
    says: ["Two Melk gangs have found you at the same time.", "They have begun to fight over who may rob you."],
    choices: [
      { id: "slick", label: "Hold the Grinder for the other gang", price: [{ v: "hurt", n: 6 }], gain: [{ v: "wreck", foes: ["grinder"] }] },
      { id: "boarder", label: "Hold the Boarder for the other gang", price: [{ v: "hurt", n: 6 }], gain: [{ v: "wreck", foes: ["limpet"] }] },
      { id: "wait", label: "Wait a day; pick up what falls off", price: [{ v: "days", n: 1 }], gain: [{ v: "cargo", n: 3 }] },
    ],
  },
  sprout: {
    acts: [1],
    picture: "One of your containers, burst open, and a new arm out of it.",
    says: ["You are bringing arms to Viviston, and in one container it was the other kind.", "It got too warm in there, and one of them has grown."],
    choices: [
      { id: "grow", label: "Let it grow onto you", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "grown", rarity: null, n: 1 }] },
      { id: "eat", label: "Eat it", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 16 }] },
    ],
  },
  hisPiece: {
    acts: [1, 2],
    needs: "taken",
    picture: "Somebody in a small open craft, pointing at the piece of a warship that has grown into you.",
    says: ["The captain of a ship you broke has come to you alone.", "He wants back the piece of it that you wear."],
    choices: [
      { id: "sell", label: "Sell it back to him", price: [{ v: "giveBack" }], gain: [{ v: "cargo", n: 4 }] },
      { id: "swap", label: "Swap it for one he has brought", price: [{ v: "giveBack" }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }, { v: "cargo", n: 1 }] },
      { id: "learn", label: "Pay him to show you its use", price: [{ v: "pay", n: 1 }], gain: [{ v: "further", taken: true }] },
    ],
  },
  thief: {
    acts: [1],
    picture: "One of your hands, and on it three containers, a door, a captain's chair, a clock and somebody's supper.",
    says: ["One of your hands has been stealing from other ships while you slept.", "You have found what it took."],
    choices: [
      { id: "keep", label: "Keep it; one of the owners strikes you", price: [{ v: "hurt", n: 6 }], gain: [{ v: "cargo", n: 3 }] },
      { id: "send", label: "Send it out again for three days", price: [{ v: "away", days: 3, whose: "chosen" }], gain: [{ v: "brings", gives: [[{ v: "cargo", n: 4 }], [{ v: "heal", n: 22 }], [{ v: "parts", family: "taken", rarity: "uncommon" }]] }] },
    ],
  },
  twoIntoOne: {
    acts: [1, 2, 3],
    picture: "A surgeon in an army coat between two of your hands, one palm against each.",
    says: ["An army surgeon has found out how to make one hand out of two.", "He is looking for somebody with hands to spare."],
    choices: [
      { id: "fuse", label: "Let him make one out of two", price: [{ v: "days", n: 2 }, { v: "hurt", n: 6 }], gain: [{ v: "fuse" }] },
      { id: "give", label: "Let him have one for his patients", price: [{ v: "home" }], gain: [{ v: "heal", n: 10 }] },
    ],
  },
  bait: {
    acts: [1],
    picture: "Four stacks of cargo adrift, close together, with nobody near them.",
    says: ["Talok, a Melk who has studied humans, has left four stacks of cargo for you to find.", "One of the four blows up when it is moved."],
    choices: [{ id: "pull", label: "Pull one of the four out", price: [{ v: "risk", to: "baitBlast", of: 4 }], gain: [{ v: "leads", to: ["baitOne"] }] }],
  },
  baitOne: {
    inside: "bait",
    picture: "One stack in your hand, and three still adrift.",
    says: ["Two containers are out.", "One of the three stacks that are left blows up."],
    choices: [
      { id: "go", label: "Go, with what is out", must: true, price: [], gain: [{ v: "cargo", n: 2 }] },
      { id: "pull", label: "Pull another one out", price: [{ v: "risk", to: "baitBlast", of: 3 }], gain: [{ v: "leads", to: ["baitTwo"] }] },
    ],
  },
  baitTwo: {
    inside: "bait",
    picture: "Two stacks in your hands, and two still adrift.",
    says: ["Two containers and a cold store full of blood are out.", "One of the two stacks that are left blows up."],
    choices: [
      { id: "go", label: "Go, with what is out", must: true, price: [], gain: [{ v: "cargo", n: 2 }, { v: "heal", n: 14 }] },
      { id: "pull", label: "Pull another one out", price: [{ v: "risk", to: "baitBlast", of: 2 }], gain: [{ v: "leads", to: ["baitAll"] }] },
    ],
  },
  baitAll: {
    inside: "bait",
    picture: "Three stacks in your hands, and the last one alone behind you.",
    says: ["All three good stacks are out, the last with weapons.", "Only the one that blows up is left."],
    choices: [{ id: "take", label: "Take it all", must: true, price: [], gain: [{ v: "cargo", n: 2 }, { v: "heal", n: 14 }, { v: "parts", family: "taken", rarity: "rare" }] }],
  },
  baitBlast: {
    inside: "bait",
    picture: "Your open hand, burned, and pieces of cargo flying off on every side.",
    says: ["It was the one that blows up.", "Whatever you had pulled out went with it."],
    choices: [{ id: "let", label: "Let go", must: true, price: [{ v: "hurt", n: 10 }], gain: [] }],
  },
  dummy: {
    acts: [1, 2],
    picture: "You once more, as large as you are, all in folds, with a hatch open behind the head.",
    says: ["Viviston has set a dummy of you adrift, all hide and gas, for the siege to strike at.", "It is cold, so nobody has fallen for it."],
    choices: [
      { id: "warm", label: "Pump it full of your warm blood", price: [{ v: "hurt", n: 9 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "graft", label: "Graft its hide onto yours", price: [{ v: "days", n: 1 }], gain: [{ v: "bloodMax", n: 8 }] },
    ],
  },
  // The Cordon.
  nest: {
    acts: [2],
    picture: "A ship of the Bitaxi with ice on its inside, and rows of eggs behind the windows.",
    says: ["The heating of a Bitaxi nest ship has failed, and its eggs are getting cold.", "They need four days in something warm."],
    choices: [
      { id: "hold", label: "Keep them in your strongest hand", price: [{ v: "away", days: 4, whose: "strongest" }], gain: [{ v: "brings", gives: [[{ v: "lights", n: 6 }]] }] },
      { id: "push", label: "Push the ship home to its fleet", price: [{ v: "days", n: 1 }], gain: [{ v: "cargo", n: 4 }] },
    ],
  },
  calf: {
    acts: [2],
    picture: "A whale calf in a suit made for it, close against your side, and its keeper holding on to its tail.",
    says: ["Viviston can no longer feed its zoo, and has sent the whale calf away with a keeper.", "It takes you for its mother, and will not touch its feed."],
    choices: [
      { id: "feed", label: "Open a wound and let it drink", price: [{ v: "hurt", n: 12 }], gain: [{ v: "cargo", n: 5 }] },
      { id: "hand", label: "Leave it a hand to hold on to", price: [{ v: "home" }], gain: [{ v: "cargo", n: 1 }] },
    ],
  },
  wantsOff: {
    acts: [2, 3],
    needs: "person",
    picture: "A small pod with six seats behind one window, and one of them empty.",
    says: ["A pod on its way to Viviston has one seat left.", "Whoever came aboard you first asks to have it."],
    choices: [
      { id: "mirror", label: "Let them go and fight for the city", price: [{ v: "off" }], gain: [{ v: "lights", n: 9 }] },
      { id: "swap", label: "Swap them for somebody in the pod", price: [{ v: "off" }], gain: [{ v: "person", n: 3 }, { v: "cargo", n: 3 }] },
    ],
  },
  // The Shadow.
  before: {
    acts: [3],
    picture: "Another freighter as large as you, cold and gray, all of her hands shut around one container.",
    says: ["A freighter grown like you lies here dead.", "Her hands are still shut around her last container."],
    choices: [
      { id: "arm", label: "Take one of her arms", price: [{ v: "days", n: 2 }, { v: "hurt", n: 6 }], gain: [{ v: "parts", family: "grown", rarity: "rare" }] },
      { id: "drink", label: "Drink the blood left in her", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 26 }] },
      { id: "open", label: "Open her fingers one by one", price: [{ v: "days", n: 1 }], gain: [{ v: "leads", to: ["beforeCrew", "beforeCargo"] }] },
    ],
  },
  beforeCrew: {
    inside: "before",
    picture: "The open container, and in it a bunk, a heater still warm, and somebody asleep.",
    says: ["One of her crew is asleep in it.", "She kept them alive with the last of her blood."],
    choices: [{ id: "wake", label: "Wake them", must: true, price: [], gain: [{ v: "person" }] }],
  },
  beforeCargo: {
    inside: "before",
    picture: "The open container, full to the top, a green dot on every package.",
    says: ["It is full.", "All she had for Viviston is still good."],
    choices: [{ id: "take", label: "Take it the rest of the way", must: true, price: [], gain: [{ v: "cargo", n: 4 }] }],
  },
  trial: {
    acts: [3],
    picture: "A wall of the Court with a door and three cells, and one of your hands in the middle cell.",
    says: ["The Court has tried your strongest hand, and not the rest of you, for holding its ships.", "It is to work for them for five days, for pay."],
    choices: [
      { id: "serve", label: "Let it serve the five days", price: [{ v: "away", days: 5, whose: "strongest" }], gain: [{ v: "brings", gives: [[{ v: "cargo", n: 5 }]] }] },
      { id: "appeal", label: "Appeal", price: [{ v: "risk", to: "trialLost", of: 2 }], gain: [{ v: "leads", to: ["trialWon"] }] },
    ],
  },
  trialWon: {
    inside: "trial",
    picture: "The three cells shut, and a light in each.",
    says: ["The hand is cleared.", "The Court pays for its mistake with a weapon."],
    choices: [{ id: "take", label: "Choose one", must: true, price: [], gain: [{ v: "parts", family: "taken", rarity: "rare" }] }],
  },
  trialLost: {
    inside: "trial",
    picture: "The cells, and the one your hand is in half shut already.",
    says: ["The sentence stands, and is longer now.", "It is eight days, without pay."],
    choices: [{ id: "hand", label: "Hand it over", must: true, price: [{ v: "away", days: 8, whose: "strongest" }], gain: [] }],
  },
  shadow: {
    acts: [3],
    picture: "One of your hands in the light, and behind it, on the cloud of ice, its shadow as large as a fleet.",
    says: ["A searchlight of Viviston has found a supply ship of the siege.", "A hand held into that light throws a shadow as large as a fleet."],
    choices: [
      { id: "scare", label: "Borrow it; scare them off their cargo", price: [{ v: "lights", n: -2 }], gain: [{ v: "cargo", n: 5 }] },
      { id: "bask", label: "Lie in its light for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 22 }, { v: "next", how: "rested" }] },
    ],
  },
  sunk: {
    acts: [3],
    picture: "A wall of stone slabs with a ship cut into each, and yours crossed out.",
    says: ["On the lists of the Court you have already been sunk.", "Nobody has claimed the reward for it."],
    choices: [
      { id: "claim", label: "Leave a cubicle as proof; claim the reward", price: [{ v: "racks", n: -1 }], gain: [{ v: "cargo", n: 5 }] },
      { id: "drift", label: "Drift for a day like a wreck", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "rested" }] },
    ],
  },
  stuck: {
    acts: [3],
    picture: "A Raider with its bow deep in the side of a Conclave, both with their engines on, spinning in place.",
    says: ["A Raider has rammed a Conclave by mistake, and neither gets free.", "Both ask you to pull."],
    choices: [
      { id: "pull", label: "Lend them a hand to pull", price: [{ v: "away", days: 3, whose: "strongest" }], gain: [{ v: "cargo", n: 4 }] },
      { id: "push", label: "Push until both of them break", price: [{ v: "hurt", n: 13 }], gain: [{ v: "wreck", foes: ["picket", "oyster"] }] },
    ],
  },
} as const satisfies Record<string, Signal>
