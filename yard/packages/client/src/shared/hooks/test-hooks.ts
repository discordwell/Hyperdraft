// The test hooks (SPEC §14.2): `window.__yard`, installed when the URL has
// ?hooks=1. A UI-driving bot clicks the DOM's data attributes; a setup step
// uses this object. Every hook returns public data only: no hook hands out the
// GameState or the presented View, because both hold the true draw order.

import type { CardUid, Observation } from "@yard/core";
import type { Store } from "../app/store.ts";
import type { BrowserClock } from "../timeline/clock.ts";
import type { Speed } from "../timeline/durations.ts";
import { legalOf } from "../app/legal.ts";
import { assetErrors } from "../assets/resolve.ts";
import type { FixtureSpec } from "./fixtures.ts";
import { cellarSession, exampleSession, firstTurnSession, referenceSession } from "./fixtures.ts";
import { cueRow } from "./cue-rows.ts";
import type { GallerySize } from "./gallery.tsx";
import { mountGallery } from "./gallery.tsx";
import { mountSymbolSheet } from "./symbol-sheet.tsx";

type Rect = { x: number; y: number; w: number; h: number };

export interface YardHooks {
  readonly version: 1;
  ready(): Promise<void>;
  load(spec: FixtureSpec, opts?: { readonly save?: boolean }): Promise<void>;
  driveTo(view: "board" | "reward" | "fence" | "study" | "over", maxSteps?: number): Promise<boolean>;
  observation(): Observation;
  legal(): readonly { readonly key: string; readonly name: string }[];
  act(key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }>;
  stage(uids: readonly number[], optionalFirst?: boolean): void;
  staged(): { readonly spend: readonly number[]; readonly optionalFirst: boolean };
  select(uid: number | null): void;
  idle(): boolean;
  settle(): Promise<void>;
  setSpeed(speed: Speed): void;
  readonly clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };
  layout(): Record<string, Rect>;
  foldOk(): boolean;
  log(): readonly string[];
  errors(): readonly string[];
  /** How many times each SPEC §8.5 row has played since the hooks installed, counting only cues shown in motion (not skipped or at Instant). */
  cues(): Readonly<Record<string, number>>;
  /** Draws every card, plain and upgraded, at each size over the page, for measuring faces (gallery.tsx). */
  gallery(sizes: readonly GallerySize[], leadSizes?: readonly GallerySize[]): Promise<void>;
  /** Draws the combat screen's symbols as one sheet over the page at the screen's scale `u` (symbol-sheet.tsx); returns each symbol's drawing. */
  symbols(u?: number): ReturnType<typeof mountSymbolSheet>;
}

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Console errors and uncaught errors, captured from the moment the hooks install. */
export const consoleErrors: string[] = [];

export function installHooks(store: Store, clock: BrowserClock, ready: Promise<void>): YardHooks {
  const origError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    consoleErrors.push(args.map(String).join(" "));
    origError(...args);
  };
  window.addEventListener("error", (e) => consoleErrors.push(String(e.message)));
  window.addEventListener("unhandledrejection", (e) => consoleErrors.push(String(e.reason)));
  const shownCues: Record<string, number> = {};
  store.timeline.subscribe((d) => {
    if (d.snap || d.cue.t !== "event") return;
    const row = cueRow(d.cue.event, d.cue.within);
    shownCues[row] = (shownCues[row] ?? 0) + 1;
  });

  const idle = (): boolean => {
    const s = store.getSnapshot();
    return !s.busy && !s.inert;
  };
  const untilIdle = async (): Promise<void> => {
    for (let i = 0; i < 2000 && !idle(); i++) await sleep(10);
    await frame();
  };
  const obs = (): Observation => {
    const o = store.getSnapshot().obs;
    if (o === null) throw new Error("no session");
    return o;
  };
  const act = async (key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }> => {
    await untilIdle();
    const r = store.press(key);
    if (r !== null) return { ok: false, reason: r };
    await untilIdle();
    return { ok: true };
  };

  /** SPEC §14.2's simple policy: first playable card, the largest spend, the first reward, the first lead; leave the Fence and Study at once. */
  const choose = (o: Observation, target: string): string | null => {
    const s = o.screen;
    if (s.view === "encounter") {
      if (s.pending !== null) return o.legal[0]?.key ?? null;
      const plays = legalOf(o, "play");
      const played = s.plays?.played ?? 0;
      if (plays.length > 0 && s.hand.length > 2 && played < 10) return plays[0]!.key;
      const ends = legalOf(o, "endTurn");
      const most = Math.max(...ends.map((l) => l.action.spend.length));
      return ends.find((l) => l.action.spend.length === most && !l.action.optionalFirst)?.key ?? ends[0]?.key ?? null;
    }
    if (s.view === "board") {
      const off = legalOf(o, "offDuty").find((l) => l.action.what === target);
      return off?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "walkBeat")[0]?.key ?? o.legal[0]?.key ?? null;
    }
    if (s.view === "reward") return legalOf(o, "takeCard")[0]?.key ?? legalOf(o, "takeRelic")[0]?.key ?? o.legal[0]?.key ?? null;
    if (s.view === "fence") return legalOf(o, "leaveFence")[0]?.key ?? null;
    if (s.view === "study") return legalOf(o, "finishStudy")[0]?.key ?? null;
    return null;
  };

  const hooks: YardHooks = {
    version: 1,
    ready: () => ready.then(untilIdle),
    load: async (spec, opts = {}) => {
      if ("newRun" in spec) store.newRun(spec.newRun.difficulty, { seed: spec.newRun.seed, mode: opts.save === true ? "run" : "fixture", ...(spec.newRun.coldOpen === undefined ? {} : { coldOpen: spec.newRun.coldOpen }) });
      else if ("cellar" in spec) store.load(cellarSession(store.pageGame, spec.cellar));
      else if ("firstTurn" in spec) store.load(firstTurnSession(store.pageGame, spec.firstTurn));
      else if ("reference" in spec) store.load(referenceSession(spec.reference));
      else store.load(exampleSession(store.pageGame, spec.example, spec.at, spec.order));
      await untilIdle();
    },
    driveTo: async (view, maxSteps = 2000) => {
      for (let i = 0; i < maxSteps; i++) {
        await untilIdle();
        const o = obs();
        if (o.screen.view === view) return true;
        if (store.getSnapshot().screen === "room9") store.dismissRoom9();
        const key = choose(o, view);
        if (key === null) return false;
        const r = await act(key);
        if (!r.ok) return false;
      }
      return false;
    },
    observation: obs,
    legal: () => obs().legal.map((l) => ({ key: l.key, name: store.nameOf(l.key) })),
    act,
    stage: (uids, optionalFirst = false) => store.setStaging(uids as readonly CardUid[], optionalFirst),
    staged: () => store.getSnapshot().staging,
    select: (uid) => store.select(uid as CardUid | null),
    idle,
    settle: async () => {
      store.timeline.finish();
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
      for (const el of document.querySelectorAll<HTMLElement>("[data-region]")) {
        const r = el.getBoundingClientRect();
        out[el.dataset["region"]!] = { x: r.x, y: r.y, w: r.width, h: r.height };
      }
      return out;
    },
    foldOk: () => store.timeline.lastFoldOk,
    log: () => store.getSnapshot().journal.flatMap((j) => j.lines),
    errors: () => [...consoleErrors, ...store.errors, ...store.timeline.errors, ...assetErrors],
    cues: () => ({ ...shownCues }),
    gallery: (sizes, leadSizes) => mountGallery(store, sizes, leadSizes),
    symbols: (u) => mountSymbolSheet(u),
  };
  (window as unknown as { __yard: YardHooks }).__yard = hooks;
  return hooks;
}
