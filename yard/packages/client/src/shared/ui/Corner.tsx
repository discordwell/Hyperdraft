// The corner of every page of a run: his deck, the city's map, the wiki, the sound and the menu, five paper tabs at the page's
// top right, in that order and always at the same place. App.tsx draws them once, over whatever page he is on, so they never
// move as one page goes and the next comes. The owner, 2026-12-24: "You should always have a map button that you can pull
// up because sometimes when you're taking a card, you have to decide on the map." Their order is the same in every
// game of ours. The casebook hangs left of them where a page has no other way to it.

import type { ReactNode } from "react";
import { useState } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import type { Snapshot } from "../app/store.ts";
import { useFrameNow } from "../layout/phone.ts";
import { useInputKind } from "../app/input.ts";
import { openWiki, wiki } from "../wiki/store.ts";
import { SpeakerSign, soundTip } from "./Speaker.tsx";
import { Sym } from "./Sym.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";

/** What hangs in the corner, from left to right. */
const SIGNS = ["casebook", "deck", "map", "rules", "sound", "settings"] as const;
export type Sign = (typeof SIGNS)[number];

/** Those of them that a page has. The last page has no city any more, and a lesson never had one. The run's opening is all picture, and has the sound's alone. */
export function signsOf(s: Pick<Snapshot, "screen" | "obs" | "mode" | "prologue" | "seam" | "cutscene" | "hub">, phone: boolean): readonly Sign[] {
  if (s.screen === "title" || s.obs === null) return [];
  if (s.prologue !== null) return ["sound"];
  const over = s.screen === "over";
  const scene = s.cutscene !== null || (s.seam !== null && s.seam.phase !== "close");
  const has: Readonly<Record<Sign, boolean>> = {
    // At home it lies on the desk. A phone's fight has no room for it: there the menu has it (run/Settings.tsx).
    casebook: !over && !scene && !(s.screen === "board" && s.hub.at === "office") && !(phone && s.screen === "encounter"),
    deck: !over,
    map: !over && s.mode !== "guided",
    rules: true,
    sound: true,
    settings: true,
  };
  return SIGNS.filter((sign) => has[sign]);
}

/** What the corner takes of the page's top, for what lies open there: a length for the stylesheets, or null on a page without it. */
export function useCornerRoom(): string | null {
  const n = signsOf(useSnap(), useFrameNow()?.form === "phone").length;
  return n === 0 ? null : `var(${roomOf(n)})`;
}
/** The room they take, by how many they are (layout/his.ts). */
export const roomOf = (n: number): "--his-tabs" | "--his-signs" => (n > 5 ? "--his-tabs" : "--his-signs");

/** The sign a key presses, on any page that has it: M the map, D the deck; in a fight D is the draw pile's, and K his deck's. */
export function signOf(key: string, screen: Snapshot["screen"]): "deck" | "map" | undefined {
  const k = key.toLowerCase();
  return k === "m" ? "map" : k === "k" || (k === "d" && screen !== "encounter") ? "deck" : undefined;
}

/** Whether a press or a key in a fight is the corner's own: it changes nothing there. */
export const ofTheCorner = (e: Event): boolean => (e instanceof KeyboardEvent ? signOf(e.key, "encounter") !== undefined : e.target instanceof Element && e.target.closest('[data-region="corner"]') !== null);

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

/** Each of them as the wiki shows it, by its name there (games/four-dollars/wiki/entries.ts). */
export const TAB_SIGNS: Readonly<Record<string, () => ReactNode>> = {
  "tab-deck": DeckSign,
  "tab-map": MapSign,
  "tab-rules": () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <text x={12} y={20} textAnchor="middle" fontSize={23} fontWeight={700} fill="currentColor">
        ?
      </text>
    </svg>
  ),
  "tab-sound": () => <SpeakerSign sound />,
  "tab-settings": MenuSign,
};

/**
 * `over`: where it lies while the wiki is open, null while it is shut. It is live over the wiki too: the wiki's sign shuts
 * it, and another sign shuts it and opens what it opens, for what stands under the wiki is the page as it was.
 */
export function Corner(props: { readonly over: string | null }) {
  const { over } = props;
  const store = useStore();
  const snap = useSnap();
  const phone = useFrameNow()?.form === "phone", input = useInputKind();
  // What a turn finds out is counted once it has been told.
  const now = store.unread().size;
  const [told, setTold] = useState(now);
  if (!snap.busy && told !== now) setTold(now);
  const signs = signsOf(snap, phone);
  if (signs.length === 0) return null;
  const n = Math.min(told, now);
  const { drawer } = snap;
  const drawn: Readonly<Record<Sign, () => ReactNode>> = {
    casebook: () => (
      <Tab key="casebook" sign="casebook" tip={{ title: "Casebook", line: "What you have found out.", key: "C" }} open={drawer === "casebook"} onClick={() => store.openDrawer("casebook")}>
        <Sym name="casebook" size={34} />
        {n > 0 && <small>{n}</small>}
      </Tab>
    ),
    deck: () => (
      <Tab key="deck" sign="deck" tip={{ title: "Deck", line: "", key: snap.screen === "encounter" ? "K" : "D" }} open={drawer === "deck"} onClick={() => store.openDrawer("deck")}>
        <DeckSign />
      </Tab>
    ),
    map: () => (
      <Tab key="map" sign="map" tip={{ title: "Map", line: "", key: "M" }} open={drawer === "map" || (snap.screen === "board" && snap.hub.at === "map")} onClick={() => store.toggleMap()}>
        <MapSign />
      </Tab>
    ),
    rules: () => (
      <Tab key="rules" sign="rules" tip={{ title: "Wiki", line: "", key: "W" }} open={over !== null} onClick={() => (over !== null ? wiki.close() : openWiki())}>
        ?
      </Tab>
    ),
    sound: () => (
      <Tab key="sound" sign="sound" tip={soundTip(snap.settings.sound, input === "touch")} onClick={() => store.setSettings({ sound: !snap.settings.sound })}>
        <SpeakerSign sound={snap.settings.sound} />
      </Tab>
    ),
    settings: () => (
      <Tab key="settings" sign="settings" tip={{ title: "Menu", line: "" }} open={drawer === "settings"} onClick={() => store.openDrawer("settings")}>
        <MenuSign />
      </Tab>
    ),
  };
  // Whatever is open leaves them room at the top (`useCornerRoom`) and they lie over it, on a phone as on a desk: the press
  // that brought it takes it away, and the map is one press off. Regression (2026-12-24, somebody with a phone who opened
  // the map over every page): the deck's paper, the casebook's and the menu's covered all four.
  return (
    <div
      className="paper-tabs"
      data-region="corner"
      data-on-paper={over !== null || (drawer !== null && drawer !== "map" && drawer !== "settings") ? "true" : undefined}
      style={{ zIndex: over ?? (drawer === null ? "calc(var(--z-flight) + 2)" : "calc(var(--z-dialog) + 1)") }}
      onClickCapture={(e) => {
        const sign = e.target instanceof Element ? e.target.closest('[data-control]:not([data-control="rules"], [data-control="sound"])') : null;
        if (over === null || sign === null) return;
        wiki.close();
        // What it opens stands under the wiki already.
        if (sign.getAttribute("data-open") === "true" || sign.getAttribute("data-control") === drawer) e.stopPropagation();
      }}
    >
      {signs.map((sign) => drawn[sign]())}
    </div>
  );
}
