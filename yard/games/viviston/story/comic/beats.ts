// The words of the chapter comics: forty things a run may have done, and what is said over each. After an act the page
// tells those that this run did (client/comic/chapter/when.ts says when each is true), the rarest first.
//
// She has grown the four officers of the intro again; they sit at a small table in her, and they are one person that
// cannot make up its mind. Dry, warm, exact: they laugh at themselves and never at the player; only facts of this run; no
// advice, no praise, no moral; at most nine words in a balloon.

/** `C` the captain, `F` the first officer, `S` the second mate, `T` the third mate; `all` the four with one voice; `she` with her own; `who` whoever the panel is about; `tells` the narrator, in a box of his own, where nobody could guess who it is otherwise. */
export type Voice = "C" | "F" | "S" | "T" | "all" | "she" | "who" | "court" | "talok" | "tells";
export type Saying = readonly [who: Voice, says: string];
/** One way to say it. `if`: only where this is known of the run (when.ts `Slots`). `not`: only where it is not. `sees`: what is seen, where that is another picture then. */
export type Form = { readonly says: readonly Saying[]; readonly sees?: string; readonly if?: string; readonly not?: string };
/** Never two of a group on one page, unless there is not enough. */
export type Group = "fight" | "choice" | "people" | "body" | "time" | "signal" | "boss";
export type Beat = {
  readonly group: Group;
  /** What is seen, for whoever has the page read out. */
  readonly sees: string;
  /** The act it can follow; left out: both. */
  readonly after?: 1 | 2;
  /** It is about somebody who cannot come again: it goes before the others. */
  readonly own?: true;
  readonly forms: readonly Form[];
};
const beat = (group: Group, sees: string, forms: readonly (readonly Saying[] | Form)[], more: Pick<Beat, "after" | "own"> = {}): Beat => ({ group, sees, forms: forms.map((f) => ("says" in f ? f : { says: f })), ...more });

export const BEATS = {
  // Fights.
  foeHurt: beat("fight", "Her bandaged hand holds the {foe} at arm's length. Two tiny people are tying the knot of the bandage.", [
    [["C", "We don't like the {foe}."], ["T", "It doesn't like us either."]],
    { if: "one", says: [["S", "{n} blood, all from one {foe}."], ["C", "Write it down."]] },
    { if: "again", says: [["F", "That one again."]] },
  ]),
  foeEasy: beat("fight", "The {foe} lies in two halves in her open palm.", [
    [["C", "Was that the {foe}?"]], [["T", "Is it supposed to do that?"]], [["F", "{many}, and nobody put their lunch down."]],
  ]),
  noScratch: beat("fight", "The large eye in her round port follows wrecks that drift away.", [[["S", "Not a scratch."], ["C", "Don't say that."]], [["T", "That's it?"]]]),
  longFight: beat("fight", "The four officers are asleep at their table. Outside the window her hand still holds the {foe}.", [[["S", "Is somebody still holding the {foe}?"], ["C", "We thought you were."]], [["T", "What day is it?"]]]),
  close: beat("fight", "The four officers sit at their table, patched up, one arm in a sling. The lamp hangs crooked.", [[["F", "We've had worse."], ["T", "When?"], ["C", "Give us a minute."]], [["S", "How much blood is that?"], ["F", "Enough."]]]),
  theyMet: beat("fight", "The {foe} is stuck in the side of the {second}.", [[["C", "They've met."]], [["T", "That was two."], ["F", "One and a half."]]]),
  cargoThrown: beat("fight", "The four officers bend over a delivery list.", [[["S", "{n} delivered."], ["F", "To whom?"], ["S", "{foes}, mostly."]], [["T", "Can we put that on the bill?"]]]),
  robbed: beat("fight", "The {foe} makes off, small already, with one of our containers.", [[["C", "That was somebody's dinner."]], [["T", "Can he do that?"], ["F", "He just did."]]], { after: 1 }),
  wentRound: beat("fight", "The {foe} hangs dark over her. She passes below it with every hatch shut.", [[["T", "Is it looking?"], ["C", "Don't wave."]], [["S", "Can't we just say hello?"], ["C", "No."]]]),
  freed: beat("people", "The tip of her finger opens a cell door. {who} stands in it.", [[["who", "You took your time."], ["she", "There was a line."]], [["who", "Who are you?"], ["she", "About four hundred people."]]]),
  bossCrushed: beat("boss", "She has one half of {foe} in each hand.", [[["T", "That was the big one?"]], [["C", "And we cleared the whole day."]]]),
  bossFair: beat("boss", "She lies beside the wreck of {foe}.", [[["C", "{down} down."]], [["F", "Careful with that. We're keeping some of it."]]]),
  bossHard: beat("boss", "{foe} is in pieces. The four officers sit at their table, patched up, leaning on each other.", [[["F", "It's down."], ["S", "So are we."]], [["C", "Nobody move. We're only leaning on each other."]]]),

  // Choices, from the time they took and what was taken back.
  longChoice: beat("choice", "The four officers bend over two sheets of paper: {a} and {b}.", [
    { not: "people", says: [["C", "The {a}."], ["F", "The {b}."], ["T", "How can we disagree? We're one person."]] },
    { not: "people", says: [["S", "It's been an hour."], ["F", "It's an important {a}."]] },
    { if: "people", says: [["C", "{a}."], ["F", "{b}."], ["T", "How can we disagree? We're one person."]] },
    { if: "people", says: [["S", "It's been an hour."], ["F", "They can hear us."]] },
    [["T", "What if we took neither?"], ["all", "No."]],
  ]),
  tookBack: beat("choice", "Her hand holds {b}. Before that it held {a}.", [[["C", "This one."], ["C", "No. This one."]], { not: "people", says: [["F", "Put it back."], ["T", "We'd only just gotten used to it."]] }]),
  justLooking: beat("choice", "A small trader has spread out everything he has in front of her enormous eye.", [[["who", "Anything?"], ["she", "We're just looking."]], [["who", "Are you going to buy anything?"], ["she", "We don't have pockets."]]]),
  oneThing: beat("choice", "A trader sits on a heap of our containers and waves.", [[["S", "We went in for one thing."]]]),
  ateIt: beat("choice", "The round hatch at her bow is shut, and one end of {a} still sticks out of it.", [[["T", "That was {an} {a}."], ["C", "It was lunch."]], [["S", "What does {an} {a} taste like?"], ["C", "Paint."]]]),
  overTheMap: beat("choice", "One of her fingers hangs over the chart and does not touch it.", [[["C", "Left."], ["F", "Right."], ["S", "There's no left out here."]], [["F", "We said we'd decide tonight."], ["T", "It's morning."]]]),

  // People.
  tookIn: beat("people", "{who} stands in a round hatch in her side, very small. Behind it there is a room with a bed and a lamp.", [[["who", "Where do I sleep?"], ["she", "Where would you like to?"]], [["who", "Is it always this warm?"]]]),
  turnedAway: beat("people", "A pod flies off with a hand at its window. One of her fingers waves.", [[["T", "They waved."], ["C", "We waved back."]], [["S", "Air for a month, and a good radio."], ["F", "We checked."]]]),
  wentHome: beat("people", "A pair of quite ordinary legs on the dock, one pant leg rolled up, and a hand feeling its way around the knee.", [[["tells", "{who} went home."], ["who", "How do these work?"]], [["tells", "{who} went home."], ["T", "Waved with the wrong arm."]]]),
  fullHouse: beat("people", "A long passage in her, all its doors open, and somebody before every one of them.", [[["F", "There's a line for the window."]], [["C", "Who are all these people?"]]]),
  justUs: beat("people", "A long passage in her, all its doors shut. One lamp is on, and nobody is there.", [[["T", "It's quiet in here."], ["F", "There are four hundred of us."]]], { after: 2 }),
  claireFound: beat("people", "Claire, a princess of the Court, stands in an open container, very upright, with a mop.", [[["she", "That's our mop."], ["who", "I know. I'm using it."]], [["who", "I can explain. I can't lie, so it will take a while."]]], { after: 1, own: true }),
  claireAsked: beat("people", "Claire stands on a long gangway, tiny, in front of a huge white door.", [{ if: "stayed", says: [["who", "No, thank you."]] }, { not: "stayed", sees: "The huge white door is shut. A mop leans at our end of the gangway.", says: [["T", "She left the mop."]] }], { after: 2, own: true }),
  dhan: beat("people", "D'han, a Melk in a hardsuit, lies flat between two containers on her back, with a cargo strap across him and {n} strokes scratched beside him. One of her fingers has stopped just above his shoulder.", [[["who", "All this time, and you never noticed."], ["she", "We noticed on the second day."]]], { after: 1, own: true }),
  janeFreed: beat("people", "Jane Novak in a cell door, all four tentacles around its frame, the door off its hinges.", [[["who", "Is Talok still alive?"], ["she", "So far."], ["who", "Good. Give me a container."]], [["who", "Whose ship is this?"], ["she", "Not Talok's."], ["who", "Then I'm staying."]]], { after: 1, own: true }),
  weightBack: beat("people", "Doctor Weight kneels on her hide and lifts a stitch of a long, crooked seam with two long fingers.", [[["who", "Who's been sewing you up?"], ["she", "We have."], ["who", "It shows."]], [["who", "You've grown."], ["she", "You said we would."]]], { after: 2, own: true }),

  // Her body and her cargo.
  firstGraft: beat("body", "{a}, off a {foe}, has grown onto her.", [[["S", "It's still moving."], ["F", "It's supposed to."]], [["T", "It was theirs this morning."]]]),
  isThatUs: beat("body", "The eye in her round port looks into a broken piece of mirror that she holds between two fingers.", [[["T", "Is that us?"], ["C", "Mostly."]], [["S", "That wasn't there yesterday."]]], { after: 2 }),
  allAboard: beat("body", "The four officers count containers on a list.", [[["S", "{n}. All of them."], ["C", "Don't say it out loud."]]]),
  nothingLeft: beat("body", "Five of her holds from the side, all their roofs and doors open, all of them empty.", [[["T", "What are we delivering?"], ["C", "Us."]]]),

  // Time and the city.
  stillLit: beat("time", "Viviston, small and far off, with {n} lights on.", [[["S", "{n} lights still on."], ["C", "Then we don't stop."]], [["F", "They're waiting up."], ["C", "Then let's not be late."]]]),
  slept: beat("time", "She is asleep, everything shut, the shutter of her round port down, and somebody has put up a tent on her back.", [[["F", "One more day."]], [["T", "Five more minutes."]]]),
  goneDark: beat("time", "Viviston lies dark in front of her.", [[["T", "They've gone dark."], ["C", "They know we're coming."]]], { after: 2 }),
  lightsBack: beat("time", "A quarter of Viviston comes on, and there are people at a window.", [[["S", "Who did that?"], ["T", "We did."]]], { after: 2 }),

  // Signals.
  bait: beat("signal", "The last of four stacks of cargo is left alone.", [{ not: "blown", says: [["C", "He'd be so disappointed."]] }, { if: "blown", sees: "Her open hand, black with soot and still smoking.", says: [["F", "He knows us."]] }], { after: 1, own: true }),
  whoseHand: beat("signal", "The four officers stand around a heap of other people's things and hide their hands behind their backs.", [[["C", "Whose hand was that?"]]], { after: 1 }),
  nest: beat("signal", "Her hand is a little open, and twelve small beaks look out of it.", [[["T", "They think we're their mother."], ["S", "Are we?"]]], { after: 2, own: true }),
} as const satisfies Readonly<Record<string, Beat>>;
export type BeatId = keyof typeof BEATS;

/** What waits: the last panel of a page, by the boss the next act has in this run. Never more than a trace of it. */
export const WAITS: Readonly<Record<string, { readonly sees: string; readonly says?: Saying }>> = {
  properDistance: { sees: "A green leaf lies on the back of her hand.", says: ["T", "There are no trees out here."] },
  orchard: { sees: "A row of hooks goes by overhead. On one of them hangs a container of ours.", says: ["S", "That's ours."] },
  glasshouse: { sees: "Eight plates in eight different paints, three by three, and one empty frame.", says: ["C", "Who's that one for?"] },
  everythingInItsPlace: { sees: "The stars stop along a straight line. In the dark below it one square is lit." },
  appeal: { sees: "Three empty niches. On a brass plate below the last stands: {foe}. A feather duster lies on the floor.", says: ["S", "We know that name."] },
  talok: { sees: "Drawings of her hands lie on Talok's table, numbered. {a} has a circle around it." },
};
/** Said by Talok on a small panel of its own after act 2, where he is not the last one. */
export const NOT_HIS = { sees: "Talok sits with his legs crossed and packs bars of money into a box.", says: "Not my problem anymore." } as const;
export const DAY = "Day {day}.";
/** Beside it, what came this far: the end of an act is a picture and that count (asked for so by the owner, 2026-12-23). */
export const ABOARD = { none: "No container aboard.", one: "One container aboard.", many: "{n} containers aboard." } as const;
export const NAMED: Readonly<Record<Voice, string>> = { C: "The captain", F: "The first officer", S: "The second mate", T: "The third mate", all: "All four, together", she: "The ship", who: "", court: "The Court", talok: "Talok", tells: "" };
