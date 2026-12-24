// Skin B's encounter parts (B is the skin a page draws with by default, and the
// one Node renders): the case band is one panel of tiles with no "THE CASE" on
// it (owner 2026-12-03: "It doesn't need to say 'The CASE' in capital
// letters") and no word but the open steps' names (audit 5.3 C2); END TURN is
// the painted pennant in each of its states; the energy starburst still reads
// as the observation's number.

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
  const m = encounterModel(store.getSnapshot(), frameAt(w, h), store.game.content);
  if (m === null) throw new Error("no encounter");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CaseBand, { m, preview: null })));
}

describe("skin B's encounter", () => {
  it("is the skin Node draws with", () => {
    expect(skin.id).toBe("B");
    expect(skin.parts).toMatchObject({ endTurn: "pennant", energy: "burst", cardFrame: "bar" });
  });

  it("puts the case's steps on one panel of tiles, with no THE CASE and no word but the open steps' names", async () => {
    await assets();
    for (const { store } of [s1(), cellar()]) {
      for (const [w, h] of [
        [1440, 900],
        [1024, 768],
      ] as const) {
        const markup = band(store, w, h);
        const e = enc(store);
        expect(tagsWith(markup, { "data-band": "true" })).toHaveLength(1);
        expect(tagsWith(markup, { class: "enc-tile" })).toHaveLength(e.beats.flatMap((b) => b.steps).length);
        const open = e.beats.find((b) => b.state === "open")!.steps.filter((s) => !s.filled);
        // What a reader sees on the band: the open steps' names and numbers (every other word is a tooltip).
        expect(text(markup).replace(/\b\d+\b/g, "").trim().toUpperCase()).toBe(open.map((s) => s.name.toUpperCase()).join(" "));
        expect(text(markup).toUpperCase()).not.toMatch(/\bTHE\s+CASE\b/);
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

    // A choice pending (Snoop's scry in the cellar) leaves END TURN with nothing legal to send, drawn in its ready cloth
    // with why as its tooltip: the slate "off" cloth read as the turn being over (the owner's first game, 2026-12-06).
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
    const waiting = render(c);
    expect(tagsWith(waiting, { "data-pennant": "off" })).toHaveLength(0);
    expect(tagsWith(waiting, { "data-pennant": "ready" })).toHaveLength(1);
    expect(tagsWith(waiting, { "data-end-turn-waits": "true" })[0]).toContain('data-tip="End turn"');
  });

  // owner 2026-12-03: "I like the more stylised End Turn banner and 3/3". The "/3" is the observation's energy per turn
  // (rule 13), so it reads 3/3 on turn 1 and 2/3 after a 1-cost play.
  it("shows the energy in a starburst as 3/3, and 2/3 after a 1-cost play", async () => {
    await assets();
    const { store } = s1();
    const burst = () => {
      const markup = render(store);
      const tag = tagsWith(markup, { "data-energy-burst": "true" });
      expect(tag).toHaveLength(1);
      expect(tag[0]).toContain('role="img"');
      const part = (p: string) => markup.match(new RegExp(`data-burst-part="${p}"[^>]*>(?:<text[^>]*>[^<]*</text>)*?<text[^>]*>([^<]*)</text></g>`))?.[1];
      return { label: tag[0]!.match(/aria-label="([^"]*)"/)?.[1], now: part("now"), per: part("per") };
    };
    expect(enc(store).turn).toBe(1);
    expect(burst()).toEqual({ label: "Energy 3 of 3", now: "3", per: "/3" });
    const card = enc(store).hand.find((h) => h.cost === 1 && h.playable)!;
    const play = store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card === card.uid)!;
    expect(store.press(play.key)).toBeNull();
    store.timeline.finish();
    expect(burst()).toEqual({ label: "Energy 2 of 3", now: "2", per: "/3" });
  });
});
