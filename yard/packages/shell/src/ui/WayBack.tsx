// The way back (the owner, 2026-12-24): UNDO held, right-clicked or pressed on its small arrow opens a list at the button,
// from now to where the way begins (session/lines.ts). Pointing at a line shows the page behind as it stood there, still and
// silent, and leaving it puts the page back; a press goes there, and the list stays, so that one looks and goes on, back or
// forward, until a press beside it or Escape. A finger has no pointing: its tap goes there, and another line leads on.

import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../app/context.tsx";
import type { DesignBox, Form } from "../game.ts";
import type { Line } from "../session/lines.ts";
import { PHONE } from "../theme/css.ts";
import { closes } from "./click.ts";
import { Glyph } from "./Glyph.tsx";
import { FootFades, focusQuietly } from "./Tip.tsx";

/** How long the pointer rests on a line before the page shows it, and how long it may be off every line before the page is as it stands. */
const REST_MS = 120, OFF_MS = 160;
/** The room between the list and the button, and to the page's edge, design px; the list's width, its inner edge and a line's least height, where the game says neither. */
const GAP = 6, EDGE = 8, PAD = 6;
const SHELLS = { desk: { wide: 320, tall: 30 }, phone: { wide: 264, tall: PHONE.tap } } as const;

/** The share of a line that shows at the end of a list too long for its room, fading out (`FootFades`): so one sees that there are more below. Cut through and not faded, it looked like a fault (2026-12-24). */
const CUT = 0.65;
/** The most a list takes of a room this high. */
const most = (room: number, tall: number): number => PAD + (Math.floor((room - PAD) / tall - CUT) + CUT) * tall;

/** Fewer lines than this over or under the button are too few to look along: the list stands beside it then, where it has the page's height. */
const FEW = 5;

/** A list's size, and how much of the page's top it leaves free (`GameClient.wayBack`). */
type Sized = { readonly wide: number; readonly tall: number; readonly top?: number };
type Sides = { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
/**
 * Where the list stands by a button `at` (design px): up from one in the page's lower half, down from one above, its side
 * at the button's. Beside one at about half the height of a low page, level with it (seen on a phone, 2026-12-24: over such
 * a button there was room for two lines and a half of nine).
 */
export function wayStands(box: DesignBox, at: Sides | null, { wide: width, tall, top: free = EDGE }: Sized): CSSProperties {
  const { w, h } = box.size;
  if (at === null) return { right: EDGE, top: EDGE, width, maxHeight: most(h - 2 * EDGE, tall) };
  const { left, right, top, bottom } = at, mid = (top + bottom) / 2, up = mid > h / 2, room = (up ? top - free : h - bottom - EDGE) - GAP;
  const beside = right > w / 2 ? left - GAP - width : right + GAP;
  if (room < FEW * tall && beside >= EDGE && beside + width <= w - EDGE) {
    // Half as high as it may be, both ways from the button's middle; a shorter list stands in the middle of that.
    const half = Math.min(mid - free, h - mid - EDGE);
    return { left: beside, top: mid - half, bottom: h - mid - half, height: "fit-content", marginBlock: "auto", width, maxHeight: most(2 * half, tall) };
  }
  const x = Math.min(Math.max(EDGE, right > w / 2 ? right - width : left), w - width - EDGE);
  return up ? { left: x, bottom: h - top + GAP, width, maxHeight: most(room, tall) } : { left: x, top: bottom + GAP, width, maxHeight: most(room, tall) };
}

/** `wayStands` by the button `by`, as it is seen. */
function placed(box: DesignBox, by: HTMLElement | null, sized: Sized): CSSProperties {
  const page = by?.closest<HTMLElement>('[data-region="app"]')?.getBoundingClientRect(), at = by?.getBoundingClientRect();
  if (page === undefined || at === undefined || at.width === 0) return wayStands(box, null, sized);
  const k = page.width / box.size.w;
  return wayStands(box, { left: (at.left - page.left) / k, right: (at.right - page.left) / k, top: (at.top - page.top) / k, bottom: (at.bottom - page.top) / k }, sized);
}

const ROW: CSSProperties = { display: "flex", alignItems: "center", gap: 8, width: "100%", boxSizing: "border-box", margin: 0, border: "none", borderRadius: "calc(var(--radius) / 2)", background: "transparent", color: "inherit", boxShadow: "none", clipPath: "none", transform: "none", fontSize: "var(--fs-sm)", fontWeight: 500, fontStyle: "normal", letterSpacing: "normal", lineHeight: 1.25, textAlign: "left", textTransform: "none", whiteSpace: "normal" };

export function WayBack(props: { readonly box: DesignBox }) {
  const store = useStore();
  const open = store.wayList();
  const el = useRef<HTMLDivElement>(null);
  const form = props.box.form === "phone" ? "phone" : "desk", phone = form === "phone", Own = store.game.wayBack?.Line;
  const sized = store.game.wayBack?.[form] ?? SHELLS[form];
  const [at] = useState(() => placed(props.box, open?.by ?? null, sized));
  const wait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Whether the press under way began beside the list. The hold that opened it goes on over this layer: a finger's long
  // press sends a `contextmenu` here at half a second, or a click as it lifts, and neither is a press beside the list.
  const beside = useRef(false);
  const [pointed, setPointed] = useState<number | null>(null);
  // The line pointed at, shown or about to be, and where the last press was: the list is another once one has gone, and
  // the line that comes to lie under a pointer that has not moved is not pointed at.
  const aimed = useRef<number | null>(null), asked = useRef(0), pressed = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const rows = (): readonly HTMLElement[] => [...(el.current?.querySelectorAll<HTMLElement>("[data-way]") ?? [])];
  useLayoutEffect(() => {
    const here = el.current?.querySelector<HTMLElement>('[aria-current="step"]') ?? null;
    if (here !== null) focusQuietly(here);
    const by = open?.by ?? null;
    return () => {
      clearTimeout(wait.current);
      // The page is inert until this change is drawn, and nothing in it takes the focus before.
      queueMicrotask(() => by?.isConnected === true && focusQuietly(by));
    };
  }, []);
  // The line one stands at now is in sight, wherever one has gone.
  const stands = open?.list.at;
  useLayoutEffect(() => void el.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ block: "nearest" }), [stands]);
  // Escape shuts it wherever the keys are.
  useEffect(() => {
    const shut = (e: globalThis.KeyboardEvent): void => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      store.closeWay();
    };
    window.addEventListener("keydown", shut, { capture: true });
    return () => window.removeEventListener("keydown", shut, { capture: true });
  }, [store]);
  if (open === null) return null;
  const { lines, ends } = open.list;
  const shows = (line: Line | null, ms: number): void => {
    clearTimeout(wait.current);
    const to = (aimed.current = line?.at ?? null), mine = ++asked.current;
    // Where the last page took long to come, the pointer has gone on since, and that is only told before the next picture:
    // the lines it ran over are not shown one after the other.
    const rests = (): void => {
      if (asked.current !== mine || el.current === null) return;
      setPointed(to);
      store.peek(to);
    };
    wait.current = setTimeout(() => requestAnimationFrame(rests), ms);
  };
  const points = (e: PointerEvent, line: Line): void => {
    // A click says where it was in whole px, a move in parts of one.
    if (e.pointerType !== "mouse" || (pressed.current !== null && Math.abs(pressed.current.x - e.clientX) < 1 && Math.abs(pressed.current.y - e.clientY) < 1)) return;
    pressed.current = null;
    if (aimed.current !== line.at) shows(line, REST_MS);
  };
  /** A press goes there: the page does not turn under it to show what is about to come. Regression (2026-12-27, in a browser): it did, between the press and its release, and the press was nobody's. */
  const holds = (): void => {
    clearTimeout(wait.current);
    asked.current++;
  };
  const goes = (e: MouseEvent, line: Line): void => {
    holds();
    pressed.current = { x: e.clientX, y: e.clientY };
    aimed.current = null;
    setPointed(null);
    store.goTo(line.at);
  };
  const onKeyDown = (e: KeyboardEvent): void => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    e.stopPropagation();
    const all = rows(), next = Math.min(Math.max(0, all.indexOf(document.activeElement as HTMLElement) + step), all.length - 1);
    all[next]?.focus();
    shows(lines[next] ?? null, 0);
  };
  return (
    <div data-region="way-back" style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-dialog) + 2)" }}>
      <div
        data-way-beside=""
        style={{ position: "absolute", inset: 0 }}
        onPointerDown={() => void (beside.current = true)}
        onClick={(e) => beside.current && closes(() => store.closeWay())(e)}
        onContextMenu={(e) => (e.preventDefault(), beside.current && store.closeWay())}
      />
      <div
        ref={el}
        role="menu"
        aria-label="The way back"
        className="tip"
        onKeyDown={onKeyDown}
        onPointerLeave={(e) => e.pointerType === "mouse" && shows(null, OFF_MS)}
        style={{ position: "absolute", ...at, boxSizing: "border-box", padding: PAD, overflowY: "auto", scrollPaddingBlock: sized.tall, overscrollBehavior: "contain", border: "var(--stroke) solid var(--line)", boxShadow: "var(--shadow-hard)" }}
      >
        {lines.map((l) => (
          <button
            key={l.at}
            type="button"
            role="menuitem"
            data-way={l.at}
            data-way-where={l.where}
            {...(Own === undefined ? {} : { "aria-label": l.says })}
            {...(l.where === "here" ? { "aria-current": "step" as const } : {})}
            onPointerEnter={(e) => points(e, l)}
            onPointerMove={(e) => points(e, l)}
            onPointerDown={holds}
            onClick={(e) => goes(e, l)}
            style={{ ...ROW, minHeight: sized.tall, padding: phone ? "4px 8px" : "3px 8px", cursor: "pointer", ...(l.where === "ahead" ? { opacity: 0.62 } : {}), ...(pointed === l.at ? { background: "color-mix(in srgb, currentColor 18%, transparent)", opacity: 1 } : {}), ...(l.where === "here" ? { fontWeight: 700, boxShadow: "inset 3px 0 0 currentColor" } : {}) }}
          >
            {Own !== undefined ? (
              <Own line={l} {...open.on(l.at)} />
            ) : (
              <>
                <span aria-hidden="true" style={{ flex: "none", width: 20, height: 20, display: "grid", placeItems: "center" }}>
                  {l.sign !== null && store.game.glyphs[l.sign] !== undefined && <Glyph name={l.sign} size={18} />}
                </span>
                <span>{l.says}</span>
              </>
            )}
          </button>
        ))}
        <p style={{ margin: 0, padding: "6px 8px 4px 36px", fontSize: "var(--fs-xs)", lineHeight: 1.25, opacity: 0.8 }}>{ends}</p>
        <FootFades pad={{ x: PAD, y: PAD }} />
      </div>
    </div>
  );
}
