// The test hooks (SPEC §14.2; page.ts `ShellHooks`, version 2): `window.__yard`, installed when the page's address has
// ?hooks=1. The frames runner, the facts walker and the resize sweep drive the page through them; a UI-driving test
// clicks the page's data attributes. Every hook returns public data only: no hook hands out the game's state or the
// presented view, because both may hold what a player cannot see. The game's own hooks are apart, under `game`.

import type { GameShape, TestClock } from "../game.ts";
import type { GamePageFacts, Rect, ShellHooks } from "../page.ts";
import { ATTR, INTRO_TAG, isPageKind } from "../page.ts";
import { pageKindOf } from "../app/App.tsx";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";
import type { Store } from "../app/store.ts";
import { sendOf } from "../app/store.ts";
import { artErrors } from "../art/resolve.ts";
import { glyphErrors } from "../ui/Glyph.tsx";

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Console errors and uncaught errors, captured from the moment the hooks install. */
export const consoleErrors: string[] = [];

/** Where each error list stood when the last save was loaded: a frame's errors are its own. */
type ErrorMark = { readonly console: number; readonly store: number; readonly replay: number; readonly art: number; readonly glyph: number };

/** A tag's value (`page:newRun` → "newRun"), or undefined. */
export const tagValue = (tags: readonly string[], name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);

export function installHooks<G extends GameShape>(store: Store<G>, clock: TestClock, ready: Promise<void>): ShellHooks {
  const origError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    consoleErrors.push(args.map(String).join(" "));
    origError(...args);
  };
  window.addEventListener("error", (e) => consoleErrors.push(String(e.message)));
  window.addEventListener("unhandledrejection", (e) => consoleErrors.push(String(e.reason)));
  let since: ErrorMark = { console: 0, store: 0, replay: 0, art: 0, glyph: 0 };
  const send = sendOf(store);
  const game = store.game;

  const idle = (): boolean => {
    const s = store.getSnapshot().shell;
    return !s.busy && !s.inert;
  };
  /** Waits for the page to be still: on a frozen clock nothing moves by waiting, so what plays is ended at once. */
  const untilIdle = async (): Promise<void> => {
    if (clock.frozen()) store.settleNow();
    for (let i = 0; i < 2000 && !idle(); i++) await sleep(10);
    await frame();
  };
  const act = async (key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }> => {
    await untilIdle();
    const r = store.press(key);
    if (r !== null) return { ok: false, reason: r };
    await untilIdle();
    return { ok: true };
  };
  const pageKind = (): string => document.body.getAttribute(ATTR.pageKind) ?? "title";

  const hooks: ShellHooks = {
    version: 2,
    gameId: game.id,
    ready: () => ready.then(untilIdle),
    frames: () => game.frames.scripted(store.pageVariantName()),
    loadSave: async (save) => {
      since = { console: consoleErrors.length, store: store.errors.length, replay: store.replayer.errors.length, art: artErrors.length, glyph: glyphErrors.length };
      if (save === null) store.toTitle();
      else store.loadFixture(save as G["state"]);
      store.settleNow();
      await untilIdle();
    },
    place: async (tags) => {
      const page = tagValue(tags, "page");
      if (page === "newRun") store.openNewRun();
      const drawer = tagValue(tags, "drawer");
      if (drawer !== undefined) store.openDrawer(drawer);
      // A frame of the run's introduction, drawn over the page as a new run opens it.
      if (tags.includes(INTRO_TAG)) store.openIntro();
      game.frames.place(tags, send);
      await untilIdle();
    },
    settled: async () => {
      await document.fonts.ready;
      // A fight's stage is made a moment after the page: wait for it to say it draws, then for its drawings.
      for (let i = 0; i < 500 && pageKind() === "fight" && document.querySelector("[data-region=stage]") !== null && store.stageApi === null; i++) await sleep(10);
      for (let i = 0; i < 500 && ![...document.images].every((im) => im.complete); i++) await sleep(10);
      await store.stageApi?.ready();
      await frame();
    },
    facts: (): GamePageFacts => {
      const kind = pageKind();
      const obs = store.obs();
      // A fight's budget is the owner's, from the targets, never the game's. A drawer open over a page is read by its
      // own rules, not the page's (the first game's live checks did the same): none.
      const drawer = store.getSnapshot().shell.drawer !== null;
      const budget = drawer || !isPageKind(kind) || kind === "fight" ? null : (game.facts.budgets[kind] ?? null);
      const intro = store.getSnapshot().shell.intro ? game.words.intro : undefined;
      const staging = obs === null || kind !== "fight" ? null : (game.facts.staging?.(obs) ?? null);
      return { budget, reach: game.facts.reach, truth: obs === null ? {} : game.facts.truth(obs), ...(intro === undefined ? {} : { intro: { who: intro.who, doing: intro.doing } }), ...(staging === null ? {} : { staging }) };
    },
    legal: () => store.getSnapshot().legal.map((l) => ({ key: l.key as string, name: store.nameOf(l.key) })),
    gesture: (key) => {
      const obs = store.obs();
      const l = store.getSnapshot().legal.find((x) => (x.key as string) === key);
      return obs === null || l === undefined ? null : game.gestures(l, obs);
    },
    ahead: () => {
      const session = store.currentSession();
      if (session === null) return [];
      const shell = store.getSnapshot().shell;
      return session.ahead().map((a) => {
        // The page it leads to, as the game routes a model of that moment.
        const model = game.slice.model({ obs: a.after, shown: a.after, view: a.view, legal: a.legal, local: game.slice.init(), shell });
        return { key: a.key as string, page: pageKindOf(shell, game.views.route(model, shell)), state: stateHash(a.after), commits: a.commits, options: a.legal.length };
      });
    },
    here: () => {
      const obs = store.obs();
      return obs === null ? null : stateHash(obs);
    },
    observation: () => store.obs(),
    revision: () => store.getSnapshot().shell.revision,
    act,
    idle,
    settle: async () => {
      store.settleNow();
      await untilIdle();
    },
    setSpeed: (speed) => store.setSettings({ speed }),
    clock: {
      freeze: () => clock.freeze(),
      advance: async (ms) => {
        clock.advance(ms);
        await frame();
      },
      release: () => clock.release(),
    },
    layout: () => {
      const out: Record<string, Rect> = {};
      for (const el of document.querySelectorAll<HTMLElement>(`[${ATTR.region}]`)) {
        const r = el.getBoundingClientRect();
        out[el.getAttribute(ATTR.region)!] = { x: r.x, y: r.y, w: r.width, h: r.height };
      }
      return out;
    },
    errors: () => [
      ...consoleErrors.slice(since.console),
      ...store.errors.slice(since.store),
      ...store.replayer.errors.slice(since.replay),
      ...artErrors.slice(since.art),
      ...glyphErrors.slice(since.glyph),
    ],
    stage: () => store.stageApi?.probe() ?? null,
    game: game.hooks?.({ send, model: () => (store.getSnapshot().shell.screen === "game" ? store.getSnapshot().model : null), obs: () => store.obs() }) ?? {},
  };
  (window as unknown as { __yard: ShellHooks }).__yard = hooks;
  return hooks;
}
