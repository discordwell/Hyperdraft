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
  fightWon: ["Is that all of them? Oh, good.", "Has anybody got a cloth?", "They started it. We did say we were only passing."],

  partTaken: ["The new one's cold. It'll warm up.", "The new one's still ticking from the heat."],
  partGrown: ["It itches. That means it's taking.", "Who did that? It's quite good."],
  partFurther: ["Oh, that's what it's for."],
  armGrown: ["There's another one. Whose is it?", "Give it a minute. It's only just got here."],
  wreckEaten: ["It's mostly iron. We've been short of iron.", "Chew."],
  wreckStripped: ["It'll do for the delivery. It's about the right size."],
  overboard: ["There goes somebody's new pair of legs.", "That's one more letter to write."],
  partOverboard: ["It's all right. It's still going our way."],
  lastContainer: ["That's the last one. We'll keep that one."],

  lightOut: [
    "They've put one out. Or they've gone to bed. We'll say they've gone to bed.",
    "The quarter that went out was the one with the cinema.",
  ],
  lastLight: ["That was the last one. Keep going the same way."],
  sailing: [
    "Somebody's hungry.",
    "Left. No. Yes, left.",
    "We can't turn back. We haven't the mass. Who keeps asking?",
    "Whose sister was it who got married? We all remember going.",
    "Is anybody else too warm? It might be the engine.",
  ],
  quietWater: ["Everybody lie down. Not all on the same side.", "Somebody's got cramp. We're trying to find out who."],
  healed: ["That's better. Who had the good blanket?"],
  port: ["Wipe your hands. All of them.", "They've given us the small airlock again.", "Two of us have gone to be measured. One for a coat, one for a thumb."],
  bought: ["It's ours now. Somebody's already sitting on it."],
  lifeboat: ["They've sorted out who's first between themselves."],
  lifeboatRefused: ["No, we understand. We're a lot to look at."],
  graveyard: ["Don't take anything with a name on it. All right, take it, but say sorry."],
  /** The first to go home in a run is Wilf, whichever part it is. */
  wilfGoesHome: ["That's Wilf off. He's got his knees back. He can't stop looking at them."],
  goesHome: ["Take a blanket. You feel the cold more, on your own.", "Leave the lamp on in there for a bit."],

  // In a fight (client/fight/speak.ts).
  firstWound: ["Ow. Who was that?", "That's gone right in. Somebody get a hand on it."],
  wound: ["We'd only just mended that.", "It's the left side. It's the right. It's the wet one.", "There's sun coming in now."],
  woundHeld: ["Got it. Don't make us laugh.", "It's stopped. Keep your thumb there.", "Press. Harder. That's somebody's ear."],
  foeCaught: ["How do you do.", "Got you. Put that down.", "Hold still. It's embarrassing for everybody.", "There. Stop pushing."],
  foeLetGo: ["Off you go, then.", "We needed the hand.", "Stay there. We'll be back for you."],
  foeBroken: ["Was that it? Oh. That was it.", "We didn't mean to do it that hard.", "Sorry. It came off in our hand."],
  bigThrow: ["Whose was that?", "Did you see that? Did everybody see that?"],
  /** A big throw of a container. */
  boxThrown: ["Sign here.", "It did say fragile."],
  containerDropped: ["That was somebody's good arm."],
  noHandFree: ["Has anybody got a hand? Anybody?", "That's all our hands. What's that one doing?"],
  bloodLow: ["We can't feel the back.", "Could everybody lie down who isn't doing anything?", "Who's steering?"],
  /** The last ship, as it comes open down one side. Who it is, is told when it's over (`INSIDE` in seams.ts). */
  brokenOpen: ["There's somebody in there. Just the one, and he goes all the way along."],
} as const satisfies Record<string, readonly string[]>

type Moment = keyof typeof SHE_SAYS

/**
 * Hers in one act only, and there before the ones above. In the Cordon they are getting used to it, and still bicker. In
 * the Shadow the edges have gone: hardly a name, no quarrels, and nothing surprises them.
 */
export const SHE_SAYS_IN: Readonly<Record<2 | 3, Partial<Readonly<Record<Moment, readonly string[]>>>>> = {
  2: {
    fightBegins: ["We do this now, apparently.", "They've gone dark. They must have seen us."],
    fightWon: ["We're getting quicker at that. Don't write it down.", "The last one was still warm. We held it until it wasn't."],
    partTaken: ["It's got notches cut in it. We haven't asked.", "Put it where the spare lung was."],
    partGrown: ["That's new. Does it do anything?", "It's warm. Somebody's asleep on it already."],
    partFurther: ["It's been practising. We heard it at night."],
    wreckEaten: ["There was a lot of glass in that. We'll hear about it later.", "Something was growing in that. It was quite good."],
    wreckStripped: ["It's got a number on it. We've painted ours over the top."],
    overboard: ["That was a bicycle. Nobody's owned up to it."],
    partOverboard: ["We'd only just got used to that."],
    lightOut: ["We knew somebody in that one. Or somebody told us about them.", "We count them before bed. It doesn't help."],
    sailing: [
      "Ships have stopped calling. They switch everything off until we're past.",
      "Somebody's been humming since Tuesday. We've all got it now.",
      "Who's on watch? Oh. We all are.",
    ],
    quietWater: ["Something's moving. It's all right. It's us."],
    healed: ["It's closed up. You can see where, if you know."],
    port: ["They've taken the children indoors. One of them's come back out to look.", "They've charged us for two berths."],
    bought: ["They counted their fingers afterwards. We saw."],
    lifeboat: ["There's room. Everybody breathe in."],
    graveyard: ["We knew that one. She used to flash her lights at us."],
    goesHome: ["Write when you get there. We'll all read it."],

    foeCaught: ["Don't struggle. We did the whole Harrow last week."],
    foeBroken: ["It used to take us longer than that."],
    bigThrow: ["One of us must have played cricket."],
    wound: ["Not that side. That's the side we sleep on."],
  },
  3: {
    fightBegins: ["They've come out to meet us. That's nice of them.", "Say good morning. Say it quietly."],
    fightWon: ["There. That's quieter.", "We did try to be gentle. There's a lot of us to be gentle with."],
    partTaken: ["It was theirs this morning. It's settled in.", "We don't know what it does. It seems to know."],
    partGrown: ["We woke up and it was there. It was holding somebody's hand.", "That's a lot of thumbs now."],
    partFurther: ["It wanted to. We only held the lamp."],
    wreckEaten: ["That one was cold all the way through.", "We used to have a cook. We think we still do."],
    wreckStripped: ["Four walls and a door. Somebody will want that."],
    overboard: ["Somebody will find that and wonder."],
    partOverboard: ["That was one of ours, we think. It didn't say."],
    lightOut: ["We felt that one go.", "One more. We're nearly there. Leave a door open, if you can hear us."],
    sailing: [
      "We're hungry. It isn't anybody in particular.",
      "We had knees once. They were lower down.",
      "Left, we said, and we were already going.",
      "We can hear the city on the radio. It's mostly people counting blankets.",
      "We all dreamed about the same staircase last night.",
    ],
    quietWater: ["Shh. The left side's asleep.", "It's very quiet. That's all of us not saying anything."],
    healed: ["We can't find where it was."],
    port: ["We've left the teeth outside.", "Keep your hands in. No. Well, most of them."],
    bought: ["They left it in the airlock for us. They wouldn't come out."],
    lifeboat: ["They asked how many we are. One, we said. It was quicker."],
    graveyard: ["Mind where you put us down. Some of these are still warm."],
    goesHome: ["Take two hands. You'll only want the two."],

    foeCaught: ["You're shaking. We did, the first time.", "Come here. It's only hands."],
    foeBroken: ["We hardly leaned on it."],
    bigThrow: ["That used to take eleven of us."],
    wound: ["We all felt that. Nobody said ow."],
    woundHeld: ["It's shut. We don't know which of us did that."],
    bloodLow: ["If anybody's a person again, shout."],
  },
}

/** The Melk, the Bitaxi and the Court. All of it is translated, and none of them is joking. A foe's line comes before its shot. */
export const THEY_SAY = {
  aboutToFire: [
    "You were asked to stop.",
    "Brace.",
    "Stay what you are.",
    "We know there are people in you.",
    "Do not come any nearer.",
    "Stop moving and it will be quick.",
    "Which of you decides? Tell that one to stop.",
    "You could still be separate.",
    "After this one, go home.",
  ],
  /** Never on the first turn. */
  aboutToFireAgain: ["That was a warning. So is this.", "We are going to do it again."],
  /** Said as the turn begins, while there is time to put something there. */
  aboutToFireBig: ["This one is heavy. Turn away from it.", "Put something in front of it, if you have anything.", "We have been holding this one back."],
  /** Three shots or more in a turn: one word for each. */
  aboutToFireOften: ["Now. Now. Now."],
  /** It hit one of theirs, or nothing. */
  missed: ["That was not where it was sent.", "It was meant for you."],
  takesSomething: ["You were not holding it.", "You have more than you need."],
  caught: ["Let go.", "It has hold of us. Stay back.", "How many of you are holding?", "You are too warm. Let go."],
  breaking: ["We are coming apart.", "Tell them it was quick.", "We held as long as we were made to."],
  /** From the Cordon on. Nobody remarks on it. */
  shortHanded: [
    "There were forty of us here. There is one.",
    "I was not made for this place. He left.",
    "I have never worked one of these.",
    "I am alone in here.",
    "The others went to look at the lights.",
    "Wait. I have to do the other side as well.",
    "Nobody has come to relieve me.",
  ],
  bumboat: ["Let it come. We have room.", "Nobody was using it."],
  privateer: ["It is not our war. Hold still.", "You are not empty yet. We can wait."],
  /** The last ship, before it breaks open: one line for each shutter that fires. All one voice. */
  departments: [
    "This is the first rank. Turn round.",
    "The second rank is here too. We are all here.",
    "The third rank asks you to be quiet.",
    "The fourth rank was delayed. It is here now.",
    "The fifth rank is coming.",
    "The sixth rank will not answer.",
  ],
  /** And after. */
  provost: ["It is only me.", "There were nine hundred of us.", "I can be in one more."],
} as const satisfies Record<string, readonly string[]>
