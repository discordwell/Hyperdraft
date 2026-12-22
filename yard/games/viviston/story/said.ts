// What is said in a fight and on the chart, by the moment. One line at a time, never the same one twice in a run while
// another is left, and most moments pass without any. Her lines first, then the foes'.

/** Hers, in any act. */
export const SHE_SAYS = {
  // Between fights (client/say.ts).
  fightBegins: [
    "Here they come. Look friendly.",
    "Good morning. We're only passing through.",
  ],
  /** Only while Wilf is aboard: until somebody has gone home, and after he is back. */
  wilfFightBegins: ["Wilf wants to know if it's too late to say we're lost."],
  wilfSailing: ["Wilf says his knees hurt. We've told him."],
  fightWon: ["Is that all of them? Oh, good.", "Has anybody got a cloth?", "They started it. Very nicely, but they did."],

  partTaken: ["The new one's cold. It'll warm up.", "The new one still says No Smoking on it."],
  partGrown: ["It itches. That means it's taking.", "Who did that? It's quite good."],
  partFurther: ["Oh, that's what it's for."],
  armGrown: ["There's another one. Whose is it?", "Give it a minute. It's only just got here."],
  wreckEaten: ["The wreck's mostly iron. There's some soup.", "Chew."],
  wreckStripped: ["It'll do for the delivery. It's about the right size."],
  overboard: ["There goes somebody's furniture.", "That's one more letter to write."],
  partOverboard: ["It's all right. It floats."],
  lastContainer: ["That's the last one. We'll keep that one."],

  lightOut: [
    "They've put one out. Or they've gone to bed. We'll say they've gone to bed.",
    "The light that went out was the one with the cinema.",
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
  healed: ["That's better. Who had the good blanket?"],
  port: ["Wipe your hands. All of them.", "They've put out the small gangplank again."],
  bought: ["We kept the receipt. Somebody's sitting on it."],
  lifeboat: ["They've sorted out who's first between themselves."],
  lifeboatRefused: ["No, we understand. We're a lot to look at."],
  graveyard: ["Don't take anything with a name on it. All right, take it, but say sorry."],
  /** The first to go home in a run is Wilf, whichever part it is. */
  wilfGoesHome: ["That's Wilf off. He's got his knees back. He can't stop looking at them."],
  goesHome: ["Take a coat. You feel the cold more, on your own.", "Leave the lamp on in there for a bit."],

  // In a fight (client/fight/speak.ts).
  firstWound: ["Ow. Who was that?", "That's gone right in. Somebody get a hand on it."],
  wound: ["We'd only just mended that.", "It's the port side. It's starboard. It's the wet one.", "There's a draught now."],
  woundHeld: ["Got it. Don't make us laugh.", "It's stopped. Keep your thumb there.", "Press. Harder. That's somebody's ear."],
  foeCaught: ["How do you do.", "Got you. Mind your guns.", "Hold still. It's embarrassing for everybody.", "There. Sit down."],
  foeLetGo: ["Off you go, then.", "We needed the hand.", "Stay there. We'll be back for you."],
  foeBroken: ["Was that it? Oh. That was it.", "We didn't mean to do it that hard.", "Sorry! It came off in our hand."],
  bigThrow: ["Whose was that?", "Did you see that? Did everybody see that?"],
  /** A big throw of a container. */
  boxThrown: ["Sign here.", "It did say fragile."],
  containerDropped: ["That was somebody's wardrobe."],
  noHandFree: ["Has anybody got a hand? Anybody?", "That's all our hands. What's that one doing?"],
  bloodLow: ["We can't feel the back.", "Could everybody lie down who isn't doing anything?", "Who's steering?"],
  /** The last ship, as it comes open down one side. Who it is, is told when it's over (`INSIDE` in seams.ts). */
  brokenOpen: ["There's somebody running about in there. Just the one."],
} as const satisfies Record<string, readonly string[]>

type Moment = keyof typeof SHE_SAYS

/**
 * Hers in one act only, and there before the ones above. In the Ring they are getting used to it, and still bicker. In
 * the Roads the edges have gone: hardly a name, no quarrels, and nothing surprises them.
 */
export const SHE_SAYS_IN: Readonly<Record<2 | 3, Partial<Readonly<Record<Moment, readonly string[]>>>>> = {
  2: {
    fightBegins: ["We do this now, apparently.", "They've gone quiet. They must have seen us."],
    fightWon: ["We're getting quicker at that. Don't write it down.", "That one said sorry as well."],
    partTaken: ["It's got somebody's initials in it.", "Put it where the piano was."],
    partGrown: ["That's new. Does it do anything?", "It's warm. Somebody's asleep on it already."],
    partFurther: ["It's been practising. We heard it at night."],
    wreckEaten: ["There was a bell in that. We'll hear about it later.", "Leave the bolts. Somebody always bites a bolt."],
    wreckStripped: ["It's got a number on it. We've painted ours over the top."],
    overboard: ["That was a bicycle. Nobody's owned up to it."],
    partOverboard: ["We'd only just got used to that."],
    lightOut: ["We knew somebody in that one. Or somebody told us about them.", "We count them before bed. It doesn't help."],
    sailing: [
      "Ships have stopped waving. They look at us and go round.",
      "Somebody's been humming since Tuesday. We've all got it now.",
      "Who's on watch? Oh. We all are.",
    ],
    quietWater: ["Something's moving. It's all right. It's us."],
    healed: ["It's closed up. You can see where, if you know."],
    port: ["They've taken the children indoors. One of them's come back out to look.", "They've charged us for two berths."],
    bought: ["They counted their fingers afterwards. We saw."],
    lifeboat: ["There's room. Everybody breathe in."],
    graveyard: ["We knew that one. She used to hoot at us."],
    goesHome: ["Write when you get there. We'll all read it."],

    foeCaught: ["Don't struggle. We did a whole gate last week."],
    foeBroken: ["It used to take us longer than that."],
    bigThrow: ["One of us must have played cricket."],
    wound: ["Not that side. That's the side we sleep on."],
  },
  3: {
    fightBegins: ["They've come out to meet us. That's nice of them.", "Say good morning. Say it quietly."],
    fightWon: ["There. That's quieter.", "We did try to be gentle. There's a lot of us to be gentle with."],
    partTaken: ["It was theirs this morning. It's settled in.", "We don't know what it does. It seems to know."],
    partGrown: ["We woke up and it was there. It was holding a cup.", "That's a lot of thumbs now."],
    partFurther: ["It wanted to. We only held the lamp."],
    wreckEaten: ["That one tasted of polish.", "We used to have a cook. We think we still do."],
    wreckStripped: ["Four walls and a door. Somebody will want that."],
    overboard: ["Somebody will find that and wonder."],
    partOverboard: ["That was one of ours, we think. It didn't say."],
    lightOut: ["We felt that one go.", "One more. We're nearly there. Put the kettle on, if you can hear us."],
    sailing: [
      "We're hungry. It isn't anybody in particular.",
      "We had knees once. They were lower down.",
      "Left, we said, and we were already going.",
      "We can hear the city from here. It's mostly cups.",
      "We all dreamed about the same staircase last night.",
    ],
    quietWater: ["Shh. The left side's asleep.", "It's very quiet. That's all of us not saying anything."],
    healed: ["We can't find where it was."],
    port: ["We've left the teeth outside.", "Keep your hands in. No. Well, most of them."],
    bought: ["They left it on the quay for us. They wouldn't come out."],
    lifeboat: ["They asked how many we are. One, we said. It was quicker."],
    graveyard: ["Mind where you put us down. Some of these are still tidy."],
    goesHome: ["Take two hands. You'll only want the two."],

    foeCaught: ["You're shaking. We did, the first time.", "Come here. It's only hands."],
    foeBroken: ["We hardly leaned on it."],
    bigThrow: ["That used to take eleven of us."],
    wound: ["We all felt that. Nobody said ow."],
    woundHeld: ["It's shut. We don't know which of us did that."],
    bloodLow: ["If anybody's a person again, shout."],
  },
}

/** The Orders', and their hangers-on. A foe's line comes before its shot. */
export const THEY_SAY = {
  aboutToFire: [
    "We're so sorry about this.",
    "Brace, please.",
    "With the greatest respect.",
    "Is this a bad time?",
    "Which side would you prefer?",
    "This won't take a moment.",
    "If you'd just hold still.",
    "You've been very patient.",
    "After this one we'll stop for tea.",
  ],
  /** Never on the first turn. */
  aboutToFireAgain: ["That was a warning. So is this.", "Us again, I'm afraid."],
  /** Said as the turn begins, while there is time to put something there. */
  aboutToFireBig: ["We do apologise for the size of this one.", "You may want to put something in front of that.", "This is the good one. We've been saving it."],
  /** Three shots or more in a turn: one word for each. */
  aboutToFireOften: ["Sorry. Sorry. Sorry."],
  /** It hit one of theirs, or nothing. */
  missed: ["That was our fault entirely.", "Could we have that one again?"],
  takesSomething: ["You'll get a receipt.", "It'll be in the office, if you want it."],
  caught: ["Would you mind putting us down?", "This will all have to be written up.", "We're expected back at six.", "Careful. It's only just been painted."],
  breaking: ["No, please. We'll see ourselves out.", "Thank you for having us.", "It's quite all right. It was due for scrap."],
  /** From the Ring on. Nobody remarks on it. */
  shortHanded: [
    "Do forgive the wait. We're a little short of people.",
    "The gunner's gone ashore. I'm the cook.",
    "Is it this one? It's this one.",
    "I'm on my own today.",
    "There used to be forty of us on this gun.",
    "Would you hold on? I have to do the other side.",
    "Bear with me. I've only read the manual.",
  ],
  bumboat: ["Saucepans! No? Saucepans?", "One careful owner!"],
  privateer: ["It's not personal. It's so much a ton.", "Nothing against you. We've a boat to pay off."],
  /** The last ship, before it breaks open: one line for each station that fires. All one voice. */
  departments: [
    "Gunnery again. The compliments still stand.",
    "Damage Control regrets the noise.",
    "The Galley would like its door back.",
    "Signals is out of breath. One moment.",
    "Stores is on the stairs.",
    "The Band will not be playing this evening.",
  ],
  /** And after. */
  provost: ["It's only me again.", "I'm sorry. This one sticks.", "I had people for this."],
} as const satisfies Record<string, readonly string[]>
