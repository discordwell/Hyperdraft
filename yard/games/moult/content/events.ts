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
      "\"Blue. Fluted. Grown, not bought. I'd go eleven a pound for what you stand in. You'd want it back, they all do. I don't do back.\"",
      "\"Forty-one pound, on you. Thirty-eight off. There's always a bit stays with the person. I pay on the thirty-eight.\"",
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
      "He sells stones for the stomach, out of a tray. \"They're out of crayfish,\" he says. You know what they're out of. You have two.",
      "The tray says CRAB'S EYES. They are not eyes. \"Lovely for the stomach,\" he says, \"and I can tell you where it's been.\" He can't. You could.",
    ],
    choices: [
      { label: "Sell him your own", pays: [{ card: "eyes" }], gets: [{ gold: 75 }] },
      { label: "Eat a spoonful", pays: [{ gold: 40 }], gets: [{ holds: 4, lasts: "run" }] },
      { label: "Buy the big one", pays: [{ gold: 95 }], gets: [{ relic: "stone" }] },
    ],
  },
  {
    id: "mantel", act: 1, name: "A Space over the Mantel", who: "walkelin", leave: "Leave him to it",
    says: [
      "Sir Walkelin Fettiplace has lost his horse, his dogs and the beast. He looks at your claw. \"I've nine guests coming and a space over the mantel. Did I kill anything this morning, do you think?\"",
      "\"You'd know. I put the spear in and it went on eating. Is that usual?\" Sir Walkelin Fettiplace has a cut lip, a clean spear and nine guests at six.",
    ],
    choices: [
      { label: "Sell him an arm for the wall", pays: [{ limb: 1, lasts: "act" }], gets: [{ gold: 110 }] },
      { label: "Let him try the spear on you", pays: [{ wears: 10, lasts: 1 }, { health: 4 }], gets: [{ better: 1 }] },
    ],
  },
];
