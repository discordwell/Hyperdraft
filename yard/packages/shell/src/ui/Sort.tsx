// The shared look at the draw pile (ui/sort.ts): while the engine waits on a look, the shell draws its cards face up in
// the order they will be drawn, over the fight and clear of the hand, and the player sorts them and sends the order.
// A game gets it with no code of its own; one that gives `GameClient.sort.face` has the cards drawn in its own faces,
// and its skin's card frame dresses them either way.
//
// Sorting, by any input:
// - a drag of a card to another card's place, by the mouse or a finger (the card follows the pointer; the place its own
//   middle is over takes it, wherever on it it was taken, and let go clear of the row it goes home, `placeOver`);
// - a click or tap on a card, then on the place it takes (the first is lifted until the second; a second press on the
//   lifted card puts it down);
// - the keyboard: Tab reaches each card, its discard switch and DONE; Enter or Space lifts a card as a click does, and
//   the left and right arrows move the focused card a place.
// Each card's switch under it marks it to discard: DISCARD, and once marked DISCARDED, lit, until a press keeps it
// again. While a card is lifted, by any of these, every place that takes it has a broken edge, the one it is over a whole
// one, and the others have made room for it already: the order seen is the order there will be (the owner, 2026-12-24, of
// every game in which something is carried: "Before one lets go it already lies in the place it is over"). PEEK hides the panel to show the page it covers (the fight's intents, say) and BACK brings it again. DONE
// sends the order: the cards kept, the first first, the rest discarded; then the focus goes back to the hand.
//
// A look that takes one card (`SortChoice.takes`; the owner, 2026-12-21: "always show them the next 3 cards and then let
// them pick one") is the same panel with one press: a card, by a click, a tap or Enter, goes into the hand, and the panel
// is answered. PEEK stands beside its line, so the cards have the height DONE and the switches would take.
//
// A look of so many cards that one row would squeeze them out of their shape, or on a phone under a finger's width, stands
// in two rows: the first is drawn first, each from the left (a lead, 2026-12-24: eighteen cards stood 48 px wide on a desk's
// least page and 35 on a phone's). The arrows up and down move a card a row there. On a phone those rows have no room for a
// switch under each card: the lifted one shows its own on its foot, as a marked one does, and a hold on a card reads its words.
//
// On a phone the panel that sorts has PEEK and DONE beside its line as well, and ends where the hand begins (as asked,
// 2026-12-23: the hand in sight, the cards' words whole at 16 px or more, the line in two rows at most).

import type { CSSProperties, KeyboardEvent, PointerEvent, Ref } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, CardFace, DesignBox } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { ActionButton } from "./Button.tsx";
import { Card } from "./card/Card.tsx";
import { titleOf } from "./card/name.ts";
import { untilTakenAway } from "./taken-away.ts";
import { TIP_PRESS_MS, focusQuietly, tips, useTip } from "./Tip.tsx";
import { ATTR, saysAttrs } from "../page.ts";
import type { SortCardView, SortChoice } from "./sort.ts";
import { SORT, lookFace, lookIn, lookMarks, moveTo, placeAt, placeOver, sortKey, sortLine, sortLineTip, wordsOf } from "./sort.ts";

/** A pointer's travel, in design px, past which a press on a card is a drag and not a click. */
const DRAG_SLOP = 8;
/** The largest a card is drawn (the shell's card size) and the least. */
const CARD = { w: 152, h: 212, least: 96 } as const;
const GAP = 14;
/** The gap where so many cards lie side by side that they have no room at their own width. */
const CLOSE = 6;
const PAD = 16;
/** The least width of a card's discard switch on a desk, where there is room for it. */
const SWITCH_W = 96;
/** How large a switch's word is by its width, at most: DISCARDED stays in it, where a look is so long that it is narrow. */
const SWITCH_WORD = 0.23;
/** Room in the panel besides the cards: the line, the discard switches, DONE and the gaps between. */
const ROOM = { line: 28, switch: 40, done: 52, gaps: 3 * 10 } as const;
/** From a row of cards to the next under it, besides the cards: the switch as it is drawn, the gap over it, the gap between the rows. */
const ROWS = 12, NEXT_ROW = 44 + 8 + ROWS;
/** The least panel's width: room for a short line on one row, and PEEK and DONE side by side under the cards. */
const LEAST_W = 420;
/**
 * The same on a phone: the panel's padding and border, the row of the line with PEEK and DONE, a switch, the gaps down
 * and across, how far over the hand it ends; the least size of its cards' words, and of the panel's width.
 */
const PHONE = { pad: 7, stroke: 2, head: 48, switch: 44, gap: 6, between: 10, over: 4, words: 16, w: 700 } as const;
/** The least width of a thing a finger takes. */
const FINGER = 44;

/** Where the panel stands, how large its cards are, and how they lie: `across` in a row, `down` from a row to the next, 0 where there is one; `onCard`: a card's switch stands on its foot. */
export type SortLaid = { readonly left: number; readonly top: number; readonly width: number; readonly height: number; readonly card: { readonly w: number; readonly h: number }; readonly switchW: number; readonly gap: number; readonly across: number; readonly down: number; readonly onCard: boolean };

/**
 * Where the panel stands in the design box and how large its cards are: across the middle of the box's width, from a
 * little under its top down to no lower than `foot` of its height, so the hand under it stays in sight. `rows` is how
 * many rows the line takes (the panel measures it once drawn): each row past the first is taken from the cards' height.
 * On a phone it ends over the `hand`, whose top the panel measures too, and its cards are as wide as they have room to be.
 * `switchW` is the width of a card's switch, `gap` what stands between two of the wider of the two. More cards than have room
 * at their own width (nine and more in the least window) stand narrower and closer, their switches too, so that the first and
 * the last can be reached; and so many that a card would lose its shape, or a finger's width, stand in two rows.
 */
export function sortLayout(box: Pick<DesignBox, "size" | "form">, n: number, rows = 1, hand = Math.round(box.size.h * 0.7)): SortLaid {
  const { w, h } = box.size;
  const count = Math.max(1, n), half = Math.ceil(count / 2);
  if (box.form === "phone") {
    const P = PHONE;
    const top = Math.round(h * 0.01), edges = 2 * (P.pad + P.stroke), chrome = edges + P.head + P.switch + 2 * P.gap;
    const ch = Math.max(CARD.least, Math.min(CARD.h, hand - P.over - top - chrome));
    const wide = (across: number): number => Math.min(CARD.h, Math.floor((w - 24 - edges - (across - 1) * P.between) / across));
    const two = wide(count) < FINGER, across = two ? half : count, cw = wide(across);
    const width = Math.min(w - 24, Math.max(P.w, across * cw + (across - 1) * P.between + edges));
    const laid = { left: Math.round((w - width) / 2), top, width, switchW: cw, gap: P.between, across, onCard: two };
    if (!two) return { ...laid, height: chrome + ch, card: { w: cw, h: ch }, down: 0 };
    const row = Math.max(FINGER, Math.min(CARD.h, Math.floor((hand - P.over - top - edges - P.head - 2 * P.gap) / 2)));
    return { ...laid, height: edges + P.head + 2 * P.gap + 2 * row, card: { w: cw, h: row }, down: row + P.gap };
  }
  const top = Math.round(h * 0.08);
  const foot = Math.round(h * 0.72);
  const line = ROOM.line * Math.max(1, rows);
  const byHeight = foot - top - 2 * PAD - line - ROOM.switch - ROOM.done - ROOM.gaps;
  const rowOf = (across: number, tall: number) => {
    const byWidth = Math.floor((w - 48 - 2 * PAD - (across - 1) * GAP) / across / (CARD.w / CARD.h));
    const ch = Math.max(CARD.least, Math.min(CARD.h, tall, byWidth));
    const own = Math.round((ch * CARD.w) / CARD.h), room = w - 24 - 2 * PAD;
    const close = across * Math.max(own, SWITCH_W) + (across - 1) * GAP > room, gap = close ? CLOSE : GAP;
    return { ch, own, gap, across, each: close ? Math.floor((room - (across - 1) * gap) / across) : Math.max(own, SWITCH_W) };
  };
  const one = rowOf(count, byHeight), two = one.each < one.own;
  const { ch, own, gap, across, each } = two ? rowOf(half, Math.floor((byHeight - NEXT_ROW) / 2)) : one;
  const width = Math.min(w - 24, Math.max(LEAST_W, across * each + (across - 1) * gap + 2 * PAD));
  const height = 2 * PAD + line + ch + (two ? ch + NEXT_ROW : 0) + ROOM.switch + ROOM.done + ROOM.gaps;
  return { left: Math.round((w - width) / 2), top, width, height, card: { w: Math.min(own, each), h: ch }, switchW: each, gap, across, down: two ? ch + NEXT_ROW : 0, onCard: false };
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
  const Panel = choice.takes ? TakePanel : SortPanel;
  return <Panel key={choice.cards.map((c) => c.uid).join(",")} choice={choice} box={props.box} />;
}

type Off = { readonly x: number; readonly y: number };
const HOME: Off = { x: 0, y: 0 };
const awayFrom = (from: Off, to: Off): Off => ({ x: to.x - from.x, y: to.y - from.y });

type Drag = { readonly uid: number; readonly pointerId: number; readonly x0: number; readonly y0: number; readonly at: number; readonly dx: number; readonly dy: number; readonly moved: boolean; /** The place it is over; null clear of the row. */ readonly to: number | null };

/** The panel's frame, one for a look that sorts and one that takes. */
const PANEL = { boxSizing: "border-box", zIndex: "var(--z-inspect)", alignItems: "center", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", boxShadow: "0 8px 24px var(--shadow)" } as const satisfies CSSProperties;

/** PEEK: hides the panel to show what it covers, and as BACK brings it again, in sight all the while. */
function PeekButton(props: { readonly peeking: boolean; readonly onPress: () => void; readonly style?: CSSProperties }) {
  const words = wordsOf(useStore().game, useSnap().obs);
  const tip = useTip(props.peeking ? words.backTip : words.peekTip, { focusOpens: false });
  return (
    <button type="button" {...tip} data-control={SORT.peek} aria-pressed={props.peeking} aria-label={words.peekTip.title} onClick={props.onPress} style={{ fontSize: "var(--fs-sm)", minWidth: 96, minHeight: 48, visibility: "visible", ...props.style }}>
      {props.peeking ? words.back : words.peek}
    </button>
  );
}

/** A take panel's parts besides its cards, by form: the padding, the line's row (PEEK's height), the TAKE strip under a card, the gaps down and across. */
const TAKE = {
  desk: { pad: 10, head: 48, strip: 32, gap: 8, between: 14 },
  phone: { pad: 7, head: 44, strip: 28, gap: 6, between: 10 },
} as const;

/** Where a panel that takes one of `n` cards stands, and how large its cards are: as tall as the box leaves them over the hand, at most the shell's card and half as much again. */
export function takeLayout(box: Pick<DesignBox, "size" | "form">, n: number): { readonly left: number; readonly top: number; readonly width: number; readonly height: number; readonly card: { readonly w: number; readonly h: number } } {
  const { w, h } = box.size;
  const phone = box.form === "phone";
  const T = TAKE[phone ? "phone" : "desk"];
  const top = Math.round(h * (phone ? 0.01 : 0.08));
  const foot = Math.round(h * (phone ? 0.7 : 0.72));
  const chrome = 2 * T.pad + T.head + T.strip + T.gap;
  const count = Math.max(1, n);
  const byWidth = Math.floor((w - 24 - 2 * T.pad - (count - 1) * T.between) / count / (CARD.w / CARD.h));
  const ch = Math.max(CARD.least, Math.min(CARD.h * 1.5, foot - top - chrome, byWidth));
  const cw = Math.round((ch * CARD.w) / CARD.h);
  // Wide enough for the line in two rows beside PEEK, however few cards it shows.
  const width = Math.min(w - 24, Math.max(600, count * cw + (count - 1) * T.between + 2 * T.pad));
  return { left: Math.round((w - width) / 2), top, width, height: chrome + ch, card: { w: cw, h: ch } };
}

/** A look that takes one card: each card a press that puts it in the hand. */
export function TakePanel(props: { readonly choice: SortChoice; readonly box: DesignBox }) {
  const store = useStore();
  const snap = useSnap();
  const words = wordsOf(store.game, snap.obs);
  const [peeking, setPeeking] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const L = takeLayout(props.box, props.choice.cards.length);
  const T = TAKE[props.box.form === "phone" ? "phone" : "desk"];
  // The page itself focuses the first card as the look opens, opening no tooltip, so a keyboard player starts on it.
  useEffect(() => focusQuietly(panel.current?.querySelector<HTMLElement>(`[${SORT.takeAttr}]`) ?? null), []);
  return (
    <div ref={panel} role="dialog" aria-label={words.takeTitle} data-region={SORT.region} className="col" data-peeking={peeking ? "true" : undefined} style={{ ...PANEL, position: "absolute", left: L.left, top: L.top, width: L.width, padding: T.pad, gap: T.gap, visibility: peeking ? "hidden" : undefined }}>
      <div className="row" style={{ width: "100%", minHeight: T.head, gap: T.gap, alignItems: "center", justifyContent: "space-between", flexWrap: "nowrap" }}>
        <span data-words="prompt" className="display" style={{ flex: "1 1 0", fontSize: props.box.form === "phone" ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.15, textAlign: "left", textWrap: "balance", paddingLeft: 6 }}>
          {sortLine(store.game, props.choice, snap.obs)}
        </span>
        <PeekButton peeking={peeking} onPress={() => setPeeking((p) => !p)} style={{ flex: "none", minHeight: T.head }} />
      </div>
      <div className="row" style={{ gap: T.between, justifyContent: "center", flexWrap: "nowrap" }}>
        {props.choice.cards.map((c) => (
          <TakeCard key={c.uid} uid={c.uid} marks={lookMarks(store.game, c, snap.obs)} face={lookFace(store.game, c, snap.obs)} card={L.card} phone={props.box.form === "phone"} />
        ))}
      </div>
    </div>
  );
}

/** One card of a look that takes one: its face over the word TAKE, the whole of it one press. It says that the card leaves the look (page.ts `Says`). */
function TakeCard(props: { readonly uid: number; readonly marks: ReturnType<typeof lookMarks>; readonly face: CardFace; readonly card: { readonly w: number; readonly h: number }; readonly phone: boolean }) {
  const words = wordsOf(useStore().game, useSnap().obs);
  const key = sortKey([props.uid], new Set());
  const tip = useTip({ title: titleOf(props.face), line: [props.marks?.says, words.takeTip].filter((x) => x !== undefined).join(" ") }, { focusOpens: false });
  return (
    <ActionButton
      actionKey={key}
      tip={tip}
      control="look-take"
      attrs={{ ...props.marks?.attrs, [SORT.takeAttr]: String(props.uid), ...saysAttrs({ what: "leaves", of: `card:${props.uid}`, n: null, on: [key] }) }}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0, padding: 0, minWidth: 0, minHeight: 0, border: "none", background: "transparent", color: "inherit", cursor: "pointer", borderRadius: "var(--radius-card)" }}
    >
      {/* A finger's hold reads the card; its words open on their own only for a mouse, which hovers them. */}
      <Card face={props.face} w={props.card.w} h={props.card.h} tips={!props.phone} kindWord={false} />
      <span className="display" style={{ width: "100%", height: TAKE[props.phone ? "phone" : "desk"].strip, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", borderRadius: 10, boxSizing: "border-box", fontSize: "var(--fs-md)", lineHeight: 1 }}>
        {words.taken}
      </span>
    </ActionButton>
  );
}

export function SortPanel(props: { readonly choice: SortChoice; readonly box: DesignBox }) {
  const store = useStore();
  const snap = useSnap();
  const words = wordsOf(store.game, snap.obs);
  const shown = props.choice.cards;
  const [order, setOrder] = useState<readonly number[]>(() => shown.map((c) => c.uid));
  const [out, setOut] = useState<ReadonlySet<number>>(() => new Set());
  const [picked, setPicked] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** The place the pointer is on while a card lifted by a click waits for one. */
  const [pointed, setPointed] = useState<number | null>(null);
  /** The card that was let go on a place: it is there, and does not go there. */
  const [laid, setLaid] = useState<number | null>(null);
  /** Whether the panel is hidden to show the page under it, all but the control that brings it back. */
  const [peeking, setPeeking] = useState(false);
  /** A press that ended a drag is no click, nor is one that a finger's release has already taken. */
  const dragged = useRef(false);
  /** Whether the press now under way has lifted its card, and what ends the watch over that press (ui/taken-away.ts). */
  const lifts = useRef(false), away = useRef<(() => void) | null>(null);
  useEffect(() => () => away.current?.(), []);
  // Escape puts down a card a click has lifted, too.
  useEffect(() => {
    if (picked === null) return;
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setPicked(null);
    };
    window.addEventListener("keydown", escape, { capture: true });
    return () => window.removeEventListener("keydown", escape, { capture: true });
  }, [picked]);
  const slots = useRef(new Map<number, HTMLElement>());
  const done = useRef<HTMLButtonElement>(null);
  const focusOn = useRef<number | null>(null);
  const lineEl = useRef<HTMLSpanElement>(null);
  /** How many rows the line takes as drawn: one until measured. */
  const [rows, setRows] = useState(1);
  const phone = props.box.form === "phone";
  /** Where the hand begins, down the box, as drawn: not known until measured. */
  const [hand, setHand] = useState<number | undefined>(undefined);
  const panel = useRef<HTMLDivElement>(null);
  const L = sortLayout(props.box, shown.length, rows, hand);
  const scale = props.box.scale > 0 ? props.box.scale : 1;
  const byUid = new Map(shown.map((c) => [c.uid, c]));
  const faceOf = (c: SortCardView): CardFace => lookFace(store.game, c, snap.obs);
  const key = sortKey(order, out);
  const doneTip = useTip(words.doneTip);
  const line = sortLine(store.game, props.choice, snap.obs, L.down > 0);
  const says = sortLineTip(store.game, props.choice, snap.obs);
  const lineSays = useTip({ title: line, line: says ?? "" });
  const lineTip = says === null ? {} : lineSays;

  // The line's rows as drawn, so the panel lays its cards under all of them and still ends above the hand.
  useLayoutEffect(() => {
    if (phone) {
      const box = panel.current?.offsetParent?.getBoundingClientRect();
      if (box === undefined) return;
      const tops = [...document.querySelectorAll(`[${ATTR.cardZone}="hand"]`)].map((c) => c.getBoundingClientRect().top);
      // With no card in the hand there is none to keep in sight.
      const top = Math.round((Math.min(box.bottom, ...tops) - box.top) / scale);
      if (top !== hand) setHand(top);
      return;
    }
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
  /** From one place to the next: a card, or the switch under it where that is wider, and the gap. */
  const pitch = Math.max(L.card.w, L.switchW) + L.gap, places = { n: order.length, across: L.across, pitch, down: L.down, ...L.card };
  /** The card in the hand, by a drag or a click, the place it would go to now, and the order that would make. */
  const lifted = drag?.moved === true ? drag.uid : picked, to = drag?.moved === true ? drag.to : picked === null ? null : pointed;
  const then = lifted === null || to === null ? order : moveTo(order, lifted, to);
  const press = (uid: number) => {
    setPointed(null);
    if (picked === null) setPicked(uid);
    else if (picked === uid) setPicked(null);
    else {
      move(picked, order.indexOf(uid));
      setPicked(null);
    }
  };
  /**
   * A click on a card, or on the place that lies over it once one is lifted: the click after a finger's tap comes to that
   * place, and must not put the card down that the tap has just lifted.
   */
  const clicked = (uid: number) => {
    if (dragged.current) dragged.current = false;
    else press(uid);
  };
  /** The press is over; a card still in the air goes back to its place. */
  const over = () => {
    away.current?.();
    away.current = null;
    setDrag(null);
  };
  const onPointerDown = (uid: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    // A second finger beside the one that has a card.
    if (e.isPrimary === false) return;
    dragged.current = lifts.current = false;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // A pointer the browser no longer knows (a script's event, as a finger in WebKit's tests is): its moves come to the card under it.
    }
    away.current?.();
    away.current = untilTakenAway({ pointerId: e.pointerId, held: () => lifts.current, lost: () => {
      dragged.current = lifts.current;
      over();
    } });
    setDrag({ uid, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, at: e.timeStamp, dx: 0, dy: 0, moved: false, to: null });
    setLaid(null);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    // The move that has just taken the card away (the mouse's other button) comes to the card too, before it is drawn at home:
    // it picks nothing up again. Regression (seen on the page, 2026-12-24): the card stayed in the air.
    if (away.current === null) return;
    if (drag === null || drag.pointerId !== e.pointerId) return;
    const dx = (e.clientX - drag.x0) / scale;
    const dy = (e.clientY - drag.y0) / scale;
    const moved = drag.moved || Math.hypot(dx, dy) > DRAG_SLOP;
    // A card picked up is a drag: no hold reads its words, and what is open closes (as a hand's card, ui/drag.ts).
    if (moved && !drag.moved) {
      tips.lifted(e.pointerId);
      lifts.current = true;
    }
    setDrag({ ...drag, dx, dy, moved, to: placeOver(places, order.indexOf(drag.uid), dx, dy) });
  };
  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag === null || drag.pointerId !== e.pointerId) return;
    if (drag.moved) {
      dragged.current = true;
      if (drag.to !== null) {
        move(drag.uid, drag.to);
        setLaid(drag.uid);
      }
      setPicked(null);
    } else if (e.pointerType !== "mouse") {
      // A finger's tap is taken on its release, and the click after it goes nowhere; a hold read the card's words and
      // lifts nothing (the shell's touch rules: a tap acts, a hold reads).
      dragged.current = true;
      if (e.timeStamp - drag.at < TIP_PRESS_MS) press(drag.uid);
    }
    over();
  };
  const onKeyDown = (uid: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    // A key's press is never the click a finger's release already took.
    dragged.current = false;
    const by = ({ ArrowLeft: -1, ArrowRight: 1, ...(L.down > 0 ? { ArrowUp: -L.across, ArrowDown: L.across } : {}) } as Readonly<Record<string, number>>)[e.key];
    if (by === undefined) return;
    // The arrows are the panel's while a card has the focus: no game key reads them.
    e.preventDefault();
    e.stopPropagation();
    const at = order.indexOf(uid);
    focusOn.current = uid;
    // Up from the first row and down from the last lead nowhere.
    if (Math.abs(by) === 1 || (at + by >= 0 && Math.floor((at + by) / L.across) < Math.ceil(order.length / L.across))) move(uid, at + by);
  };
  const toggle = (uid: number) => {
    // The click after the tap that lifted a card comes to the switch that has come up under the finger.
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    setPicked(null);
    setOut((s) => {
      const next = new Set(s);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
  };

  const buttons = (
    <>
      <PeekButton peeking={peeking} onPress={() => setPeeking((p) => !p)} style={{ flex: "none" }} />
      <button
        ref={done}
        type="button"
        {...doneTip}
        data-control={SORT.done}
        data-action-key={key}
        data-action-name={words.doneTip.title}
        data-move-on="done"
        aria-label={words.doneTip.title}
        onClick={() => store.send({ kind: "act", key: key as ActionKey })}
        style={{ flex: "none", fontSize: "var(--fs-xl)", minWidth: phone ? 120 : 160, minHeight: 48 }}
      >
        {words.done}
      </button>
    </>
  );
  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={words.title}
      data-region={SORT.region}
      className="col"
      data-peeking={peeking ? "true" : undefined}
      // The panel grows past its laid height when its line takes two rows, so DONE stays inside it. Regression (the check
      // of the look, 2026-12-20): a look of one card at the least width wrapped the line and DONE ran over the border.
      style={{ ...PANEL, position: "absolute", left: L.left, top: L.top, width: L.width, minHeight: L.height, padding: phone ? PHONE.pad : PAD, gap: phone ? PHONE.gap : 10, visibility: peeking ? "hidden" : undefined }}
    >
      {phone ? (
        <div className="row" style={{ width: "100%", minHeight: PHONE.head, gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
          <span {...lineTip} data-words="prompt" className="display" style={{ flex: "1 1 0", fontSize: "var(--fs-md)", lineHeight: 1.15, textAlign: "left", textWrap: "balance", paddingLeft: 6 }}>
            {line}
          </span>
          {buttons}
        </div>
      ) : (
        <span {...lineTip} ref={lineEl} data-words="prompt" className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: `${ROOM.line}px`, textAlign: "center", textWrap: "balance" }}>
          {line}
        </span>
      )}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${L.across}, ${pitch - L.gap}px)`, columnGap: L.gap, rowGap: phone ? PHONE.gap : ROWS, justifyContent: "center", position: "relative" }}>
        {order.map((uid, i) => (
          <SortSlot
            key={uid}
            uid={uid}
            face={faceOf(byUid.get(uid)!)}
            marks={lookMarks(store.game, byUid.get(uid)!, snap.obs)}
            place={i}
            of={order.length}
            out={out.has(uid)}
            lifted={picked === uid}
            aside={uid === lifted ? HOME : awayFrom(placeAt(places, i), placeAt(places, then.indexOf(uid)))}
            still={lifted === null}
            laid={laid === uid}
            drag={drag !== null && drag.uid === uid && drag.moved ? drag : null}
            card={L.card}
            switchW={L.switchW}
            phone={phone}
            onCard={L.onCard}
            answer={key}
            slot={(el) => {
              if (el === null) slots.current.delete(uid);
              else slots.current.set(uid, el);
            }}
            onPointerDown={onPointerDown(uid)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onClick={() => clicked(uid)}
            onKeyDown={onKeyDown(uid)}
            onSwitchDown={() => {
              dragged.current = false;
            }}
            onToggle={() => toggle(uid)}
          />
        ))}
        {/* The places that take the card lifted; one lifted by a click goes to the one pressed. */}
        {lifted !== null && order.map((uid, i) => (
          <span
            key={`place:${uid}`}
            aria-hidden="true"
            {...{ [SORT.placeAttr]: String(i) }}
            {...(i === (to ?? -1) ? { [SORT.overAttr]: "" } : {})}
            onPointerEnter={() => setPointed(i)}
            onPointerLeave={() => setPointed((x) => (x === i ? null : x))}
            onPointerDown={() => {
              dragged.current = false;
            }}
            onClick={() => clicked(uid)}
            style={{ position: "absolute", left: `calc(50% + ${placeAt(places, i).x - ((L.across - 1) * pitch) / 2 - L.card.w / 2}px)`, top: placeAt(places, i).y, width: L.card.w, height: L.card.h, boxSizing: "border-box", borderRadius: "var(--radius-card)", outline: `3px ${i === to ? "solid" : "dashed"} var(--hot)`, outlineOffset: 1, ...(i === to ? { boxShadow: "0 0 16px 4px var(--hot)" } : {}), zIndex: 2, cursor: "pointer", pointerEvents: picked === null || drag !== null ? "none" : "auto" }}
          />
        ))}
      </div>
      {!phone && (
        <div className="row" style={{ gap: 12, justifyContent: "center", alignItems: "center", flexWrap: "nowrap" }}>
          {buttons}
        </div>
      )}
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
  readonly marks: ReturnType<typeof lookMarks>;
  readonly place: number;
  readonly of: number;
  readonly out: boolean;
  readonly lifted: boolean;
  /** How far it stands aside for the one lifted; `still`: none is, and nothing here is on its way. `laid`: it was just let go here. */
  readonly aside: Off;
  readonly still: boolean;
  readonly laid: boolean;
  readonly drag: Drag | null;
  readonly card: { readonly w: number; readonly h: number };
  readonly switchW: number;
  readonly phone: boolean;
  readonly onCard: boolean;
  readonly answer: string;
  readonly slot: Ref<HTMLButtonElement>;
  readonly onPointerDown: (e: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerMove: (e: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerUp: (e: PointerEvent<HTMLButtonElement>) => void;
  readonly onClick: () => void;
  readonly onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  /** A press of the switch's own begins, and not the click that ends a card's. */
  readonly onSwitchDown: () => void;
  readonly onToggle: () => void;
}) {
  const { uid, face, out, lifted, drag } = props;
  const words = wordsOf(useStore().game, useSnap().obs);
  const tip = useTip({ title: titleOf(face), line: [props.marks?.says, props.onCard ? face.text : words.cardLine].filter((x) => x !== undefined).join(" ") }, { focusOpens: false });
  const switchTip = useTip(out ? words.discardedTip : words.discardTip, { focusOpens: false });
  const both = <E,>(a: ((e: E) => void) | undefined, b: (e: E) => void) => (e: E) => {
    a?.(e);
    b(e);
  };
  // On a phone it is as wide as its card: a look of ten there leaves it no more, and one drawn wider had its first card and its last off the page.
  // The switch says the card's state once marked, lit, and a press keeps it again. Regression (the check of the look,
  // 2026-12-20): marked, it read KEEP, lit, which read as the card being kept.
  const label = out ? words.discarded : words.discard;
  const switchStyle: CSSProperties = { fontSize: `min(var(--fs-sm), ${Math.floor(props.switchW * SWITCH_WORD)}px)`, minHeight: 44, padding: props.phone || props.switchW < SWITCH_W ? "4px 2px" : "4px 10px", width: props.switchW, minWidth: 0, ...(out ? { background: "var(--hot)", color: "var(--on-hot)" } : {}) };
  const onCard: CSSProperties = { position: "absolute", left: 0, bottom: 0, zIndex: 2, display: "flex", background: "var(--plate)" };
  return (
    <div {...props.marks?.attrs} className="col" style={{ gap: props.phone ? PHONE.gap : 8, alignItems: "center", position: "relative", transform: `translate(${props.aside.x}px, ${props.aside.y}px)`, transition: props.still ? "none" : "transform var(--t-fast)", ...(drag !== null || (props.onCard && lifted) ? { zIndex: 3 } : {}) }}>
      <button
        type="button"
        {...tip}
        ref={props.slot}
        {...{ [SORT.cardAttr]: String(uid) }}
        {...(out ? { [SORT.outAttr]: "true" } : {})}
        {...saysAttrs({ what: "leaves", of: `card:${uid}`, n: null, on: [props.answer] })}
        data-selected={lifted ? "true" : undefined}
        aria-label={`${titleOf(face)}, ${props.place + 1} of ${props.of}${out ? `, ${words.discardedTip.title.toLowerCase()}` : ""}. ${words.cardHow}`}
        aria-pressed={lifted}
        onPointerDown={both(tip.onPointerDown, props.onPointerDown)}
        onPointerMove={both(tip.onPointerMove, props.onPointerMove)}
        onPointerUp={both(tip.onPointerUp, props.onPointerUp)}
        onPointerCancel={tip.onPointerCancel}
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
          transition: drag !== null || props.laid ? "none" : "transform var(--t-fast)",
          zIndex: drag !== null || lifted ? 1 : undefined,
          outline: lifted ? "var(--stroke-heavy) solid var(--focus)" : undefined,
          borderRadius: "var(--radius-card)",
        }}
      >
        {/* No part of the face opens words of its own here: a press on it is the card's. */}
        <Card face={face} w={props.card.w} h={props.card.h} tips={false} kindWord={false} selected={lifted} {...(props.phone ? { textLeast: PHONE.words, wordsFirst: true } : {})} />
      </button>
      {(!props.onCard || lifted || out) && (
        // A game's button may let what is under it through: on the card it has a ground.
        <div style={props.onCard ? onCard : undefined}>
          <button type="button" {...switchTip} {...{ [SORT.discardAttr]: String(uid) }} aria-pressed={out} aria-label={`${words.discardTip.title} ${titleOf(face)}`} onPointerDown={both(switchTip.onPointerDown, props.onSwitchDown)} onClick={props.onToggle} style={switchStyle}>
            {label}
          </button>
        </div>
      )}
    </div>
  );
}
