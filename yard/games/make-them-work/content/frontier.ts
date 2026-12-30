// Random encounters of The Frontier, three for each of its places (30 December 2026). What pays later pays within two fights: with three, two of them came on 7 of 400 maps, for the last act seldom has so many left. Each does what its place is about: at Open Range there are many and always
// more, at Grand Total there is one thing and that one enormous, and in Careful it is twice as much the next time. Nobody there says what they are making, and neither does a comment.

import { pick } from "../../../packages/run/src/index.ts";
import type { Run, Story } from "./story.ts";
import { somebody } from "./story.ts";

/** What he has crossed off and can have back: what he began with only where there is nothing else. */
const gone = (s: Run) => ((own) => (own.length > 0 ? own : s.own.crossed))(s.own.crossed.filter((c) => !["lawn", "gutters", "garage", "drawer", "duck", "you"].includes(c.id)));
/** How many cubes it is each time; it costs him two patience for each, and brings $10. */
const CUBES = [1, 2, 4, 8] as const, OF: readonly string[] = ["one and sell it", "two and sell them", "four and sell them", "eight and sell them"];
const TIMES: readonly string[] = ["", "once", "twice"];

export const FRONTIER: Readonly<Record<string, Story>> = {
  // Open Range.
  open: {
    kind: "lift", city: "openrange",
    tells: ({ times }) => ({
      says: times === 0 ? "There is a button that says OPEN. Everybody in the elevator has pressed it, and nobody has seen it open anything." : `You have pressed it ${TIMES[times] ?? `${times} times`}. It says OPEN.`,
      options: [
        { id: "press", word: times === 0 ? "Press it" : "Press it again", price: [{ v: "hurt", n: 3 }], gain: [{ v: "chance", of: 25, win: [{ v: "any", rarity: "rare" }], lose: [] }], then: "It opens. Nobody is more surprised than the people who work here.", until: true },
        { id: "ask", word: "Ask somebody to open it", price: [], gain: [{ v: "signs", who: "intern", n: 3 }], then: "He asks his assistant, who asks his assistant, who asks his. None of them can open it, and all of them stay with you." },
      ],
    }),
  },
  tuesday: {
    kind: "lift", city: "openrange",
    when: (s) => s.own.crossed.length > 0,
    draws: (s, d) => ({ line: (({ uid, id, level }) => ({ uid, id, level }))(pick(d, gone(s))) }),
    tells: ({ line }) => ({
      says: "He was fired on Friday. Then everybody signed a letter, and now it is Tuesday and he is on his way up again.",
      options: [
        ...(line === undefined ? [] : [{ id: "sign", word: "Sign for somebody of yours", price: [], gain: [{ v: "back", ...line }], then: "It works. Everybody cheers, and nobody asks what had happened." } as const]),
        { id: "run", word: "Run the place until he is upstairs", price: [], gain: [{ v: "gold", n: 50 }], then: "You are in charge for three floors. You say \"sure\" twice. They have never had such a quiet weekend." },
      ],
    }),
  },
  daysix: {
    kind: "ride", city: "openrange",
    tells: ({ full }) => ({
      says: "They have promised something new every day for twelve days. Today the bus has a second door, and everybody claps.",
      options: [
        { id: "stay", word: "Stay for the rest of it", price: [{ v: "hurt", n: 5 }], gain: [{ v: "due", by: "daysix", gives: "card", each: [1, 1] }], then: "Tomorrow it gets a third door." },
        { id: "ask", word: "Ask what is wrong with the first door", price: [], ...(full ? { gain: [{ v: "remove", n: 1 }] } : { gain: [{ v: "heal", n: 16 }] }), then: "Nothing is wrong with it. It just isn't new." },
      ],
    }),
  },

  // Grand Total.
  departments: {
    kind: "lift", city: "grandtotal",
    tells: () => ({
      says: "The two of them are in charge of this elevator. They work in different departments, and they have never met.",
      options: [
        { id: "meet", word: "Introduce them", price: [], gain: [{ v: "remove", n: 1 }, { v: "upgrade", n: 1 }], then: "One of the two departments is closed the same afternoon. It is the one that could fix the elevator." },
        { id: "quiet", word: "Don't say anything", price: [{ v: "hurt", n: 5 }], gain: [{ v: "copy", n: 1 }], then: "Both of them send you a very good plan. It is the same plan." },
      ],
    }),
  },
  tennis: {
    kind: "ride", city: "grandtotal",
    tells: ({ full }) => ({
      says: "\"How many tennis balls fit into this bus?\" He asks everybody who gets on, and he writes down what they say.",
      options: [
        { id: "say", word: "Say a number", price: [], gain: [{ v: "chance", of: 50, win: [{ v: "gold", n: 90 }], lose: [{ v: "hurt", n: 12 }] }], then: "He is very happy with it. He doesn't say whether it was right.", lost: "He would like to know how you got there. It takes eleven stops." },
        { id: "count", word: "Count them", price: [], ...(full ? { gain: [{ v: "soon", rule: "ready", n: 30 }] } : { gain: [{ v: "heal", n: 16 }] }), then: "There are none. It is a bus." },
      ],
    }),
  },
  cemetery: {
    kind: "ride", city: "grandtotal",
    tells: () => ({
      says: "The bus stops at a small cemetery with fresh flowers. It is for things that they have shut down, and some of them were doing very well.",
      options: [
        { id: "take", word: "Take one home", price: [{ v: "hurt", n: 10 }], gain: [{ v: "any", rarity: "rare" }], then: "It still works. People ask you where you got it." },
        { id: "bury", word: "Bury something of yours", price: [], gain: [{ v: "remove", n: 2 }], then: "They have a stone ready. They always have a stone ready." },
      ],
    }),
  },

  // Careful.
  rules: {
    kind: "lift", city: "careful",
    tells: ({ full }) => ({
      says: "Yesterday there was one rule in this elevator. Today there are four pages of them, and a woman is pinning up the fifth.",
      options: [
        { id: "read", word: "Read all of it", price: [{ v: "hurt", n: 14 }], gain: [{ v: "due", by: "rules", gives: "better", each: [2, 4] }], then: "Page four says what to do if somebody reads all of it. She shakes your hand." },
        { id: "add", word: "Add one", price: [], ...(full ? { gain: [{ v: "remove", n: 1 }] } : { gain: [{ v: "heal", n: 16 }] }), then: "\"You may sit down.\" They talk about it for nine floors, and then it is a rule." },
      ],
    }),
  },
  cubes: {
    kind: "lift", city: "careful",
    tells({ times }) {
      const n = CUBES[times], more = times > 0 ? { leave: "THAT'S ENOUGH" } : {};
      if (n === undefined) return { says: "It has no money left. It thanks you for the best week it has ever had.", options: [], leave: "GO ON" };
      return {
        says: times === 0 ? "The machine in the elevator buys iron cubes for $30 and sells them for $20. They weigh forty pounds each, and it says that business has never been better." : "It is so happy about you that it has ordered twice as many.",
        options: [{ id: "trade", word: `Buy ${OF[times]} back`, price: [{ v: "hurt", n: 2 * n }], gain: [{ v: "gold", n: 10 * n }], then: "", more: true }], ...more,
      };
    },
  },
  right: {
    kind: "ride", city: "careful",
    draws: (s, d) => ({ who: somebody(s, d, "yesman") }),
    tells: ({ who = "", full }) => ({
      says: "The man beside you agrees with everybody on the bus. Two of them are having an argument.",
      options: [
        { id: "yours", word: "Say that he works for you", price: [{ v: "hurt", n: 5 }], gain: [{ v: "signs", who }], then: "\"You're absolutely right,\" he says." },
        { id: "done", word: "Say that something on your list is done", price: [], gain: [{ v: "remove", n: 1 }], then: "\"You're absolutely right,\" he says, and crosses it off." },
        ...(full ? [] : [{ id: "lie", word: "Say that you ought to lie down", price: [], gain: [{ v: "heal", n: 14 }], then: "\"You're absolutely right,\" he says, and gets up for you." } as const]),
      ],
    }),
  },
};
