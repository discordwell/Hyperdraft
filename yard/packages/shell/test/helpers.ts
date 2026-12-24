// The shell's store and session as a page makes them, on the fixture game (fixture/), a clock that moves only when
// told and the stand-in replayer: what the shell's tests render and drive.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { vi } from "vitest";
import type { Entries } from "../../wiki/src/entries.ts";
import { noEntries } from "../../wiki/src/entries.ts";
import type { DesignBox, GameClient, GameShape, Legal } from "../src/game.ts";
import { Page } from "../src/app/App.tsx";
import { NewRun } from "../src/app/NewRun.tsx";
import { StoreContext } from "../src/app/context.tsx";
import { boxFor } from "../src/layout/screens.ts";
import { Store } from "../src/app/store.ts";
import type { StoreDeps } from "../src/app/store.ts";
import { Session } from "../src/session/session.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { ENTRIES } from "../src/wiki/entries.ts";
import { setFramed } from "../src/wiki/pages.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";

export function testStore(opts: { readonly storage?: KeyValueStore | null; readonly speed?: "normal" | "fast" | "instant"; readonly game?: GameClient<TinyShape> } & Partial<Omit<StoreDeps<TinyShape>, "game" | "clock">> = {}): { readonly store: Store<TinyShape>; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store<TinyShape>({ randomSeed: () => 1, strict: true, ...opts, game: opts.game ?? tiny, clock, storage: opts.storage ?? null, replayer: opts.replayer ?? fakeReplayer });
  store.setSettings({ speed: opts.speed ?? "instant" });
  return { store, clock };
}

/** The game with a new-run page behind its title's NEW RUN, as one that has yet to begin its runs from the title (game.ts `Views.newRun`). */
export const paged = (game: GameClient<TinyShape> = tiny): GameClient<TinyShape> => ({ ...game, views: { ...game.views, newRun: () => createElement(NewRun) } });

/** The page has read these entries of a game's wiki, once for a test file; `forgetPages` puts them away again. */
export async function entriesRead(e: Partial<Entries>): Promise<void> {
  vi.stubGlobal("document", { baseURI: "http://localhost/play/" });
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ ...noEntries({ id: "x", title: "X" }), ...e })));
  setFramed(true);
  await ENTRIES.want();
  vi.unstubAllGlobals();
}

/** A small seeded random number, the same every run. */
export function rand(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

/** A policy: random among the legal actions, or greedy (a Hit, else a draw, else the turn's end; take a Hit). */
export type Policy = "random" | "greedy";

export function choose(policy: Policy, legal: readonly Legal<TinyShape>[], r: () => number): string {
  if (policy === "random") return legal[Math.floor(r() * legal.length)]!.key;
  const hit = legal.find((l) => l.action.t === "play" && l.key.startsWith("play:") && r() < 0.8);
  return (hit ?? legal.find((l) => l.key === "draw" && r() < 0.5) ?? legal.find((l) => l.key === "take:hit") ?? legal.find((l) => l.key === "end") ?? legal[0]!).key;
}

/** Plays one fixture run to its end (or `cap` actions) through a fixture session, calling `onStep` after each action. */
export function playRun(seed: number, policy: Policy, onStep: (s: Session<TinyShape>, index: number) => void, cap = 400): Session<TinyShape> {
  const s = Session.newRun(tiny, { seed, difficulty: "regular", variant: null }, { mode: "fixture", store: null, profile: engine.profiles.fresh });
  const r = rand(seed * 7919 + 1);
  for (let i = 0; i < cap && s.legal().length > 0; i++) {
    const c = s.act(choose(policy, s.legal(), r));
    if (!c.ok) throw new Error(`seed ${seed}: refused: ${c.reason}`);
    onStep(s, i);
  }
  return s;
}

/** The design box at a window's size. */
export function boxAt(w: number, h: number): DesignBox {
  const r = boxFor({ w, h });
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  return r.box;
}

/** The page the store presents, rendered to markup at 1440 by 900 (or under a whole app's layers with `app`). */
export function render(store: Store<TinyShape>, node?: ReactNode): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, node ?? createElement(Page, { box: boxAt(1440, 900) })));
}

/** The opening tags in markup that carry every attribute given. */
export function tagsWith(markup: string, attrs: Readonly<Record<string, string>>): string[] {
  return [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));
}
