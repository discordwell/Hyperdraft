// The stops where nobody fights. A choice is data (mechanics/road.ts): what it takes, then what it gives, both on its
// button before it is pressed. Walking on costs nothing.
//
// 2026-12-23, the lead: `says` is one, two sentences or fewer and about 25 words at most: what is there, and what makes the
// choices make sense. A label says what one does. `after` is only for a thing that has happened and that its page does not
// show. An event whose reason cannot be given in one plain sentence does not stand here. Where somebody is there (`who`),
// the page has the name over the words, so they say "he" or "she". At most seven of these lie on one road of an act, and
// fewer than seven would make a run meet one twice.

import type { EventDef } from "../mechanics/road.ts";

export const EVENTS: readonly EventDef[] = [
  // ---- Hanger Wood ----
  // Pismires do this: whatever smells dead goes on the heap, alive or not, and goes back there until it smells right.
  {
    id: "heap", act: 1, name: "The Heap", leave: "Get off and run",
    says: "Pismires carry their dead to this heap, and go by the smell. You trod in something that smells dead, and they keep putting you back on it.",
    choices: [
      { label: "Lie there till dark", pays: [{ wears: 6, lasts: 2 }], gets: [{ health: 18 }] },
      { label: "Search the heap", pays: [{ health: 7 }], gets: [{ gold: 13 }] },
      { label: "Carry one of the dead off with you", pays: [{ curse: "grit_in" }], gets: [{ stands: 15, lasts: 4 }] },
    ],
  },
  // What lies on his cart is one of the strong ones that else only a boss leaves, named before she gives the arm: a run can be built on it
  // from here (the owner, 2026-12-27).
  {
    id: "scales", act: 1, name: "Plate by the Pound", who: "pask", leave: "Keep it on",
    says: "“A pearl a pound for what you stand in. For an arm, have something off the cart.”",
    choices: [
      { label: "Sell him the shoulders", pays: [{ wears: 6, lasts: 5 }], gets: [{ gold: 18 }] },
      { label: "Sell him the small arm", pays: [{ limb: 1, lasts: "run" }], gets: [{ find: "boss" }] },
    ],
  },
  // The two stones a crayfish lays up inside itself before it moults were a stomach powder. A whole shell grown from one is the relic.
  {
    id: "stones", act: 1, name: "Good for the Stomach", leave: "Walk on",
    says: "A man buys and sells chalk stones, ground up for the stomach. You carry two of them inside you, and your next shell grows from them.",
    choices: [
      { label: "Sell him yours", pays: [{ card: "eyes" }], gets: [{ gold: 9 }] },
      { label: "Eat a spoonful", pays: [{ gold: 7 }], gets: [{ most: 6 }] },
      { label: "Buy a shell grown from one", pays: [{ gold: 15 }], gets: [{ relic: "stone" }] },
    ],
  },
  {
    id: "trestle", act: 1, name: "Plates Set, Limbs Off", who: "lugg", leave: "Stay as you are",
    says: "He sets cracked plate and takes off bad limbs, by the road. “Off’s cheaper. You’ll grow another.”",
    choices: [
      { label: "Have a bad limb off", pays: [{ limb: 1, lasts: 3 }], gets: [{ health: 18 }] },
      { label: "Have your plate set", pays: [{ gold: 9 }], gets: [{ wears: 3, lasts: "run" }] },
      { label: "Have your arm straightened", pays: [{ health: 3 }], gets: [{ without: "cut" }] },
    ],
  },
  {
    id: "crown", act: 1, name: "The Crown", leave: "Sleep in a field",
    says: "There is a Dame Gunnora Tull in the best room already. The landlord takes you for somebody got up as her.",
    choices: [
      { label: "Eat, and put it on her bill", pays: [], gets: [{ health: 10 }] },
      { label: "Fight the man at her door", pays: [{ health: 16 }], gets: [{ find: "relic" }], after: "This was outside her door, to be cleaned." },
      { label: "Wrestle the taproom for pearls", pays: [{ limb: 1, lasts: 2 }], gets: [{ gold: 14 }] },
    ],
  },
  // Whoever has cast lies soft for three days, and the door is all there is between him and everybody.
  {
    id: "foot", act: 1, name: "A Hut with the Door Shut", leave: "Walk on",
    says: "A man lies soft in here, with a day still to go. Something has been gnawing at the door, and nobody is minding it.",
    choices: [
      { label: "Mind the door till it’s light", pays: [{ health: 18 }], gets: [{ better: 2 }] },
      { label: "Buy his old plate, and wear it over yours", pays: [{ gold: 6 }], gets: [{ wears: 6, lasts: 5 }] },
      { label: "Open it, and rob him", pays: [{ curse: "grit_in" }], gets: [{ gold: 19 }] },
    ],
  },
  // Snails and woodlice rasp chalk for the lime in it: it is what a shell is made of.
  {
    id: "lick", act: 1, name: "The Lick", leave: "Go round",
    says: "The beasts of the wood have licked this chalk bank hollow. Shell is made of chalk, yours as well.",
    choices: [
      { label: "Lick it", pays: [], gets: [{ wears: 2, lasts: "run" }] },
      { label: "Eat it by the handful", pays: [{ curse: "grit_in" }], gets: [{ wears: 5, lasts: "run" }] },
    ],
  },
  {
    id: "squires", act: 1, name: "Squires, by the Year", leave: "Hire nobody",
    says: "Squires sit on a bench, to be hired. The one at the end was trained by Dame Gunnora Tull, and it wasn’t you.",
    choices: [
      { label: "Hire him for the week, with a pole", pays: [{ gold: 6 }], gets: [{ foesCracked: 2, lasts: 4 }] },
      { label: "Buy him a drink, and ask what he was taught", pays: [{ gold: 5 }], gets: [{ draft: "uncommon" }] },
    ],
  },
  {
    id: "weight", act: 1, name: "A Pearl to Guess the Weight", leave: "Walk on",
    says: "A dead stag lies by the road. A man takes a pearl for each guess at its weight, and whoever is right gets the whole box.",
    choices: [
      { label: "Guess right, and fight for the box", pays: [{ health: 6 }], gets: [{ gold: 12 }] },
      { label: "Buy the stag’s shell", pays: [{ gold: 15 }], gets: [{ stands: 15, lasts: 4 }] },
    ],
  },
  // ---- Hasp ----
  {
    id: "yard", act: 2, name: "The Yard", who: "cheale", leave: "Walk on",
    says: "Every room has a door, so you sleep in her yard. She charges for the three days all the same.",
    choices: [
      { label: "Stay the three days", pays: [{ gold: 14 }], gets: [{ health: 26 }] },
      { label: "Sit up one night, and practise", pays: [{ health: 4 }], gets: [{ better: 2 }] },
      { label: "Buy the breakfast", pays: [{ gold: 7 }], gets: [{ most: 5 }] },
    ],
  },
  // Where Loy unlocked the door. The town has the story from him.
  {
    id: "dent", act: 2, name: "Number Twelve", who: "cheale", leave: "Walk on",
    says: "She charges to see the room where Dame Gunnora Tull lay soft eleven years ago. The dent in the bed is yours.",
    choices: [
      { label: "Pay, and lie down in it", pays: [{ gold: 12 }], gets: [{ health: 18 }] },
      { label: "Look at the lock he opened", pays: [{ wears: 6, lasts: 3 }], gets: [{ might: 2, lasts: 3 }] },
    ],
  },
  {
    id: "butter", act: 2, name: "Soft, with Butter", leave: "Walk out",
    says: "The bill of fare says KNIGHT, SOFT, WITH BUTTER. “He was upstairs last night,” says the waiter.",
    choices: [
      { label: "Eat what’s put in front of you", pays: [{ curse: "grit_in" }], gets: [{ health: 32 }], after: "There’s a ring in it." },
      { label: "Sell the kitchen an arm", pays: [{ limb: 1, lasts: 5 }], gets: [{ gold: 30 }] },
      { label: "Fight your way through the kitchen", pays: [{ health: 8 }], gets: [{ find: "relic" }] },
    ],
  },
  {
    id: "locks", act: 2, name: "Good Locks", leave: "Walk on",
    says: "The best lock in Hasp took the locksmith’s brother eight days to open. The locksmith sells it, and the brother will show you how.",
    choices: [
      { label: "Buy it, for your straps", pays: [{ gold: 12 }], gets: [{ holds: 12, lasts: "run" }, { wears: 4, lasts: "run" }] },
      { label: "Have the brother show you, on your own straps", pays: [{ wears: 6, lasts: 2 }], gets: [{ draft: "rare" }] },
    ],
  },
  // Most people leave the old one behind: they are bigger than it is.
  {
    id: "cupboard", act: 2, name: "Left in the Rooms", who: "cheale", leave: "Walk on",
    says: "People who moult here leave the old shell behind. She keeps it a month, and then sells it.",
    choices: [
      { label: "Buy one, and wear it over your own", pays: [{ gold: 12 }], gets: [{ wears: 8, lasts: 5 }] },
      { label: "Carry off the one too heavy to sell", pays: [{ health: 9 }], gets: [{ stands: 12, lasts: 3 }] },
    ],
  },
  {
    id: "acres", act: 2, name: "Eleven Acres, South Side", who: "walkelin", leave: "Walk on",
    says: "He owns eleven acres of the King’s back, and wants them sold before the King climbs out.",
    choices: [
      { label: "Buy a square yard, and have it cut out", pays: [{ gold: 12 }], gets: [{ wears: 4, lasts: "run" }] },
      { label: "Find him a buyer who hasn’t heard", pays: [{ curse: "grit_in" }], gets: [{ gold: 30 }] },
      { label: "Let him give you lunch", pays: [], gets: [{ health: 10 }] },
    ],
  },
  {
    id: "left", act: 2, name: "A Left, Hardly Used", who: "lugg", leave: "Keep the one you have",
    says: "He buys arms, and puts them on other people. The left he has today is a foot longer than yours.",
    choices: [
      { label: "Have it put on", pays: [{ most: 8 }], gets: [{ might: 1, lasts: "run" }] },
      { label: "Sell him two limbs", pays: [{ limb: 2, lasts: 3 }], gets: [{ gold: 30 }] },
      { label: "Have your wounds seen to", pays: [{ gold: 14 }], gets: [{ health: 28 }] },
    ],
  },
  {
    id: "steps", act: 2, name: "Dame Gunnora Tull Will Speak", who: "loy", leave: "Walk on",
    says: "“Keep your left up,” Dame Gunnora Tull tells the crowd, from the steps. He is right about yours.",
    choices: [
      { label: "Practise it as he shows it", pays: [], gets: [{ better: 1 }] },
      { label: "Sell your signature round the corner", pays: [{ limb: 1, lasts: 2 }], gets: [{ gold: 16 }] },
      { label: "Shout that it’s you", pays: [{ health: 8 }], gets: [{ might: 2, lasts: 3 }], after: "Six of them see you to the corner." },
    ],
  },
  // ---- the King ----
  {
    id: "clerk", act: 3, name: "Somebody Else", who: "clerk", leave: "Go round by the kitchens",
    says: "He has Dame Gunnora Tull down as inside already. A Sir Lambert Voyle hasn’t come, and his place is free.",
    choices: [
      { label: "Be Sir Lambert, and have his dinner", pays: [{ most: 6 }], gets: [{ health: 34 }] },
      { label: "Sell Sir Lambert’s place", pays: [{ health: 3 }], gets: [{ gold: 38 }] },
      { label: "Go in under your own name", pays: [{ foesMight: 1, lasts: 2 }], gets: [{ might: 2, lasts: 5 }] },
    ],
  },
  // Loy's rooms. He has not slept behind a door since, either.
  {
    id: "rooms", act: 3, name: "The Champion’s Rooms", leave: "Leave it as you found it",
    says: "In the champion’s desk are eleven years of letters to you, asking how you fight. Every one of them is answered.",
    choices: [
      { label: "Read them all", pays: [], gets: [{ better: 2 }], after: "The last answer isn’t finished. It says that you are well, and sleep." },
      { label: "Take back something of yours", pays: [{ foesMight: 1, lasts: 1 }], gets: [{ find: "relic" }] },
      { label: "Sleep in the bed", pays: [{ curse: "grit_in" }], gets: [{ health: 34 }] },
    ],
  },
  {
    id: "vinegar", act: 3, name: "Forty Gallons of Malt", leave: "Walk on",
    says: "The court is pouring vinegar down the King’s seams, to loosen his shell before he climbs out.",
    choices: [
      { label: "Have a bucket poured down your own", pays: [{ wears: 6, lasts: 5 }], gets: [{ might: 2, lasts: 5 }] },
      { label: "Carry some off, to throw at foes", pays: [{ holds: 4, lasts: 5 }], gets: [{ foesCracked: 2, lasts: 4 }] },
    ],
  },
  {
    id: "neck", act: 3, name: "Spoken For", who: "pask", leave: "Walk on",
    says: "Dame Gunnora Tull has bought the King’s shell, every yard of it, and he has come to measure.",
    choices: [
      { label: "Show him where it will split, and be paid in plate", pays: [{ health: 6 }], gets: [{ wears: 10, lasts: "run" }] },
      { label: "Sell him two limbs", pays: [{ limb: 2, lasts: 1 }], gets: [{ find: "relic" }] },
    ],
  },
  // A lobster that sticks fast in its old shell gets out by leaving a claw in it.
  {
    id: "saw", act: 3, name: "A Second Opinion", who: "lugg", leave: "Walk on",
    says: "The court wants his price for the King’s left arm: without it the King would be out sooner.",
    choices: [
      { label: "Have your small arm off for good", pays: [{ limb: 1, lasts: "run" }], gets: [{ might: 2, lasts: "run" }] },
      { label: "Have your wounds seen to", pays: [{ gold: 18 }], gets: [{ health: 32 }] },
    ],
  },
  {
    id: "notice", act: 3, name: "Until Further Notice", leave: "Walk on",
    says: "By the King’s order nobody at court may sit down. An old lord will pay to lean on you.",
    choices: [
      { label: "Be leaned on, for pearls", pays: [{ health: 3 }], gets: [{ gold: 32 }] },
      { label: "Sit down all the same", pays: [{ foesMight: 2, lasts: 3 }], gets: [{ health: 34 }] },
    ],
  },
  {
    id: "four", act: 3, name: "The King at Four", leave: "Walk on",
    says: "The King’s old shells are kept here, one for each time he climbed out. At four he was as big as a cow.",
    choices: [
      { label: "Pay, and sleep in it: it has no door", pays: [{ gold: 11 }], gets: [{ health: 36 }] },
      { label: "Carry it off, to stand in front of you", pays: [{ health: 10 }], gets: [{ stands: 20, lasts: 5 }] },
    ],
  },
];
