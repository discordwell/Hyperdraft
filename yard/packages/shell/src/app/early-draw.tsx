// The title, and a game's own new-run page, as markup, for those that stand before the script (early.ts): the game's own, drawn by the
// shell's own `Page` at a box's size for a browser that keeps what `Kept` or `Asked` says, with every picture still on its
// way (its small copy or its drawing stands in for it: art/use-coming.ts), and over them the ways to the rules and to the
// plan of a run that App.tsx stands on both. Loaded in Node beside the game's client by the build (node/early.ts).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Painted } from "../art/coming.ts";
import { asIfNoneCame, asking } from "../art/coming.ts";
import type { DesignBox, Difficulty, GameClient, GameShape } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { Past, PastRun } from "../session/past.ts";
import { NO_PAST } from "../session/past.ts";
import { RunLogBox } from "../session/runlog.ts";
import type { KeyValueStore } from "../session/save.ts";
import { memoryStore, writeLast, writePast } from "../session/save.ts";
import { BrowserClock } from "../stage/clock.ts";
import { createReplayer } from "../stage/timeline.ts";
import { skinCss } from "../theme/css.ts";
import { PageRules } from "../ui/RunBar.tsx";
import { ASK_WORDS, Page } from "./App.tsx";
import { BoxContext } from "./box.ts";
import { PartsContext, StoreContext } from "./context.tsx";
import type { Asked, Kept } from "./early.ts";
import { Store } from "./store.ts";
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
            createElement(BoxContext.Provider, { value: box }, createElement("div", { style: { position: "absolute", inset: 0 } }, createElement(Page, { box }), createElement(PageRules, { plan: true }))),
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

/** The page of a phone held upright (app/Upright.tsx) in a browser that keeps nothing, for a game whose scene there is the same in any window (game.ts `cover`); null for any other. */
export function uprightOf(game: Game): string | null {
  const { cover } = game;
  if (cover === undefined || !("scene" in cover) || cover.early !== true) return null;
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
