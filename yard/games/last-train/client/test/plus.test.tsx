// The "+" of an upgraded card (the owner, 2026-12-24: "cards should show if they have an upgrade or not. Little + next to
// the card title!"). Regression: a card worked on wore four bolts and nothing else, and its small picture over a carriage,
// its tab on a phone and every sentence that named it said nothing. From yard/:
//   node_modules/.bin/vitest run -c games/last-train/client/vitest.config.ts games/last-train/client/test/plus.test.tsx

import { describe, expect, it } from "vitest";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import client from "../index.tsx";
import type { LtObs, LtState } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { attr, drawnAt, frameOf, tagValue, tagsWith } from "./page-at.tsx";

const DESK = { w: 1728, h: 934 };
const PHONE = { w: 844, h: 390 };

/** The frame's run with every card of its deck at `tier`. */
function atTier(id: string, tier: number): LtState {
  const s = structuredClone(frameOf(id).save) as unknown as { inner: { run: { deck: Record<string, { tier: number }> } } };
  for (const c of Object.values(s.inner.run.deck)) c.tier = tier;
  return s as unknown as LtState;
}
const drawn = (id: string, tier: number, form: Form) =>
  drawnAt(id, form === "desk" ? DESK : PHONE, form, form === "desk" ? "mouse" : "touch", (store) => {
    store.loadFixture(atTier(id, tier) as never);
    store.settleNow();
    const { tags } = frameOf(id);
    const drawer = tagValue(tags, "drawer");
    if (drawer !== undefined) store.openDrawer(drawer);
    client.frames.place(tags, (msg) => store.send(msg));
  });
const pluses = (markup: string): number => tagsWith(markup, { "data-plus": "true" }).length;
/** The deck's own cards a page draws: what a shop offers is not in it. */
const cards = (d: ReturnType<typeof drawn>): number => {
  const deck = new Set((pageObs(d.model) as LtObs).inner.run.deck.map((c) => String(c.uid)));
  return new Set(tagsWith(d.markup, { "data-card-uid": null }).map((t) => attr(t, "data-card-uid")!).filter((uid) => deck.has(uid))).size;
};

describe("the + of an upgraded card", () => {
  for (const form of ["desk", "phone"] as const) {
    for (const id of ["fight", "fight-train", "fight-ten-flatcars", "fight-deck", "shop-remove"]) {
      it(`stands on every one of the deck's cards drawn: ${id}, ${form}`, () => {
        const worked = drawn(id, 1, form);
        expect(cards(worked)).toBeGreaterThan(0);
        expect(pluses(worked.markup)).toBeGreaterThanOrEqual(cards(worked));
        expect(pluses(drawn(id, 0, form).markup)).toBe(0);
      });
    }
  }

  it("is said where a sentence names the card: a carriage laid this turn, by mouse and by finger", () => {
    for (const form of ["desk", "phone"] as const) {
      expect(drawn("fight-train", 1, form).markup).toContain('aria-label="Take Brace+ back"');
      expect(drawn("fight-train", 0, form).markup).toContain('aria-label="Take Brace back"');
    }
  });
});
