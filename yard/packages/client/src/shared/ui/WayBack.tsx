// The way back: UNDO held, or right-clicked, opens it above the button (Undo.tsx). A press on a line goes there, back or
// forward again, and the list stays, so that he looks and goes on until a press beside it or Escape.

import type { KeyboardEvent } from "react";
import { useEffect, useRef } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import type { Frame } from "../layout/screens.ts";
import { Art } from "./Art.tsx";
import { Beside } from "./Beside.tsx";
import { undoAt } from "./Undo.tsx";

/** Its width on a desk and on a phone, and what it keeps from the button and from the page's edge. */
const WIDE = { desk: 300, phone: 264 } as const;
const GAP = 8;

export function WayBack(props: { readonly frame: Frame }) {
  const store = useStore();
  const { screen, obs } = useSnap();
  const list = useRef<HTMLDivElement>(null);
  const way = store.way();
  const here = way?.lines.find((l) => l.where === "here")?.at;
  useEffect(() => {
    const line = list.current?.querySelector<HTMLElement>("[aria-current]");
    line?.focus({ preventScroll: true });
    line?.scrollIntoView?.({ block: "nearest" });
  }, [here]);
  if (way === null) return null;
  const at = undoAt(props.frame, screen);
  const wide = WIDE[props.frame.form === "phone" ? "phone" : "desk"];
  const onKeyDown = (e: KeyboardEvent): void => {
    const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (by === 0) return;
    e.preventDefault();
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("[data-way]") ?? [])];
    rows[Math.max(0, Math.min(rows.length - 1, rows.indexOf(document.activeElement as HTMLElement) + by))]?.focus();
  };
  return (
    <div data-region="way-back" style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-dialog) + 1)", pointerEvents: "none" }}>
      <Beside shut={() => store.openWay(false)} style={{ zIndex: "auto", pointerEvents: "auto" }} />
      <div
        ref={list}
        role="menu"
        aria-label="The way back"
        className="way-back"
        onKeyDown={onKeyDown}
        style={{ left: Math.max(GAP, at.x + at.w - wide), bottom: props.frame.size.h - at.y + GAP, width: wide, maxHeight: at.y - 2 * GAP }}
      >
        {way.lines.map((l) => (
          <button key={l.at} type="button" role="menuitem" data-way={l.at} data-where={l.where} aria-current={l.where === "here" ? "step" : undefined} onClick={() => store.goTo(l.at)}>
            <b>{l.day === null ? "" : `Day ${l.day}`}</b>
            <span>
              {l.says}
              {l.took.map((x, i) => (
                <span key={i} className="way-took">
                  {x.art !== null && (
                    <i>
                      <Art assetKey={x.art} act={obs?.run.act ?? 1} fit={x.art.startsWith("relic/") ? "contain" : "cover"} />
                    </i>
                  )}
                  {x.name}
                </span>
              ))}
            </span>
          </button>
        ))}
        <p>{way.ends}</p>
      </div>
    </div>
  );
}
