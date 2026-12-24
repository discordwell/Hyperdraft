// The page's design box: the window's frame, the box every screen is drawn in, and the ask over it when the window does
// not fit. The title's first script draws in it before the game has come (run/Door.tsx), and the game after (App.tsx).

import { hisPlaces, hisStyle } from "../layout/his.ts";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { useMemo } from "react";
import { BoxContext } from "../../../../shell/src/app/box.ts";
import { FrameContext } from "../layout/phone.ts";
import type { Ask, Frame, FormResult } from "../layout/screens.ts";
import { CLIENT_FORMS, frameOf, pastOf } from "../layout/screens.ts";
import { Upright } from "../../run/Upright.tsx";
import type { Past } from "../session/past.ts";
import { useViewport } from "./viewport.ts";

/**
 * The design box for the window, laid out in the frame the window changes (viewport.ts; the owner, 2026-12-06, BRIEF
 * 5.13: resizing "just kind of awkwardly pops in"): the desk's where it fits, else the phone's, inside the device's
 * safe-area insets (layout/screens.ts `frameOf`; the YARD kit).
 */
export function useFrame(): FormResult {
  const v = useViewport();
  return useMemo(() => {
    const fit = frameOf({ w: v.w, h: v.h }, CLIENT_FORMS, v.insets);
    return fit.ok ? { ok: true, frame: { ...fit.frame, past: pastOf(fit.frame, v) } } : fit;
  }, [v.w, v.h, v.insets]);
}

/** What each ask says: the desk's as it always was; to a phone, to turn it (the shell's words, app/App.tsx `ASK_WORDS`). */
export const ASK_WORDS: Readonly<Record<Ask, string>> = {
  landscape: "Turn the device to landscape, or widen the window.",
  turn: "Turn the phone.",
  small: "The window is too small. Make it bigger.",
};

/**
 * The ask (`[data-region=turn]` to turn the phone; `[data-region=landscape]` for a window too small), laid out as the
 * desk's always was. Over a page (`over`) it stands above it on the page's ground: the page under it is still drawn,
 * out of sight, inert. Alone (a first load that never fitted) it is the desk's ask as it was. A phone held upright gets
 * a page of the game round its ask (run/Upright.tsx).
 */
export function AskLayer(props: { readonly ask: Ask; readonly over: boolean; readonly past: Past }) {
  if (props.ask === "turn")
    return (
      <div data-region="turn" data-ask="turn" style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 1, background: "var(--ink)", color: "var(--paper)" }}>
        <Upright words={ASK_WORDS.turn} past={props.past} />
      </div>
    );
  return (
    <div data-region="landscape" data-ask={props.ask} role="alert" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", padding: 16, ...(props.over ? { zIndex: 1, background: "var(--ground)", color: "var(--paper)" } : {}) }}>
      {ASK_WORDS[props.ask]}
    </div>
  );
}

/** The box, with the ask drawn over the page and never in its place. `on` is what the page listens for on it. `open`: the page reaches past the box to the window's edges (the title). */
export function DesignBox(props: { readonly frame: Frame; readonly ask: Ask | null; readonly past: Past; readonly box?: Ref<HTMLDivElement>; readonly on?: HTMLAttributes<HTMLDivElement>; readonly open?: boolean; readonly children: ReactNode }) {
  const f = props.frame;
  return (
    <FrameContext.Provider value={f}>
      <BoxContext.Provider value={f}>
        <div
          ref={props.box}
          data-region="app"
          data-form={f.form ?? "desk"}
          inert={props.ask !== null}
          aria-hidden={props.ask !== null ? true : undefined}
          style={{ ...hisStyle(hisPlaces(f.size, f.form)), position: "absolute", left: f.offset.x, top: f.offset.y, width: f.size.w, height: f.size.h, transform: `scale(${f.scale})`, transformOrigin: "0 0", overflow: props.open === true ? "visible" : "clip" }}
          onContextMenu={(e) => e.preventDefault()}
          {...props.on}
        >
          {props.children}
        </div>
        {props.ask !== null && <AskLayer ask={props.ask} over past={props.past} />}
      </BoxContext.Provider>
    </FrameContext.Provider>
  );
}
