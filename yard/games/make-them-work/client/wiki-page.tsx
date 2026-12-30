// The wiki on a page of its own, `wiki/` beside the game: the same frame, dress, entries and pictures as in the game
// (packages/shell/src/wiki/frame/, "A client that is not on the shell"). It opens without the game, stands upright on a phone, and every
// place in it has an address. The page's base is the game's own address, so every file is asked for as the game asks.

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import type { CardEntry, Entries, Reached } from "../../../packages/wiki/src/entries.ts";
import { bare, readEntries } from "../../../packages/wiki/src/entries.ts";
import { KEY, namespaceOf, storageKey } from "../../../packages/shell/src/game.ts";
import { skinVars } from "../../../packages/shell/src/theme/css.ts";
import { placeIn } from "../../../packages/shell/src/wiki/address.ts";
import type { CardLook, Draw } from "../../../packages/shell/src/wiki/frame/draw.ts";
import { addressOf, madeOf } from "../../../packages/shell/src/wiki/frame/made.ts";
import type { Nav } from "../../../packages/shell/src/wiki/frame/Root.tsx";
import { WikiRoot } from "../../../packages/shell/src/wiki/frame/Root.tsx";
import type { LitPage } from "../../../packages/shell/src/wiki/frame/state.ts";
import { glyphs } from "./glyphs.tsx";
import { CSS } from "./skin-wiki.tsx";
import { INK, SIGNS, skins } from "./skin.tsx";
import { Still } from "./stills.tsx";

const NS = namespaceOf("make-them-work"), [skin] = skins.skins;

// ---- how far he has come in the game, in this browser ----------------------------------------------------------------

/** What the game has kept of that (packages/shell/src/wiki/reached.ts); the first act and nobody where it has nothing. */
function reachedHere(): Reached {
  const read = (name: string): unknown => {
    try {
      return JSON.parse(localStorage.getItem(storageKey(NS, name)) ?? "null");
    } catch {
      return null;
    }
  };
  const act = read(KEY.reached), met = read(KEY.stood);
  return { act: typeof act === "number" && act > 0 ? act : 1, met: new Set(Array.isArray(met) ? met.filter((x) => typeof x === "string") : []) };
}

// ---- what is drawn ---------------------------------------------------------------------------------------------------

const Sign = ({ name, size }: { readonly name: string; readonly size: number }) => ((g) => (g === undefined ? null : <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }} dangerouslySetInnerHTML={{ __html: g.svg }} />))(glyphs[name]);

/** From this width on a card has room for its sentence, and for how rare it is. */
const READS = 130;
/** How wide a letter of a name is, for one of its height: by that the longest word of a name stands whole. */
const LETTER = 0.56;
/** A card as the game's own pages have it: its cost, its name, what is drawn on it, how rare it is, and its sentence. */
function Paper({ c, tier, w }: { readonly c: CardEntry; readonly tier: number; readonly w: number }) {
  const t = c.tiers[tier] ?? c.tiers[0], better = tier > 0, reads = w >= READS, k = Math.min(1, w / 208), text = bare(t.text[0]!.text), px = Math.max(w < 180 ? 13 : 15, Math.round(17 - Math.max(0, text.length - 55) / 22)), sign = reads ? SIGNS[c.rarity ?? ""] : undefined;
  const pad = 6 * k, cost = Math.max(16, 28 * k), room = w - 2 * pad - cost - 10 - (sign === undefined ? 0 : 24), longest = Math.max(...t.name!.split(" ").map((x) => x.length));
  return (
    <div style={{ display: "flex", flexDirection: "column", position: "relative", height: "100%", overflow: "hidden", borderRadius: 7, border: `2px solid ${better ? INK.biro : INK.dark}`, background: INK.paper, color: INK.dark, padding: pad }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 42 * k, paddingRight: sign === undefined ? 0 : 24 }}>
        <span style={{ flex: "none", display: "grid", placeItems: "center", width: cost, height: cost, borderRadius: "50%", background: INK.dark, color: INK.paper, font: `700 ${Math.round(cost * 0.64)}px/1 var(--font-display)` }}>{t.cost}</span>
        <span style={{ font: `400 ${Math.min(Math.max(13, 19 * k), room / (LETTER * longest)).toFixed(1)}px/1.02 var(--font-display)`, textTransform: "uppercase", color: better ? INK.biro : INK.dark }}>{t.name}</span>
      </div>
      {sign !== undefined && <svg aria-hidden="true" width="20" height="20" viewBox="-3 -3 30 30" style={{ position: "absolute", right: 5, top: 5, borderRadius: 3, background: `var(--rarity-${c.rarity})` }}><path d={sign} fill={INK.paper} fillRule="evenodd" /></svg>}
      <span style={{ position: "relative", flex: reads ? "none" : 1, height: reads ? Math.round(w * 0.52) : undefined, margin: "4px 0", overflow: "hidden" }}><Still pic={`c:${c.id}`} w={w} h={w * 0.52} fit="cover" /></span>
      {reads && <span style={{ flex: 1, display: "grid", placeItems: "center", textAlign: "center", fontSize: px, lineHeight: 1.24, textWrap: "balance" }}>{text}</span>}
    </div>
  );
}

function drawing(e: Entries): Draw {
  const cards = new Map(e.cards.map((c) => [c.id, c]));
  return {
    Card: ({ id, tier, w }: CardLook) => ((c) => (c === undefined ? null : <Paper c={c} tier={tier} w={w} />))(cards.get(id)),
    shape: 1 / 1.4,
    tiers: (id) => cards.get(id)?.tiers.length ?? 0,
    Pic: Still,
    Sign,
  };
}

// ---- where one is ----------------------------------------------------------------------------------------------------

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

function Page({ e }: { readonly e: Entries }) {
  const w = madeOf(e), box = useBox(), form = box.h < LOW ? "phone" : "desk", draw = useMemo(() => drawing(e), [e]), [reached] = useState(reachedHere);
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
  const plays = <nav className="mtw-plays"><a className="wk-btn" href=".">PLAY</a><a href="?start=great">Watch a great turn</a></nav>;
  return <WikiRoot w={w} draw={draw} css={`${CSS}${OWN}`} stack={now} lit={NOTHING} hard={false} reached={reached} form={form} box={box} home={`${location.origin}${location.pathname}`} nav={nav} types={false} shuts ground answers={/\/roguelike\/[^/]+\//.test(location.pathname)} sound={plays} />;
}

/** Beside the line one types in stand the ways to the game, and the way back over the shelf is a picture of it. */
const OWN = `
.wk-root .wk-shut { display: none; }
.wk-root .mtw-plays { flex: none; margin-left: auto; display: flex; align-items: center; gap: 18px; white-space: nowrap; }
.wk-root .mtw-plays a:not(.wk-btn) { font-weight: 700; text-underline-offset: 4px; }
.wk-root .wk-hole { background: url("wiki/pics/opens/1.png") 20% 60% / cover; image-rendering: pixelated; }
[data-form="phone"].wk-root .mtw-plays .wk-btn { padding: 12px 14px; font-size: 17px; }
[data-form="tall"].wk-root .mtw-plays a:not(.wk-btn) { display: none; }
[data-form="tall"].wk-root .mtw-plays .wk-btn { padding: 14px 12px; font-size: 16px; }
`;

async function open(): Promise<void> {
  const root = document.getElementById("root")!;
  document.head.append(Object.assign(document.createElement("style"), { textContent: `:root { ${Object.entries(skinVars(skin)).map(([k, v]) => `${k}: ${v};`).join(" ")} }` }));
  const [got] = await Promise.all([fetch("wiki/entries.json").then((r) => (r.ok ? r.json() : null)), skin.fonts.load(document.fonts)]), e = readEntries(got);
  if (e === null) return void (root.textContent = "The wiki did not load. Load the page once more.");
  stack = stackIn(history.state);
  history.replaceState({ stack }, "", at(addressOf(madeOf(e), stack.at(-1)!)));
  createRoot(root).render(<Page e={e} />);
}
void open();
