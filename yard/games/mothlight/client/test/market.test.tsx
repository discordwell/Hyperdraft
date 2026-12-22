// The market's removal (views.tsx `Fence`, 2026-12-22): the deck is not on the page until its button is pressed, and
// nothing takes a card before it is picked.

import { expect, it } from "vitest";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import client from "../index.tsx";

const market = client.frames.scripted().find((f) => f.id.startsWith("fence"))!.save as GameState;
const withGold = (gold: number): GameState => ({ ...market, run: { ...market.run, gold } });
const removals = (s: GameState) => {
  const obs = client.engine.observe(s);
  return client.engine.legal(obs).filter((l) => l.action.t === "removeCard").map((l) => ({ ...l, obs }));
};

it("holds no removal at rest: a button opens the deck, a card is picked, and then it goes", () => {
  // Regression: the whole deck lay in the market, and the first press on a card of it took that card out.
  const html = renderState(client, withGold(400), [1440, 900]);
  const ways = removals(withGold(400));
  expect(ways.length).toBeGreaterThan(5);
  expect(html).toContain(`data-control="${TAKE_OUT.open}"`);
  for (const l of ways) {
    expect(html).not.toContain(`data-action-key="${l.key}"`);
    const card = (l.action as { readonly card: number }).card;
    expect(client.gestures(l, l.obs)).toEqual({ kind: "click", at: `[data-action-key="${l.key}"]`, via: [`[data-control="${TAKE_OUT.open}"]`, `[data-control="${TAKE_OUT.pick(card)}"]`] });
  }
});
