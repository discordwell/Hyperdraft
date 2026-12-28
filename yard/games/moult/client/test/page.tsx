// The page as a player has it, for the tests beside this: a run or a fight in the store, what the page then draws, and a press on it, told to its end.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createLog, gameForRun, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { ShellId } from "../../mechanics/shells.ts";
import client from "../index.tsx";

export const ROOMS = Object.keys(game.content.cases);
export const actOf = (room: string): 1 | 2 | 3 => Number(/^a(\d)/.exec(room)?.[1] ?? 1) as 1 | 2 | 3;

type Fighting = Extract<GameState["screen"], { readonly screen: "encounter" }>["enc"];
export function encOf(state: GameState): Fighting {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
}
export type Met = { /** The shell she is in, where it is not her own. */ readonly shell?: ShellId | undefined; readonly cards?: string; readonly relics?: readonly string[]; readonly n?: number; readonly difficulty?: "regular" | "hard"; readonly hp?: number };
/** She walks into this room with these cards for a deck ("plate cut+") and these relics. */
export function fight(room: string, { shell, cards = "cut plate cut plate cut plate cut plate cut plate", relics = [], n = 1, difficulty = "hard", hp }: Met = {}): GameState {
  const tuning = shell === undefined ? {} : { tuning: `deal-${shell}` }, state = newRun(game, { ...tuning, seed: seed(n), difficulty, relics, deck: cards.split(" ").map((c) => ({ card: c.replace("+", ""), upgraded: c.endsWith("+") })) } as never);
  Object.assign(state.run, { act: actOf(room) }, hp === undefined ? {} : { hp, maxHp: hp });
  startEncounter({ game: gameForRun(game, tuning), state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  return state;
}

export const clock = new ManualClock();
export const openStore = (storage = memoryStore()) => new Store({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
export type Open = ReturnType<typeof openStore>;
/** The page with this run on it. */
export function open(state: GameState): Open {
  const store = openStore();
  store.loadFixture(state as never);
  return store;
}

const SIZES = { desk: [1728, 934], phone: [844, 390], small: [640, 360] } as const;
export type Size = keyof typeof SIZES;
export function boxAt(size: Size) {
  const [w, h] = SIZES[size], at = boxFor({ w, h }, size === "desk" ? "desk" : "phone", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  return at.box;
}
export const inStore = (store: Open, what: Parameters<typeof renderToStaticMarkup>[0]): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what));
export const draw = (store: Open, size: Size = "desk"): string => inStore(store, createElement(Page, { box: boxAt(size) }));

export const keyOf = (store: Open, starts: string) => store.getSnapshot().legal.find((l) => l.key.startsWith(starts))?.key;
/** Presses the first thing that begins so. */
export function begin(store: Open, starts: string): void {
  const key = keyOf(store, starts), refused = key === undefined ? "it is not offered" : store.send({ kind: "act", key });
  if (refused !== null) throw new Error(`${starts}: ${refused}`);
}
/** The same, and lets it be told to its end, till the page takes a press again. */
export function press(store: Open, starts: string): void {
  begin(store, starts);
  do clock.advance(5000); while (store.getSnapshot().model.shown !== store.getSnapshot().obs || store.isInert());
}
