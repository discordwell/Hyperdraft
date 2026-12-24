// A drawer over the right of the page (SPEC §7.10): it keeps the page behind it and takes focus while open (its layer
// gives it back to its opener: app/App.tsx `DrawerLayer`). What it holds scrolls under its title, with a cue while more is below.
// Esc closes it (the store's cancel).
//
// A drawer that is one picture is spread over the page instead (`SpreadDrawer`; game.ts `Views.spread`).

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useForm } from "../app/box.ts";
import type { CornerSays, DesignBox, Size, Spread } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { levelOf } from "../stage/level.ts";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "./Button.tsx";
import { closes, useOpenedByPress } from "./click.ts";
import { BAR_SIDE } from "./corner.ts";
import { at as placed } from "./place.ts";
import { ScrollMore } from "./ScrollMore.tsx";
import { Corner, RulesControl } from "./RunBar.tsx";

/** What a drawer's or a panel's close says when pointed at. */
export const CLOSE_TIP = { title: "Close", line: "Back to the game." } as const;

/**
 * The drawer's width. On a phone a sheet over most of the page, its left edge leaving a strip of the page in sight: a
 * share of the box it stands in, never of the window (inside the scaled box a `vw` is the window's, not the box's).
 * On a desk the shipped width, as it was: at most 384 and a third of the window, so narrower than a third of the box
 * in a window under 1024 wide. Regression (the YARD kit, 2026-12-19): the desk's was made a third of the box, which
 * grew every desk drawer in a window under 1024 wide (125 to 209 CSS px at 615x461: the deck's one column of cards
 * became two).
 */
export const drawerWidth = (phone: boolean): string => (phone ? "max(360px, 64%)" : "min(384px, 34vw)");

/** How much of the desk's box a wide drawer takes across, and what of it is not its body's: its padding, its edge, and over the body its head. */
const WIDE = { across: 0.84, sides: 2 * 12 + 4, head: 2 * 12 + 48 } as const;
/** The room a wide drawer's body has on a desk's box, for a view that lays itself out in it. */
export const wideDrawer = (box: Size): Size => ({ w: Math.floor(box.w * WIDE.across) - WIDE.sides, h: box.h - WIDE.head });

function CloseButton() {
  const store = useStore();
  return (
    <TipButton words={CLOSE_TIP} data-control="drawer-close" onClick={closes(() => store.openDrawer(null))} aria-label="Close">
      ✕
    </TipButton>
  );
}

/** `rules` false: the drawer holds its own Rules control (the settings), so its head draws none. */
export function Drawer(props: { readonly title: string; readonly kind: string; readonly rules?: boolean; /** On a desk, as wide as `wideDrawer` says. */ readonly wide?: boolean; readonly children: ReactNode }) {
  const store = useStore();
  const phone = useForm() === "phone";
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={props.title}
      data-region={`drawer-${props.kind}`}
      className="ink"
      data-sheet={phone ? "" : undefined}
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: props.wide === true && !phone ? `${100 * WIDE.across}%` : drawerWidth(phone), zIndex: "var(--z-dialog)", borderLeft: "var(--stroke) solid var(--paper)", padding: phone ? "8px 12px 0" : 12, display: "flex", flexDirection: "column", ...(phone ? { boxShadow: "-8px 0 24px var(--shadow)" } : {}) }}
    >
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center", flex: "none", ...(phone ? { flexWrap: "nowrap" } : {}) }}>
        <h2 style={phone ? { fontSize: "var(--fs-lg)" } : undefined}>{props.title}</h2>
        {/* A drawer covers the run bar's end: its Rules control stands by the drawer's close (RunBar.tsx `RulesControl`). */}
        {store.game.words.terms === undefined || props.rules === false ? (
          <CloseButton />
        ) : (
          <div className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "stretch" }}>
            <RulesControl />
            <CloseButton />
          </div>
        )}
      </div>
      {/* What it holds scrolls under its title, and says so while more is below (ScrollMore): a long drawer, the
          settings with a game's sound among them, stood past the window's foot with nothing showing it went on. */}
      <div ref={body} style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {props.children}
      </div>
      <ScrollMore list={body} name={`drawer-${props.kind}`} foot />
    </div>
  );
}

/** How fast a spread drawer comes up, in ms: it is asked for again and again, and in the middle of something. */
const SPREAD_MS = 90;

/**
 * A drawer that is one picture (a map), whole over the page it was opened from, which stands under it as it was. It has no
 * head and no close mark: the sign that opened it stands live in the corner over it, with the other three (ui/RunBar.tsx
 * `Corner`), and shuts it, as Escape does and a press beside it.
 */
export function SpreadDrawer(props: { readonly title: string; readonly kind: string; readonly spread: Spread; readonly box: DesignBox; readonly corner: CornerSays | null; readonly children: ReactNode }) {
  const store = useStore();
  const ref = useRef<HTMLDivElement>(null);
  // The second of the two quick presses that opened it does not shut it.
  useOpenedByPress();
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  const { at, bar } = props.spread;
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const phone = props.box.form === "phone";
  const comes = levelOf(useSnap().shell.settings.motion) === "off" ? {} : { animation: `yard-comes ${SPREAD_MS}ms ease-out` };
  return (
    <>
      <div data-region="drawer-beside" onClick={closes(() => store.openDrawer(null))} style={{ position: "absolute", left: -left, right: -right, top: 0, bottom: 0, zIndex: "var(--z-dialog)" }}>
        <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: bar, bottom: 0, background: "color-mix(in srgb, var(--ink) 62%, transparent)", ...comes }} />
      </div>
      <div ref={ref} tabIndex={-1} role="dialog" aria-label={props.title} data-region={`drawer-${props.kind}`} data-spread="" style={placed(at, { zIndex: "var(--z-dialog)", outline: "none", ...comes })}>
        {props.children}
      </div>
      {/* On the bar's own signs, as tall as the bar and as far from its end. */}
      {props.corner !== null && (
        <div data-region="corner-live" className="display" style={{ position: "absolute", top: 0, right: 0, height: Math.max(bar, phone ? PHONE.bar : 0), boxSizing: "border-box", display: "flex", alignItems: "center", padding: `0 ${BAR_SIDE}px`, borderBottom: "var(--stroke-hair) solid transparent", zIndex: "var(--z-dialog)" }}>
          <Corner says={props.corner} open={props.kind} />
        </div>
      )}
    </>
  );
}
