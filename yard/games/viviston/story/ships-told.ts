// What is told of the ships of ships.ts to whoever paints them or writes their rules. A player reads the rule and none of this (asked for so,
// 2026-12-23), so the game does not take it along (measured 2026-12-24: 3 KB of what comes before the first page). `looks` is what is seen,
// one short sentence, for whoever paints it, and `does` what the ship does, in the words of its rule (content/foes/). `asks` is the question
// it puts to a ship that fights with her hands. Why it fights that way is in REASONS.md.

import type { BossId, HardId, ShipId } from "./ships.ts"

type Told = { readonly looks: string; readonly does: string; readonly asks: string }

export const SHIPS_TOLD = {
  // The Approach: the Melk, clan by clan.
  picket: {
    looks: "A fork: two thick prongs and four engines.",
    does: "Strikes every other turn.",
    asks: "The plain one. Is a hand free on the turn it matters?",
  },
  grinder: {
    looks: "One great saw wheel standing upright, with a small hull behind it.",
    does: "Grinds at the same bay every turn, deeper each time. Caught, it stops, and starts again somewhere else.",
    asks: "Do you stop it, or put something there and let it grind?",
  },
  bailiff: {
    looks: "A fat drum with a hook out in front on a chain.",
    does: "Takes the container, wreck or missile we've held longest, and leaves with it a turn later, unless it's caught or broken by then. With none in our hands, it strikes.",
    asks: "What takes a thing out of your hand?",
  },
  tagalong: {
    looks: "A club: one thick missile, and the little ship is only its handle.",
    does: "Out of reach until the other ship with the most hull is caught, and again if that one comes loose, unless a hand is holding the Lurker.",
    asks: "What hides behind another?",
  },
  bumboat: {
    looks: "A wide V one can see through.",
    does: "Keeps the containers, wrecks and missiles we throw at anybody else, until it's caught. It never strikes.",
    asks: "What isn't worth killing?",
  },
  wrecker: {
    looks: "A short stubby wrecking crane with a ball on a chain, and the ball grows.",
    does: "Takes a loose wreck instead of striking. Each one makes its blow larger.",
    asks: "Which wreck do you want enough to hold now?",
  },
  limpet: {
    looks: "A short pipe with teeth round its open end.",
    does: "Sticks to our strongest hand until other hands catch it.",
    asks: "Is one hand worth another?",
  },
  fireship: {
    looks: "A fat ribbed barrel, its seams open.",
    does: "Goes off after three turns, caught or not, and harder each turn. Thrown at a ship, it goes off there. Hands on it lose more grip.",
    asks: "How long do you hold a thing that hurts to hold?",
  },

  // The Cordon: the Melk in Bitaxi pay, and a few Bitaxi.
  boom: {
    looks: "Two stubby tugs and one long toothed line hanging between them.",
    does: "Mends at once, unless the other one is hurt in the same turn.",
    asks: "Can you be in two places?",
  },
  bosun: {
    looks: "A round belly on two long legs, and one long tail.",
    does: "Doesn't strike. Unless it's caught, everybody else strikes twice.",
    asks: "Do you go for the one that isn't striking?",
  },
  cutter: {
    looks: "An open pair of shears, all curve.",
    does: "Cuts the strongest hand that's holding: it lets go, and is no use next turn.",
    asks: "Which hand can you spare?",
  },
  greaser: {
    looks: "A thin new moon.",
    does: "Slides out of our hands as the turn ends. Squeezing does half; a throw or a hit does all.",
    asks: "What can't be held?",
  },
  kettle: {
    looks: "One long lance with its spars laid back.",
    does: "Until it's caught, its blow is twice as large every turn.",
    asks: "Can you catch what takes more than your first hands?",
  },
  loft: {
    looks: "A long keel with launch racks on both sides, half of them empty.",
    does: "Lets out a Hound each turn until it's caught. Broken, it lets out three at once.",
    asks: "What gets worse if you hurry?",
  },
  bouncer: {
    looks: "A block, higher than long, plate on plate on plate.",
    does: "A small hurt hardly scratches it, caught or not.",
    asks: "What do we have that is large enough?",
  },
  tick: {
    looks: "A long thin beak on a round belly, and the belly fills.",
    does: "Mends by as much as our open wounds bleed, caught or not.",
    asks: "Will you spend hands on yourself to hurt it?",
  },
  pressBoat: {
    looks: "One long boom, bent once, with an open grab at its end: two flat jaws, never a loop, never fingers.",
    does: "Takes our strongest hand and strikes with its grip as well. Caught, it gives it back.",
    asks: "What do you do about your own hand?",
  },

  // The Siege: the Court, between the city and its light, and the Melk who stayed for the loot.
  monitor: {
    looks: "One perfect square, thin as a sheet from the side.",
    does: "Shades the city: every third turn a light goes out, caught or not.",
    asks: "Whose trouble is it?",
  },
  oyster: {
    looks: "A cube, and when it opens, two halves with a gap as wide as a hand.",
    does: "Shut, it can't be hurt. It opens to strike, and stays open while there's a hand on it.",
    asks: "Do you wait for it, or leave a hand there?",
  },
  relief: {
    looks: "A block with an exact square hole through it. When another breaks, the hole fills.",
    does: "Waits. When another ship breaks, it does that one's job from then on, and takes the wreck, unless it's caught. Broken, it drops the lot.",
    asks: "What order do you do them in?",
  },
  hospital: {
    looks: "A plain ring, with threads out of it to all the others.",
    does: "Mends the others every turn, unless it's caught. Our hands don't hurt it, and we needn't break it.",
    asks: "What would you hold and not hurt?",
  },
  blockship: {
    looks: "A flat wall with no front and no back.",
    does: "While it's there, no hand can grab another ship. It takes three hands at once to haul it away, or we can leave it.",
    asks: "Do you shift it or work round it?",
  },
  ram: {
    looks: "One hammer head, from the front.",
    does: "Strikes every third turn, very hard, unless it's caught on that very turn.",
    asks: "What are you saving, if not for this?",
  },
  duellist: {
    looks: "A long level lance through a square plate.",
    does: "Lets one hand near it a turn, to take hold or to throw, caught or not. Once only Champions are left, they leave a turn later.",
    asks: "How much can one hand do?",
  },
  lighter: {
    looks: "An open tub between two jaws, with your containers in it.",
    does: "Lifts a container off us every turn. Broken, it drops the lot.",
    asks: "Do you use them before it takes them?",
  },
} as const satisfies Record<ShipId, Told>

/** The ships with a prisoner. */
export const HARD_TOLD = {
  seenAndNotHeard: {
    looks: "A lump of shut plates, and the tips of blades in the cracks.",
    does: "We can't tell where it will strike until a hand takes hold of it that turn. Every hand on it makes its blows larger. It strikes even when it's caught.",
    asks: "What is it worth to know?",
  },
  ifEveryoneDidThat: {
    looks: "One hull with three different tools on it, a sling, a press and a scoop, spread like the blades of a knife.",
    does: "Does back what we did most last turn: throws, squeezes, or takes a container. Every turn running that it's the same, it throws or takes one more.",
    asks: "What would you mind least having done to you?",
  },
  handsToYourself: {
    looks: "A burr: saws of every size all round.",
    does: "Hands on it when the turn ends come away with a wound each, unless it's caught. Each time, the wounds are larger.",
    asks: "Can you fight without holding on?",
  },
  knowYourStation: {
    looks: "Five of the same ship in a row, each a head taller than the last.",
    does: "Can't be hurt while a smaller one stands. Each time one of them breaks, it strikes harder.",
    asks: "Can you do small things first?",
  },
  thankYouForWaiting: {
    looks: "A comb: one long bar with a row of pegs, and some of them are up.",
    does: "Strikes once, and once more for each act of ours in a turn after the first two. Every two turns that's one fewer.",
    asks: "What gets worse if you hurry?",
  },
  leastSaid: {
    looks: "A great soft fan, blurred at the edge: a thousand loose blades.",
    does: "No throw, no hit and no hand's grip hurts it by more than a little, and every turn that's less.",
    asks: "What have you got that's small?",
  },
  lightsOutAtNine: {
    looks: "A half circle of rail, and one block running to and fro on it.",
    does: "Puts the two hands that have held on longest to sleep, for as many turns as they held.",
    asks: "When do you change hands?",
  },
  wipeYourFeet: {
    looks: "A straight line from one edge of the sky to the other, with a small block in the middle.",
    does: "Every second turn it passes over us: every hand lets go, and our containers go back. Each hand that did makes its next blow larger.",
    asks: "What can you finish in two turns?",
  },
  weDontDoThatHere: {
    looks: "Two pillars and a slab between them, up or down.",
    does: "Forbids one act each turn, in this order: throwing, taking hold of it, squeezing it.",
    asks: "What can you do when you can't do that?",
  },
  // Its hull makes its blow, and both are seen from the first turn on (asked for so, 2026-12-24).
  sentence: {
    looks: "A ceiling: twelve blocks, edge to edge, and they are lower every turn.",
    does: "It falls on you twice: on the third turn, and three turns after that, each time with a fifth of the hull it has left. The second time it breaks. As its hull goes down, blocks come loose that you can throw back.",
    asks: "How far do you get before it falls, and how many hands do you keep back to guard?",
  },
} as const satisfies Record<HardId, Told>

/** One at the end of each act. `half` is what changes when it's half gone. */
export const BOSSES_TOLD = {
  usualChannels: {
    looks: "A long wedge with a jagged front edge, like a broken comb.",
    does: "Can't be caught before the third turn. Until it is, our first two acts each turn happen next turn, unless they're hits. Every second turn a Runner comes.",
    half: "It tears loose, and rams us the turn after.",
    asks: "What do you ask for first, when the first thing comes late?",
  },
  capstan: {
    looks: "One enormous drum on its side, a chain out of it, and in front of it two jaws.",
    does: "Its chain hauls us in one length a turn, unless our hands hold it. With the last length its press shuts on us. What our hands squeeze on the chain tears at it.",
    half: "",
    asks: "How long can you hold?",
  },
  // They are brave in numbers: the last of the twelve hits for one (asked for so, 2026-12-23).
  muster: {
    looks: "A shoal: twelve darts, plate to plate, that come apart.",
    does: "Twelve small ships instead of one big one. Every turn three more come, however many are left. Each hits for as many as are loose.",
    half: "All twelve have come.",
    asks: "How many can you finish at once?",
  },
  properDistance: {
    looks: "A tall bird standing far off: long legs, a clear round body full of trees, a long neck laid back, and the neck is a lance.",
    does: "Out of reach until its tether is hauled in, one length a turn for each hand on it. Every second turn a Lapwing comes.",
    half: "It backs off once, and there's another tether.",
    asks: "How many hands do you put on the tether, with holes in you?",
  },
  orchard: {
    looks: "A mile of overhead rail with a row of cargo hooks under it, and a load on every hook: containers, tanks, engines, never anybody.",
    does: "One more load comes up its line every turn. Take it off its hook with a free hand, and we get blood, grip or a container. Leave it, and the ship gets stronger.",
    half: "Everything on its hooks is at the top at once.",
    asks: "Which hand is free for its hooks, and what do you leave it?",
  },
  glasshouse: {
    looks: "A wall of nine different shields, three by three.",
    does: "Its nine plates break one by one, each when it's hit hard enough in one turn. One that only bends is whole again next turn. It throws lumps of iron, one more each turn, and you can throw them back.",
    half: "It goes on as before.",
    asks: "How do you share out the hits of one turn?",
  },
  // One of nine hundred is left in it, the Provost, and he runs from shutter to shutter (WORLD.md). Nobody says so, but it can be
  // seen: only a few shutters are ever open, the next ones along open after them, and he goes round a hand.
  everythingInItsPlace: {
    looks: "A wall, forty kilometres long, and the warships beside it are specks. Of its ninety shutters hardly any are open.",
    does: "The open shutters strike. Then the next ones open, more of them every third turn, but never one that a hand or Swarmers hold shut. One that breaks is made up for by another.",
    half: "It goes on as before.",
    asks: "It has only so many rams. Which one do you hold?",
  },
  // Every case is heard again (asked for so, 2026-12-23).
  appeal: {
    looks: "A pale wall with three tall niches in it, and in each stands a ship we broke long ago, whole again.",
    does: "The three ships that hurt you most in this run come back, one at a time, with more hull than they had. Each gives back half the blood it took when it breaks. Until Appeal is caught, none of them can be, and they hit harder by the grip it still takes.",
    half: "One niche of the three is left.",
    asks: "What hurt us before, and can we hold one ship while we break another?",
  },
  // Shipkhan Talok. The Mocker in act 1 is his pupil (asked for so, 2026-12-26).
  talok: {
    looks: "A long, low, dark red ship with nothing sticking out of it. It is no larger than you are, and a Maul and a Looter fly beside it.",
    does: "He is ready for what you did most last turn: throwing, holding ships, or guarding yourself. If you do something else most, his ship is hurt twice as much. Every third turn he calls a Raider. As his ship breaks, all the others turn and run.",
    half: "He says one thing: \"There you are.\"",
    asks: "What does he expect of us now, and what else can we do?",
  },
} as const satisfies Record<BossId, Told & { readonly half: string }>
