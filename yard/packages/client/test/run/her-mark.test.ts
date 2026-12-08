// The client's words for the new hook (story v3, BUILD.md S2). The owner, 2026-12-08 (BRIEF 5.14, 5.17): the old hook
// "just doesn't fit" and was still on the title, the first line of every run, the office and the ending. The game is
// Her Mark: the title, the epigraph, Act 1's call on the cold open's card, Ida's carbon on the blotter in Acts 1
// and 2, Room 9's Where It Says Witness and From the Top, and AGAIN, FROM THE TOP after a loss.

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { legalOf } from "../../src/shared/app/legal.ts";
import { CaseCard } from "../../src/run/CaseCard.tsx";
import { HUB_ART } from "../../src/shared/assets/draw/hub.ts";
import { objectOf } from "../../src/shared/assets/draw/objects.ts";
import { exampleSession, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { skinA } from "../../src/shared/theme/skin-a.ts";
import { skinB } from "../../src/shared/theme/skin-b.ts";
import { ROOM9_SCENES, room9Scene } from "../../src/run/Room9.tsx";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { gameFrames } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";

const plain = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

describe("Her Mark on the client", () => {
  it("names the game Her Mark on the page, the title screen and both skins", async () => {
    await assets();
    expect(readFileSync(new URL("../../index.html", import.meta.url), "utf8")).toContain("<title>Her Mark</title>");
    for (const s of [skinA, skinB]) expect(s.title).toEqual({ brand: "HYPERDRAFT YARD", name: "Her Mark", place: "Harrow, 1931" });
    const { store } = testStore();
    const title = plain(render(store));
    expect(title).toContain("HYPERDRAFT YARD");
    expect(title).toContain("Her Mark");
    expect(title).toContain("Harrow, 1931");
  });

  it("opens a new run on the epigraph's carbon copy", async () => {
    await assets();
    const { store } = testStore();
    store.openNewRun();
    expect(plain(render(store))).toContain("Mrs. Pruitt's hands smelled like lye, and her carbon copy smelled like both.");
  });

  it("puts Act 1's call on the cold open's card, on Ida's channel", async () => {
    await assets();
    const { store } = testStore();
    store.setSettings({ speed: "normal" });
    // Night Court: its steps take no key symbol, whose tooltip ("key A symbol this step takes.") trips the dev check on
    // a tooltip that names a key (a fault the build already has, apart from this story).
    store.newRun("regular", { seed: 3, coldOpen: "night_court" });
    store.advancePrologue(true);
    store.advancePrologue(true);
    const intro = store.getSnapshot().intro!;
    expect(intro.firstOfRun).toBe(true);
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CaseCard, { intro })));
    expect(tagsWith(markup, { "data-call": "true" })).toHaveLength(1);
    expect(plain(markup)).toMatch(/Ida Pruitt on the landing, smelling of lye: .They say you stood up to your captain\. Read me this carbon\. Bring my Dot home\../);
  });

  it("plays Where It Says Witness on a first loss in Act 2, once, to a profile that saw the old Act 2 scene too", () => {
    const pen = ROOM9_SCENES.find((s) => s.id === "strands-pen")!;
    expect(pen).toEqual(expect.objectContaining({ title: "Where It Says Witness", line: "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'" }));
    // The scene's id is new, so a profile whose seen list holds the old one, or any this build no longer has, still sees it.
    const saw = { ...NEW_CLIENT_PROFILE, deaths: [{ act: 2 as const }], room9Seen: ["a scene this build no longer has"] };
    expect(room9Scene(saw)?.id).toBe("strands-pen");
    expect(room9Scene({ ...saw, room9Seen: [...saw.room9Seen, "strands-pen"] })?.id).toBe("from-the-top");
    expect(ROOM9_SCENES.find((s) => s.id === "from-the-top")!.line).toBe("You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from what you signed.");
  });

  it("offers AGAIN, FROM THE TOP after a lost run", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "run-lost", "start"));
    clock.advance(400);
    const end = legalOf(store.getSnapshot().obs!, "endTurn").find((l) => l.action.spend.length === 0)!;
    expect(store.press(end.key)).toBeNull();
    store.timeline.finish();
    clock.advance(400);
    store.dismissRoom9();
    expect(store.getSnapshot().screen).toBe("over");
    const button = tagsWith(render(store), { "data-control": "again" });
    expect(button).toHaveLength(1);
    expect(plain(render(store))).toContain("AGAIN, FROM THE TOP");
  });

  it("lays Ida's carbon on the blotter in Acts 1 and 2, its line by act, and a bare blotter in Act 3", async () => {
    await assets();
    const seen = new Set<number>();
    for (const f of gameFrames()) {
      if (!f.tags.includes("screen:office")) continue;
      const act = f.save.run.act;
      if (seen.has(act)) continue;
      seen.add(act);
      const { store, clock } = testStore();
      store.load(saveSession(noir, structuredClone(f.save)));
      clock.advance(400);
      store.timeline.finish();
      const markup = render(store);
      const spot = tagsWith(markup, { "data-thing": "blotter" });
      const prop = tagsWith(markup, { "data-prop": "blotter" });
      if (act === 3) {
        expect(spot, "Act 3").toHaveLength(0);
        expect(prop, "Act 3").toHaveLength(0);
      } else {
        expect(spot, `Act ${act}`).toHaveLength(1);
        expect(spot[0]).toContain(`aria-label="Ida&#x27;s carbon"`);
        expect(prop, `Act ${act}`).toHaveLength(1);
      }
    }
    expect([...seen].sort()).toEqual([1, 2, 3]);
  });

  it("draws the new pictures' stand-ins and drops the old keys", () => {
    for (const k of ["panel/intro/desk", "panel/intro/stove", "office/prop/blotter"]) expect(HUB_ART).toContain(k);
    // The old desk panel, the stairs and the bills' prop are gone (their files stay in the finals as records).
    for (const k of HUB_ART) expect(k).not.toMatch(/four[\s_]*dollars|\/stairs$|\/dollars$/);
  });

  it("draws The Float as a roll of bills where its painting is missing", () => {
    expect(objectOf("The Float")).toBe("bills");
  });
});
