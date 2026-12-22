// The game's wiki inside the game (the YARD kit's design 2.3): `[data-region=wiki]`, drawn over whatever is on screen, a
// panel at the right on a desk and a sheet over the box on a phone, with a way back and a close mark. Opening it changes
// no game state (wiki/store.ts); the page under it is inert while it is open (app/App.tsx), and Escape closes it.
//
// What it says, its pages and its ask box, is a part of its own that comes behind the title (`PANEL`), and at once when
// the panel is opened first: the panel stands from the press, and says so until its words are here (2026-12-22).

import type { CSSProperties } from "react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useForm } from "../app/box.ts";
import { later, useLater } from "../app/later.ts";
import { Moving, SKIN_INKS } from "../app/waiting.ts";
import type { WikiState } from "./store.ts";
import { wiki } from "./store.ts";

/** What the panel says: its pages, its search and its ask box. */
export const PANEL = later(() => import("./Panel.tsx"));

/** The panel's own words (brand.md: few, said aloud). */
export const LAYER_WORDS = { title: "Rules", coming: "Loading the rules", lost: "The rules did not load.", again: "Try again" } as const;

const PANEL_Z = "calc(var(--z-dialog) + 5)";

export function WikiLayer() {
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  return state === null ? null : <WikiPanel state={state} />;
}

function WikiPanel(props: { readonly state: WikiState }) {
  const { stack } = props.state;
  const phone = useForm() === "phone";
  const root = useRef<HTMLDivElement>(null);
  const panel = useLater(PANEL);
  useEffect(() => {
    void PANEL.want();
    root.current?.focus();
    return () => wiki.focusBack();
  }, []);
  // The control that went to a page may be gone with the page it stood on (the way back, on the first page): the panel
  // keeps the keyboard's focus.
  useEffect(() => {
    const at = document.activeElement;
    if (root.current !== null && (at === null || !root.current.contains(at))) root.current.focus();
  }, [stack]);
  // Escape closes it, wherever the focus is (the game's keys are held while it is open: app/App.tsx).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      wiki.close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tap = phone ? 44 : 32;
  const at: CSSProperties = phone
    ? { position: "absolute", inset: 0, padding: "8px 12px 0" }
    : { position: "absolute", top: 0, right: 0, bottom: 0, width: "min(440px, 100%)", padding: 12, borderLeft: "var(--stroke) solid var(--paper)" };
  return (
    <div data-region="wiki" style={{ position: "absolute", inset: 0, zIndex: PANEL_Z }}>
      {/* The page under it, dimmed: a tap there closes the panel and presses nothing under it. */}
      <div data-wiki-scrim="" aria-hidden="true" onClick={() => wiki.close()} style={{ position: "absolute", inset: 0, background: "var(--ground)", opacity: 0.55 }} />
      <div
        ref={root}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={LAYER_WORDS.title}
        className="ink"
        data-sheet={phone ? "" : undefined}
        style={{ ...at, display: "flex", flexDirection: "column", gap: 8, boxShadow: "-8px 0 24px var(--shadow)", textTransform: "none" }}
      >
        <div className="row" style={{ alignItems: "center", gap: 8, flex: "none", flexWrap: "nowrap" }}>
          {stack.length > 1 && (
            <button type="button" data-wiki-back="" aria-label="Back" onClick={() => wiki.back()} style={{ minWidth: tap, minHeight: tap, padding: "0 8px" }}>
              ‹
            </button>
          )}
          <h2 style={{ flex: 1, minWidth: 0, margin: 0, fontSize: "var(--fs-lg)" }}>{LAYER_WORDS.title.toUpperCase()}</h2>
          <button type="button" data-wiki-close="" aria-label="Close" onClick={() => wiki.close()} style={{ minWidth: tap, minHeight: tap, padding: 0 }}>
            ✕
          </button>
        </div>
        {panel.it !== null ? <panel.it.WikiBody tap={tap} /> : <Coming lost={panel.lost} tap={tap} />}
      </div>
    </div>
  );
}

/** What the panel says until its words are here, and where they will not come. */
function Coming(props: { readonly lost: boolean; readonly tap: number }) {
  return (
    <div role="status" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      {props.lost ? (
        <>
          <p style={{ margin: 0 }}>{LAYER_WORDS.lost}</p>
          <button type="button" data-wiki-again="" onClick={() => void PANEL.want()} style={{ minHeight: props.tap, padding: "0 12px" }}>
            {LAYER_WORDS.again.toUpperCase()}
          </button>
        </>
      ) : (
        <>
          <Moving hot={SKIN_INKS.hot} />
          <p style={{ margin: 0 }}>{LAYER_WORDS.coming}</p>
        </>
      )}
    </div>
  );
}
