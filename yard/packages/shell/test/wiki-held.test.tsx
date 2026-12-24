// The pages the wiki file holds back (registry.ts `LaterPage`; the page's half: wiki/pages.ts, wiki/reached.ts): a foe of
// a later act has no page, no link and no answer of its own until a run in this browser has come to its act, or the
// player asks for it by name and presses to see it. Asked for by Pelagic's lead, 2026-12-22.

import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import { askModel, parseAskFile } from "../src/wiki/ask.ts";
import { AnswerView } from "../src/wiki/Panel.tsx";
import { actReached, forgetPages, hasPage, openPages, reachAct, setPagesFile, showHeld } from "../src/wiki/pages.ts";
import { followActs } from "../src/wiki/reached.ts";
import { answerLocal } from "../src/wiki/search.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const foe = (id: string, title: string, act?: number) => ({ id: `e:${id}`, kind: "foe", title, text: `Health 30.\nIts moves go in order: Swing.\nSwing: 6 damage.`, links: [], ...(act === undefined ? {} : { act }) });
const FILE = parseAskFile({ v: 1, game: "tiny", title: "Tiny", build: "x", pages: [foe("crab", "The Crab"), foe("eel", "Moray")], later: [foe("queen", "The Drowned Queen", 2), foe("wyrm", "Old Wyrm", 3), foe("lost", "No Act")] })!;

afterEach(forgetPages);

describe("a page the wiki holds back until its act", () => {
  it("is read with its act; one that names none is dropped", () => {
    expect(FILE.later!.map((p) => [p.id, p.act])).toEqual([["e:queen", 2], ["e:wyrm", 3]]);
  });

  it("opens as a run comes to its act, with those of the acts before it, and no other", () => {
    setPagesFile(FILE);
    expect([hasPage("e:crab"), hasPage("e:queen"), hasPage("e:wyrm")]).toEqual([true, false, false]);
    reachAct(2);
    expect([hasPage("e:queen"), hasPage("e:wyrm")]).toEqual([true, false]);
    // A run that starts over takes nothing back.
    reachAct(1);
    expect(hasPage("e:queen")).toBe(true);
  });

  it("is told by its act and no more to a question that names it, with a press that opens it", () => {
    const before = answerLocal("what does the drowned queen do", openPages(FILE), null);
    expect(before).toMatchObject({ answer: "The Drowned Queen waits in Act 2. The page opens when you get there.", pages: [], held: "e:queen" });
    const m = render(testStore().store, createElement(AnswerView, { answer: { ...before, from: "wiki" }, byId: new Map(), tap: 44 }));
    expect(tagsWith(m, { "data-wiki-held": "e:queen" })).toHaveLength(1);
    setPagesFile(FILE);
    showHeld("e:queen");
    expect([hasPage("e:queen"), hasPage("e:wyrm")]).toEqual([true, false]);
    expect(answerLocal("what does the drowned queen do", openPages(FILE), null).answer).toContain("Swing: 6 damage");
  });

  // Regression (2026-12-22): "how much health does the drowned queen have" was told what health is, and "what does the
  // drowned miner do" what the Miner does, whose name is a part of his.
  it("is told to a question of its health, and to one whose name for it holds an open foe's", () => {
    const health = { id: "t:health", kind: "term", title: "Health", short: "What a foe has left.", text: "What a foe has left.", links: [] };
    const file = openPages(parseAskFile({ v: 1, game: "tiny", title: "Tiny", build: "y", pages: [health, foe("miner", "Miner")], later: [foe("drowned", "Drowned Miner", 3), { ...foe("wyrm", "Old Wyrm", 2), text: "Health 30.\nOther words for it: wyrm." }] })!);
    const said = (q: string): string => answerLocal(q, file, null).held ?? answerLocal(q, file, null).pages[0]!;
    expect(["how much health does the old wyrm have", "how much health does wyrm have", "how do i beat wyrm", "what does the drowned miner do", "how much health does the drowned miner have"].map(said)).toEqual(["e:wyrm", "e:wyrm", "e:wyrm", "e:drowned", "e:drowned"]);
    expect(["what is health", "how much health does the miner have", "what does the miner do"].map(said)).toEqual(["t:health", "e:miner", "e:miner"]);
  });

  // Regression (2026-12-22): "who is Rosa Quill?" was told that she waits in Act 3, where a friend of the story stands
  // among the foes.
  it("is told to no question where the game says so, and opens at its act all the same", () => {
    const file = parseAskFile({ v: 1, game: "tiny", title: "Tiny", build: "z", pages: [foe("crab", "The Crab")], later: [{ ...foe("friend", "Rosa Quill", 2), unsaid: true }] })!;
    expect(answerLocal("who is rosa quill", openPages(file), null)).toEqual({ answer: "The rules say nothing on that. Try a word from a card.", pages: [] });
    setPagesFile(file);
    expect(hasPage("e:friend")).toBe(false);
    reachAct(2);
    expect(hasPage("e:friend")).toBe(true);
  });

  // Regression (2026-12-24): "the auction", what stands on the road in Act 3, was told that the rules say nothing on it, and
  // "hello again", another, what "again" means.
  it("is told to a question that says its name, whatever it tells of, or who stands there or what one gets where nothing open has it", () => {
    const own = (id: string, title: string, act: number, more: object = {}) => ({ id, kind: "rule", title, text: "Sell: 80 money.", links: [], act, ...more });
    const again = { id: "t:again", kind: "term", title: "Again", short: "Once more.", text: "Once more.", links: [] };
    const file = openPages(parseAskFile({
      v: 1, game: "tiny", title: "Tiny", build: "w", pages: [again, foe("crab", "The Crab")],
      later: [own("v:auction", "The Auction", 3, { gets: ["sell a card"], text: "Sell: 80 money.\nOther words for it: Sell, auctioneer, sell a card." }), own("v:hello", "Hello Again", 3), own("u:rider", "The Lookout", 3), own("u:fights-3", "The fights of Act 3", 3), foe("queen", "The Drowned Queen", 2)],
    })!);
    const said = (q: string) => answerLocal(q, file, null);
    for (const [q, id] of [["the auction", "v:auction"], ["What is the Auction?", "v:auction"], ["auction", "v:auction"], ["hello again", "v:hello"], ["who is the lookout", "u:rider"], ["the fights of act 3", "u:fights-3"], ["drowned queen", "e:queen"], ["the auctioneer", "v:auction"], ["where can I sell a card", "v:auction"]] as const) expect(said(q).held, q).toBe(id);
    expect(said("the auction").answer).toBe("The Auction waits in Act 3. The page opens when you get there.");
    expect(said("the fights of act 3").answer).toBe("The page opens when you get to Act 3.");
    expect(said("again").pages).toEqual(["t:again"]);
  });

  it("gives way to an open page the question names too", () => {
    expect(answerLocal("does the crab come before the drowned queen", openPages(FILE), null)).toMatchObject({ pages: ["e:crab"] });
  });
});

describe("a page the wiki holds back until a foe has stood", () => {
  const queen = foe("queen", "The Drowned Queen", 2);
  const file = parseAskFile({
    v: 1, game: "tiny", title: "Tiny", build: "z", pages: [foe("crab", "The Crab")], later: [queen],
    met: [{ ...foe("tide", "The Risen Tide"), met: ["e:tide"] }, { ...queen, text: "Comes back: the Risen Tide.", met: ["e:tide"] }, foe("lost", "No Foes")],
  })!;
  const page = (id: string) => openPages(file).pages.find((p) => p.id === id);

  it("says nothing of it before, not even that there is one", () => {
    setPagesFile(file);
    reachAct(2);
    expect([hasPage("e:queen"), hasPage("e:tide"), hasPage("e:lost")]).toEqual([true, false, false]);
    expect(page("e:queen")!.text).not.toContain("Risen Tide");
    expect(openPages(file).met).toBeUndefined();
    expect(JSON.stringify(answerLocal("what does the risen tide do", openPages(file), null))).not.toMatch(/Risen/);
  });

  it("opens it once the foe stands in a fight, with the whole page of the foe that came back, kept for the next page", () => {
    const storage = memoryStore();
    const enemies: { enemy: string }[] = [];
    const game: GameClient<TinyShape> = { ...tiny, sort: { observation: () => ({ run: { act: 2 }, screen: { enemies } }) } };
    const { store } = testStore({ storage, game });
    setPagesFile(file);
    const stop = followActs(store as never);
    store.newRun("regular", { seed: 1 });
    expect(hasPage("e:tide")).toBe(false);
    enemies.push({ enemy: "tide" });
    store.openDrawer("settings");
    expect(hasPage("e:tide")).toBe(true);
    expect(page("e:queen")!.text).toBe("Comes back: the Risen Tide.");
    expect(openPages(file).pages.filter((p) => p.id === "e:queen")).toHaveLength(1);
    stop();
    forgetPages();
    setPagesFile(file);
    followActs(testStore({ storage, game: tiny }).store as never)();
    expect(hasPage("e:tide")).toBe(true);
  });
});

describe("how far this browser's player has come", () => {
  /** The tiny game with its run standing in an act of the test's choosing. */
  const at = (run: { act: number }): GameClient<TinyShape> => ({ ...tiny, sort: { observation: () => ({ run }) } });

  it("is the furthest act of any run here, kept for the next page", () => {
    const storage = memoryStore();
    const run = { act: 1 };
    const { store } = testStore({ storage, game: at(run) });
    const stop = followActs(store as never);
    expect(actReached()).toBe(1);
    store.newRun("regular", { seed: 1 });
    expect(storage.getItem(storageKey(tiny.ns, "reached"))).toBeNull();
    run.act = 2;
    store.openDrawer("settings");
    expect(actReached()).toBe(2);
    expect(storage.getItem(storageKey(tiny.ns, "reached"))).toBe("2");
    stop();
    // Another page, a new run in Act 1: Act 2's pages are open.
    forgetPages();
    run.act = 1;
    followActs(testStore({ storage, game: at(run) }).store as never)();
    expect(actReached()).toBe(2);
  });

  it("goes with a question to the site's model, so it is sent the same pages", async () => {
    const sent: string[] = [];
    const fetch = async (_: string, init?: RequestInit) => {
      sent.push(String(init?.body));
      return new Response("{}", { status: 503 });
    };
    await askModel("what does the crab do", { fetch, act: 2 });
    expect(JSON.parse(sent[0]!)).toEqual({ q: "what does the crab do", kind: "ask", act: 2 });
  });
});
