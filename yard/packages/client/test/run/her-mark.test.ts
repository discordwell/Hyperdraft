// The client's words for the new hook (story v3, BUILD.md S2). The owner, 2026-12-08 (BRIEF 5.14, 5.17): the old hook
// "just doesn't fit" and was still on the title, the first line of every run, the office and the ending. The game is
// Her Mark: the title, the run's first fight with its name over it and no card (BUILD-WORDS W3),
// Ida's paper on the blotter in Acts 1 and 2, Room 9's Where It Says Witness and From the Top, and AGAIN, FROM THE TOP
// after a loss.

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { skinA } from "../../src/shared/theme/skin-a.ts";
import { skinB } from "../../src/shared/theme/skin-b.ts";
import { Credits } from "../../src/run/Credits.tsx";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

const plain = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

describe("Her Mark on the client", () => {
  // The owner, 2026-12-20: the title is "Harrow, 1931" (it was "Her Mark"). It is said once on the title screen, with no
  // line of place under it, and the old title is gone from every screen.
  it("names the game Harrow, 1931 on the page, the title screen, the credits and both skins", async () => {
    await assets();
    expect(readFileSync(new URL("../../index.html", import.meta.url), "utf8")).toContain("<title>Harrow, 1931</title>");
    for (const s of [skinA, skinB]) expect(s.title).toMatchObject({ brand: "HYPERDRAFT YARD", name: "Harrow, 1931" });
    const { store } = testStore();
    const title = plain(render(store));
    expect(title).toContain("HYPERDRAFT YARD");
    expect(title.split("Harrow, 1931")).toHaveLength(2);
    expect(title).not.toMatch(/Her Mark/i);
    const credits = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Credits)));
    expect(plain(credits)).toContain("HYPERDRAFT YARD: Harrow, 1931.");
  });

  // The owner's report (2026-12-09, BRIEF 5.21): the run's first card read him "Read me this carbon. Bring my Dot
  // home." under the case's opening, "a whole bunch of claudeslop text". BUILD-WORDS W3: there is no case card and no
  // call; the fight comes straight after the act card, its name over the first frame for a moment.
  it("opens the run's first fight with its name over it, and no case card, no call and no opening", async () => {
    await assets();
    const { store } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 3, coldOpen: "night_court" });
    store.advancePrologue(true);
    store.advancePrologue(true);
    const snap = store.getSnapshot();
    expect(snap.prologue).toBeNull();
    expect(snap.screen).toBe("encounter");
    expect(snap.caseName?.name).toBe("Night Court");
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "case-name" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-region": "intro" })).toHaveLength(0);
    expect(tagsWith(markup, { "data-call": "true" })).toHaveLength(0);
    expect(plain(markup)).not.toMatch(/carbon|Bring my Dot home|They say you stood up/);
  });

  // Regression (2026-12-21, looked at at 750 by 340): on a phone the card picked up in that moment was raised under the
  // name, which covered its rules.
  it("goes when the first card is picked up", () => {
    const { store } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 4, coldOpen: "night_court" });
    store.advancePrologue(true);
    store.advancePrologue(true);
    expect(store.getSnapshot().caseName).not.toBeNull();
    const screen = store.getSnapshot().obs!.screen;
    if (screen.view !== "encounter") throw new Error("not in the fight");
    store.select(screen.hand[0]!.uid);
    expect(store.getSnapshot().caseName).toBeNull();
  });
});
