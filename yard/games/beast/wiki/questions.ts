// The questions a player asks of the Beast's cage that a page's lines leave to be worked out, each with its answer in one
// line (packages/wiki/src/registry.ts `Question`). They stand on the page that answers them, in the game and on the hosted
// wiki, and the ask box gives the answer to one asked in other words at once.
//
// - Every answer is played: test/wiki-questions.test.ts holds a proof for each id here, a fight of the pack through the
//   real `step`, and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.
//
// "Break" is the word of the marks on a thing's line (client/cage.tsx: "3 more Fright to break", "Exact break") and
// "without terrifying it" the owner's (2026-12-21, docs/yard/BRIEF.md 5.73): the pages say Fright, nerve and panic, so a
// question in those words found no page (the hosted ask, 2026-12-22).

import type { Question } from "../../../packages/wiki/src/registry.ts";

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  "t:nerve": [
    {
      id: "break-exact",
      q: "How do I break a thing without terrifying it?",
      a: "Bring its Fright to exactly its nerve, and it runs into the cage with no panic. A card aimed at it shows a tick, Exact break, when it would land right there.",
      also: [
        "How do I break an enemy without terrifying it?",
        "How do I break something without panic?",
        "How do I get an exact break?",
        "What is an exact break?",
        "What does the tick on a thing mean?",
        "How do I catch a thing without scaring it too much?",
        "How do I stop a thing from panicking?",
        "How do I cage it with no panic?",
      ],
    },
    {
      id: "break-many",
      q: "What if two things break in the same turn?",
      a: "They share the cage. Their pushes add up, and one door shuts on all of them.",
      also: ["Can I catch more than one thing at once?", "Can two things be in the cage together?", "What happens when several things run into the cage?"],
    },
  ],
  "t:panic": [
    {
      id: "past-nerve",
      q: "Is Fright past a thing's nerve wasted?",
      a: "No, it is worse than wasted. Each point past its nerve is panic, and pushes the bars one harder until you calm the cage.",
      also: ["What happens if I give a thing too much Fright?", "Is overkill wasted?", "What if I scare it too much?", "What happens when I terrify a thing?", "Why does it push harder than its number?"],
    },
    {
      id: "loud-in-cage",
      q: "Does a loud card frighten what is already in the cage?",
      a: "Yes. Loud lands on everything not shut in, so noise made after a break adds panic in the cage. Make the noise first.",
      also: ["Does Loud hit things in the cage?", "Why does the thing in my cage keep panicking?", "Does noise add panic?", "Should I play loud cards before or after I catch something?"],
    },
  ],
  "u:cage.dig": [
    {
      id: "draw-price",
      q: "Does it cost anything to draw more cards?",
      a: "Yes, from the second one on. The first card you draw after your five is free, the next gives the cage 1 panic, the one after it 2, and so on until the turn ends. The draw pile shows what the next one gives.",
      also: ["Is drawing cards free?", "Should I play every draw card?", "Can I draw my whole deck?", "What does the number on the draw pile mean?", "Why did the cage get panic when I drew a card?"],
    },
    {
      id: "own-panic-off",
      q: "How do I get rid of the cage's own panic?",
      a: "Calm the cage, or shut the door. Duck takes half of it, any other calm takes it all, and a door that shuts leaves none. If the cage bursts, it stays.",
      also: ["What is the cage's own panic?", "Why does my empty cage have panic?", "Does the panic from drawing go away?", "Does the cage's panic last until next turn?"],
    },
  ],
  "t:calm": [
    {
      id: "calm-stays",
      q: "Does calming a thing let it out of the cage?",
      a: "No. A calm takes off panic alone, so the thing stays in the cage with its nerve full.",
      also: ["Will Duck let a thing out?", "Can a calm free a thing?", "Does it leave the cage if I calm it?"],
    },
  ],
};
