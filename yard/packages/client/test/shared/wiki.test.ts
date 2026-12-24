// The game's wiki inside the game (shared/wiki): its pages from the wiki's file, or from the game's terms where a page is
// served without one, the search over them, and the panel's way back.

import { readManifest } from "../../../core/node/manifest.ts";
import { noir } from "@yard/content-noir";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ModelAnswer } from "../../../shell/src/wiki/ask.ts";
import { parseAskFile } from "../../../shell/src/wiki/ask.ts";
import { askFor } from "../../../wiki/bin/ask.ts";
import { onLook } from "../../src/shared/app/looks.ts";
import { modelSays, saidOf, wikiSays } from "../../src/shared/wiki/ask.ts";
import { pagesNamed } from "../../src/shared/wiki/Panel.tsx";
import { hasPage, pageAt, pagesNow, printedCard, setPagesFile } from "../../src/shared/wiki/pages.ts";
import { followActs } from "../../src/shared/wiki/reached.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { forgetPages, reachAct } from "../../../shell/src/wiki/pages.ts";
import { WikiStore, questionOf } from "../../src/shared/wiki/store.ts";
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

  it("open a later act's foes once a run in this browser has come there, and keep it", async () => {
    setPagesFile(await read());
    const [held] = pagesNow().file!.later!;
    const kept = new Map<string, string>();
    const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    let act = 1;
    let look = (): void => {};
    const store = { getSnapshot: () => ({ mode: "run", obs: { run: { act } } }), subscribe: (l: () => void) => ((look = l), () => {}) } as unknown as Store;
    followActs(store, storage);
    expect(saidOf(wikiSays(`who is ${held!.title}`, pagesNow()), null, pagesNow()).held).toBe(held!.id);
    act = held!.act;
    look();
    expect(pagesNow().byId.has(held!.id)).toBe(true);
    expect([...kept.values()]).toEqual([String(held!.act)]);
    // The next time the page is opened.
    forgetPages();
    setPagesFile(await read());
    expect(pagesNow().byId.has(held!.id)).toBe(false);
    act = 1;
    followActs(store, storage);
    expect(pagesNow().byId.has(held!.id)).toBe(true);
    forgetPages();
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

describe("the ask box", () => {
  const model = (held: boolean): ModelAnswer => ({ answer: "Exposed makes a hit deal half again as much.", pages: ["t:exposed"], held });

  it("answers the wiki's own questions in their words, and what a word means with its page's", async () => {
    setPagesFile(await read());
    const pages = pagesNow();
    const all = [...pages.byId.values()].flatMap((p) => p.questions ?? []);
    expect(all.length).toBeGreaterThan(30);
    for (const x of all) {
      const said = saidOf(wikiSays(x.q, pages), null, pages);
      expect([said.from, said.head, said.answer], x.q).toEqual(["wiki", x.q, x.a]);
      expect(said.pages.length, x.q).toBeGreaterThan(0);
    }
    const grit = saidOf(wikiSays("what is grit?", pages), null, pages);
    expect(grit.head).toBe("Grit");
    expect(grit.answer).toContain(pageAt("t:grit")!.short);
    expect(grit.pages[0]).toBe("t:grit");
  });

  // Regression (2026-12-22): the box asked the model with no word of the act, so of an Act 3 enemy the player had met it
  // said the wiki held nothing, beside the enemy's own page.
  it("tells the model how far the player's runs have come, and asks again once they have come further", async () => {
    const acts: unknown[] = [];
    vi.stubGlobal("fetch", (_: string, init: { readonly body: string }) => {
      acts.push((JSON.parse(init.body) as { readonly act?: number }).act);
      return Promise.resolve(new Response(JSON.stringify({ ok: true, ...model(true) }), { status: 200, headers: { "content-type": "application/json" } }));
    });
    try {
      reachAct(2);
      await modelSays("who is the warden of the pit");
      await modelSays("who is the warden of the pit");
      reachAct(3);
      await modelSays("who is the warden of the pit");
      expect(acts).toEqual([2, 3]);
    } finally {
      vi.unstubAllGlobals();
      forgetPages();
    }
  });

  it("answers from the game's own words before the wiki's file is in", () => {
    const said = saidOf(wikiSays("what is exposed", pagesNow()), null, pagesNow());
    expect([said.head, said.pages[0]]).toEqual(["Exposed", "t:exposed"]);
  });

  it("puts the model's answer in the place of a search's, never of the wiki's own words or a named page's by a model that holds none", async () => {
    setPagesFile(await read());
    const pages = pagesNow();
    const from = (q: string, held: boolean) => saidOf(wikiSays(q, pages), model(held), pages).from;
    expect(from("does being exposed twice stack with grit", true)).toBe("model");
    expect(from("does being exposed twice stack with grit", false)).toBe("wiki");
    expect(from("what is exposed", true)).toBe("wiki");
    expect(from("xyzzy", false)).toBe("model");
  });

  it("is a place of the panel: back goes from a page it links to the answer, and the look kept says no word of it", () => {
    const looks: string[] = [];
    const off = onLook((l) => looks.push(l));
    const w = new WikiStore();
    w.open();
    w.ask("  how do I block  ");
    w.ask(" ?! ");
    w.open("t:block");
    w.back();
    off();
    expect(questionOf(w.get()!.stack.at(-1)!)).toBe("how do I block");
    expect(looks).toEqual(["wiki:index", "wiki:ask", "wiki:t:block"]);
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

  it("opens once however often its button is pressed: no way back to the page he is on", () => {
    const w = new WikiStore();
    w.open();
    w.open();
    expect(w.get()?.stack).toEqual([null]);
  });
});
