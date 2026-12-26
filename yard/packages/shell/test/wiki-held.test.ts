// The pages the wiki file holds back (packages/wiki/src/registry.ts `LaterPage`; the page's half: src/wiki/pages.ts, src/wiki/reached.ts): a foe of a later act
// has no page, no link and no answer of its own until a run in this browser has come to its act, or the player asks for it by name and presses to see it.
// Asked for by a game's lead, 2026-12-22.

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

const foe = (id: string, title: string, more: object = {}) => ({ id: `e:${id}`, kind: "foe", title, text: "Health 30.\nSwing: 6 damage.", links: [], ...more });
const health = { id: "t:health", kind: "term", title: "Health", short: "What a foe has left.", text: "What a foe has left.", links: [] };
const queen = foe("queen", "The Drowned Queen", { act: 2 });
const FILE = parseAskFile({
  v: 1, game: "tiny", title: "Tiny", build: "x", pages: [health, foe("crab", "The Crab"), foe("miner", "Miner")],
  later: [queen, foe("drowned", "Drowned Miner", { act: 3 }), foe("friend", "Rosa Quill", { act: 2, unsaid: true }), foe("lost", "No Act")],
  met: [foe("tide", "The Risen Tide", { met: ["e:tide"] }), { ...queen, text: "Comes back: the Risen Tide.", met: ["e:tide"] }, foe("lost", "No Foes")],
})!;
const open = (...ids: readonly string[]) => ids.filter((id) => hasPage(`e:${id}`));
const ask = (q: string) => answerLocal(q, openPages(FILE), null);
/** The tiny game with its run standing where the test says. */
const at = (run: { act: number }, enemies: readonly { enemy: string }[] = []): GameClient<TinyShape> => ({ ...tiny, sort: { observation: () => ({ run, screen: { enemies } }) } });

afterEach(forgetPages);

describe("a page the wiki holds back", () => {
  it("opens as a run comes to its act, and no other; one that names no act never does, and a run that starts over takes nothing back", () => {
    setPagesFile(FILE);
    const all = ["crab", "queen", "drowned", "friend", "lost", "tide"], seen = [1, 2, 1, 3].map((act) => (reachAct(act), open(...all)));
    expect(seen).toEqual([["crab"], ["crab", "queen", "friend"], ["crab", "queen", "friend"], ["crab", "queen", "drowned", "friend"]]);
  });

  it("is told by its act and no more to a question that names it, with a press that opens it", () => {
    const before = ask("what does the drowned queen do");
    expect(before).toMatchObject({ answer: "The Drowned Queen waits in Act 2. The page opens when you get there.", pages: [], held: "e:queen" });
    expect(tagsWith(render(testStore().store, createElement(AnswerView, { answer: { ...before, from: "wiki" }, byId: new Map(), tap: 44 })), { "data-wiki-held": "e:queen" })).toHaveLength(1);
    setPagesFile(FILE);
    showHeld("e:queen");
    expect([open("queen", "drowned"), ask("what does the drowned queen do").answer.includes("Swing: 6 damage")]).toEqual([["queen"], true]);
  });

  // Regressions (2026-12-22): "how much health does the drowned queen have" was told what health is, "what does the drowned miner do" what the Miner does,
  // and "who is Rosa Quill?" that she waits in Act 2, where a friend of the story stands among the foes.
  it("is told to a question of its health and to its whole name, to none where the game says so, and gives way to an open page", () => {
    expect(["how much health does the drowned queen have", "how do i beat the drowned miner", "how much health does the miner have", "what is health", "does the crab come before the drowned queen"].map((q) => ask(q).held ?? ask(q).pages[0])).toEqual(["e:queen", "e:drowned", "e:miner", "t:health", "e:crab"]);
    expect(JSON.stringify(["who is rosa quill", "what does the risen tide do"].map(ask))).not.toMatch(/Rosa|Risen/);
  });

  it("opens once its foe stands in a fight, with the whole page of a foe that came back, and is open on the next page", () => {
    const storage = memoryStore(), enemies: { enemy: string }[] = [], { store } = testStore({ storage, game: at({ act: 2 }, enemies) });
    setPagesFile(FILE);
    const stop = followActs(store as never);
    store.newRun("regular", { seed: 1 });
    expect([open("queen", "tide", "lost"), openPages(FILE).met]).toEqual([["queen"], undefined]);
    enemies.push({ enemy: "tide" });
    store.openDrawer("settings");
    expect([open("tide"), openPages(FILE).pages.filter((p) => p.id === "e:queen").map((p) => p.text)]).toEqual([["tide"], ["Comes back: the Risen Tide."]]);
    stop();
    forgetPages();
    setPagesFile(FILE);
    followActs(testStore({ storage, game: tiny }).store as never)();
    expect(open("tide")).toEqual(["tide"]);
  });
});

it("how far a player has come is the furthest act of any run in this browser, and goes with a question to the site's model", async () => {
  const storage = memoryStore(), run = { act: 1 }, { store } = testStore({ storage, game: at(run) }), stop = followActs(store as never);
  store.newRun("regular", { seed: 1 });
  expect([actReached(), storage.getItem(storageKey(tiny.ns, "reached"))]).toEqual([1, null]);
  run.act = 2;
  store.openDrawer("settings");
  stop();
  // Another page, a new run in Act 1.
  forgetPages();
  run.act = 1;
  followActs(testStore({ storage, game: at(run) }).store as never)();
  expect(actReached()).toBe(2);
  const sent: string[] = [];
  await askModel("what does the crab do", { fetch: async (_, init) => (sent.push(String(init?.body)), new Response("{}", { status: 503 })), act: 2 });
  expect(JSON.parse(sent[0]!)).toMatchObject({ act: 2 });
});
