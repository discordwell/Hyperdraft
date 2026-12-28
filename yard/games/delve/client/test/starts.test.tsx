// How a run starts (KEPT.md R8, R18 to R20): the title's three things to press, HARD's wagers, a run's first choice, a start at
// a boss, and the tutorial.

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { shelfEntry } from "../../../../harness/cmd/shelf-build.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { pageTitle } from "../../../../packages/shell/src/app/variant.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY as KEPT, LESSON_WORDS, storageKey } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { LESSON_ROWS, LESSON_STEPS } from "../../content/lesson.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { BOSS_PAGES, BOSS_STARTS, startName, startOf } from "../boss-start.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { boards } from "../lesson.ts";
import type { Shape } from "../shape.tsx";
import { FRAME, KEY } from "../shape.tsx";
import { TitlePage, WagersPage } from "../title.tsx";
import { FORMS, boxOf, draw, frame, html, pageOf, storeAt, words } from "./drawn.tsx";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

const inStore = (store: Store<Shape>, view: ReactElement) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, view);
const press = (store: Store<Shape>, key: string): void => {
  expect(store.press(key as never), key).toBeNull();
  store.settleNow();
};

describe("the title", () => {
  // As asked, 2026-12-24: one press begins, and no page with a second START stands behind the title.
  it("has REGULAR, HARD and TUTORIAL, each its own button, and no page behind them", () => {
    expect(client.views.newRun).toBeUndefined();
    for (const form of FORMS) {
      const ways = [...draw(null, form).matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].filter((m) => m[1]!.includes('class="display way"'));
      expect(ways.map((m) => [/data-control="([^"]*)"/.exec(m[1]!)![1], words(m[2]!)]), form).toEqual([["new-regular", "Regular"], ["new-hard", "Hard"], ["lesson", "Tutorial"]]);
    }
  });

  // LN670, LN671: the manifest is the one home of the game's name, so this names none.
  it("is read from the manifest wherever a player or visitor reads it", () => {
    const m = readManifest("delve");
    expect(client.words.title).toBe(m.title);
    expect([...draw(null).matchAll(/<h1[^>]*>([^<]*)<\/h1>/g)].map((x) => x[1])).toEqual([html(m.title)]);
    expect(pageTitle(client.words.title, null, null)).toBe(m.title);
    expect(shelfEntry(m, { game: m.id, format: { key: "", storage: "", contentHash: "" }, screen: null, cover: null }).title).toBe(m.title);
  });

  it("opens the wagers by one press on HARD over a saved run too, says there what is given up, and gives nothing up until one is taken", async () => {
    const storage = memoryStore(), saved = storageKey(client.ns, KEPT.save);
    storeAt(null, storage).newRun("regular", { seed: 5 });
    const store = storeAt(null, storage), kept = storage.getItem(saved), box = boxOf("desk");
    store.openDeals(true);
    const at = await mounted(inStore(store, createElement(TitlePage, { box })));
    await at.point("data-control", "new-hard");
    await at.click({ timeStamp: 1000 });
    expect(store.getSnapshot().shell.screen).toBe("newRun");
    expect(renderToStaticMarkup(inStore(store, createElement(WagersPage, { box })))).toContain("A new one gives it up");
    expect(kept).not.toBeNull();
    expect(storage.getItem(saved)).toBe(kept);
  });
});

// LN109, LN122, LN123.
it("a run's first choice, taken or left, leads straight into its first fight, with a card taken in the deck", () => {
  const s = frame(FRAME.opening), was = Object.values(s.inner.run.deck).length;
  for (const l of engine.observe(s).legal) {
    const r = engine.step(s, l.key);
    if (!r.ok) throw new Error(r.reason);
    expect(r.state.inner.screen.screen, l.key).toBe("encounter");
    const taken = l.action.t === "inner" && l.action.action.t === "takeCard" ? l.action.action.card : null, deck = Object.values(r.state.inner.run.deck).map((c) => c.card as string);
    if (taken !== null) expect(deck, l.key).toContain(taken);
    expect(deck.length > was, l.key).toBe(taken !== null);
    // Regression (a reader, 2026-12-28): the names of Acts two and three came up as they began, and act one's stood on no page.
    const store = storeAt(s), [first] = game.content.acts;
    press(store, l.key);
    for (const form of FORMS) expect(words(pageOf(store, form)), `${l.key}, ${form}`).toContain(`Act one ${first!.name}`);
  }
});

describe("a start at a boss (as asked, 2026-12-23)", () => {
  it("stands her before each with each of his packs, on Hard, and the one way on brings him", () => {
    for (const b of BOSS_PAGES) for (const d of b.decks) {
      const name = startName(b, d), s = BOSS_STARTS[name]!(1), { run } = s.inner, ways = engine.observe(s).legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel");
      expect([run.act, run.difficulty, Object.values(run.deck).length, run.relics.length], name).toEqual([b.act, "hard", d.cards.length, d.keepsakes.length]);
      expect(ways, name).toHaveLength(1);
      const r = engine.step(s, ways[0]!.key);
      expect(r.ok && r.state.inner.screen.screen === "encounter" && r.state.inner.screen.enc.caseId, name).toBe(b.fight);
    }
  });

  it("writes nothing: a run under way goes on as it was, no loss is counted, and she begins again at once", () => {
    const storage = memoryStore(), store = storeAt(null, storage);
    store.send({ kind: "newRun", difficulty: "regular", variant: null, again: true });
    store.settleNow();
    const saved = JSON.stringify([...storage.data]);
    store.toTitle();
    expect(store.send({ kind: "start", name: "king-cracks" })).toBeNull();
    // In to him, and every Work done with nothing laid until he has her.
    for (let i = 0; i < 80 && store.getSnapshot().model.obs?.inner.screen.view !== "over"; i++) {
      const { legal } = store.getSnapshot();
      press(store, (legal.find((l) => l.key === KEY.work) ?? legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel")!).key);
    }
    expect(store.getSnapshot().model.obs?.inner.screen).toMatchObject({ view: "over", result: "lost" });
    expect(store.past.last).toHaveLength(0);
    expect(JSON.stringify([...storage.data])).toBe(saved);
    expect(store.send({ kind: "start", name: startOf(store.getSnapshot().model.obs)!.name })).toBeNull();
    expect(store.getSnapshot().model.obs?.inner.screen.view).not.toBe("over");
    store.toTitle();
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
  });
});

describe("the tutorial (2026-12-23, 12-24)", () => {
  const uidOf = (store: Store<Shape>, card: KindKey): number => store.obs()!.inner.run.deck.find((d) => d.card === kindId(card))!.uid as unknown as number;
  const work = (store: Store<Shape>, row: readonly (readonly [string, number])[]): void => {
    for (const [card, at] of row) press(store, KEY.lay(uidOf(store, card as KindKey), at));
    press(store, KEY.work);
  };
  const said = (store: Store<Shape>, input: "mouse" | "touch" | "keys", shown = false) => {
    const { model, obs, shell } = store.getSnapshot(), board = boards[shell.boards!.at]!, seen = { model, obs, input, shown } as never;
    return { says: board.says(input, seen), rings: board.at(seen) as readonly string[] };
  };

  it("goes board by board as each is solved, in a few words a step, and ends on the title", () => {
    const store = storeAt(null), seen: number[] = [];
    expect(store.openTutorial()).toBe(true);
    for (const step of LESSON_STEPS) {
      seen.push(store.getSnapshot().shell.boards!.at);
      for (const input of ["mouse", "touch", "keys"] as const) expect(said(store, input).says.split(/\s+/).length, said(store, input).says).toBeLessThanOrEqual(LESSON_WORDS);
      work(store, LESSON_ROWS[step]);
    }
    expect(seen).toEqual(LESSON_STEPS.map((_, i) => i));
    expect(store.getSnapshot().shell).toMatchObject({ boards: null, screen: "title" });
  });

  it("opens the same board again after a wrong try, and rings the move after two", () => {
    const store = storeAt(null), row = LESSON_ROWS[LESSON_STEPS[1]!], wrong = [["pick", 0]] as const;
    store.openBoards(1);
    for (const n of [1, 2]) {
      work(store, wrong);
      expect(store.getSnapshot().shell.boards).toMatchObject({ at: 1, wrong: n });
    }
    for (const [card, at] of row) {
      expect(said(store, "mouse", true).rings).toContain(`[data-block="${at}"]`);
      press(store, KEY.lay(uidOf(store, card as KindKey), at));
    }
    expect(said(store, "mouse", true).rings).toEqual(['[data-control="work"]']);
    press(store, KEY.work);
    expect(store.getSnapshot().shell.boards).toMatchObject({ at: 2, wrong: 0 });
  });
});
