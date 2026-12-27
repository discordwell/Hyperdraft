// The title, and a game's own new-run page, as markup, for those that stand before the script (early.ts): the game's own, drawn by the
// shell's own `Page` at a box's size for a browser that keeps what `Kept` or `Asked` says, with every picture still on its
// way (its small copy or its drawing stands in for it: art/use-coming.ts), and over them the ways to the rules and to the
// plan of a run that App.tsx stands on both. Loaded in Node beside the game's client by the build (node/early.ts).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Painted } from "../art/coming.ts";
import { asIfNoneCame, asking } from "../art/coming.ts";
import { heldAs } from "../art/held.ts";
import type { DesignBox, Difficulty, GameClient, GameShape, Settings, Size } from "../game.ts";
import { DEFAULT_SETTINGS, KEY, introScreens, storageKey } from "../game.ts";
import type { Past, PastRun } from "../session/past.ts";
import { NO_PAST } from "../session/past.ts";
import { RunLogBox } from "../session/runlog.ts";
import type { KeyValueStore } from "../session/save.ts";
import { memoryStore, writeLast, writePast, writeSettings } from "../session/save.ts";
import { BrowserClock } from "../stage/clock.ts";
import { levelOf } from "../stage/level.ts";
import { createReplayer } from "../stage/timeline.ts";
import { skinCss } from "../theme/css.ts";
import { FrameLine, FramePage, SCENE_IN_MS } from "../ui/Frame.tsx";
import { PageRules } from "../ui/RunBar.tsx";
import { SoundLayer } from "../ui/Sound.tsx";
import { asIfPlaced } from "../ui/scene-place.ts";
import { ASK_WORDS, Page } from "./App.tsx";
import { BoxContext } from "./box.ts";
import { PartsContext, StoreContext } from "./context.tsx";
import type { Asked, Kept } from "./early.ts";
import { IntroPanel } from "./Intro.tsx";
import { Store } from "./store.ts";
import { standing, turnOf } from "./turn.ts";
import { Upright } from "./Upright.tsx";
import { Moving, SKIN_INKS } from "./waiting.ts";

type Game = GameClient<GameShape>;

const LOST: PastRun = { won: false, difficulty: "regular", at: null, where: null, by: null };
const WINS = { now: 2, best: 3, wins: 9, runs: 12 } as const;

/** The runs a browser remembers that finished this many, with a line to say of its wins on one difficulty or none. Neither is shown (node/early.ts `EARLY_CSS`): they hold their place. */
const pastOf = (runs: number, streak: Difficulty | null): Past => ({ streaks: { ...NO_PAST.streaks, ...(streak === null ? {} : { [streak]: WINS }) }, last: Array.from({ length: runs }, () => LOST) });

/** The run log of a page that records and has recorded nothing yet, for the page that says so (`Store.recordNotice`). */
const recordsRuns = (game: Game, storage: KeyValueStore): RunLogBox =>
  new RunLogBox({ ns: game.ns, storage, url: "runlog", transport: null, commit: null, now: () => 0, randomId: () => "0", enabled: true });

/** The store `before` makes. `planned`: the build has the page a run is planned from. */
function storeOf(game: Game, planned: boolean, records: boolean, before: (storage: KeyValueStore, open: () => Store<GameShape>) => Store<GameShape>): Store<GameShape> {
  const storage = memoryStore();
  const clock = new BrowserClock();
  clock.freeze();
  const runlog = records ? recordsRuns(game, storage) : null;
  return before(storage, () => new Store<GameShape>({ game, clock, storage, runlog, strict: false, randomSeed: () => 1, replayer: createReplayer, uncounted: true, planned }));
}

/** A page of the store `before` makes, drawn at any box. */
function drawnBy(...by: Parameters<typeof storeOf>): (box: DesignBox) => string {
  const store = storeOf(...by);
  return (box) =>
    asIfNoneCame(() =>
      renderToStaticMarkup(
        createElement(
          StoreContext.Provider,
          { value: store },
          createElement(
            PartsContext.Provider,
            { value: { Stage: null } },
            createElement(BoxContext.Provider, { value: box }, createElement("div", { style: { position: "absolute", inset: 0 } }, createElement(Page, { box }), createElement(PageRules, { plan: true }), createElement(SoundLayer, { box }))),
          ),
        ),
      ),
    );
}

/** Has a run saved, left at its start. */
const save = (open: () => Store<GameShape>): void => void open().send({ kind: "newRun", difficulty: "regular", variant: null });

/** The run saved is won. A title is told that and no more of it, so its state may be any. */
function win(storage: KeyValueStore, game: Game): void {
  const slot = storageKey(game.ns, KEY.save);
  storage.setItem(slot, JSON.stringify({ ...(JSON.parse(storage.getItem(slot)!) as object), won: true }));
}

/** The game's title in a browser that keeps this. */
export function titleOf(game: Game, kept: Kept, planned = false, records = false): (box: DesignBox) => string {
  return drawnBy(game, planned, records, (storage, open) => {
    if (kept.save !== false) save(open);
    if (kept.save === "won") win(storage, game);
    if (kept.runs > 0 || kept.streak) writePast(storage, game.ns, pastOf(kept.runs, kept.streak ? "regular" : null));
    storage.removeItem(storageKey(game.ns, KEY.device));
    if (kept.device !== null) storage.setItem(storageKey(game.ns, KEY.device), JSON.stringify(game.slice.device!.titles![kept.device]!.as));
    const store = open();
    const { save: slot } = store.getSnapshot().shell;
    const saved = slot.kind === "none" ? false : slot.kind === "ok" ? (slot.won ? "won" : true) : null;
    if (saved !== kept.save) throw new Error(`${game.id}'s title says its save is ${slot.kind}${slot.kind === "ok" && slot.won ? ", won" : ""}`);
    return store;
  });
}

/** The game's new-run page as such a browser opens it. */
export function newRunOf(game: Game, asked: Asked, planned = false): (box: DesignBox) => string {
  const difficulty: Difficulty = asked.hard ? "hard" : "regular";
  return drawnBy(game, planned, asked.notice, (storage, open) => {
    if (asked.save) save(open);
    if (asked.streak) writePast(storage, game.ns, pastOf(1, difficulty));
    writeLast(storage, game.ns, difficulty);
    const store = open();
    store.openNewRun();
    if (store.lastDifficulty !== difficulty || (store.givesUp() !== null) !== asked.save) throw new Error(`${game.id}'s new-run page is not the one asked for: ${JSON.stringify(asked)}`);
    return store;
  });
}

/** What of a player's settings a page of the story is drawn by. */
export type StoryAs = Pick<Settings, "text"> & { readonly still: boolean };
/**
 * A page of the opening story, by its screen, for a box: its markup with its own pictures all here and no other's, `place` given
 * to a picture drawn at the size its place comes out at (ui/scene-place.ts), and a file that a drawing holds named by `held`.
 */
export type StoryDrawn = {
  readonly screens: number;
  /** Drawn in the game's window. */
  readonly framed: boolean;
  /** The kind of page the run opens on under it, and the turn to it from the title. */
  readonly kind: string;
  readonly turn: ReturnType<typeof turnOf>;
  readonly comesMs: number;
  readonly page: (at: number, box: DesignBox, place: Size, held: (url: string) => string) => string;
};

/**
 * The story a newcomer's run opens with, as IntroPanel draws it over the run's first page, or why it is not drawn before the
 * script. Under it there is the run's page, which is made of chance: only a story that covers all of it can stand there alone.
 */
export function storyOf(game: Game, as: StoryAs, by: { readonly seed: number; readonly difficulty: Difficulty }): StoryDrawn | string | null {
  if (game.words.intro === undefined) return null;
  const storage = memoryStore(), clock = new BrowserClock();
  clock.freeze();
  writeSettings(storage, game.ns, { ...DEFAULT_SETTINGS, text: as.text, motion: as.still ? "reduced" : DEFAULT_SETTINGS.motion });
  const store = new Store<GameShape>({ game, clock, storage, runlog: null, strict: false, randomSeed: () => by.seed, replayer: createReplayer, uncounted: true, planned: false });
  const title = standing(game.views, store.getSnapshot());
  store.newRun(by.difficulty);
  const intro = store.introduced;
  if (intro === null) return "its new run opens with no story";
  if (intro.draw === undefined && game.frame === undefined) return "its pages are laid out by what their lines measure";
  const snap = store.getSnapshot(), level = levelOf(snap.shell.settings.motion);
  const page: StoryDrawn["page"] = (at, box, place, held) => {
    store.openIntro(at);
    const frame = game.frame === undefined ? null : { rect: game.frame.window(box), radius: game.frame.radius };
    const { size } = box;
    if (intro.draw === undefined && (frame!.rect.x > 0 || frame!.rect.y > 0 || frame!.rect.x + frame!.rect.w < size.w || frame!.rect.y + frame!.rect.h < size.h)) throw new Error("the run's own page stands round it");
    const { introAt } = store.getSnapshot().shell;
    const draw = () =>
      renderToStaticMarkup(
        createElement(
          StoreContext.Provider,
          { value: store },
          createElement(
            PartsContext.Provider,
            { value: { Stage: null } },
            createElement(
              BoxContext.Provider,
              { value: box },
              frame === null ? null : createElement(FramePage, { at: frame }),
              frame === null ? null : createElement(FrameLine, { at: frame }),
              createElement("div", { style: { position: "absolute", inset: 0 } }, createElement(IntroPanel, { intro, at: introAt, box, level, frame, onGo: () => {}, onSkip: () => {} })),
              createElement(SoundLayer, { box }),
            ),
          ),
        ),
      );
    // Its own pictures are here when it stands, and are drawn so: every one its markup has, for one whose small copy the
    // game brings itself is told of by nothing else (2026-12-25: such a page stood without its picture).
    return heldAs(held, () => asIfPlaced(place, () => asIfNoneCame(draw, new Set([...asIfNoneCame(draw).matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)].map(([, src]) => src!.replace(/&amp;/g, "&"))))));
  };
  return { screens: introScreens(intro).length, framed: intro.draw === undefined, kind: game.views.route(snap.model, snap.shell).view, turn: turnOf(game, title, standing(game.views, snap), snap.shell.settings.speed), comesMs: SCENE_IN_MS[level], page };
}

/** The page of a phone held upright (app/Upright.tsx) in a browser that keeps nothing; null for a game with no picture there, or whose scene rules alone do not lay (game.ts `cover`). */
export function uprightOf(game: Game): string | null {
  const { cover } = game;
  if (cover === undefined || ("scene" in cover && cover.early !== true)) return null;
  const store = storeOf(game, false, false, (_, open) => open());
  return asIfNoneCame(() => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Upright, { words: ASK_WORDS.turn, turn: true }))));
}

/** What the two pages show that no drawing should stand in for: their pictures by address, each with the widest it is drawn, and their scenes painted in code by name. */
export type Shown = { readonly pictures: ReadonlyMap<string, number>; readonly paintings: ReadonlyMap<string, () => Painted> };
export function shownOn(pages: readonly ((box: DesignBox) => string)[], boxes: readonly DesignBox[]): Shown {
  const pictures = new Map<string, number>();
  const paintings = new Map<string, () => Painted>();
  asking({ picture: (url, across) => pictures.set(url, Math.max(across, pictures.get(url) ?? 0)), painting: (name, paint) => paintings.set(name, paint) }, () => pages.forEach((page) => boxes.forEach(page)));
  return { pictures, paintings };
}
export { keepStills } from "../art/coming.ts";

/** The look a title is drawn in: the first skin's name and its whole stylesheet. */
export const lookOf = (game: Game): { readonly skin: string; readonly css: string } => ({ skin: game.skin.skins[0].id, css: skinCss(game.skin.skins[0]) });

/** What says the game is on its way, on the window's lower edge: higher up it ran through the last sentence of a title on a phone (2026-12-24). */
export const busyLine = (title: string): string =>
  renderToStaticMarkup(createElement("div", { role: "status", "aria-label": `${title} is loading`, style: { position: "fixed", left: 0, right: 0, bottom: 0, display: "flex", justifyContent: "center", pointerEvents: "none", color: SKIN_INKS.paper } }, createElement(Moving, { hot: SKIN_INKS.hot })));

/** A face the skin brings of its own: a file's, or one of the device's with measures of its own. */
export type Face = { readonly family: string; readonly source: string; readonly descriptors: Readonly<Record<string, string>> };

/** The faces the skin's `load` hands to the page (game.ts `FontSet`). */
export async function facesOf(game: Game): Promise<readonly Face[]> {
  const faces: Face[] = [];
  const global = globalThis as { FontFace?: unknown };
  const had = global.FontFace;
  global.FontFace = class {
    constructor(family: string, source: string, descriptors: Readonly<Record<string, string>> = {}) {
      faces.push({ family, source, descriptors });
    }
    load = () => Promise.resolve(this);
  };
  const fonts = { add: () => {}, load: () => Promise.resolve([]), ready: Promise.resolve() };
  try {
    await game.skin.skins[0].fonts.load(fonts as unknown as FontFaceSet);
  } finally {
    global.FontFace = had;
  }
  return faces;
}
