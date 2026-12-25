// What stands on the page beside what then happens. Test players laid the one beside the other (25 December 2026): a card that had come down from
// the cloud cost 0 and showed a 3, and a Meeting about to leave was drawn as hitting for 0.

import { expect, it } from "vitest";
import type { Action, GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { END, after, enc, game, held, into, left } from "../../test/fight.ts";
import { drawn } from "./page.tsx";

const press = (payload: string): Action => ({ t: "mech", id: "limit", payload }) as Action;
const legal = (s: GameState): readonly Action[] => observe(game, s).legal.map((l) => l.action);
/** The page's text from each of these on to the next. */
const parts = (page: string, from: string): readonly string[] => page.split(from).slice(1);
/** The cards of the hand by uid: the number on each, and whether a mark that pays for it hangs there. */
const cards = (page: string) => new Map(parts(page, 'data-card-uid="').filter((c) => c.includes('data-card-zone="hand"')).map((c) => [parseInt(c, 10), { n: Number(/santa-cost[^>]*>(\d+)/.exec(c)?.[1]), paid: c.includes("costs 0 now") }]));
/** So many more cards the marks beside the limit pay for. */
const marks = (page: string): number => parts(page, 'data-region="marks"').reduce((n, m) => n + Number(/aria-label="[^"]*: (\d+)"/.exec(m)![1]), 0);

/** Two turns with a card sent up in each, and what the cloud holds comes down. */
function rained(relics: readonly string[]): GameState {
  let s = into("cloud", ["freeze", "fix", "check", "refactor", "fix", "check", "freeze", "fix", "check", "refactor"], relics);
  s = after(s, press(`up:${held(s, "fix")!}`), END);
  return after(s, END, END);
}
/** Two cards were sent to somebody who is beaten before they are back, and there are several others to play them on. */
function cameHome(relics: readonly string[]): GameState {
  let s = into("boardroom", ["fan", "fix", "fix", "fix", "check"], relics);
  const [foe] = enc(s).enemies, at = (card: string): Action => legal(s).find((a) => a.t === "play" && a.card === held(s, card) && a.target === foe!.uid)!;
  s = after(s, at("fan"));
  for (let i = 0; i < 2; i++) s = after(s, legal(s).find((a) => a.t === "chooseCard" && a.card === held(s, "fix"))!);
  if (enc(s).pending !== null) s = after(s, legal(s).find((a) => a.t === "doneChoosing")!);
  enc(s).enemies[0]!.hp = 1;
  return after(s, at("fix"), END);
}

it("a card shows what it uses of the limit, also one that somebody gave back or that came home", () => {
  for (const [comes, back] of [[rained, ["fix", "freeze"]], [cameHome, ["fix"]]] as const) for (const relics of [[], ["haiku"], ["candle", "haiku"]]) {
    const s = comes(relics), page = drawn(s), hand = cards(page), free = new Set<string>();
    expect(hand.size).toBe(enc(s).piles.hand.length);
    for (const [uid, { n, paid }] of hand) {
      const card = s.run.deck[uid as never]!.card as string, then = after(s, legal(s).find((a) => a.t === "play" && a.card === uid)!);
      expect(paid ? 0 : n, `${card} with ${relics.join(" and ")}`).toBe(left(s) - left(then));
      expect(marks(page) - marks(drawn(then)), `what pays for ${card} with ${relics.join(" and ")}`).toBe(paid ? 1 : 0);
      if (n === 0) free.add(card);
    }
    expect([...free].sort()).toEqual(back);
  }
});
