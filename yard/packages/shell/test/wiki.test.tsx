// The in-game wiki outside its frame: the game's terms marked in every sentence the shell draws, the ways on and back, the panel a
// game without the frame has, the ask endpoint's client against a stand-in fetch, and the steps of the first fight's guide.
// What the panel's box answers is search.test.ts.

import { createElement } from "react";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import type { AskPage, GameTerms } from "../../wiki/src/registry.ts";
import type { CardFace, GameShape, TutorialSeen, TutorialStep } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { boxFor } from "../src/layout/screens.ts";
import { RulesText } from "../src/ui/card/Card.tsx";
import { Words } from "../src/ui/Words.tsx";
import { askFile, askModel, forgetAskFile, hostedPage, MOST_ASKED } from "../src/wiki/ask.ts";
import { AnswerView, PageView, WikiBody, modelDrawn } from "../src/wiki/Panel.tsx";
import { termPages } from "../src/wiki/pages.ts";
import { openWhy, wiki } from "../src/wiki/store.ts";
import { stepAt, targetOf } from "../src/wiki/Tutorial.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";
import type { Knot } from "./mounted.ts";
import { mounted } from "./mounted.ts";

/** Block, and a Grit whose word also stands in a thing's name. */
const TERMS: GameTerms = {
  game: "tiny", names: ["Grit Teeth"],
  terms: [
    { id: "block", name: "Block", kind: "keyword", short: "Taken off a hit before health.", page: ["A hit takes Block first."], rules: [], makes: [{ kind: "card", id: "guard" }], reads: [] },
    { id: "grit", name: "Grit", kind: "status", short: "Adds to each hit.", page: ["Each hit adds your Grit."], rules: ["grit.add"], makes: [], reads: [] },
  ],
  questions: { "t:grit": [{ id: "grit-block", q: "Does Grit get past Block?", a: "No. Block takes the whole hit first." }] },
};
const termed = (more: object = {}) => testStore({ game: { ...tiny, words: { ...tiny.words, terms: TERMS }, ...more } }).store;
const bare = (m: string): string => m.replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'");
afterEach(() => wiki.close());

describe("a game's terms in its sentences", () => {
  const text = "Play Grit Teeth for 2 Grit's worth, and gain Block. Blocks stack, a block does not.";
  const marks = (m: string): readonly string[] => [...m.matchAll(/data-(?:term|wiki-link)="([^"]*)"/g)].map((x) => x[1]!);

  it("are marked as they are written, never inside a thing's name, and leave the sentence as it was", () => {
    const m = render(termed(), createElement(Words, { text }));
    expect([marks(m), bare(m)]).toEqual([["grit", "block"], text]);
    expect(tagsWith(m, { "data-term": "block", "data-tip-line": "Taken off a hit before health." })).toHaveLength(1);
  });

  it("are not marked in their own explanation, and lead to their pages in the wiki", () => {
    expect(marks(render(termed(), createElement(Words, { text, not: "block" })))).toEqual(["grit"]);
    expect(tagsWith(render(termed(), createElement(Words, { text, way: "link" })), { "data-wiki-link": "t:block" })[0]).toMatch(/^<button/);
  });

  it("are a card's keywords in a game that gives no terms, whose sentences stay plain", () => {
    const { store } = testStore();
    expect(render(store, createElement(Words, { text: "Gain 5 Block." }))).toBe("Gain 5 Block.");
    const card = render(store, createElement(RulesText, { text: "Gain 5 block.", size: 13, tips: true }));
    expect([card.includes('data-keyword="Block"'), marks(card)]).toEqual([true, []]);
  });
});

describe("the panel of a game without the frame", () => {
  const PAGES: readonly AskPage[] = [
    ...termPages(TERMS).map((p) => (p.id === "t:block" ? { ...p, text: `${p.text}\nMakes it: Guard.`, makes: ["c:guard"] } : p)),
    { id: "c:guard", kind: "card", title: "Guard", text: "Gain 5 Block.", links: ["t:block"] },
    { id: "r:lamp", kind: "trophy", title: "Old Lamp", text: "It shines.", links: [] },
    { id: "e:wolf", kind: "foe", title: "Wolf", text: "Health 16.", links: [] },
  ];
  const byId = new Map(PAGES.map((p) => [p.id, p]));
  const page = (id: string, more: object = {}) => render(termed(more), createElement(PageView, { id, byId, tap: 44 }));
  const links = (m: string) => [...m.matchAll(/data-wiki-link="([^"]+)"/g)].map((x) => x[1]);

  it("has on a term's page what makes it, once, each a way on, and the questions it answers; and says of a page it lacks that there is none", () => {
    const block = page("t:block"), grit = page("t:grit");
    expect([block.match(/Makes it/g)?.length, links(block).includes("c:guard"), block.includes("data-wiki-questions")]).toEqual([1, true, false]);
    expect(bare(grit)).toMatch(/Each hit adds your Grit\..*Does Grit get past Block\?.*No\. Block takes the whole hit first\./);
    expect(page("c:none")).toContain("No page for that here.");
  });

  // Regressions (2026-12-22): a page was words alone; and of a stage built in 3D it showed the painting the stage no longer draws.
  it("has the picture of what a page is about: the foe as its stage builds it, else its painting, a trophy's, a card's face", () => {
    const art = { ...tiny.art, figure: (key: string) => (key === "enemy/wolf" ? "painted.webp" : null) }, still = { url: "built.png" };
    const built = (of: unknown) => page("e:wolf", { art, wiki: { foes: { stills: { of: () => of, ask: () => () => {} }, key: (id: string) => `enemy/${id}` } } });
    expect([page("e:wolf", { art }), built(still), built("none")].map((m) => /data-wiki-picture="e:wolf"[^>]*><img src="([^"]+)"/.exec(m)?.[1])).toEqual(["painted.webp", "built.png", "painted.webp"]);
    expect([page("e:wolf"), built("waiting")].map((m) => [m.includes("data-wiki-picture"), m.includes("<img")])).toEqual([[false, false], [true, false]]);
    expect(tagsWith(page("r:lamp"), { "data-art": "relic/lamp" })).toHaveLength(1);
    expect(tagsWith(page("c:guard", { wiki: { cardFace: () => ({ title: "Guard", text: "Gain 5." }) as unknown as CardFace } }), { "data-card": "Guard" }).length).toBeGreaterThan(0);
  });

  // Regression (readers of a game's pages, 2026-12-27): a beast whose jaws the fight moves by themselves stood there without them.
  it("draws a foe with all the sheets its stage lays on it, the lowest first", () => {
    const art = { ...tiny.art, figure: () => "body.webp", over: () => ["upper.webp", "lower.webp"] };
    expect([...page("e:wolf", { art }).matchAll(/<img src="([^"]+)"/g)].map((m) => m[1])).toEqual(["body.webp", "upper.webp", "lower.webp"]);
  });

  // Regression (a player's run on Hard, 2026-12-23): the page said 16 beside a foe about to hit for 18.
  it("tells a foe by the numbers of the run that is played", () => {
    const wolf: AskPage = { id: "e:wolf", kind: "foe", title: "Wolf", text: "Health 16, 20 on Hard.\nSwing: 16 damage. On Hard: 18 damage.", links: [] };
    const store = termed({ wiki: { foeSigns: () => [{ of: "Swing", signs: [] }] } }), said = () => bare(render(store, createElement(PageView, { id: wolf.id, byId: new Map([[wolf.id, wolf]]), tap: 44 })));
    expect(said()).toContain("Health 16, 20 on Hard.Swing: 16 damage. On Hard: 18 damage.");
    store.newRun("hard", { seed: 4 });
    expect(said()).toContain("Health 20.Swing: 18 damage.");
  });

  // Regressions (shell-wiki verify, rounds 1 and 2): the model's answer took the place of the wiki's links, and of a refused action's own reason.
  it("draws the model's answer as plain text, under the reason it was asked for, and links what it rests on and what it names", () => {
    const answer = modelDrawn({ answer: "<b>Lay Guard</b> or hold Old Lamp.", pages: ["t:block", "c:none"], held: true }, "Spend limit reached.");
    const m = render(termed(), createElement(AnswerView, { answer, byId, tap: 44 }));
    expect([m.includes("<b>Lay"), m.indexOf("Spend limit reached.") < m.indexOf("Lay Guard"), links(m)]).toEqual([false, true, ["t:block", "c:guard", "r:lamp"]]);
    expect(modelDrawn({ answer: "Lay Guard.", pages: [], held: true }, null)).not.toHaveProperty("reason");
  });

  // Regression (2026-12-22): an answer stood over every page opened after it, so on a phone the page pressed under it was out of sight.
  it("draws one place at a time, a question's answer among them, and goes back by each", () => {
    const at = () => {
      const m = render(termed(), createElement(WikiBody, { tap: 44 }));
      return tagsWith(m, { "data-wiki-answer": "" }).length > 0 ? "answer" : /data-wiki-page="([^"]+)"/.exec(m)?.[1];
    };
    const seen: unknown[] = [];
    for (const step of [() => wiki.open(), () => wiki.ask("What is Grit?"), () => wiki.open("t:block"), () => wiki.open("t:block"), () => wiki.back(), () => wiki.back()]) seen.push((step(), at()));
    expect(seen).toEqual(["index", "answer", "t:block", "t:block", "answer", "index"]);
    wiki.back();
    expect(wiki.isOpen()).toBe(false);
  });

  it("opens on a refused action's reason, said at once", () => {
    openWhy("Spend limit reached.", "play:guard");
    expect(render(termed(), createElement(WikiBody, { tap: 44 }))).toContain("Spend limit reached.");
  });

  it("draws a page as the game does, whole or over the shell's own questions", () => {
    wiki.open("t:grit");
    const m = (whole: boolean) => render(termed({ wiki: { page: () => ({ body: "Drawn by the game.", ...(whole ? { whole: true } : {}) }) } }), createElement(WikiBody, { tap: 44 }));
    for (const whole of [false, true]) expect([m(whole).includes("Drawn by the game."), m(whole).includes("data-wiki-questions")]).toEqual([true, !whole]);
  });
});

// Regression (a person on a phone, 2026-12-22): the phone's own keyboard stood over the answer, for the box had not let go of it.
it.each([["lets go of the keys on a phone", "phone", false, false], ["lets go of them on a tablet", "desk", true, false], ["keeps them on a desk, where one types on", "desk", false, true]] as const)("the box a question was asked in %s", async (_, form, coarse, keeps) => {
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ v: 1, game: "tiny", title: "Tiny", build: "b", pages: termPages(TERMS) })));
  vi.stubGlobal("matchMedia", () => ({ matches: coarse }));
  onTestFinished(forgetAskFile);
  const at = boxFor(form === "phone" ? { w: 844, h: 390 } : { w: 1440, h: 900 }, form);
  if (!at.ok) throw new Error(at.reason);
  wiki.open();
  const page = await mounted(createElement(StoreContext.Provider, { value: termed() as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(WikiBody, { tap: 44 }))));
  vi.stubGlobal("HTMLElement", Element);
  await page.focus("data-wiki-question", "");
  const box = document.activeElement as unknown as Knot;
  await page.sent(box.up((k) => k.nodeName === "FORM")!);
  const kept = document.activeElement === (box as unknown as Element);
  await page.away();
  expect([box.nodeName, kept]).toEqual(["INPUT", keeps]);
});

describe("the site's model", () => {
  afterEach(() => void (vi.useRealTimers(), forgetAskFile()));
  const reply = (status: number, body: string) => async () => new Response(body, { status });

  it("is asked on the site's pages alone, with a question of a length it takes, and with the state only for a Why", async () => {
    expect([hostedPage("/roguelike/delve/"), hostedPage("/")]).toEqual([true, false]);
    const sent: Record<string, unknown>[] = [], state = { action: "play", reason: "No room." };
    const fetch = async (_: string, init?: RequestInit) => (sent.push(JSON.parse(String(init?.body))), new Response("{}", { status: 503 }));
    await askModel(`a${"🜁".repeat(MOST_ASKED)}`, { fetch, state });
    await askModel("why not", { fetch, kind: "why", state });
    expect([...String(sent[0]!["q"])]).toHaveLength(MOST_ASKED);
    expect([sent[0]!["state"], sent[1]]).toEqual([undefined, { q: "why not", kind: "why", state }]);
  });

  it("answers with its words and pages, and leaves the wiki's answer where it has none, fails or never comes", async () => {
    expect(await askModel("how", { fetch: reply(200, JSON.stringify({ ok: true, answer: "Lay Wedge.", pages: ["t:cracks", 3], held: false })) })).toEqual({ answer: "Lay Wedge.", pages: ["t:cracks"], held: false });
    for (const fetch of [reply(429, '{"ok":false}'), reply(503, '{"ok":false}'), reply(405, "Method Not Allowed"), reply(200, "<html>"), async () => Promise.reject(new TypeError("offline"))]) expect(await askModel("why", { fetch })).toBeNull();
    vi.useFakeTimers();
    const never = askModel("why", { fetch: () => new Promise<Response>(() => undefined), ms: 1000 });
    await vi.advanceTimersByTimeAsync(1001);
    expect(await never).toBeNull();
  });

  // Regressions (shell-wiki verify, rounds 1 and 2): one read of the wiki file lost on the way, or without a reply, was kept as "no file", and the
  // ask box was gone until the page was loaded again.
  it("has the wiki file read again after a read that was lost, failed or had no reply, and keeps a file, or that there is none", async () => {
    vi.useFakeTimers();
    let asked = 0;
    const file = JSON.stringify({ v: 1, game: "delve", title: "The King Below", build: "b", pages: [] });
    const replies = [async () => Promise.reject(new TypeError("reset")), reply(502, "{}"), () => new Promise<Response>(() => undefined), reply(200, file)], get = () => replies[asked++]!();
    const read = async () => { const got = askFile(get, 50); await vi.advanceTimersByTimeAsync(60); return (await got)?.title ?? null; };
    expect([await read(), await read(), await read(), await read(), await read(), asked]).toEqual([null, null, null, "The King Below", "The King Below", 4]);
    forgetAskFile();
    let none = 0;
    const missing = async () => (none++, new Response("", { status: 404 }));
    expect([await askFile(missing), await askFile(missing), none]).toEqual([null, null, 1]);
  });
});

describe("the guide beside the first fight", () => {
  type S = TutorialSeen<GameShape>;
  const seen = (action: string | null): S => ({ model: null, obs: null, page: "fight", step: action === null ? null : ({ action } as unknown as S["step"]), input: "mouse" });
  const did = (what: string) => (s: S): boolean => (s.step?.action as unknown) === what;
  const steps: TutorialStep<GameShape>[] = [{ id: "lay", says: () => "Lay a card.", at: "[data-card]", done: did("lay") }, { id: "fire", says: () => "Then fire.", at: "[data-control]", done: did("fire") }];

  // Regression (a fresh player on Hard, 2026-12-22): a step whose words ask for one thing and then another pointed at the second alone.
  it("goes on when its step is done, never past one that is not, and points where the step's words ask for now", () => {
    expect([[0, null], [0, "lay"], [0, "fire"], [1, "fire"]].map(([at, action]) => stepAt(steps, at as number, seen(action as string | null)))).toEqual([0, 1, 0, 2]);
    const step: TutorialStep<GameShape> = { ...steps[0]!, at: (s) => (s.step === null ? "[data-card]" : "[data-control]") };
    expect([targetOf(step, seen(null)), targetOf(step, seen("lay")), targetOf(steps[0]!, seen("lay"))]).toEqual(["[data-card]", "[data-control]", "[data-card]"]);
  });
});
