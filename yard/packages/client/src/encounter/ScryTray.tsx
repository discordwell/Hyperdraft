// The scry tray (SPEC §6.6): a panel over the stage's lower part, as wide as what it holds, with the stage behind it a
// step darker; the hand stays drawn under Hand's veil, dimmed and not playable, so nothing looks like the turn ended.
// The owner's first game (2026-12-06): "when I play two cards why does my turn end? ... One energy cost and then my turn
// is over." The old tray covered the hand with one card, a narrow dashed slot and "PUT IT IN YOUR WINDOW, OR DISCARD IT".
// Its title is SCRY and how many more are coming (the observation's `pending.remaining`; it carries no total), and one
// plain line says what each option does. The revealed card stands at reading size on the left; to its right the cards
// already known on top of the draw pile (the window, rule 85), front first, with a labelled place before, between and
// after them (DRAW 1ST, 2ND, ...) and DISCARD at the end. Each place sends scryPlace at its index. Left and Right move
// a caret between the places, Enter places there, Backspace discards; the keys are keycaps shown only while the
// keyboard was the last input. The title, the line and the controls' words are the choice's prompt
// (`data-words="prompt"`); the cards' names count as cards.

import type { ReactNode, PointerEvent as ReactPointerEvent } from "react";
import { useState, useSyncExternalStore } from "react";
import type { EncounterView } from "@yard/core";
import { actionKey } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { caretOf } from "./caret.ts";
import { designPoint } from "./drag.ts";
import { skin } from "../shared/theme/skin.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** Each place's name, its tooltip's title and its accessible name: "Draw it 1st", "Draw it 2nd, after Case File". */
export function gapName(names: readonly string[], i: number): string {
  if (i === 0) return names.length === 0 ? "Draw it 1st" : `Draw it 1st, before ${names[0]}`;
  return `Draw it ${ordinal(i + 1).toLowerCase()}, after ${names[i - 1]}`;
}

/** A place's ordinal in the draw order: 1ST, 2ND, 3RD, 4TH ... */
export function ordinal(n: number): string {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "TH" : n % 10 === 1 ? "ST" : n % 10 === 2 ? "ND" : n % 10 === 3 ? "RD" : "TH";
  return `${n}${suffix}`;
}

/**
 * A bridge until the one scry panel is drawn (2026-12-06, BRIEF 5.12; rules 86-90: a scry shows every card at once
 * and takes one answer): the tray places the first revealed card at place `at` of the window, or discards it, and
 * keeps the other revealed cards after the window in the order revealed, all in one answer.
 */
export function scryBridgeKey(p: Extract<NonNullable<EncounterView["pending"]>, { choice: "scryPlace" }>, at: number | "discard"): string {
  const win = p.window.map((c) => c.uid);
  const [first, ...rest] = p.revealed.map((c) => c.uid);
  const window = at === "discard" || first === undefined ? [...win, ...rest] : [...win.slice(0, at), first, ...win.slice(at), ...rest];
  return actionKey({ t: "scryPlace", window });
}

/** The choice's one line: what each option does, in the player's words (no "window"). */
export function scryLine(windowCards: number): string {
  return windowCards === 0 ? "Keep it on top of your draw pile, or discard it." : "Keep it on top of your draw pile, in the place you pick, or discard it.";
}

export function ScryTray(props: { readonly m: EncounterModel }) {
  const store = useStore();
  useSnap();
  const caret = caretOf(store);
  const at0 = useSyncExternalStore(caret.subscribe, caret.get, caret.get);
  // Dragging the revealed card (SPEC §6.6: "Press a gap, or drag the card into it"): it follows the pointer in
  // design pixels, the place under it takes the caret, and the drop places it there or in the bin.
  // Regression (2026-12-03, VERIFY-client defect 12): the card did not follow the pointer and a drop placed nothing.
  const [held, setHeld] = useState<{ readonly x: number; readonly y: number; readonly dx: number; readonly dy: number } | null>(null);
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice !== "scryPlace" || !props.m.live) return null;
  const card = p.revealed[0]!;
  const u = layout.u;
  const big = { w: Math.round(layout.card.w * 0.92), h: Math.round(layout.card.h * 0.92) };
  const small = { w: Math.round(layout.card.w * 0.66), h: Math.round(layout.card.h * 0.66) };
  const pad = 10;
  const left = layout.leftColumn.x;
  const right = layout.clip.x + layout.clip.w;
  const h = big.h + 2 * pad + 2 * skin.stroke.heavy;
  const tray = { x: left, y: layout.bottom.y - h - 8, w: right - left, h };
  const win = enc.window;
  const names = win.map((c) => c.name);
  const caretAt = Math.min(at0, win.length);
  /** The place index or "discard" under a client point, read from the elements there. */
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
      if (at !== null) store.press(scryBridgeKey(p, at));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const glyph = Math.max(16, 26 * u);
  const place = (i: number) => (
    <span key={`gap${i}`} data-scry-at={i} style={{ display: "contents" }}>
      <Place actionKey={scryBridgeKey(p, i)} name={gapName(names, i)} at={i} glyph={glyph} wide={held !== null} h={small.h} caret={caretAt === i} />
    </span>
  );
  return (
    <>
      {/* The stage behind the panel goes back a step, so what the panel stands over reads as behind it, not cut. */}
      <div data-scry-scrim="true" aria-hidden="true" style={at(layout.stage, { zIndex: "var(--z-dialog)", background: "var(--ink)", opacity: 0.45, pointerEvents: "none" })} />
      <div data-region="scry-tray" className="ink" role="dialog" aria-label={`Scry: place ${card.name}`} style={at(tray, { width: "fit-content", maxWidth: tray.w, zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", boxShadow: "var(--shadow-hard)", padding: pad, display: "flex", gap: 14, alignItems: "stretch" })}>
        <Revealed name={card.name} onPointerDown={grab} hidden={held !== null} uid={card.uid}>
          <Card face={card} act={props.m.act} w={big.w} h={big.h} tips />
        </Revealed>
        <div className="col" style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <div data-choice-prompt="scryPlace" data-words="prompt" className="col" style={{ gap: 2 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="display spot" data-choice-title="true" style={{ fontSize: "var(--fs-xl)", lineHeight: 1 }}>
                SCRY
              </span>
              <Remaining n={p.revealed.length - 1} glyph={glyph * 0.8} />
              {["←", "→", "⏎", "⌫"].map((k) => (
                <span key={k} className="keycap" aria-hidden="true" style={{ position: "static" }}>
                  {k}
                </span>
              ))}
            </span>
            <span data-choice-line="true" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.2 }}>
              {scryLine(win.length)}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, overflowX: "auto", paddingBottom: 2, flex: 1 }}>
            {place(0)}
            {win.map((c, i) => (
              <span key={c.uid} style={{ display: "contents" }}>
                <span data-card-uid={c.uid} style={{ flex: "none" }}>
                  <Card face={c} act={props.m.act} w={small.w} h={small.h} />
                </span>
                {place(i + 1)}
              </span>
            ))}
            <span data-scry-at="discard" style={{ display: "contents" }}>
              <Bin actionKey={scryBridgeKey(p, "discard")} name={card.name} glyph={glyph} h={small.h} />
            </span>
          </div>
        </div>
        {held !== null && (
          <div data-scry-held="true" style={{ position: "absolute", left: 0, top: 0, transform: `translate(${held.x - held.dx - tray.x - skin.stroke.heavy}px, ${held.y - held.dy - tray.y - skin.stroke.heavy}px) rotate(-3deg)`, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
            <Card face={card} act={props.m.act} w={small.w} h={small.h} />
          </div>
        )}
      </div>
    </>
  );
}

/** The revealed card, dragged into a place: its words are its tooltip. */
function Revealed(props: { readonly name: string; readonly uid: number; readonly hidden: boolean; readonly onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void; readonly children: ReactNode }) {
  const tip = useTip({ title: `${props.name}, revealed`, line: "Press a place on top of your draw pile, or DISCARD. You can drag it there too." });
  return (
    <div {...tip} data-scry-card={props.uid} onPointerDown={(e) => (tip.onPointerDown(e), props.onPointerDown(e))} style={{ flex: "none", cursor: "grab", touchAction: "none", visibility: props.hidden ? "hidden" : "visible" }}>
      {props.children}
    </div>
  );
}

/** How many are still to come: the draw pile's glyph and "2 MORE"; nothing for the last one. */
function Remaining(props: { readonly n: number; readonly glyph: number }) {
  const tip = useTip({ title: `${props.n} more to see`, line: "Each one after this is placed the same way." });
  if (props.n === 0) return null;
  return (
    <span data-remaining={props.n} {...tip} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "var(--font-display)", fontSize: "var(--fs-lg)", letterSpacing: "var(--track-display)", lineHeight: 1 }}>
      <Sym name="deck" size={props.glyph} label={`${props.n} more to see`} />
      {props.n} MORE
    </span>
  );
}

/**
 * A place on top of the draw pile: a card-tall dashed slot reading DRAW and its ordinal (the eye, the window's glyph in
 * the left column, on the first). Screen look 2's unlabelled slot read as nothing to a first-time player (2026-12-06).
 */
function Place(props: { readonly actionKey: string | null; readonly name: string; readonly at: number; readonly glyph: number; readonly wide: boolean; readonly h: number; readonly caret: boolean }) {
  const tip = useTip({ title: props.name, line: props.at === 0 ? "On top of your draw pile: the next card you draw." : "On your draw pile, under the cards before it." });
  return (
    <ActionButton tip={tip} actionKey={props.actionKey} style={{ minWidth: 0, width: props.wide ? 84 : 68, height: props.h, padding: 0, flex: "none", borderStyle: "dashed", borderWidth: "var(--stroke)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, lineHeight: 1, outline: props.caret ? "var(--stroke-heavy) solid var(--spot)" : undefined }}>
      <span className="sr-only">{props.name}</span>
      {props.at === 0 && <Sym name="eye" size={props.glyph * 0.8} />}
      <span aria-hidden="true" data-words="prompt" style={{ fontSize: "var(--fs-xs)" }}>
        DRAW
      </span>
      <span aria-hidden="true" data-words="prompt" style={{ fontSize: "var(--fs-lg)" }}>
        {ordinal(props.at + 1)}
      </span>
    </ActionButton>
  );
}

/** DISCARD at the end of the row: the discard pile's glyph and the word. */
function Bin(props: { readonly actionKey: string | null; readonly name: string; readonly glyph: number; readonly h: number }) {
  const tip = useTip({ title: "Discard it", line: `${props.name} goes into your discard pile.` });
  return (
    <ActionButton tip={tip} actionKey={props.actionKey} style={{ height: props.h, minWidth: 96, flex: "none", marginLeft: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
      <Sym name="discard" size={props.glyph * 1.2} />
      <span data-words="prompt" style={{ fontSize: "var(--fs-md)" }}>
        DISCARD
      </span>
    </ActionButton>
  );
}
