// The ships of the Drawn, the Poured, the Still and the Hollow (WORLD.md): eight kinds an act, nine hard ones with
// somebody locked up in each, three bosses. A name is what a crew gives it on a bad day. `looks` is what is seen, `does`
// is what the ship does to her, in her words, and it is the rule the designer starts from.
// `asks` is the question it puts to a ship that fights with her hands; the player never reads it. `parts` are names
// out of TAKEN: what may be cut out of it.

import type { PersonId } from "./people.ts"
import type { TakenId } from "./names.ts"

type Parts = readonly [TakenId, TakenId, TakenId]
export type Kind = { readonly name: string; readonly act: 1 | 2 | 3; readonly looks: string; readonly does: string; readonly asks: string; readonly parts: Parts }
export type Hard = Kind & { readonly prisoner: PersonId; readonly cell: string }
export type Boss = Kind & { readonly half: string; readonly frees: PersonId | null }

export const SHIPS = {
  // The Approach: the Drawn, and the Hollow that live off what they leave.
  picket: {
    name: "Sentry", act: 1,
    looks: "Five pale spars crossing without touching, and one line drawn back through the gap.",
    does: "Fires every second turn. We can watch it being drawn.",
    asks: "The plain one. Is a hand free on the turn it matters?",
    parts: ["sorryGun", "readingLamp", "longNose"],
  },
  greaser: {
    name: "Glide", act: 1,
    looks: "A long spindle in one loose film that runs round it without end.",
    does: "No hand can keep hold of it. It's out of every grip by the end of the turn. Hit it.",
    asks: "What can't be held?",
    parts: ["fishSlice", "goodBoots", "wrongWayUp"],
  },
  bailiff: {
    name: "Taker", act: 1,
    looks: "A piece of somebody's spar, with one long black limb folded out of the end.",
    does: "Takes whatever we've been holding longest, and leaves with it a turn later. Catch it and we get it back.",
    asks: "What takes a thing out of your hand?",
    parts: ["coldHands", "coatHooks", "dogLead"],
  },
  tagalong: {
    name: "Follower", act: 1,
    looks: "A small knot on a slack line, with one spar far too large for it.",
    does: "Keeps in the lee of the largest ship there and fires round it. Catch the large one and we can reach it.",
    asks: "What hides behind another?",
    parts: ["bigLoudOne", "wrongWayUp", "doorstop"],
  },
  bumboat: {
    name: "Gape", act: 1,
    looks: "Half a bubble of slag, and nearly all of it is the opening.",
    does: "Turns to whatever we throw and takes it in. Catch it and it lets go. It has never fired on anybody.",
    asks: "What isn't worth killing?",
    parts: ["umbrella", "hatStand", "teaUrn"],
  },
  wrecker: {
    name: "Gleaner", act: 1,
    looks: "A heap of four peoples' wreckage, with black limbs sticking on more.",
    does: "Goes for loose wrecks, same as us. Every one it gets makes its shot larger.",
    asks: "Which wreck do you want enough to hold now?",
    parts: ["tinOpener", "halfABridge", "looseOne"],
  },
  limpet: {
    name: "Latch", act: 1,
    looks: "A bowl, open side first, with a ring of limbs round the edge.",
    does: "Closes on our strongest hand and stays there. That hand's no use until others catch it.",
    asks: "Is one hand worth another?",
    parts: ["kettleLid", "frontDoor", "nutcracker"],
  },
  fireship: {
    name: "Overwound", act: 1,
    looks: "A drum of line wound past what it can bear. Strands part while we watch.",
    does: "Goes off after three turns, held or not. Hands on it tire faster. Thrown at a ship, it goes off there.",
    asks: "How long do you hold a thing that hurts to hold?",
    parts: ["stillTicking", "teaUrn", "bagOfBolts"],
  },

  // The Cordon: the Poured, who stand where they were set.
  boom: {
    name: "Twin", act: 2,
    looks: "Two blunt black masses with one glowing neck between them.",
    does: "What one half loses flows over from the other. Both have to be hurt in the same turn.",
    asks: "Can you be in two places?",
    parts: ["dogLead", "somebodysAnchor", "nutcracker"],
  },
  bosun: {
    name: "Goad", act: 2,
    looks: "A smooth slab with a ripple standing frozen in the middle of it.",
    does: "It has nothing to fire. It pulses, and everybody else there fires twice. Not while it's caught.",
    asks: "Do you go for the one that isn't shooting?",
    parts: ["dinnerGong", "captainsChair", "sorryGun"],
  },
  cutter: {
    name: "Cleave", act: 2,
    looks: "Two broken faces of black glass, sliding past each other.",
    does: "Goes for the strongest hand that's holding. That hand lets go, and it's no use next turn.",
    asks: "Which hand can you spare?",
    parts: ["goodSilver", "tinOpener", "fishSlice"],
  },
  kettle: {
    name: "Swell", act: 2,
    looks: "A ball under pressure, with red cracks that are wider every turn.",
    does: "Its shot doubles after every turn that ends with no hand on it.",
    asks: "What gets worse if you leave it?",
    parts: ["kettleLid", "teaUrn", "bigLoudOne"],
  },
  loft: {
    name: "Brood", act: 2,
    looks: "A block of closed bubbles. Some are open already, and empty.",
    does: "Lets out a Shard every turn until it's caught. Break it, and three more come out at once.",
    asks: "What gets worse if you hurry?",
    parts: ["letterbox", "nightWatchman", "bagOfBolts"],
  },
  bouncer: {
    name: "Bead", act: 2,
    looks: "A huge clear head of toughened glass, and a long thin tail.",
    does: "Sends back whatever we throw at it, until it's caught. Go and get hold of it.",
    asks: "What can't be thrown at?",
    parts: ["umbrella", "bootScraper", "bigShutters"],
  },
  tick: {
    name: "Leech", act: 2,
    looks: "A string of clear bladders behind a small dark opening. They fill up red.",
    does: "Drinks from our open wounds and mends by as much. Hold them shut and it gets nothing.",
    asks: "Will you spend hands on yourself to hurt it?",
    parts: ["politeCough", "coatHooks", "stillTicking"],
  },
  pressBoat: {
    name: "Wearer", act: 2,
    looks: "A hull made for something with one arm, and no arm in it.",
    does: "Takes our strongest hand, and fires with its grip as well. Catch it and the hand comes back.",
    asks: "What do you do about your own hand?",
    parts: ["coldHands", "goodBoots", "halfABridge"],
  },

  // The Shadow: the Still, between the city and its light.
  monitor: {
    name: "Eclipse", act: 3,
    looks: "A black disc with a rim of fire, and its back to us.",
    does: "It isn't after us. It's moving in front of a mirror. Every third turn a light goes out.",
    asks: "Whose trouble is it?",
    parts: ["longNose", "bigLoudOne", "churchOrgan"],
  },
  oyster: {
    name: "Clasp", act: 3,
    looks: "Two stacks of black vanes, shut into each other.",
    does: "Can't be hurt while it's shut. It has to open to fire, and a hand on it then keeps it open.",
    asks: "Do you wait for it, or leave a hand there?",
    parts: ["bigShutters", "frontDoor", "letterbox"],
  },
  relief: {
    name: "Blank", act: 3,
    looks: "Smooth and whole, the same from every side, and not a mark on it yet.",
    does: "Waits. When another ship there breaks, it does that one's work from then on.",
    asks: "What order do you do them in?",
    parts: ["oneWithButtons", "niceGun", "captainsChair"],
  },
  hospital: {
    name: "Tender", act: 3,
    looks: "White with frost, with long pale fronds held out to the others.",
    does: "Mends the others every turn. It can't while it's caught. We'd sooner not break it.",
    asks: "What would you hold and not hurt?",
    parts: ["readingLamp", "goodSilver", "sundayBest"],
  },
  blockship: {
    name: "Dead Weight", act: 3,
    looks: "A cube of slag. It was never anything else.",
    does: "There's nobody in it. No hand gets past until three have hauled it away at once. A throw does.",
    asks: "Do you shift it or work round it?",
    parts: ["somebodysAnchor", "paperweight", "halfABridge"],
  },
  ram: {
    name: "Inbound", act: 3,
    looks: "Rings within rings of black, and red coming through the middle.",
    does: "It's falling straight at us. Every third turn it hits, for more than we can take. Put things in its way.",
    asks: "What are you saving, if not for this?",
    parts: ["bootScraper", "doorstop", "goodBoots"],
  },
  duellist: {
    name: "Aloof", act: 3,
    looks: "A single vane, edge on. It turns as we turn.",
    does: "Lets one hand near it each turn and no more. Send a good one.",
    asks: "How much can one hand do?",
    parts: ["niceGun", "sundayBest", "goodSilver"],
  },
  lighter: {
    name: "Lifter", act: 3,
    looks: "A long open cage of other ships' spars, with our containers hanging in it.",
    does: "Lifts a container off us every turn. When it breaks, it drops them all.",
    asks: "Do you use them before it takes them?",
    parts: ["hatStand", "coatHooks", "paperweight"],
  },
} as const satisfies Record<string, Kind>

/** Nine ships with a prisoner. `cell` is how we find whoever it is. */
export const HARD = {
  seenAndNotHeard: {
    name: "Unspoken", act: 1, prisoner: "tam",
    looks: "A closed cocoon, wound so often that no line can be seen in it.",
    does: "We can't see where it will fire. Put a hand on it and we feel it being drawn. Every hand on it makes the shot larger.",
    asks: "What is it worth to know?",
    parts: ["bigShutters", "longNose", "nightWatchman"],
    cell: "She was in the very middle, with the whole winding round her. She was humming.",
  },
  ifEveryoneDidThat: {
    name: "In Kind", act: 1, prisoner: "pim",
    looks: "A great open hoop, strung across from side to side.",
    does: "Whatever we did most of last turn, it does to us this turn.",
    asks: "What would you mind least having done to you?",
    parts: ["sundayBest", "oneWithButtons", "politeCough"],
    cell: "He'd been throwing the same bolt at it for a week. It had been throwing it back.",
  },
  handsToYourself: {
    name: "Keen", act: 1, prisoner: "ulla",
    looks: "Thousands of taut threads standing side by side, and every one an edge.",
    does: "Any hand still on it when the turn ends comes away with a wound, unless it's caught.",
    asks: "Can you fight without holding on?",
    parts: ["goodSilver", "coatHooks", "hatStand"],
    cell: "She had forty of the threads in one fist. They'd stopped cutting.",
  },
  knowYourStation: {
    name: "Rank", act: 2, prisoner: "keepDry",
    looks: "Five domes on one ridge, each larger than the last, each with its foot under the next.",
    does: "They have to go in order, smallest first. Nothing we do to a larger one counts before that.",
    asks: "Can you do small things first?",
    parts: ["churchOrgan", "looseOne", "nightWatchman"],
    cell: "He was under the ridge, holding it up. Nobody had told him he could stop.",
  },
  thankYouForWaiting: {
    name: "Patience", act: 2, prisoner: "sixtieth",
    looks: "A wall with a row of deep pores. Everything we do lights one.",
    does: "It fires once. We can do two things a turn, and then it fires again for each one more. The longer it goes on, the fewer we get.",
    asks: "What gets worse if you hurry?",
    parts: ["oneWithButtons", "letterbox", "sorryGun"],
    cell: "They'd made her fast at both ends. She'd undone one.",
  },
  leastSaid: {
    name: "Narrow", act: 2, prisoner: "lunt",
    looks: "A thousand leaves of slag, set edge on to us.",
    does: "A great blow runs out between the leaves. Only a small one goes in, and it has to be smaller every turn.",
    asks: "What have you got that's small?",
    parts: ["fishSlice", "politeCough", "umbrella"],
    cell: "She was sitting between two of the leaves. She'd heard us coming for two days.",
  },
  lightsOutAtNine: {
    name: "Numb", act: 3, prisoner: "bashir",
    looks: "A hanging veil of frozen filaments, and nothing on it that glows.",
    does: "Every turn it puts two of our hands to sleep. It's always the two that have held on longest.",
    asks: "When do you change hands?",
    parts: ["dinnerGong", "coldHands", "readingLamp"],
    cell: "They'd hung him where it was darkest. It was quite bright in there.",
  },
  wipeYourFeet: {
    name: "The Sweep", act: 3, prisoner: "colin",
    looks: "A comb of black vanes a kilometre wide.",
    does: "Every second turn it passes over us. Every hand lets go, and our containers are back where they were.",
    asks: "What can you finish in two turns?",
    parts: ["bootScraper", "stillTicking", "somebodysAnchor"],
    cell: "They'd scraped him off twice. He'd come up again along a crack, on the side with the sun.",
  },
  weDontDoThatHere: {
    name: "Edict", act: 3, prisoner: "esperanza",
    looks: "Three great leaves round an empty middle, and one of them closed.",
    does: "Forbids one thing every turn, and we know which is next. No throwing. No taking hold of it. No squeezing it.",
    asks: "What can you do when you can't do that?",
    parts: ["frontDoor", "churchOrgan", "kettleLid"],
    cell: "Three of the crew were in there with her, asking what it's like.",
  },
} as const satisfies Record<string, Hard>

/** One at the end of each act. `half` is what changes when it's half gone. */
export const BOSSES = {
  usualChannels: {
    name: "The Slow Gate", act: 1, frees: "bernadette",
    looks: "A web across the whole way in, ten kilometres from side to side.",
    does: "The first thing we do every turn is handed on from line to line. It happens next turn.",
    half: "It lets out more line. Now it's the first two.",
    asks: "What do you ask for first, when the first thing comes late?",
    parts: ["frontDoor", "letterbox", "captainsChair"],
  },
  properDistance: {
    name: "The Far End", act: 2, frees: "obuya",
    looks: "One casting ten kilometres long, and what fires is at the other end of it.",
    does: "We can't reach it. Every hand on the tether hauls in one length, and it fires all the way in.",
    half: "Each time a third of it is gone it backs off, and there's another tether.",
    asks: "How many hands do you put on the rope, with holes in you?",
    parts: ["longNose", "dogLead", "niceGun"],
  },
  // One of the Still is left in it, and he goes from cell to cell. Nobody says so before it breaks open (`seams.ts`,
  // `inside`), but it can be seen: only two cells are ever warm, the warmth goes along the ship from one to the next, and
  // it can be got in the way of. Everything that speaks from it speaks in one voice (`said.ts`, `departments`).
  everythingInItsPlace: {
    name: "Absolute", act: 3, frees: null,
    looks: "As long as we are. Ranks of black vanes, every cell cold, and one warm one that moves.",
    does: "Ninety cells, and two of them warm. A warm cell fires. The warmth moves along, and where we have a hand on a cell it goes round.",
    half: "Now it's three at once.",
    asks: "It has only so many hands, too. Which gun do you hold?",
    parts: ["churchOrgan", "bigLoudOne", "dinnerGong"],
  },
} as const satisfies Record<string, Boss>

export type ShipId = keyof typeof SHIPS
export type HardId = keyof typeof HARD
export type BossId = keyof typeof BOSSES
