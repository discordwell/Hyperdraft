// Sixteen signals, and nine more that only come back because of what was chosen at one of them. Prices and gains are the
// verbs of `rules/run-verbs.ts`, so that each is said once, by its verb. Two are not there yet:
//   next: "wounded"  the next fight starts with one wound already open;
//   know             something the wiki can't tell you, shown from now on. `lifeboat`: all three people in the next escape
//                    pod, before the first is answered. `ports`: what every dock of this act wants. `graveyard`: what is lying
//                    in the next wreck field. `weak`: where the act's boss is thin, and the first hand on it there counts double.
// `then` is one line after the press, and most of them don't need one. Numbers are a first guess.

import type { TakenId } from "./names.ts"
import type { PersonId } from "./people.ts"

export type Use =
  | { readonly v: "containers" | "pay" | "heal" | "hurt" | "bloodMax" | "racks" | "days" | "lights"; readonly n: number }
  | { readonly v: "card"; readonly id: TakenId }
  | { readonly v: "parts"; readonly family: "taken" | "grown" | null; readonly rarity: "common" | "uncommon" | "rare" | null }
  | { readonly v: "further" | "home" | "person" }
  | { readonly v: "gain"; readonly id: PersonId }
  | { readonly v: "fight"; readonly rank: "fight" | "hard" }
  | { readonly v: "next"; readonly how: "seen" | "tired" | "wounded" | "unseen" | "rested" }
  | { readonly v: "know"; readonly what: "lifeboat" | "ports" | "graveyard" | "weak" }
  | { readonly v: "promise"; readonly id: string }

export type Choice = { readonly id: string; readonly label: string; readonly price: readonly Use[]; readonly gain: readonly Use[]; readonly then?: string; /** The label once Wilf has gone. */ readonly without?: string }
export type Signal = {
  readonly acts?: readonly number[]
  /** Comes only because it was promised there. */
  readonly after?: string
  /** Or because somebody has gone home, anywhere: the first to go in a run is always Wilf. */
  readonly orHome?: true
  readonly picture: string
  readonly says: readonly string[]
  readonly choices: readonly Choice[]
}

export const SIGNALS = {
  // The Approach.
  sister: {
    acts: [1],
    picture: "A woman alongside, holding on to our ribs with four arms and pointing at us with three.",
    says: ["One of you is my brother, she says, and he's still got my left arm.", "We asked round. Eleven of us think it might be them."],
    choices: [
      { id: "own", label: "Say sorry and pay for the arm", price: [{ v: "pay", n: 2 }], gain: [{ v: "promise", id: "maudBack" }] },
      { id: "look", label: "Let her come in and look for him", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 16 }], then: "She didn't find him. She did mend a few things." },
      { id: "wilf", label: "Send her Wilf. He's wanted to go home for years", without: "Send her somebody who'd like to go", price: [{ v: "home" }], gain: [{ v: "containers", n: 1 }, { v: "promise", id: "wilfWrites" }], then: "She looked him over. He'll do, she said." },
    ],
  },
  usher: {
    acts: [1],
    picture: "One cell off a ship of the Still, adrift on a length of drawn line, with somebody very long folded up in it.",
    says: ["He was one degree too warm, he says, and the ship went on without him. It took him an hour to say it.", "He'd like to know where to put himself."],
    choices: [
      { id: "tow", label: "Take him back to his own side", price: [{ v: "next", how: "seen" }], gain: [{ v: "promise", id: "usherAgain" }] },
      { id: "tea", label: "Keep a warm hand on him and ask about the gate", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }] },
      { id: "gun", label: "Take the line off his cell", price: [{ v: "hurt", n: 7 }], gain: [{ v: "card", id: "sorryGun" }], then: "He held the other end. It went off anyway." },
    ],
  },
  knocking: {
    acts: [1],
    picture: "One of our containers. Somebody's knocking on the inside of it.",
    says: ["It's been going since this morning. Two knocks, and then a wait, in case it's a bad time."],
    choices: [
      { id: "open", label: "Open it", price: [{ v: "pay", n: 1 }], gain: [{ v: "person" }], then: "We can't deliver it now. Somebody's been living in it." },
      { id: "supper", label: "Grow a vein in through the wall and feed whoever it is", price: [{ v: "hurt", n: 6 }], gain: [{ v: "promise", id: "supperPaid" }] },
    ],
  },
  asleep: {
    acts: [1],
    picture: "A Sentry with nothing drawn, and one of the Drawn asleep in the middle knot.",
    says: ["He's about nineteen, as they count it. The lines on both sides of him have been let go.", "So nobody's come to relieve him, and nobody's told him to stop. He's been on for nine days."],
    choices: [
      { id: "blanket", label: "Put a heat blanket round him", price: [{ v: "pay", n: 1 }], gain: [{ v: "promise", id: "blanketBack" }], then: "It was a whole container of blankets. We gave him the lot." },
      { id: "gun", label: "Lift the spar out of his lines", price: [{ v: "next", how: "tired" }], gain: [{ v: "card", id: "nightWatchman" }], then: "We were very careful. Everything aches." },
    ],
  },

  // Anywhere.
  rentedArm: {
    acts: [1, 2],
    picture: "A man grown for measuring, all thin arms and fingertips, with a slate. He's looking at our arms.",
    says: ["He'd like to hire one. He'll have it back by Thursday.", "We asked what for, and he said lifting."],
    choices: [
      { id: "hire", label: "Let him have one", price: [{ v: "next", how: "tired" }], gain: [{ v: "containers", n: 2 }, { v: "promise", id: "armBack" }] },
      { id: "along", label: "We'll come too, and do the lifting ourselves", price: [{ v: "days", n: 2 }], gain: [{ v: "further" }], then: "It was ore. There was a lot of it." },
    ],
  },
  ticking: {
    picture: "A Drawn spindle, stuck in our side up to the knot, and still winding.",
    says: ["It's been there a week. We'd got used to it.", "The people who sleep next to it say it's speeding up."],
    choices: [
      { id: "pull", label: "Pull it out and keep it", price: [{ v: "next", how: "wounded" }], gain: [{ v: "card", id: "stillTicking" }] },
      { id: "round", label: "Grow something round it", price: [{ v: "days", n: 2 }], gain: [{ v: "parts", family: "grown", rarity: "uncommon" }] },
      { id: "move", label: "Move everybody out of that side", price: [{ v: "racks", n: -1 }], gain: [{ v: "bloodMax", n: 10 }] },
    ],
  },
  vote: {
    picture: "The long passage down the middle of us, with half its lights on and half of them off.",
    says: ["We've had a vote on whether to go on. It was two hundred and six each way.", "There's one more of us, but she's asleep."],
    choices: [
      { id: "talk", label: "Let everybody have their say", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "rested" }] },
      { id: "leave", label: "Anybody who wants to go can go", price: [{ v: "home" }], gain: [{ v: "containers", n: 2 }], then: "They wouldn't take their things. They said we'd need them." },
      { id: "on", label: "Keep going and tell the other half later", price: [{ v: "next", how: "tired" }], gain: [{ v: "lights", n: 2 }], then: "We made good time. Half of us aren't speaking." },
    ],
  },
  afloat: {
    acts: [2, 3],
    picture: "One of the Drawn, adrift, with every line round one of our fingers.",
    says: ["He shot us on Tuesday. He brought it up himself.", "There's nobody before him now and nobody after, he says. He has a very strong grip."],
    choices: [
      { id: "keep", label: "Keep hold of him", price: [{ v: "next", how: "tired" }], gain: [{ v: "person" }] },
      { id: "box", label: "Give him a container to live in", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "graveyard" }], then: "He called something back. It was directions." },
    ],
  },

  // The Cordon.
  tableLaid: {
    acts: [2],
    picture: "One of the Drawn's ships, whole and still warm, and every knot in it untied.",
    says: ["They've all let go. The ends are laid side by side, and somebody's taken trouble over it.", "There's nobody aboard, and no sign of a fight. They'd have been able to see the city from here."],
    choices: [
      { id: "eat", label: "Lie up against it while it's warm", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }] },
      { id: "chair", label: "Pull out the line that all the others ran to", price: [{ v: "hurt", n: 8 }], gain: [{ v: "card", id: "captainsChair" }] },
    ],
  },
  dinner: {
    acts: [2],
    picture: "A Poured hull, very close, with one pore open and something red at the bottom of it.",
    says: ["There was a message. They'd like to talk first, and shoot after.", "We can't get in and they can't come out, so we've put a finger in the pore. Somebody's holding it. It's hot."],
    choices: [
      { id: "pudding", label: "Leave the finger there and let them talk", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }] },
      { id: "silver", label: "Break off a flake on the way out", price: [{ v: "next", how: "seen" }], gain: [{ v: "card", id: "goodSilver" }], then: "They'd noticed before we'd got the hand away." },
      { id: "now", label: "Say we'd as soon get it over with", price: [{ v: "fight", rank: "fight" }], gain: [{ v: "containers", n: 3 }], then: "We think they were relieved." },
    ],
  },
  fairExchange: {
    acts: [2],
    picture: "Another ship like us, falling the other way, with most of her gone cold.",
    says: ["It's the Fair Exchange. They say we, and we say we, and it takes a while to sort out who's asking.", "There were three hundred of them. There are sixty, and that's not enough to work the heart."],
    choices: [
      { id: "sixty", label: "Take all sixty aboard", price: [{ v: "racks", n: -2 }], gain: [{ v: "bloodMax", n: 16 }, { v: "heal", n: 16 }], then: "It was odd for a day. Now we can't tell which are which." },
      { id: "lend", label: "Give them somebody who's good with hearts", price: [{ v: "home" }], gain: [{ v: "parts", family: "grown", rarity: "rare" }], then: "They wouldn't let us go without something. It was still warm." },
      { id: "pump", label: "Work the heart for them for a bit", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "ports" }] },
    ],
  },
  directions: {
    acts: [2],
    picture: "Ten of them in a hull made for four, Drawn and Poured together, and all very young.",
    says: ["They'd like to know which way Viviston is. We said there's a war on.", "They know, they said. That's why they can't ask anybody else."],
    choices: [
      { id: "tow", label: "Take them in past the guns", price: [{ v: "hurt", n: 10 }], gain: [{ v: "lights", n: 5 }], then: "They've got a floor in the north quarter. You can see their light." },
      { id: "swap", label: "Swap them a container to live in for their gun", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "taken", rarity: "common" }] },
      { id: "one", label: "Say there's room here for one", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }] },
    ],
  },
  school: {
    acts: [2],
    picture: "One wide vane of the Still's, with thirty of their young along the edge of it. The young ones are nearly warm.",
    says: ["Is it alive, one of them asks. Can it wave?", "Please don't encourage them, says the teacher. It takes her a while."],
    choices: [
      { id: "wave", label: "Wave", price: [{ v: "next", how: "seen" }], gain: [{ v: "promise", id: "register" }] },
      { id: "all", label: "Wave with everything we've got", price: [{ v: "next", how: "tired" }], gain: [{ v: "heal", n: 16 }], then: "They tipped the vane and sent us the sun off it, for an hour. All thirty of them, pulling." },
    ],
  },

  // The Shadow.
  pilot: {
    acts: [3],
    picture: "A pilot, grown into a small hull of his own, a good way off, and staying there.",
    says: ["He's to take us in, he says. He'll do it from where he is, if it's all the same to us."],
    choices: [
      { id: "fold", label: "Fold every arm away and keep still", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "weak" }], then: "He came alongside in the end. He was all right once he'd touched one." },
      { id: "shout", label: "Do what he says from there", price: [{ v: "hurt", n: 9 }], gain: [{ v: "next", how: "unseen" }], then: "He said left. He meant his left." },
    ],
  },
  wages: {
    acts: [3],
    picture: "One of the Still, alone on a bare hull, with nine hundred portions of cold in rows.",
    says: ["It's for the crew of the big ship, he says, and nobody's come for it.", "He can't go home until it's been taken."],
    choices: [
      { id: "all", label: "Take all nine hundred", price: [{ v: "days", n: 2 }], gain: [{ v: "containers", n: 5 }], then: "It was packed in containers. We've kept the containers." },
      { id: "table", label: "Take one, and ask if he needs all those guns", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }] },
    ],
  },
  eastSide: {
    acts: [3],
    picture: "Berthing, Viviston, with one light on, and a woman talking to every ship there is.",
    says: ["We've got something off one of theirs that you could use, says Mrs. Adeyemi, but we'd have to cut the east quarter to get it out to you.", "She mentions that she lives in the east quarter."],
    choices: [
      { id: "take", label: "Take it", price: [{ v: "lights", n: -5 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "send", label: "Send them something instead", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 6 }], then: "She says it's still short, and she's written that down, and thank you." },
    ],
  },

  // The ones that come back.
  maudBack: {
    after: "sister",
    picture: "The same woman, with a bag, and one arm fewer than last time.",
    says: ["It was a nice arm, she says, but it wasn't mine. Now, which of you is he?", "We still don't know. She says she'll wait."],
    choices: [
      { id: "room", label: "Make room for her", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "maud" }] },
      { id: "city", label: "Pay her fare to Viviston. They could do with her", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 5 }], then: "She had the crew reorganised before they were out of sight." },
    ],
  },
  wilfWrites: {
    after: "sister",
    orHome: true,
    picture: "A card with a hill on it.",
    says: ["Wilf writes. He was the first of us to go home. He's got knees. He's been up the hill and he's been down it.", "He says you can hear a clock in the next room."],
    choices: [
      { id: "write", label: "Write back, all of us", price: [{ v: "days", n: 1 }], gain: [{ v: "promise", id: "wilfBack" }], then: "It came to sixty pages. Most of it was people saying hello." },
      { id: "send", label: "Send him something for the flat", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 18 }], then: "He sent half of it back, cooked. It did for all of us." },
    ],
  },
  wilfBack: {
    after: "wilfWrites",
    picture: "A man in a good coat, in the smallest pod we've ever seen, just off our tail.",
    says: ["It's Wilf. He was only passing, he says. Nobody passes here. It's days from anywhere.", "He'd like to know who's got his place."],
    choices: [
      { id: "place", label: "It's still there", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "wilf" }] },
      { id: "coat", label: "Ask him to go in ahead of us in his good coat", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }] },
    ],
  },
  usherAgain: {
    after: "usher",
    picture: "The same cell. The frost's gone off it, and so have most of the vanes.",
    says: ["He's up four degrees now, he says, and he says it quite quickly.", "He's got orders to stop us. He wondered how we'd feel about that."],
    choices: [
      { id: "stop", label: "Be stopped, so that he can say he did it", price: [{ v: "days", n: 1 }], gain: [{ v: "promise", id: "usherLast" }] },
      { id: "seize", label: "Give him something to say he's seized", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }], then: "He held it for a while first. He said it was warm." },
    ],
  },
  usherLast: {
    after: "usherAgain",
    picture: "No cell this time. He's outside, with a heat blanket round him, and he's going our way.",
    says: ["They can't follow what he says any more. He's too fast for them.", "He's on his way to the city, to ask for a body. He's stopped to let us go by."],
    choices: [
      { id: "door", label: "Ask him in, where it's warm", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "usher" }] },
      { id: "row", label: "Lend him an arm as far as the city", price: [{ v: "next", how: "tired" }], gain: [{ v: "lights", n: 6 }], then: "It'll be back in the morning." },
    ],
  },
  supperPaid: {
    after: "knocking",
    picture: "The same container, swept out, with nobody in it.",
    says: ["Whoever it was got off in the night. There's a note to say thank you for the blood, and sorry about the knocking. It's held down with a lump of slag.", "There's something under the floor."],
    choices: [
      { id: "under", label: "Look under the floor", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "keep", label: "Leave it as it is for the next one", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }], then: "We had somebody within the hour." },
    ],
  },
  blanketBack: {
    after: "asleep",
    picture: "A Sentry a long way from its place, with our blankets wound in among the lines.",
    says: ["He's not to let anybody by, he says, but he's only just got warm."],
    choices: [
      { id: "dark", label: "Wait until he's asleep again, to be polite", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "heal", n: 10 }] },
      { id: "coat", label: "Give him a container for the gun they left him with", price: [{ v: "pay", n: 1 }], gain: [{ v: "card", id: "niceGun" }], then: "He says it's never been fired." },
    ],
  },
  armBack: {
    after: "rentedArm",
    picture: "Our arm, waiting at the dock, with a tan.",
    says: ["It came back on the Thursday, like he said. It's got a ring on.", "It won't discuss it."],
    choices: [
      { id: "work", label: "Give it something hard to do", price: [{ v: "hurt", n: 8 }], gain: [{ v: "further" }] },
      { id: "sell", label: "Sell the ring", price: [{ v: "next", how: "tired" }], gain: [{ v: "containers", n: 3 }] },
    ],
  },
  register: {
    after: "school",
    picture: "The same vane, and only the teacher on it.",
    says: ["They've gone, she says. All thirty, in one night, towards the lights.", "She knows all their names. She'd like to go and call them."],
    choices: [
      { id: "ashore", label: "Take her in, with a container for a schoolroom", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }], then: "Twenty-nine answered. One was having knees put in." },
      { id: "tea", label: "Give her somewhere to sit first", price: [{ v: "days", n: 1 }], gain: [{ v: "further" }], then: "She's got us all sitting up straight." },
    ],
  },
} as const satisfies Record<string, Signal>

export type SignalId = keyof typeof SIGNALS
