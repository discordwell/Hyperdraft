// The scry tray (SPEC §6.6): it covers the left column and the hand with a
// heavy spot frame. The revealed card stands at reading size on the left with
// how many are still to come; the window runs to its right, front first, with
// a gap before, between and after its cards and a DISCARD bin at the end.
// Each gap sends scryPlace at its index. Left and Right move a caret between
// the gaps, Enter places there, Backspace discards.

import type { PointerEvent as ReactPointerEvent } from "react";
import { useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { caretOf } from "./caret.ts";
import { designPoint } from "./drag.ts";
import { skin } from "../shared/theme/skin-a.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** Each gap's name for screen readers: "First in window", "Before Case File", "After Case File". */
export function gapName(names: readonly string[], i: number): string {
  if (names.length === 0) return "First in window";
  if (i === 0) return `First in window, before ${names[0]}`;
  if (i === names.length) return `After ${names[i - 1]}, last in window`;
  return `Between ${names[i - 1]} and ${names[i]}`;
}

export function ScryTray(props: { readonly m: EncounterModel }) {
  const store = useStore();
  useSnap();
  const caret = caretOf(store);
  const at0 = useSyncExternalStore(caret.subscribe, caret.get, caret.get);
  // Dragging the revealed card (SPEC §6.6: "Press a gap, or drag the card into it"): it follows the pointer in
  // design pixels, the gap under it takes the caret, and the drop places it there or in the bin.
  // Regression (2026-12-03, VERIFY-client defect 12): the card did not follow the pointer and a drop placed nothing.
  const [held, setHeld] = useState<{ readonly x: number; readonly y: number; readonly dx: number; readonly dy: number } | null>(null);
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice !== "scryPlace" || !props.m.live) return null;
  const left = layout.leftColumn;
  const right = layout.hand.x + layout.hand.w;
  const tray = { x: left.x, y: left.y, w: right - left.x, h: left.h };
  const win = enc.window;
  const names = win.map((c) => c.name);
  const big = layout.card;
  const small = { w: Math.round(big.w * 0.72), h: Math.round(big.h * 0.72) };
  const caretAt = Math.min(at0, win.length);
  /** The gap index or "discard" under a client point, read from the elements there. */
  const dropAt = (cx: number, cy: number): number | "discard" | null => {
    const el = document.elementFromPoint(cx, cy)?.closest<HTMLElement>("[data-scry-at]");
    const v = el?.dataset["scryAt"];
    return v === undefined ? null : v === "discard" ? "discard" : Number(v);
  };
  const grab = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p0 = designPoint(e.clientX, e.clientY);
    const corner = designPoint(r.left, r.top);
    const dx = p0.x - corner.x;
    const dy = p0.y - corner.y;
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      moved = true;
      const p = designPoint(ev.clientX, ev.clientY);
      setHeld({ x: p.x, y: p.y, dx, dy });
      const at = dropAt(ev.clientX, ev.clientY);
      if (typeof at === "number") caret.set(at);
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setHeld(null);
      if (!moved) return;
      const at = dropAt(ev.clientX, ev.clientY);
      const key = at === null ? null : keyOf(obs, "scryPlace", (a) => a.at === at);
      if (key !== null) store.press(key);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const gap = (i: number) => (
    <span key={`gap${i}`} data-scry-at={i} style={{ display: "contents" }}>
      <ActionButton actionKey={keyOf(obs, "scryPlace", (a) => a.at === i)} className="enc-gap" style={{ minWidth: 44, width: held !== null ? 64 : 44, height: small.h, padding: 0, flex: "none", borderStyle: "dashed", outline: caretAt === i ? "var(--stroke-heavy) solid var(--spot)" : undefined }}>
        <span className="sr-only">{gapName(names, i)}</span>
        <span aria-hidden="true" style={{ writingMode: "vertical-rl", fontSize: "var(--fs-sm)" }}>
          {i === 0 ? "FRONT ▾" : "HERE ▾"}
        </span>
      </ActionButton>
    </span>
  );
  return (
    <div data-region="scry-tray" className="ink" role="dialog" aria-label={`Scry: place ${p.card.name}`} style={at(tray, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", padding: 8, display: "flex", gap: 14, alignItems: "stretch" })}>
      <div className="col" style={{ flex: "none", gap: 4, alignItems: "flex-start" }}>
        <span className="enc-line">REVEALED · DRAG IT, OR PRESS A GAP</span>
        <div data-scry-card={p.card.uid} onPointerDown={grab} style={{ cursor: "grab", touchAction: "none", visibility: held !== null ? "hidden" : "visible" }}>
          <Card face={p.card} act={props.m.act} w={big.w} h={Math.min(big.h, tray.h - 54)} tips />
        </div>
        <span className="enc-line" data-remaining={p.remaining}>
          {p.remaining === 0 ? "THE LAST ONE" : `${p.remaining} MORE TO REVEAL`}
        </span>
      </div>
      <div className="col" style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <span className="enc-line">PUT IT IN YOUR WINDOW, OR DISCARD IT · ← → ENTER · BACKSPACE DISCARDS</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6, overflowX: "auto", paddingBottom: 4, flex: 1 }}>
          {gap(0)}
          {win.map((c, i) => (
            <span key={c.uid} style={{ display: "contents" }}>
              <span data-card-uid={c.uid} style={{ flex: "none" }}>
                <Card face={c} act={props.m.act} w={small.w} h={small.h} />
              </span>
              {gap(i + 1)}
            </span>
          ))}
          <span data-scry-at="discard" style={{ display: "contents" }}>
            <ActionButton actionKey={keyOf(obs, "scryPlace", (a) => a.at === "discard")} style={{ height: small.h, minWidth: 96, flex: "none", marginLeft: 12 }}>
              DISCARD
            </ActionButton>
          </span>
        </div>
      </div>
      {held !== null && (
        <div data-scry-held="true" style={{ position: "absolute", left: 0, top: 0, transform: `translate(${held.x - held.dx - tray.x - skin.stroke.heavy}px, ${held.y - held.dy - tray.y - skin.stroke.heavy}px) rotate(-3deg)`, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
          <Card face={p.card} act={props.m.act} w={small.w} h={small.h} />
        </div>
      )}
    </div>
  );
}
