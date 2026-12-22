// Sixteen signals, and nine more that only come back because of what was chosen at one of them. Prices and gains are the
// verbs of `rules/run-verbs.ts`, so that each is said once, by its verb. Two are not there yet:
//   next: "wounded"  the next fight starts with one wound already open;
//   know             something the wiki can't tell you, shown from now on. `lifeboat`: all three people in the next one,
//                    before the first is answered. `ports`: what every port of this act wants. `graveyard`: what is lying
//                    in the next one. `weak`: where the act's boss is thin, and the first hand on it there counts double.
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
  // The Lanes.
  sister: {
    acts: [1],
    picture: "A woman standing up in a small boat, shouting at the middle of us.",
    says: ["One of you is my brother, she says, and he's got my ladder.", "We asked round. Eleven of us think it might be them."],
    choices: [
      { id: "own", label: "Say sorry and pay for the ladder", price: [{ v: "pay", n: 2 }], gain: [{ v: "promise", id: "maudBack" }] },
      { id: "look", label: "Let her come up and look for him", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 16 }], then: "She didn't find him. She did tidy." },
      { id: "wilf", label: "Send her Wilf. He's wanted to go home for years", without: "Send her somebody who'd like to go", price: [{ v: "home" }], gain: [{ v: "containers", n: 1 }, { v: "promise", id: "wilfWrites" }], then: "She looked him over. He'll do, she said." },
    ],
  },
  usher: {
    acts: [1],
    picture: "An officer in a small boat with his hat on his knees. It's a very large hat.",
    says: ["He's the Eleventh Usher. He held the door for everybody and the ship went without him.", "He'd like to know where to put himself."],
    choices: [
      { id: "tow", label: "Tow him back to his own side", price: [{ v: "next", how: "seen" }], gain: [{ v: "promise", id: "usherAgain" }] },
      { id: "tea", label: "Give him some tea and ask about the gate", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }] },
      { id: "gun", label: "Take the gun off his boat", price: [{ v: "hurt", n: 7 }], gain: [{ v: "card", id: "sorryGun" }], then: "He held the spanner. It went off anyway." },
    ],
  },
  knocking: {
    acts: [1],
    picture: "One of our containers. Somebody's knocking on the inside of it.",
    says: ["It's been going since the last port. Two knocks, and then a wait, in case it's a bad time."],
    choices: [
      { id: "open", label: "Open it", price: [{ v: "pay", n: 1 }], gain: [{ v: "person" }], then: "We can't deliver it now. Somebody's been living in it." },
      { id: "supper", label: "Push some supper under the door", price: [{ v: "hurt", n: 6 }], gain: [{ v: "promise", id: "supperPaid" }] },
    ],
  },
  asleep: {
    acts: [1],
    picture: "A picket with its lamp on and its gunner asleep against the gun.",
    says: ["He's about nineteen. It says on the slate he's been on since Monday.", "It says who was meant to relieve him, too. That's been crossed out."],
    choices: [
      { id: "blanket", label: "Put a blanket on him", price: [{ v: "pay", n: 1 }], gain: [{ v: "promise", id: "blanketBack" }], then: "It was a whole container of blankets. We gave him the lot." },
      { id: "gun", label: "Lift the gun out of his arms", price: [{ v: "next", how: "tired" }], gain: [{ v: "card", id: "nightWatchman" }], then: "We were very careful. Everything aches." },
    ],
  },

  // Anywhere.
  rentedArm: {
    acts: [1, 2],
    picture: "A man with a clipboard, looking at our arms.",
    says: ["He'd like to hire one. He'll have it back by Thursday.", "We asked what for, and he said lifting."],
    choices: [
      { id: "hire", label: "Let him have one", price: [{ v: "next", how: "tired" }], gain: [{ v: "containers", n: 2 }, { v: "promise", id: "armBack" }] },
      { id: "along", label: "We'll come too, and do the lifting ourselves", price: [{ v: "days", n: 2 }], gain: [{ v: "further" }], then: "It was pianos." },
    ],
  },
  ticking: {
    picture: "A shell as long as a bus, stuck in our side, ticking.",
    says: ["It's been there a week. We'd got used to it.", "The people who sleep next to it say it's speeding up."],
    choices: [
      { id: "pull", label: "Pull it out and keep it", price: [{ v: "next", how: "wounded" }], gain: [{ v: "card", id: "stillTicking" }] },
      { id: "round", label: "Grow something round it", price: [{ v: "days", n: 2 }], gain: [{ v: "parts", family: "grown", rarity: "uncommon" }] },
      { id: "move", label: "Move everybody out of that side", price: [{ v: "racks", n: -1 }], gain: [{ v: "bloodMax", n: 10 }] },
    ],
  },
  vote: {
    picture: "The long corridor, with half its lamps on and half of them off.",
    says: ["We've had a vote on whether to go on. It was two hundred and six each way.", "There's one more of us, but she's asleep."],
    choices: [
      { id: "talk", label: "Let everybody have their say", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "rested" }] },
      { id: "leave", label: "Anybody who wants to go can go", price: [{ v: "home" }], gain: [{ v: "containers", n: 2 }], then: "They wouldn't take their things. They said we'd need them." },
      { id: "on", label: "Keep going and tell the other half later", price: [{ v: "next", how: "tired" }], gain: [{ v: "lights", n: 2 }], then: "We made good time. Half of us aren't speaking." },
    ],
  },
  afloat: {
    acts: [2, 3],
    picture: "A gunner in the water, holding on to one of our fingers.",
    says: ["He shot us on Tuesday. He brought it up himself.", "He has nice manners and a very strong grip."],
    choices: [
      { id: "keep", label: "Keep hold of him", price: [{ v: "next", how: "tired" }], gain: [{ v: "person" }] },
      { id: "box", label: "Give him a box to float on", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "graveyard" }], then: "He shouted something back. It was directions." },
    ],
  },

  // The Ring.
  tableLaid: {
    acts: [2],
    picture: "One of their ships with its lights on and nobody aboard. The table's laid for twelve.",
    says: ["The soup's still warm. Both the boats have gone.", "There's a note on the door in good handwriting. It says the key's under the mat."],
    choices: [
      { id: "eat", label: "Sit down and eat, and wash up after", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }] },
      { id: "chair", label: "Take the captain's chair", price: [{ v: "hurt", n: 8 }], gain: [{ v: "card", id: "captainsChair" }] },
    ],
  },
  dinner: {
    acts: [2],
    picture: "A big black ship with one small window open and a candle in it.",
    says: ["There was a card. Dinner at seven, and the shooting after.", "We can't get in at the door, so we've put a hand through the window, and somebody's given it a fork."],
    choices: [
      { id: "pudding", label: "Stay for pudding and let them talk", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }] },
      { id: "silver", label: "Pocket the silver", price: [{ v: "next", how: "seen" }], gain: [{ v: "card", id: "goodSilver" }], then: "They counted the spoons before we'd got the hand out." },
      { id: "now", label: "Say we'd as soon get it over with", price: [{ v: "fight", rank: "fight" }], gain: [{ v: "containers", n: 3 }], then: "They were so relieved." },
    ],
  },
  fairExchange: {
    acts: [2],
    picture: "Another ship like us, in fog, going the other way.",
    says: ["It's the Fair Exchange. They say we, and we say we, and it takes a while to sort out who's asking.", "There were three hundred of them. There are sixty, and they can't work the pump."],
    choices: [
      { id: "sixty", label: "Take all sixty aboard", price: [{ v: "racks", n: -2 }], gain: [{ v: "bloodMax", n: 16 }, { v: "heal", n: 16 }], then: "It was odd for a day. Now we can't tell which are which." },
      { id: "lend", label: "Give them somebody who's good with pumps", price: [{ v: "home" }], gain: [{ v: "parts", family: "grown", rarity: "rare" }], then: "They wouldn't let us go without something. It was still warm." },
      { id: "pump", label: "Work the pump for them for a bit", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "ports" }] },
    ],
  },
  directions: {
    acts: [2],
    picture: "Ten young Clerks and Porters in a boat made for four.",
    says: ["They'd like to know which way Viviston is. We said there's a war on.", "They know, they said. That's why they can't ask anybody else."],
    choices: [
      { id: "tow", label: "Tow them in past the guns", price: [{ v: "hurt", n: 10 }], gain: [{ v: "lights", n: 5 }], then: "They've taken a floor over a bakery. You can see their window." },
      { id: "swap", label: "Swap them a container to live in for their gun", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "taken", rarity: "common" }] },
      { id: "one", label: "Say there's room here for one", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }] },
    ],
  },
  school: {
    acts: [2],
    picture: "A pleasure boat full of children in grey, all of them at one rail.",
    says: ["Is it alive, one of them says. Can it wave?", "Please don't encourage them, says the teacher."],
    choices: [
      { id: "wave", label: "Wave", price: [{ v: "next", how: "seen" }], gain: [{ v: "promise", id: "register" }] },
      { id: "all", label: "Wave with everything we've got", price: [{ v: "next", how: "tired" }], gain: [{ v: "heal", n: 16 }], then: "They threw us their buns. All thirty." },
    ],
  },

  // The Roads.
  pilot: {
    acts: [3],
    picture: "A pilot boat a good way off, and a man shouting through his hands.",
    says: ["He's to take us in, he says. He'll do it from there, if it's all the same to us."],
    choices: [
      { id: "fold", label: "Fold everything away and don't smile", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "weak" }], then: "He came aboard in the end. He was all right after a biscuit." },
      { id: "shout", label: "Follow his voice", price: [{ v: "hurt", n: 9 }], gain: [{ v: "next", how: "unseen" }], then: "He said left. He meant his left." },
    ],
  },
  wages: {
    acts: [3],
    picture: "A paymaster at a folding table on an empty deck, with nine hundred envelopes.",
    says: ["It's pay day, he says, and nobody's come.", "He can't go home until they've been signed for."],
    choices: [
      { id: "all", label: "Sign for all nine hundred", price: [{ v: "days", n: 2 }], gain: [{ v: "containers", n: 5 }], then: "We've got the handwriting for it." },
      { id: "table", label: "Sign for one, and ask if he needs all those guns", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }] },
    ],
  },
  eastSide: {
    acts: [3],
    picture: "The window at Berthing, with a desk pulled up to it for the light.",
    says: ["We can spare you some powder, says Mrs. Adeyemi, but we'd have to turn off the east side.", "She mentions that she lives on the east side."],
    choices: [
      { id: "take", label: "Take the powder", price: [{ v: "lights", n: -5 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "send", label: "Send them something instead", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 6 }], then: "She says it's still short, and she's written that down, and thank you." },
    ],
  },

  // The ones that come back.
  maudBack: {
    after: "sister",
    picture: "The same small boat, lower in the water. She's brought a suitcase.",
    says: ["It was a nice ladder, she says, but it wasn't mine. Now, which of you is he?", "We still don't know. She says she'll wait."],
    choices: [
      { id: "room", label: "Make room for her", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "maud" }] },
      { id: "city", label: "Pay her fare to Viviston. They could do with her", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 5 }], then: "She had the ferry reorganised before it was out of sight." },
    ],
  },
  wilfWrites: {
    after: "sister",
    orHome: true,
    picture: "A postcard of a hill.",
    says: ["Wilf writes. He was the first of us to go home. He's got knees. He's been up the hill and he's been down it.", "He says you can hear a clock in the next room."],
    choices: [
      { id: "write", label: "Write back, all of us", price: [{ v: "days", n: 1 }], gain: [{ v: "promise", id: "wilfBack" }], then: "It came to sixty pages. Most of it was people saying hello." },
      { id: "send", label: "Send him something for the flat", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 18 }], then: "He sent a cake back. It did for all of us." },
    ],
  },
  wilfBack: {
    after: "wilfWrites",
    picture: "A man in a good coat in a rowing boat, off our stern.",
    says: ["It's Wilf. He's been there since breakfast. He was only passing, he says.", "He'd like to know who's got his place."],
    choices: [
      { id: "place", label: "It's still there", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "wilf" }] },
      { id: "coat", label: "Ask him to walk in ahead of us in his good coat", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }] },
    ],
  },
  usherAgain: {
    after: "usher",
    picture: "The same officer. The boat's smaller and the hat's bigger.",
    says: ["Fourth Usher now, he says. There's been a shortage.", "He's got orders to stop us. He wondered how we'd feel about that."],
    choices: [
      { id: "stop", label: "Be stopped, for his report", price: [{ v: "days", n: 1 }], gain: [{ v: "promise", id: "usherLast" }] },
      { id: "seize", label: "Give him something to say he's seized", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }], then: "He gave us a receipt." },
    ],
  },
  usherLast: {
    after: "usherAgain",
    picture: "He's rowing it himself. The hat has the other seat.",
    says: ["First Usher, he says. It's only me now.", "He was on his way ashore. He's stopped to let us go by."],
    choices: [
      { id: "door", label: "Hold the door for him", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "usher" }] },
      { id: "row", label: "Lend him a hand with the rowing", price: [{ v: "next", how: "tired" }], gain: [{ v: "lights", n: 6 }], then: "It'll be back after supper." },
    ],
  },
  supperPaid: {
    after: "knocking",
    picture: "The same container, swept out, with the bed made.",
    says: ["Whoever it was got off in the night. There's a note to say thank you for the suppers, and sorry about the knocking.", "There's something under the bed."],
    choices: [
      { id: "under", label: "Look under the bed", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "keep", label: "Leave it made up for the next one", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }], then: "We had somebody within the hour." },
    ],
  },
  blanketBack: {
    after: "asleep",
    picture: "A picket, and its gunner has our blanket round him.",
    says: ["He's not to let anybody by, he says, but he's only just sat down."],
    choices: [
      { id: "dark", label: "Wait until it's dark, to be polite", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "heal", n: 10 }] },
      { id: "coat", label: "Swap him a coat for the gun", price: [{ v: "pay", n: 1 }], gain: [{ v: "card", id: "niceGun" }], then: "He says it's never been fired." },
    ],
  },
  armBack: {
    after: "rentedArm",
    picture: "Our arm, on the quay, with a tan.",
    says: ["It came back on the Thursday, like he said. It's got a ring on.", "It won't discuss it."],
    choices: [
      { id: "work", label: "Give it something hard to do", price: [{ v: "hurt", n: 8 }], gain: [{ v: "further" }] },
      { id: "sell", label: "Sell the ring", price: [{ v: "next", how: "tired" }], gain: [{ v: "containers", n: 3 }] },
    ],
  },
  register: {
    after: "school",
    picture: "The pleasure boat, with only the teacher in it.",
    says: ["They've gone, she says. All thirty, over the rail, after lights out.", "She's got the register with her. She'd like to go and call it."],
    choices: [
      { id: "ashore", label: "Take her in, with a container for a schoolroom", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }], then: "Twenty-nine. One was in the bath." },
      { id: "tea", label: "Give her some tea first", price: [{ v: "days", n: 1 }], gain: [{ v: "further" }], then: "She's got us all sitting up straight." },
    ],
  },
} as const satisfies Record<string, Signal>

export type SignalId = keyof typeof SIGNALS
