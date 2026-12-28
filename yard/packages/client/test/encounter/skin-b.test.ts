// Skin B's encounter parts (B is the skin a page draws with by default, and the
// one Node renders): the case band is one panel of tiles with no "THE CASE" on
// it (owner 2026-12-03: "It doesn't need to say 'The CASE' in capital
// letters") and no word but the open steps' names (audit 5.3 C2); END TURN is
// the painted pennant in each of its states; the energy starburst still reads
// as the observation's number.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { CaseBand } from "../../src/encounter/CaseBand.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { assets, cellar, enc, frameAt, render, s1, tagsWith } from "./helpers.ts";

const text = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

function band(store: Store, w = 1440, h = 900): string {
  const m = encounterModel(store.getSnapshot(), frameAt(w, h), store.game.content);
  if (m === null) throw new Error("no encounter");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CaseBand, { m, preview: null })));
}

describe("skin B's encounter", () => {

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
