// The scry panel (2026-12-06, BRIEF 5.12; rules 85 to 90). The owner: "When I scry it should pop out and then I see
// all the cards at once. I don't have to click through them one by one. And remember that it's stacking." and "If you
// then add additional, it should show you where you've placed the cards and your extra cards." It pops out over the
// fight, the stage behind it a step darker and the hand drawn under its veil (the hand stays: a covered hand read as
// the turn over, 2026-12-06). One row holds every card the scry shows, the draw order by place and by number (1 is
// drawn next): first the cards an earlier scry placed, each numbered on paper with the window's eye, then the new
// ones, numbered on the spot colour. A scry that shuffles the discard pile in (rule 90) marks no card for it: the
// owner, 2026-12-06 (BRIEF 5.14): "Cards that came in after the shuffle don't need to be specifically marked. You can
// just shuffle."; the pile counters show the shuffle. A card taken up marks every place it can go (the owner,
// 2026-12-24: "we should show highlights of the acceptable positions"), and lies in the one its middle is over before it
// is let go, the row and its numbers as they would be; let go beside them all it goes home. Drag it, or lift it with a
// click of the mouse and put it down with the next; by touch tap a card and then where it goes; or keys: a number picks that card, Left and Right move it, Backspace sends it to the tray
// or back, Enter is DONE. Any card can go to the tray, an earlier one too, and comes back until DONE; nothing moves
// until then. A right-click or a long-press still holds a card's words with its upgrade. The title, the line and DONE are the choice's prompt (`data-words`). The
// card that scries stands first, apart from the row, so its words read while the cards are arranged (scry look,
// defect 3, 2026-12-06); a scry that turned up nothing shows the window alone (rule 86, defect 5).

import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CardUid, CardView } from "@yard/core";
import { sound } from "../audio/door.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { inputKind } from "../shared/app/input.ts";
import { paced } from "../shared/app/pace.ts";
import { TURNED } from "../shared/timeline/durations.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Card, CardBack } from "../shared/ui/card/Card.tsx";
import { swallowReleaseClick } from "../shared/ui/click.ts";
import { untilTakenAway } from "../../../shell/src/ui/taken-away.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { tips, useTip } from "../shared/ui/Tip.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { AIR, CARRIED, SETTLE_MS } from "./carry.ts";
import { BACK_MS, designPoint, drawnRect } from "./drag.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import type { Arrangement, Place, ScryGeometry, ScryPending } from "./scry.ts";
import { IN_AIR, TRAY_EDGE, answerKey, arrangerOf, discard, fresh, gapAt, moveTo, pick, placeAt, put, scryGeometry, scryId, shownOf, slotRect, trayRect, trayStack, unchanged } from "./scry.ts";
import type { Belongs } from "./useCarried.ts";
import { useCarried } from "./useCarried.ts";

/** A card in his hand: where it was taken from (panel pixels), and the place it lies in, null over none. */
type Held = {
  readonly uid: CardUid;
  readonly took: Rect;
  readonly to: Place | null;
  /** Lifted by a click, it goes with the mouse, no button held, while the arrangement is still this one. */
  readonly loose: Arrangement | null;
  /** Let go over none, it is on its way back. */
  readonly home: boolean;
};

/** What the choice asks, under the pointer on its name: the numbers on the cards say the order themselves, and the two arrows that stood here mean a move that changes everywhere else. */
const ORDER = { page: "t:scry", title: "The top of your draw pile", line: "Drag to order: 1 is drawn next." };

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
  const [held, show] = useState<Held | null>(null);
  /** The same between two drawings of the panel: a pointer moves more often than it is drawn. */
  const now = useRef<Held | null>(null);
  const setHeld = (h: Held | null) => {
    now.current = h;
    show(h);
  };
  const { enc, layout } = props.m;
  const p = props.m.live && enc.pending?.choice === "scryPlace" ? enc.pending : null;
  /** Where the middle of the card in his hand is: the pointer, in panel pixels. */
  const point = useRef({ x: 0, y: 0 });
  /** Ends what a lifted card listens to. */
  const ends = useRef<(() => void) | null>(null);
  const id = p === null ? null : scryId(p);
  useEffect(
    () => () => {
      ends.current?.();
      setHeld(null);
    },
    [id],
  );
  const turning = useTurning(p === null ? null : p.revealed.map((c) => c.uid).join(), p?.revealed.length ?? 0);
  if (p === null) return null;
  const a = arranger.of(p);
  const shown = shownOf(p);
  const face = new Map(shown.map((c) => [c.uid, c] as const));
  const isNew = new Set(p.revealed.map((c) => c.uid));
  const turns = (uid: CardUid) => (turning && isNew.has(uid) ? p.revealed.findIndex((c) => c.uid === uid) : null);
  const g = scryGeometry(layout, shown.length, p.by !== null);
  const tray = trayRect(g);
  const set = (next: Arrangement) => arranger.set(next, arranger.of(p));
  /** Panel pixels from a client point. */
  const local = (cx: number, cy: number) => {
    const d = designPoint(cx, cy);
    return { x: d.x - g.panel.x, y: d.y - g.panel.y };
  };
  /** The pointer has brought the card `uid` here: where it lies now. */
  const over = (e: PointerEvent | MouseEvent, uid: CardUid): Place | null => {
    point.current = local(e.clientX, e.clientY);
    return placeAt(g, arranger.of(p), uid, point.current.x, point.current.y);
  };
  /** It is in his hand; the panel is drawn again only as it comes to another place, and what follows the pointer reads it each frame. */
  const holds = (next: Omit<Held, "home">) => {
    const was = now.current;
    if (was !== null && !was.home && was.uid === next.uid && was.to === next.to && was.loose === next.loose) return;
    if (next.to !== null) sound("aim");
    setHeld({ ...next, home: false });
  };
  const letGo = (uid: CardUid, took: Rect, to: Place | null) => {
    if (to !== null) {
      setHeld(null);
      return set(put(arranger.of(p), uid, to));
    }
    const back: Held = { uid, took, to: null, loose: null, home: true };
    sound("back", { inMs: paced(BACK_MS) * 0.7 });
    setHeld(back);
    setTimeout(() => now.current === back && setHeld(null), paced(BACK_MS) + 40);
  };
  const tookFrom = (el: Element): Rect => ((r) => ({ ...r, x: r.x - g.panel.x, y: r.y - g.panel.y }))(drawnRect(el));
  /** A click of the mouse has lifted the card: it goes with it until the next, which puts it down where it lies, or anywhere else sends it home. */
  const goesAlong = (uid: CardUid, e: ReactMouseEvent<HTMLElement>) => {
    // Asked of the press and not of its click: Safari says of a finger's click that a mouse made it.
    if (inputKind() !== "mouse") return;
    const took = tookFrom(e.currentTarget);
    const loose = arranger.of(p);
    const from = { x: e.clientX, y: e.clientY };
    let going = false;
    const stop = () => {
      window.removeEventListener("pointermove", move, { capture: true });
      window.removeEventListener("click", click, { capture: true });
      ends.current = null;
    };
    const move = (ev: PointerEvent) => {
      if (arranger.of(p) !== loose) return stop();
      if (!going && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < 6) return;
      going = true;
      holds({ uid, took, to: over(ev, uid), loose });
    };
    const click = (ev: MouseEvent) => {
      stop();
      if (!going || arranger.of(p) !== loose) return;
      const to = over(ev, uid);
      if (to === null) set({ ...loose, picked: null });
      // DONE and the way back to as shown are pressed as ever, and the card is home before them.
      if (!(ev.target instanceof Element && ev.target.closest("button") !== null)) ev.stopPropagation();
      letGo(uid, took, to);
    };
    ends.current?.();
    ends.current = stop;
    window.addEventListener("pointermove", move, { capture: true });
    window.addEventListener("click", click, { capture: true });
  };
  /** A tap on a kept card's left or right half with another card picked: the picked one goes before or after it. */
  const tapKept = (uid: CardUid, i: number, e: ReactMouseEvent<HTMLElement>) => {
    if (a.picked === null || a.picked === uid) return taps(uid, e);
    const r = slotRect(g, arranger.placeOf(a, uid));
    set(moveTo(a, a.picked, local(e.clientX, e.clientY).x < r.x + r.w / 2 ? i : i + 1));
  };
  const taps = (uid: CardUid, e: ReactMouseEvent<HTMLElement>) => {
    const next = pick(a, uid);
    set(next);
    if (next.picked !== null) goesAlong(uid, e);
  };
  const tapTray = (uid: CardUid | null, e: ReactMouseEvent<HTMLElement>) => {
    if (a.picked !== null && a.kept.includes(a.picked)) return set(discard(a, a.picked));
    if (uid !== null) taps(uid, e);
  };
  const tapRow = (x: number, y: number) => {
    if (a.picked === null) return;
    const places = a.kept.map((uid) => arranger.placeOf(a, uid));
    const at = gapAt(g, Math.max(-1, ...places) + 1, x, y);
    if (at !== null) set(moveTo(a, a.picked, places.filter((k) => k < at).length));
  };
  const grab = (uid: CardUid) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || e.isPrimary === false) return;
    // The press that puts down a card he has in hand already lifts no other.
    if (held?.loose != null && held.loose === a) return;
    const took = tookFrom(e.currentTarget);
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      // A card lifted is no press to read (Tip.tsx `lifted`).
      if (!moved) tips.lifted(e.pointerId);
      moved = true;
      holds({ uid, took, to: over(ev, uid), loose: null });
    };
    const stop = () => {
      away();
      window.removeEventListener("pointermove", move, { capture: true });
      window.removeEventListener("pointerup", up, { capture: true });
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      if (!moved) return;
      // The click a mouse drag's release makes is not a tap, wherever it lands (a touch drag makes none).
      swallowReleaseClick();
      letGo(uid, took, over(ev, uid));
    };
    // A drag that is taken away (Escape, the mouse's other button, a pan, a turned phone, a hidden page) moves nothing: the card goes back where it was.
    const away = untilTakenAway({ pointerId: e.pointerId, held: () => moved, lost: () => {
      stop();
      if (moved) letGo(uid, took, null);
    } });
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
  };
  const glyph = Math.max(16, 24 * layout.u);
  // On a phone a card is its name, its cost and its symbols, with what is left for its picture: a held finger opens its rules.
  const wordless = layout.phone === true;
  // A key has moved the lifted card, or put it down: the page goes by the keys again.
  const inHand = held !== null && held.loose !== null && held.loose !== a ? null : held;
  /** The row and the tray as they are with the card where it lies now. */
  const drawn = inHand === null || inHand.to === null ? a : put(a, inHand.uid, inHand.to);
  /** Where a card of the row stands: with one of them over the tray, or gone there, the others stay where they were. */
  const stands = (uid: CardUid, i: number): number => (typeof inHand?.to !== "number" && a.kept.includes(uid) ? arranger.placeOf(a, uid) : Math.max(0, i));
  /** The card whose places are marked: carried, or picked by a tap or a key. */
  const marks = inHand === null ? a.picked : inHand.home ? null : inHand.uid;
  const stack = trayStack(g, drawn.out.length, layout.phone === true);
  const outCard = stack.card;
  /** The places the row's cards stand in, in their order, and the first one behind them all. */
  const places = drawn.kept.map(stands);
  const behind = Math.max(-1, ...places) + 1;
  /** Where the card in his hand belongs now: in its place, or under the pointer. */
  const belongs = (h: Held): Belongs => {
    if (h.to === null && !h.home) return { to: { ...point.current, k: IN_AIR }, where: AIR.away, slide: paced(CARRIED.ms) };
    const [i, o] = [drawn.kept.indexOf(h.uid), drawn.out.indexOf(h.uid)];
    const r = i >= 0 ? slotRect(g, stands(h.uid, i)) : { x: tray.x + TRAY_EDGE.frame + TRAY_EDGE.air + o * stack.dx, y: tray.y + TRAY_EDGE.frame + stack.first, ...outCard };
    return { to: { x: r.x + r.w / 2, y: r.y + r.h / 2, k: r.w / g.card.w }, where: h.home ? "home" : String(h.to), slide: paced(h.home ? BACK_MS : SETTLE_MS) };
  };
  /** Its place in the row and what lies there of it: the card itself is drawn by who carries it. */
  const slot = (uid: CardUid, i: number, tapped?: (e: ReactMouseEvent<HTMLElement>) => void) => (
    <Slot key={uid} r={slotRect(g, stands(uid, i))} badge={g.badge} n={i + 1} c={face.get(uid)!} isNew={isNew.has(uid)} drawnBy={i >= 0 && i < (p.draws ?? 0) ? (p.by?.name ?? "This") : null} turns={turns(uid)} from={slotRect(g, 0).x} picked={a.picked === uid} held={inHand?.uid !== uid ? null : i < 0 ? "gone" : inHand.to === null ? "air" : "lies"} act={props.m.act} wordless={wordless} onPointerDown={grab(uid)} onClick={(e) => tapped?.(e)} />
  );
  return (
    <>
      {/* The stage behind the panel goes back a step, so what the panel stands over reads as behind it, not cut. */}
      <div data-scry-scrim="true" aria-hidden="true" style={at(layout.stage, { zIndex: "var(--z-dialog)", background: "var(--ink)", opacity: 0.45, pointerEvents: "none" })} />
      {/* Its frame is drawn inside its edge, where the pad is: as a border it pushed the cards and the tray onto its own far sides. */}
      <div data-region="scry-panel" className="ink" role="dialog" aria-label={`Scry: ${shown.length} cards on top of your draw pile`} data-picked={a.picked ?? undefined} style={at(g.panel, { zIndex: "var(--z-dialog)", boxShadow: "inset 0 0 0 var(--stroke-heavy) var(--spot), var(--shadow-hard)" })}>
        <Head p={p} a={a} g={g} glyph={glyph} phone={layout.phone === true} onReset={() => set(fresh(p))} />
        {/* The row's ground: a tap on it, after a card is picked, puts that card at the place under it. */}
        <div data-scry-row="true" aria-hidden="true" onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const q = local(e.clientX, e.clientY);
            tapRow(q.x, q.y);
          }} style={{ position: "absolute", left: g.rowX, top: g.pad + g.head, width: tray.x - g.rowX - 8, height: tray.h }} />
        {p.by !== null && g.by !== null && <By r={g.by} rule={(g.by.x + g.by.w + g.rowX) / 2} h={tray.h} badge={g.badge} c={p.by} act={props.m.act} wordless={wordless} />}
        {/* In the order they lay in as he took one up, so that the one a finger is on stays where it is in the page. */}
        {a.kept.map((uid, i) => slot(uid, drawn.kept.indexOf(uid), (e) => tapKept(uid, i, e)))}
        {inHand !== null && !a.kept.includes(inHand.uid) && drawn.kept.includes(inHand.uid) && slot(inHand.uid, drawn.kept.indexOf(inHand.uid))}
        {/* Every other place the card in hand can go: a dashed mark between the cards, and the tray's own edge. */}
        {marks !== null &&
          Array.from({ length: drawn.kept.length + 1 }, (_, i) => i)
            .filter((i) => drawn.kept[i] !== marks && drawn.kept[i - 1] !== marks)
            .map((i) => <div key={i} data-scry-gap={i} aria-hidden="true" style={at(gapMarker(g, places[i] ?? behind, behind), { borderLeft: "var(--stroke-heavy) dashed var(--spot)", pointerEvents: "none" })} />)}
        <Tray r={tray} n={drawn.out.length} takes={marks !== null && a.kept.includes(marks)} hot={inHand?.to === "tray"} glyph={glyph} onClick={(e) => tapTray(null, e)}>
          {a.out.map((uid) => [uid, Math.max(0, drawn.out.indexOf(uid))] as const).map(([uid, i]) => (
            <div key={uid} data-scry-out={uid} data-picked={a.picked === uid ? "true" : undefined} onPointerDown={grab(uid)} onClick={(e) => (e.stopPropagation(), tapTray(uid, e))} style={{ position: "absolute", left: TRAY_EDGE.air + i * stack.dx, top: stack.first, cursor: "grab", touchAction: "none", visibility: inHand?.uid === uid ? "hidden" : "visible", outline: a.picked === uid ? "var(--stroke-heavy) solid var(--spot)" : undefined, outlineOffset: 2 }}>
              <Card face={face.get(uid)!} act={props.m.act} w={outCard.w} h={outCard.h} trueSize typeWord={false} wordless={wordless} />
            </div>
          ))}
        </Tray>
        {/* Its key is not the card's own, which its place in the row has beside it. Regression (2026-12-24): a card taken out of the tray and let go in the row stood in it twice. */}
        {inHand !== null && <Carried key={`held:${inHand.uid}`} g={g} took={inHand.took} lies={inHand.to} belongs={() => belongs(inHand)} face={face.get(inHand.uid)!} act={props.m.act} wordless={wordless} />}
      </div>
    </>
  );
}

/** The card in his hand (useCarried.ts). */
function Carried(props: { readonly g: ScryGeometry; readonly took: Rect; readonly lies: Place | null; readonly belongs: () => Belongs; readonly face: CardView; readonly act: number; readonly wordless: boolean }) {
  const box = useCarried(props.g.card, props.took, props.belongs);
  return (
    <div ref={box} data-scry-held="true" data-lies={props.lies ?? undefined} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: "var(--z-flight)", boxShadow: "var(--shadow-hard)", borderRadius: "var(--radius-card)" }}>
      <Card face={props.face} act={props.act} w={props.g.card.w} h={props.g.card.h} trueSize typeWord={false} wordless={props.wordless} />
    </div>
  );
}

/** Between two cards: a mark in the gap, as tall as a card. */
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
  const title = useTip(ORDER);
  const reset = useTip({ page: "t:scry", title: "As shown", line: "Puts every card back in the order it was shown." });
  // The head's presses fill its line: 36 on the desk, a tap on a phone (`scryGeometry`'s head).
  const press = g.head - 8;
  return (
    <div style={{ position: "absolute", left: g.pad, top: g.pad, width: g.panel.w - 2 * g.pad - 6, height: g.head - 8, display: "flex", alignItems: "center", gap: 12 }}>
      <div data-choice-prompt="scryPlace" data-words="prompt" style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
        <span {...title} className="display spot" data-choice-title="true" data-choice-line="true" role="note" aria-label={`Scry. ${ORDER.title}. ${ORDER.line}`} style={{ fontSize: "var(--fs-xl)", lineHeight: 1 }}>
          SCRY
        </span>
        {p.window.length > 0 && <Count sym="window" n={p.window.length} tip={{ page: "t:window", title: `${p.window.length} already on top`, line: "An earlier scry put them on top of your draw pile. Move or discard them too." }} data="placed" />}
        {p.revealed.length > 0 && <Count sym="deck" n={p.revealed.length} spot tip={{ page: "t:scry", title: `${p.revealed.length} new`, line: "This scry turned them up from your draw pile." }} data="new" />}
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
function Count(props: { readonly sym: "window" | "deck"; readonly n: number; readonly spot?: boolean; readonly tip: TipWords; readonly data: string }) {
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
function By(props: { readonly r: { x: number; y: number; w: number; h: number }; readonly rule: number; readonly h: number; readonly badge: number; readonly c: CardView; readonly act: number; readonly wordless: boolean }) {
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
          <Card face={props.c} act={props.act} w={r.w} h={r.h} trueSize tips typeWord={false} wordless={props.wordless} />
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
  /** What draws it into his hand as soon as DONE is pressed, by name; null where it stays on the pile. */
  readonly drawnBy: string | null;
  /** Which of the new ones it is while they are turned over, from the stack they came in as, at `from`; null once it lies face up. */
  readonly turns: number | null;
  readonly from: number;
  readonly picked: boolean;
  /** It is in his hand: over no place, its own standing open; lying here; or gone from the row, and only what he pressed is left of it. */
  readonly held: "air" | "lies" | "gone" | null;
  readonly act: number;
  readonly wordless: boolean;
  readonly onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  readonly onClick: (e: ReactMouseEvent<HTMLElement>) => void;
}) {
  const { r } = props;
  const tip = useTip(props.drawnBy !== null ? { page: "t:scry", title: "Into your hand now", line: `${props.drawnBy} draws it as you press DONE.` } : props.isNew ? { page: "t:scry", title: `Drawn ${ordinal(props.n)}, new`, line: "This scry turned it up." } : { page: "t:window", title: `Drawn ${ordinal(props.n)}, already on top`, line: "An earlier scry put it here. Move it or discard it." }, { focusable: false });
  // On a phone the number is pressed as a tap's size, reaching over the head's gap; the card over its foot keeps its own.
  const pad = useTapPad(true);
  return (
    <div className={props.turns === null ? undefined : "enc-scry-new"} data-scry-card={props.c.uid} data-scry-pos={props.held === "gone" ? undefined : props.n} data-new={props.isNew ? "true" : undefined} data-picked={props.picked ? "true" : undefined} style={{ position: "absolute", left: r.x, top: r.y - props.badge, width: r.w, height: r.h + props.badge, visibility: props.held === "gone" ? "hidden" : "visible", transition: `left ${paced(SETTLE_MS)}ms ease-out, top ${paced(SETTLE_MS)}ms ease-out`, ...(props.turns === null ? {} : ({ "--from": `${props.from - r.x}px`, "--nth": props.turns } as object)) }}>
      <span {...tip} data-scry-badge={props.n} style={{ position: "absolute", left: 0, top: 0, height: props.badge - 4, display: "inline-flex", alignItems: "center", gap: 3, padding: "0 7px", borderRadius: 12, fontFamily: "var(--font-display)", fontSize: "var(--fs-lg)", lineHeight: 1, ...(props.isNew ? { background: "var(--spot)", color: "var(--on-spot)" } : { background: "var(--paper)", color: "var(--on-paper)" }) }}>
        {props.n}
        {!props.isNew && <Sym name="window" size={14} />}
        {props.drawnBy !== null && <span style={{ fontSize: "0.8em" }}>NOW</span>}
        {pad.node}
      </span>
      {props.held !== null && props.held !== "gone" && <div data-scry-place={props.held} aria-hidden="true" style={{ position: "absolute", left: 0, top: props.badge, width: r.w, height: r.h, boxSizing: "border-box", border: `var(--stroke-heavy) ${props.held === "lies" ? "solid" : "dashed"} var(--spot)`, borderRadius: "var(--radius-card)", pointerEvents: "none" }} />}
      {/* A tap picks or places the card, wherever on its face it lands (Tip.tsx `actsOf`): its symbols' words open on a hold. */}
      <div data-tip-acts="true" onPointerDown={props.onPointerDown} onClick={props.onClick} style={{ position: "absolute", left: 0, top: props.badge, cursor: "grab", touchAction: "none", visibility: props.held === null ? undefined : "hidden", outline: props.picked ? "var(--stroke-heavy) solid var(--spot)" : undefined, outlineOffset: 2 }}>
        <Card face={props.c} act={props.act} w={r.w} h={r.h} trueSize tips typeWord={false} wordless={props.wordless} />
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
function Tray(props: { readonly r: { x: number; y: number; w: number; h: number }; readonly n: number; /** It takes the card he has in hand, and that lies in it now. */ readonly takes: boolean; readonly hot: boolean; readonly glyph: number; readonly onClick: (e: ReactMouseEvent<HTMLElement>) => void; readonly children: ReactNode }) {
  const tip = useTip({ page: "t:discard", title: "Discard", line: "Cards here go to your discard pile when you press DONE. Until then they can come back." }, { focusable: false });
  return (
    <div data-scry-tray={props.n} data-lit={props.takes ? "true" : undefined} data-hot={props.hot ? "true" : undefined} data-tip-acts="true" onClick={props.onClick} style={at(props.r, { border: `var(--stroke) ${props.hot ? "solid" : "dashed"} ${props.takes || props.hot ? "var(--spot)" : "var(--paper)"}`, boxShadow: props.takes ? "0 0 0 var(--stroke) var(--spot)" : undefined, borderRadius: "var(--radius)", boxSizing: "border-box", cursor: "pointer" })}>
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
