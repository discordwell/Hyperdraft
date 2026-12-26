// The wiki's questions as wiki-signs.test.ts and wiki-undo.test.ts prove them.

import { expect, it } from "vitest";
import type { Action, BoardLead, DeckEntry } from "@yard/core";
import { leadId } from "@yard/core";
import { QUESTIONS } from "../../../../games/four-dollars/wiki/questions.ts";
import { card } from "../../../wiki/src/examples/dsl.ts";
import type { Session } from "../../src/shared/session/session.ts";

const answers = new Map(Object.values(QUESTIONS).flatMap((qs) => qs.map((q) => [q.id, q] as const)));
/** One question's proof, under the question and its answer. */
export const proves = (id: string, proof: () => void | Promise<void>): void => {
  const q = answers.get(id);
  it(`${id}: ${q?.q ?? "no such question"} ${q?.a ?? ""}`, async () => {
    expect(q, "a question of the wiki").toBeDefined();
    await proof();
  });
};
export const open = (lead: string, lastDay: number, soured = false): BoardLead => ({ lead: leadId(lead), lastDay, soured });
/** A deck of these cards, each called by its name and place: jab1, jab2. */
export const deckOf = (...ids: readonly string[]): DeckEntry[] => ids.map((id, i) => card(`${id}${i + 1}`, id));
export const labels = (deck: readonly DeckEntry[]): string[] => deck.map((d) => d.label);
/** Does the first thing of the kind that can be done now. */
export function does(s: Session, is: (a: Action) => boolean): void {
  const l = s.obs().legal.find((x) => is(x.action));
  if (l === undefined) throw new Error("nothing of the kind can be done now");
  expect(s.act(l.key).ok).toBe(true);
}
export function fightOf(s: Session) {
  const { screen } = s.obs();
  if (screen.view !== "encounter") throw new Error(`no fight: ${screen.view}`);
  return screen;
}
