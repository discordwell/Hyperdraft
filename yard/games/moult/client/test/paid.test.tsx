// The page after a fight names the jar that lay in its litter. It never did: the jar was hers before what she had was
// counted, and a player found it in the bar (2026-12-23). Nor did it say what the won fight had given back of her health.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, favorsOf, legalActions, newRun, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

// Nothing is painted here: a beast without a picture is drawn as its outline, on a canvas.
vi.mock(import("../stage/outline.ts"), async (real) => ({ ...(await real()), standIn: () => ({ canvas: { toDataURL: () => "outline" }, w: 1, h: 1 }) as never }));

/** Her first fight won with one blow, with these jars on her and the Jar Basket, for which there is a jar in every fight. */
function won(jars: readonly string[]): GameState {
  const state = newRun(game, { seed: seed(2), difficulty: "regular", relics: ["creel"], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  Object.assign(state.run, { favors: jars, hp: 40 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  state.screen.enc.enemies[0]!.hp = 1;
  const went = step(game, state, legalActions(game, state).find((l) => l.key.startsWith("play:"))!.action);
  if (!went.ok || went.state.screen.screen !== "reward") throw new Error("not won");
  return went.state;
}

it.each([0, 1, 2])("with %i jars on her", (n) => {
  const state = won(["chalk", "slime"].slice(0, n)), found = favorsOf(state.run).at(-1)!;
  expect(favorsOf(state.run)).toHaveLength(n + 1);
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.loadFixture(state as never);
  const box = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
  if (!box.ok) throw new Error("no box");
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));
  expect(page).toContain(`And a jar: ${game.content.favors![found]!.name}`);
  expect(page).toContain(`Healed ${game.content.economy.healAfterCase.regular}`);
});
