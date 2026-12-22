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
  expect(m).toContain("The tide takes your light.");
  expect(m).toContain("Your 3 in a row ends here.");
  expect(m).toContain(`aria-label="${run.by} beat you"`);
  for (const c of ["again", "choose-run", "to-title"]) expect(m).toContain(`data-control="${c}"`);
});
