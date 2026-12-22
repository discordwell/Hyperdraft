// The Orders' ships and their hangers-on: eight kinds an act, nine named hard ones with somebody locked up in each,
// three bosses. `does` is what the ship does to her, in her words, and it is the rule the designer starts from.
// `asks` is the question it puts to a ship that fights with her hands; the player never reads it. `parts` are names
// out of TAKEN: what may be cut out of it.

import type { PersonId } from "./people.ts"
import type { TakenId } from "./names.ts"

type Parts = readonly [TakenId, TakenId, TakenId]
export type Kind = { readonly name: string; readonly act: 1 | 2 | 3; readonly looks: string; readonly does: string; readonly asks: string; readonly parts: Parts }
export type Hard = Kind & { readonly prisoner: PersonId; readonly cell: string }
export type Boss = Kind & { readonly half: string; readonly frees: PersonId | null }

export const SHIPS = {
  // The Lanes: pickets, privateers and people who sell things.
  picket: {
    name: "Picket", act: 1,
    looks: "A black post with a lamp at the top and a gun halfway down.",
    does: "Stands off and shoots every second turn. It always says when.",
    asks: "The plain one. Is a hand free on the turn it matters?",
    parts: ["sorryGun", "readingLamp", "longNose"],
  },
  greaser: {
    name: "Greaser", act: 1,
    looks: "Low, flat and dripping, like a fish somebody's dropped.",
    does: "No hand can keep hold of it. It slides out by the end of the turn. Hit it.",
    asks: "What can't be held?",
    parts: ["fishSlice", "goodBoots", "wrongWayUp"],
  },
  bailiff: {
    name: "Bailiff", act: 1,
    looks: "A small boat with one very long arm and a ledger.",
    does: "Takes whatever we've been holding longest and makes off with it. Catch it and we get it back.",
    asks: "What takes a thing out of your hand?",
    parts: ["coldHands", "coatHooks", "dogLead"],
  },
  tagalong: {
    name: "Tagalong", act: 1,
    looks: "A dinghy with a cannon much too big for it.",
    does: "Keeps behind the biggest ship there and shoots round it. Shift the big one.",
    asks: "What hides behind another?",
    parts: ["bigLoudOne", "wrongWayUp", "doorstop"],
  },
  bumboat: {
    name: "Bumboat", act: 1,
    looks: "A raft hung with saucepans, and one umbrella.",
    does: "Sells things. It drifts in front of whatever we throw and keeps it. It's never hurt anybody.",
    asks: "What isn't worth killing?",
    parts: ["umbrella", "hatStand", "teaUrn"],
  },
  wrecker: {
    name: "Wrecker", act: 1,
    looks: "A long beak on a flat barge, heaped with bits of other people's ships.",
    does: "Goes for the wrecks, same as us. What it gets a grip on first, it keeps.",
    asks: "Which wreck do you want enough to hold now?",
    parts: ["tinOpener", "halfABridge", "looseOne"],
  },
  limpet: {
    name: "Limpet", act: 1,
    looks: "A black dome, flat underneath, coming flat side first.",
    does: "Sticks to one hand and stays there. That hand's no use until another one prises it off.",
    asks: "Is one hand worth another?",
    parts: ["kettleLid", "frontDoor", "nutcracker"],
  },
  fireship: {
    name: "Fireship", act: 1,
    looks: "An old coaster with nobody aboard and smoke at every window.",
    does: "Drifts in for three turns and goes off, wherever it's got to. Holding it stings. It can be thrown.",
    asks: "How long do you hold a thing that hurts to hold?",
    parts: ["stillTicking", "teaUrn", "bagOfBolts"],
  },

  // The Ring: the blockade.
  boom: {
    name: "Boom", act: 2,
    looks: "Two blunt hulls with a mile of chain between them.",
    does: "Whatever we do to one hull, the other one mends. It has to be both in the same turn.",
    asks: "Can you be in two places?",
    parts: ["dogLead", "somebodysAnchor", "nutcracker"],
  },
  bosun: {
    name: "Bosun", act: 2,
    looks: "A thin boat that's nearly all loudhailer.",
    does: "Hasn't got a gun. It shouts, and everybody else there shoots twice.",
    asks: "Do you go for the one that isn't shooting?",
    parts: ["dinnerGong", "captainsChair", "sorryGun"],
  },
  cutter: {
    name: "Cutter", act: 2,
    looks: "A pair of scissors with an engine.",
    does: "Goes for hands and never the hull. A hand it cuts is no use next turn.",
    asks: "Which hand can you spare?",
    parts: ["goodSilver", "tinOpener", "fishSlice"],
  },
  kettle: {
    name: "Kettle", act: 2,
    looks: "Round, with a spout, and shaking.",
    does: "Builds up. Its shot doubles every turn that nobody's holding the lid down.",
    asks: "What gets worse if you leave it?",
    parts: ["kettleLid", "teaUrn", "bigLoudOne"],
  },
  loft: {
    name: "Pigeon Loft", act: 2,
    looks: "A tall box full of little doors.",
    does: "One small boat comes out every turn. Break it, and all the rest come out at once.",
    asks: "What gets worse if you hurry?",
    parts: ["letterbox", "nightWatchman", "bagOfBolts"],
  },
  bouncer: {
    name: "Bouncer", act: 2,
    looks: "A fat round hull, quilted all over like a club door.",
    does: "Sends back whatever we throw at it, harder. Go and get hold of it.",
    asks: "What can't be thrown at?",
    parts: ["umbrella", "bootScraper", "bigShutters"],
  },
  tick: {
    name: "Tick", act: 2,
    looks: "A small head, eight legs, and a glass tank behind that fills up red.",
    does: "Drinks from our open wounds and mends by as much. Hold them shut and it starves.",
    asks: "Will you spend hands on yourself to hurt it?",
    parts: ["politeCough", "coatHooks", "stillTicking"],
  },
  pressBoat: {
    name: "Press Boat", act: 2,
    looks: "A broad black galley with every bench empty.",
    does: "Takes one of our hands and puts it to work for them. Get a grip on the boat and it comes back.",
    asks: "What do you do about your own hand?",
    parts: ["coldHands", "goodBoots", "halfABridge"],
  },

  // The Roads: the anchorage over the city.
  monitor: {
    name: "Monitor", act: 3,
    looks: "One enormous gun with just enough boat to float it.",
    does: "Isn't shooting at us. It's shooting at the city. Every third turn a light goes out.",
    asks: "Whose trouble is it?",
    parts: ["longNose", "bigLoudOne", "churchOrgan"],
  },
  oyster: {
    name: "Oyster", act: 3,
    looks: "Two black plates shut tight, with a line of light between them.",
    does: "Can't be hurt while it's shut. It opens to fire, and a hand in the door keeps it open.",
    asks: "Do you wait for it, or leave a hand there?",
    parts: ["bigShutters", "frontDoor", "letterbox"],
  },
  relief: {
    name: "Relief", act: 3,
    looks: "A clean ship a little way off, with its engine running and its bags packed.",
    does: "Waits. When any other ship there breaks, it takes over that one's job.",
    asks: "What order do you do them in?",
    parts: ["oneWithButtons", "niceGun", "captainsChair"],
  },
  hospital: {
    name: "Hospital Ship", act: 3,
    looks: "White all over, with a lamp in every window.",
    does: "Mends all the others every turn. It can't while we're holding it. We'd rather nobody broke it.",
    asks: "What would you hold and not hurt?",
    parts: ["readingLamp", "goodSilver", "sundayBest"],
  },
  blockship: {
    name: "Blockship", act: 3,
    looks: "A square of black iron filled to the hatches with stones.",
    does: "There's nobody on it. Nothing gets past until three hands have hauled it out of the way.",
    asks: "Do you shift it or work round it?",
    parts: ["somebodysAnchor", "paperweight", "halfABridge"],
  },
  ram: {
    name: "Ram", act: 3,
    looks: "All prow. It starts so far off that the front is all we can see.",
    does: "Comes once, in three turns, for more than we can take. Put things in its way.",
    asks: "What are you saving, if not for this?",
    parts: ["bootScraper", "doorstop", "goodBoots"],
  },
  duellist: {
    name: "Duellist", act: 3,
    looks: "Thin and upright and always side on.",
    does: "Lets one hand near it each turn and no more. Send a good one.",
    asks: "How much can one hand do?",
    parts: ["niceGun", "sundayBest", "goodSilver"],
  },
  lighter: {
    name: "Lighter", act: 3,
    looks: "A flat barge with a crane on it, and our containers.",
    does: "Lifts a container off us every turn. They're all still on its deck when it breaks.",
    asks: "Do you use them before it takes them?",
    parts: ["hatStand", "coatHooks", "paperweight"],
  },
} as const satisfies Record<string, Kind>

/** Nine ships with a name and a prisoner. `cell` is how we find whoever it is. */
export const HARD = {
  seenAndNotHeard: {
    name: "Seen and Not Heard", act: 1, prisoner: "tam",
    looks: "Every window painted over, and felt wrapped round the anchor chain.",
    does: "Doesn't say what it's going to do. Put a hand on it and we can feel it getting ready.",
    asks: "What is it worth to know?",
    parts: ["bigShutters", "longNose", "nightWatchman"],
    cell: "They'd put him right in the middle, behind four doors.",
  },
  ifEveryoneDidThat: {
    name: "If Everyone Did That", act: 1, prisoner: "pim",
    looks: "A ring of polished plates with somebody in the middle taking notes.",
    does: "Whatever we did most of last turn, it does to us this turn.",
    asks: "What would you mind least having done to you?",
    parts: ["sundayBest", "oneWithButtons", "politeCough"],
    cell: "He was writing it out a thousand times. He'd got to six.",
  },
  handsToYourself: {
    name: "Hands to Yourself", act: 1, prisoner: "ulla",
    looks: "Black needles all over, every one the same length.",
    does: "Any hand still on it when the turn ends comes away with a wound.",
    asks: "Can you fight without holding on?",
    parts: ["goodSilver", "coatHooks", "hatStand"],
    cell: "She was holding the cell door shut, from the inside.",
  },
  knowYourStation: {
    name: "Know Your Station", act: 2, prisoner: "keepDry",
    looks: "Seven turrets in a row in order of height, like a school photograph.",
    does: "They have to go in order, smallest first. Hit one out of turn and it mends.",
    asks: "Can you do small things first?",
    parts: ["churchOrgan", "looseOne", "nightWatchman"],
    cell: "He was down in the hold, stacking.",
  },
  thankYouForWaiting: {
    name: "Thank You for Waiting", act: 2, prisoner: "sixtieth",
    looks: "A long counter with a gun behind it and a number on a board.",
    does: "Three things a turn is all right. It fires once for every one after that.",
    asks: "What gets worse if you hurry?",
    parts: ["oneWithButtons", "letterbox", "sorryGun"],
    cell: "She'd locked herself in to finish something.",
  },
  leastSaid: {
    name: "Least Said", act: 2, prisoner: "lunt",
    looks: "Thin as a ruler. End on, it isn't there.",
    does: "Shrugs off anything big. Only the small stuff gets in.",
    asks: "What have you got that's small?",
    parts: ["fishSlice", "politeCough", "umbrella"],
    cell: "She was behind the door with her hat on.",
  },
  lightsOutAtNine: {
    name: "Lights Out at Nine", act: 3, prisoner: "bashir",
    looks: "Not a lamp on it, and a snuffer on a long pole.",
    does: "Puts one of our hands to sleep every turn. It's always the one that's been busy longest.",
    asks: "When do you change hands?",
    parts: ["dinnerGong", "coldHands", "readingLamp"],
    cell: "They'd given him a cell with no window. It was quite bright in there.",
  },
  wipeYourFeet: {
    name: "Kindly Wipe Your Feet", act: 3, prisoner: "colin",
    looks: "As wide as a street, with a row of brushes along the front.",
    does: "Tidies up. Every second turn it takes everything out of our hands and puts it back where it was.",
    asks: "What can you finish in two turns?",
    parts: ["bootScraper", "stillTicking", "somebodysAnchor"],
    cell: "He was on the wash house wall. They'd had two goes at him with a brush.",
  },
  weDontDoThatHere: {
    name: "We Don't Do That Here", act: 3, prisoner: "esperanza",
    looks: "A gatehouse with a notice board bigger than it is.",
    does: "Forbids one thing every turn and puts the next one up beforehand. No throwing. No holding. No squeezing.",
    asks: "What can you do when you can't do that?",
    parts: ["frontDoor", "churchOrgan", "kettleLid"],
    cell: "There was a queue outside her cell. Most of it was guards.",
  },
} as const satisfies Record<string, Hard>

/** One at the end of each act. `half` is what changes when it's half gone. */
export const BOSSES = {
  usualChannels: {
    name: "The Usual Channels", act: 1, frees: "bernadette",
    looks: "A wall right across the lane, with one gate, one counter and a queue.",
    does: "The first thing we do every turn is referred to another window. It happens next turn.",
    half: "They open a second window. Now it's the first two.",
    asks: "What do you ask for first, when the first thing comes late?",
    parts: ["frontDoor", "letterbox", "captainsChair"],
  },
  properDistance: {
    name: "Proper Distance", act: 2, frees: "obuya",
    looks: "A gun six miles long with a very small ship on the end of it.",
    does: "We can't reach it. Every hand on the cable brings it one length closer, and it shoots all the way in.",
    half: "It cuts the cable and backs off to where it started.",
    asks: "How many hands do you put on the rope, with holes in you?",
    parts: ["longNose", "dogLead", "niceGun"],
  },
  // One old man is running from gun to gun. Nobody says so before it breaks open (`seams.ts`, `inside`), but it can be
  // seen: only two stations ever work, the lit window goes along the ship from one to the next, and it can be got in the
  // way of. All its departments apologise in one voice (`said.ts`, `departments`).
  everythingInItsPlace: {
    name: "Everything in Its Place", act: 3, frees: null,
    looks: "As long as we are. Ninety guns in rows, every window dark, and one lit one that moves.",
    does: "Ninety guns, and two of them working. The lit window's on its way to the next one. Put a hand in front of it and it has to go round.",
    half: "All ninety are loaded now. Any we aren't holding shut goes off when the light gets to it.",
    asks: "It has only so many hands, too. Which gun do you hold?",
    parts: ["churchOrgan", "bigLoudOne", "dinnerGong"],
  },
} as const satisfies Record<string, Boss>

export type ShipId = keyof typeof SHIPS
export type HardId = keyof typeof HARD
export type BossId = keyof typeof BOSSES
