// A drawer over the right of the page (SPEC §7.10): it keeps the page behind it, takes focus while open and returns it
// to its opener, with no tooltip opened by that. What it holds scrolls under its title, with a cue while more is below.
// Esc closes it (the store's cancel).

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useStore } from "../app/context.tsx";
import { TipButton } from "./Button.tsx";
import { ScrollMore } from "./ScrollMore.tsx";
import { focusQuietly } from "./Tip.tsx";

/** What a drawer's or a panel's close says when pointed at. */
export const CLOSE_TIP = { title: "Close", line: "Back to the game." } as const;

export function Drawer(props: { readonly title: string; readonly kind: string; readonly children: ReactNode }) {
  const store = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    // The focus goes back to the drawer's opener, and opens no tooltip there (ask G2-tip-escape).
    return () => focusQuietly(opener);
  }, []);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={props.title}
      data-region={`drawer-${props.kind}`}
      className="ink"
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "min(384px, 34vw)", zIndex: "var(--z-dialog)", borderLeft: "var(--stroke) solid var(--paper)", padding: 12, display: "flex", flexDirection: "column" }}
    >
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center", flex: "none" }}>
        <h2>{props.title}</h2>
        <TipButton words={CLOSE_TIP} data-control="drawer-close" onClick={() => store.openDrawer(null)} aria-label="Close">
          ✕
        </TipButton>
      </div>
      {/* What it holds scrolls under its title, and says so while more is below (ScrollMore): a long drawer, the
          settings with a game's sound among them, stood past the window's foot with nothing showing it went on. */}
      <div ref={body} style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {props.children}
      </div>
      <ScrollMore list={body} name={`drawer-${props.kind}`} />
    </div>
  );
}
