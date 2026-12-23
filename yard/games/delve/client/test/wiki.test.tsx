// Delve's part of the in-game wiki (client/wiki.tsx, client/things.tsx; the YARD kit's design 2.2 and 2.5, GRAMMAR.md):
// each thing it draws names a page the wiki holds, every term it draws is marked on a page, the first fight's guide moves
// on by the player's own acts and stays off for one who has played, the wiki on a phone, and what the wiki holds. Run
// from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/wiki.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameShape, Size, StageProps, TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { App, ASK_WORDS, Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { PartsContext, StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ExplainContext } from "../../../../packages/shell/src/ui/explain.ts";
import { PANEL } from "../../../../packages/shell/src/wiki/Layer.tsx";
import { stepAt } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { questionAsked } from "../../../../packages/shell/src/wiki/questions.ts";
import { termPages } from "../../../../packages/shell/src/wiki/pages.ts";
import { answerLocal } from "../../../../packages/shell/src/wiki/search.ts";
import { openWiki, wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { MOUNTAIN } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import MANIFEST from "../../game.json" with { type: "json" };
import { cardText } from "../../mechanics/course/words.ts";
import { wikiData } from "../../wiki/index.ts";
import { terms } from "../../wiki/terms.ts";
import client from "../index.tsx";
import { ListedRows } from "../phone/hand.tsx";
import type { DelveState, HintId, Model, Shape } from "../shape.tsx";
import { FRAME, KEY } from "../shape.tsx";
import { encounterOf } from "../table.tsx";
import { whyMore } from "../things.tsx";
import { forgeRaises } from "../views.tsx";
import { tutorial } from "../wiki.tsx";
import { firstFight } from "./first-fight.tsx";
import { script } from "./scripted.ts";

afterEach(() => setInputKind("mouse", undefined));

/** The frames the facts script lays (built once: a build takes seconds). */
let frames: ReturnType<typeof script>["frames"] | null = null;
const framesOf = () => (frames ??= script(null).frames.filter((f) => f.save !== null));
const frame = (id: string): DelveState => framesOf().find((f) => f.id === id)!.save as DelveState;

/** The page's markup at `size` in `form`, by `kind`, after what `then` does. */
function pageAt(state: DelveState, size: Size, form: "desk" | "phone", kind: InputKind, then?: (store: Store<Shape>) => void): string {
  setInputKind(kind, undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  then?.(store);
  const b = boxFor(size, form);
  if (!b.ok) throw new Error(`no ${form} box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** Every frame drawn on the desk and on a phone: its id, form and markup. */
let pages: readonly { readonly id: string; readonly form: string; readonly markup: string }[] | null = null;
const allPages = () =>
  (pages ??= [
    ...framesOf().map((f) => ({ id: f.id, form: "desk", markup: pageAt(f.save as DelveState, { w: 1440, h: 900 }, "desk", "mouse") })),
    ...framesOf().map((f) => ({ id: f.id, form: "phone", markup: pageAt(f.save as DelveState, { w: 844, h: 390 }, "phone", "touch") })),
  ]);

const unhtml = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const VOID = new Set(["br", "img", "input", "meta", "link", "hr", "path", "rect", "circle", "line", "polyline", "polygon", "ellipse", "use", "stop", "source"]);

/** Each run of text a page draws (not in a style or a title), and whether it stands in a marked term (`[data-term]`). */
function textsOf(markup: string): { readonly text: string; readonly inTerm: boolean; readonly in: string }[] {
  const out: { text: string; inTerm: boolean; in: string }[] = [];
  const stack: { readonly tag: string; readonly attrs: string }[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      if (stack.some((e) => e.tag === "style" || e.tag === "script" || e.tag === "title")) continue;
      out.push({ text: unhtml(m[5]), inTerm: stack.some((e) => e.attrs.includes(" data-term=")), in: stack.map((e) => `${e.tag}${e.attrs.slice(0, 60)}`).join(" > ") });
      continue;
    }
    const [, close, tag, attrs, self] = m;
    if (close === "/") {
      const i = stack.map((e) => e.tag).lastIndexOf(tag!);
      if (i >= 0) stack.length = i;
    } else if (self !== "/" && !VOID.has(tag!)) stack.push({ tag: tag!, attrs: attrs! });
  }
  return out;
}

describe("the wiki's pages of delve's things", () => {
  const ask = shellAskFile(game, "delve", MANIFEST.title, terms);
  // Those it holds back until a run has come to their act among them: the shell opens none before.
  const ids = new Set([...ask.pages, ...ask.later!].map((p) => p.id));

  // Regression (2026-12-21): "How do I get a shield?" and "What does exhaust mean?" were answered with "The rules say
  // nothing on that", and "How do I upgrade a card?" with Ravenous.
  it("opens the ask box's answer to a question in a player's own words with the page that answers it", () => {
    const file = parseAskFile(JSON.parse(JSON.stringify(ask)));
    const compiled = compileTerms(terms, MANIFEST.title);
    for (const [page, ...asked] of [
      ["t:guard", "How do I get a shield?", "What does armor do?"],
      ["t:dark", "Why did the monster hit me through my shield?"],
      ["t:rise", "Why did it hit harder?", "What does strength do?"],
      ["t:exposed", "How do I make a monster take more damage?", "What is vulnerable?"],
      ["t:shaken", "How do I make a foe weaker?"],
      ["t:cracks", "Is there poison?"],
      ["t:width", "What does a card cost?", "Is there mana or energy?"],
      // Regression (a fresh player, 2026-12-22): "rest" was answered with what a tier is, and "boss", "map", "shop" and
      // "elite" with nothing; "heal" said what the word means on a card and not where Wren is healed.
      ["u:run.healing", "How do I heal?", "heal", "healing"],
      ["u:run.rest", "rest", "What does a Rest do?", "sleep"],
      ["u:run.boss", "boss", "bosses"],
      ["u:run.map", "map", "stops"],
      ["u:run.trader", "shop", "trader", "How do I remove a card?"],
      ["u:run.hard-fight", "elite", "hard fight"],
      ["u:run.event", "event"],
      ["u:run.ends", "How do I win?"],
      ["t:used-up", "What does exhaust mean?", "Why did my card disappear?"],
      ["t:forge", "How do I upgrade a card?"],
      ["t:gold", "How do I get money?"],
      ["t:keepsake", "Are there relics?"],
      ["t:arrival", "Why did another monster come?"],
      ["t:snap", "Why did it hit me back?"],
      ["t:rime", "What does frozen mean?"],
      ["u:course.draw", "How many cards do I draw?"],
      ["e:delve_wolf", "What does the wolf do?", "How much health does the wolf have?"],
      ["e:delve_serpent", "How do I beat the snake?"],
      ["e:delve_maren", "What does the Mason do?"],
    ] as const)
      for (const q of asked) expect([q, answerLocal(q, file, compiled).pages[0]], q).toEqual([q, page]);
    // A foe is answered with what it does. Regression (2026-12-22): "Health 16." was all of it.
    for (const a of ["Bite", "Tear", "Howl"]) expect(answerLocal("What does the wolf do?", file, compiled).answer).toContain(`\n${a}: `);
  });

  // Regression (Last Train's wiki, 2026-12-22): "How do I heal?" stood on its page and the box gave another answer to it.
  it("answers each question of the wiki's own with its own answer, in every wording it lists, with the wiki file read and without", () => {
    const file = parseAskFile(JSON.parse(JSON.stringify(ask)))!;
    const compiled = compileTerms(terms, MANIFEST.title);
    for (const pages of [file!.pages, termPages(terms)])
      for (const x of pages.flatMap((p) => p.questions ?? [])) for (const q of [x.q, ...(x.also ?? [])]) expect([q, questionAsked(q, pages, compiled)?.question.id]).toEqual([q, x.id]);
  });

  it("names, on every thing it draws, a page wiki/ask.json holds", () => {
    const named = new Map<string, string>();
    for (const p of allPages()) for (const m of p.markup.matchAll(/ data-thing="([^"]+)"/g)) named.set(m[1]!, `${p.form} ${p.id}`);
    for (const [page, where] of named) expect(ids.has(page), `${page} (${where})`).toBe(true);
    // Foes, keepsakes, cards and terms are each named somewhere.
    for (const kind of ["e:", "r:", "c:", "t:"]) expect([...named.keys()].some((k) => k.startsWith(kind)), kind).toBe(true);
  });

  // Many players skip the story: none of the wiki's words spells the game's title or its mountain's, and the King's old
  // name is gone from it (the owner, 2026-12-20, LN670 and LN671: both are read from where the lane keeps them).
  it("holds no title, no mountain and no King Below in what the wiki and its guide say", () => {
    const said = JSON.stringify(ask.pages);
    expect(said).not.toContain(MANIFEST.title);
    expect(said).not.toContain(MOUNTAIN);
    expect(said).not.toContain("King Below");
    expect(JSON.stringify(wikiData)).not.toContain("King Below");
    // What the terms say (their names list holds the things' names, matched and never said).
    expect(JSON.stringify(terms.terms)).not.toContain(MANIFEST.title);
    expect(JSON.stringify(terms.terms)).not.toContain(MOUNTAIN);
    for (const s of tutorial) for (const input of ["mouse", "touch", "keys"] as const) {
      const m = modelAt(firstFight(1), []);
      const line = s.says({ model: m, obs: m.obs, page: "fight", step: null, input, again: false });
      expect(line).not.toContain(MANIFEST.title);
      expect(line).not.toContain(MOUNTAIN);
    }
  });

  // The ask answered "how do I get more gold?" with Toll Jar's pay as a rule of the game ("each foe your noise woke pays
  // 4 gold when you win") while the gold page said only "Fights pay gold." (delve-wiki, 2026-12-21): the page says which
  // keepsakes pay more, each by name, so a model reads the pay as theirs.
  it("says on the gold page which keepsakes pay more gold, each by name", () => {
    const gold = ask.pages.find((p) => p.id === "t:gold");
    const how = gold?.text.split("\n").find((l) => l.startsWith("To gain more gold, "));
    expect(how, gold?.text).toBeDefined();
    const makers = Object.values(game.content.relics).filter((r) => (gold?.makes ?? []).includes(`r:${r.id}`));
    expect(makers.length).toBeGreaterThan(0);
    for (const r of makers) expect(how).toContain(r.name);
  });
});

describe("the terms delve draws", () => {
  // Words that read as a term and are none: a fight's name after "Next:" (a heading, not the course's next block), a card's
  // own name (names are no terms: the kit, 2026-12-19), known by its tile's mark or by the tip it is the title of; an
  // event's choice named in its button; and a line of the story ("Things that eat light come for your lamp."), which marks
  // none (the kit, 2026-12-22). And the first thing a card does on a phone's tab, which is pressed for the card itself.
  const plainly = (t: { readonly text: string; readonly in: string }): boolean => /^Next: /.test(t.text) || / data-tile-name=| data-choice=| data-words="(?:line|story)"/.test(t.in) || t.in.includes(` data-tip="${t.text.replaceAll("\u00ad", "")}"`) || / data-tab-first=/.test(t.in) || / data-tip="Dig out/.test(t.in);
  it("marks every term it draws on at least one page", () => {
    const c = compileTerms(terms);
    const drawn = new Map<string, string>();
    const marked = new Set<string>();
    for (const p of allPages())
      for (const t of textsOf(p.markup))
        for (const h of findTerms(c, t.text)) {
          if (t.inTerm) marked.add(h.term.id);
          else if (!plainly(t)) drawn.set(h.term.id, `${p.form} ${p.id}: "${t.text.slice(0, 60)}"`);
        }
    const never = [...drawn].filter(([id]) => !marked.has(id));
    expect(never, never.map(([id, at]) => `${id} at ${at}`).join("\n")).toEqual([]);
    expect(marked.size).toBeGreaterThan(10);
  });

  // 2026-12-23, as asked: a card says a rule its family shares in a word or two, and the word's tip says the rule, so the
  // word is a term wherever the card's words stand.
  it("marks each family word a card says, in every card's words and on every page that draws them", () => {
    const FAMILY: readonly (readonly [said: RegExp, term: string])[] = [
      [/\btools?\b/i, "tool"], [/, \+\d+ each turn/, "stands"], [/\bOnce a fight\./, "used-up"], [/\bCairns?\b/, "cairn"], [/\blights?\b/, "light"], [/\bBroken, it stands up again/, "stands-up-again"],
      [/\b[Dd]ig \d+/, "dig"], [/\bNoise \d+/, "noise"], [/\bTakes \d blocks\./, "width"], [/^Wall \d+/, "wall"], [/\bbeside walls\b/, "beside-walls"], [/\bbehind your walls\b/, "behind-your-walls"], [/\blevels?\b/, "level"],
      [/\bShake \d+ ore loose/, "ore-shaken-loose"], [/\bHits with cards beside it/, "hits-with"], [/\bThrow down\b/, "thrown-down"], [/\bactivates?\b/, "activate"], [/\bdifferent status\b/, "statuses"],
    ];
    const c = compileTerms(terms);
    const said = new Set<string>();
    for (const def of Object.values(game.content.cards))
      for (const tier of [0, 1, 2, 3, 4]) {
        const text = cardText(game, def, tier) ?? "";
        const marked = findTerms(c, text).map((h) => h.term.id);
        for (const [re, term] of FAMILY) if (re.test(text)) expect(marked, `${def.name}: ${text}`).toContain((said.add(term), term));
      }
    expect(FAMILY.map(([, term]) => term).filter((term) => !said.has(term))).toEqual([]);
    const plain = allPages().flatMap((p) => textsOf(p.markup).filter((t) => !t.inTerm && !plainly(t) && FAMILY.some(([re]) => re.test(t.text))).map((t) => `${p.form} ${p.id}: "${t.text.slice(0, 80)}"`));
    expect(plain).toEqual([]);
  });

  it("marks none in a line of the story: a fight's opening, an event's telling", () => {
    const told = allPages().flatMap((p) => textsOf(p.markup).filter((t) => / data-words="(?:line|story)"/.test(t.in)));
    expect(told.length).toBeGreaterThan(0);
    expect(told.filter((t) => t.inTerm).map((t) => t.text)).toEqual([]);
  });

  // Regression (the kit's word checks, 2026-12-21): on a phone the rules of a raised card, the words of a held forge tile
  // over it, and what a held foe, block or pile lists were plain text, so Guard, a cairn or the front foe opened nothing.
  it("marks the terms of a raised card's rules, a held forge tile's words and a held thing's list on a phone", () => {
    const c = compileTerms(terms);
    const plain: string[] = [];
    const marked = { rules: 0, note: 0, list: 0 };
    const read = (where: keyof typeof marked, at: string, markup: string) => {
      for (const t of textsOf(markup)) {
        if (t.inTerm) marked[where]++;
        else for (const h of findTerms(c, t.text)) plain.push(`${at}: ${h.term.id} in "${t.text}"`);
      }
    };
    /** The markup of the one element that carries `attr`, to its close. */
    const inside = (markup: string, attr: string): string => new RegExp(`<div ${attr}[^>]*>.*?</div>`, "s").exec(markup)?.[0] ?? "";
    const phone = { w: 750, h: 340 };
    for (const [id, s] of [["first fight", firstFight(1)], ["tor", frame("tor")]] as const)
      for (const h of encounterOf(client.engine.observe(s).inner)?.hand ?? [])
        read("rules", `${id}, ${h.card}`, inside(pageAt(s, phone, "phone", "touch", (store) => store.send({ kind: "local", msg: { t: "peek", card: h.uid as unknown as number } })), "data-sheet-line"));
    const forge = frame(FRAME.forgePeek);
    for (const r of forgeRaises(client.engine.observe(forge))) {
      const markup = pageAt(forge, phone, "phone", "touch", (store) => store.send({ kind: "local", msg: { t: "peek", card: r.card.uid as unknown as number } }));
      // Its line, under its title (a title is drawn plain, as the desk's tooltip draws it).
      read("note", `the forge, ${r.card.card}`, /<div data-sheet-note=""[^>]*><div [^>]*>.*?<\/div><div [^>]*>(.*?)<\/div>/s.exec(markup)?.[1] ?? "");
    }
    // A list is drawn in the popout a hold opens: here in a held one, as the shell draws it there.
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const rows = terms.terms.map((t) => ({ glyph: "ore", title: "Row", line: t.short }));
    read("list", "a held list", renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(ExplainContext.Provider, { value: { depth: 1, held: true } }, createElement(ListedRows, { rows })))));
    expect(plain, plain.join("\n")).toEqual([]);
    for (const [where, n] of Object.entries(marked)) expect(n, where).toBeGreaterThan(0);
  });

  // Regression (LN528, 2026-12-22): a hand card is a name tab on a phone, and held it named no card to its explanation, so
  // it gave neither its page nor its raised faces.
  it("names the card in each of the hand's tabs, for the explanation a hold opens", () => {
    const state = firstFight(1);
    const hand = encounterOf(client.engine.observe(state).inner)?.hand ?? [];
    const markup = pageAt(state, { w: 750, h: 340 }, "phone", "touch");
    const tabs = [...markup.matchAll(/<div[^>]* data-tab=""[^>]*>.*?<span[^>]* data-card="([^"]*)" data-card-small=""/gs)].map((m) => m[1]!);
    expect(hand.length).toBeGreaterThan(0);
    expect(tabs).toHaveLength(hand.length);
  });

  // Regression (2026-12-22): a held wolf read "Snaps back 6 6".
  it("says a listed row's number once", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const names = (rows: Parameters<typeof ListedRows>[0]["rows"]) => [...renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(ListedRows, { rows }))).matchAll(/<b>([^<]*)<\/b>/g)].map((m) => m[1]);
    expect(names([{ glyph: "snap", title: "Snaps back 6", n: 6, line: "" }, { glyph: "hit", title: "Hit", n: 8, line: "" }, { glyph: "front", title: "The front foe", n: null, line: "" }])).toEqual(["Snaps back 6", "Hit 8", "The front foe"]);
  });
});

/** A model of a state at rest, with the hints done on this device given. */
function modelAt(s: DelveState, hintsDone: readonly HintId[]): Model {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  const m = store.getSnapshot().model as unknown as Model;
  return { ...m, hintsDone };
}

/** What the guide reads, of a store, by `input`. */
const seenOf = (store: Store<Shape>, input: TutorialSeen<Shape>["input"] = "mouse", again = false): TutorialSeen<Shape> => {
  const snap = store.getSnapshot();
  return { model: snap.model as unknown as Model, obs: snap.obs as Shape["obs"] | null, page: "fight", step: store.lastStep(), input, again };
};

/** The guide's step shown now from step `at` (its index, or null where none shows), as Tutorial.tsx `Guide` reads it. */
function shown(seen: TutorialSeen<Shape>, at = 0): number | null {
  const i = stepAt(tutorial, at, seen);
  const step = tutorial[i];
  return step === undefined || (step.when !== undefined && !step.when(seen)) ? null : i;
}

describe("the first fight's guide", () => {
  it("lays first, then Works, each moving on by the player's own act, never by a Next", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(firstFight(1));
    const press = (key: string) => {
      expect(store.press(key)).toBeNull();
      store.settleNow();
    };
    expect(tutorial[shown(seenOf(store))!]!.id).toBe("lay");
    expect(tutorial[0]!.at).toBe('[data-block="0"]');
    // Its words follow the input: a finger taps.
    expect(tutorial[0]!.says(seenOf(store, "mouse"))).toBe("Drag cards onto blocks.");
    expect(tutorial[0]!.says(seenOf(store, "touch"))).toBe("Tap a card, then a block.");
    // Work is asked for once two cards lie (hints.tsx `rowReady`), and nothing is said till then.
    const lay = () => press(store.obs()!.legal.find((l) => l.action.t === "lay")!.key);
    lay();
    expect(shown(seenOf(store))).toBeNull();
    lay();
    expect(tutorial[shown(seenOf(store))!]!.id).toBe("work");
    press(KEY.work);
    const after = shown(seenOf(store), 1);
    expect(after === null || tutorial[after]!.id === "dig").toBe(true);
  });

  // A player who Continues a hosted save has played before: the guide does not start for them unasked (the brief's item
  // 5). Their device has done the hints, and past the first fight no step has its moment.
  it("shows nothing to a device that has done its steps, nor in any fight but the run's first", () => {
    const m = modelAt(firstFight(1), ["lay", "work", "dig"]);
    expect(shown({ model: m, obs: m.obs, page: "fight", step: null, input: "mouse", again: false })).toBeNull();
    for (const id of ["fell-row", "salt-row", "tor", "hall-row"]) {
      const later = modelAt(frame(id), []);
      expect(shown({ model: later, obs: later.obs, page: "fight", step: null, input: "touch", again: false }), id).toBeNull();
    }
  });

  // Regression (delve-wiki verify, 2026-12-21): Settings' "Show the guide again" brought nothing back on a device that
  // had done the steps, for each step asked the device's own record.
  it("asked for again, shows every step to a device that has done them, in a later fight too", () => {
    for (const s of [firstFight(1), frame("tor")]) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(s);
      const seen = (): TutorialSeen<Shape> => {
        const now = seenOf(store, "touch", true);
        return { ...now, model: { ...now.model, hintsDone: ["lay", "work", "dig"] } };
      };
      const act = (key: string) => {
        expect(store.press(key)).toBeNull();
        store.settleNow();
      };
      const lay = () => act((store.obs() as unknown as { readonly legal: readonly { readonly key: string; readonly action: { readonly t: string } }[] }).legal.find((l) => l.action.t === "lay")!.key);
      expect(tutorial[shown(seen())!]!.id).toBe("lay");
      expect(tutorial[0]!.says(seen())).toBe("Tap a card, then a block.");
      lay();
      lay();
      expect(tutorial[shown(seen())!]!.id).toBe("work");
      act(KEY.work);
      expect([null, "dig"]).toContain(tutorial[shown(seen(), 1) ?? -1]?.id ?? null);
    }
  });
});

describe("a refused action's Why", () => {
  afterEach(() => wiki.close());
  // The brief's item 4: every refused action carries its reason to the wiki's Why. A ware her gold does not reach and her
  // removal are drawn by the page, not the shell's ActionButton, which offers Why only for a reason given to it.
  it("opens the wiki on the page's reason and the action named, and offers nothing where nothing is refused", () => {
    expect(whyMore(false, "It costs 75 gold, and you have 10.", "Buy Pick")).toEqual({});
    const more = whyMore(true, "It costs 75 gold, and you have 10.", "Buy Pick").more;
    expect(more?.label).toBe("Why?");
    more!.go();
    expect(wiki.get()?.why).toEqual({ reason: "It costs 75 gold, and you have 10.", action: "Buy Pick" });
  });
});

describe("the wiki on a phone", () => {
  const was = (globalThis as { window?: unknown }).window;
  afterEach(() => {
    (globalThis as { window?: unknown }).window = was;
    wiki.close();
  });
  const StandIn = (props: StageProps) => createElement("div", { "data-standin-stage": props.form ?? "desk" });
  const storeAt = (): Store<Shape> => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(frame("fight"));
    store.settleNow();
    return store;
  };
  const appAt = (store: Store<Shape>, w: number, h: number): string => {
    // A phone's window: a finger can touch it (shell theme/touch.ts `fingerCanTouch`).
    (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 3, matchMedia: () => ({ matches: true }) };
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage: StandIn } }, createElement(App))));
  };
  const asks = (markup: string): string[] => [...markup.matchAll(/<[a-z]+[^>]* data-ask="[^"]*"[^>]*>/g)].map((m) => m[0]);

  it("draws a term's page at 844 by 390 and 932 by 430 with no ask over it, and upright asks only to turn the phone", async () => {
    await PANEL.want();
    openWiki("t:work");
    for (const [w, h] of [[844, 390], [932, 430]] as const) {
      const store = storeAt();
      const markup = appAt(store, w, h);
      expect(asks(markup), `${w}x${h}`).toEqual([]);
      expect(markup, `${w}x${h}`).toContain('data-form="phone"');
      expect(markup, `${w}x${h}`).toContain('data-wiki-page="t:work"');
      // The same phone turned upright (as turn-ask.test.tsx turns it): the one ask is to turn it.
      const upright = appAt(store, h, w);
      expect(asks(upright), `${h}x${w}`).toEqual([expect.stringContaining('data-ask="turn"')]);
      expect(upright, `${h}x${w}`).toContain(ASK_WORDS.turn);
    }
  });
});
