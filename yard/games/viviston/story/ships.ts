// The ships of the Melk, the Bitaxi and the Lishanist Court (WORLD.md): eight kinds an act, nine hard ones with
// somebody locked up in each, three bosses. A Melk ship is called by what it does, a Bitaxi ship is a bird, and a ship of
// the Court is a word of law or office. `looks` is what is seen, one short sentence, and `does`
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
  // The Approach: the Melk, in gangs.
  picket: {
    name: "Raider", act: 1,
    looks: "A blunt split iron ram with four engines behind it. The ram opens the turn before it strikes.",
    does: "Rams us every second turn. We can watch the ram open.",
    asks: "The plain one. Is a hand free on the turn it matters?",
    parts: ["sorryGun", "readingLamp", "longNose"],
  },
  greaser: {
    name: "Slick", act: 1,
    looks: "Low, flat and round, and its whole rim is one saw. Its own shield runs round it like oil.",
    does: "No hand can keep hold of it. It's out of every grip by the end of the turn. Hit it.",
    asks: "What can't be held?",
    parts: ["fishSlice", "goodBoots", "wrongWayUp"],
  },
  bailiff: {
    name: "Snatcher", act: 1,
    looks: "A small hull round one great winch drum, with an iron hook on the chain as large as itself.",
    does: "Takes whatever we've been holding longest, and leaves with it a turn later. Catch it and we get it back.",
    asks: "What takes a thing out of your hand?",
    parts: ["coldHands", "coatHooks", "dogLead"],
  },
  tagalong: {
    name: "Lurker", act: 1,
    looks: "A small hull under one missile, and the missile is the longer.",
    does: "Keeps in the lee of the largest ship there and strikes round it. Catch the large one and we can reach it.",
    asks: "What hides behind another?",
    parts: ["bigLoudOne", "wrongWayUp", "doorstop"],
  },
  bumboat: {
    name: "Catcher", act: 1,
    looks: "Two outriggers with a net of steel cable between them, and no weapon.",
    does: "Turns to whatever we throw and takes it in. Catch it and it lets go. It has never struck anybody.",
    asks: "What isn't worth killing?",
    parts: ["umbrella", "hatStand", "teaUrn"],
  },
  wrecker: {
    name: "Scavenger", act: 1,
    looks: "A crane with a magnet on it, and a ball of crushed wrecks on a chain.",
    does: "Goes for loose wrecks, same as us. Every one it gets makes its blow larger.",
    asks: "Which wreck do you want enough to hold now?",
    parts: ["tinOpener", "halfABridge", "looseOne"],
  },
  limpet: {
    name: "Boarder", act: 1,
    looks: "A short blunt cylinder, open at one end, with a ring of cutters in the opening.",
    does: "Lands on our strongest hand and locks. That hand's no use until others catch it.",
    asks: "Is one hand worth another?",
    parts: ["kettleLid", "frontDoor", "nutcracker"],
  },
  fireship: {
    name: "Fuse", act: 1,
    looks: "A stripped hull packed with fuel, and nobody aboard. The seams go from red to white.",
    does: "Goes off after three turns, held or not. Hands on it tire faster. Thrown at a ship, it goes off there.",
    asks: "How long do you hold a thing that hurts to hold?",
    parts: ["stillTicking", "teaUrn", "bagOfBolts"],
  },

  // The Cordon: the Bitaxi, who strike and are gone, and one officer of the Court.
  boom: {
    name: "Albatross", act: 2,
    looks: "Two of them, with one long toothed line running between. They fly as a pair for life.",
    does: "What one loses, the other gives back. Both have to be hurt in the same turn.",
    asks: "Can you be in two places?",
    parts: ["dogLead", "somebodysAnchor", "nutcracker"],
  },
  bosun: {
    name: "Adjutant", act: 2,
    looks: "A square block with one great hammer in a frame on the front of it.",
    does: "It strikes nobody. Its hammer falls once, on nothing, and everybody else there strikes twice. Not while it's caught.",
    asks: "Do you go for the one that isn't striking?",
    parts: ["dinnerGong", "captainsChair", "sorryGun"],
  },
  cutter: {
    name: "Shrike", act: 2,
    looks: "One pair of long shears, open, with a flame behind it.",
    does: "Goes for the strongest hand that's holding. That hand lets go, and it's no use next turn.",
    asks: "Which hand can you spare?",
    parts: ["goodSilver", "tinOpener", "fishSlice"],
  },
  kettle: {
    name: "Peregrine", act: 2,
    looks: "One long lance with its spars swept back, climbing.",
    does: "Climbs, and comes down. After every turn that ends with no hand on it, it comes down twice as hard.",
    asks: "What gets worse if you leave it?",
    parts: ["kettleLid", "teaUrn", "bigLoudOne"],
  },
  loft: {
    name: "Rookery", act: 2,
    looks: "A long keel with rows of docks along it, and a small ship in each.",
    does: "Lets out a Rook every turn until it's caught. Break it, and three more come out at once.",
    asks: "What gets worse if you hurry?",
    parts: ["letterbox", "nightWatchman", "bagOfBolts"],
  },
  bouncer: {
    name: "Lyrebird", act: 2,
    looks: "One great dished fan of radiator blades, dull red at the edge.",
    does: "Sends back whatever we throw at it, until it's caught. Go and get hold of it.",
    asks: "What can't be thrown at?",
    parts: ["umbrella", "bootScraper", "bigShutters"],
  },
  tick: {
    name: "Oxpecker", act: 2,
    looks: "A hollow drill with a row of glass tanks behind it. They fill up red.",
    does: "Drinks from our open wounds and mends by as much. Hold them shut and it gets nothing.",
    asks: "Will you spend hands on yourself to hurt it?",
    parts: ["politeCough", "coatHooks", "stillTicking"],
  },
  pressBoat: {
    name: "Magpie", act: 2,
    looks: "A long boom with one open loop of cable at the end, the size of a wrist of ours.",
    does: "Takes our strongest hand, and strikes with its grip as well. Catch it and the hand comes back.",
    asks: "What do you do about your own hand?",
    parts: ["coldHands", "goodBoots", "halfABridge"],
  },

  // The Shadow: the Court, between the city and its light, and whoever rides with it.
  monitor: {
    name: "Eclipse", act: 3,
    looks: "One square slab on rails, end to end of the dark, and a bright mirror a long way behind it.",
    does: "It isn't after us. It's moving in front of a mirror. Every third turn a light goes out.",
    asks: "Whose trouble is it?",
    parts: ["longNose", "bigLoudOne", "churchOrgan"],
  },
  oyster: {
    name: "Conclave", act: 3,
    looks: "A block without a window, and one hair line where the two halves part.",
    does: "Can't be hurt while it's shut. It has to open to strike, and a hand on it then keeps it open.",
    asks: "Do you wait for it, or leave a hand there?",
    parts: ["bigShutters", "frontDoor", "letterbox"],
  },
  relief: {
    name: "Successor", act: 3,
    looks: "A smooth block with one empty frame where a weapon would be. It keeps its distance and waits.",
    does: "Waits. When another ship there breaks, it does that one's work from then on.",
    asks: "What order do you do them in?",
    parts: ["oneWithButtons", "niceGun", "captainsChair"],
  },
  hospital: {
    name: "Halcyon", act: 3,
    looks: "A small keel, all glass, green inside, with long hoses out to the others.",
    does: "Mends the others every turn. It can't while it's caught. We'd sooner not break it.",
    asks: "What would you hold and not hurt?",
    parts: ["readingLamp", "goodSilver", "sundayBest"],
  },
  blockship: {
    name: "Barrier", act: 3,
    looks: "A wall across our way, as thick as it is high.",
    does: "There's nobody in it. No hand gets past until three have hauled it away at once. A throw does.",
    asks: "Do you shift it or work round it?",
    parts: ["somebodysAnchor", "paperweight", "halfABridge"],
  },
  ram: {
    name: "Maul", act: 3,
    looks: "A hammer head of scarred iron, seen from the front, getting larger.",
    does: "It's falling straight at us. Every third turn it strikes, for more than we can take. Put containers or wrecks in its way.",
    asks: "What are you saving, if not for this?",
    parts: ["bootScraper", "doorstop", "goodBoots"],
  },
  duellist: {
    name: "Champion", act: 3,
    looks: "A narrow keep with one long lance, held level.",
    does: "Lets one hand near it each turn and no more. Send a good one.",
    asks: "How much can one hand do?",
    parts: ["niceGun", "sundayBest", "goodSilver"],
  },
  lighter: {
    name: "Looter", act: 3,
    looks: "A long open hold with our containers in it, between the two jaws of a press.",
    does: "Lifts a container off us every turn. When it breaks, it drops them all.",
    asks: "Do you use them before it takes them?",
    parts: ["hatStand", "coatHooks", "paperweight"],
  },
} as const satisfies Record<string, Kind>

/** Nine ships with a prisoner. `cell` is how we find whoever it is. */
export const HARD = {
  seenAndNotHeard: {
    name: "Ambush", act: 1, prisoner: "tam",
    looks: "Every plate shut and the engines cold. The edges of heavy blades show in the slots between.",
    does: "We can't see where it will strike. Put a hand on it and we feel it get ready. Every hand on it makes the blow larger.",
    asks: "What is it worth to know?",
    parts: ["bigShutters", "longNose", "nightWatchman"],
    cell: "She was behind the last plate, between two cold engines. She was humming.",
  },
  ifEveryoneDidThat: {
    name: "Precedent", act: 1, prisoner: "pim",
    looks: "A square block with three doors side by side, and one of them open.",
    does: "Whatever we did most of last turn, it does to us this turn.",
    asks: "What would you mind least having done to you?",
    parts: ["sundayBest", "oneWithButtons", "politeCough"],
    cell: "She'd been throwing the same bolt at it for a week. It had been throwing it back.",
  },
  handsToYourself: {
    name: "Flayer", act: 1, prisoner: "ulla",
    looks: "Saws of every size, set all round the hull. There is no place on it that does not cut.",
    does: "Any hand still on it when the turn ends comes away with a wound, unless it's caught.",
    asks: "Can you fight without holding on?",
    parts: ["goodSilver", "coatHooks", "hatStand"],
    cell: "She had hold of eleven of the saws, and they'd stopped. With the rest of her she was playing cards.",
  },
  knowYourStation: {
    name: "Rank", act: 2, prisoner: "keepDry",
    looks: "Eight blades side by side in one frame, with four, three, two and one drawn up in front of it.",
    does: "They have to go in order, smallest first. Nothing we do to a larger one hurts it before that.",
    asks: "Can you do small things first?",
    parts: ["churchOrgan", "looseOne", "nightWatchman"],
    cell: "He was in the slot of the eighth blade, holding it up. Nobody had told him he could stop.",
  },
  thankYouForWaiting: {
    name: "Auditor", act: 2, prisoner: "sixtieth",
    looks: "A long wall with a row of square hammers in it. Each act of ours raises one.",
    does: "It strikes once. We can do two things a turn, and then it strikes again for each one more. The longer it goes on, the fewer we get.",
    asks: "What gets worse if you hurry?",
    parts: ["oneWithButtons", "letterbox", "sorryGun"],
    cell: "They'd made her fast at both ends. She'd undone one.",
  },
  leastSaid: {
    name: "Eider", act: 2, prisoner: "lunt",
    looks: "Layer on layer of thin loose blades.",
    does: "Anything hard is lost among the blades. Only a little of it goes in, and that's less every turn.",
    asks: "What have you got that's small?",
    parts: ["fishSlice", "politeCough", "umbrella"],
    cell: "She was sitting very upright between two of the blades. She'd heard us coming for two days.",
  },
  lightsOutAtNine: {
    name: "Curfew", act: 3, prisoner: "bashir",
    looks: "A great square weight on a long rod, swinging in a tall frame, very evenly.",
    does: "Every turn it puts two of our hands to sleep. It's always the two that have held on longest.",
    asks: "When do you change hands?",
    parts: ["dinnerGong", "coldHands", "readingLamp"],
    cell: "They'd shut him in where it was darkest. It was quite bright in there.",
  },
  wipeYourFeet: {
    name: "Clearance", act: 3, prisoner: "colin",
    looks: "One straight upright blade, a kilometre wide, with a block behind it.",
    does: "Every second turn it passes over us. Every hand lets go, and our containers are back where they were.",
    asks: "What can you finish in two turns?",
    parts: ["bootScraper", "stillTicking", "somebodysAnchor"],
    cell: "They'd shut him in the dark twice. He'd found the one shutter that gets the sun.",
  },
  weDontDoThatHere: {
    name: "Edict", act: 3, prisoner: "esperanza",
    looks: "A gate house with one enormous square stamp hanging in the gate.",
    does: "Forbids one act every turn, and we know which is next. No throwing. No taking hold of it. No squeezing it.",
    asks: "What can you do when you can't do that?",
    parts: ["frontDoor", "churchOrgan", "kettleLid"],
    cell: "Three of the crew were in there with her, asking what it's like.",
  },
} as const satisfies Record<string, Hard>

/** One at the end of each act. `half` is what changes when it's half gone. */
export const BOSSES = {
  usualChannels: {
    name: "The Harrow", act: 1, frees: "bernadette",
    looks: "Two kilometres long, with a ram forged out of the bows of forty others.",
    does: "Its shield is as thick as tar. The first thing we do every turn goes in slowly, and arrives next turn.",
    half: "The shield thickens. Now it's the first two.",
    asks: "What do you ask for first, when the first thing comes late?",
    parts: ["frontDoor", "letterbox", "captainsChair"],
  },
  properDistance: {
    name: "The Winter Garden", act: 2, frees: "obuya",
    looks: "Three keels, forests behind glass, and a hedge of lances in front of it.",
    does: "We can't reach it. Every hand on the tether hauls in one length, and it strikes all the way in.",
    half: "Once half of it is gone it backs off, and there's another tether.",
    asks: "How many hands do you put on the tether, with holes in you?",
    parts: ["longNose", "dogLead", "niceGun"],
  },
  // One of nine hundred is left in it, the Provost, and he runs from shutter to shutter. Nobody says so before it breaks open
  // (`seams.ts`, `inside`), but it can be seen: only two shutters are ever open, the next ones along open after them, and he
  // goes round a hand. Everything that speaks from it speaks in one voice (`said.ts`, `departments`).
  everythingInItsPlace: {
    name: "Absolute", act: 3, frees: null,
    looks: "A wall, forty kilometres long, and the warships beside it are specks. Of its ninety shutters hardly any are open.",
    does: "Ninety shutters, and two of them open. An open one strikes. Then the next ones open, and it goes past any that a hand holds shut.",
    half: "Now it's three at once.",
    asks: "It has only so many rams. Which one do you hold?",
    parts: ["churchOrgan", "bigLoudOne", "dinnerGong"],
  },
} as const satisfies Record<string, Boss>

export type ShipId = keyof typeof SHIPS
export type HardId = keyof typeof HARD
export type BossId = keyof typeof BOSSES
