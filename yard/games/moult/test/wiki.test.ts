// The wiki gives players an answer to each of their questions (wiki/questions.ts), and each answer is true: it is played here, by the
// proofs of test/questions/. A proof shows what makes its answer true and what would be so otherwise: that the second Shell waits is
// the end of a turn and then the moult, never the moult alone. Every number in it is read from the pack (wiki/reads.ts).

import { expect, it } from "vitest";
import { game } from "../content/index.ts";
import { hints } from "../wiki/hints.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { PROOFS as AGAINST } from "./questions/against.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as TOGETHER } from "./questions/together.ts";

/** The way an answer goes, held against its own first word, so that one turned round fails until its proof is looked at again; and what plays it. */
export type Proofs = Readonly<Record<string, readonly ["yes" | "no" | "fact", () => void | Promise<void>]>>;

const PROOFS: Proofs = { ...FIRST, ...TOGETHER, ...AGAINST };
const asked = Object.values(QUESTIONS).flat();

it("every question has a proof, and every proof a question", () => expect(Object.keys(PROOFS).sort()).toEqual(asked.map((q) => q.id).sort()));

it.each(asked.map((q) => [q.id, q] as const))("%s", async (id, { q, a }) => {
  const [way, run] = PROOFS[id]!;
  expect(/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact", `${q} ${a}`).toBe(way);
  await run();
});

// 24 December 2026: a hint that is not true is worse than none.
it("what a hint names is in the game", () => {
  const { cards, relics, enemies } = game.content;
  expect([...hints.ways.flatMap((w) => [...w.cards.filter((id) => !(id in cards)), ...w.relics.filter((id) => !(id in relics))]), ...Object.keys(hints.helps).filter((id) => !(id in enemies))]).toEqual([]);
});
