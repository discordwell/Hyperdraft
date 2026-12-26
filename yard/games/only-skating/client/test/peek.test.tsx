// A card held under the other button shows what a fix makes of it (LN528). The shell draws that explanation, on every page
// that has a card, and asks the client for what is in it.

import { expect, it } from "vitest";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { pointsSaid } from "../../mechanics/line/glance.ts";
import client from "../index.tsx";
import { pinnedOf } from "../signs.tsx";
import { faceOf } from "../table.tsx";
import { frame } from "./page.tsx";

/** What a card says of itself: its own points, on its name's strip and no longer in its words (signs.tsx, 2026-12-23), and the rest of its words. */
const said = (text: string) => { const own = pointsSaid(text); return own === null ? { n: null, plain: false, rest: text } : { n: own.n, plain: own.plain, rest: own.rest }; };

it("a card on every page that offers one has its fix there: its own printed upgrade, word for word, and what that makes better yet", () => {
  let fixes = 0;
  for (const id of ["reward", "shop", "fix"]) {
    const { screen, run } = client.engine.observe(frame(id));
    const offered: readonly CardFaceView[] = screen.view === "reward" && screen.choice?.choice === "card" ? screen.choice.options : screen.view === "fence" ? [...screen.cards.map((c) => c.card), ...run.deck] : screen.view === "study" ? screen.upgrades : [];
    expect(offered.length, id).toBeGreaterThan(0);
    for (const card of offered) {
      const ups = client.upgradesOf!(faceOf(card, 7), null as never)!, first = ups[0];
      expect(ups.map((u) => [u.id, u.tier, u.upgraded]), `${id}: ${card.name}`).toEqual(ups.map((_, i) => [card.card, card.tier + 1 + i, true]));
      if (card.upgrade === null) continue;
      fixes++;
      const { points } = pinnedOf(first!.pinned ?? "");
      expect({ n: points?.n ?? null, plain: points?.plain ?? false, rest: first!.text }, `${id}: ${card.name}`).toEqual(said(card.upgrade.to.text));
    }
  }
  expect(fixes).toBeGreaterThan(3);
});
