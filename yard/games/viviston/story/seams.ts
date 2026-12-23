// What is said between the acts, before and inside the last ship, and at the end. A line with `if` is said only when that
// is so. The page shows at most what stands here: nobody is made to read more than one screen.
// {n} is a number. Speech inside her lines has no quotation marks, here and at the signals: it all goes through her.

/** What a run can have done, as the lines below ask it. */
export type Fact =
  /** Days fallen in the act just ended, against the shortest way through it: up to 4 days more is the short way. */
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
  "We're four hundred people and one body. Nine containers for Viviston, a hundred days late. There's a war on. Somebody thinks we should ring ahead."

/** One line as each act's chart opens: where this is, and what is in the way. */
export const ARRIVES = {
  1: "The Approach. We've fallen down this way sixty times. The Melk are all over it now, and they look pleased to see us.",
  2: "The Cordon. The Bitaxi keep gardens here, green behind glass. Somebody aboard knows the light in there. It used to come in at her window.",
  3: "The Shadow. You can see the city from here, what's lit of it. There's a ship lying across our berth. It doesn't move, and it's as long as we are.",
} as const

export const SEAMS = {
  // After The Harrow.
  toTheRing: {
    picture: "The Harrow, broken across the middle, with its forty bows drifting apart.",
    says: [
      "We'd never hit anybody before this month. Yes we had. That was a mooring arm. It turns out we're good at it, and we've agreed not to talk about that.",
      // The war, the first of two times.
      "We asked one of the Melk what it was all about. He only came for the fight, he said. It's the Court that minds. People go to Viviston as one thing and come out as another.",
      { if: "shortWay", says: "Then the radio. Berthing here, Mrs. Adeyemi. You took the short way? Good. They were all waiting on the long one." },
      { if: "longWay", says: "Then the radio. Berthing here, Mrs. Adeyemi. You took the long way? Good. They were all waiting on the short one." },
      "She's keeping berth fourteen for us. There'll be a late fee.",
    ],
  },
  // After The Winter Garden. She is frightened of herself here, and nowhere else.
  toTheRoads: {
    picture: "The broken side of The Winter Garden, a kilometre of glass still standing, and all of us in it, end to end.",
    says: [
      "It was green in there for about a minute after the glass went.",
      "What was still standing was like a mirror. We hadn't seen ourselves since we left. It frightened us a bit. Nobody said anything for most of a day.",
      { if: "freedSome", says: "You stopped to let people out? says Mrs. Adeyemi. Good. They've been telling everybody you're coming." },
      { if: "freedNone", says: "You didn't stop for anybody? says Mrs. Adeyemi. Good. They'd been told you would." },
      "I can see you now, she says. I was looking for a freighter.",
    ],
  },
} as const satisfies Record<string, Scene>

/** Before the last fight. All of it is one man; nobody knows that yet. */
export const LAST_MEETING: Scene = {
  picture: "Absolute, lying across our berth, eight pale staves from end to end, and one shutter open with gold behind it.",
  says: [
    "The first rank asks us to turn round. The second asks how many of us there are. The third asks us not to hurry.",
    "Every one of them is a little out of breath. It's the same breath.",
    { if: "lit", says: "Mrs. Adeyemi says every quarter that's still lit can turn its mirror, and to say when." },
    { if: "dark", says: "There's nothing lit behind it. We told the city we were here, in case." },
    { if: "some", says: "We'd like to keep the containers we've got. We know what we're like." },
  ],
}

/** In the middle of the last fight, when the ship is half gone: the surprise. */
export const INSIDE: Scene = {
  picture: "Nine hundred places inside the staves, all of them empty, and one gold light going along them very fast.",
  says: [
    "It's come open down one side. There are nine hundred places in there, and nobody's in them.",
    "There's one of them left. He goes the whole length of it.",
    "He's at the next shutter already, and still at the last one. We can see what that does to him.",
  ],
}

/** When it is over, before the ending. */
export const PROVOST: Scene = {
  picture: "The open side of Absolute, with every shutter closed, and one long shadow standing in it.",
  says: [
    "He closed the shutters, one after another, and came out to us. It took a while. There's a lot of him.",
    // The war, the second time.
    "They went down to the city, he said, a few at a time. They could see the lights.",
    "So he'd been putting the lights out. We said he'd better come in.",
  ],
}

export const ENDINGS = {
  wonLit: {
    picture: "Berth fourteen with every lamp on, and a small woman on it with a slate, looking up.",
    says: ["Berth fourteen. Mrs. Adeyemi's shorter than she sounds."],
  },
  wonDark: {
    picture: "Berth fourteen in the dark, and one small light coming along the dock.",
    says: [
      "There wasn't a light on. We came in anyway, by feel.",
      "After a while somebody came along the dock with a light and asked if we were the delivery. We knew the voice.",
    ],
  },
  lostInTheLanes: {
    picture: "Forty escape pods close together, and everybody in them looking at their own legs.",
    says: [
      "We came apart at about four in the morning. It's very odd having knees again.",
      "The Melk picked us up, one pod at a time, with grapnels. They were quite careful. They kept asking which of us had done the hitting.",
    ],
  },
  lostInTheRing: {
    picture: "Escape pods in the dark, all of them talking.",
    says: [
      "There isn't a ship any more. There are four hundred people in pods, all talking at once, with only the one voice each.",
      "Somebody's hungry. For once we can tell who.",
    ],
  },
  lostInTheRoads: {
    picture: "Forty escape pods in a line, with the city in front of them.",
    says: [
      "We came apart about a day short. You can see the berth from the pods.",
      "Somebody asked who had the delivery note, and somebody did. We're still falling the right way, so we're going in.",
    ],
  },
} as const satisfies Record<string, Scene>

/** What became of the delivery: one of these in every ending. */
export const DELIVERED = {
  won: [
    { if: "over", says: "{n} containers. That's more than we set out with. She looked at the list, and at us, and signed." },
    { if: "many", says: "{n} containers. She counted them twice and signed, and asked about the one with teeth marks." },
    { if: "few", says: "{n} containers, and a list of where the rest went. She read down it and stopped. Those were my knees, she said." },
    { if: "one", says: "One container, and a list of where the rest went. She read down it and stopped. Those were my knees, she said." },
    { if: "none", says: "No containers. We'd kept the list. She signed for that." },
  ],
  lost: [
    { if: "some", says: "The containers are still falling towards the city. We've asked if somebody could catch them." },
    { if: "none", says: "There weren't any containers by then. We'll have to write to people." },
  ],
} as const satisfies Record<string, readonly Say[]>

/** What else was so: the first two that hold, in this order, after the containers, in a run that was won. */
export const ALSO: readonly Say[] = [
  { if: "wilfAboard", says: "Wilf's been to look at a flat. He's only looking, he says." },
  { if: "usherAboard", says: "Low Fever was first off. He wanted to know how warm a body they could do him." },
  { if: "maudAboard", says: "Maud's got her left arm back. We still don't know whose sister she is." },
  { if: "wilfHome", says: "There was a card from Wilf. It's the hill again." },
  { if: "mostlyTaken", says: "We don't fit the berth. It's all guns down that side. They've let us have fifteen as well." },
  { if: "mostlyGrown", says: "We don't fit the berth. It's all elbows down that side. They've let us have fifteen as well." },
  { if: "stillSmall", says: "We just about fit the berth, if we fold everything." },
  { if: "nobodyHome", says: "Nobody got off, the whole way. We did ask." },
]

/** The last line of a run that was won. */
export const LAST = {
  lit: "The Provost's asleep in our third hold. We've let it go cold in there for him.",
  dark: "She's gone to wake people up.",
} as const

/** Under the two pictures on the last page. */
export const PICTURES = { before: "Us, leaving", won: "Us, on arrival", lost: "Us, last seen" } as const
