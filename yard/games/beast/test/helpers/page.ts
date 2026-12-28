// The game's page as the shell draws it, for the wiki's proofs (test/questions/): one load of the client for all of them.

import { createRequire } from "node:module";
import { join } from "node:path";
import type { Action, CaseDef, Difficulty, Game, GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";

export type Legal = { readonly key: string; readonly action: Action };
export type Tab = {
  newRun(difficulty: Difficulty, on: { readonly seed: number }): void;
  closeIntro(): void;
  endCoached(): void;
  settleNow(): void;
  press(key: string): string | null;
  continueRun(): boolean;
  getSnapshot(): { readonly obs: unknown; readonly legal: readonly Legal[] };
};
type Page = {
  /** A fight's page, `held` a card picked up. */
  readonly draw: (state: GameState, held?: number) => string;
  /** What a click on a hand card does (client/fight.tsx). */
  readonly cardClick: (at: { readonly keyboard: boolean; readonly choosing: boolean; readonly plays: readonly { readonly target: number | null }[]; readonly picked: boolean }) => string;
  /** One browser, which opens the game as often as it is called; and the page it then shows. */
  readonly browser: () => () => Tab;
  readonly shown: (tab: Tab) => string;
  /** What the page reads of a state, and the shell's own session over it, as a press meets them. */
  readonly engine: { readonly observe: (s: GameState) => unknown };
  readonly Session: { readonly fixture: (g: { readonly id: string; readonly ns: string; readonly engine: unknown }, state: GameState, profile: unknown) => Pressed };
  /** The boss the map shows ahead, and what stands under his picture. */
  readonly lastCaseOf: (g: Game, obs: unknown) => CaseDef | undefined;
  readonly bossSays: (g: Game, kase: unknown) => { readonly title: string; readonly line: string } | null;
};
export type Pressed = { readonly act: (key: string) => { readonly ok: boolean }; readonly undoDepth: () => number; readonly undo: () => boolean };
type Client = { readonly id: string; readonly ns: string; readonly engine: never; readonly gestures: (l: Legal, obs: unknown) => { readonly kind: string; readonly at?: string; readonly via?: readonly string[] } };

const YARD = join(import.meta.dirname, "../../../..");
/** By path: the client is written in JSX, which this folder's types do not read. */
const from = (file: string): Promise<unknown> => import(/* @vite-ignore */ join(YARD, file));
/** Its React, which stands beside it. */
const its = createRequire(join(YARD, "games/beast/client/index.tsx"));
type Store = Tab & { setSettings(s: { readonly speed: string }): void; loadFixture(s: GameState): void; send(m: unknown): void };

async function load(): Promise<{ readonly client: Client; readonly other: Page }> {
  const [react, dom] = [its("react"), its("react-dom/server")];
  const [app, context, stores, screens, save, session] = (await Promise.all(["app/App.tsx", "app/context.tsx", "app/store.ts", "layout/screens.ts", "session/save.ts", "session/session.ts"].map((f) => from(`packages/shell/src/${f}`)))) as any[];
  const [index, fight, engine, behind, says] = (await Promise.all(["client/index.tsx", "client/fight.tsx", "client/engine.tsx", "client/behind.ts", "mechanics/cage/last-fight.ts"].map((f) => from(`games/beast/${f}`)))) as any[];
  const replayer = (await from("packages/shell/test/fixture/replayer.ts")) as any;
  const client = index.default as Client;
  const tab = (storage: unknown): Store => {
    const store = new stores.Store({ randomSeed: () => 1, strict: true, game: client, clock: new replayer.ManualClock(), storage, replayer: replayer.fakeReplayer }) as Store;
    store.setSettings({ speed: "instant" });
    return store;
  };
  const shown = (store: Tab): string => dom.renderToStaticMarkup(react.createElement(context.StoreContext.Provider, { value: store }, react.createElement(app.Page, { box: screens.boxFor({ w: 1440, h: 900 }).box })));
  const browser = (): (() => Tab) => ((storage) => () => tab(storage))(save.memoryStore());
  const draw = (state: GameState, held?: number): string => {
    const store = tab(null);
    store.loadFixture(state);
    store.settleNow();
    if (held !== undefined) store.send({ kind: "local", msg: { t: "aim", card: held } });
    return shown(store);
  };
  return { client, other: { draw, shown, browser, cardClick: fight.cardClick, engine: engine.engine, lastCaseOf: behind.lastCaseOf, bossSays: says.bossSays, Session: session.Session } };
}
let loaded: ReturnType<typeof load> | undefined;
/** The client takes seconds to load, so every proof reads it through one load. */
export const page = (): ReturnType<typeof load> => (loaded ??= load());
export const draw = async (state: GameState, held?: number): Promise<string> => (await page()).other.draw(state, held);
/** The page's own run of a state, which UNDO goes back in. */
export async function pageOf(): Promise<(s: GameState) => Pressed> {
  const { engine, Session } = (await page()).other;
  return (s) => Session.fixture({ id: "beast", ns: "beast", engine }, s, NEW_PROFILE);
}
