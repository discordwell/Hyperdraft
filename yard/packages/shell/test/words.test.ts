// The shell's own words a newcomer reads (docs/yard/harness/WORDS.md: "the game's own words to the player stay
// plain"). Regression (ask T7-shell-words, the second game's slice, 2026-12-09): a rarity's tooltip described the mark
// ("A small corner and a diamond. Rarer than a common.") where the game never shows "common"; the settings drawer's last
// heading was "ELSEWHERE" over a TITLE button; and with Names on, the glyphs on a card's face took no name where the
// intents' and the statuses' did.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { IntentRow, UNREAD_GLYPH, UNREAD_TIP } from "../src/ui/plate/IntentChips.tsx";
import { RARITY_WORDS } from "../src/ui/card/rarity.tsx";
import { Settings } from "../src/ui/Settings.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const face: CardFace = { uid: 7, title: "Swing", text: "{glyph:hit} 6, then {glyph:guard} 3.", kind: "attack", rarity: "rare", art: null, glyph: "hit", cost: 1, upgraded: false };

describe("the shell's words", () => {
  it("says what a rarity means to the player: how often such a card is offered, not what its mark looks like", () => {
    for (const w of Object.values(RARITY_WORDS)) {
      expect(w.line).toMatch(/^Offered /);
      expect(w.line).not.toMatch(/corner|diamond|star|\bcommon\b/i);
    }
  });

  it("heads the settings drawer's way back to the title with words a person would say", () => {
    const { store } = testStore();
    store.newRun("regular");
    const markup = render(store, createElement(Settings));
    const legends = [...markup.matchAll(/<legend[^>]*>([^<]*)<\/legend>/g)].map((m) => m[1]);
    // Straight under the rules, or first where a game has none: before all there is to set, so that it is in sight.
    expect(legends[0]).toBe("Stop for now");
    expect(legends.indexOf("Stop for now")).toBe(legends.indexOf("Rules") + 1);
    expect(markup).toContain("Back to the title");
  });

  it("writes each card-face glyph's name under it with Names on, and none with Names off", () => {
    const { store } = testStore();
    const at = (labels: boolean) => {
      store.setSettings({ labels });
      return render(store, createElement(Card, { face, w: 120, h: 170, zone: "hand" }));
    };
    const on = at(true);
    expect(tagsWith(on, { "data-label-of": "hit" })).toHaveLength(1);
    expect(tagsWith(on, { "data-label-of": "guard" })).toHaveLength(1);
    expect(on).toMatch(/data-label-of="hit"[^>]*>Hit</);
    expect(on).toMatch(/data-label-of="guard"[^>]*>Block</);
    expect(tagsWith(at(false), { "data-label-of": "hit" })).toHaveLength(0);
  });

  // Regression (mothlight on a phone, 2026-12-22): Names on changed nothing in a fight whose intents are joined rows.
  it("writes the names of a joined row's chips with Names on, where the row asks for them", () => {
    const { store } = testStore();
    store.setSettings({ labels: true });
    const row = (named: boolean) => render(store, createElement(IntentRow, { figure: "e1", intent: { unread: false, chips: [{ glyph: "hit", n: "9", times: 1, tip: "" }] } as never, u: 1, joined: {}, named }));
    expect(row(true)).toMatch(/data-label-of="hit"[^>]*>Hit</);
    expect(tagsWith(row(false), { "data-label-of": "hit" })).toHaveLength(0);
  });

  // Regression (ask T7-unread-name, the second game's slice, 2026-12-09): the unread stamp printed no name with Names
  // on, so on a hall where every foe's intent was the stamp no intent had one.
  it("writes the unread stamp's name under it with Names on, as every other chip, and none with Names off", () => {
    const { store } = testStore();
    const at = (labels: boolean) => {
      store.setSettings({ labels });
      return render(store, createElement(IntentRow, { figure: "e1", intent: { unread: true, chips: [] }, u: 1 }));
    };
    const on = at(true);
    expect(tagsWith(on, { "data-label-of": UNREAD_GLYPH })).toHaveLength(1);
    expect(on).toMatch(new RegExp(`data-label-of="${UNREAD_GLYPH}"[^>]*>${UNREAD_TIP.title}<`));
    expect(tagsWith(at(false), { "data-label-of": UNREAD_GLYPH })).toHaveLength(0);
  });
});
