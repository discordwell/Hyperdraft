// Who says what, and when: Gloria on the loudspeaker, the crew, and the people at the stops. The lines are the bible's
// (docs/yard/broadside/world/bible.md, sections 3 and 4). `when` is a moment that story/moments.ts sees; a line is said
// once in a run, and the rarest moment is the one that is talked about. `act`: only on that road.

export type Voice = "gloria" | "pell" | "moose" | "jo" | "sal" | "hitch" | "dunn" | "wes";
export type Line = { readonly who: Voice; readonly when: string; readonly act?: number; readonly says: string };

export const VOICE_NAMES: Readonly<Record<Voice, string>> = { gloria: "Gloria", pell: "Mr. Pell", moose: "Moose", jo: "Jo", sal: "Sal", hitch: "Hitchhiker", dunn: "Officer Dunn", wes: "Wes" };

/**
 * How seldom a moment comes, 1 to 3. Gloria breaks into a fight for a 2 or a 3 and keeps the rest for its end; a second
 * bubble from the crew in one fight needs a 3. A moment that is not here is a 1.
 */
export const RARE: Readonly<Record<string, number>> = {
  crashParked: 3, others: 2, edge: 2, shove: 2, around: 2, red: 2, silentWin: 3, quick: 2, clean: 2, long: 3, quarter: 3, behind: 2, both: 2, three: 2, best: 3, crash: 2, noCard: 2, ticket: 2, testDone: 2, front: 2,
  half: 2, two: 3, miss: 2, rammed: 2, between: 2, firstHonk: 3, biggest: 2, skid: 2, idle: 2, left: 2, "with:tailgater": 2, "with:sunday": 2,
  ticketThree: 3, garageThird: 2, garageWreck: 2, garageAfterBus: 3, garageTicket: 2, stationLow: 2, stationAgain: 2, boughtLast: 3, choiceLow: 2, choiceAfterBoss: 3, choiceCoast: 2, seenLow: 2, loudFight: 2, roadTwo: 3,
  "won:bossOne": 3, "won:bossTwo": 3, "begins:bossOne": 3, boss: 3, afterBossOne: 3, afterBossTwo: 3, veryFast: 3,
};

/** Four lines are said in every run, at their place, and never swapped out: they carry the story. */
export const ALWAYS = {
  opening: { who: "pell", when: "opening", says: "Good morning. Whatever you do, don't touch the horn." },
  failed: { who: "gloria", when: "failed", says: "Good morning, darling. You've failed. Do carry on." },
  license: { who: "pell", when: "license", says: "That's Gloria. She's the examiner. She's got the only license there is." },
  traffic: { who: "jo", when: "traffic", says: "They're not mad at you. They've been in traffic for forty years." },
} as const satisfies Record<string, Line>;

/** Said as a boss comes on, by whoever is driving it. */
export const BOSS_LINES: Readonly<Record<string, { readonly who: string; readonly says: string }>> = {
  bossOne: { who: "The bus driver", says: "Sorry! Gloria says if I stop you, they get to go to the beach!" },
  bossTwo: { who: "The father", says: "Sorry about this! Gloria says if you don't get past us, we get a sea view!" },
};

/** The last fight, in order: each waits for the share of her hull that is left. */
export const LAST_FIGHT = {
  begins: "This is my road, darling. I don't know what you're doing on it.",
  scratched: "You've scratched it. Nobody has ever scratched it.",
  twice: "Who taught you that? It wasn't Mr. Pell.",
  left: [
    [0.75, "That's two scratches. I'm failing you twice."],
    [0.5, "You've failed. Give me a minute and I'll think of why."],
    [0.36, "You didn't signal. No, you did. I saw you."],
    [0.22, "That was good. I don't know what I say when it's good."],
    [0.12, "I haven't got a reason. I just like it out here by myself."],
  ],
} as const;

const said = (who: Voice, act: number | null, rows: readonly (readonly [string, string])[]): Line[] => rows.map(([when, says]) => ({ who, when, says, ...(act === null ? {} : { act }) }));

export const LINES: readonly Line[] = [
  // Gloria. On the side streets you really did do something.
  ...said("gloria", 1, [
    ["crash", "You drove into somebody. That was a person, darling."],
    ["crashParked", "That ship was parked."],
    ["slow", "You can't crawl down the middle of the street. People live here."],
    ["three", "You honked at three people at once. One would have been rude."],
    ["silentWin", "You never honked once. How is anybody supposed to know you're there?"],
    ["edge", "You're too close, darling. Is that egg?"],
    ["quick", "You finished before I had my gloves on. I didn't see it, so I can't count it."],
    ["long", "I've done all ten nails and you haven't finished."],
    ["noCard", "You left something in the road back there. I've picked it up, and I'm failing you for littering."],
    ["bought", "You went shopping in the middle of your driving test."],
    ["quarter", "You're smoking, darling."],
    ["clean", "There isn't a scratch on you. What did you do?"],
    ["fast", "That was much too fast for a street with houses on it."],
    ["around", "Are you lost, darling? You only had to say."],
    ["others", "Those two hit each other because of you. I'm failing all three of you."],
    ["ticket", "A ticket? During the test?"],
    ["hard", "There was an easy way around. Didn't you see it?"],
    ["repaired", "You can't get it fixed now. We're in the middle."],
    ["behind", "Somebody drove into the back of you. That's what the mirrors are for."],
    ["shove", "You can't push people out of the way, darling. You need a license for that."],
    ["both", "You honked at both sides of the street. Some of those people were asleep."],
    ["red", "That light was red, darling."],
    ["testDone", "That was very neat. I'd already written down that it wasn't."],
    ["won:bossOne", "I thought nobody would honk at a school bus. That's why I put it there."],
  ]),
  // On the freeway you did, and there was nothing wrong with it.
  ...said("gloria", 2, [
    ["crash", "You hit that man and you didn't even wave."],
    ["slow", "Everybody had to go around you. I watched them do it."],
    ["three", "I was on the phone. Was that you honking?"],
    ["silentWin", "You were very quiet back there. I don't trust it."],
    ["edge", "Nobody drives next to me. I thought everybody knew that."],
    ["quick", "That was quick. It's not a race, darling."],
    ["long", "I've been home for lunch. Are you still doing this?"],
    ["noCard", "You left this in the road. It looks very good on me."],
    ["bought", "You stopped for snacks and didn't ask if I wanted any."],
    ["threwOut", "I had somebody look through your trash. You're throwing out the wrong things."],
    ["quarter", "Is that yours, darling? And that?"],
    ["clean", "That was perfect. I can't stand it."],
    ["fast", "You were going almost as fast as I do. I didn't care for it."],
    ["around", "Everybody else is going that way, darling."],
    ["others", "You didn't touch them, I know. You were nearby, and that's enough for me."],
    ["ticket", "You let Officer Dunn catch you. Nobody gets caught by Officer Dunn."],
    ["rich", "I can hear your money rattling from here. It's very distracting."],
    ["hard", "You could have gone around them. I always do."],
    ["repaired", "Sal looked at your ship before she looked at mine."],
    ["behind", "I know he ran into you. You were in his way."],
    ["shove", "You pushed him into my lane. They're all my lane."],
    ["heavy", "You're carrying far too much. I don't know what's in there, and neither do you."],
    ["veryFast", "I've seen the photo from the speed camera. Oh, darling."],
    ["testDone", "I ticked the box by accident. I've had to tear up the whole page."],
    ["won:bossTwo", "Those people were in the middle of their dinner."],
  ]),
  // On the coast road the reasons are about her.
  ...said("gloria", 3, [
    ["crash", "I felt that from here. I've spilled my drink."],
    ["slow", "Are you looking at my sea?"],
    ["edge", "You're on the nice bend. I was saving that for later."],
    ["three", "All that honking, and none of it at me."],
    ["silentWin", "I had my fingers in my ears that whole time, and you never honked."],
    ["quick", "Is it over? I only just got here."],
    ["long", "I'd forgotten about you. I'm sure you did something."],
    ["noCard", "Is this for me? It won't help, darling."],
    ["quarter", "You look dreadful. I'm failing you so you can go and lie down."],
    ["clean", "I looked and looked. I'll find something."],
    ["fast", "You went by so fast it moved my hair."],
    ["around", "You turned your back on me while I was talking."],
    ["others", "They were looking at you. Why were they looking at you?"],
    ["ticket", "I've never had a ticket in my life."],
    ["hard", "You went down there? What's down there?"],
    ["best", "That's how I'd have done it. I don't like that at all."],
    ["testDone", "You did what it said on the paper. I only write those to have something to do."],
    ["win", "You could say hello, darling."],
    ["win", "That sign on your roof is crooked. It's been bothering me."],
    ["win", "Your turn signal's been on since the side streets."],
    ["win", "How many of you are in there?"],
    ["win", "It's getting late, and I don't do evenings."],
    ["win", "You've got your grandmother's chin. I'm not discussing it."],
  ]),
  ...said("gloria", null, [["front", "Whose garage door is that?"]]),

  ...said("pell", null, [
    ["firstHonk", "That was the horn."],
    ["crash", "We've touched something."],
    ["half", "We seem to be on fire. You're doing very well."],
    ["quarter", "Don't mind me, I'm only holding on."],
    ["rammed", "I think that one was them."],
    ["clean", "That was lovely. I nearly looked."],
    ["skid", "I helped."],
    ["between", "Oh, that's very neat."],
    ["slow", "Whenever you're ready."],
    ["around", "We're going back, then."],
    ["hard", "There is another way around. No? All right."],
    ["boss", "Would anyone mind if I sat in the back?"],
    ["noCard", "No, I didn't like it either."],
    ["ticket", "Everyone gets one. I've got a drawer full."],
    ["garageLeft", "She asked what I had for lunch. Very thorough."],
  ]),
  ...said("moose", null, [
    ["firstHonk", "That's my horn! That's my horn!"],
    ["biggest", "They heard that one in town!"],
    ["begins", "Both sides loaded! Good morning!"],
    ["both", "Both sides! Oh, I needed that."],
    ["miss", "Missed! Sounded great, though!"],
    ["idle", "The horn still works, if you were wondering."],
    ["wreck", "Sorry! Nice ship!"],
    ["two", "Two! With one honk!"],
    ["others", "They're doing it for us!"],
    ["quarter", "I've been sunk before. It's mostly sitting around."],
    ["left", "Can we do the right side now?"],
    ["win", "I had her in my sights once, in the war. She waved, so I waved back."],
    ["tookCard", "Ooh. Where are we going to put it?"],
    ["begins:bossOne", "Are we allowed to honk at a school bus?"],
    ["hitBy:bossOne", "Whose shoe is this?"],
    ["tunedHonk", "It's louder. I can tell already."],
  ]),
  ...said("jo", 1, [["win", "My sister drives like that."]]),
  ...said("jo", 2, [["win", "My sister drives like that."], ["roadTwo", "Who needs eight lanes?"]]),
  ...said("jo", 3, [["win", "Look at her. She still won't use her mirrors."]]),
  ...said("jo", null, [
    ["begins", "Who are all these people?"],
    ["crash", "You want to go around those."],
    ["between", "See, there was plenty of room."],
    ["long", "I had a nap. Are we still here?"],
    ["quick", "That's how I park."],
    ["half", "Leave it. It'll go out."],
    ["repaired", "That'll do. Nobody's looking at us."],
    ["map", "This map's no good. It still has the bakery on it."],
    ["with:tailgater", "Hit the brakes. That'll teach him."],
    ["with:sunday", "Leave him alone. He's having a nice time."],
    ["slow", "Don't crawl along here. They'll think we want something."],
    ["ticket", "I've never paid one of those in my life."],
    ["station", "Get me something with nuts in it."],
    ["noCard", "We'd have used that."],
    ["fast", "Slow down, I just opened the thermos."],
  ]),

  ...said("sal", null, [
    ["garageHurt", "Could be the exhaust."],
    ["garageWreck", "How did you get it here? Did you carry it?"],
    ["garageWhole", "There's nothing wrong with it, hon. Did Mr. Pell want something?"],
    ["garageAfterBus", "Hon, there's a lunchbox in your engine."],
    ["garageTicket", "Is that a ticket? Put it with mine."],
    ["garageThird", "I'm just going to leave the tools out."],
    ["repaired", "It'll hold. Don't lean on that side."],
    ["tuned", "That's not in the manual, hon."],
    ["garageLeft", "Drive safe. You've got Mr. Pell in there."],
  ]),
  ...said("hitch", null, [
    ["choice", "Huh. All right."],
    ["choiceLow", "I'll walk, thanks."],
    ["choiceBeforeFight", "I'd wait here a minute."],
    ["choiceAfterBoss", "I heard that from here. Is everybody all right?"],
    ["choiceCoast", "This is nice. Who lives here?"],
  ]),
  ...said("dunn", null, [
    ["ticket", "Do you know how fast you were going? I was hoping you did."],
    ["ticketThree", "I'm going to need a new book."],
    ["loudFight", "I could hear you from my kitchen."],
    ["seenLow", "I'm going to pretend you're parked."],
    ["roadTwo", "You're taking that on the freeway?"],
    ["afterBossOne", "I got a call about a bus."],
    ["afterBossTwo", "I got a call about a house. They're still eating."],
  ]),
  ...said("wes", null, [
    ["station", "Hi. Pump four. Please don't honk."],
    ["stationLow", "Is that on fire? You can't have that near the pumps."],
    ["stationAgain", "Oh. Hi again. Did you forget something?"],
    ["bought", "Do you want a bag for that?"],
    ["boughtLast", "That's everything you had?"],
    ["threwOut", "Trash is by the pump. Just leave it."],
    ["poor", "I can't do discounts. I don't get one either."],
    ["leftEmpty", "Did you need the restroom?"],
  ]),
];

/** The last thing said when a test ends in tow, and who says it, by where it ended. */
export const TOWED: Readonly<Record<string, { readonly who: Voice; readonly says: string }>> = {
  1: { who: "pell", says: "That was very good. Same time tomorrow?" },
  bossOne: { who: "moose", says: "They were so little!" },
  2: { who: "jo", says: "I'd have gone left." },
  bossTwo: { who: "pell", says: "We lost to a house. I won't put that down." },
  3: { who: "pell", says: "I had the pen out and everything." },
  bossThree: { who: "gloria", says: "You'll come back tomorrow, won't you?" },
};

/** What Gloria writes as the reason when she had not spoken yet, by road. */
export const TOW_REASONS: readonly string[] = [
  "You're being towed, so I'll be quick. You failed.",
  "You got as far as the freeway, and now you're all over it.",
  "I was going to fail you anyway. It's still a shame.",
];
