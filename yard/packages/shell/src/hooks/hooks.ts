// The test hooks (SPEC §14.2; page.ts `ShellHooks`, version 2): `window.__yard`, installed when the page's address has
// ?hooks=1. The frames runner, the facts walker and the resize sweep drive the page through them; a UI-driving test
// clicks the page's data attributes. Every hook returns public data only: no hook hands out the game's state or the
// presented view, because both may hold what a player cannot see. The game's own hooks are apart, under `game`.

import type { FrameRecord, GameShape, Intro, TestClock } from "../game.ts";
import { introPages } from "../game.ts";
import type { GamePageFacts, Rect, ShellHooks } from "../page.ts";
import { ATTR, INTRO_PAGE_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STRUCK_POSES, isPageKind } from "../page.ts";
import type { MotionSetting } from "../game.ts";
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

/**
 * A game's frames, with a frame of each later page of its intro: every frame tagged `intro` is copied once a page past
 * the first, tagged `intro-page:<n>`, so the graphics loop records the whole intro whatever frames the game scripts.
 */
export function withIntroPages(frames: readonly FrameRecord[], intro: Intro | undefined): readonly FrameRecord[] {
  const n = intro === undefined ? 0 : introPages(intro).length;
  if (n < 2) return frames;
  return frames.flatMap((f) => (f.tags.includes(INTRO_TAG) && tagValue(f.tags, INTRO_PAGE_TAG) === undefined ? [f, ...Array.from({ length: n - 1 }, (_, i) => ({ ...f, id: `${f.id}#intro-${i + 2}`, tags: [...f.tags, `${INTRO_PAGE_TAG}:${i + 2}`] }))] : [f]));
}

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
  // The motion setting the page opened with: a frame drawn at another level (`motion:<level>`) has it back at the next save.
  const openedMotion: MotionSetting = store.getSnapshot().shell.settings.motion;
  const SETTING_OF: Readonly<Record<string, MotionSetting>> = { off: "reduced", light: "full", lively: "lively" };
  /** Held time let pass before a moment's step: longer than any window the stage keeps of what came before (a second). */
  const HISTORY_MS = 2000;
  /**
   * Presses the legal action `key` and moves the held clock, a frame at a time, until a figure takes the blow: the
   * moment of action (page.ts MOMENT_TAG). Throws when the action is not legal, or nobody is struck within the steps.
   */
  const holdMoment = async (key: string): Promise<void> => {
    if (!clock.frozen()) throw new Error(`${MOMENT_TAG}:${key}: the page's clock is not held (open it with &frozen=1)`);
    await untilIdle();
    // What the stage keeps of the moments before (a flash's rate, at most a few a second) lapses first, so a step held
    // here looks the same whatever frames the page drew before it.
    clock.advance(HISTORY_MS);
    await frame();
    store.holding = true;
    const refused = store.press(key);
    if (refused !== null) throw new Error(`${MOMENT_TAG}:${key}: ${refused}`);
    const STEP = 16;
    const seen = new Set<string>();
    let t: number | null = null;
    for (let i = 0; i < 600; i++) {
      clock.advance(STEP);
      await frame();
      const p = store.stageApi?.probe();
      if (p === undefined) continue;
      t = p.t;
      for (const f of p.figures) seen.add(`${f.id}:${f.pose}`);
      if (p.figures.some((f) => STRUCK_POSES.includes(f.pose))) return;
    }
    throw new Error(`${MOMENT_TAG}:${key}: no figure took a blow within ${(600 * STEP) / 1000} s of held time (the stage ${store.stageApi === null ? "never drew" : `at ${t} ms, poses seen ${[...seen].join(", ")}`}; busy ${store.getSnapshot().shell.busy})`);
  };

  const hooks: ShellHooks = {
    version: 2,
    gameId: game.id,
    ready: () => ready.then(untilIdle),
    frames: () => withIntroPages(game.frames.scripted(store.pageVariantName()), game.words.intro),
    loadSave: async (save) => {
      since = { console: consoleErrors.length, store: store.errors.length, replay: store.replayer.errors.length, art: artErrors.length, glyph: glyphErrors.length };
      if (store.getSnapshot().shell.settings.motion !== openedMotion) store.setSettings({ motion: openedMotion });
      store.holding = false;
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
      // A frame of the run's introduction, drawn over the page as a new run opens it, at its page n of `intro-page:n`.
      if (tags.includes(INTRO_TAG)) store.openIntro(Number(tagValue(tags, INTRO_PAGE_TAG) ?? 1) - 1);
      const level = tagValue(tags, MOTION_TAG);
      if (level !== undefined) {
        const setting = SETTING_OF[level];
        if (setting === undefined) throw new Error(`${MOTION_TAG}:${level}: the levels are ${Object.keys(SETTING_OF).join(", ")}`);
        store.setSettings({ motion: setting });
      }
      game.frames.place(tags, send);
      await untilIdle();
      // A step held at its moment of action: what plays is left playing, held where the blow lands.
      const moment = tagValue(tags, MOMENT_TAG);
      if (moment !== undefined) await holdMoment(moment);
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
      const at = store.getSnapshot().shell.introPage;
      const introPage = intro === undefined ? undefined : introPages(intro)[at];
      const picture = introPage?.picture ?? null;
      const staging = obs === null || kind !== "fight" ? null : (game.facts.staging?.(obs) ?? null);
      const figures = obs === null || kind !== "fight" ? undefined : game.facts.figures?.(obs);
      // The act's map, on the run page of a run travelled on one: what the run view draws, from the one place it reads.
      const snap = store.getSnapshot();
      const map = kind === "run" && snap.shell.screen === "game" && snap.model !== null ? game.views.layer(snap.model).map : undefined;
      return { budget, reach: game.facts.reach, truth: obs === null ? {} : game.facts.truth(obs), ...(intro === undefined ? {} : { intro: { who: intro.who, doing: intro.doing, page: at + 1, pages: introPages(intro).length, picture, pictured: picture !== null && game.art.picture(picture) !== null } }), ...(staging === null ? {} : { staging }), ...(figures === undefined ? {} : { figures }), ...(map === undefined ? {} : { map }) };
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
