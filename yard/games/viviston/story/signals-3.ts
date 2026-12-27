// The events of 27 December 2026 (asked for so by the owner: "We need some more variety in events. I feel like every time I've played I've gotten that Will event chain, it's not bad. We just need more.").
// What stands at the head of `signals.ts` holds here as well. The reasons: story/REASONS.md.
//
// The first of the crew to go home writes, and it is one of six: Wilf (`signals.ts`), or one of these five, each with a story and choices of their own. Which of them it is: `leaver` in rules/returns.ts.
// Wherever lights come on, people in the city can fight again, and the event says who and why.
//
// The twenty-four after them take up something that this very run has had, by its name: somebody aboard, somebody who was turned away, a ship she broke, one of her hands ("You have to include pieces that, when you read them, they're connected even if it's
// just an algorithm throwing shit together", the owner, 2026-12-27). What she chooses comes back: in another event, as she lands (`landing`), or in the comic, which reads what was chosen and what it was about (story/comic/event-lines.json).

import type { Signal } from "./signals.ts";

export const MORE_TALES = {
  nadiaWrites: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["quiet", "port", "graveyard"], leaves: "Nadia of your crew goes home. You'll hear from her", who: "A letter from Nadia", line: "A letter from Nadia, the first of your crew to go home." },
    picture: "People on a heap of ship's plates in a street, handing long crates up from one to the next. A small woman at the top takes them.",
    says: ["Nadia, the first of your crew to go home, went to Viviston instead.", "She is fighting the Court there, street by street, and her people have run out of weapons."],
    choices: [
      { id: "arms", label: "Send her a container of weapons", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 2 }, { v: "next", how: "unseen" }, { v: "promise", id: "nadiaBack" }] },
      { id: "own", label: "Send her the last weapon you took", price: [{ v: "giveBack" }], gain: [{ v: "lights", n: 7 }] },
    ],
  },
  nadiaBack: {
    after: "nadiaWrites",
    back: { when: "act", at: ["fight", "hard"], who: "Nadia", line: "Nadia, to whom you sent weapons." },
    picture: "A small white patrol ship of the Court, from above, with a city's colors painted over it by hand, and people sitting along its back.",
    says: ["Nadia, who fights in Viviston with the weapons you sent, has stolen a ship of the Court.", "It is full to the roof, and she has come to share."],
    choices: [
      { id: "stores", label: "Take its cargo; the Court is looking for it", price: [{ v: "next", how: "seen" }], gain: [{ v: "cargo", n: 4 }, { v: "parts", family: "taken", rarity: "uncommon" }] },
      { id: "city", label: "Fill it with weapons and send her back", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 8 }] },
    ],
  },
  ferdieOwes: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["port", "quiet", "graveyard"], leaves: "Ferdie of your crew goes home. You'll hear from him", who: "A letter from Ferdie's bank", line: "A letter from the bank of Ferdie, the first of your crew to go home." },
    picture: "A very small house alone on a rock in space, a proud man in its door, and in front, from behind, somebody from the bank with a case.",
    says: ["Ferdie, the first of your crew to go home, has bought a house.", "He told the bank that you would pay for it."],
    choices: [
      { id: "pay", label: "Pay the bank", price: [{ v: "pay", n: 2 }], gain: [{ v: "next", how: "rested" }, { v: "promise", id: "ferdieSold" }] },
      { id: "work", label: "Send the bank a hand to work it off", price: [{ v: "away", days: 4, whose: "chosen" }], gain: [{ v: "lights", n: 2 }, { v: "promise", id: "ferdieSold" }] },
    ],
  },
  ferdieSold: {
    after: "ferdieOwes",
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "Ferdie", line: "Ferdie, whose house you paid for." },
    picture: "The same small house from far above, and a line of people waiting to see it that goes once round the whole rock.",
    says: ["Ferdie, whose house you paid for, has sold it again.", "Everybody wants to live far away from the siege now, and he got four times the price."],
    choices: [
      { id: "half", label: "Take your half", price: [], gain: [{ v: "cargo", n: 4 }] },
      { id: "weapon", label: "Add a container, and he buys you a weapon", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
    ],
  },
  inesWeds: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["quiet", "port", "graveyard"], leaves: "Ines of your crew goes home. You'll hear from her", who: "An invitation from Ines", line: "An invitation from Ines, the first of your crew to go home." },
    picture: "A wedding photograph: a bride with a wide smile beside a very broad Melk in a yellow vest, and his whole clan behind them, all trying to look friendly.",
    says: ["Ines, the first of your crew to go home, is getting married.", "The groom is a Melk, and all four hundred of you are invited."],
    choices: [
      { id: "dance", label: "Go, and dance with his clan all day", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 12 }, { v: "promise", id: "inesKin" }] },
      { id: "gift", label: "Send a container; his clan lets you pass", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
    ],
  },
  inesKin: {
    after: "inesWeds",
    back: { when: "act", at: ["fight", "hard"], who: "Ines", line: "Ines, at whose wedding you danced." },
    picture: "A Melk ship with a garland round its ram and a long string of empty cans tied to its stern.",
    says: ["Ines, at whose wedding you danced, has come with her husband and his whole clan.", "The siege has not paid them, and they would like to change sides."],
    choices: [
      { id: "side", label: "Pay them to land and fight for Viviston", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 8 }] },
      { id: "hunt", label: "Break two ships of the siege with them", price: [{ v: "hurt", n: 8 }], gain: [{ v: "wreck", foes: ["lighter", "oyster"] }] },
    ],
  },
  brunoCooks: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["port", "quiet", "graveyard"], leaves: "Bruno of your crew goes home. You'll hear from him", who: "A letter from Bruno", line: "A letter from Bruno, the first of your crew to go home." },
    picture: "A very long dining hall with places laid for four hundred, all of them empty, and at the far end a man with a ladle who looks at the door.",
    says: ["Bruno, the first of your crew to go home, has opened a restaurant.", "He has only ever cooked for all of you, and can't cook for fewer than four hundred."],
    choices: [
      { id: "eat", label: "Go there and eat, all of you", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }, { v: "bloodMax", n: 8 }] },
      { id: "move", label: "Pay for his move to Viviston; they're hungry", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 2 }, { v: "promise", id: "brunoMoves" }] },
    ],
  },
  brunoMoves: {
    after: "brunoCooks",
    back: { when: "act", at: ["port", "lifeboat", "quiet"], who: "Bruno", line: "Bruno, whose kitchen you moved to Viviston." },
    picture: "A ladle of red stew, very large, held out to us by a man on a wagon, and people eating on the steps to both sides.",
    says: ["Bruno, whose kitchen you moved to Viviston, now cooks for the people who fight there.", "He has come out to see whether you are eating enough."],
    choices: [
      { id: "stock", label: "Fill his pot; whole streets fight on it", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 8 }] },
      { id: "stay", label: "Let him cook for you for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 16 }, { v: "further" }] },
    ],
  },
  mirelaHeld: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["port", "quiet", "graveyard"], leaves: "Mirela of your crew goes home. You'll hear from her", who: "News of Mirela", line: "News of Mirela, the first of your crew to go home." },
    picture: "A white wall as high as the picture, and near the top one small window, with an arm out of it that waves.",
    says: ["Mirela, the first of your crew to go home, never got there.", "The Court has locked her up, and she can be bought out."],
    choices: [
      { id: "fine", label: "Buy her out; the Court lets you pass", price: [{ v: "pay", n: 2 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "promise", id: "mirelaOut" }] },
      { id: "wall", label: "Tear the wall off; others join the fighting", price: [{ v: "hurt", n: 10 }], gain: [{ v: "lights", n: 3 }, { v: "promise", id: "mirelaOut" }] },
    ],
  },
  mirelaOut: {
    after: "mirelaHeld",
    back: { when: "act", at: ["lifeboat", "quiet", "graveyard"], who: "Mirela", line: "Mirela, whom you got out of prison." },
    picture: "A woman behind a wall of open law books, seen over her shoulder, with her finger on one line.",
    says: ["Mirela, whom you got out of prison, read the law of the Court in there.", "Half of its prisoners have to be let go as soon as somebody asks."],
    choices: [
      { id: "ask", label: "Go around with her for a day, asking", price: [{ v: "days", n: 1 }], gain: [{ v: "person", n: 3 }] },
      { id: "city", label: "Pay her way; she frees fighters in Viviston", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  // ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  // The twenty-four. Each is about something of this very run, and says so in its first sentence (`about`); `plain` is what stands there for whoever has nothing of the kind yet.

  // The Approach.
  theHead: {
    acts: [1],
    picture: "Through the peephole of a door: a thin Melk with a round parcel tied up with string. Out of a tear in the paper looks half a big black moustache.",
    says: ["A Melk has brought back the head your captain lost at the station.", "He has read the chip in it: if found, please return. He would like a reward."],
    choices: [
      { id: "two", label: "Pay him; two heads see more than one", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "rested" }, { v: "next", how: "rested" }] },
      { id: "chip", label: "Ask the chip what it has seen since", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "lifeboat" }, { v: "know", what: "weak" }] },
      { id: "decoy", label: "Sew it on a dummy and send that ahead", price: [{ v: "hurt", n: 5 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
    ],
  },
  plumberSpy: {
    acts: [1],
    about: ["foe"],
    picture: "A small man with round glasses in a huge suit of Melk armor, between pipes, with a wrench over his shoulder.",
    says: ["On the wreck of {foe} sits a human in Melk armor.", "He is Hassim Duchamp, a spy, and has been mending their pipes for two years."],
    plain: ["A human in Melk armor is adrift beside you.", "He is Hassim Duchamp, a spy, and has been mending their pipes for two years."],
    choices: [
      { id: "report", label: "Listen to his report for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "ports" }, { v: "know", what: "lifeboat" }, { v: "know", what: "weak" }] },
      { id: "back", label: "Pay him to go back in", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "promise", id: "plumberRises" }] },
    ],
  },
  khanMother: {
    acts: [1],
    about: ["boxes"],
    picture: "A freight container, open, and in it one enormous present with a bow. One of your fingers lifts the ribbon.",
    says: ["One of your {boxes} containers was loaded by mistake.", "In it is a birthday present for an old Melk lady, from her four sons."],
    plain: ["A container that was loaded by mistake is adrift beside you.", "In it is a birthday present for an old Melk lady, from her four sons."],
    choices: [
      { id: "bring", label: "Bring it to her; she makes you eat", price: [{ v: "days", n: 2 }], gain: [{ v: "heal", n: 16 }, { v: "promise", id: "sonsLetPass" }] },
      { id: "open", label: "Unpack it; her sons will hear of it", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }] },
    ],
  },
  strike: {
    acts: [1],
    about: ["who"],
    picture: "Fifteen small boats tied side by side across the way, and forty people in them, arm in arm, singing.",
    says: ["The union of the space crews has gone on strike, and {who} voted for it.", "Its boats lie across your way, and the people in them are singing."],
    plain: ["The union of the space crews has gone on strike, and half of your crew voted for it.", "Its boats lie across your way, and the people in them are singing."],
    choices: [
      { id: "join", label: "Strike with them for two days", price: [{ v: "days", n: 2 }], gain: [{ v: "next", how: "rested" }, { v: "promise", id: "unionHelps" }] },
      { id: "fund", label: "Pay into the fund; they hide you", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "cross", label: "Push through; take what nobody loads now", price: [{ v: "hurt", n: 6 }], gain: [{ v: "cargo", n: 4 }] },
    ],
  },
  loveLetters: {
    acts: [1, 2],
    about: ["part", "foe"],
    picture: "One of your hands at night, bent over a sheet of paper with a tiny pen, and two of the crew laughing behind a doorpost.",
    says: ["Your {part} has been writing love letters at night, to the pilot of {foe}.", "He answers every one of them, although you broke his ship."],
    plain: ["Your {part} has been writing love letters at night, to a pilot of the siege.", "He answers every one of them."],
    choices: [
      { id: "meet", label: "Let the two of them meet", price: [{ v: "away", days: 3, whose: "{uid}" }], gain: [{ v: "heal", n: 8 }, { v: "promise", id: "pilotStays" }] },
      { id: "read", label: "Read them all night for what he lets slip", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "lifeboat" }, { v: "know", what: "weak" }] },
    ],
  },
  radioOne: {
    acts: [1],
    about: ["foe"],
    picture: "Eight people in a cellar, bent towards us so close that the first faces are cut off: they are listening to a radio.",
    says: ["In Viviston people sit in their cellars and listen to a radio play about you.", "Tonight it is how you broke {foe}, and some of them get up afterwards and fight."],
    plain: ["In Viviston people sit in their cellars and listen to a radio play about you.", "Tonight it is how you set out, and some of them get up afterwards and fight."],
    choices: [
      { id: "play", label: "Play yourself for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "lights", n: 3 }, { v: "promise", id: "radioTwo" }] },
      { id: "noise", label: "Send them the noise of a real fight", price: [{ v: "next", how: "seen" }], gain: [{ v: "lights", n: 7 }] },
    ],
  },
  bribe: {
    acts: [1],
    about: ["boxes"],
    picture: "A long gray ribbon in a customs cap, leaning over a row of containers, and one huge finger that pushes an envelope towards it.",
    says: ["A customs inspector of the Court has counted your {boxes} containers.", "If somebody offers him a bribe and he reports it, the Court pays him three times as much."],
    plain: ["A customs inspector of the Court wants to look into every cubicle.", "If somebody offers him a bribe and he reports it, the Court pays him three times as much."],
    choices: [
      { id: "offer", label: "Offer him two containers, to share the reward", price: [{ v: "pay", n: 2 }], gain: [{ v: "next", how: "unseen" }, { v: "promise", id: "bribePaid" }] },
      { id: "forms", label: "Fill in every form he has", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
    ],
  },
  window: {
    acts: [1, 2],
    about: ["who"],
    picture: "The front window of a bar, seen from inside, with a hole in it that has exactly the outline of a bull.",
    says: ["{Who} once threw a bull through the window of this bar.", "Rahul, who owns it, serves everybody, but he has kept the bill."],
    plain: ["One of your crew once threw a bull through the window of this bar.", "Rahul, who owns it, serves everybody, but he has kept the bill."],
    choices: [
      { id: "pay", label: "Pay for the window, and hear the gossip", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "ports" }, { v: "know", what: "lifeboat" }, { v: "know", what: "graveyard" }] },
      { id: "stay", label: "Stay for a day, all of you", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }, { v: "bloodMax", n: 8 }] },
      { id: "again", label: "Have the same fight again, outside", price: [{ v: "fight", rank: "fight" }], gain: [{ v: "cargo", n: 3 }] },
    ],
  },
  boaster: {
    acts: [1],
    about: ["foe"],
    picture: "A huge young Melk on a tavern table, acting out a battle with a jug and a roast chicken.",
    says: ["A Melk named Petras tells the whole dock that it was he who broke {foe}.", "He has been drinking for nothing all night, and winks at you."],
    plain: ["A Melk named Petras tells the whole dock that it was he who broke you.", "He has been drinking for nothing all night, and winks at you."],
    choices: [
      { id: "fame", label: "Say it's true, and give him proof", price: [{ v: "giveBack" }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "truth", label: "Say who it was; everybody buys you drinks", price: [{ v: "next", how: "seen" }], gain: [{ v: "heal", n: 18 }, { v: "cargo", n: 2 }] },
      { id: "show", label: "Let him prove it, and help a little", price: [{ v: "hurt", n: 7 }], gain: [{ v: "wreck", foes: ["picket"] }] },
    ],
  },
  strawberries: {
    acts: [1],
    about: ["boxes"],
    picture: "A strawberry plant that has pushed open the doors of a container and grown into the next one, with one berry as large as a person.",
    says: ["One of your {boxes} containers is a strawberry farm, and nobody had told you.", "It has grown through the wall and is halfway into the next one."],
    plain: ["A strawberry farm has grown out of its container and into one of your cubicles.", "Nobody had told you that it was aboard."],
    choices: [
      { id: "eat", label: "Eat it, leaves and all", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 18 }, { v: "bloodMax", n: 8 }] },
      { id: "grow", label: "Give it a cubicle until it is ripe", price: [{ v: "racks", n: -1 }], gain: [{ v: "heal", n: 8 }, { v: "promise", id: "harvest" }] },
    ],
  },

  // The Cordon.
  leftBehind: {
    acts: [2],
    about: ["left"],
    picture: "A wall painting of twenty fighters shoulder to shoulder, and in the middle of the first row an empty chair.",
    says: ["You did not take {left} along, and they fight in Viviston now.", "There are forty in their group, all people for whom nobody had room."],
    plain: ["Forty people for whom no ship had room fight in Viviston now.", "One of them asked you, too, and you never heard it."],
    choices: [
      { id: "send", label: "Send them weapons, and say you're sorry", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 5 }] },
      { id: "room", label: "Turn a cubicle into the cabin you owe", needs: "left", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "{left}" }, { v: "lights", n: 2 }] },
      { id: "one", label: "Turn a cubicle into a cabin for one", lacks: "left", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }, { v: "lights", n: 2 }] },
    ],
  },
  motherVisits: {
    acts: [2],
    about: ["who"],
    picture: "A finger in a white glove with one speck of dust on it, and mirrored in a clean pipe a small lady and three sailors holding their breath.",
    says: ["The mother of {who} has come aboard for a visit.", "She has looked into every cubicle, and she has opinions."],
    plain: ["The mother of one of your crew has come aboard for a visit.", "She has looked into every cubicle, and she has opinions."],
    choices: [
      { id: "clean", label: "Clean the whole ship with her", price: [{ v: "days", n: 1 }], gain: [{ v: "bloodMax", n: 8 }, { v: "next", how: "rested" }] },
      { id: "cabin", label: "Turn a cubicle into a cabin for her", price: [{ v: "racks", n: -1 }], gain: [{ v: "heal", n: 16 }, { v: "promise", id: "motherLeads" }] },
      { id: "home", label: "Let her take {who} home; she pays", needs: "who", price: [{ v: "off", id: "{who}" }], gain: [{ v: "cargo", n: 8 }] },
    ],
  },
  shipsBand: {
    acts: [2],
    about: ["boss"],
    picture: "Seven Melk with trumpets and drums on a torn-off piece of deck, alone in empty space, playing with their eyes shut.",
    says: ["The band of {boss} is adrift on a piece of its deck, and still playing.", "Nobody has told them that the ship is gone."],
    plain: ["The band of a warship is adrift on a piece of its deck, and still playing.", "Nobody has told them that the ship is gone."],
    choices: [
      { id: "dance", label: "Let them play for you for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 14 }, { v: "next", how: "rested" }, { v: "next", how: "rested" }] },
      { id: "city", label: "Tow them to Viviston; people come out", price: [{ v: "hurt", n: 9 }], gain: [{ v: "lights", n: 6 }] },
      { id: "talk", label: "Buy them dinner; they played for every officer", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "weak" }, { v: "next", how: "unseen" }] },
    ],
  },
  shoulder: {
    acts: [2],
    picture: "A long storehouse of a shipyard with spare parts of ships on its shelves, one gigantic shoulder with an arm, and a small old foreman with a bill.",
    says: ["This is the yard where you were grown.", "One of your shoulders is still on the shelf, because nobody ever paid for it."],
    choices: [
      // Counted 2026-12-27 on 75 runs from the middle of act 2 on: 31 in a hundred are won without it, 46 when it cost two cubicles and 18 blood once, about 35 at two and 20 of the most she can hold. No other offer gives an arm.
      { id: "buy", label: "Pay for it, and have it fitted", price: [{ v: "pay", n: 4 }, { v: "days", n: 2 }], gain: [{ v: "arm" }] },
      { id: "blood", label: "Give two cubicles and blood for good", price: [{ v: "racks", n: -2 }, { v: "bloodMax", n: -12 }], gain: [{ v: "arm" }, { v: "next", how: "rested" }] },
      { id: "sell", label: "Leave it, and sell them a day's work", price: [{ v: "days", n: 1 }], gain: [{ v: "cargo", n: 4 }] },
    ],
  },
  oldestHuman: {
    acts: [2, 3],
    about: ["foe"],
    picture: "Painted lead figures on a gaming table: you and five warships. Behind them, like a mountain, the face of a very old man.",
    says: ["Edwin Meduso is the oldest human alive, and he is bored.", "He has set up your fight with {foe} in little figures, to show you what you did wrong."],
    plain: ["Edwin Meduso is the oldest human alive, and he is bored.", "He has set up your last fight in little figures, to show you what you did wrong."],
    choices: [
      { id: "learn", label: "Let him explain it for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "further" }] },
      { id: "swap", label: "Swap a weapon with his collection", price: [{ v: "giveBack" }, { v: "pay", n: 1 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "play", label: "Lose to him; he shows you the way ahead", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "ports" }, { v: "know", what: "lifeboat" }, { v: "know", what: "weak" }] },
    ],
  },
  models: {
    acts: [2],
    about: ["foe"],
    picture: "A long thin man has tripped over his suitcase in a customs hall, and in front of his fingertips flies a model of a warship.",
    says: ["Walter Holdstal sells models of ships, and has just finished {foe}.", "The Court's customs have kept him here for a month."],
    plain: ["Walter Holdstal sells models of ships, and has just finished yours.", "The Court's customs have kept him here for a month."],
    choices: [
      { id: "decoy", label: "Buy the one of you, and leave it here", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "along", label: "Take him home to Viviston, models and all", price: [{ v: "racks", n: -1 }], gain: [{ v: "cargo", n: 1 }, { v: "promise", id: "jennifer" }] },
    ],
  },
  khanCourt: {
    acts: [2],
    about: ["foe"],
    picture: "As on an ancient pot: an old khan with a balance, three angry warriors, and a gigantic hand that holds a spear like a pencil.",
    says: ["An old khan whom nobody obeys settles the quarrels of the Melk.", "A clan wants to be paid for {foe}, and he has asked you to come."],
    plain: ["An old khan whom nobody obeys settles the quarrels of the Melk.", "A clan has complained about you, and he has asked you to come."],
    choices: [
      { id: "pay", label: "Pay the clan; it leaves you alone", price: [{ v: "pay", n: 2 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "spears", label: "Throw spears for it, as their law says", price: [{ v: "hurt", n: 14 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "talk", label: "Stay a day; he has nobody to talk to", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 12 }, { v: "cargo", n: 3 }] },
    ],
  },
  bets: {
    acts: [2],
    about: ["day"],
    picture: "A crowd with betting slips in a betting office, and on the blackboard a paper ship on a crooked line to a paper city.",
    says: ["In every dock people bet on whether you will arrive.", "This is day {day}, and you are not the favorite."],
    choices: [
      { id: "bet", label: "Bet on yourself; the winnings go to fighters", price: [{ v: "pay", n: 2 }], gain: [{ v: "landing", gives: [{ v: "lights", n: 9 }] }] },
      { id: "tip", label: "Sell the bookmaker your way ahead", price: [{ v: "next", how: "seen" }], gain: [{ v: "cargo", n: 5 }, { v: "know", what: "weak" }] },
    ],
  },

  // The Shadow.
  theBill: {
    acts: [3],
    about: ["broken"],
    picture: "A bill that comes down a hundred steps of a white staircase, with a small drawing of a broken ship beside each line.",
    says: ["The Court has sent you a bill for the {broken} ships you have broken.", "It is exact, and it says what was wrong with each of them."],
    plain: ["The Court has sent you a bill for the ships you will break.", "It is exact, and it says what is wrong with each of them."],
    choices: [
      { id: "pay", label: "Pay it, and be left alone", price: [{ v: "pay", n: 3 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "own", label: "Send them one for your wounds; they pay", price: [{ v: "days", n: 1 }, { v: "next", how: "seen" }], gain: [{ v: "cargo", n: 5 }] },
      { id: "read", label: "Read for a day how they broke", price: [{ v: "days", n: 1 }], gain: [{ v: "further" }] },
    ],
  },
  cleaner: {
    acts: [3],
    // A white fortress of the Court, high as a mountain: Shipkhan Talok's ship is long, low and dark red.
    last: ["everythingInItsPlace", "appeal"],
    about: ["flagship"],
    picture: "A stout woman on a rope ladder, high up on a white wall of shutters, with a bucket and a cloth. Far below her lies the city.",
    says: ["Odile has cleaned the outside of {flagship} for thirty years.", "Nobody aboard has ever asked her name, and you just did."],
    choices: [
      { id: "stuck", label: "Ask her what is broken on it", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }, { v: "next", how: "rested" }, { v: "next", how: "rested" }] },
      { id: "soap", label: "Pay for more soap on the hinges", price: [{ v: "pay", n: 1 }], gain: [{ v: "landing", gives: [{ v: "next", how: "unseen" }, { v: "lights", n: 3 }] }] },
      { id: "ladder", label: "Hold her ladder; fighters climb up it", price: [{ v: "hurt", n: 10 }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  drawing: {
    acts: [3],
    about: ["best"],
    picture: "A child's drawing in wax crayon: a gigantic blue hand holds a gate shut against many angry men, and behind it stand small houses and a cat.",
    says: ["The children of a district that still fights have sent you a drawing of your {best}.", "Their gate does not close any more, and they need exactly that hand."],
    choices: [
      { id: "give", label: "Give it to them for good", price: [{ v: "lose", id: "{best}", uid: "{uid}" }], gain: [{ v: "lights", n: 12 }] },
      { id: "lend", label: "Lend it to them", price: [{ v: "away", days: 4, whose: "strongest" }], gain: [{ v: "brings", gives: [[{ v: "lights", n: 6 }, { v: "further" }]] }] },
      { id: "send", label: "Send a container, and more crayons", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }, { v: "next", how: "rested" }] },
    ],
  },
  ballGame: {
    acts: [3],
    picture: "Between two trenches both sides chase a ball, and a gigantic hand from above is about to flick it.",
    says: ["Every evening the fighters of Viviston and the Melk play ball between their trenches.", "Tonight both teams are a hand short."],
    choices: [
      { id: "city", label: "Play for the city; it hasn't won yet", price: [{ v: "away", days: 2, whose: "chosen" }], gain: [{ v: "brings", gives: [[{ v: "lights", n: 5 }]] }] },
      { id: "melk", label: "Play for the Melk; they pay in advance", price: [{ v: "away", days: 2, whose: "chosen" }], gain: [{ v: "cargo", n: 5 }] },
      { id: "whistle", label: "Be the referee; both sides like you", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "rested" }, { v: "heal", n: 10 }] },
    ],
  },
  twoDistricts: {
    acts: [3],
    picture: "A map of two districts with a dark gap between them, the Harbor with five cranes and the Hill full of small houses, and you in the sky between them.",
    says: ["Two districts will give up tonight, the Harbor and the Hill.", "You can reach one of them in time."],
    choices: [
      { id: "harbor", label: "The Harbor: its cranes help you land", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 4 }, { v: "landing", gives: [{ v: "next", how: "rested" }] }] },
      { id: "hill", label: "The Hill: more people live there", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  judge: {
    acts: [3],
    picture: "A room with seven gray curtains. One of them is no curtain, and a maid with a broom has seen it.",
    says: ["A judge of the Court has read all about you, and a judge may not lie.", "He found you not guilty, and now they are looking for him."],
    choices: [
      { id: "radio", label: "Let him say it on the city's radio", price: [{ v: "next", how: "seen" }], gain: [{ v: "lights", n: 6 }] },
      { id: "paper", label: "Have it in writing", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "hide", label: "Hide him until you land; then he speaks", price: [{ v: "racks", n: -1 }], gain: [{ v: "landing", gives: [{ v: "next", how: "unseen" }, { v: "lights", n: 4 }] }] },
    ],
  },

  // Those who come back for one of these.
  plumberRises: {
    after: "plumberSpy",
    about: ["ahead"],
    back: { when: "act", at: ["fight", "hard"], who: "Hassim Duchamp", line: "Hassim Duchamp, the spy you paid to go back." },
    picture: "The same small man on a crate in a huge engine hall, pointing with his wrench, and five Melk in a row with buckets.",
    says: ["Hassim Duchamp, your spy, mends pipes so well that he is now chief engineer of {ahead}.", "He asks what you would like to go wrong there."],
    choices: [
      { id: "valve", label: "Have him shut one valve at the end", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "weak" }, { v: "promise", id: "plumberKhan" }] },
      { id: "lost", label: "Have him lose a weapon; somebody saw it", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }, { v: "promise", id: "plumberKhan" }] },
    ],
  },
  plumberKhan: {
    after: "plumberRises",
    back: { when: "act", at: ["fight", "hard"], who: "Khan Hassim", line: "Hassim Duchamp, your spy among the Melk." },
    picture: "A state portrait: a small man with round glasses on an enormous throne, in a fur cloak, with a helmet down to his nose and a wrench for a scepter.",
    says: ["The Melk have elected Hassim Duchamp, your spy, khan of a whole clan.", "He only ever wanted to mend their pipes, and does not know how to get out of it."],
    choices: [
      { id: "lead", label: "Let him lead his clan over to Viviston", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 9 }] },
      { id: "resign", label: "Let him resign and bring the cash box", price: [{ v: "next", how: "seen" }], gain: [{ v: "cargo", n: 5 }, { v: "parts", family: "taken", rarity: "uncommon" }] },
    ],
  },
  sonsLetPass: {
    after: "khanMother",
    back: { when: "act", at: ["fight", "hard"], who: "The old Melk lady", line: "The old Melk lady to whom you brought her present." },
    picture: "From behind, a tiny old Melk lady with one finger raised, and before her four gigantic warriors who look at their feet.",
    says: ["Four Melk brothers have orders to stop you, and they have brought their mother along.", "She remembers who brought her birthday present."],
    choices: [
      { id: "talk", label: "Let her talk to them", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "pay", label: "Let her make them pay; they sulk", price: [{ v: "next", how: "seen" }], gain: [{ v: "cargo", n: 4 }] },
    ],
  },
  unionHelps: {
    after: "strike",
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "The union", line: "The union with which you went on strike." },
    picture: "A very wide woman with six arms behind a very wide desk: two telephones, two stamps, and a paper boat.",
    says: ["The union with which you went on strike asks who should strike next.", "Half of its dockers load ships for the siege, and the other half live in Viviston."],
    choices: [
      { id: "city", label: "Those in Viviston; they'd rather fight", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 7 }] },
      { id: "siege", label: "Those who load for the siege", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "cargo", n: 2 }] },
    ],
  },
  pilotStays: {
    after: "loveLetters",
    about: ["part", "foe"],
    back: { when: 3, at: ["port", "quiet", "graveyard"], who: "The pilot", line: "The pilot to whom your hand wrote." },
    picture: "Far away, seen from behind: a tiny pilot on the tip of a gigantic finger, and both look out over a planet.",
    says: ["The pilot of {foe} and your {part} want to stay together.", "He has deserted, with one suitcase."],
    plain: ["The pilot to whom your {part} wrote wants to stay with it.", "He has deserted, with one suitcase."],
    choices: [
      { id: "go", label: "Let them go; he leaves you his ship", needs: "foe", price: [{ v: "lose", id: "{part}", uid: "{uid}" }], gain: [{ v: "wreck", foes: ["{foe}"] }, { v: "cargo", n: 3 }] },
      { id: "stay", label: "Give them a cubicle; he trains your hands", price: [{ v: "racks", n: -1 }], gain: [{ v: "further" }, { v: "next", how: "rested" }] },
    ],
  },
  radioTwo: {
    after: "radioOne",
    about: ["boss"],
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "The radio people", line: "The radio people, for whom you played yourself." },
    picture: "A small radio studio from above: six people make the noise of a battle, and an actress with a colander on her head plays you.",
    says: ["The radio play about you has got as far as {boss}, and all of Viviston listens.", "Its people want to know how it should go on."],
    choices: [
      { id: "brave", label: "Make it brave, and send weapons to match", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 5 }, { v: "promise", id: "radioThree" }] },
      { id: "funny", label: "Make it funny; act in it for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "lights", n: 2 }, { v: "next", how: "rested" }, { v: "promise", id: "radioThree" }] },
    ],
  },
  radioThree: {
    after: "radioTwo",
    about: ["flagship"],
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "The radio people", line: "The radio people, who need an ending." },
    picture: "Over the roofs of the city, all in cut paper: somebody holds up an aerial made of coat hangers, and in every window people listen.",
    says: ["The last part of the radio play is about you and {flagship}, and nobody has written it yet.", "Every district that still fights is waiting for it."],
    choices: [
      { id: "land", label: "Say when you land; they come out then", price: [{ v: "next", how: "seen" }], gain: [{ v: "landing", gives: [{ v: "lights", n: 9 }] }] },
      { id: "now", label: "Tell them not to wait for you", price: [{ v: "days", n: 1 }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  bribePaid: {
    after: "bribe",
    back: { when: 3, at: ["port", "quiet", "graveyard"], who: "The inspector", line: "The customs inspector to whom you offered a bribe." },
    picture: "All in clay: the inspector in his cap, bent back with pride, pulls a little cart on which six containers are piled up too high.",
    says: ["The inspector has reported your bribe, and the Court has paid him three times as much.", "He can't tell a lie, so he has come to share, as he said."],
    choices: [
      { id: "share", label: "Count your share with him for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "cargo", n: 5 }] },
      { id: "papers", label: "Have him buy you honest papers for it", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
    ],
  },
  harvest: {
    after: "strawberries",
    back: { when: 3, at: ["quiet", "port", "graveyard"], who: "The strawberries", line: "The strawberries to which you gave a cubicle." },
    picture: "A passage in the ship, knee-deep in strawberries, with a man who swims in them and an officer who pretends that this was ordered.",
    says: ["The strawberries to which you gave a cubicle are ripe.", "There are nine tons of them, and they have found the passage."],
    choices: [
      { id: "city", label: "Send them where people fight on nothing", price: [{ v: "pay", n: 1 }], gain: [{ v: "racks", n: 1 }, { v: "lights", n: 7 }] },
      { id: "sell", label: "Pick for a day, and sell them", price: [{ v: "days", n: 1 }], gain: [{ v: "racks", n: 1 }, { v: "cargo", n: 6 }] },
    ],
  },
  motherLeads: {
    after: "motherVisits",
    about: ["who"],
    back: { when: "act", at: ["port", "quiet", "lifeboat"], who: "The mother", line: "The mother to whom you gave a cabin." },
    picture: "A small lady with a handbag and a wooden spoon on a very tidy barricade, and below her two rows of washed and combed fighters.",
    says: ["The mother of {who} went ashore in Viviston to buy bread, and now she commands a district.", "It is the tidiest one in the city."],
    plain: ["The mother to whom you gave a cabin went ashore in Viviston to buy bread, and now she commands a district.", "It is the tidiest one in the city."],
    choices: [
      { id: "list", label: "Send her everything on her list", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 7 }] },
      { id: "food", label: "Wait a day for what she has cooked", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 26 }, { v: "bloodMax", n: 12 }] },
    ],
  },
  jennifer: {
    after: "models",
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "Jennifer Holdstal", line: "Jennifer Holdstal, whose husband you took home." },
    picture: "As on a wrestling poster: Jennifer Holdstal with her husband under one arm, holding out a captured saw to you, handle first.",
    says: ["Jennifer Holdstal, who defends Viviston, has come for her husband Walter.", "She is not somebody who says thank you. She asks what you need."],
    choices: [
      { id: "weapon", label: "A weapon", price: [{ v: "days", n: 1 }], gain: [{ v: "racks", n: 1 }, { v: "parts", family: "taken", rarity: "rare" }, { v: "further" }] },
      { id: "people", label: "Her best people, for the streets", price: [{ v: "pay", n: 1 }], gain: [{ v: "racks", n: 1 }, { v: "lights", n: 9 }] },
    ],
  },
} as const satisfies Record<string, Signal>;
