// Mothlight's runs as the browser remembers them (index.tsx `runSaid`; the shell's session/past.ts; the owner,
// 2026-12-22: "I want to try streaking on these runs."): how far Pip got and what beat him, what the run did to his wins
// in a row, and the next run one press away.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { DealsPage, Title } from "../pages/title.tsx";

it("says on a lost run's ending what beat Pip and what it did to his wins in a row, and starts the next on its difficulty", () => {
  const storage = memoryStore();
  writePast(storage, client.ns, [..."WWW"].reduce((p) => withRun(p, { won: true, difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST));
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const draw = () => {
    const b = boxFor({ w: 1440, h: 900 }, "desk");
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  };
  expect(draw()).toContain("3 in a row on Hard.");
  store.newRun("hard", { seed: 1, intro: false });
  for (let i = 0; i < 400 && store.past.last.length === 3; i++) {
    const { legal } = store.getSnapshot();
    store.press((legal.find((l) => l.action.t === "endTurn") ?? legal[0]!).key);
    clock.advance(1_000);
  }
  const run = store.past.last[0]!;
  expect(run).toMatchObject({ won: false, difficulty: "hard" });
  expect(run.where).toMatch(/act one$/);
  expect(run.by).not.toBeNull();
  const m = draw();
  expect(m).toContain("Your light went out.");
  expect(m).toContain("Your 3 in a row ends here.");
  expect(m).toContain(`aria-label="${run.by} beat you"`);
  for (const c of ["again", "new-regular", "to-title"]) expect(m).toContain(`data-control="${c}"`);
});

// Over a run that is won, Continue stood first and only played its ending again (yardkit, 2026-12-22).
it("begins a run from the title itself, with Continue before that while a run goes on and after it once that is won", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  const b = boxFor({ w: 1440, h: 900 }, "desk");
  if (!b.ok) throw new Error("no box");
  const buttons = (save: object) => {
    const now = store.getSnapshot(), model = { ...now, shell: { ...now.shell, save } }, props = { box: b.box, model, send: () => {} };
    const saved = Object.assign(Object.create(store) as object, { page: undefined, getSnapshot: () => model });
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: saved as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Title, props as never))));
    return [...html.matchAll(/<button\b[^>]*data-control="(continue|new-regular|new-hard|lesson)"[^>]*>(.*?)<\/button>/g)].map(([tag, , words]) => `${words!.split("<small")[0]!.replace(/<[^>]+>/g, "")}${tag.includes("data-lit") ? ", lit" : ""}`);
  };
  // The owner, 2026-12-24: every title starts a run in one press, Regular or Hard, and has a Tutorial; that one is lit for somebody who has never played.
  expect(buttons({ kind: "none" })).toEqual(["Regular", "Hard", "Tutorial, lit"]);
  expect(buttons({ kind: "ok" })).toEqual(["Continue, lit", "Regular", "Hard", "Tutorial"]);
  expect(buttons({ kind: "ok", won: true })).toEqual(["Regular", "Hard", "Tutorial, lit", "See the ending"]);
});

// Pressed at once, this page opened on another coast with its buttons elsewhere, and all of it moved as the sea was drawn (seen 2026-12-23).
it("lays the deals over the title's own picture until the sea is drawn", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.openDeals(true);
  for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const) {
    const b = boxFor(size, form);
    if (!b.ok) throw new Error("no box");
    const draw = (page: typeof Title) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(page, { box: b.box, model: store.getSnapshot(), send: () => {} } as never))));
    const picture = (html: string) => /<div class="title-still".*?class="title-pip"[^>]*>/s.exec(html)?.[0];
    const html = draw(DealsPage);
    expect(html).toMatch(/data-region="new-run"[^>]* data-sea=""/);
    expect(picture(html)).toBeDefined();
    expect(picture(html)).toBe(picture(draw(Title)));
  }
});
