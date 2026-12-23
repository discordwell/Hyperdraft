// The scry panel (2026-12-06, BRIEF 5.12; rules 85 to 90). The owner: "When I scry it should pop out and then I see
// all the cards at once. I don't have to click through them one by one. And remember that it's stacking." and "If you
// then add additional, it should show you where you've placed the cards and your extra cards." It pops out over the
// fight, the stage behind it a step darker and the hand drawn under its veil (the hand stays: a covered hand read as
// the turn over, 2026-12-06). One row holds every card the scry shows, the draw order by place and by number (1 is
// drawn next): first the cards an earlier scry placed, each numbered on paper with the window's eye, then the new
// ones, numbered on the spot colour. A scry that shuffles the discard pile in (rule 90) marks no card for it: the
// owner, 2026-12-06 (BRIEF 5.14): "Cards that came in after the shuffle don't need to be specifically marked. You can
// just shuffle."; the pile counters show the shuffle. Drag a card to its place or into the discard tray; or tap a card
// and then where it goes; or keys: a number picks that card, Left and Right move it, Backspace sends it to the tray
// or back, Enter is DONE. Any card can go to the tray, an earlier one too, and comes back until DONE; nothing moves
// until then. A right-click or a long-press still holds a card's words with its upgrade. The title, the line and DONE are the choice's prompt (`data-words`). The
// card that scries stands first, apart from the row, so its words read while the cards are arranged (scry look,
// defect 3, 2026-12-06); a scry that turned up nothing shows the window alone (rule 86, defect 5).

import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { CardUid, CardView } from "@yard/core";
import { sound } from "../audio/door.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { paced } from "../shared/app/pace.ts";
import { TURNED } from "../shared/timeline/durations.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Card, CardBack } from "../shared/ui/card/Card.tsx";
import { swallowReleaseClick } from "../shared/ui/click.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { tips, useTip } from "../shared/ui/Tip.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { PHONE } from "../shared/layout/phone.ts";
import { designPoint } from "./drag.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import type { Arrangement, ScryGeometry, ScryPending } from "./scry.ts";
import { answerKey, arrangerOf, discard, fresh, gapAt, moveTo, pick, scryGeometry, shownOf, slotRect, trayRect, trayStack, unchanged } from "./scry.ts";

/** A pointer drag of one card: where it is (panel pixels), where it was grabbed, and where a drop would put it. */
type Held = { readonly uid: CardUid; readonly x: number; readonly y: number; readonly dx: number; readonly dy: number; readonly to: number | "tray" | null };

/** The choice's one line, in the player's words. */
export const SCRY_LINE = "The top of your draw pile. Drag to order: 1 is drawn next.";

/** Whether the `n` cards the scry `of` turned up are still being turned over; each is heard as it turns. */
function useTurning(of: string | null, n: number): boolean {
  const [seen, setSeen] = useState<string | null>(null);
  useEffect(() => {
    if (of === null) return setSeen(null);
    for (let k = 0; k < n; k++) sound("flip", { nth: k, inMs: paced(TURNED.in + TURNED.apart * k) });
    const timer = setTimeout(() => setSeen(of), paced(TURNED.in + TURNED.apart * n + TURNED.turn));
    return () => clearTimeout(timer);
  }, [of, n]);
  return of !== null && seen !== of;
}

export function ScryPanel(props: { readonly m: EncounterModel }) {
  const store = useStore();
  useSnap();
  const arranger = arrangerOf(store);
  useSyncExternalStore(arranger.subscribe, arranger.version, arranger.version);
  const [held, setHeld] = useState<Held | null>(null);
  const { enc, layout } = props.m;
  const p = props.m.live && enc.pending?.choice === "scryPlace" ? enc.pending : null;
  const turning = useTurning(p === null ? null : p.revealed.map((c) => c.uid).join(), p?.revealed.length ?? 0);
  if (p === null) return null;
  const a = arranger.of(p);
  const shown = shownOf(p);
  const face = new Map(shown.map((c) => [c.uid, c] as const));
  const isNew = new Set(p.revealed.map((c) => c.uid));
  const turns = (uid: CardUid) => (turning && isNew.has(uid) ? p.revealed.findIndex((c) => c.uid === uid) : null);
  const g = scryGeometry(layout, shown.length, p.by !== null);
  const tray = trayRect(g);
  const set = (next: Arrangement) => arranger.set(next);
  /** Panel pixels from a client point. */
  const local = (cx: number, cy: number) => {
    const d = designPoint(cx, cy);
    return { x: d.x - g.panel.x, y: d.y - g.panel.y };
  };
  const inTray = (x: number, y: number) => x >= tray.x - 8 && x <= tray.x + tray.w + 8 && y >= tray.y && y <= tray.y + tray.h;
  const dropAt = (x: number, y: number): number | "tray" | null => (inTray(x, y) ? "tray" : gapAt(g, a.kept.length, x, y));
  /** A tap on a kept card's left or right half with another card picked: the picked one goes before or after it. */
  const tapKept = (uid: CardUid, i: number, x: number) => {
    if (a.picked === null || a.picked === uid) return set(pick(a, uid));
    const r = slotRect(g, i);
    set(moveTo(a, a.picked, x < r.x + r.w / 2 ? i : i + 1));
  };
  const tapTray = (uid: CardUid | null) => {
    if (a.picked !== null && a.kept.includes(a.picked)) return set(discard(a, a.picked));
    if (uid !== null) set(pick(a, uid));
  };
  const tapRow = (x: number, y: number) => {
    if (a.picked === null) return;
    const gap = gapAt(g, a.kept.length, x, y);
    if (gap !== null) set(moveTo(a, a.picked, gap));
  };
  const grab = (uid: CardUid) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const box = e.currentTarget.getBoundingClientRect();
    const p0 = local(e.clientX, e.clientY);
    const corner = local(box.left, box.top);
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      // A card lifted is no press to read (Tip.tsx `lifted`).
      if (!moved) tips.lifted(e.pointerId);
      moved = true;
      const q = local(ev.clientX, ev.clientY);
      setHeld({ uid, x: q.x, y: q.y, dx: p0.x - corner.x, dy: p0.y - corner.y, to: dropAt(q.x, q.y) });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move, { capture: true });
      window.removeEventListener("pointerup", up, { capture: true });
      window.removeEventListener("pointercancel", cancel, { capture: true });
      window.removeEventListener("orientationchange", cancel);
      document.removeEventListener("visibilitychange", hidden);
      setHeld(null);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      if (!moved) return;
      // The click a mouse drag's release makes is not a tap, wherever it lands (a touch drag makes none).
      swallowReleaseClick();
      const q = local(ev.clientX, ev.clientY);
      const to = dropAt(q.x, q.y);
      const now = arranger.of(p);
      if (to === "tray") set(discard(now, uid));
      else if (to !== null) set(moveTo(now, uid, to));
    };
    // A drag the browser takes (a pan, a turned phone, a hidden page) moves nothing: the card goes back where it was.
    const cancel = (ev: Event) => {
      if ("pointerId" in ev && ev.pointerId !== e.pointerId) return;
      stop();
    };
    const hidden = (ev: Event) => {
      if (document.visibilityState === "hidden") cancel(ev);
    };
    // A finger's press is held to what it pressed, the innermost part (as encounter/drag.ts holds a hand card's): held to
    // the card's frame instead, its release never reached the face inside, whose long-press then opened on every
    // tap. Regression (unit hermark-phone, 2026-12-19; gfx/input/scry.spec.ts "by touch"): a tap picked the card and
    // opened its upgrade's peek, and the next tap only closed the peek.
    if (e.pointerType !== "mouse" && e.target instanceof Element) {
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch {
        // A pointer the browser no longer knows: its moves still come to the window.
      }
    }
    window.addEventListener("pointermove", move, { capture: true });
    window.addEventListener("pointerup", up, { capture: true });
    window.addEventListener("pointercancel", cancel, { capture: true });
    window.addEventListener("orientationchange", cancel);
    document.addEventListener("visibilitychange", hidden);
  };
  const glyph = Math.max(16, 24 * layout.u);
  // On a phone the cards' rules stay at 12 px (DESIGN 1.1 sizes; verify r1: 11), their art giving the room.
  const floor = layout.phone === true ? PHONE.rules : undefined;
  const marker = held?.to ?? null;
  const markerRect = typeof marker === "number" ? gapMarker(g, marker, a.kept.length) : null;
  const stack = trayStack(g, a.out.length, layout.phone === true);
  const outCard = stack.card;
  return (
    <>
      {/* The stage behind the panel goes back a step, so what the panel stands over reads as behind it, not cut. */}
      <div data-scry-scrim="true" aria-hidden="true" style={at(layout.stage, { zIndex: "var(--z-dialog)", background: "var(--ink)", opacity: 0.45, pointerEvents: "none" })} />
      <div data-region="scry-panel" className="ink" role="dialog" aria-label={`Scry: ${shown.length} cards on top of your draw pile`} data-picked={a.picked ?? undefined} style={at(g.panel, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", boxShadow: "var(--shadow-hard)", boxSizing: "border-box" })}>
        <Head p={p} a={a} g={g} glyph={glyph} phone={layout.phone === true} onReset={() => set(fresh(p))} />
        {/* The row's ground: a tap on it, after a card is picked, puts that card at the place under it. */}
        <div data-scry-row="true" aria-hidden="true" onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const q = local(e.clientX, e.clientY);
            tapRow(q.x, q.y);
          }} style={{ position: "absolute", left: g.rowX, top: g.pad + g.head, width: tray.x - g.rowX - 8, height: tray.h }} />
        {p.by !== null && g.by !== null && <By r={g.by} rule={(g.by.x + g.by.w + g.rowX) / 2} h={tray.h} badge={g.badge} c={p.by} act={props.m.act} floor={floor} />}
        {a.kept.map((uid, i) => {
          const c = face.get(uid)!;
          const r = slotRect(g, i);
          return (
            <Slot key={uid} r={r} badge={g.badge} n={i + 1} c={c} isNew={isNew.has(uid)} turns={turns(uid)} from={slotRect(g, 0).x} picked={a.picked === uid} lifted={held?.uid === uid} act={props.m.act} floor={floor} onPointerDown={grab(uid)} onClick={(e) => tapKept(uid, i, local(e.clientX, e.clientY).x)} />
          );
        })}
        {/* While a card is picked, every place it can go shows as a dashed mark between the cards. */}
        {a.picked !== null &&
          held === null &&
          Array.from({ length: a.kept.length + 1 }, (_, i) => i)
            .filter((i) => a.kept[i] !== a.picked && a.kept[i - 1] !== a.picked)
            .map((i) => <div key={i} data-scry-gap={i} aria-hidden="true" style={at(gapMarker(g, i, a.kept.length), { borderLeft: "var(--stroke) dashed var(--spot)", pointerEvents: "none" })} />)}
        {markerRect !== null && <div data-scry-marker="true" aria-hidden="true" style={at(markerRect, { background: "var(--spot)", pointerEvents: "none" })} />}
        <Tray r={tray} n={a.out.length} hot={marker === "tray" || (a.picked !== null && a.kept.includes(a.picked))} glyph={glyph} onClick={() => tapTray(null)}>
          {a.out.map((uid, i) => (
            <div key={uid} data-scry-out={uid} data-picked={a.picked === uid ? "true" : undefined} onPointerDown={grab(uid)} onClick={(e) => (e.stopPropagation(), tapTray(uid))} style={{ position: "absolute", left: 8 + i * stack.dx, top: stack.first + i * stack.step, cursor: "grab", touchAction: "none", visibility: held?.uid === uid ? "hidden" : "visible", outline: a.picked === uid ? "var(--stroke-heavy) solid var(--spot)" : undefined, outlineOffset: 2 }}>
              <Card face={face.get(uid)!} act={props.m.act} w={outCard.w} h={outCard.h} trueSize typeWord={false} textFloor={floor} />
            </div>
          ))}
        </Tray>
        {held !== null && (
          <div data-scry-held="true" style={{ position: "absolute", left: 0, top: 0, transform: `translate(${held.x - held.dx}px, ${held.y - held.dy}px) rotate(-3deg)`, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
            <Card face={face.get(held.uid)!} act={props.m.act} w={g.card.w} h={g.card.h} trueSize typeWord={false} textFloor={floor} />
          </div>
        )}
      </div>
    </>
  );
}

/** Where a drop between two cards shows: a bar in the gap, as tall as a card. */
function gapMarker(g: ScryGeometry, gap: number, kept: number) {
  const i = Math.min(gap, Math.max(0, kept - 1));
  const r = kept === 0 ? slotRect(g, 0) : slotRect(g, i);
  const after = gap >= kept && kept > 0;
  const x = after ? r.x + r.w + g.gap / 2 - 2 : r.x - g.gap / 2 - 2;
  return { x: Math.max(2, x), y: r.y, w: 4, h: r.h };
}

/** SCRY, what the row holds as symbols and numbers (placed, new), the line, back to as shown, and DONE. */
function Head(props: { readonly p: ScryPending; readonly a: Arrangement; readonly g: ScryGeometry; readonly glyph: number; readonly phone: boolean; readonly onReset: () => void }) {
  const { p, a, g, glyph } = props;
  const same = unchanged(a, p);
  const reset = useTip({ page: "t:scry", title: "As shown", line: "Puts every card back in the order it was shown." });
  // The head's presses fill its line: 36 on the desk, a tap on a phone (`scryGeometry`'s head).
  const press = g.head - 8;
  return (
    <div style={{ position: "absolute", left: g.pad, top: g.pad, width: g.panel.w - 2 * g.pad - 6, height: g.head - 8, display: "flex", alignItems: "center", gap: 12 }}>
      <div data-choice-prompt="scryPlace" data-words="prompt" style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
        <span className="display spot" data-choice-title="true" style={{ fontSize: "var(--fs-xl)", lineHeight: 1 }}>
          SCRY
        </span>
        {p.window.length > 0 && <Count sym="eye" n={p.window.length} tip={{ page: "t:window", title: `${p.window.length} already on top`, line: "An earlier scry put them on top of your draw pile. Move or discard them too." }} data="placed" />}
        {p.revealed.length > 0 && <Count sym="deck" n={p.revealed.length} spot tip={{ page: "t:scry", title: `${p.revealed.length} new`, line: "This scry turned them up from your draw pile." }} data="new" />}
        {/* A phone's head is a tap high and narrower than the line: it stands on two (2026-12-21, at 750 by 340: "Drag to order: 1 i…"). */}
        <span data-choice-line="true" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.2, paddingBottom: 2, overflow: "hidden", ...(props.phone ? {} : { whiteSpace: "nowrap", textOverflow: "ellipsis" }) }}>
          <Words text={SCRY_LINE} />
        </span>
        <span className="keycap" aria-hidden="true" style={{ position: "static" }}>
          ← →
        </span>
      </div>
      <button type="button" {...reset} data-control="scry-reset" aria-label="Put every card back as shown" disabled={same} onClick={props.onReset} style={{ minWidth: 44, height: press, padding: "0 8px", flex: "none" }}>
        <Sym name="undo" size={glyph * 0.8} />
      </button>
      <ActionButton actionKey={answerKey(a)} className="spot-fill" moveOn="scry-done" style={{ height: press, minHeight: press, padding: "0 18px", flex: "none", position: "relative", borderColor: "var(--spot)" }}>
        <span data-words="prompt">DONE</span>
        <span className="keycap" aria-hidden="true" style={{ position: "absolute", right: -6, top: -8 }}>
          ⏎
        </span>
      </ActionButton>
    </div>
  );
}

/** A symbol and its number, its words in a tooltip. */
function Count(props: { readonly sym: "eye" | "deck"; readonly n: number; readonly spot?: boolean; readonly tip: TipWords; readonly data: string }) {
  const tip = useTip(props.tip);
  const pad = useTapPad(true);
  return (
    <span {...tip} data-scry-count={props.data} style={{ ...pad.style, display: "inline-flex", alignItems: "center", gap: 4, flex: "none", padding: "2px 6px", borderRadius: 4, fontFamily: "var(--font-display)", fontSize: "var(--fs-lg)", lineHeight: 1, ...(props.spot === true ? { background: "var(--spot)", color: "var(--on-spot)" } : { border: "var(--stroke-hair) solid var(--paper)" }) }}>
      <Sym name={props.sym} size={18} />
      {props.spot === true ? `+${props.n}` : props.n}
      {pad.node}
    </span>
  );
}

/**
 * The card that scries, first and apart from the row behind a dashed rule: not one of the cards arranged, so it has
 * no number, only a mark whose tooltip says what it is. Its name and type are the choice's own words, as SCRY and its
 * line are (`data-words="prompt"`), not the screen's at rest; its rules stay rules.
 */
function By(props: { readonly r: { x: number; y: number; w: number; h: number }; readonly rule: number; readonly h: number; readonly badge: number; readonly c: CardView; readonly act: number; readonly floor: number | undefined }) {
  const { r } = props;
  const tip = useTip({ page: "t:scry", title: "Scrying", line: "The rest of this card happens after you press DONE." }, { focusable: false });
  const pad = useTapPad(true);
  return (
    <>
      <div data-scry-by={props.c.uid} data-words="prompt" style={{ position: "absolute", left: r.x, top: r.y - props.badge, width: r.w, height: r.h + props.badge }}>
        <span {...tip} data-scry-by-mark="true" style={{ position: "absolute", left: 0, top: 0, height: props.badge - 4, display: "inline-flex", alignItems: "center", padding: "0 7px", borderRadius: 12, border: "var(--stroke-hair) solid var(--paper)", boxSizing: "border-box" }}>
          <Sym name="chevron" size={14} />
          {pad.node}
        </span>
        <div style={{ position: "absolute", left: 0, top: props.badge }}>
          <Card face={props.c} act={props.act} w={r.w} h={r.h} trueSize tips typeWord={false} textFloor={props.floor} />
        </div>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: props.rule - 1, top: r.y - props.badge, height: props.h, borderLeft: "var(--stroke) dashed var(--paper)", opacity: 0.6, pointerEvents: "none" }} />
    </>
  );
}

/** One card of the row: its number above it (the draw order), placed or new, and the card at reading size. */
function Slot(props: {
  readonly r: { x: number; y: number; w: number; h: number };
  readonly badge: number;
  readonly n: number;
  readonly c: CardView;
  readonly isNew: boolean;
  /** Which of the new ones it is while they are turned over, from the stack they came in as, at `from`; null once it lies face up. */
  readonly turns: number | null;
  readonly from: number;
  readonly picked: boolean;
  readonly lifted: boolean;
  readonly act: number;
  readonly floor: number | undefined;
  readonly onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  readonly onClick: (e: ReactMouseEvent<HTMLElement>) => void;
}) {
  const { r } = props;
  const tip = useTip(props.isNew ? { page: "t:scry", title: `Drawn ${ordinal(props.n)}, new`, line: "This scry turned it up." } : { page: "t:window", title: `Drawn ${ordinal(props.n)}, already on top`, line: "An earlier scry put it here. Move it or discard it." }, { focusable: false });
  // On a phone the number is pressed as a tap's size, reaching over the head's gap; the card over its foot keeps its own.
  const pad = useTapPad(true);
  return (
    <div className={props.turns === null ? undefined : "enc-scry-new"} data-scry-card={props.c.uid} data-scry-pos={props.n} data-new={props.isNew ? "true" : undefined} data-picked={props.picked ? "true" : undefined} style={{ position: "absolute", left: r.x, top: r.y - props.badge, width: r.w, height: r.h + props.badge, visibility: props.lifted ? "hidden" : "visible", ...(props.turns === null ? {} : ({ "--from": `${props.from - r.x}px`, "--nth": props.turns } as object)) }}>
      <span {...tip} data-scry-badge={props.n} style={{ position: "absolute", left: 0, top: 0, height: props.badge - 4, display: "inline-flex", alignItems: "center", gap: 3, padding: "0 7px", borderRadius: 12, fontFamily: "var(--font-display)", fontSize: "var(--fs-lg)", lineHeight: 1, ...(props.isNew ? { background: "var(--spot)", color: "var(--on-spot)" } : { background: "var(--paper)", color: "var(--on-paper)" }) }}>
        {props.n}
        {!props.isNew && <Sym name="eye" size={14} />}
        {pad.node}
      </span>
      {/* A tap picks or places the card, wherever on its face it lands (Tip.tsx `actsOf`): its symbols' words open on a hold. */}
      <div data-tip-acts="true" onPointerDown={props.onPointerDown} onClick={props.onClick} style={{ position: "absolute", left: 0, top: props.badge, cursor: "grab", touchAction: "none", outline: props.picked ? "var(--stroke-heavy) solid var(--spot)" : undefined, outlineOffset: 2 }}>
        <Card face={props.c} act={props.act} w={r.w} h={r.h} trueSize tips typeWord={false} textFloor={props.floor} />
      </div>
      {props.turns !== null && (
        <div className="enc-scry-back" style={{ position: "absolute", left: 0, top: props.badge, pointerEvents: "none" }}>
          <CardBack w={r.w} h={r.h} />
        </div>
      )}
    </div>
  );
}

/** The discard tray: the discard pile's glyph and how many, holding the cards put there; a tap or a drop sends a card. */
function Tray(props: { readonly r: { x: number; y: number; w: number; h: number }; readonly n: number; readonly hot: boolean; readonly glyph: number; readonly onClick: () => void; readonly children: ReactNode }) {
  const tip = useTip({ page: "t:discard", title: "Discard", line: "Cards here go to your discard pile when you press DONE. Until then they can come back." }, { focusable: false });
  return (
    <div data-scry-tray={props.n} data-tip-acts="true" onClick={props.onClick} style={at(props.r, { border: `var(--stroke) ${props.hot ? "solid" : "dashed"} ${props.hot ? "var(--spot)" : "var(--paper)"}`, borderRadius: "var(--radius)", boxSizing: "border-box", cursor: "pointer" })}>
      <span {...tip} style={{ position: "absolute", left: 6, top: 4, display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "var(--font-display)", fontSize: "var(--fs-lg)", lineHeight: 1 }}>
        <Sym name="discard" size={props.glyph} />
        {props.n}
        <span className="keycap" aria-hidden="true" style={{ position: "static" }}>
          ⌫
        </span>
      </span>
      {props.children}
    </div>
  );
}

/** 1st, 2nd, 3rd, 4th ... */
export function ordinal(n: number): string {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}
