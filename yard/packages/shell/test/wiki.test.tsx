// The in-game wiki (the YARD kit's design 2.2 to 2.5): the game's terms marked in every sentence the shell draws, by the
// wiki's registry; a game without terms drawn as before; the panel's pages; the ask box's own search, with delve's ask
// file (test/fixture/delve-ask.json, built by packages/wiki/bin/ask.ts with its draft terms); the ask endpoint's
// client against a stand-in fetch; and the first fight's guide's flag and steps.

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AskPage, GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms } from "../../wiki/src/registry.ts";
import type { GameShape, TutorialSeen, TutorialStep } from "../src/game.ts";
import { RulesText } from "../src/ui/card/Card.tsx";
import { textParts } from "../src/ui/card/keywords.ts";
import { Words } from "../src/ui/Words.tsx";
import { memoryStore } from "../src/session/save.ts";
import { askModel, cutQuestion, hostedPage, parseAskFile, MOST_ASKED } from "../src/wiki/ask.ts";
import { AnswerView, PageView, WordsIndex } from "../src/wiki/Panel.tsx";
import { answerLocal, howLine, rankPages, termPages } from "../src/wiki/search.ts";
import { WikiStore } from "../src/wiki/store.ts";
import { guideAgain, guideKey, readGuide, stepAt, writeGuide } from "../src/wiki/Tutorial.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

/** A game's terms for the tiny fixture: Block, and a Grit whose word also stands in a thing's name. */
const TERMS: GameTerms = {
  game: "tiny",
  names: ["Grit Teeth"],
  terms: [
    { id: "block", name: "Block", kind: "keyword", short: "Taken off a hit before health.", page: ["A hit takes Block first."], rules: [], makes: [{ kind: "card", id: "guard" }], reads: [] },
    { id: "grit", name: "Grit", kind: "status", short: "Adds to each hit.", page: ["Each hit adds your Grit."], rules: ["grit.add"], makes: [], reads: [] },
  ],
};
const withTerms = () => testStore({ game: { ...tiny, words: { ...tiny.words, terms: TERMS } } }).store;

const delve = parseAskFile(JSON.parse(readFileSync(new URL("./fixture/delve-ask.json", import.meta.url), "utf8")))!;

describe("a game's terms in its sentences", () => {
  it("are found by the registry: as written, no plural a form does not write, and never inside a thing's name", () => {
    const c = compileTerms(TERMS, "Tiny");
    const marked = (t: string) => textParts(t, c).flatMap((p) => (p.t === "keyword" ? [p.text] : []));
    expect(marked("Gain 5 Block. Blocks stack.")).toEqual(["Block"]);
    expect(marked("Gain 5 block.")).toEqual([]);
    expect(marked("Play Grit Teeth for 2 Grit.")).toEqual(["Grit"]);
  });

  it("leave a game without terms marking its keywords as always: any case, a plural s", () => {
    const marked = (t: string) => textParts(t, tiny.words.keywords).flatMap((p) => (p.t === "keyword" ? [p.text] : []));
    expect(marked("Gain 5 block. Blocks stack.")).toEqual(["block", "Blocks"]);
  });

  it("are drawn by <Words> as [data-term], a popout's anchor, and the planted name's word is left plain", () => {
    const m = render(withTerms(), createElement(Words, { text: "Play Grit Teeth for 2 Grit and gain Block." }));
    expect(tagsWith(m, { "data-term": "grit" })).toHaveLength(1);
    expect(tagsWith(m, { "data-term": "block", "data-tip": "Block", "data-tip-line": "Taken off a hit before health." })).toHaveLength(1);
    expect(m).toContain("Play Grit Teeth for 2 ");
  });

  it("are not marked in a term's own popout, and are buttons to their pages in the wiki", () => {
    const own = render(withTerms(), createElement(Words, { text: "A hit takes Block first.", not: "block" }));
    expect(own).toBe("A hit takes Block first.");
    const linked = render(withTerms(), createElement(Words, { text: "A hit takes Block first.", way: "link" }));
    expect(tagsWith(linked, { "data-wiki-link": "t:block" })[0]).toMatch(/^<button/);
  });

  it("leave a game without terms with its sentence as plain text, and its card text as it always drew", () => {
    const { store } = testStore();
    expect(render(store, createElement(Words, { text: "Gain 5 Block." }))).toBe("Gain 5 Block.");
    const card = render(store, createElement(RulesText, { text: "Gain 5 Block.", size: 13, tips: true }));
    expect(card).toContain('data-keyword="Block"');
    expect(card).not.toContain("data-term");
    // Given terms, the same text marks the term.
    const termed = render(withTerms(), createElement(RulesText, { text: "Gain 5 Block.", size: 13, tips: true }));
    expect(tagsWith(termed, { "data-term": "block" })).toHaveLength(1);
  });
});

describe("the ask box's own answer", () => {
  it("answers how to give a foe Cracks with the cards and trophies that give it, and links them", () => {
    const a = answerLocal("how do I give a foe Cracks", delve, null);
    expect(a.answer).toMatch(/^As its turn starts, this foe loses 1 health/);
    for (const thing of ["Wedge", "Plug Drill", "Bag of Wedges", "Cracked Bell"]) expect(a.answer).toContain(thing);
    expect(a.pages[0]).toBe("t:cracks");
    for (const id of ["c:delve_wedge", "c:delve_drill", "r:delve_wedgebag", "r:delve_crackedbell"]) expect(a.pages).toContain(id);
  });

  it("ranks a term the question names over a page whose title or text says the word", () => {
    const ranked = rankPages("what does cracks do", delve.pages, null).map((p) => p.id);
    expect(ranked[0]).toBe("t:cracks");
    // A card named in the question, with no term: its page first.
    const card = delve.pages.find((p) => p.kind === "card" && !/\b(cracks|guard)\b/i.test(p.title))!;
    expect(rankPages(`what is ${card.title}`, delve.pages, null)[0]!.id).toBe(card.id);
  });

  it("reads a term by its registry's forms in any case, and says what makes it", () => {
    const c = compileTerms(TERMS, "Tiny");
    const pages: AskPage[] = [...termPages(TERMS), { id: "c:guard", kind: "card", title: "Guard", text: "Gain 5 Block.", links: ["t:block"] }];
    const a = answerLocal("how do i get BLOCK", { v: 1, game: "tiny", title: "Tiny", build: "x", pages }, c);
    expect(a.answer).toBe("Taken off a hit before health. Made by Guard.");
    expect(a.pages).toEqual(["t:block", "c:guard"]);
  });

  it("says plainly when nothing answers", () => {
    expect(answerLocal("zzqx", delve, null).pages).toEqual([]);
  });

  it("takes a page's how-to line by the verb the question says", () => {
    const cracks = delve.pages.find((p) => p.id === "t:cracks")!;
    expect(howLine("can I pass cracks on", cracks)).toMatch(/^To pass a foe's Cracks on/);
    expect(howLine("what are cracks", cracks)).toBeNull();
  });
});

describe("the wiki panel's pages", () => {
  const byId = new Map(delve.pages.map((p) => [p.id, p]));
  it("draws a term's page: its name, short, page, what makes and reads it, and the links each to its page", () => {
    const m = render(testStore().store, createElement(PageView, { id: "t:cracks", byId, tap: 44 }));
    expect(m).toContain('data-wiki-page="t:cracks"');
    expect(m).toContain("Makes it");
    expect(m).toContain("Reads it");
    for (const id of ["c:delve_wedge", "r:delve_crackedbell", "c:delve_split"]) expect(tagsWith(m, { "data-wiki-link": id }).length).toBeGreaterThanOrEqual(1);
  });

  it("lists the game's words, each a button to its page, and says a page it lacks plainly", () => {
    const m = render(testStore().store, createElement(WordsIndex, { pages: delve.pages, tap: 44 }));
    expect(tagsWith(m, { "data-wiki-link": "t:cracks" })).toHaveLength(1);
    expect(render(testStore().store, createElement(PageView, { id: "c:none", byId, tap: 44 }))).toContain("No page for that here.");
  });

  it("draws an answer as plain text, never markup, with the pages it rests on", () => {
    const m = render(testStore().store, createElement(AnswerView, { answer: { answer: "<b>t:hacked</b>", pages: ["t:cracks"], from: "model", seq: 1 }, byId, tap: 44 }));
    expect(m).toContain("&lt;b&gt;t:hacked&lt;/b&gt;");
    expect(tagsWith(m, { "data-wiki-link": "t:cracks" })).toHaveLength(1);
  });

  it("draws a term's page from the game's terms alone where no wiki file stands beside the page", () => {
    const pages = new Map(termPages(TERMS).map((p) => [p.id, p]));
    const m = render(withTerms(), createElement(PageView, { id: "t:grit", byId: pages, tap: 44 }));
    expect(m).toContain("Adds to each hit.");
    expect(m).toContain("Each hit adds your ");
  });
});

describe("the panel's store", () => {
  it("opens at a page, goes on and back, and closes from its first page", () => {
    const w = new WikiStore();
    w.open("t:block");
    w.open("c:guard");
    expect(w.get()?.stack).toEqual(["t:block", "c:guard"]);
    w.back();
    expect(w.get()?.stack).toEqual(["t:block"]);
    w.back();
    expect(w.isOpen()).toBe(false);
  });
});

describe("the ask endpoint's client", () => {
  afterEach(() => vi.useRealTimers());
  const reply = (status: number, body: unknown) => async () => new Response(JSON.stringify(body), { status });

  it("takes a 200's answer and pages", async () => {
    const got = await askModel("how do I give a foe Cracks", { fetch: reply(200, { ok: true, answer: "Lay Wedge.", pages: ["t:cracks", 3], held: false, from: "model" }) });
    expect(got).toEqual({ answer: "Lay Wedge.", pages: ["t:cracks"] });
  });

  it("keeps the wiki's answer, silently, on a 429, a 503, an old server's 405 and a body that is no answer", async () => {
    expect(await askModel("why", { fetch: reply(429, { ok: false, reason: "limit" }) })).toBeNull();
    expect(await askModel("why", { fetch: reply(503, { ok: false, reason: "off" }) })).toBeNull();
    expect(await askModel("why", { fetch: async () => new Response("Method Not Allowed", { status: 405 }) })).toBeNull();
    expect(await askModel("why", { fetch: async () => new Response("<html>", { status: 200 }) })).toBeNull();
    expect(await askModel("why", { fetch: async () => Promise.reject(new TypeError("offline")) })).toBeNull();
  });

  it("gives up on a reply that never comes", async () => {
    vi.useFakeTimers();
    const asked = askModel("why", { fetch: () => new Promise<Response>(() => undefined), ms: 1000 });
    await vi.advanceTimersByTimeAsync(1001);
    expect(await asked).toBeNull();
  });

  it("posts to `ask` beside the page, cuts the question by code points, and sends the state with a Why alone", async () => {
    const sent: { url: string; body: Record<string, unknown> }[] = [];
    const fetch = async (url: string, init?: RequestInit) => {
      sent.push({ url, body: JSON.parse(String(init?.body)) });
      return new Response("{}", { status: 503 });
    };
    const long = "🜁".repeat(MOST_ASKED + 5);
    await askModel(`a${long}`, { fetch, state: { action: "play", reason: "No room." } });
    await askModel("why not", { fetch, kind: "why", state: { action: "play", reason: "No room.", hand: ["Wedge"] } });
    expect(sent[0]!.url).toBe("ask");
    expect([...String(sent[0]!.body["q"])]).toHaveLength(MOST_ASKED);
    expect(sent[0]!.body).not.toHaveProperty("state");
    expect(sent[1]!.body).toEqual({ q: "why not", kind: "why", state: { action: "play", reason: "No room.", hand: ["Wedge"] } });
    expect(cutQuestion("  hi  ")).toBe("hi");
  });

  it("asks the site's model only on the site's page", () => {
    expect(hostedPage("/roguelike/delve/")).toBe(true);
    expect(hostedPage("/")).toBe(false);
  });
});

describe("the first fight's guide", () => {
  type S = TutorialSeen<GameShape>;
  const seen = (action: string | null): S => ({ model: null, obs: null, page: "fight", step: action === null ? null : ({ action } as unknown as S["step"]), input: "mouse" });
  const steps: TutorialStep<GameShape>[] = [
    { id: "lay", says: () => "Lay a card.", at: "[data-card]", done: (s) => (s.step?.action as unknown) === "lay" },
    { id: "fire", says: () => "Then fire.", at: "[data-control]", done: (s) => (s.step?.action as unknown) === "fire" },
  ];

  it("moves on in order when each step is done, never past one not done", () => {
    expect(stepAt(steps, 0, seen(null))).toBe(0);
    expect(stepAt(steps, 0, seen("lay"))).toBe(1);
    expect(stepAt(steps, 0, seen("fire"))).toBe(0);
    expect(stepAt(steps, 1, seen("fire"))).toBe(2);
  });

  it("keeps its flag on this device, done for good until the settings ask for it again", () => {
    const store = memoryStore();
    expect(readGuide(store, "tiny" as never)).toBeNull();
    writeGuide(store, "tiny" as never, 1);
    expect(readGuide(store, "tiny" as never)).toBe(1);
    writeGuide(store, "tiny" as never, "done");
    expect(store.data.get(guideKey("tiny" as never))).toBe("done");
    guideAgain(store, "tiny" as never);
    expect(readGuide(store, "tiny" as never)).toBeNull();
  });
});
