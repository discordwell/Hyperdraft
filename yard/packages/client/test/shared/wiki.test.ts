// The game's wiki inside the game (shared/wiki): its pages from the wiki's file, or from the game's terms where a page is
// served without one, the search over them, and the panel's way back.

import { readManifest } from "../../../core/node/manifest.ts";
import { noir } from "@yard/content-noir";
import { afterEach, describe, expect, it } from "vitest";
import { parseAskFile } from "../../../shell/src/wiki/ask.ts";
import { askFor } from "../../../wiki/bin/ask.ts";
import { pagesNamed } from "../../src/shared/wiki/Panel.tsx";
import { hasPage, pageAt, pagesNow, printedCard, setPagesFile } from "../../src/shared/wiki/pages.ts";
import { WikiStore } from "../../src/shared/wiki/store.ts";
import { GAME_TERMS } from "../../src/shared/wiki/terms.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";

/** The wiki's file as the page reads it. */
const read = async () => parseAskFile(await askFor(readManifest("four-dollars")));

afterEach(() => setPagesFile(null));

describe("the wiki's pages in the game", () => {
  it("hold every term before the file is in, and every card, relic, foe and rule once it is", async () => {
    expect(GAME_TERMS.terms.filter((t) => !hasPage(`t:${t.id}`))).toEqual([]);
    expect(hasPage("c:jab")).toBe(false);
    setPagesFile(await read());
    expect(Object.keys(noir.content.cards).filter((id) => !hasPage(`c:${id}`))).toEqual([]);
    expect(Object.keys(noir.content.relics).filter((id) => !hasPage(`r:${id}`))).toEqual([]);
    expect(Object.keys(noir.content.enemies).filter((id) => !hasPage(`e:${id}`))).toEqual([]);
    expect(hasPage("u:26")).toBe(true);
    expect(hasPage("c:no_such_card")).toBe(false);
    expect(hasPage("e:no_such_foe")).toBe(false);
  });

  it("keep a foe first met in the last act out of the search, and read it to a player who meets it", async () => {
    setPagesFile(await read());
    const hidden = Object.values(noir.content.enemies).filter((d) => !pagesNow().byId.has(`e:${d.id}`));
    expect(hidden.length).toBeGreaterThan(0);
    for (const d of hidden) {
      expect(pagesNamed(d.name, pagesNow()).some((p) => p.id === `e:${d.id}`), d.name).toBe(false);
      expect(pageAt(`e:${d.id}`)!.text, d.name).not.toBe("");
      expect(pageAt(`e:${d.id}`)!.title).toBe(d.name);
    }
  });

  it("are found by a title, its start, a word in it, or a word a player brings", async () => {
    setPagesFile(await read());
    const first = (q: string): string | undefined => pagesNamed(q, pagesNow())[0]?.id;
    expect(first("exposed")).toBe("t:exposed");
    expect(first("exh")).toBe("t:exhaust");
    expect(first("vulnerable")).toBe("t:exposed");
    expect(pagesNamed("zzz", pagesNow())).toEqual([]);
  });

  it("draw a card as a run prints it", () => {
    const deck = firstTurnSession(noir, "ninth_street_shakedown").obs().run.deck.filter((c) => !c.upgraded);
    expect(deck.length).toBeGreaterThan(5);
    for (const { uid: _, ...face } of deck) expect(printedCard(face.card)).toEqual(face);
  });
});

describe("the wiki's panel", () => {
  it("goes on from page to page and back, and closes from the first", () => {
    const w = new WikiStore();
    w.open("t:hunch");
    w.open("t:wild");
    expect(w.get()?.stack).toEqual(["t:hunch", "t:wild"]);
    w.back();
    expect(w.get()?.stack).toEqual(["t:hunch"]);
    w.back();
    expect(w.isOpen()).toBe(false);
  });
});
