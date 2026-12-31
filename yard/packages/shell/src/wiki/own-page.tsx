// A game's wiki on a page of its own, `wiki/` beside the game: the same frame, dress and entries as in the game (frame/Root.tsx, "a client
// that is not on the shell"). It opens without the game, stands upright on a phone, and every place in it has an address. A game gives
// its skin, its dress and what draws a card and a picture there; node/wiki-page.ts builds the page.
//
// The page's base is the game's own address, so every file is asked for as the game asks.

import type { ReactNode } from "react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import type { Entries, Reached } from "../../../wiki/src/entries.ts";
import { readEntries } from "../../../wiki/src/entries.ts";
import type { Skin } from "../game.ts";
import { KEY, namespaceOf, storageKey } from "../game.ts";
import { skinVars } from "../theme/css.ts";
import { placeIn } from "./address.ts";
import type { Draw } from "./frame/draw.ts";
import { addressOf, madeOf } from "./frame/made.ts";
import type { Nav } from "./frame/Root.tsx";
import { WikiRoot } from "./frame/Root.tsx";
import type { LitPage } from "./frame/state.ts";

export type OwnPage = {
  /** The game's id in its manifest. */
  readonly game: string;
  readonly skin: Skin;
  /** The dress of the wiki in the game, and after it what this page has otherwise: the picture of the way back, `.wk-hole`. */
  readonly css: string;
  readonly draw: (e: Entries) => Draw;
  /** What stands beside PLAY: links, from the game's own address. */
  readonly beside?: ReactNode;
};

/** What the game has kept in this browser of how far he has come (reached.ts); the first act and nobody where it has nothing. */
function reachedHere(game: string): Reached {
  const ns = namespaceOf(game), read = (name: string): unknown => {
    try {
      return JSON.parse(localStorage.getItem(storageKey(ns, name)) ?? "null");
    } catch {
      return null;
    }
  };
  const act = read(KEY.reached), met = read(KEY.stood);
  return { act: typeof act === "number" && act > 0 ? act : 1, met: new Set(Array.isArray(met) ? met.filter((x) => typeof x === "string") : []) };
}

/** The places one has been to, the last the one that is read. The browser's own way back is the wiki's. */
type Stack = readonly (string | null)[];
const FIRST = "/how";
const stackIn = (state: unknown): Stack => ((s) => (Array.isArray(s) && s.length > 0 ? (s as Stack) : [placeIn(location.hash) ?? FIRST]))((state as { readonly stack?: unknown } | null)?.stack);
let stack: Stack = [FIRST];
const heard = new Set<() => void>();
const goTo = (next: Stack): void => {
  stack = next;
  for (const l of [...heard]) l();
};
/** The page's own address with a place behind it: the base is the game's, and a bare `#/…` would be read there. */
const at = (hash: string): string => `${location.pathname}${location.search}${hash}`;

const useBox = (): { readonly w: number; readonly h: number } => {
  const now = useSyncExternalStore((l) => (addEventListener("resize", l), () => removeEventListener("resize", l)), () => `${innerWidth} ${innerHeight}`);
  return useMemo(() => ({ w: innerWidth, h: innerHeight }), [now]);
};
/** Lower than this a page is a phone's. */
const LOW = 480;
/** Nothing stands under it. */
const NOTHING: LitPage = { things: [], at: { x: 0, y: 0, k: 1 }, fight: null, over: () => null, stands: () => [] };

/** Beside the line one types in stand the ways to the game. */
const SHEET = `
.wk-root .wk-shut { display: none; }
.wk-root .wk-plays { flex: none; margin-left: auto; display: flex; align-items: center; gap: 18px; white-space: nowrap; }
.wk-root .wk-plays a:not(.wk-btn) { font-weight: 700; text-underline-offset: 4px; }
[data-form="phone"].wk-root .wk-plays .wk-btn { padding: 12px 14px; font-size: 17px; }
[data-form="tall"].wk-root .wk-plays a:not(.wk-btn) { display: none; }
[data-form="tall"].wk-root .wk-plays .wk-btn { padding: 14px 12px; font-size: 16px; }
`;

function Page({ e, of }: { readonly e: Entries; readonly of: OwnPage }) {
  const w = madeOf(e), box = useBox(), form = box.h < LOW ? "phone" : "desk", draw = useMemo(() => of.draw(e), [e]), [reached] = useState(() => reachedHere(of.game));
  const now = useSyncExternalStore((l) => (heard.add(l), () => heard.delete(l)), () => stack);
  const nav = useMemo((): Nav => ({
    open(page) {
      if (page === stack.at(-1)) return;
      const next = [...stack, page];
      history.pushState({ stack: next }, "", at(addressOf(w, page)));
      goTo(next);
    },
    back: () => (stack.length > 1 ? history.back() : undefined),
    close: () => location.assign(new URL(".", document.baseURI)),
    onTypes: () => () => {},
    looking: () => false,
  }), [w]);
  useEffect(() => {
    const back = (x: PopStateEvent): void => goTo(stackIn(x.state));
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const plays = <nav className="wk-plays"><a className="wk-btn" href=".">PLAY</a>{of.beside}</nav>;
  return <WikiRoot w={w} draw={draw} css={`${SHEET}${of.css}`} stack={now} lit={NOTHING} hard={false} reached={reached} form={form} box={box} home={`${location.origin}${location.pathname}`} nav={nav} types={false} shuts ground answers={/\/roguelike\/[^/]+\//.test(location.pathname)} sound={plays} />;
}

/** Puts the wiki up on this page, once its entries and the game's letters are here. */
export async function openWiki(of: OwnPage): Promise<void> {
  const root = document.getElementById("root")!;
  document.head.append(Object.assign(document.createElement("style"), { textContent: `:root { ${Object.entries(skinVars(of.skin)).map(([k, v]) => `${k}: ${v};`).join(" ")} }` }));
  const [got] = await Promise.all([fetch("wiki/entries.json").then((r) => (r.ok ? r.json() : null)), of.skin.fonts.load(document.fonts)]), e = readEntries(got);
  if (e === null) return void (root.textContent = "The wiki did not load. Load the page once more.");
  stack = stackIn(history.state);
  history.replaceState({ stack }, "", at(addressOf(madeOf(e), stack.at(-1)!)));
  createRoot(root).render(<Page e={e} of={of} />);
}
