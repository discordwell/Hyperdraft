// The ships of the Melk, the Bitaxi and the Lishanist Court (WORLD.md): eight kinds an act, nine hard ones with
// somebody locked up in each, three bosses. A Melk ship is called by what it does, a Bitaxi ship is a bird, and a ship of
// the Court is a word of law or office. `looks` is what is seen, one short sentence, for
// whoever paints it, and `does` what the ship does, in the words of its rule (content/foes/); a player reads that rule and
// neither of these (asked for so, 2026-12-23). Why it fights that way is in REASONS.md.
// `asks` is the question it puts to a ship that fights with her hands; the player never reads it. `parts` are names
// out of TAKEN: what may be cut out of it.

import type { PersonId } from "./people.ts"
import type { TakenId } from "./names.ts"

type Parts = readonly [TakenId, TakenId, TakenId]
export type Kind = { readonly name: string; readonly act: 1 | 2 | 3; readonly looks: string; readonly does: string; readonly asks: string; readonly parts: Parts }
export type Hard = Kind & { readonly prisoner: PersonId }
export type Boss = Kind & { readonly half: string; readonly frees: PersonId | null }

export const SHIPS = {
  // The Approach: the Melk, in gangs.
  picket: {
    name: "Raider", act: 1,
    looks: "A blunt split iron ram with four engines behind it. The ram opens the turn before it strikes.",
    does: "Strikes every other turn.",
    asks: "The plain one. Is a hand free on the turn it matters?",
    parts: ["sorryGun", "readingLamp", "longNose"],
  },
  greaser: {
    name: "Slick", act: 1,
    looks: "Low, flat and round, and its whole rim is one saw. Its own shield runs round it like oil.",
    does: "Slides out of our hands as the turn ends. Squeezing does half; a throw or a hit does all.",
    asks: "What can't be held?",
    parts: ["fishSlice", "goodBoots", "wrongWayUp"],
  },
  bailiff: {
    name: "Snatcher", act: 1,
    looks: "A small hull round one great winch drum, with an iron hook on the chain as large as itself.",
    does: "Takes the container, wreck or missile we've held longest, and leaves with it a turn later, unless it's caught or broken by then. With none in our hands, it strikes.",
    asks: "What takes a thing out of your hand?",
    parts: ["coldHands", "coatHooks", "dogLead"],
  },
  tagalong: {
    name: "Lurker", act: 1,
    looks: "A small hull under one missile, and the missile is the longer.",
    does: "Out of reach until the other ship with the most hull is caught, and again if that one comes loose, unless a hand is holding the Lurker.",
    asks: "What hides behind another?",
    parts: ["bigLoudOne", "wrongWayUp", "doorstop"],
  },
  bumboat: {
    name: "Catcher", act: 1,
    looks: "Two outriggers with a net of steel cable between them, and no weapon.",
    does: "Keeps the containers, wrecks and missiles we throw at anybody else, until it's caught. It never strikes.",
    asks: "What isn't worth killing?",
    parts: ["umbrella", "hatStand", "teaUrn"],
  },
  wrecker: {
    name: "Scavenger", act: 1,
    looks: "A crane with a magnet on it, and a ball of crushed wrecks on a chain.",
    does: "Takes a loose wreck instead of striking. Each one makes its blow larger.",
    asks: "Which wreck do you want enough to hold now?",
    parts: ["tinOpener", "halfABridge", "looseOne"],
  },
  limpet: {
    name: "Boarder", act: 1,
    looks: "A short blunt cylinder, open at one end, with a ring of cutters in the opening.",
    does: "Sticks to our strongest hand until other hands catch it.",
    asks: "Is one hand worth another?",
    parts: ["kettleLid", "frontDoor", "nutcracker"],
  },
  fireship: {
    name: "Fuse", act: 1,
    looks: "A stripped hull packed with fuel, and nobody aboard. The seams go from red to white.",
    does: "Goes off after three turns, caught or not, and harder each turn. Thrown at a ship, it goes off there. Hands on it tire faster.",
    asks: "How long do you hold a thing that hurts to hold?",
    parts: ["stillTicking", "teaUrn", "bagOfBolts"],
  },

  // The Cordon: the Bitaxi, who strike and are gone, and one officer of the Court.
  boom: {
    name: "Albatross", act: 2,
    looks: "Two of them, with one long toothed line running between.",
    does: "Mends at once, unless the other one is hurt in the same turn.",
    asks: "Can you be in two places?",
    parts: ["dogLead", "somebodysAnchor", "nutcracker"],
  },
  bosun: {
    name: "Adjutant", act: 2,
    looks: "A low body of pale stone, and one great block that hangs over the hollow it fits.",
    does: "Doesn't strike. Unless it's caught, everybody else strikes twice.",
    asks: "Do you go for the one that isn't striking?",
    parts: ["dinnerGong", "captainsChair", "sorryGun"],
  },
  cutter: {
    name: "Shrike", act: 2,
    looks: "One pair of long shears, open, with a flame behind it.",
    does: "Cuts the strongest hand that's holding: it lets go, and is no use next turn.",
    asks: "Which hand can you spare?",
    parts: ["goodSilver", "tinOpener", "fishSlice"],
  },
  kettle: {
    name: "Peregrine", act: 2,
    looks: "One long lance with its spars swept back, climbing.",
    does: "Until it's caught, its blow is twice as large every turn.",
    asks: "Can you catch what pulls harder than your first hands?",
    parts: ["kettleLid", "teaUrn", "bigLoudOne"],
  },
  loft: {
    name: "Rookery", act: 2,
    looks: "A long keel with rows of docks along it, and a small ship in each.",
    does: "Lets out a Rook each turn until it's caught. Broken, it lets out three at once.",
    asks: "What gets worse if you hurry?",
    parts: ["letterbox", "nightWatchman", "bagOfBolts"],
  },
  bouncer: {
    name: "Lyrebird", act: 2,
    looks: "One great dished fan of radiator blades, dull red at the edge.",
    does: "A small hurt hardly scratches it, caught or not.",
    asks: "What do we have that is large enough?",
    parts: ["umbrella", "bootScraper", "bigShutters"],
  },
  tick: {
    name: "Oxpecker", act: 2,
    looks: "A hollow drill with a row of glass tanks behind it. They fill up red.",
    does: "Mends by as much as our open wounds bleed, caught or not.",
    asks: "Will you spend hands on yourself to hurt it?",
    parts: ["politeCough", "coatHooks", "stillTicking"],
  },
  pressBoat: {
    name: "Magpie", act: 2,
    looks: "A long boom with one open loop of cable at the end, the size of a wrist of ours.",
    does: "Takes our strongest hand and strikes with its grip as well. Caught, it gives it back.",
    asks: "What do you do about your own hand?",
    parts: ["coldHands", "goodBoots", "halfABridge"],
  },

  // The Shadow: the Court, between the city and its light, and whoever rides with it.
  monitor: {
    name: "Eclipse", act: 3,
    looks: "One square slab on rails, and a bright mirror a long way behind it.",
    does: "Shades the city: every third turn a light goes out, caught or not.",
    asks: "Whose trouble is it?",
    parts: ["longNose", "bigLoudOne", "churchOrgan"],
  },
  oyster: {
    name: "Conclave", act: 3,
    looks: "A cube of pale stone in two halves, with light only between them, and no door.",
    does: "Shut, it can't be hurt. It opens to strike, and stays open while there's a hand on it.",
    asks: "Do you wait for it, or leave a hand there?",
    parts: ["bigShutters", "frontDoor", "letterbox"],
  },
  relief: {
    name: "Successor", act: 3,
    looks: "A broad block of pale stone with a hollow cut right through it. The hollow is empty for as long as it waits.",
    does: "Waits. When another ship breaks, it does that one's job from then on, and takes the wreck, unless it's caught. Broken, it drops the lot.",
    asks: "What order do you do them in?",
    parts: ["oneWithButtons", "niceGun", "captainsChair"],
  },
  hospital: {
    name: "Halcyon", act: 3,
    looks: "A small keel, all glass, green inside, with long hoses out to the others.",
    does: "Mends the others every turn, unless it's caught. Our hands don't hurt it, and we needn't break it.",
    asks: "What would you hold and not hurt?",
    parts: ["readingLamp", "goodSilver", "sundayBest"],
  },
  blockship: {
    name: "Barrier", act: 3,
    looks: "A wall across our way, as thick as it is high.",
    does: "While it's there, no hand can grab another ship. It takes three hands at once to haul it away, or we can leave it.",
    asks: "Do you shift it or work round it?",
    parts: ["somebodysAnchor", "paperweight", "halfABridge"],
  },
  ram: {
    name: "Maul", act: 3,
    looks: "A hammer head of scarred iron, seen from the front, getting larger.",
    does: "Strikes every third turn, very hard, unless it's caught on that very turn.",
    asks: "What are you saving, if not for this?",
    parts: ["bootScraper", "doorstop", "goodBoots"],
  },
  duellist: {
    name: "Champion", act: 3,
    looks: "A narrow keep of pale stone with a channel of light across it, and beside it the bar that fits the channel.",
    does: "Lets one hand near it a turn, to take hold or to throw, caught or not. Once only Champions are left, they leave a turn later.",
    asks: "How much can one hand do?",
    parts: ["niceGun", "sundayBest", "goodSilver"],
  },
  lighter: {
    name: "Looter", act: 3,
    looks: "A long open hold with our containers in it, between the two jaws of a press.",
    does: "Lifts a container off us every turn. Broken, it drops the lot.",
    asks: "Do you use them before it takes them?",
    parts: ["hatStand", "coatHooks", "paperweight"],
  },
} as const satisfies Record<string, Kind>

/** Nine ships with a prisoner. */
export const HARD = {
  seenAndNotHeard: {
    name: "Ambush", act: 1, prisoner: "tam",
    looks: "Every plate shut and the engines cold. The edges of heavy blades show in the slots between.",
    does: "We can't tell where it will strike until a hand takes hold of it that turn. Every hand on it makes its blows larger. It strikes even when it's caught.",
    asks: "What is it worth to know?",
    parts: ["bigShutters", "longNose", "nightWatchman"],
  },
  ifEveryoneDidThat: {
    name: "Precedent", act: 1, prisoner: "pim",
    looks: "A square block with three doors side by side, and one of them open.",
    does: "Does back what we did most last turn: throws, squeezes, or takes a container. Every turn running that it's the same, it throws or takes one more.",
    asks: "What would you mind least having done to you?",
    parts: ["sundayBest", "oneWithButtons", "politeCough"],
  },
  handsToYourself: {
    name: "Flayer", act: 1, prisoner: "ulla",
    looks: "Saws of every size, set all round the hull. There is no place on it that does not cut.",
    does: "Hands on it when the turn ends come away with a wound each, unless it's caught. Each time, the wounds are larger.",
    asks: "Can you fight without holding on?",
    parts: ["goodSilver", "coatHooks", "hatStand"],
  },
  knowYourStation: {
    name: "Rank", act: 2, prisoner: "keepDry",
    looks: "Eight slabs of pale stone side by side, each over a hollow of its own, and before it four smaller ones, with four, three, two and one.",
    does: "Can't be hurt while a smaller one stands. Each time one of them breaks, it strikes harder.",
    asks: "Can you do small things first?",
    parts: ["churchOrgan", "looseOne", "nightWatchman"],
  },
  thankYouForWaiting: {
    name: "Auditor", act: 2, prisoner: "sixtieth",
    looks: "A long wall with a row of square hammers in it. Each act of ours raises one.",
    does: "Strikes once, and once more for each act of ours in a turn after the first two. Every two turns that's one fewer.",
    asks: "What gets worse if you hurry?",
    parts: ["oneWithButtons", "letterbox", "sorryGun"],
  },
  leastSaid: {
    name: "Eider", act: 2, prisoner: "luis",
    looks: "Layer on layer of thin loose blades.",
    does: "No throw, no hit and no hand's grip hurts it by more than a little, and every turn that's less.",
    asks: "What have you got that's small?",
    parts: ["fishSlice", "politeCough", "umbrella"],
  },
  lightsOutAtNine: {
    name: "Curfew", act: 3, prisoner: "bashir",
    looks: "A great square weight on a long rod, swinging in a tall frame, very evenly.",
    does: "Puts the two hands that have held on longest to sleep, for as many turns as they held.",
    asks: "When do you change hands?",
    parts: ["dinnerGong", "coldHands", "readingLamp"],
  },
  wipeYourFeet: {
    name: "Clearance", act: 3, prisoner: "colin",
    looks: "A long low bed of pale stone with one groove of light in it, and a tall slab that stands upright over its left end.",
    does: "Every second turn it passes over us: every hand lets go, and our containers go back. Each hand that did makes its next blow larger.",
    asks: "What can you finish in two turns?",
    parts: ["bootScraper", "stillTicking", "somebodysAnchor"],
  },
  weDontDoThatHere: {
    name: "Edict", act: 3, prisoner: "bernadette",
    looks: "A gate house with one enormous square stamp hanging in the gate.",
    does: "Forbids one act each turn, in this order: throwing, taking hold of it, squeezing it.",
    asks: "What can you do when you can't do that?",
    parts: ["frontDoor", "churchOrgan", "kettleLid"],
  },
} as const satisfies Record<string, Hard>

/** One at the end of each act. `half` is what changes when it's half gone. */
export const BOSSES = {
  usualChannels: {
    name: "The Harrow", act: 1, frees: "esperanza",
    looks: "Two kilometres long, with a ram forged out of the bows of forty others.",
    does: "Can't be caught before the third turn. Until it is, our first two acts each turn happen next turn, unless they're hits. Every second turn a Runner comes.",
    half: "It tears loose, and rams us the turn after.",
    asks: "What do you ask for first, when the first thing comes late?",
    parts: ["frontDoor", "letterbox", "captainsChair"],
  },
  capstan: {
    name: "The Capstan", act: 1, frees: "esperanza",
    looks: "One winch drum, as large as she is, with a press before it.",
    does: "Its chain hauls us in one length a turn, unless our hands hold it. With the last length its press shuts on us. What our hands squeeze on the chain tears at it.",
    half: "",
    asks: "How long can you hold?",
    parts: ["tinOpener", "frontDoor", "goodBoots"],
  },
  // They are brave in numbers: the last of the twelve hits for one (asked for so, 2026-12-23).
  muster: {
    name: "The Muster", act: 1, frees: "esperanza",
    looks: "Twelve small ships lying plate to plate, so that they come as one great one.",
    does: "Twelve small ships instead of one big one. Every turn four more come, however many are left. Each hits for as many as are loose.",
    half: "All twelve have come.",
    asks: "How many can you finish at once?",
    parts: ["looseOne", "bagOfBolts", "captainsChair"],
  },
  properDistance: {
    name: "The Winter Garden", act: 2, frees: "obuya",
    looks: "Three keels, forests behind glass, and a hedge of lances in front of it.",
    does: "Out of reach until its tether is hauled in, one length a turn for each hand on it. Every second turn a Lapwing comes.",
    half: "It backs off once, and there's another tether.",
    asks: "How many hands do you put on the tether, with holes in you?",
    parts: ["longNose", "dogLead", "niceGun"],
  },
  orchard: {
    name: "The Orchard", act: 2, frees: "obuya",
    looks: "One long bough of white spars, and under it green bulbs of glass, each the size of a house.",
    does: "A fruit ripens on it every turn. Pick it with a free hand, and we get blood, grip or a container. Leave it, and the ship gets stronger.",
    half: "All its fruit is ripe at once.",
    asks: "Which hand is free to pick, and what do you leave it?",
    parts: ["tinOpener", "dogLead", "teaUrn"],
  },
  glasshouse: {
    name: "The Glasshouse", act: 2, frees: "obuya",
    looks: "A dome of nine panes on one white keel, and behind the glass a garden, floor over floor.",
    does: "Its nine panes break one by one, each when it's hit hard enough in one turn. One that only cracks is whole again next turn. It throws planters, one more each turn, and you can throw them back.",
    half: "It goes on as before.",
    asks: "How do you share out the hits of one turn?",
    parts: ["bootScraper", "letterbox", "niceGun"],
  },
  // One of nine hundred is left in it, the Provost, and he runs from shutter to shutter (WORLD.md). Nobody says so, but it can be
  // seen: only two shutters are ever open, the next ones along open after them, and he goes round a hand.
  everythingInItsPlace: {
    name: "Absolute", act: 3, frees: null,
    looks: "A wall, forty kilometres long, and the warships beside it are specks. Of its ninety shutters hardly any are open.",
    does: "The two open shutters strike. Then the next ones open, but never one that a hand holds shut. Every second turn it brings another shutter round.",
    half: "Three shutters are open.",
    asks: "It has only so many rams. Which one do you hold?",
    parts: ["churchOrgan", "bigLoudOne", "dinnerGong"],
  },
  // Its hull makes its blow, and both are seen from the first turn on (asked for so, 2026-12-24).
  sentence: {
    name: "Sentence", act: 3, frees: null,
    looks: "A wall of twelve square blocks, six long and two high, without a window or a seam, that hangs over you and comes one step nearer each turn.",
    does: "It falls on you twice: on the fourth turn, and four turns after that, each time with a fifth of the hull it has left. The second time it breaks. As its hull goes down, blocks come loose that you can throw back.",
    half: "Half of its blocks are gone.",
    asks: "How far do you get before it falls, and how many hands do you keep back to guard?",
    parts: ["churchOrgan", "paperweight", "dinnerGong"],
  },
  // Every case is heard again (asked for so, 2026-12-23).
  appeal: {
    name: "Appeal", act: 3, frees: null,
    looks: "A pale wall with three tall niches in it, and in each stands a ship we broke long ago, whole again.",
    does: "The three ships that hurt you most in this run come back, one after the other, and hit harder than they did. Each has the blood it took on top of its hull, and gives half of it back when it breaks. Until Appeal is caught, none of them can be.",
    half: "One niche of the three is left.",
    asks: "What hurt us before, and can we hold one ship while we break another?",
    parts: ["churchOrgan", "bigLoudOne", "dinnerGong"],
  },
} as const satisfies Record<string, Boss>

export type ShipId = keyof typeof SHIPS
export type HardId = keyof typeof HARD
export type BossId = keyof typeof BOSSES
