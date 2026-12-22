// The title page as markup, for the title that stands before the script (early.ts): the game's own title, drawn by the
// shell's own `Page` at a box's size for a browser that keeps what `Kept` says, with every picture still on its way (its
// drawing stands in for it: art/use-coming.ts), and over it the ways to the rules and to the plan of a run that App.tsx
// stands on it. Loaded in Node beside the game's client by the build (node/early.ts).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Painted } from "../art/coming.ts";
import { asIfNoneCame, asking } from "../art/coming.ts";
import type { DesignBox, GameClient, GameShape } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { Past, PastRun } from "../session/past.ts";
import { NO_PAST } from "../session/past.ts";
import { memoryStore, writePast } from "../session/save.ts";
import { BrowserClock } from "../stage/clock.ts";
import { createReplayer } from "../stage/timeline.ts";
import { skinCss } from "../theme/css.ts";
import { PageRules } from "../ui/RunBar.tsx";
import { Page } from "./App.tsx";
import { BoxContext } from "./box.ts";
import { PartsContext, StoreContext } from "./context.tsx";
import type { Kept } from "./early.ts";
import { Store } from "./store.ts";
import { Moving, SKIN_INKS } from "./waiting.ts";

type Game = GameClient<GameShape>;

const LOST: PastRun = { won: false, difficulty: "regular", at: null, where: null, by: null };
const WINS = { now: 2, best: 3, wins: 9, runs: 12 } as const;

/** The runs a browser remembers that finished this many, with a line to say of its wins or none. Neither is shown (theme/css.ts `EARLY_CSS`): they hold their place. */
const pastOf = (kept: Kept): Past => ({ streaks: { ...NO_PAST.streaks, ...(kept.streak ? { regular: WINS } : {}) }, last: Array.from({ length: kept.runs }, () => LOST) });

/** The game's title in a browser that keeps this, drawn at any box. `planned`: the build has the page a run is planned from. */
export function titleOf(game: Game, kept: Kept, planned = false): (box: DesignBox) => string {
  const storage = memoryStore();
  const clock = new BrowserClock();
  clock.freeze();
  const open = () => new Store<GameShape>({ game, clock, storage, strict: false, randomSeed: () => 1, replayer: createReplayer, uncounted: true, planned });
  if (kept.save) open().send({ kind: "newRun", difficulty: "regular", variant: null });
  if (kept.runs > 0 || kept.streak) writePast(storage, game.ns, pastOf(kept));
  storage.removeItem(storageKey(game.ns, KEY.device));
  if (kept.device !== null) storage.setItem(storageKey(game.ns, KEY.device), JSON.stringify(game.slice.device!.titles![kept.device]!.as));
  const store = open();
  const saved = store.getSnapshot().shell.save.kind;
  if (saved !== (kept.save ? "ok" : "none")) throw new Error(`${game.id}'s title says its save is ${saved}`);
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

/** What a title shows that no drawing should stand in for: its pictures by address, each with the widest it is drawn, and its scenes painted in code by name. */
export type Shown = { readonly pictures: ReadonlyMap<string, number>; readonly paintings: ReadonlyMap<string, () => Painted> };
export function shownOn(game: Game, boxes: readonly DesignBox[]): Shown {
  const pictures = new Map<string, number>();
  const paintings = new Map<string, () => Painted>();
  const title = titleOf(game, { save: false, runs: 0, streak: false, device: null });
  asking({ picture: (url, across) => pictures.set(url, Math.max(across, pictures.get(url) ?? 0)), painting: (name, paint) => paintings.set(name, paint) }, () => boxes.forEach(title));
  return { pictures, paintings };
}
export { keepStills } from "../art/coming.ts";

/** The look a title is drawn in: the first skin's name and its whole stylesheet. */
export const lookOf = (game: Game): { readonly skin: string; readonly css: string } => ({ skin: game.skin.skins[0].id, css: skinCss(game.skin.skins[0]) });

/** What says the game is on its way, at the title's foot. */
export const busyLine = (title: string): string =>
  renderToStaticMarkup(createElement("div", { role: "status", "aria-label": `${title} is loading`, style: { position: "fixed", left: 0, right: 0, bottom: 14, display: "flex", justifyContent: "center", pointerEvents: "none", color: SKIN_INKS.paper } }, createElement(Moving, { hot: SKIN_INKS.hot })));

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
