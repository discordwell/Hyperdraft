// The stops where nobody fights. At most 45 words before the choices. A choice is data (mechanics/road.ts): what it
// takes, then what it gives, both on its button before it is pressed. Where `says` has several, a run is told one of
// them and the next run may be told another. Walking on costs nothing.

import type { EventDef } from "../mechanics/road.ts";

export const EVENTS: readonly EventDef[] = [
  // ---- Hanger Wood ----
  // Pismires do this: whatever smells dead goes on the heap, alive or not, and goes back there until it smells right.
  {
    id: "heap", act: 1, name: "The Heap", leave: "Get off and run",
    says: [
      "You trod in something. To a pismire you now smell dead, and four of them have picked you up and put you on the heap with the others. You got off. They have put you back.",
      "Pismires carry out whatever smells dead. This morning that is a shrew, eleven of their own, and you. You have said you are well. One of them has gone back for your glove.",
    ],
    choices: [
      { label: "Lie there till dark", pays: [{ wears: 6, lasts: 2 }], gets: [{ health: 18 }] },
      { label: "Go through the heap", pays: [{ health: 7 }], gets: [{ gold: 55 }] },
      { label: "Take one of the others with you", pays: [{ curse: "grit_in" }], gets: [{ cast: 15, lasts: 4 }] },
    ],
  },
  {
    id: "scales", act: 1, name: "Plate by the Pound", who: "pask", leave: "Keep it on",
    says: [
      "“Blue. Fluted. Grown, not bought. I’d go eleven a pound for what you stand in. You’d want it back, they all do. I don’t do back.”",
      "“Forty-one pound, on you. Thirty-eight off. There’s always a bit stays with the person. I pay on the thirty-eight.”",
    ],
    choices: [
      { label: "Sell him the shoulders", pays: [{ wears: 6, lasts: "act" }], gets: [{ gold: 90 }] },
      { label: "Sell him the small arm", pays: [{ limb: 1, lasts: "act" }], gets: [{ find: "relic" }] },
    ],
  },
  // Crab's eyes were a stomach powder: the two stones a crayfish lays up inside itself before it moults, ground.
  {
    id: "stones", act: 1, name: "Good for the Stomach", leave: "Keep yours",
    says: [
      "He sells stones for the stomach, out of a tray. “They’re out of crayfish,” he says. You know what they’re out of. You have two.",
      "The tray says CRAB’S EYES. They are not eyes. “Lovely for the stomach,” he says, “and I can tell you where it’s been.” He can’t. You could.",
    ],
    choices: [
      { label: "Sell him your own", pays: [{ card: "eyes" }], gets: [{ gold: 75 }] },
      { label: "Eat a spoonful", pays: [{ gold: 40 }], gets: [{ most: 6 }] },
      { label: "Buy the big one", pays: [{ gold: 95 }], gets: [{ relic: "stone" }] },
    ],
  },
  {
    id: "mantel", act: 1, name: "A Space over the Mantel", who: "walkelin", leave: "Leave him to it",
    says: [
      "Sir Walkelin Fettiplace has lost his horse and the beast. He looks at your claw. “I’ve nine guests coming and a space over the mantel. Did I kill anything this morning, do you think?”",
      "“You’d know. I put the spear in and it went on eating. Is that usual?” Sir Walkelin Fettiplace has a clean spear, and nine guests at six.",
    ],
    choices: [
      { label: "Sell him an arm for the wall", pays: [{ limb: 1, lasts: "act" }], gets: [{ gold: 110 }] },
      { label: "Let him try the spear on you", pays: [{ wears: 10, lasts: 1 }, { health: 4 }], gets: [{ better: 1 }] },
    ],
  },
  {
    id: "trestle", act: 1, name: "Plates Set, Limbs Off", who: "lugg", leave: "Stay as you are",
    says: [
      "“I can set it or have it off,” says Ivo Lugg. “Off’s cheaper. You’ll grow another, you people always do.” He has a saw, and a boy to hold things.",
      "“Does that hurt? That’s only where I’m holding it. Does that?” Ivo Lugg has set nine since breakfast, on a trestle by the road. You ask how they are. “They were all right when they left.”",
    ],
    choices: [
      { label: "Lose it", pays: [{ limb: 1, lasts: 3 }], gets: [{ health: 22 }] },
      { label: "Have it set", pays: [{ gold: 45 }], gets: [{ holds: 6, lasts: "run" }] },
      { label: "Let the boy practise", pays: [{ health: 9 }], gets: [{ without: "cut" }] },
    ],
  },
  {
    id: "crown", act: 1, name: "The Crown", leave: "Sleep in a field",
    says: [
      "“Dame Gunnora’s upstairs,” says the landlord, “and she’s a good foot taller than you. Don’t take it hard. We get two or three of you a year.”",
      "There is a Dame Gunnora in the best room already. The landlord has seen her plate, and now he has seen yours. “It’s a nice copy,” he says. “I’d mend the left side.”",
    ],
    choices: [
      { label: "Eat, and put it on her bill", pays: [], gets: [{ health: 12 }] },
      { label: "Get as far as the landing", pays: [{ health: 12 }], gets: [{ find: "relic" }] },
      { label: "Wrestle the room for money", pays: [{ limb: 1, lasts: 2 }], gets: [{ gold: 60 }] },
    ],
  },
  // Whoever has cast lies soft for three days, and the door is all there is between him and everybody.
  {
    id: "foot", act: 1, name: "A Hut with the Door Shut", leave: "Say it was nobody",
    says: [
      "The door is held shut by one bare foot. “Two days gone,” says whoever is on the other end of it. “It’s meant to be three. Are you stopping out there long? Only something’s been at the wood.”",
      "“I’ve nothing on,” says a voice behind the door. “If it’s about the rent, I’m paid up. If it’s the other thing, I’ve got a spade.” He has not got a spade.",
    ],
    choices: [
      { label: "Mind the door till it’s light", pays: [{ health: 12 }], gets: [{ better: 2 }] },
      { label: "Buy his old plate, and wear it over yours", pays: [{ gold: 50 }], gets: [{ wears: 6, lasts: "act" }] },
      { label: "Open it", pays: [{ curse: "grit_in" }], gets: [{ gold: 95 }] },
    ],
  },
  // Snails and woodlice rasp chalk for the lime in it: it is what a shell is made of.
  {
    id: "lick", act: 1, name: "The Lick", leave: "Go round",
    says: [
      "A chalk bank, worn into hollows by tongues. Everything in the wood comes here for its plate. There is a hollow at your height, and it is wet.",
      "Shell is chalk, and the chalk is here, so they come and lick it, and nobody fights at the bank. There is a snail in your place. It has seen you. It is not hurrying.",
    ],
    choices: [
      { label: "Take your turn at it", pays: [{ most: 4 }], gets: [{ holds: 9, lasts: "run" }] },
      { label: "Eat it by the handful", pays: [{ curse: "grit_in" }], gets: [{ wears: 6, lasts: "act" }] },
    ],
  },
  {
    id: "squires", act: 1, name: "Squires, by the Year", leave: "You’ve had one",
    says: [
      "Nine of them on a bench, with their references on their knees. The one at the end has very good ones. You read them. They are from you.",
      "“Can you lock a door?” He can. “And leave it locked?” He looks along the bench at the others. It has been asked already this morning, by a Dame Gunnora Tull.",
    ],
    choices: [
      { label: "Take him on for the week, with a pole", pays: [{ gold: 60 }], gets: [{ foesCracked: 2, lasts: 3 }] },
      { label: "Buy him a drink, and ask what she taught him", pays: [{ gold: 45 }], gets: [{ draft: "uncommon" }] },
    ],
  },
  {
    id: "weight", act: 1, name: "A Penny to Guess the Weight", leave: "Let them guess",
    says: [
      "A dead stag on a trestle, and a penny a go to say what it weighs. It has been up since Tuesday. You know from here, to the pound. The man has seen your claw, and is putting the lid on the box.",
      "They have had a dead stag on a trestle since Tuesday, a penny a guess. “Not her,” says the man with the box, to everybody, before you have opened your mouth.",
    ],
    choices: [
      { label: "Say it, and take the box", pays: [{ health: 6 }], gets: [{ gold: 50 }] },
      { label: "Buy the stag", pays: [{ gold: 55 }], gets: [{ cast: 25, lasts: 4 }] },
    ],
  },
  // ---- Hasp ----
  {
    id: "yard", act: 2, name: "The Yard", who: "cheale", leave: "Say good morning",
    says: [
      "“Good morning, Yard. Eleven’s complained. He can see you asleep from his window, and he says it isn’t decent, a person just lying there where people can get at them.”",
      "“No fires in the rooms, no guests, and nothing boiled after nine. That’s none of it you, you’re the yard.” Mrs Cheale looks up at the sky. “I do have to charge for the three days.”",
    ],
    choices: [
      { label: "Stay the three days", pays: [{ gold: 50 }], gets: [{ health: 30 }] },
      { label: "Take a room, and sit up in it", pays: [{ health: 10 }], gets: [{ better: 2 }] },
      { label: "Have the egg. The egg is extra", pays: [{ gold: 35 }], gets: [{ most: 4 }] },
    ],
  },
  // Where Loy unlocked the door. The town has the story from him.
  {
    id: "dent", act: 2, name: "Number Twelve", who: "cheale", leave: "Say it looks comfortable",
    says: [
      "“And this is Twelve, where Dame Gunnora Tull lay soft eleven years ago, and walked out a new woman. It’s a shilling. Don’t touch the bed.” There is a dent in the bed. It is yours.",
      "“Her squire stood there, where you are. Three days and he never sat down. You don’t get that now.” The lock on Twelve was never forced. It was opened with the key.",
    ],
    choices: [
      { label: "Lie down in it", pays: [{ gold: 60 }], gets: [{ most: 7 }] },
      { label: "Look at the lock for some time", pays: [{ wears: 8, lasts: 3 }], gets: [{ might: 2, lasts: 3 }] },
    ],
  },
  {
    id: "butter", act: 2, name: "Soft, with Butter", leave: "Just the soup",
    says: [
      "The bill of fare says KNIGHT, SOFT, WITH BUTTER. You ask if it’s fresh. “He was upstairs on Tuesday,” says the waiter. “He rang down about the noise.”",
      "“It’s a very young knight, madam. You can cut him with a spoon.” The next table is having one between two. They have put his ring on the side of the plate.",
    ],
    choices: [
      { label: "Eat what’s put in front of you", pays: [{ curse: "grub_in" }], gets: [{ health: 32 }] },
      { label: "Sell the kitchen an arm", pays: [{ limb: 1, lasts: "act" }], gets: [{ gold: 125 }] },
      { label: "Go through the kitchen", pays: [{ health: 16 }], gets: [{ find: "relic" }] },
    ],
  },
  {
    id: "wall", act: 2, name: "Through the Wall", leave: "Tell him to push the bed against it",
    says: [
      "“Are you soft?” says the wall. “I’m soft. It’s my third day. There’s a man at my door who says he’s the man who minds my door. Only mine had a cough.”",
      "Somebody is knocking on the other side of the wall, low down, as if from a bed. “Would you go round and see who’s at my door?” it says. “I’d go myself.”",
    ],
    choices: [
      { label: "Go round", pays: [{ health: 16 }], gets: [{ gold: 110 }] },
      { label: "Go round, and cough", pays: [{ curse: "grit_in" }], gets: [{ find: "relic" }] },
    ],
  },
  {
    id: "locks", act: 2, name: "Good Locks", leave: "You sleep in the yard",
    says: [
      "“I’ve sold four hundred locks in this town, and my brother’s opened most of them. He says they’re good locks. We don’t talk about it at meals.”",
      "“That’s the best there is. It took my brother a week.” There is a brother, at the back, with his feet up. “Eight days,” he says.",
    ],
    choices: [
      { label: "Buy the one that took eight days", pays: [{ gold: 80 }], gets: [{ holds: 12, lasts: "run" }] },
      { label: "Have the brother see to your straps", pays: [{ holds: 8, lasts: "run" }], gets: [{ draft: "rare" }] },
    ],
  },
  // Most people leave the old one behind: they are bigger than it is.
  {
    id: "cupboard", act: 2, name: "Left in the Rooms", who: "cheale", leave: "Shut the cupboard",
    says: [
      "“People leave them. I hold them a month, and after that it’s storage. That was a Four. That was a Twenty, and very clean he was. I could do you the Twenty.”",
      "Mrs Cheale has nine people in a cupboard, standing up, with their backs open. “Not that one,” she says. “That’s Sixteen, he’s still in it. He’s behind with the rent.”",
    ],
    choices: [
      { label: "Wear the Twenty over your own", pays: [{ gold: 80 }], gets: [{ wears: 8, lasts: "act" }] },
      { label: "Carry the Four about with you", pays: [{ health: 9 }], gets: [{ cast: 24, lasts: 4 }] },
    ],
  },
  {
    id: "acres", act: 2, name: "Eleven Acres, South Side", who: "walkelin", leave: "Say you’re only looking",
    says: [
      "“Drains well. Faces south. My father shot over it.” Sir Walkelin Fettiplace is selling his eleven acres of the King, today if possible. “Why does everybody keep asking what happens Friday?”",
      "“I’d like to be out by Thursday,” says Sir Walkelin Fettiplace. “No particular reason. It’s sound land. It’s never once moved in my lifetime.”",
    ],
    choices: [
      { label: "Buy a square yard, and have it cut out", pays: [{ gold: 95 }], gets: [{ wears: 4, lasts: "run" }] },
      { label: "Find him somebody who hasn’t heard", pays: [{ curse: "grit_in" }], gets: [{ gold: 115 }] },
      { label: "Have lunch on it", pays: [], gets: [{ health: 12 }] },
    ],
  },
  {
    id: "left", act: 2, name: "A Left, Hardly Used", who: "lugg", leave: "Keep the one you have",
    says: [
      "“I did nine in the wood, and eight have written to thank me.” And the ninth? “His wife wrote.” Ivo Lugg has an arm on the table, longer than yours. “It’s a left,” he says.",
      "“It’s a left. One owner. He’d only just got it how he liked it.” Ivo Lugg holds it up against yours, and it is a foot too long. “You’d lean,” he says. “People lean.”",
    ],
    choices: [
      { label: "Have it put on", pays: [{ most: 8 }], gets: [{ might: 1, lasts: "run" }] },
      { label: "Sell him the pair of yours", pays: [{ limb: 2, lasts: 3 }], gets: [{ gold: 130 }] },
      { label: "Have him look at the rest of you", pays: [{ gold: 45 }], gets: [{ health: 28 }] },
    ],
  },
  {
    id: "fourth", act: 2, name: "The Fourth Plate", who: "thrupp", leave: "You went in where you went in",
    says: [
      "“Is this yours? You went in at the third plate.” Annis Thrupp has been taking it apart since six. “Everybody goes in at the third. Go in at the fourth and it comes off like a lid.”",
      "“Lift,” says Annis Thrupp. She is inside a beetle to the shoulder. “Higher. They sent me a boy for this, and he’s gone home.” You lift. “You can stop on if you like,” she says.",
    ],
    choices: [
      { label: "Have her show you the fourth", pays: [{ gold: 55 }], gets: [{ better: 2 }] },
      { label: "Hold the other end till she’s done", pays: [{ wears: 8, lasts: 2 }], gets: [{ gold: 95 }] },
    ],
  },
  {
    id: "steps", act: 2, name: "Dame Gunnora Tull Will Speak", who: "loy", leave: "Clap",
    says: [
      "“Know who minds your door,” says Dame Gunnora Tull, from the steps, to six hundred people. “I always have.” She looks very well. She sees you at the back, and lifts her left a little, to remind you.",
      "Dame Gunnora Tull is signing her likeness, a shilling each, and the queue goes round the corner. You have signed some yourself. People bring them back. They say the G is wrong.",
    ],
    choices: [
      { label: "Get your left up", pays: [{ most: 4 }], gets: [{ wears: 6, lasts: "act" }] },
      { label: "Sign two hundred round the corner", pays: [{ limb: 1, lasts: 2 }], gets: [{ gold: 100 }] },
      { label: "Say that it’s you", pays: [{ health: 15 }], gets: [{ might: 2, lasts: 3 }] },
    ],
  },
  {
    id: "song", act: 2, name: "Nine Verses", leave: "Finish your drink",
    says: [
      "They are singing about you in the taproom. You have the wrong arm in it, and a sister. There are nine verses, and a hat.",
      "The taproom can’t agree which of Dame Gunnora Tull’s arms was the big one. It is going to a show of hands.",
    ],
    choices: [
      { label: "Learn one of your own blows off it", pays: [{ gold: 50 }], gets: [{ draft: "uncommon" }] },
      { label: "Stand the room a drink", pays: [{ gold: 40 }], gets: [{ health: 24 }] },
      { label: "Put them right about the arm", pays: [{ health: 11 }], gets: [{ better: 1 }] },
    ],
  },
  // ---- the King ----
  {
    id: "clerk", act: 3, name: "Somebody Else", who: "clerk", leave: "Go round by the kitchens",
    says: [
      "“Dame Gunnora Tull went in at ten past nine. I’ve got her down here.” The clerk turns the list round, so that you can see it. “You’ll have to be somebody else.”",
      "“Name?” You tell him. “She’s in,” says the clerk. He is sorry about it, and goes down the list with his pen. “I’ve a Sir Lambert Voyle who hasn’t turned up.”",
    ],
    choices: [
      { label: "Be Sir Lambert, and have his dinner", pays: [{ most: 4 }], gets: [{ health: 40 }] },
      { label: "Sell Sir Lambert’s place", pays: [{ curse: "grit_in" }], gets: [{ gold: 125 }] },
      { label: "Write yourself in above her", pays: [{ foesMight: 1, lasts: 2 }], gets: [{ might: 2, lasts: 5 }] },
    ],
  },
  // Loy's rooms. He has not slept behind a door since, either.
  {
    id: "rooms", act: 3, name: "The Champion’s Rooms", leave: "Leave it as you found it",
    says: [
      "In the champion’s desk are eleven years of letters to you, with copies of the answers. They are good answers. Your mother died in the spring. You sent lilies.",
      "The champion’s bedroom has hinges, and no door. “She had it off the first winter,” says the maid. “And the one at the bottom of the stairs. She says it’s for the air.”",
    ],
    choices: [
      { label: "Sit down and read all of it", pays: [{ wears: 10, lasts: 2 }], gets: [{ most: 9 }] },
      { label: "Take what’s yours", pays: [{ foesMight: 1, lasts: 3 }], gets: [{ find: "relic" }] },
      { label: "Sleep in the bed", pays: [{ curse: "grit_in" }], gets: [{ health: 40 }] },
    ],
  },
  {
    id: "vinegar", act: 3, name: "Forty Gallons of Malt", leave: "Mind the buckets",
    says: [
      "“Does it hurt him?” you ask. The man with the bucket has poured vinegar down the King’s seams since Monday, and he stops to think. “He’s never said.”",
      "“It’s to loosen him. It’s malt. We did try wine, and he came up in lumps.” They hand the buckets along a chain, up the stairs, and tip them down the King.",
    ],
    choices: [
      { label: "Have a bucket down your own", pays: [{ wears: 10, lasts: "act" }], gets: [{ might: 2, lasts: "act" }] },
      { label: "Carry one off with you", pays: [{ holds: 8, lasts: "act" }], gets: [{ foesCracked: 2, lasts: 4 }] },
    ],
  },
  {
    id: "neck", act: 3, name: "Spoken For", who: "pask", leave: "Leave him to his sums",
    says: [
      "“He’s spoken for, the King. Every yard of him. Dame Gunnora put her name down in August. She’s been up twice to measure the neck.”",
      "“It’s the biggest there’s ever been, and I’ve nine carts.” Hamo Pask has paced the King from the collar to the hip. He has written it up one sleeve, and is on the other.",
    ],
    choices: [
      { label: "Show him where it will split", pays: [{ health: 16 }], gets: [{ gold: 135 }] },
      { label: "Sell him two of yours now, for Saturday", pays: [{ limb: 2, lasts: "act" }], gets: [{ find: "relic" }] },
    ],
  },
  {
    id: "stairs", act: 3, name: "Mind the Ninth Step", who: "walkelin", leave: "Wipe your feet",
    says: [
      "“Mind the ninth step, that’s him. Up to there it’s the Crown’s. From the rug on, it’s me.” Sir Walkelin Fettiplace has asked you to use the edge.",
      "“If it all comes off on Friday, do I own it where it falls, or do I own what’s underneath? I’ve asked. They gave me a glass of sherry.”",
    ],
    choices: [
      { label: "Tell him what’s underneath", pays: [{ health: 9 }], gets: [{ better: 2 }] },
      { label: "Buy the rug, and what it’s on", pays: [{ gold: 110 }], gets: [{ wears: 12, lasts: "act" }] },
      { label: "Have the sherry", pays: [], gets: [{ health: 12 }] },
    ],
  },
  {
    id: "saw", act: 3, name: "A Second Opinion", who: "lugg", leave: "Say you’d ask somebody else",
    says: [
      "“They want a price for his left arm. They think he’d come out quicker.” Ivo Lugg looks along the ceiling, and then at the saw. “I’ve told them I’ve only the one.”",
      "“I had a letter from a man’s wife. She was upset to begin with. She’s written again. She says it’s quieter.” Ivo Lugg is boiling things, in the King’s second-best kettle.",
    ],
    choices: [
      { label: "Lose the small one, and stop minding it", pays: [{ limb: 1, lasts: "run" }], gets: [{ might: 2, lasts: "run" }] },
      { label: "Be set properly, by daylight", pays: [{ gold: 60 }], gets: [{ health: 36 }] },
    ],
  },
  {
    id: "tape", act: 3, name: "Nothing That Size", who: "cheale", leave: "Wish her luck",
    says: [
      "“He’ll want three days, and nobody’s thought where. I’ve said I’ve nothing that size.” Mrs Cheale has a tape measure, and has got as far as one ear. “I’ve said there’s the yard.”",
      "“I’ve let him the town. All four hundred, three days, in advance. He’s to have his feet in the river, and no visitors. I’ve come to go through the rules with him.”",
    ],
    choices: [
      { label: "Take the other end of the tape", pays: [{ wears: 10, lasts: 2 }], gets: [{ gold: 120 }] },
      { label: "Let her see to your back", pays: [{ gold: 65 }], gets: [{ holds: 12, lasts: "run" }] },
    ],
  },
  {
    id: "price", act: 3, name: "What He Weighs", who: "thrupp", leave: "Say you never touched him",
    says: [
      "“They want him priced. I said what’s he weigh, and they said it’s treason to know.” Annis Thrupp puts her pencil down. “You’d know,” she says.",
      "“Fourth plate,” says Annis Thrupp, looking up at the King. “Same as anything. You’d want a ladder.”",
    ],
    choices: [
      { label: "Tell her, to the pound", pays: [{ foesMight: 1, lasts: 3 }], gets: [{ gold: 130 }] },
      { label: "Hold her bag, and watch her hands", pays: [{ health: 14 }], gets: [{ draft: "rare" }] },
    ],
  },
  {
    id: "notice", act: 3, name: "Until Further Notice", leave: "Stand up straight",
    says: [
      "Nobody is to sit down until further notice. It has been up since March, and it is signed by the King. An old lord asks whether you would mind being leaned on.",
      "Nobody is to sit down until further notice. “There was further notice,” says an old lord, holding on to a curtain. “In June. It was about hats.”",
    ],
    choices: [
      { label: "Be leaned on, for money", pays: [{ health: 15 }], gets: [{ gold: 130 }] },
      { label: "Sit down", pays: [{ foesMight: 1, lasts: 2 }], gets: [{ health: 34 }] },
    ],
  },
  {
    id: "four", act: 3, name: "The King at Four", leave: "Walk on to the King at Five",
    says: [
      "They keep his old ones in a gallery, smallest first. At four he was as big as a cow. There is a dent in that one, low down, the size of a man’s boot.",
      "“He didn’t want to come out of that one,” says the attendant, at the King at Four. It has been opened from the outside, with something. “He’s been no trouble since.”",
    ],
    choices: [
      { label: "Get in, and sleep there. It has no door", pays: [{ gold: 55 }], gets: [{ health: 36 }] },
      { label: "Take it with you", pays: [{ health: 12 }], gets: [{ cast: 34, lasts: 5 }] },
    ],
  },
];
