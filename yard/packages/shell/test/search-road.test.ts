// The ask box's own search (src/wiki/search.ts) on what one gets on the road: a page of what stands at a stop
// (packages/wiki/src/registry.ts `OwnPage.event`) stands under an answer about what one gets there (`gets`), and never in
// its place. Regression (2026-12-24): "heal" was answered with the one stop that always heals, though another the player had
// ahead of them does; and "upgrade a card" with an event of an act gone by, in place of what an upgrade is.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { OTHER_WORDS } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { AnswerView } from "../src/wiki/Panel.tsx";
import { answerLocal, pagesTyped } from "../src/wiki/search.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

const term = (id: string, title: string, short: string, asks?: string) => ({ id: `t:${id}`, kind: "term" as const, title, short, text: `${short}${asks === undefined ? "" : `\n${OTHER_WORDS}${asks}.`}`, links: [], makes: [], reads: [] });
const stop = (id: string, title: string, act: number, asks: readonly string[], gets: readonly string[]) => ({ id: `v:${id}`, kind: "rule" as const, title, text: `At a stop in Act ${act}.\nWhat it does.\n${OTHER_WORDS}${[...asks, ...gets].join(", ")}.`, links: [], act, gets });
const FILE = parseAskFile({
  v: 1, game: "stub", title: "Stub", build: "0",
  pages: [
    term("inn", "Inn", "Heals a third of your health.", "heal"),
    term("upgraded", "Upgraded", "A better card.", "better card, upgrade a card"),
    term("fitting", "Fitting", "Works by itself."),
    { id: "c:rare", kind: "card", title: "Rare Card", text: "A card of that name.", links: [] },
    stop("smith", "The Old Smith", 1, ["Hold it still", "smith"], ["upgrade a card", "fitting"]),
    stop("bar", "The Milk Bar", 2, ["Drink", "barman"], ["heal", "rest"]),
    stop("camp", "The Camp", 2, ["Sit down"], ["upgrade a card", "cheat death"]),
  ],
})!;
const ask = (q: string, act = 2) => answerLocal(q, FILE, null, undefined, act);

describe("a question of what one gets", () => {
  it("is answered as it was, and lists what stands on the road and gives it, the act she is in first", () => {
    expect(ask("heal")).toMatchObject({ answer: "Heals a third of your health.", road: ["v:bar"] });
    expect(ask("where can I heal?")).toMatchObject({ pages: ["t:inn"], road: ["v:bar"] });
    expect(ask("how do I upgrade my cards")).toMatchObject({ road: ["v:camp", "v:smith"] });
    expect(ask("upgrade a card")).toMatchObject({ pages: ["t:upgraded"], road: ["v:camp", "v:smith"] });
    expect(ask("upgrade a card", 1).road).toEqual(["v:smith", "v:camp"]);
    expect(ask("fittings").road).toEqual(["v:smith"]);
  });

  it("is answered with those stops alone where no page is about it", () => {
    expect(ask("cheat death")).toEqual({ answer: "You can get that at these stops.", pages: [], named: true, road: ["v:camp"] });
  });

  it("is no question of what a word means, of a thing of that name, or of something more", () => {
    for (const q of ["what is a fitting?", "Rare Card", "does the crab heal when the lamp goes out", "the milk bar"]) expect(ask(q).road, q).toBeUndefined();
  });

  it("is asked of its page by its name, a choice there or who stands there, which says all it does", () => {
    for (const q of ["the milk bar", "milk bar", "barman", "what is the milk bar"]) expect(ask(q), q).toMatchObject({ answer: "At a stop in Act 2.\nWhat it does.", pages: ["v:bar"] });
    expect(pagesTyped("hea", FILE.pages).map((p) => p.id)).toEqual(["t:inn", "v:bar"]);
  });

  it("draws each stop as a row that opens its page, once", () => {
    const byId = new Map(FILE.pages.map((p) => [p.id, p]));
    const drawn = render(testStore().store, createElement(AnswerView, { answer: { ...ask("heal"), from: "wiki" }, byId, tap: 44 }));
    expect(tagsWith(drawn, { "data-wiki-link": "v:bar" })).toHaveLength(1);
    expect(drawn).toContain("At a stop in Act 2.");
    expect(tagsWith(render(testStore().store, createElement(AnswerView, { answer: { ...ask("barman"), from: "wiki" }, byId, tap: 44 })), { "data-wiki-road": "" })).toHaveLength(0);
  });
});
