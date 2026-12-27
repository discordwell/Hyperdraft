// The game's wiki inside the game (the YARD kit's design 2.3): `[data-region=wiki]`, drawn over whatever is on screen, a
// panel at the right on a desk and a sheet over the box on a phone, with a way back and a close mark. Opening it changes
// no game state (wiki/store.ts); the page under it is inert while it is open (app/App.tsx), and Escape closes it.
//
// What it says, its pages and its ask box, is a part of its own that comes behind the title (`PANEL`), and at once when
// the panel is opened first: the panel stands from the press, and says so until its words are here (2026-12-22).
//
// Where the build wrote the page a run is planned from (packages/wiki/src/plan/), a control over every page leads to it,
// and the panel is drawn wide for it: it is a page of its own beside this one, in a frame.
//
// A game may have all of it stand on a page of its own (game.ts `Views.rules`): then the ground and the head are the
// game's, and what opens, shuts and is read there is the same.

import type { CSSProperties, ComponentType } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import { later, useLater } from "../app/later.ts";
import { Moving, SKIN_INKS } from "../app/waiting.ts";
import type { WikiIndex } from "../game.ts";
import { asText } from "../theme/text.ts";
import { PAN_Y } from "../theme/touch.ts";
import { closes } from "../ui/click.ts";
import type { DesignBox } from "../layout/screens.ts";
import { SoundButton } from "../ui/Sound.tsx";
import { FramedLayer } from "./Framed.tsx";
import { usePlanText } from "./plan-text.ts";
import { pagesNow, stoodNow, subscribePages } from "./pages.ts";
import type { WikiState } from "./store.ts";
import { PLAN_PAGE, wiki } from "./store.ts";

declare global {
  interface ImportMetaEnv {
    readonly VITE_YARD_FRAMED?: boolean;
  }
}
/**
 * What the panel says: its pages, its search and its ask box. A game with the frame has none of it: its build leaves the
 * panel's script out (vite.config.ts), which it can tell only while the switch is written with a dot.
 */
export const PANEL = later(() => (import.meta.env.VITE_YARD_FRAMED === true ? Promise.reject(new Error("this game has the wiki's frame")) : import("./Panel.tsx")));

/** The panel's own words (brand.md: few, said aloud). */
export const LAYER_WORDS = { title: "Rules", plan: "Plan a run", noPlan: "No page for that here.", coming: "Loading the rules", lost: "The rules did not load.", again: "Try again" } as const;

const PANEL_Z = "calc(var(--z-dialog) + 5)";

export function WikiLayer(props: { readonly box: DesignBox }) {
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  const dress = useStore().game.wiki?.frame;
  // A game whose own pages are whole has the frame every game is to have; the others keep the panel until then.
  if (dress !== undefined) return <FramedLayer state={state} dress={dress} />;
  return state === null ? null : <WikiPanel state={state} box={props.box} />;
}

function WikiPanel(props: { readonly state: WikiState; readonly box: DesignBox }) {
  const { stack } = props.state;
  const phone = useForm() === "phone";
  const { planned, game } = useStore();
  const planning = stack.at(-1) === PLAN_PAGE;
  const name = planning ? LAYER_WORDS.plan : LAYER_WORDS.title;
  const root = useRef<HTMLDivElement>(null);
  const [head, setHead] = useState<HTMLDivElement | null>(null);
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

  const Own = game.views.rules;
  const tap = phone ? 44 : Own === undefined ? 32 : 40;
  // Under the plan's page the rules stand unseen, so the way back finds what he asked and read there.
  const read = stack.some((p) => p !== PLAN_PAGE) && (
    <div style={{ display: planning ? "none" : "contents" }}>{panel.it !== null ? <panel.it.WikiBody tap={tap} head={(phone || Own !== undefined) && !planning ? head : null} more={Own !== undefined} /> : game.wiki?.index !== undefined && !panel.lost && stack.at(-1) === null ? <Early Index={game.wiki.index} tap={tap} phone={phone} /> : <Coming lost={panel.lost} tap={tap} />}</div>
  );
  if (Own !== undefined)
    return (
      <div data-region="wiki" style={{ position: "absolute", inset: 0, zIndex: PANEL_Z }}>
        <div data-wiki-scrim="" aria-hidden="true" onClick={closes(() => wiki.close())} style={{ position: "absolute", inset: 0 }} />
        <Own box={props.box} title={name} planning={planning} dialog={{ ref: root, tabIndex: -1, role: "dialog", "aria-modal": true, "aria-label": name }} back={stack.length > 1 ? () => wiki.back() : null} plan={planned && !planning ? () => wiki.open(PLAN_PAGE) : null} close={closes(() => wiki.close())} sound={<SoundButton row />} ask={setHead}>
          {planning && <PlanFrame />}
          {read}
        </Own>
      </div>
    );
  const at: CSSProperties = phone
    ? { position: "absolute", inset: 0, padding: "8px 12px 0" }
    : { position: "absolute", top: 0, right: 0, bottom: 0, width: planning ? "min(1240px, 100%)" : "min(440px, 100%)", padding: 12, borderLeft: "var(--stroke) solid var(--paper)" };
  return (
    <div data-region="wiki" style={{ position: "absolute", inset: 0, zIndex: PANEL_Z }}>
      {/* The page under it, dimmed: a tap there closes the panel and presses nothing under it. */}
      <div data-wiki-scrim="" aria-hidden="true" onClick={closes(() => wiki.close())} style={{ position: "absolute", inset: 0, background: "var(--ground)", opacity: 0.55 }} />
      <div
        ref={root}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={name}
        className="ink"
        data-sheet={phone ? "" : undefined}
        data-wiki-from={stack[0] === null ? "index" : "page"}
        style={{ ...at, display: "flex", flexDirection: "column", gap: 8, boxShadow: "-8px 0 24px var(--shadow)", textTransform: "none" }}
      >
        <div className="row" style={{ alignItems: "center", gap: 8, flex: "none", flexWrap: "nowrap" }}>
          {stack.length > 1 && (
            <button type="button" data-wiki-back="" aria-label="Back" onClick={() => wiki.back()} style={{ minWidth: tap, minHeight: tap, padding: "0 8px" }}>
              ‹
            </button>
          )}
          {/* On a phone the ask box takes the name's place once it is here (Panel.tsx): a row of its own is a sixth of the sheet. */}
          <div ref={phone && !planning ? setHead : undefined} data-wiki-head="" style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: "var(--fs-lg)" }}>{name.toUpperCase()}</h2>
          </div>
          {planned && !planning && (
            <button type="button" data-wiki-link={PLAN_PAGE} onClick={() => wiki.open(PLAN_PAGE)} style={{ minHeight: tap, padding: "0 12px" }}>
              {LAYER_WORDS.plan.toUpperCase()}
            </button>
          )}
          <SoundButton style={{ minWidth: tap, minHeight: tap, padding: 0 }} />
          <button type="button" data-wiki-close="" aria-label="Close" onClick={closes(() => wiki.close())} style={{ minWidth: tap, minHeight: tap, padding: 0 }}>
            ✕
          </button>
        </div>
        {planning && <PlanFrame />}
        {read}
      </div>
    </div>
  );
}

/**
 * The page a run is planned from, which the build wrote beside this one. A build whose page could not be drawn has none,
 * and a server's own "not found" is no page of the game's: the panel says so in its words.
 */
function PlanFrame() {
  const [none, setNone] = useState(false), grow = usePlanText();
  if (none) return <p style={{ margin: 0 }}>{LAYER_WORDS.noPlan}</p>;
  return (
    <iframe
      data-wiki-page={PLAN_PAGE}
      title={LAYER_WORDS.plan}
      src="plan.html?in"
      onLoad={(e) => {
        setNone(e.currentTarget.contentDocument?.querySelector(".pl") === null);
        grow(e.currentTarget);
      }}
      style={{ flex: 1, minHeight: 0, width: "100%", border: 0, background: "var(--ink)" }}
    />
  );
}

/** Where the panel's words stand, under its head. */
export const bodyStyle = (phone: boolean): CSSProperties => ({ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", touchAction: PAN_Y, fontSize: phone ? asText(13) : "var(--fs-sm)", lineHeight: "var(--lh-body)", paddingBottom: 12 });

/** The panel's front as the game draws it (game.ts `WikiParts.index`), which waits for nothing of the panel's own. */
function Early(props: { readonly Index: ComponentType<WikiIndex>; readonly tap: number; readonly phone: boolean }) {
  useSyncExternalStore(subscribePages, pagesNow, pagesNow);
  return <div data-wiki-body="" style={bodyStyle(props.phone)}><section data-wiki-page="index"><props.Index stood={stoodNow()} tap={props.tap} /></section></div>;
}

/** What the panel says until its words are here, and where they will not come. */
export function Coming(props: { readonly lost: boolean; readonly tap: number }) {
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
