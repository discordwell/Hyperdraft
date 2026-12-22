// The stops where nobody fights. At most 45 words before the choices. A choice is data (mechanics/road.ts): what it
// takes, then what it gives, both on its button before it is pressed. Where `says` has several, a run is told one of
// them and the next run may be told another. Walking on costs nothing.

import type { EventDef } from "../mechanics/road.ts";

export const EVENTS: readonly EventDef[] = [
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
];
