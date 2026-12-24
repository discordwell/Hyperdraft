// The test hooks (SPEC §14.2): `window.__yard`, installed when the URL has
// ?hooks=1. A UI-driving bot clicks the DOM's data attributes; a setup step
// uses this object. Every hook returns public data only: no hook hands out the
// GameState or the presented View, because both hold the true draw order.

import type { CityDistrict } from "@yard/content-noir";
import type { CardUid, GameState, Observation } from "@yard/core";
import { gameForRun } from "@yard/core";
import type { ActCard, Store } from "../app/store.ts";
import type { CutsceneId, SeamPhase } from "../app/seam.ts";
import type { BrowserClock } from "../timeline/clock.ts";
import type { TextSize } from "../theme/text.ts";
import type { Speed } from "../timeline/durations.ts";
import { legalOf } from "../app/legal.ts";
import { BETWEEN, FIGHT } from "../app/parts.ts";
import { artBase, artManifest, artStatus, assetErrors } from "../assets/resolve.ts";
import { fileAt } from "../assets/carried.ts";
import { aim } from "../ui/aim.ts";
import type { FixtureSpec } from "./fixtures.ts";
import { cellarSession, endingSession, exampleSession, firstTurnSession, referenceSession, saveSession, seamSession } from "./fixtures.ts";
import { cueRow } from "./cue-rows.ts";
import type { GallerySize } from "./gallery.tsx";
import { mountGallery } from "./gallery.tsx";
import { mountSymbolSheet } from "./symbol-sheet.tsx";
import type { RaritySheetSize } from "./rarity-sheet.tsx";
import { mountRaritySheet } from "./rarity-sheet.tsx";
import { mountPicture } from "./picture-sheet.tsx";
import { browserStore, envelopeOf, writeSave } from "../session/save.ts";
import { NEW_CLIENT_PROFILE } from "../session/profile.ts";
import type { CheckOpts, CheckReport } from "./checks.ts";
import type { WordCount } from "./words.ts";
import { countWords } from "./words.ts";
import { parseSpendPayload } from "@yard/core";

type Rect = { x: number; y: number; w: number; h: number };

export interface YardHooks {
  readonly version: 1;
  ready(): Promise<void>;
  load(spec: FixtureSpec, opts?: { readonly save?: boolean }): Promise<void>;
  /** Opens a save (a frame's, loops/README.md) as a fixture with every cue landed: what the graphics loop draws. */
  loadSave(save: GameState, opts?: { readonly save?: boolean; /** What a player continuing it has been shown before. */ readonly taught?: readonly string[] }): Promise<void>;
  /**
   * Opens the place a frame's tags name on the save loaded (office-and-city.md §1.1; loops/frames.ts `placeFrames`):
   * `screen:map`, `screen:district` with `district:<id>`, `screen:close`, `screen:file`, `screen:calendar`, `screen:card`,
   * `screen:prologue` with `prologue:<phase>`; and between acts (rule 186) `screen:cutscene` with `cutscene:<id>` and
   * `panel:<n>` (on a won run, `cutscene:ending`: the ending's pictures, story v2 K7), and `seam:<phase>` (`heal`,
   * `act`, `office`: the seam's beat on a later act's day 1, with `screen:file` its case file). Any other frame stays
   * where its save opened.
   */
  place(tags: readonly string[]): Promise<void>;
  /** Resolves once the fonts, the page's images and the stage's art have landed and the frame after them is drawn. */
  settled(): Promise<void>;
  /** The graphics loop's checks on what the page shows now (checks.ts), errors counted from the last loadSave. */
  check(opts?: CheckOpts): Promise<CheckReport>;
  /** The words the page shows now (words.ts). */
  words(): WordCount;
  /** Text against what is drawn behind it, read off the page's photograph (checks.ts textContrast). */
  contrast(png: string): Promise<readonly string[]>;
  driveTo(view: "board" | "reward" | "fence" | "study" | "over", maxSteps?: number): Promise<boolean>;
  observation(): Observation;
  legal(): readonly { readonly key: string; readonly name: string }[];
  act(key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }>;
  stage(uids: readonly number[], optionalFirst?: boolean): void;
  staged(): { readonly spend: readonly number[]; readonly optionalFirst: boolean };
  select(uid: number | null): void;
  /** Nothing plays, and everything on the page takes a press (shared/ui/aim.ts). */
  idle(): boolean;
  settle(): Promise<void>;
  setSpeed(speed: Speed): void;
  /** How large the words stand (Settings' TEXT). */
  setText(text: TextSize): void;
  readonly clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };
  layout(): Record<string, Rect>;
  foldOk(): boolean;
  log(): readonly string[];
  errors(): readonly string[];
  /** The paintings there are, each by its name and the address the page asks for it by, and the art's manifest as the page read it. */
  art(): { readonly real: Readonly<Record<string, string>>; readonly manifest: unknown };
  /** How many times each SPEC §8.5 row has played since the hooks installed, counting only cues shown in motion (not skipped or at Instant). */
  cues(): Readonly<Record<string, number>>;
  /** Draws every card, plain and upgraded, at each size over the page, for measuring faces (gallery.tsx). */
  gallery(sizes: readonly GallerySize[], leadSizes?: readonly GallerySize[]): Promise<void>;
  /** Draws a card of each rarity and type, plain, dimmed and upgraded, at one size the game uses (rarity-sheet.tsx). */
  raritySheet(size: RaritySheetSize, grey?: boolean): Promise<void>;
  /** Draws a painting with its set words `width` px wide over the page (picture-sheet.tsx, W11); null takes it away. */
  picture(key: string | null, width?: number): void;
  /** Draws the combat screen's symbols as one sheet over the page at the screen's scale `u` (symbol-sheet.tsx); returns each symbol's drawing. */
  symbols(u?: number): ReturnType<typeof mountSymbolSheet>;
  /** Shows the card between acts as `actStarted` would (null hides it): the graphics loop photographs it (R8). */
  actCard(card: ActCard | null): void;
  /** Shows a won run's ending picture `n` (past the last, the account): the graphics loop photographs each (R9). */
  ending(n: number): void;
  /** Shows a beat's wordless panel as `beatOpened` would (null hides it). */
  beatPanel(panel: string | null): void;
  /** Shows the seam between acts at a beat on the run loaded (rule 186; null ends it): the graphics loop photographs each. */
  seam(at: { readonly phase: SeamPhase; readonly panel?: number; readonly heal?: { readonly from: number; readonly to: number } } | null): void;
  /** Shows a cutscene the run has seen at picture `panel`, as the notebook plays it. */
  cutscene(id: CutsceneId, panel: number): void;
}

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Console errors and uncaught errors, captured from the moment the hooks install. */
export const consoleErrors: string[] = [];

/** Where each error list stood when the last save was loaded: the graphics loop's checks count a frame's own. */
export type ErrorMark = { readonly console: number; readonly store: number; readonly timeline: number; readonly asset: number };
let since: ErrorMark = { console: 0, store: 0, timeline: 0, asset: 0 };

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
      const most = Math.max(...ends.map((l) => parseSpendPayload(l.action.payload)!.spend.length));
      return ends.find((l) => parseSpendPayload(l.action.payload)!.spend.length === most && !parseSpendPayload(l.action.payload)!.optionalFirst)?.key ?? ends[0]?.key ?? null;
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
    // Every part of the game is here before a test goes on, so what it opens is drawn at once.
    ready: () => ready.then(() => Promise.all([FIGHT.load(), BETWEEN.load()])).then(untilIdle),
    load: async (spec, opts = {}) => {
      if ("newRun" in spec) {
        // The page's hooks are a boundary: a difficulty core does not know started a run whose HP read NaN (peek look).
        if (spec.newRun.difficulty !== "regular" && spec.newRun.difficulty !== "hard") throw new Error(`no difficulty "${String(spec.newRun.difficulty)}": regular or hard`);
        store.newRun(spec.newRun.difficulty, { seed: spec.newRun.seed, mode: opts.save === true ? "run" : "fixture", ...(spec.newRun.coldOpen === undefined ? {} : { coldOpen: spec.newRun.coldOpen }), ...(spec.newRun.tuning === undefined ? {} : { tuning: spec.newRun.tuning }) });
        // A loaded run starts at its case card: the opening (office-and-city.md §1.2) is a player's, not a test's. Esc
        // takes the freeze to the black line and the black line to the card (story v3 7.1).
        for (let i = 0; i < 3 && store.getSnapshot().prologue !== null; i++) store.advancePrologue(true);
      }
      else if ("cellar" in spec) store.load(cellarSession(store.pageGame, spec.cellar));
      else if ("firstTurn" in spec) store.load(firstTurnSession(store.pageGame, spec.firstTurn, spec));
      else if ("reference" in spec) store.load(referenceSession(spec.reference));
      else if ("seam" in spec) store.load(seamSession(store.pageGame, spec.seam.act, spec.seam.hp));
      else if ("ending" in spec) store.load(endingSession(store.pageGame, spec.ending.hp));
      else store.load(exampleSession(store.pageGame, spec.example, spec.at, spec.order));
      await untilIdle();
    },
    loadSave: async (save, opts = {}) => {
      since = { console: consoleErrors.length, store: store.errors.length, timeline: store.timeline.errors.length, asset: assetErrors.length };
      // With `save`, as a run the player continues: written to the slot and resumed, so a reload keeps it.
      const slot = opts.save === true ? browserStore() : null;
      if (slot !== null) {
        writeSave(slot, envelopeOf(gameForRun(store.pageGame, save.run), save, [], { ...NEW_CLIENT_PROFILE, taught: opts.taught ?? [] }, null));
        store.toTitle();
        if (!store.continueRun()) throw new Error("the save did not load");
      } else store.load(saveSession(store.pageGame, save));
      store.timeline.end();
      await untilIdle();
    },
    place: async (tags) => {
      const v = (name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);
      const screen = v("screen");
      // Rule 186: the seam's beats on a later act's day 1, drawn from its office.
      const seam = v("seam") as SeamPhase | undefined;
      if (seam !== undefined) {
        const run = store.getSnapshot().obs?.run;
        store.showSeam({ phase: seam, ...(seam === "heal" && run !== undefined ? { heal: { from: Math.floor(run.maxHp * 0.45), to: run.hp } } : {}) });
      }
      if (screen === "map" || screen === "close" || screen === "file" || screen === "walk") store.goHub({ at: screen });
      else if (screen === "district") store.goHub({ at: "district", district: (v("district") ?? "flats") as CityDistrict });
      else if (screen === "card") store.showCaseName();
      else if (screen === "calendar") {
        // The office's calendar opened large (Her Mark 4b, W13): the press a player makes on it.
        store.goHub({ at: "office" });
        await untilIdle();
        document.querySelector<HTMLElement>("[data-region=office] [data-thing=calendar]")?.click();
      }
      else if (screen === "cutscene") store.showCutscene((v("cutscene") ?? "1-closing") as CutsceneId, Number(v("panel") ?? 0));
      else if (screen === "prologue") {
        const p = v("prologue") ?? "freeze";
        store.showPrologue(p.startsWith("panel") ? { phase: "panel", panel: Number(p.slice(5)) } : p === "black" ? { phase: "black" } : p === "act" ? { phase: "act" } : { phase: "freeze" });
      }
      await untilIdle();
    },
    settled: async () => {
      await document.fonts.ready;
      // The fight screen's stage is made a moment after the screen: wait for the one drawing this session (or the
      // fallback without WebGL), then for its art.
      const stage = () => (globalThis as { __yardStage?: { session: number; ready(): Promise<void> } }).__yardStage;
      for (let i = 0; i < 500 && document.body.dataset["screen"] === "encounter" && document.querySelector("[data-stage=fallback]") === null && stage()?.session !== store.getSnapshot().session; i++) await sleep(10);
      for (let i = 0; i < 500 && ![...document.images].every((im) => im.complete); i++) await sleep(10);
      await stage()?.ready();
      await frame();
    },
    check: async (opts) => (await import("./checks.ts")).checkPage(store, since, opts),
    words: () => countWords(),
    contrast: async (png) => (await import("./checks.ts")).textContrast(png),
    driveTo: async (view, maxSteps = 2000) => {
      for (let i = 0; i < maxSteps; i++) {
        await untilIdle();
        store.toDayCase();
        await untilIdle();
        const o = obs();
        if (o.screen.view === view) return true;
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
    idle: () => idle() && aim.settled(document, performance.now()),
    settle: async () => {
      store.timeline.finish();
      await untilIdle();
    },
    setSpeed: (speed) => store.setSettings({ speed }),
    setText: (text) => store.setSettings({ text }),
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
    art: () => ({ real: Object.fromEntries(Object.entries(artStatus().real).map(([k, f]) => [k, fileAt(`${artBase()}${f}`)])), manifest: artManifest() }),
    cues: () => ({ ...shownCues }),
    gallery: (sizes, leadSizes) => mountGallery(store, sizes, leadSizes),
    symbols: (u) => mountSymbolSheet(u),
    raritySheet: (size, grey) => mountRaritySheet(store, size, grey),
    picture: (key, width) => mountPicture(store, key, width),
    actCard: (card) => store.showActCard(card),
    ending: (n) => store.showEnding(n),
    beatPanel: (panel) => store.showBeatPanel(panel === null ? null : { panel }),
    seam: (at) => store.showSeam(at),
    cutscene: (id, panel) => store.showCutscene(id, panel),
  };
  (window as unknown as { __yard: YardHooks }).__yard = hooks;
  return hooks;
}
