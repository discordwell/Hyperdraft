// The shared look at the draw pile (ui/sort.ts): while the engine waits on a look, the shell draws its cards face up in
// the order they will be drawn, over the fight and clear of the hand, and the player sorts them and sends the order.
// A game gets it with no code of its own; one that gives `GameClient.sort.face` has the cards drawn in its own faces,
// and its skin's card frame dresses them either way.
//
// Sorting, by any input:
// - a drag of a card to another card's place, by the mouse or a finger (the card follows the pointer; the place under
//   it on release takes it);
// - a click or tap on a card, then on the card whose place it takes (the first is lifted until the second; a second
//   press on the lifted card puts it down);
// - the keyboard: Tab reaches each card, its discard switch and DONE; Enter or Space lifts a card as a click does, and
//   the left and right arrows move the focused card a place.
// Each card's switch under it marks it to discard: DISCARD, and once marked DISCARDED, lit, until a press keeps it
// again. PEEK hides the panel to show the page it covers (the fight's intents, say) and BACK brings it again. DONE
// sends the order: the cards kept, the first first, the rest discarded; then the focus goes back to the hand.

import type { CSSProperties, KeyboardEvent, PointerEvent, Ref } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, CardFace, DesignBox } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { Card } from "./card/Card.tsx";
import { TIP_PRESS_MS, focusQuietly, tips, useTip } from "./Tip.tsx";
import { ATTR, saysAttrs } from "../page.ts";
import type { SortCardView, SortChoice } from "./sort.ts";
import { SORT, SORT_WORDS, lookIn, moveTo, plainFace, sortKey, sortLine } from "./sort.ts";

/** A pointer's travel, in design px, past which a press on a card is a drag and not a click. */
const DRAG_SLOP = 8;
/** The largest a card is drawn (the shell's card size) and the least. */
const CARD = { w: 152, h: 212, least: 96 } as const;
const GAP = 14;
const PAD = 16;
/** Room in the panel besides the cards: the line, the discard switches, DONE and the gaps between. */
const ROOM = { line: 28, switch: 40, done: 52, gaps: 3 * 10 } as const;
/** The least panel's width: room for a short line on one row, and PEEK and DONE side by side under the cards. */
const LEAST_W = 420;

/**
 * Where the panel stands in the design box and how large its cards are: across the middle of the box's width, from a
 * little under its top down to no lower than `foot` of its height, so the hand under it stays in sight. `rows` is how
 * many rows the line takes (the panel measures it once drawn): each row past the first is taken from the cards' height.
 */
export function sortLayout(box: Pick<DesignBox, "size" | "form">, n: number, rows = 1): { readonly left: number; readonly top: number; readonly width: number; readonly height: number; readonly card: { readonly w: number; readonly h: number } } {
  const { w, h } = box.size;
  const phone = box.form === "phone";
  const top = Math.round(h * (phone ? 0.04 : 0.08));
  const foot = Math.round(h * (phone ? 0.7 : 0.72));
  const line = ROOM.line * Math.max(1, rows);
  const byHeight = foot - top - 2 * PAD - line - ROOM.switch - ROOM.done - ROOM.gaps;
  const count = Math.max(1, n);
  const byWidth = Math.floor((w - 48 - 2 * PAD - (count - 1) * GAP) / count / (CARD.w / CARD.h));
  const ch = Math.max(CARD.least, Math.min(CARD.h, byHeight, byWidth));
  const cw = Math.round((ch * CARD.w) / CARD.h);
  const width = Math.min(w - 24, Math.max(LEAST_W, count * cw + (count - 1) * GAP + 2 * PAD));
  const height = 2 * PAD + line + ch + ROOM.switch + ROOM.done + ROOM.gaps;
  return { left: Math.round((w - width) / 2), top, width, height, card: { w: cw, h: ch } };
}

/**
 * Where the focus goes once a look is answered and the page rests again: the first card of the hand that takes a press,
 * else the first control that takes an action (the turn's end).
 */
export function homeFocus(root: ParentNode): HTMLElement | null {
  const live = "button:not([disabled])";
  for (const el of root.querySelectorAll<HTMLElement>(`[${ATTR.cardZone}="hand"]`)) {
    const f = el.matches(live) ? el : (el.closest<HTMLElement>(live) ?? el.querySelector<HTMLElement>(live));
    if (f !== null) return f;
  }
  return root.querySelector<HTMLElement>(`[${ATTR.actionKey}]:not([disabled])`);
}

/**
 * The look the engine waits on now, drawn over the page once nothing plays; nothing otherwise. Once a look is answered
 * and the replay after it ends, a focus left nowhere (DONE is gone) goes back to the hand. Regression (the check of the
 * look, 2026-12-20): after Enter on DONE the focus fell to the page's body, about 19 Tabs from the hand.
 */
export function SortLayer(props: { readonly box: DesignBox }) {
  const snap = useSnap();
  const store = useStore();
  const resting = snap.shell.screen === "game" && !snap.shell.busy;
  const choice = resting ? lookIn(store.game, snap.obs) : null;
  const open = choice !== null;
  const answered = useRef(false);
  useEffect(() => {
    if (open) {
      answered.current = true;
      return;
    }
    if (!answered.current || snap.shell.busy) return;
    answered.current = false;
    if (snap.shell.screen !== "game") return;
    const at = document.activeElement;
    if (at instanceof HTMLElement && at !== document.body && at.isConnected) return;
    focusQuietly(homeFocus(document));
  }, [open, snap.shell.busy, snap.shell.screen]);
  if (choice === null) return null;
  // A new look (other cards) starts sorted as shown.
  return <SortPanel key={choice.cards.map((c) => c.uid).join(",")} choice={choice} box={props.box} />;
}

type Drag = { readonly uid: number; readonly pointerId: number; readonly x0: number; readonly y0: number; readonly at: number; readonly dx: number; readonly dy: number; readonly moved: boolean };

export function SortPanel(props: { readonly choice: SortChoice; readonly box: DesignBox }) {
  const store = useStore();
  const snap = useSnap();
  const shown = props.choice.cards;
  const [order, setOrder] = useState<readonly number[]>(() => shown.map((c) => c.uid));
  const [out, setOut] = useState<ReadonlySet<number>>(() => new Set());
  const [picked, setPicked] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** Whether the panel is hidden to show the page under it, all but the control that brings it back. */
  const [peeking, setPeeking] = useState(false);
  /** A press that ended a drag is no click. */
  const dragged = useRef(false);
  const slots = useRef(new Map<number, HTMLElement>());
  const done = useRef<HTMLButtonElement>(null);
  const focusOn = useRef<number | null>(null);
  const lineEl = useRef<HTMLSpanElement>(null);
  /** How many rows the line takes as drawn: one until measured. */
  const [rows, setRows] = useState(1);
  const L = sortLayout(props.box, shown.length, rows);
  const scale = props.box.scale > 0 ? props.box.scale : 1;
  const byUid = new Map(shown.map((c) => [c.uid, c]));
  const faceOf = (c: SortCardView): CardFace => store.game.sort?.face?.(c, snap.obs) ?? plainFace(c);
  const key = sortKey(order, out);
  const doneTip = useTip(SORT_WORDS.doneTip);
  const peekTip = useTip(peeking ? SORT_WORDS.backTip : SORT_WORDS.peekTip, { focusOpens: false });
  const line = sortLine(store.game, props.choice, snap.obs);

  // The line's rows as drawn, so the panel lays its cards under all of them and still ends above the hand.
  useLayoutEffect(() => {
    const el = lineEl.current;
    if (el === null) return;
    const n = Math.max(1, Math.round(el.getBoundingClientRect().height / scale / ROOM.line));
    if (n !== rows) setRows(n);
  });
  // The page itself focuses DONE as the look opens, opening no tooltip, so a keyboard player starts on the panel.
  useEffect(() => focusQuietly(done.current), []);
  // A card moved by a key keeps the focus.
  useLayoutEffect(() => {
    const uid = focusOn.current;
    focusOn.current = null;
    if (uid !== null) focusQuietly(slots.current.get(uid) ?? null);
  }, [order]);

  const move = (uid: number, index: number) => setOrder((o) => moveTo(o, uid, index));
  /**
   * The place a point (in the window) stands over: the slot whose middle is nearest across, the dragged card's slot where
   * it stood before the drag moved it (it follows the pointer, so its own box is always nearest).
   */
  const placeAt = (clientX: number, d: Drag): number => {
    let best = 0;
    let far = Infinity;
    order.forEach((u, i) => {
      const r = slots.current.get(u)?.getBoundingClientRect();
      if (r === undefined) return;
      const mid = r.left + r.width / 2 - (u === d.uid ? d.dx * scale : 0);
      const dist = Math.abs(clientX - mid);
      if (dist < far) {
        far = dist;
        best = i;
      }
    });
    return best;
  };
  const press = (uid: number) => {
    if (picked === null) setPicked(uid);
    else if (picked === uid) setPicked(null);
    else {
      move(picked, order.indexOf(uid));
      setPicked(null);
    }
  };
  const onPointerDown = (uid: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragged.current = false;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDrag({ uid, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, at: performance.now(), dx: 0, dy: 0, moved: false });
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag === null || drag.pointerId !== e.pointerId) return;
    const dx = (e.clientX - drag.x0) / scale;
    const dy = (e.clientY - drag.y0) / scale;
    const moved = drag.moved || Math.hypot(dx, dy) > DRAG_SLOP;
    // A card picked up is a drag: no hold reads its words, and what is open closes (as a hand's card, ui/drag.ts).
    if (moved && !drag.moved) tips.lifted(e.pointerId);
    setDrag({ ...drag, dx, dy, moved });
  };
  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag === null || drag.pointerId !== e.pointerId) return;
    if (drag.moved) {
      dragged.current = true;
      move(drag.uid, placeAt(e.clientX, drag));
      setPicked(null);
    } else if (e.pointerType !== "mouse") {
      // A finger's tap is taken on its release, and the click after it goes nowhere; a hold read the card's words and
      // lifts nothing (the shell's touch rules: a tap acts, a hold reads).
      dragged.current = true;
      if (performance.now() - drag.at < TIP_PRESS_MS) press(drag.uid);
    }
    setDrag(null);
  };
  const onKeyDown = (uid: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    // A key's press is never the click a finger's release already took.
    dragged.current = false;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    // The arrows are the panel's while a card has the focus: no game key reads them.
    e.preventDefault();
    e.stopPropagation();
    const at = order.indexOf(uid);
    focusOn.current = uid;
    move(uid, at + (e.key === "ArrowLeft" ? -1 : 1));
  };
  const toggle = (uid: number) =>
    setOut((s) => {
      const next = new Set(s);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });

  return (
    <div
      role="dialog"
      aria-label={SORT_WORDS.title}
      data-region={SORT.region}
      className="col"
      data-peeking={peeking ? "true" : undefined}
      // The panel grows past its laid height when its line takes two rows, so DONE stays inside it. Regression (the check
      // of the look, 2026-12-20): a look of one card at the least width wrapped the line and DONE ran over the border.
      style={{ position: "absolute", left: L.left, top: L.top, width: L.width, minHeight: L.height, boxSizing: "border-box", zIndex: "var(--z-inspect)", padding: PAD, gap: 10, alignItems: "center", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", boxShadow: "0 8px 24px var(--shadow)", visibility: peeking ? "hidden" : undefined }}
    >
      <span ref={lineEl} data-words="prompt" className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: `${ROOM.line}px`, textAlign: "center", textWrap: "balance" }}>
        {line}
      </span>
      <div className="row" style={{ gap: GAP, justifyContent: "center", flexWrap: "nowrap", position: "relative" }}>
        {order.map((uid, i) => (
          <SortSlot
            key={uid}
            uid={uid}
            face={faceOf(byUid.get(uid)!)}
            place={i}
            of={order.length}
            out={out.has(uid)}
            lifted={picked === uid}
            drag={drag !== null && drag.uid === uid && drag.moved ? drag : null}
            card={L.card}
            answer={key}
            slot={(el) => {
              if (el === null) slots.current.delete(uid);
              else slots.current.set(uid, el);
            }}
            onPointerDown={onPointerDown(uid)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => setDrag(null)}
            onClick={() => {
              if (dragged.current) {
                dragged.current = false;
                return;
              }
              press(uid);
            }}
            onKeyDown={onKeyDown(uid)}
            onToggle={() => toggle(uid)}
          />
        ))}
      </div>
      <div className="row" style={{ gap: 12, justifyContent: "center", alignItems: "center", flexWrap: "nowrap" }}>
        {/* PEEK stays in sight while the panel is hidden, as BACK. */}
        <button type="button" {...peekTip} data-control={SORT.peek} aria-pressed={peeking} aria-label={SORT_WORDS.peekTip.title} onClick={() => setPeeking((p) => !p)} style={{ fontSize: "var(--fs-sm)", minWidth: 96, minHeight: 48, visibility: "visible" }}>
          {peeking ? SORT_WORDS.back : SORT_WORDS.peek}
        </button>
        <button
          ref={done}
          type="button"
          {...doneTip}
          data-control={SORT.done}
          data-action-key={key}
          data-action-name={SORT_WORDS.doneTip.title}
          data-move-on="done"
          aria-label={SORT_WORDS.doneTip.title}
          onClick={() => store.send({ kind: "act", key: key as ActionKey })}
          style={{ fontSize: "var(--fs-xl)", minWidth: 160, minHeight: 48 }}
        >
          {SORT_WORDS.done}
        </button>
      </div>
    </div>
  );
}

/**
 * One card of the look and its discard switch under it. The card says, on DONE's answer, that it leaves the look (page.ts
 * `Says`, `card:<uid>`): kept, it goes back on the draw pile, discarded, to the discard pile. Its words open on a hover
 * or a finger's hold (Tip.tsx), never on a focus the page gives it.
 */
function SortSlot(props: {
  readonly uid: number;
  readonly face: CardFace;
  readonly place: number;
  readonly of: number;
  readonly out: boolean;
  readonly lifted: boolean;
  readonly drag: Drag | null;
  readonly card: { readonly w: number; readonly h: number };
  readonly answer: string;
  readonly slot: Ref<HTMLButtonElement>;
  readonly onPointerDown: (e: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerMove: (e: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerUp: (e: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerCancel: () => void;
  readonly onClick: () => void;
  readonly onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  readonly onToggle: () => void;
}) {
  const { uid, face, out, lifted, drag } = props;
  const tip = useTip({ title: face.title, line: SORT_WORDS.cardLine }, { focusOpens: false });
  const switchTip = useTip(out ? SORT_WORDS.discardedTip : SORT_WORDS.discardTip, { focusOpens: false });
  const both = <E,>(a: ((e: E) => void) | undefined, b: (e: E) => void) => (e: E) => {
    a?.(e);
    b(e);
  };
  // The switch says the card's state once marked, lit, and a press keeps it again. Regression (the check of the look,
  // 2026-12-20): marked, it read KEEP, lit, which read as the card being kept.
  const label = out ? SORT_WORDS.discarded : SORT_WORDS.discard;
  const switchStyle: CSSProperties = { fontSize: "var(--fs-sm)", minHeight: 36, padding: "4px 10px", width: Math.max(props.card.w, 96), ...(out ? { background: "var(--hot)", color: "var(--on-hot)" } : {}) };
  return (
    <div className="col" style={{ gap: 8, alignItems: "center" }}>
      <button
        type="button"
        {...tip}
        ref={props.slot}
        {...{ [SORT.cardAttr]: String(uid) }}
        {...(out ? { [SORT.outAttr]: "true" } : {})}
        {...saysAttrs({ what: "leaves", of: `card:${uid}`, n: null, on: [props.answer] })}
        data-selected={lifted ? "true" : undefined}
        aria-label={`${face.title}, ${props.place + 1} of ${props.of}${out ? ", to discard" : ""}. ${SORT_WORDS.cardHow}`}
        aria-pressed={lifted}
        onPointerDown={both(tip.onPointerDown, props.onPointerDown)}
        onPointerMove={both(tip.onPointerMove, props.onPointerMove)}
        onPointerUp={both(tip.onPointerUp, props.onPointerUp)}
        onPointerCancel={both(tip.onPointerCancel, props.onPointerCancel)}
        onClick={props.onClick}
        onKeyDown={props.onKeyDown}
        style={{
          padding: 0,
          minHeight: 0,
          minWidth: 0,
          border: "none",
          background: "transparent",
          color: "inherit",
          touchAction: "none",
          cursor: drag !== null ? "grabbing" : "grab",
          opacity: out ? 0.45 : 1,
          transform: drag !== null ? `translate(${drag.dx}px, ${drag.dy}px)` : lifted ? "translateY(-12px)" : undefined,
          transition: drag !== null ? "none" : "transform var(--t-fast)",
          zIndex: drag !== null || lifted ? 1 : undefined,
          outline: lifted ? "var(--stroke-heavy) solid var(--focus)" : undefined,
          borderRadius: "var(--radius-card)",
        }}
      >
        {/* No part of the face opens words of its own here: a press on it is the card's. */}
        <Card face={face} w={props.card.w} h={props.card.h} tips={false} kindWord={false} selected={lifted} />
      </button>
      <button type="button" {...switchTip} {...{ [SORT.discardAttr]: String(uid) }} aria-pressed={out} aria-label={`${SORT_WORDS.discardTip.title} ${face.title}`} onClick={props.onToggle} style={switchStyle}>
        {label}
      </button>
    </div>
  );
}
