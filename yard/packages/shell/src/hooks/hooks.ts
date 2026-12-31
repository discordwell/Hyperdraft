// The test hooks (SPEC §14.2; page.ts `ShellHooks`, version 2): `window.__yard`, installed when the page's address has
// ?hooks=1. The frames runner, the facts walker and the resize sweep drive the page through them; a UI-driving test
// clicks the page's data attributes. Every hook returns public data only: no hook hands out the game's state or the
// presented view, because both may hold what a player cannot see. The game's own hooks are apart, under `game`.

import type { GameShape, TestClock } from "../game.ts";
import { introFacts } from "../game.ts";
import type { AudioProbe, GamePageFacts, Rect, ShellHooks, StageCueRecord } from "../page.ts";
import { ATTR, INTRO_TAG, MOMENT_TAG, MOTION_TAG, NAMES_TAG, STRUCK_POSES, dealsDrawn, introScreenOf, isPageKind } from "../page.ts";
import type { MotionSetting } from "../game.ts";
import { pageKindOf } from "../app/App.tsx";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";
import type { Store } from "../app/store.ts";
import { sendOf } from "../app/store.ts";
import { artErrors } from "../art/resolve.ts";
import { glyphErrors } from "../ui/Glyph.tsx";
import { gestureFor } from "../app/gesture.ts";
import { isGuarded, isGuarding } from "../ui/click.ts";
import { designPoint, drags, pointerFor } from "../ui/drag.ts";
import { handMoving } from "../ui/hand/moves.ts";
import { numbersMoving } from "../ui/numbers.ts";
import { isUnderWay } from "../ui/under-way.ts";
import { allSettled, wouldTake } from "../ui/settle.ts";

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Console errors and uncaught errors, captured from the moment the hooks install. */
export const consoleErrors: string[] = [];

/** Where each error list stood when the last save was loaded: a frame's errors are its own. */
type ErrorMark = { readonly console: number; readonly store: number; readonly replay: number; readonly art: number; readonly glyph: number };

/** A tag's value (`page:newRun` → "newRun"), or undefined. */
export const tagValue = (tags: readonly string[], name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);

export function installHooks<G extends GameShape>(store: Store<G>, clock: TestClock, ready: () => Promise<void>, audio: { probe(): AudioProbe } | null = null): ShellHooks {
  const origError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    consoleErrors.push(args.map(String).join(" "));
    origError(...args);
  };
  window.addEventListener("error", (e) => consoleErrors.push(String(e.message)));
  window.addEventListener("unhandledrejection", (e) => consoleErrors.push(String(e.reason)));
  let since: ErrorMark = { console: 0, store: 0, replay: 0, art: 0, glyph: 0 };
  // The cues delivered since the last save was loaded, as the stage is given them (ShellHooks.cues).
  let cues: StageCueRecord[] = [];
  store.replayer.subscribe((d) => {
    // A whole game played through the hooks keeps the newest of them, not every cue of the run.
    if (cues.length >= 4000) cues = cues.slice(-2000);
    cues.push({ beats: d.beats, at: d.at, dur: d.dur, snap: d.snap, replay: d.replay });
  });
  const send = sendOf(store);
  const game = store.game;
  // Asked for as the hooks install, so that `ready()` waits for as little as it can.
  const checksCome = store.wantChecks();
  const checks = () => {
    if (store.checks === null) throw new Error("the game's frames and facts are on their way: wait for ready()");
    return store.checks;
  };

  const idle = (): boolean => {
    const s = store.getSnapshot().shell;
    return !s.busy && !s.inert && store.turning === null && !handMoving() && !numbersMoving() && !isUnderWay() && store.fx.active().length === 0;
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
  const openedLabels = store.getSnapshot().shell.settings.labels;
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
    ready: () => Promise.all([ready(), checksCome]).then(untilIdle),
    frames: () => checks().frames.scripted(store.pageVariantName()),
    loadSave: async (save) => {
      cues = [];
      since = { console: consoleErrors.length, store: store.errors.length, replay: store.replayer.errors.length, art: artErrors.length, glyph: glyphErrors.length };
      if (store.getSnapshot().shell.settings.motion !== openedMotion) store.setSettings({ motion: openedMotion });
      if (store.getSnapshot().shell.settings.labels !== openedLabels) store.setSettings({ labels: openedLabels });
      store.holding = false;
      if (save === null) store.toTitle();
      else store.loadFixture(save as G["state"]);
      store.settleNow();
      await untilIdle();
    },
    place: async (tags) => {
      store.openDeals(dealsDrawn(tags));
      const page = tagValue(tags, "page");
      if (page === "newRun") store.openNewRun();
      const drawer = tagValue(tags, "drawer");
      if (drawer !== undefined) store.openDrawer(drawer);
      // A frame of the run's introduction, drawn over the page as a new run opens it.
      if (tags.includes(INTRO_TAG)) store.openIntro(introScreenOf(tags));
      // A frame drawn with Names on (page.ts NAMES_TAG), for this frame alone.
      const names = tagValue(tags, NAMES_TAG);
      if (names !== undefined) {
        if (names !== "on") throw new Error(`${NAMES_TAG}:${names}: the tag is ${NAMES_TAG}:on`);
        store.setSettings({ labels: true });
      }
      const level = tagValue(tags, MOTION_TAG);
      if (level !== undefined) {
        const setting = SETTING_OF[level];
        if (setting === undefined) throw new Error(`${MOTION_TAG}:${level}: the levels are ${Object.keys(SETTING_OF).join(", ")}`);
        store.setSettings({ motion: setting });
      }
      checks().frames.place(tags, send);
      await untilIdle();
      // A step held at its moment of action: what plays is left playing, held where the blow lands.
      const moment = tagValue(tags, MOMENT_TAG);
      if (moment !== undefined) await holdMoment(moment);
    },
    settled: async () => {
      await document.fonts.ready;
      // A fight's stage is made a moment after the page, or once what the fight waits for is here (app/waiting.ts, for
      // seconds on a slow line): wait for it to say it draws, then for its drawings (`StageApi.ready`).
      // One the page draws itself (stage/fallback.tsx) has none to say so: until 2026-12-25 every fight opened with
      // `?nowebgl` was waited for to the end of this, 25 s.
      // On any other page that has a stage, one whose pictures are still on their way says so in its place (`data-stage="coming"`).
      const comes = () => document.querySelector('[data-stage="coming"]') !== null || (pageKind() === "fight" && store.stageApi === null && document.querySelector("[data-region=stage], [data-loading-page]") !== null && document.querySelector('[data-stage="fallback"]') === null);
      for (let i = 0; i < 2500 && comes(); i++) await sleep(10);
      for (let i = 0; i < 500 && ![...document.images].every((im) => im.complete); i++) await sleep(10);
      await store.stageApi?.ready();
      await frame();
    },
    facts: (): GamePageFacts => {
      const { facts } = checks();
      const kind = pageKind();
      const obs = store.obs();
      // A fight's budget is the owner's, from the targets, never the game's. A drawer open over a page is read by its
      // own rules, not the page's (the first game's live checks did the same): none.
      const drawer = store.getSnapshot().shell.drawer !== null;
      const budget = drawer || !isPageKind(kind) || kind === "fight" ? null : (facts.budgets[kind] ?? null);
      const shell = store.getSnapshot().shell;
      const intro = shell.intro ? (store.intro ?? undefined) : undefined;
      const staging = obs === null || kind !== "fight" ? null : (facts.staging?.(obs) ?? null);
      const figures = obs === null || kind !== "fight" ? undefined : facts.figures?.(obs);
      // The act's map, on the run page of a run travelled on one and under a drawer open over any page (a map opened over
      // a fight): what the run view draws, from the one place it reads.
      const snap = store.getSnapshot();
      const layer = (kind === "run" || drawer) && snap.shell.screen === "game" && snap.model !== null ? game.views.layer(snap.model) : null;
      const map = layer?.map;
      // What lies ahead on the lead board, on the run page alone, where the run view draws it.
      const ahead = kind === "run" && !drawer ? layer?.ahead : undefined;
      // The scenes the run plays now, on whatever page of the run the step left.
      const scenes = obs === null || snap.shell.screen !== "game" ? [] : (facts.scenes?.(obs) ?? []);
      // Where each card is, on a fight, as the state holds it: what a module stands on its board is held to be drawn there.
      const where = obs === null || kind !== "fight" ? undefined : facts.where?.(obs);
      return { budget, ...(facts.clockWords === undefined ? {} : { clockWords: facts.clockWords }), reach: facts.reach, truth: obs === null ? {} : facts.truth(obs), ...(intro === undefined ? {} : { intro: introFacts(intro, shell.introAt, game.art) }), ...(staging === null ? {} : { staging }), ...(figures === undefined ? {} : { figures }), ...(map === undefined ? {} : { map }), ...(ahead === undefined ? {} : { ahead }), ...(scenes.length === 0 ? {} : { scenes }), ...(where === undefined ? {} : { where }) };
    },
    legal: () => store.getSnapshot().legal.map((l) => ({ key: l.key as string, name: store.nameOf(l.key) })),
    // The shared look's answers are the shell's to make (ui/sort.ts), any order of its cards; the rest the game's.
    gesture: (key) => gestureFor(game, key, store.getSnapshot().legal, store.obs()),
    ahead: () => {
      const session = store.currentSession();
      if (session === null) return [];
      const shell = store.getSnapshot().shell;
      return session.ahead().map((a) => {
        // The page it leads to, as the game routes a model of that moment.
        const model = game.slice.model({ obs: a.after, shown: a.after, view: a.view, legal: a.legal, local: game.slice.init(), shell, profile: game.engine.profiles.fresh });
        return { key: a.key as string, page: pageKindOf(shell, game.views.route(model, shell)), state: stateHash(a.after), commits: a.commits, options: a.legal.length };
      });
    },
    here: () => {
      // The page's, not the run's: the way back shows an earlier moment and leaves the run where it stands.
      const { obs } = store.getSnapshot();
      return obs === null ? null : stateHash(obs);
    },
    observation: () => store.obs(),
    revision: () => store.getSnapshot().shell.revision,
    act,
    idle,
    pressable: (p) => {
      const at = performance.now();
      if (p === undefined) return !isGuarding(at) && (store.settling === null || allSettled(store.settling, document, at));
      return !isGuarded({ ...p, at }) && (store.settling === null || wouldTake(store.settling, document.elementFromPoint(p.x, p.y), at));
    },
    holding: (to) => {
      const s = drags.get();
      if (s === null) return to;
      const [o, u] = [designPoint(0, 0), designPoint(1, 0)], p = pointerFor(s, designPoint(to.x, to.y)), k = 1 / (u.x - o.x);
      return { x: (p.x - o.x) * k, y: (p.y - o.y) * k };
    },
    settle: async () => {
      store.settleNow();
      await untilIdle();
    },
    setSpeed: (speed) => store.setSettings({ speed }),
    clock: {
      freeze: () => clock.freeze(),
      advance: async (ms) => {
        clock.advance(ms);
        store.lapse();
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
    press: async (key) => {
      if (!clock.frozen()) return { ok: false, reason: "the page's clock is not held (open it with &frozen=1)" };
      await untilIdle();
      clock.advance(HISTORY_MS);
      await frame();
      store.holding = true;
      const refused = store.press(key);
      return refused === null ? { ok: true } : { ok: false, reason: refused };
    },
    stage: () => store.stageApi?.probe() ?? null,
    cues: () => cues,
    audio: () => audio?.probe() ?? null,
    game: game.hooks?.({ send, model: () => (store.getSnapshot().shell.screen === "game" ? store.getSnapshot().model : null), obs: () => store.obs() }) ?? {},
  };
  (window as unknown as { __yard: ShellHooks }).__yard = hooks;
  return hooks;
}
