// Skin B's encounter parts (B is the skin a page draws with by default, and the
// one Node renders): the case band's steps stand alone with no "THE CASE" on
// it (owner 2026-12-03: "It doesn't need to say 'The CASE' in capital
// letters"); END TURN is the painted pennant in each of its states; the energy
// starburst still reads as the observation's number.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { cellarSession, exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { CaseBand } from "../../src/encounter/CaseBand.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { pressEndTurn } from "../../src/encounter/endturn.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, cellar, enc, frameAt, render, s1, tagsWith } from "./helpers.ts";

const text = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

function band(store: Store, w = 1440, h = 900): string {
  const m = encounterModel(store.getSnapshot(), frameAt(w, h));
  if (m === null) throw new Error("no encounter");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CaseBand, { m, preview: null })));
}

describe("skin B's encounter", () => {
  it("is the skin Node draws with", () => {
    expect(skin.id).toBe("B");
    expect(skin.parts).toMatchObject({ endTurn: "pennant", energy: "burst", cardFrame: "bar", steps: "row" });
  });

  it("puts the row of steps on a band of its own, with no THE CASE anywhere on it", async () => {
    await assets();
    for (const { store } of [s1(), cellar()]) {
      for (const [w, h] of [
        [1440, 900],
        [1024, 768],
      ] as const) {
        const markup = band(store, w, h);
        expect(tagsWith(markup, { "data-step-band": "true" })).toHaveLength(1);
        expect(tagsWith(markup, { class: "enc-step" })).toHaveLength(enc(store).steps.length);
        // The case's own name is the observation's; strip it, and nothing on the band may still say THE CASE.
        const words = text(markup).toUpperCase().replace(enc(store).case.name.toUpperCase(), "");
        expect(words).not.toMatch(/\bTHE\s+CASE\b/);
      }
    }
  });

  it("draws END TURN as the pennant, ready, armed to kill, and disabled", async () => {
    await assets();
    const ready = render(s1().store);
    expect(tagsWith(ready, { "data-pennant": "ready" })).toHaveLength(1);
    expect(ready).toMatch(/<button[^>]*class="pennant"[^>]*>.*?END TURN/);

    const t = testStore();
    t.store.load(exampleSession(noir, "run-lost", "start"));
    t.clock.advance(400);
    // A turn that kills: the first press arms, the pennant turns to its warning colours with the warning on it.
    pressEndTurn(t.store, t.store.getSnapshot());
    const armed = render(t.store);
    expect(tagsWith(armed, { "data-pennant": "armed" })).toHaveLength(1);
    expect(text(armed)).toContain("THIS KILLS YOU. PRESS AGAIN");

    // A choice pending (Snoop's scry in the cellar) leaves END TURN with nothing legal to send: the flat slate cloth.
    // Turn 1 of the cellar, whose hand the bible's stated first shuffle deals: turn 3's comes from a reshuffle
    // rule 129 keys (2026-12-03), which no longer deals Snoop there.
    const t1 = testStore();
    t1.store.setSettings({ speed: "instant" });
    t1.store.load(cellarSession(noir, { shuffles: 1, emptyTurns: 0 }));
    t1.clock.advance(400);
    const c = t1.store;
    const snoop = enc(c).hand.find((h) => h.name === "Snoop")!;
    const play = c.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card === snoop.uid)!;
    expect(c.press(play.key)).toBeNull();
    c.timeline.finish();
    expect(enc(c).pending).not.toBeNull();
    expect(tagsWith(render(c), { "data-pennant": "off" })).toHaveLength(1);
  });

  it("shows the energy in a starburst that still says the number", async () => {
    await assets();
    const { store } = s1();
    const markup = render(store);
    const e = enc(store).energy;
    const tag = tagsWith(markup, { "data-energy-burst": "true" });
    expect(tag).toHaveLength(1);
    expect(tag[0]).toContain(`aria-label="Energy ${e}"`);
    expect(tag[0]).toContain('role="img"');
    expect(markup).toMatch(new RegExp(`<text[^>]*>${e}</text>`));
  });
});
