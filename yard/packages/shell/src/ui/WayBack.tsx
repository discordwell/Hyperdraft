// The way back (the owner, 2026-12-24): UNDO held, right-clicked or pressed on its small arrow opens a list at the button,
// from now to where the way begins (session/lines.ts). Pointing at a line shows the page behind as it stood there, still and
// silent, and leaving it puts the page back; a press goes there, and the list stays, so that one looks and goes on, back or
// forward, until a press beside it or Escape. A finger has no pointing: its tap goes there, and another line leads on.

import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../app/context.tsx";
import type { DesignBox } from "../game.ts";
import type { Line } from "../session/lines.ts";
import { PHONE } from "../theme/css.ts";
import { closes } from "./click.ts";
import { Glyph } from "./Glyph.tsx";
import { focusQuietly } from "./Tip.tsx";

/** How long the pointer rests on a line before the page shows it, and how long it may be off every line before the page is as it stands. */
const REST_MS = 120, OFF_MS = 160;
/** The room between the list and the button, and to the page's edge, design px; the list's width. */
const GAP = 6, EDGE = 8, WIDE = { desk: 320, phone: 264 } as const;

/** Where the list stands: up from a button in the page's lower half, down from one above, its side at the button's. */
function placed(box: DesignBox, by: HTMLElement | null): CSSProperties {
  const { w, h } = box.size, width = WIDE[box.form === "phone" ? "phone" : "desk"];
  const page = by?.closest<HTMLElement>('[data-region="app"]')?.getBoundingClientRect(), at = by?.getBoundingClientRect();
  if (page === undefined || at === undefined || at.width === 0) return { right: EDGE, top: EDGE, width, maxHeight: h - 2 * EDGE };
  const k = page.width / w, [left, right, top, bottom] = [(at.left - page.left) / k, (at.right - page.left) / k, (at.top - page.top) / k, (at.bottom - page.top) / k];
  const x = Math.min(Math.max(EDGE, right > w / 2 ? right - width : left), w - width - EDGE);
  return (top + bottom) / 2 > h / 2 ? { left: x, bottom: h - top + GAP, width, maxHeight: top - GAP - EDGE } : { left: x, top: bottom + GAP, width, maxHeight: h - bottom - GAP - EDGE };
}

const ROW: CSSProperties = { display: "flex", alignItems: "center", gap: 8, width: "100%", boxSizing: "border-box", margin: 0, border: "none", borderRadius: "calc(var(--radius) / 2)", background: "transparent", color: "inherit", boxShadow: "none", clipPath: "none", transform: "none", fontSize: "var(--fs-sm)", fontWeight: 500, fontStyle: "normal", letterSpacing: "normal", lineHeight: 1.25, textAlign: "left", textTransform: "none", whiteSpace: "normal" };

export function WayBack(props: { readonly box: DesignBox }) {
  const store = useStore();
  const open = store.wayList();
  const el = useRef<HTMLDivElement>(null);
  const [at] = useState(() => placed(props.box, open?.by ?? null));
  const wait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [pointed, setPointed] = useState<number | null>(null);
  const phone = props.box.form === "phone";
  const rows = (): readonly HTMLElement[] => [...(el.current?.querySelectorAll<HTMLElement>("[data-way]") ?? [])];
  useLayoutEffect(() => {
    const here = el.current?.querySelector<HTMLElement>('[aria-current="step"]') ?? null;
    here?.scrollIntoView({ block: "nearest" });
    if (here !== null) focusQuietly(here);
    const by = open?.by ?? null;
    return () => {
      clearTimeout(wait.current);
      if (by?.isConnected === true) focusQuietly(by);
    };
  }, []);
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
    wait.current = setTimeout(() => {
      setPointed(line?.at ?? null);
      store.peek(line?.at ?? null);
    }, ms);
  };
  const goes = (line: Line): void => {
    clearTimeout(wait.current);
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
      <div data-way-beside="" style={{ position: "absolute", inset: 0 }} onClick={closes(() => store.closeWay())} onContextMenu={(e) => (e.preventDefault(), store.closeWay())} />
      <div
        ref={el}
        role="menu"
        aria-label="The way back"
        className="tip"
        onKeyDown={onKeyDown}
        onPointerLeave={(e) => e.pointerType === "mouse" && shows(null, OFF_MS)}
        style={{ position: "absolute", ...at, boxSizing: "border-box", padding: 6, overflowY: "auto", overscrollBehavior: "contain", border: "var(--stroke) solid var(--line)", boxShadow: "var(--shadow-hard)" }}
      >
        {lines.map((l) => (
          <button
            key={l.at}
            type="button"
            role="menuitem"
            data-way={l.at}
            data-way-where={l.where}
            {...(l.where === "here" ? { "aria-current": "step" as const } : {})}
            onPointerEnter={(e) => e.pointerType === "mouse" && shows(l, REST_MS)}
            onClick={() => goes(l)}
            style={{ ...ROW, minHeight: phone ? PHONE.tap : 30, padding: phone ? "4px 8px" : "3px 8px", cursor: "pointer", ...(l.where === "ahead" ? { opacity: 0.62 } : {}), ...(pointed === l.at ? { background: "color-mix(in srgb, currentColor 18%, transparent)", opacity: 1 } : {}), ...(l.where === "here" ? { fontWeight: 700, boxShadow: "inset 3px 0 0 currentColor" } : {}) }}
          >
            <span aria-hidden="true" style={{ flex: "none", width: 20, height: 20, display: "grid", placeItems: "center" }}>
              {l.sign !== null && store.game.glyphs[l.sign] !== undefined && <Glyph name={l.sign} size={18} />}
            </span>
            <span>{l.says}</span>
          </button>
        ))}
        <p style={{ margin: 0, padding: "6px 8px 4px 36px", fontSize: "var(--fs-xs)", lineHeight: 1.25, opacity: 0.8 }}>{ends}</p>
      </div>
    </div>
  );
}
