// A drawer over the right of the page (SPEC §7.10): it keeps the page behind it and takes focus while open (its layer
// gives it back to its opener: app/App.tsx `DrawerLayer`). What it holds scrolls under its title, with a cue while more is below.
// Esc closes it (the store's cancel), and so does a press beside it, on the page it leaves in sight.

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useForm } from "../app/box.ts";
import type { DesignBox, GameShape, Rect, Size, Views } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { hasCorner } from "../app/corner.ts";
import { levelOf } from "../stage/level.ts";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "./Button.tsx";
import { closes, useOpenedByPress } from "./click.ts";
import { ScrollMore } from "./ScrollMore.tsx";
import { RulesControl } from "./RunBar.tsx";
import { SoundButton } from "./Sound.tsx";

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
/** The room a wide drawer's body has on a desk's box, for a view that lays itself out in it. `under`: how tall the corner over it stands (`Views.corner`), where the game has one. */
export const wideDrawer = (box: Size, under = 0): Size => ({ w: Math.floor(box.w * WIDE.across) - WIDE.sides, h: box.h - under - WIDE.head });

/** How far the shell's frame round a drawer that takes the page stands from the desk's edges: the page is seen round it, and the corner stands over it in the strip at the top. */
const FULL = { side: 28, top: 64 } as const;
/** The room in that frame, for a map that lays itself out in it: under the corner on a desk, and on a phone the whole page under its first row. */
export const fullDrawer = (box: Size, phone: boolean): Size =>
  phone ? { w: box.w - 2 * 12, h: box.h - PHONE.tap - 4 } : { w: box.w - 2 * FULL.side - 2 * 12 - 8, h: box.h - FULL.top - FULL.side - 2 * 12 - 8 };

/** How a drawer that takes the page stands: in the shell's frame, or alone at the game's own place. */
export type Full = "framed" | Rect;
const byName = (full: NonNullable<Views<GameShape>["full"]>): full is readonly string[] => Array.isArray(full);
/** How the game has that drawer take the page (`Views.full`); null for one that does not. */
export function fullOf(full: Views<GameShape>["full"], name: string, box: DesignBox): Full | null {
  if (full === undefined) return null;
  if (byName(full)) return full.includes(name) ? "framed" : null;
  return full[name]?.(box) ?? null;
}

/** From where to where a column at the page's left stands with a drawer: beside one of a game's own place as tall as it, beside the shell's frame as tall as that, and on a phone under the page's first row. */
export const besideDrawer = (full: Full | null, box: Size, phone: boolean): { readonly y: number; readonly h: number } =>
  full !== null && full !== "framed" ? { y: full.y, h: full.h } : phone ? { y: PHONE.tap, h: box.h - PHONE.tap } : { y: FULL.top, h: box.h - FULL.top - FULL.side };

/** How fast a drawer that takes the page comes up, ms: there with its first frame, and whole well before one has begun to read it. */
const COMES_MS = 120;

function CloseButton() {
  const store = useStore();
  return (
    <TipButton words={CLOSE_TIP} data-control="drawer-close" onClick={closes(() => store.openDrawer(null))} aria-label="Close">
      ✕
    </TipButton>
  );
}

/**
 * `rules` false: the drawer holds its own Rules control (the settings), so its head draws none. `wide`: on a desk, as wide
 * as `wideDrawer` says. `width`: px of the page, where what it holds asks for a width of its own (game.ts `Views.drawerRoom`).
 * `full`: over the whole page, as the act's map (game.ts `Views.full`; the owner, 2026-12-24). `beside`: what stands at the
 * page's left with it, `w` px wide, which one that takes the page gives up to it (ui/Offered.tsx).
 *
 * Under a game's corner (ui/Corner.tsx), which stays live over it: on a desk the drawer hangs under it, on a phone, where
 * height is short, its title stands in one row with it. The corner has the wiki's sign, so the drawer's head has none; one
 * that takes a desk's page has no head at all, for the sign that opened it shuts it.
 */
export function Drawer(props: { readonly title: string; readonly kind: string; readonly rules?: boolean; readonly wide?: boolean; readonly full?: Full | null; readonly width?: number | null; readonly beside?: { readonly w: number; readonly drawn: ReactNode } | null; readonly children: ReactNode }) {
  const store = useStore();
  const snap = useSnap();
  const phone = useForm() === "phone";
  const corner = hasCorner(store.game.views, snap);
  const full = props.full ?? null;
  const past = props.beside?.w ?? 0;
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  // The second of two quick presses on what opened it falls beside it, and does not shut it.
  useOpenedByPress();
  useEffect(() => {
    ref.current?.focus();
  }, []);
  const comes = full === null || levelOf(snap.shell.settings.motion) === "off" ? {} : { animation: `yard-comes ${COMES_MS}ms ease-out` };
  const dims = full === null || (full === "framed" && phone) ? {} : { background: "color-mix(in srgb, var(--ink) 62%, transparent)", ...comes };
  // It takes the keys as it opens, and no ring round the whole of it says so (a game's lead, 2026-12-24).
  const stands = { position: "absolute", zIndex: "var(--z-dialog)", outline: "none", ...comes } as const;
  const names = { ref, tabIndex: -1, role: "dialog", "aria-label": props.title, "data-region": `drawer-${props.kind}`, ...(full === null ? {} : { "data-spread": "" }) } as const;
  const beside = <div data-drawer-beside="" aria-hidden="true" onClick={closes(() => store.openDrawer(null))} style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)", ...dims }} />;
  if (full !== null && full !== "framed")
    return (
      <>
        {beside}
        <div {...names} style={{ ...stands, left: past + full.x, top: full.y, width: full.w, height: full.h }}>
          {props.children}
        </div>
        {props.beside?.drawn}
      </>
    );
  const edge = "var(--stroke) solid var(--paper)";
  const place =
    full === null
      ? { top: corner && !phone ? "var(--corner-h, 0px)" : 0, right: 0, bottom: 0, width: props.width ?? (props.wide === true && !phone ? `${100 * WIDE.across}%` : drawerWidth(phone)), borderLeft: edge }
      : phone
        ? { inset: 0, left: past }
        : { top: FULL.top, right: FULL.side, bottom: FULL.side, left: past + FULL.side, border: edge };
  return (
    <>
      {beside}
      <div
        {...names}
        className="ink"
        data-sheet={phone ? "" : undefined}
        style={{ ...stands, ...place, padding: phone ? `${corner ? 0 : 8}px 12px 0` : 12, display: "flex", flexDirection: "column", ...(phone && full === null ? { boxShadow: "-8px 0 24px var(--shadow)" } : {}) }}
      >
        {(full === null || phone || !corner) && (
          <div className="row" style={{ justifyContent: "space-between", alignItems: "center", flex: "none", ...(phone ? { flexWrap: "nowrap", minHeight: PHONE.tap } : {}), ...(phone && corner ? { paddingRight: "calc(var(--corner-w, 4px) - 4px)" } : {}) }}>
            <h2 style={phone ? { fontSize: "var(--fs-lg)" } : undefined}>{props.title}</h2>
            {/* A drawer covers the run bar's end: its Rules control and its speaker stand by the drawer's close (RunBar.tsx `BarEnd`). */}
            {corner ? (
              <CloseButton />
            ) : (
              <div className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "stretch" }}>
                {store.game.words.terms !== undefined && props.rules !== false && <RulesControl />}
                <SoundButton style={{ height: "auto" }} />
                <CloseButton />
              </div>
            )}
          </div>
        )}
        {/* What it holds scrolls under its title, and says so while more is below (ScrollMore): a long drawer, the
            settings with a game's sound among them, stood past the window's foot with nothing showing it went on. */}
        <div ref={body} style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
          {props.children}
        </div>
        <ScrollMore list={body} name={`drawer-${props.kind}`} foot />
      </div>
      {props.beside?.drawn}
    </>
  );
}
