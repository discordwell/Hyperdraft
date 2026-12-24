// The corner of every page of a run: his deck, the city's map, the wiki and the menu, four paper tabs at the page's top
// right, in that order and always at the same place. App.tsx draws them once, over whatever page he is on, so they never
// move as one page goes and the next comes. The owner, 2026-12-24: "You should always have a map button that you can pull
// up because sometimes when you're taking a card, you have to decide on the map." Their order, and the keys D and M, are
// the same in every game of ours. The casebook hangs left of them where a page has no other way to it.

import type { ReactNode } from "react";
import { useState } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import type { Snapshot } from "../app/store.ts";
import { useFrameNow } from "../layout/phone.ts";
import { openWiki } from "../wiki/store.ts";
import { Sym } from "./Sym.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";

/** What hangs in the corner, from left to right. */
const SIGNS = ["casebook", "deck", "map", "wiki", "menu"] as const;
export type Sign = (typeof SIGNS)[number];

/** Those of them that a page has. The last page has no city any more, and a lesson never had one. */
export function signsOf(s: Pick<Snapshot, "screen" | "obs" | "mode" | "prologue" | "seam" | "cutscene" | "hub">, phone: boolean): readonly Sign[] {
  if (s.screen === "title" || s.screen === "newRun" || s.obs === null || s.prologue !== null) return [];
  const over = s.screen === "over";
  const scene = s.cutscene !== null || (s.seam !== null && s.seam.phase !== "close");
  const has: Readonly<Record<Sign, boolean>> = {
    // At home it lies on the desk. A phone's fight has no room for it: there the menu has it (run/Settings.tsx).
    casebook: !over && !scene && !(s.screen === "board" && s.hub.at === "office") && !(phone && s.screen === "encounter"),
    deck: !over,
    map: !over && s.mode !== "guided",
    wiki: true,
    menu: true,
  };
  return SIGNS.filter((sign) => has[sign]);
}

/** The keys that press a sign, on any page that has it. */
export const SIGN_KEYS: Readonly<Record<string, "deck" | "map">> = { d: "deck", m: "map" };

/** Whether a press or a key is the corner's own: it changes nothing on the page, so no page takes it for "go on". */
export const ofTheCorner = (e: Event): boolean => (e instanceof KeyboardEvent ? SIGN_KEYS[e.key.toLowerCase()] !== undefined : e.target instanceof Element && e.target.closest('[data-region="corner"]') !== null);

/** One of them: a tab of paper from the page's top edge. */
function Tab(props: { readonly sign: Sign; readonly tip: Omit<TipWords, "page">; readonly open?: boolean; readonly onClick: () => void; readonly children: ReactNode }) {
  const tip = useTip({ page: null, ...props.tip });
  return (
    <button type="button" {...tip} className="paper-tab" data-control={props.sign} data-open={props.open === true ? "true" : undefined} aria-label={props.tip.title} onClick={props.onClick}>
      <span>{props.children}</span>
    </button>
  );
}

const LINES = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinejoin: "round" } as const;

/** The block of cards that lies on his desk, with the rubber band round it. */
const DeckSign = () => (
  <svg viewBox="0 0 30 28" aria-hidden="true">
    <path d="M10 2.5h17.5V21" {...LINES} />
    <path d="M3 7.5h18.5v18H3z" fill="currentColor" stroke="currentColor" strokeWidth={3} strokeLinejoin="round" />
    <path d="M1.5 17h21.5" stroke="var(--mark)" strokeWidth={3.6} />
  </svg>
);

/** A folded map with a pin in it. */
const MapSign = () => (
  <svg viewBox="0 0 32 28" aria-hidden="true">
    <path d="M2.5 6.5 11 3l10 3.5L29.5 3v18.5L21 25l-10-3.5L2.5 25zM11 3v18.5M21 6.5V25" {...LINES} />
    <circle cx={16} cy={11} r={5} fill="var(--mark)" stroke="var(--slip)" strokeWidth={1.6} />
  </svg>
);

const MenuSign = () => (
  <svg viewBox="0 0 28 24" aria-hidden="true">
    <path d="M2 4h24M2 12h24M2 20h24" stroke="currentColor" strokeWidth={4} />
  </svg>
);

export function Corner() {
  const store = useStore();
  const snap = useSnap();
  const phone = useFrameNow()?.form === "phone";
  // What a turn finds out is counted once it has been told.
  const now = store.unread().size;
  const [told, setTold] = useState(now);
  if (!snap.busy && told !== now) setTold(now);
  const signs = signsOf(snap, phone);
  if (signs.length === 0) return null;
  const n = Math.min(told, now);
  const mapUp = snap.drawer === "map";
  const drawn: Readonly<Record<Sign, () => ReactNode>> = {
    casebook: () => (
      <Tab key="casebook" sign="casebook" tip={{ title: "Casebook", line: "What you have found out.", key: "C" }} onClick={() => store.openDrawer("casebook")}>
        <Sym name="casebook" size={34} />
        {n > 0 && <small>{n}</small>}
      </Tab>
    ),
    deck: () => (
      <Tab key="deck" sign="deck" tip={{ title: "Deck", line: "", key: "D" }} onClick={() => store.openDrawer("deck")}>
        <DeckSign />
      </Tab>
    ),
    map: () => (
      <Tab key="map" sign="map" tip={{ title: "Map", line: "", key: "M" }} open={mapUp} onClick={() => store.toggleMap()}>
        <MapSign />
      </Tab>
    ),
    wiki: () => (
      <Tab key="wiki" sign="wiki" tip={{ title: "Wiki", line: "" }} onClick={() => openWiki()}>
        ?
      </Tab>
    ),
    menu: () => (
      <Tab key="menu" sign="menu" tip={{ title: "Menu", line: "" }} onClick={() => store.openDrawer("settings")}>
        <MenuSign />
      </Tab>
    ),
  };
  // The map lies under them, so that the press that brought it takes it away; any other sheet lies over them.
  return (
    <div className="paper-tabs" data-region="corner" style={{ zIndex: mapUp ? "calc(var(--z-dialog) + 1)" : "calc(var(--z-flight) + 2)" }}>
      {signs.map((sign) => drawn[sign]())}
    </div>
  );
}
