// The wiki gives players an answer to each of their questions (wiki/questions.ts), and each answer is true: it is played here, by the
// proofs of test/questions/. A proof shows what makes its answer true and what would be so otherwise: that the second Shell waits is
// the end of a turn and then the moult, never the moult alone. Every number in it is read from the pack (wiki/reads.ts).

import { expect, it } from "vitest";
import type { EnemyDef } from "../../../packages/core/src/index.ts";
import { modulesOf, rulesOf } from "../../../packages/core/src/index.ts";
import { describeEnemy } from "../../../packages/wiki/src/behaviour.ts";
import { game } from "../content/index.ts";
import { SHELLS } from "../deals/index.ts";
import type { ShellId } from "../mechanics/shells.ts";
import { hints } from "../wiki/hints.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { called } from "../wiki/when.ts";
import { fight, mark, on, says } from "./helpers/fight.ts";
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

// 25 December 2026: 58 pages of the wiki said "When the fight calls for it, instead: Hooks at you", which tells nobody when.
it("a move that a foe's own rule puts in is told with what brings it on", () => {
  const enemies = Object.values(game.content.enemies);
  expect(enemies.flatMap((e) => describeEnemy(game, e).setByFight.filter((move) => called(e.id, move) === undefined).map((move) => `${e.id}: ${move}`))).toEqual([]);
});

// 28 December 2026: with Hard lit, Loy's page said that his first hit finds her and that his shell comes down for 40. In the fight it was three, and 55.
it("what the wiki says of Loy is what the fight says, on Regular and on Hard", () => {
  const { traits = [] } = game.content.enemies["loy_king" as never] as EnemyDef, knows = traits.find((t) => t.id === "knows")!;
  for (const hard of [false, true]) {
    const s = fight("a3_loy", "", { hard });
    expect(says(s, "loy_king", "knows")).toContain(hard ? knows.hardSays : knows.says);
    expect(hints.helps["loy_king"]).toMatch(new RegExp(`\\b${mark(s, "loy_king", "down")}\\b`));
  }
});

// 28 December 2026: since each shell had rules of its own the wiki's rules left out that foes gain Might in a fight that drags on.
it("the rules tell of a fight that drags on, in her own shell and in each of the five", () => {
  const worn = [undefined, ...(Object.keys(SHELLS) as ShellId[])];
  const tells = (shell: ShellId | undefined): boolean => { const g = on(fight("a1_tempers", "", { in: shell })); return modulesOf(g).some((m) => rulesOf(g, m).some((r) => r.text.includes("foes gain Might as each turn starts"))); };
  expect(worn.filter((shell) => !tells(shell))).toEqual([]);
});
