// The events of 27 December 2026 (asked for so by the owner: "We need some more variety in events. I feel like every time I've played I've gotten that Will event chain, it's not bad. We just need more.").
// What stands at the head of `signals.ts` holds here as well. The reasons: story/REASONS.md.
//
// The first of the crew to go home writes, and it is one of six: Wilf (`signals.ts`), or one of these five, each with a story and choices of their own. Which of them it is: `leaver` in rules/returns.ts.
// Wherever lights come on, people in the city can fight again, and the event says who and why.

import type { Signal } from "./signals.ts";

export const MORE_TALES = {
  nadiaWrites: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["quiet", "port", "graveyard"], who: "A letter from Nadia", line: "A letter from Nadia, the first of your crew to go home." },
    picture: "People on a heap of ship's plates in a street, handing long crates up from one to the next. A small woman at the top takes them.",
    says: ["Nadia, the first of your crew to go home, went to Viviston instead.", "She is fighting the Court there, street by street, and her people have run out of weapons."],
    choices: [
      { id: "arms", label: "Send her a container of weapons", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 2 }, { v: "promise", id: "nadiaBack" }] },
      { id: "own", label: "Send her the last weapon you took", price: [{ v: "giveBack" }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  nadiaBack: {
    after: "nadiaWrites",
    back: { when: "act", at: ["fight", "hard"], who: "Nadia", line: "Nadia, to whom you sent weapons." },
    picture: "A small white patrol ship of the Court, from above, with a city's colors painted over it by hand, and people sitting along its back.",
    says: ["Nadia, who fights in Viviston with the weapons you sent, has stolen a ship of the Court.", "It is full to the roof, and she has come to share."],
    choices: [
      { id: "stores", label: "Take its cargo; the Court is looking for it", price: [{ v: "next", how: "seen" }], gain: [{ v: "containers", n: 4 }] },
      { id: "city", label: "Fill it with weapons and send her back", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 8 }] },
    ],
  },
  ferdieOwes: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "A letter from Ferdie's bank", line: "A letter from the bank of Ferdie, the first of your crew to go home." },
    picture: "A very small house alone on a rock in space, a proud man in its door, and in front, from behind, somebody from the bank with a case.",
    says: ["Ferdie, the first of your crew to go home, has bought a house.", "He told the bank that you would pay for it."],
    choices: [
      { id: "pay", label: "Pay the bank", price: [{ v: "pay", n: 2 }], gain: [{ v: "promise", id: "ferdieSold" }] },
      { id: "work", label: "Send the bank a hand to work it off", price: [{ v: "away", days: 4, whose: "chosen" }], gain: [{ v: "promise", id: "ferdieSold" }] },
    ],
  },
  ferdieSold: {
    after: "ferdieOwes",
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "Ferdie", line: "Ferdie, whose house you paid for." },
    picture: "The same small house from far above, and a line of people waiting to see it that goes once round the whole rock.",
    says: ["Ferdie, whose house you paid for, has sold it again.", "Everybody wants to live far away from the siege now, and he got four times the price."],
    choices: [
      { id: "half", label: "Take your half; loading it takes two days", price: [{ v: "days", n: 2 }], gain: [{ v: "containers", n: 5 }] },
      { id: "weapon", label: "Add a container, and he buys you a weapon", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
    ],
  },
  inesWeds: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["quiet", "port", "graveyard"], who: "An invitation from Ines", line: "An invitation from Ines, the first of your crew to go home." },
    picture: "A wedding photograph: a bride with a wide smile beside a very broad Melk in closed armor with a flower on it, and his whole clan behind them, also in armor.",
    says: ["Ines, the first of your crew to go home, is getting married.", "The groom is a Melk, and all four hundred of you are invited."],
    choices: [
      { id: "dance", label: "Go, and dance with his clan all day", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 12 }, { v: "promise", id: "inesKin" }] },
      { id: "gift", label: "Send a container; his clan lets you pass", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }] },
    ],
  },
  inesKin: {
    after: "inesWeds",
    back: { when: "act", at: ["fight", "hard"], who: "Ines", line: "Ines, at whose wedding you danced." },
    picture: "A Melk ship with a garland round its ram and a long string of empty cans tied to its stern.",
    says: ["Ines, at whose wedding you danced, has come with her husband and his whole clan.", "The siege has not paid them, and they would like to change sides."],
    choices: [
      { id: "side", label: "Pay them to land and fight for Viviston", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 8 }] },
      { id: "hunt", label: "Break two ships of the siege with them", price: [{ v: "hurt", n: 12 }], gain: [{ v: "wreck", foes: ["lighter", "oyster"] }] },
    ],
  },
  brunoCooks: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "A letter from Bruno", line: "A letter from Bruno, the first of your crew to go home." },
    picture: "A very long dining hall with places laid for four hundred, all of them empty, and at the far end a man with a ladle who looks at the door.",
    says: ["Bruno, the first of your crew to go home, has opened a restaurant.", "He has only ever cooked for all of you, and can't cook for fewer than four hundred."],
    choices: [
      { id: "eat", label: "Go there and eat, all of you", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }] },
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
      { id: "stay", label: "Let him cook for you for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 16 }, { v: "next", how: "rested" }] },
    ],
  },
  mirelaHeld: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "News of Mirela", line: "News of Mirela, the first of your crew to go home." },
    picture: "A white wall as high as the picture, and near the top one small window, with an arm out of it that waves.",
    says: ["Mirela, the first of your crew to go home, never got there.", "The Court has locked her up, and she can be bought out."],
    choices: [
      { id: "fine", label: "Buy her out; the Court lets you pass", price: [{ v: "pay", n: 2 }], gain: [{ v: "next", how: "unseen" }, { v: "promise", id: "mirelaOut" }] },
      { id: "wall", label: "Tear the wall off; others join the fighting", price: [{ v: "hurt", n: 10 }], gain: [{ v: "lights", n: 3 }, { v: "promise", id: "mirelaOut" }] },
    ],
  },
  mirelaOut: {
    after: "mirelaHeld",
    back: { when: "act", at: ["lifeboat", "quiet", "graveyard"], who: "Mirela", line: "Mirela, whom you got out of prison." },
    picture: "A woman behind a wall of open law books, seen over her shoulder, with her finger on one line.",
    says: ["Mirela, whom you got out of prison, read the law of the Court in there.", "Half of its prisoners have to be let go as soon as somebody asks."],
    choices: [
      { id: "ask", label: "Go around with her for two days, asking", price: [{ v: "days", n: 2 }], gain: [{ v: "person", n: 3 }] },
      { id: "city", label: "Pay her way; she frees fighters in Viviston", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
} as const satisfies Record<string, Signal>;
