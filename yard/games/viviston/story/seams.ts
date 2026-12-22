// What is said between the acts, before and inside the last ship, and at the end. A line with `if` is said only when that
// is so. The page shows at most what stands here: nobody is made to read more than one screen.
// {n} is a number. Speech inside her lines has no quotation marks, here and at the signals: it all goes through her.

/** What a run can have done, as the lines below ask it. */
export type Fact =
  /** Days sailed in the act just ended, against the shortest way through it: up to 4 days more is the short way. */
  | "shortWay" | "longWay"
  /** Hard ships opened in the run so far. */
  | "freedSome" | "freedNone"
  | "lit" | "dark"
  /** Containers aboard. `over`: more than the nine she set out with. `many`: 7 to 9. `few`: 2 to 6. */
  | "some" | "over" | "many" | "few" | "one" | "none"
  /** Of the parts that joined her: two thirds taken, two thirds grown, or fewer than eight altogether. */
  | "mostlyTaken" | "mostlyGrown" | "stillSmall"
  | "wilfAboard" | "wilfHome" | "maudAboard" | "usherAboard" | "nobodyHome"

export type Say = string | { readonly if: Fact; readonly says: string }
export type Scene = { readonly picture: string; readonly says: readonly Say[] }

/** One screen, at most 25 words. */
export const OPENING =
  "We're four hundred people and one freighter. Nine containers for Viviston, due last spring. There's a war on. Somebody thinks we should ring ahead."

/** One line as each act's chart opens: where this is, and what is in the way. */
export const ARRIVES = {
  1: "The Lanes. Home water. There's a gate across the way out now, and they'd like to see our papers.",
  2: "The Ring. It's all theirs from here in. There's one way through, and a gun pointing down it.",
  3: "The Roads. You can see our berth. There's a dreadnought parked on it.",
} as const

export const SEAMS = {
  // After The Usual Channels.
  toTheRing: {
    picture: "The gate, open, with the queue still standing in it.",
    says: [
      "We'd never hit anybody before this month. Yes we had. That was a jetty. It turns out we're good at it, and we've agreed not to talk about that.",
      // The war, the first of two times.
      "We asked a man in one of their boats what it was all about. Our children go to Viviston, he said. Mostly they don't come home.",
      { if: "shortWay", says: "Then the radio. Berthing here, Mrs. Adeyemi. You took the short way? Good. They were all waiting on the long one." },
      { if: "longWay", says: "Then the radio. Berthing here, Mrs. Adeyemi. You took the long way? Good. They were all waiting on the short one." },
      "She's keeping berth fourteen for us. There'll be a late fee.",
    ],
  },
  // After Proper Distance. She is frightened of herself here, and nowhere else.
  toTheRoads: {
    picture: "A long polished plate off the wreck, and all of us in it, end to end.",
    says: [
      "They'd kept it very shiny. We hadn't seen ourselves since we left. It frightened us a bit. Nobody said anything until supper.",
      { if: "freedSome", says: "You stopped to let people out? says Mrs. Adeyemi. Good. They've been telling everybody you're coming." },
      { if: "freedNone", says: "You didn't stop for anybody? says Mrs. Adeyemi. Good. They'd been told you would." },
      "I'm at the window now, she says. I was looking for a freighter.",
    ],
  },
} as const satisfies Record<string, Scene>

/** Before the last fight. All of it is one man; nobody knows that yet. */
export const LAST_MEETING: Scene = {
  picture: "Everything in Its Place, lying across our berth, dark except for one window.",
  says: [
    "Gunnery sends its compliments. Signals is obliged to ask us to turn round. The Galley hopes we've eaten.",
    "They've all got the same cough.",
    { if: "lit", says: "Mrs. Adeyemi says everybody who's still got a light on has got something to fire, and to say when." },
    { if: "dark", says: "There's nothing lit behind it. We told the city we were here, in case." },
    { if: "some", says: "We'd like to keep the containers we've got. We know what we're like." },
  ],
}

/** In the middle of the last fight, when the ship is half gone: the surprise. */
export const INSIDE: Scene = {
  picture: "A long mess deck with nine hundred bunks, all made, and one old man, running.",
  says: [
    "It's come open down one side. There are nine hundred bunks in there and they're all made.",
    "There's one old man, running.",
    "He's got to Gunnery. Gunnery regrets, he says, and has to stop and cough.",
  ],
}

/** When it is over, before the ending. */
export const PROVOST: Scene = {
  picture: "The Provost in the hole in the side of his ship, in a clean collar, with both hands up.",
  says: [
    "He put his hands up, and behind him something fell over, and then a good many things did.",
    // The war, the second time.
    "They went ashore, he said, a few at a time. They could see the lights from the mess.",
    "So he'd been having the lights put out. We said he'd better come in and sit down.",
  ],
}

export const ENDINGS = {
  wonLit: {
    picture: "Berth fourteen, and a small woman on it with a clipboard.",
    says: ["Berth fourteen. Mrs. Adeyemi's shorter than she sounds."],
  },
  wonDark: {
    picture: "Berth fourteen in the dark, and one torch coming along the quay.",
    says: [
      "There wasn't a light on. We tied up anyway, by feel.",
      "After a while somebody came along the quay with a torch and asked if we were the delivery. We knew the voice.",
    ],
  },
  lostInTheLanes: {
    picture: "Forty small boats close together, and everybody in them standing up to look at their legs.",
    says: [
      "We came apart at about four in the morning. It's very odd having knees again.",
      "The Orders picked us all up. They were nice about it. We got a blanket and a form each.",
    ],
  },
  lostInTheRing: {
    picture: "Small boats in the dark, all of them talking.",
    says: [
      "There isn't a ship any more. There are four hundred people in boats, all talking at once, with only the one voice each.",
      "Somebody's hungry. For once we can tell who.",
    ],
  },
  lostInTheRoads: {
    picture: "Forty small boats in a line, with the city in front of them.",
    says: [
      "We came apart about a mile short. You can see the berth from the boats.",
      "Somebody asked who had the delivery note, and somebody did. So we're rowing.",
    ],
  },
} as const satisfies Record<string, Scene>

/** What became of the delivery: one of these in every ending. */
export const DELIVERED = {
  won: [
    { if: "over", says: "{n} containers. That's more than we set out with. She looked at the paperwork, and at us, and signed." },
    { if: "many", says: "{n} containers. She counted them twice and signed, and asked about the one with teeth marks." },
    { if: "few", says: "{n} containers, and a list of where the rest went. She read down it and stopped. That was my sofa, she said." },
    { if: "one", says: "One container, and a list of where the rest went. She read down it and stopped. That was my sofa, she said." },
    { if: "none", says: "No containers. We'd kept all the paperwork. She signed for that." },
  ],
  lost: [
    { if: "some", says: "The containers float. We've asked if somebody could send them on." },
    { if: "none", says: "There weren't any containers by then. We'll have to write to people." },
  ],
} as const satisfies Record<string, readonly Say[]>

/** What else was so: the first two that hold, in this order, after the containers, in a run that was won. */
export const ALSO: readonly Say[] = [
  { if: "wilfAboard", says: "Wilf's been to look at a flat. He's only looking, he says." },
  { if: "usherAboard", says: "The Usher stood at the gangway and let everybody off before him. It took hours." },
  { if: "maudAboard", says: "Maud's ladder was behind the pump. We still don't know whose sister she is." },
  { if: "wilfHome", says: "There was a card from Wilf. It's the hill again." },
  { if: "mostlyTaken", says: "We don't fit the berth. It's all guns down that side. They've let us have fifteen as well." },
  { if: "mostlyGrown", says: "We don't fit the berth. It's all elbows down that side. They've let us have fifteen as well." },
  { if: "stillSmall", says: "We just about fit the berth, if we breathe in." },
  { if: "nobodyHome", says: "Nobody got off, the whole way. We did ask." },
]

/** The last line of a run that was won. */
export const LAST = {
  lit: "The Provost's asleep in our third hold. Nobody's had the heart to wake him.",
  dark: "She's gone to wake people up.",
} as const

/** Under the two pictures on the last page. */
export const PICTURES = { before: "Us, leaving", won: "Us, on arrival", lost: "Us, last seen" } as const
