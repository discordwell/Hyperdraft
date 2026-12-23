// The stops where nobody fights. At most 45 words before the choices. A choice is data (mechanics/road.ts): what it
// takes, then what it gives, both on its button before it is pressed. Where `says` has several, a run is told one of
// them and the next run may be told another. Walking on costs nothing. `after` is the last thing
// said or seen there, on the page that shows what the choice did (`cameAt`): it says nothing that page shows.

import type { EventDef } from "../mechanics/road.ts";

export const EVENTS: readonly EventDef[] = [
  // ---- Hanger Wood ----
  // Pismires do this: whatever smells dead goes on the heap, alive or not, and goes back there until it smells right.
  {
    id: "heap", act: 1, name: "The Heap", leave: "Get off and run",
    says: [
      "You trod in something. To a pismire you now smell dead, and four of them have put you on the heap with the others. You got off. They have put you back.",
      "Pismires carry out whatever smells dead. This morning that is a shrew, six of their own, and you. You have said you are well. One of them has gone back for your glove.",
    ],
    choices: [
      { label: "Lie there till dark", pays: [{ wears: 6, lasts: 2 }], gets: [{ health: 18 }], after: "By dark you smell of yourself again. They carry you off the heap, and drop you in the road." },
      { label: "Go through the heap", pays: [{ health: 7 }], gets: [{ gold: 65 }], after: "Most of it had been a carter’s. One of the others wasn’t dead either." },
      { label: "Take one of the others with you", pays: [{ curse: "grit_in" }], gets: [{ stands: 15, lasts: 4 }], after: "They come after you for it as far as the stream." },
    ],
  },
  {
    id: "scales", act: 1, name: "Plate by the Pound", who: "pask", leave: "Keep it on",
    says: [
      "“Blue. Fluted. Grown, not bought. I’d go seven a pound for what you stand in. You’d want it back, they all do. I don’t do back.”",
      "“Forty-one pound, on you. Thirty-eight off. There’s always a bit stays with the person. I pay on the thirty-eight.”",
    ],
    choices: [
      { label: "Sell him the shoulders", pays: [{ wears: 6, lasts: 5 }], gets: [{ gold: 90 }], after: "“I’ll be by for the rest,” he says. “No hurry.”" },
      { label: "Sell him the small arm", pays: [{ limb: 1, lasts: "run" }], gets: [{ find: "relic" }], after: "“I’ve not the money on me for an arm,” he says. “Have something off the cart.”" },
    ],
  },
  // Crab's eyes were a stomach powder: the two stones a crayfish lays up inside itself before it moults, ground.
  {
    id: "stones", act: 1, name: "Good for the Stomach", leave: "Keep yours",
    says: [
      "He sells stones for the stomach, out of a tray. “They’re out of crayfish,” he says. You know what they’re out of. You have two.",
      "The tray says CRAB’S EYES. They are not eyes. “Lovely for the stomach,” he says. “Do you get stones at all?”",
    ],
    choices: [
      { label: "Sell him your own", pays: [{ card: "eyes" }], gets: [{ gold: 45 }], after: "He puts them in the tray with the others. You couldn’t say now which were yours." },
      { label: "Eat a spoonful", pays: [{ gold: 35 }], gets: [{ most: 6 }], after: "“Twice a day,” he says, “and don’t lie down.”" },
      { label: "Buy the big one", pays: [{ gold: 75 }], gets: [{ relic: "stone" }], after: "“That one wasn’t a crayfish,” he says." },
    ],
  },
  {
    id: "mantel", act: 1, name: "A Space over the Mantel", who: "walkelin", leave: "Leave him to it",
    says: [
      "He has lost his horse and the beast. He looks at your claw. “I’ve twelve guests coming and a space over the mantel. Did I kill anything this morning, do you think?”",
      "“You’d know. I put the spear in and it went on eating. Is that usual?” He has a clean spear, and twelve guests at six.",
    ],
    choices: [
      { label: "Sell him an arm for the wall", pays: [{ limb: 1, lasts: 5 }], gets: [{ gold: 75 }], after: "“I’ll say it put up a fight,” he says. “Did it? I’ll say it did.”" },
      { label: "Let him try the spear on you", pays: [{ wears: 10, lasts: 1 }, { health: 4 }], gets: [{ better: 1 }], after: "“That’s what it did this morning,” he says, looking at the end of the spear." },
    ],
  },
  {
    id: "trestle", act: 1, name: "Plates Set, Limbs Off", who: "lugg", leave: "Stay as you are",
    says: [
      "“I can set it or have it off,” he says. “Off’s cheaper. You’ll grow another, you people always do.”",
      "“Does that hurt? That’s only where I’m holding it. Does that?” He has set nine since breakfast, on a trestle by the road. You ask how they are. “They were all right when they left.”",
    ],
    choices: [
      { label: "Lose it", pays: [{ limb: 1, lasts: 3 }], gets: [{ health: 18 }], after: "He puts it in the bucket. “Was that the one?” he says." },
      { label: "Have it set", pays: [{ gold: 45 }], gets: [{ wears: 3, lasts: "run" }], after: "“Don’t put any weight on it,” he says. “Or do. I’d be interested.”" },
      { label: "Let the boy practise", pays: [{ health: 3 }], gets: [{ without: "cut" }], after: "“That’s not how I showed you,” he tells the boy. “It’s better.”" },
    ],
  },
  {
    id: "crown", act: 1, name: "The Crown", leave: "Sleep in a field",
    says: [
      "“Dame Gunnora’s upstairs,” says the landlord, “and she’s a good foot taller than you. Don’t take it hard. We get two or three of you a year.”",
      "There is a Dame Gunnora in the best room already. The landlord has seen her plate, and now he has seen yours. “It’s a nice copy,” he says. “I’d mend the left side.”",
    ],
    choices: [
      { label: "Eat, and put it on her bill", pays: [], gets: [{ health: 10 }], after: "You sign for it. The landlord holds it up against hers, and says yours is close." },
      { label: "Get as far as the landing", pays: [{ health: 16 }], gets: [{ find: "relic" }], after: "The man on the landing was asleep, and then he wasn’t. This was outside her door, to be cleaned." },
      { label: "Wrestle the room for money", pays: [{ limb: 1, lasts: 2 }], gets: [{ gold: 60 }], after: "Nobody in there had seen an arm come off before. They paid up." },
    ],
  },
  // Whoever has cast lies soft for three days, and the door is all there is between him and everybody.
  {
    id: "foot", act: 1, name: "A Hut with the Door Shut", leave: "Say it was nobody",
    says: [
      "“Two days gone,” says whoever is on the other end of the foot. “It’s meant to be three. Are you stopping out there long? Only something’s been at the wood.”",
      "“I’ve nothing on,” says a voice behind the door. “If it’s about the rent, I’m paid up. If it’s the other thing, I’ve got a spade.” He has not got a spade.",
    ],
    choices: [
      { label: "Mind the door till it’s light", pays: [{ health: 18 }], gets: [{ better: 2 }], after: "“Was there anything?” says the voice in the morning. You say there wasn’t, and wipe down the door." },
      { label: "Buy his old plate, and wear it over yours", pays: [{ gold: 30 }], gets: [{ wears: 6, lasts: 5 }], after: "He passes it out round the door, a piece at a time. It’s still warm." },
      { label: "Open it", pays: [{ curse: "grit_in" }], gets: [{ gold: 95 }], after: "The rent was on the table, in a jug. He had been paid up." },
    ],
  },
  // Snails and woodlice rasp chalk for the lime in it: it is what a shell is made of.
  {
    id: "lick", act: 1, name: "The Lick", leave: "Go round",
    says: [
      "The hollows are from tongues. Everything in the wood comes here for its plate. There is one at your height, and it is wet.",
      "Shell is chalk, so they come here and lick it, and nobody fights at the bank. There is a snail in your place. It has seen you. It is not hurrying.",
    ],
    choices: [
      { label: "Take your turn at it", pays: [{ most: 3 }], gets: [{ wears: 3, lasts: "run" }], after: "The snail gets there about noon, and has the place next to yours." },
      { label: "Eat it by the handful", pays: [{ curse: "grit_in" }], gets: [{ wears: 5, lasts: "run" }], after: "You are the only one there using her hands." },
    ],
  },
  {
    id: "squires", act: 1, name: "Squires, by the Year", leave: "You’ve had one",
    says: [
      "They have their references on their knees. The one at the end has very good ones. You read them. They are from you.",
      "“Can you lock a door?” He can. “And leave it locked?” He looks along the bench at the others. It has been asked already this morning, by a Dame Gunnora Tull.",
    ],
    choices: [
      { label: "Take him on for the week, with a pole", pays: [{ gold: 30 }], gets: [{ foesCracked: 2, lasts: 4 }], after: "“What do I do with the pole?” he says. You tell him. He writes it down." },
      { label: "Buy him a drink, and ask what she taught him", pays: [{ gold: 25 }], gets: [{ draft: "uncommon" }], after: "“She said it was her own, that one,” he says. It’s yours. You’d forgotten it." },
    ],
  },
  {
    id: "weight", act: 1, name: "A Penny to Guess the Weight", leave: "Let them guess",
    says: [
      "The stag has been dead since Sunday. You know from here, to the pound. The man has seen your claw, and is putting the lid on the box.",
      "“Not her,” says the man with the box, to everybody, before you have opened your mouth.",
    ],
    choices: [
      { label: "Say it, and take the box", pays: [{ health: 6 }], gets: [{ gold: 60 }], after: "You were right, to the pound. The man did not let go of the box at once." },
      { label: "Buy the stag", pays: [{ gold: 75 }], gets: [{ stands: 15, lasts: 4 }], after: "“What do you want him for?” says the man. You want something to stand behind." },
    ],
  },
  // ---- Hasp ----
  {
    id: "yard", act: 2, name: "The Yard", who: "cheale", leave: "Say good morning",
    says: [
      "“Good morning, Yard. Fourteen’s complained. He can see you asleep from his window, and he says it isn’t decent, a person just lying there where people can get at them.”",
      "“No guests, and nothing boiled after nine. That’s none of it you, you’re the yard.” She looks up at the sky. “I do have to charge for the three days.”",
    ],
    choices: [
      { label: "Stay the three days", pays: [{ gold: 70 }], gets: [{ health: 26 }], after: "“You’ve left it very tidy,” she says. “I’ve put you down for the grass.”" },
      { label: "Take a room, and sit up in it", pays: [{ health: 4 }], gets: [{ better: 2 }], after: "“Bed’s not been slept in,” she says. “I can’t take that off, I’m afraid.”" },
      { label: "Have the egg. The egg is extra", pays: [{ gold: 35 }], gets: [{ most: 5 }], after: "“I’ve taken the top off for you,” she says. “That’s not extra.”" },
    ],
  },
  // Where Loy unlocked the door. The town has the story from him.
  {
    id: "dent", act: 2, name: "Number Twelve", who: "cheale", leave: "Say it looks comfortable",
    says: [
      "“And this is Twelve, where Dame Gunnora Tull lay soft eleven years ago, and walked out a new woman. It’s a shilling. Don’t touch the bed.” The dent in it is yours.",
      "“Her squire stood there, where you are. Three days and he never sat down. You don’t get that now.” There is not a scratch on the lock of Twelve. He had the key.",
    ],
    choices: [
      { label: "Lie down in it", pays: [{ gold: 60 }], gets: [{ most: 7 }], after: "It still fits. “You’ll have to get up now,” she says. “There’s people waiting.”" },
      { label: "Look at the lock for some time", pays: [{ wears: 5, lasts: 3 }], gets: [{ might: 2, lasts: 3 }], after: "“It’s a good lock,” she says. “Nobody’s ever broken it.”" },
    ],
  },
  {
    id: "butter", act: 2, name: "Soft, with Butter", leave: "Just the soup",
    says: [
      "The bill of fare says KNIGHT, SOFT, WITH BUTTER. You ask if it’s fresh. “He was upstairs on Tuesday,” says the waiter. “He rang down about the noise.”",
      "“It’s a very young knight, madam. You can cut him with a spoon.” The next table is having one between two.",
    ],
    choices: [
      { label: "Eat what’s put in front of you", pays: [{ curse: "grit_in" }], gets: [{ health: 32 }], after: "There’s a ring in it. The waiter asks if you’d like that wrapped." },
      { label: "Sell the kitchen an arm", pays: [{ limb: 1, lasts: 5 }], gets: [{ gold: 125 }], after: "It’s on the bill of fare before you’re out of the door. It’s dearer than the knight." },
      { label: "Go through the kitchen", pays: [{ health: 8 }], gets: [{ find: "relic" }], after: "The cook took you for the order. This was on the shelf over the pans." },
    ],
  },
  {
    id: "wall", act: 2, name: "Through the Wall", leave: "Tell him to push the bed against it",
    says: [
      "“Are you soft?” says the wall. “I’m soft. It’s my third day. There’s a man at my door who says he’s the man who minds my door. Only mine had a cough.”",
      "Somebody is knocking on the other side of the wall, low down, as if from a bed. “Would you go round and see who’s at my door?” it says. “I’d go myself.”",
    ],
    choices: [
      { label: "Go round", pays: [{ health: 6 }], gets: [{ gold: 110 }], after: "There were two of them. “It’s under the mat,” says the wall, when you tell it. “Have what you like.”" },
      { label: "Go round, and cough", pays: [{ curse: "grit_in" }], gets: [{ find: "relic" }], after: "“Oh, it’s you,” says the wall, and tells you where things are." },
    ],
  },
  {
    id: "locks", act: 2, name: "Good Locks", leave: "You sleep in the yard",
    says: [
      "“I’ve sold four hundred locks in this town, and my brother’s opened most of them. He says they’re good locks. We don’t talk about it at meals.”",
      "“That’s the best there is. It took my brother a week.” “Eight days,” says his brother.",
    ],
    choices: [
      { label: "Buy the one that took eight days", pays: [{ gold: 60 }], gets: [{ holds: 12, lasts: "run" }, { wears: 4, lasts: "run" }], after: "“Don’t lose the key,” he says. His brother says it doesn’t matter." },
      { label: "Have the brother see to your straps", pays: [{ wears: 6, lasts: 2 }], gets: [{ draft: "rare" }], after: "He has them undone before you’ve finished asking. He gives you most of them back." },
    ],
  },
  // Most people leave the old one behind: they are bigger than it is.
  {
    id: "cupboard", act: 2, name: "Left in the Rooms", who: "cheale", leave: "Shut the cupboard",
    says: [
      "“People leave them. I hold them a month, and after that it’s storage. That was a Four. That was a Twenty, and very clean he was. I could do you the Twenty.”",
      "“I keep them in the cupboard till they’re sent for. Not that one, that’s Sixteen, he’s still in it. He’s behind with the rent.”",
    ],
    choices: [
      { label: "Wear the Twenty over your own", pays: [{ gold: 60 }], gets: [{ wears: 8, lasts: 5 }], after: "“He’d have liked to see it used,” she says. “He’s in Nine.”" },
      { label: "Carry the Four about with you", pays: [{ health: 9 }], gets: [{ stands: 12, lasts: 3 }], after: "“Mind the third stair with it,” she says. You find the third stair." },
    ],
  },
  {
    id: "acres", act: 2, name: "Eleven Acres, South Side", who: "walkelin", leave: "Say you’re only looking",
    says: [
      "“Drains well. Faces south. My father shot over it.” He is selling his part of the King, today if possible. “Why does everybody keep asking what happens Friday?”",
      "“I’d like to be out by Thursday,” he says. “No particular reason. It’s sound land. It’s never once moved in my lifetime.”",
    ],
    choices: [
      { label: "Buy a square yard, and have it cut out", pays: [{ gold: 60 }], gets: [{ wears: 4, lasts: "run" }], after: "“Which yard?” he says. “Not that one. I was married on that one.”" },
      { label: "Find him somebody who hasn’t heard", pays: [{ curse: "grit_in" }], gets: [{ gold: 150 }], after: "She was up from the coast, and it was for the children. She paid cash." },
      { label: "Have lunch on it", pays: [], gets: [{ health: 10 }], after: "“It went down a bit, just then,” he says. “Did you feel that?”" },
    ],
  },
  {
    id: "left", act: 2, name: "A Left, Hardly Used", who: "lugg", leave: "Keep the one you have",
    says: [
      "“I did nine in the wood, and eight have written to thank me.” And the ninth? “His wife wrote.”",
      "“It’s a left. One owner. He’d only just got it how he liked it.” It is a foot longer than yours. “You’d lean,” he says. “People lean.”",
    ],
    choices: [
      { label: "Have it put on", pays: [{ most: 6 }], gets: [{ might: 1, lasts: "run" }], after: "“It’ll want to do things its own way at first,” he says. “Let it.”" },
      { label: "Sell him the pair of yours", pays: [{ limb: 2, lasts: 3 }], gets: [{ gold: 130 }], after: "“I’ve a man waiting for these,” he says. “Well. He’s lying down.”" },
      { label: "Have him look at the rest of you", pays: [{ gold: 70 }], gets: [{ health: 28 }], after: "“You’ve a very good heart,” he says. “If you ever wanted to.”" },
    ],
  },
  {
    id: "fourth", act: 2, name: "The Fourth Plate", who: "thrupp", leave: "You went in where you went in",
    says: [
      "“Is this yours? You went in at the third plate.” She has been taking it apart since six. “Everybody goes in at the third. Go in at the fourth and it comes off like a lid.”",
      "“Lift. Higher. They sent me a boy for this, and he’s gone home.” You lift. “You can stop on if you like,” she says.",
    ],
    choices: [
      { label: "Have her show you the fourth", pays: [{ gold: 40 }], gets: [{ better: 2 }], after: "“Count from the top,” she says. “They all count from the bottom, and then they come to me.”" },
      { label: "Hold the other end till she’s done", pays: [{ wears: 8, lasts: 2 }], gets: [{ gold: 95 }], after: "“That’s your half,” she says. “It isn’t half. But you only lifted.”" },
    ],
  },
  {
    id: "steps", act: 2, name: "Dame Gunnora Tull Will Speak", who: "loy", leave: "Clap",
    says: [
      "“Know who minds your door,” says Dame Gunnora Tull, from the steps, to six hundred people. “I always have.” She looks very well. She sees you at the back, and lifts her left a little, to remind you.",
      "Dame Gunnora Tull is signing her likeness, a shilling each, and the queue goes round the corner. You have signed some yourself. People bring them back. They say the G is wrong.",
    ],
    choices: [
      { label: "Get your left up", pays: [{ most: 4 }], gets: [{ wears: 6, lasts: 5 }], after: "Six hundred people put their left up. They think it’s the salute." },
      { label: "Sign two hundred round the corner", pays: [{ limb: 1, lasts: 2 }], gets: [{ gold: 80 }], after: "Nobody brings one back. By the end your own G is going." },
      { label: "Say that it’s you", pays: [{ health: 7 }], gets: [{ might: 2, lasts: 4 }], after: "“There’s always one,” says a man, and hits you with his hat. The others hadn’t brought hats." },
    ],
  },
  {
    id: "song", act: 2, name: "Nine Verses", leave: "Finish your drink",
    says: [
      "They are singing about you in the taproom. You have the wrong arm in it, and a sister. There are nine verses, and you die in the last.",
      "The taproom can’t agree which of Dame Gunnora Tull’s arms was the big one. You have it on the table in front of you.",
    ],
    choices: [
      { label: "Learn one of your own blows off it", pays: [{ gold: 25 }], gets: [{ draft: "uncommon" }], after: "It’s in the fourth verse. You had never thought of doing it that way round." },
      { label: "Stand the room a drink", pays: [{ gold: 60 }], gets: [{ health: 24 }], after: "They sing it again for you, and ask if you knew her." },
      { label: "Put them right about the arm", pays: [{ health: 4 }], gets: [{ better: 2 }], after: "They have changed it. It doesn’t rhyme now, and they blame you." },
    ],
  },
  // ---- the King ----
  {
    id: "clerk", act: 3, name: "Somebody Else", who: "clerk", leave: "Go round by the kitchens",
    says: [
      "“Dame Gunnora Tull went in at ten past nine. I’ve got her down here. You’ll have to be somebody else.”",
      "“Name?” You tell him. “She’s in,” says the clerk. He is sorry about it, and goes down the list with his pen. “I’ve a Sir Lambert Voyle who hasn’t turned up.”",
    ],
    choices: [
      { label: "Be Sir Lambert, and have his dinner", pays: [{ most: 6 }], gets: [{ health: 34 }], after: "Two people at the table ask after your leg. Nobody asks if you’re him." },
      { label: "Sell Sir Lambert’s place", pays: [{ curse: "grit_in" }], gets: [{ gold: 190 }], after: "Sir Lambert turns up while you’re counting it." },
      { label: "Write yourself in above her", pays: [{ foesMight: 1, lasts: 2 }], gets: [{ might: 2, lasts: 5 }], after: "“I’ve two of her now,” says the clerk. “They’ll want to see both.”" },
    ],
  },
  // Loy's rooms. He has not slept behind a door since, either.
  {
    id: "rooms", act: 3, name: "The Champion’s Rooms", leave: "Leave it as you found it",
    says: [
      "In the champion’s desk are eleven years of letters to you, with copies of the answers. They are good answers. Your mother died in the spring. You sent lilies.",
      "“She had the door off the first winter,” says the maid. “And the one at the bottom of the stairs. She says it’s for the air.”",
    ],
    choices: [
      { label: "Sit down and read all of it", pays: [{ wears: 10, lasts: 2 }], gets: [{ most: 9 }], after: "The last answer isn’t finished. It says that you are well, and sleep." },
      { label: "Take what’s yours", pays: [{ foesMight: 1, lasts: 1 }], gets: [{ find: "relic" }], after: "“She said somebody would come for that,” says the maid." },
      { label: "Sleep in the bed", pays: [{ curse: "grit_in" }], gets: [{ health: 34 }], after: "The maid brings the hot water up at six. She doesn’t say anything about it being you." },
    ],
  },
  {
    id: "vinegar", act: 3, name: "Forty Gallons of Malt", leave: "Mind the buckets",
    says: [
      "“Does it hurt him?” you ask. The man with the bucket stops to think. He has poured vinegar down the King since Monday. “He’s never said.”",
      "“It’s to loosen him. It’s malt. We did try wine, and he came up in lumps.”",
    ],
    choices: [
      { label: "Have a bucket down your own", pays: [{ wears: 6, lasts: 5 }], gets: [{ might: 2, lasts: 5 }], after: "You see what he means about the King. You don’t say anything either." },
      { label: "Carry one off with you", pays: [{ holds: 6, lasts: 5 }], gets: [{ foesCracked: 2, lasts: 4 }], after: "“I’ll need the bucket back,” he says. “They’re the King’s.”" },
    ],
  },
  {
    id: "neck", act: 3, name: "Spoken For", who: "pask", leave: "Leave him to his sums",
    says: [
      "“He’s spoken for, the King. Every yard of him. Dame Gunnora put her name down in August. She’s been up twice to measure the neck.”",
      "“It’s the biggest there’s ever been, and I’ve five carts.”",
    ],
    choices: [
      { label: "Show him where it will split, and be paid in plate", pays: [{ health: 5 }], gets: [{ wears: 10, lasts: "run" }], after: "The King moved while you were up there. Pask had his chalk on the place already." },
      { label: "Sell him two of yours now, for Saturday", pays: [{ limb: 2, lasts: 1 }], gets: [{ find: "relic" }], after: "“Saturday, then,” he says. He has put string round them." },
    ],
  },
  {
    id: "stairs", act: 3, name: "Mind the Sixth Step", who: "walkelin", leave: "Wipe your feet",
    says: [
      "“Up to the fifth it’s the Crown’s. From the rug on, it’s me.” He has asked you to use the edge.",
      "“If it all comes off on Friday, do I own it where it falls, or do I own what’s underneath? I’ve asked. They gave me a glass of sherry.”",
    ],
    choices: [
      { label: "Tell him what’s underneath", pays: [{ health: 3 }], gets: [{ might: 2, lasts: 2 }], after: "“I’d rather you hadn’t said,” he says. He sits down, on the fifth." },
      { label: "Buy the rug, and what it’s on", pays: [{ gold: 90 }], gets: [{ wears: 12, lasts: 5 }], after: "“It’s only a rug if it’s on something,” he says. He helps you cut round it." },
      { label: "Have the sherry", pays: [], gets: [{ health: 12 }], after: "“They gave me the small glass,” he says. “Is yours the small glass?”" },
    ],
  },
  {
    id: "saw", act: 3, name: "A Second Opinion", who: "lugg", leave: "Say you’d ask somebody else",
    says: [
      "“They want a price for his left arm. They think he’d come out quicker. I’ve told them I’ve only the one saw.”",
      "“I had a letter from a man’s wife. She was upset to begin with. She’s written again. She says it’s quieter.”",
    ],
    choices: [
      { label: "Lose the small one, and stop minding it", pays: [{ limb: 1, lasts: "run" }], gets: [{ might: 2, lasts: "run" }], after: "“That’s you done with it,” he says. “I’ll see it goes to somebody.”" },
      { label: "Be set properly, by daylight", pays: [{ gold: 90 }], gets: [{ health: 32 }], after: "“Who did this last?” he says. He did." },
    ],
  },
  {
    id: "tape", act: 3, name: "Nothing That Size", who: "cheale", leave: "Wish her luck",
    says: [
      "“He’ll want three days, and nobody’s thought where. I’ve said I’ve nothing that size. I’ve said there’s the yard.”",
      "“I’ve let him the town. All four hundred, three days, in advance. He’s to have his feet in the river, and no visitors. I’ve come to go through the rules with him.”",
    ],
    choices: [
      { label: "Take the other end of the tape", pays: [{ wears: 6, lasts: 1 }], gets: [{ gold: 150 }], after: "“Call it four hundred,” she says. “I’ll have to charge for the river.”" },
      { label: "Let her see to your back", pays: [{ gold: 65 }], gets: [{ wears: 5, lasts: "run" }], after: "“There’s a gap there you could post a letter through,” she says. There was." },
    ],
  },
  {
    id: "price", act: 3, name: "What He Weighs", who: "thrupp", leave: "Say you never touched him",
    says: [
      "“They want him priced. I said what’s he weigh, and they said it’s treason to know. You’d know.”",
      "“Fourth plate,” she says. “Same as anything. You’d want a ladder.”",
    ],
    choices: [
      { label: "Tell her, to the pound", pays: [{ foesMight: 1, lasts: 1 }], gets: [{ gold: 170 }], after: "She doesn’t write it down. “I never asked you,” she says." },
      { label: "Hold her bag, and watch her hands", pays: [{ health: 4 }], gets: [{ foesCracked: 2, lasts: 3 }], after: "“You were looking at my face,” she says. “Look at the hands.” She does it again." },
    ],
  },
  {
    id: "notice", act: 3, name: "Until Further Notice", leave: "Stand up straight",
    says: [
      "Nobody is to sit down until further notice. It has been up since March, and it is signed by the King. An old lord asks whether you would mind being leaned on.",
      "Nobody is to sit down until further notice. “There was further notice,” says an old lord. “In June. It was about hats.”",
    ],
    choices: [
      { label: "Be leaned on, for money", pays: [{ health: 3 }], gets: [{ gold: 160 }], after: "There were nine of them by dinner, and one was asleep." },
      { label: "Sit down", pays: [{ foesMight: 1, lasts: 2 }], gets: [{ health: 34 }], after: "They all sit. Then the door opens, and they are all up again, and you aren’t." },
    ],
  },
  {
    id: "four", act: 3, name: "The King at Four", leave: "Walk on to the King at Five",
    says: [
      "They keep his old ones. At four he was as big as a cow. There is a dent in that one, low down, the size of a man’s boot.",
      "“He didn’t want to come out of that one,” says the attendant. “He’s been no trouble since.”",
    ],
    choices: [
      { label: "Get in, and sleep there. It has no door", pays: [{ gold: 55 }], gets: [{ health: 36 }], after: "“They mostly ask to be let out,” says the attendant." },
      { label: "Take it with you", pays: [{ health: 10 }], gets: [{ stands: 20, lasts: 5 }], after: "It went down the stairs first, and you after it. “He came down them like that,” says the attendant." },
    ],
  },
];
