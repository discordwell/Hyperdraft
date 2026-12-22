// What is said in a fight and on the chart, by the moment. One line at a time, never the same one twice in a run while
// another is left, and most moments pass without any. Her lines first, then the foes'.

/** Hers. */
export const SHE_SAYS = {
  fightBegins: [
    "Here they come. Look friendly.",
    "Good morning. We're only passing through.",
  ],
  /** Only while Wilf is aboard: until somebody has gone home, and after he is back. */
  wilfFightBegins: ["Wilf wants to know if it's too late to say we're lost."],
  wilfSailing: ["Wilf says his knees hurt. We've told him."],
  firstWound: ["Ow. Who was that?", "That's gone right in. Somebody get a hand on it."],
  wound: ["We'd only just mended that.", "It's the port side. It's starboard. It's the wet one."],
  woundHeld: ["Got it. Don't make us laugh.", "It's stopped. Keep your thumb there."],
  foeCaught: ["How do you do.", "Got you. Mind your guns.", "Hold still. It's embarrassing for everybody."],
  foeLetGo: ["Off you go, then.", "We needed the hand.", "Stay there. We'll be back for you."],
  foeBroken: ["Was that it? Oh. That was it.", "We didn't mean to do it that hard."],
  bigThrow: ["Sign here.", "Whose was that?", "Did you see that? Did everybody see that?"],
  containerDropped: ["That was somebody's wardrobe."],
  noHandFree: ["Has anybody got a hand? Anybody?", "That's all of them. What's that one doing?"],
  bloodLow: ["We can't feel the back.", "Could everybody lie down who isn't doing anything?", "Who's steering?"],
  fightWon: ["Is that all of them? Oh, good.", "Has anybody got a cloth?", "They started it. Very nicely, but they did."],

  partTaken: ["It's cold. It'll warm up.", "It still says No Smoking on it."],
  partGrown: ["It itches. That means it's taking.", "Who did that? It's quite good."],
  partFurther: ["Oh, that's what it's for."],
  armGrown: ["There's another one. Whose is it?", "Give it a minute. It's only just got here."],
  wreckEaten: ["It's mostly iron. There's some soup.", "Chew."],
  wreckStripped: ["It'll do for the delivery. It's about the right size."],
  overboard: ["There goes somebody's furniture.", "That's one more letter to write."],
  lastContainer: ["That's the last one. We'll keep that one."],

  lightOut: [
    "They've put one out. Or they've gone to bed. We'll say they've gone to bed.",
    "That was the one with the cinema.",
  ],
  lastLight: ["That was the last one. Keep going the same way."],
  sailing: [
    "Somebody's hungry.",
    "Left. No. Yes, left.",
    "We could still turn back. Who said that?",
    "Whose sister was it who got married? We all remember going.",
    "Can anybody else smell toast? It might be the engine.",
  ],
  quietWater: ["Everybody lie down. Not all on the same side.", "Somebody's got cramp. We're trying to find out who."],
  port: ["Wipe your hands. All of them.", "They've put out the small gangplank again."],
  lifeboat: ["They've sorted out who's first between themselves."],
  lifeboatRefused: ["No, we understand. We're a lot to look at."],
  graveyard: ["Don't take anything with a name on it. All right, take it, but say sorry."],
  /** The first to go home in a run is Wilf, whichever part it is. */
  wilfGoesHome: ["That's Wilf off. He's got his knees back. He can't stop looking at them."],
  goesHome: ["Take a coat. You feel the cold more, on your own.", "Leave the lamp on in there for a bit."],
} as const satisfies Record<string, readonly string[]>

/** The Orders', and their hangers-on. A foe's line comes before its shot. */
export const THEY_SAY = {
  aboutToFire: [
    "We're so sorry about this.",
    "Brace, please.",
    "With the greatest respect.",
    "Is this a bad time?",
    "Which side would you prefer?",
    "That was a warning. So is this.",
  ],
  aboutToFireBig: ["We do apologise for the size of this one.", "You may want to put something in front of that."],
  /** One word for each shot. */
  aboutToFireOften: ["Sorry. Sorry. Sorry."],
  missed: ["That was our fault entirely."],
  takesSomething: ["You'll get a receipt."],
  caught: ["Would you mind putting us down?", "This will all have to be written up."],
  breaking: ["No, please. We'll see ourselves out.", "Thank you for having us."],
  /** From the Ring on. Nobody remarks on it. */
  shortHanded: ["Do forgive the wait. We're a little short of people.", "The gunner's gone ashore. I'm the cook.", "Is it this one? It's this one."],
  bumboat: ["Saucepans! No? Saucepans?"],
  privateer: ["It's not personal. It's so much a ton."],
  /** The last ship, before it breaks open: one line for each station that fires. All one voice. */
  departments: [
    "Gunnery sends its compliments.",
    "Damage Control regrets the noise.",
    "The Galley would like its door back.",
    "Signals is out of breath. One moment.",
    "Stores is on the stairs.",
    "The Band will not be playing this evening.",
  ],
  /** And after. */
  provost: ["It's only me again.", "I'm sorry. This one sticks.", "I had people for this."],
} as const satisfies Record<string, readonly string[]>
