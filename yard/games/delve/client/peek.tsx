// A card's next tier on its peek (the G2 architect, 2026-12-12; G2's standing affordances: "Any card anywhere shows its
// upgraded face"; screens.json, Deck view: "Every card, each with its next tier on a peek"; Card reward: "the raised
// face can be seen"). Wherever a card is drawn (the hand, a reward, the bench, the trader, the deck and the piles, the
// forge), the page wraps it in `Peekable`: a right-click or a long press on it (L118, the owner: "when I right-click on a
// card, I should be able to see the upgraded version") or a frame's `peek:<uid>` tag opens its peek (`Local.peek`, msg
// `peek`): the card one tier up beside it, drawn as `faceOf` draws any card, in its new metal, with its words a tooltip.
// Escape, a press elsewhere or a step closes it, and so does the card leaving the page. The card's tooltip says how to
// open it. A forge's raise is read this way before it is taken (L119). Opening a peek changes nothing: no card laid moves
// (L143), no action is taken, the card stays the control it was. The peek stands beside the card inside the window,
// drawn over the whole page (a drawer's scroll does not cut it), and never over the hand's cards in reach
// (screen.hand-veiled) nor over a control (screen.covered): a card in the hand passes `side` "above".
//
// The unit `bar` writes it (G2, 2026-12-12). Every unit that draws a card wraps it here.

import type { CSSProperties, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TIP_PRESS_MS, tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { tierName } from "../mechanics/course/words.ts";
import type { Model, Msg } from "./shape.tsx";
import { cardFrame } from "./skin.tsx";
import type { Faced } from "./table.tsx";
import { faceFor, faceOf } from "./table.tsx";

/**
 * The card one tier up as `faceOf` draws it, or null for a card with no next tier: junk, and a card at the game's top
 * tier (core `CardFaceView.upgrade`, its words at this tier and the next, null for both). Its tooltip's title says the
 * metal it would be raised to; its line is the raised card's words.
 */
export function nextFace(c: CardFaceView, uid: number, o: Observation): Faced | null {
  if (c.upgrade === null) return null;
  const tier = c.tier + 1;
  const up: CardFaceView = { ...c, tier, upgraded: true, cost: c.upgrade.to.cost, text: c.upgrade.to.text, tierMark: { word: c.tierMark.word === null ? null : tierName(tier), plus: c.tierMark.plus + 1 }, upgrade: null };
  const f = faceOf(up, uid, o);
  return { face: f.face, said: { title: `${c.name}, raised to ${tierName(tier)}`, line: f.said.line } };
}

/** Where a peek stands by its card. */
export type PeekSide = "left" | "right" | "above";

/** The room between a card and its peek, in design px, where the peek's mark stands. */
export const PEEK_GAP = 16;

/** A press held still this far, in px, is a long press; one that moves further is a drag. */
const PRESS_SLOP = 8;

/** The design box the page is drawn in (packages/shell/src/app/App.tsx `App`): a peek is drawn over it, in its px. */
const APP = '[data-region="app"]';

/** Where an open peek stands, in the app box's design px; `side` is the side it took. */
type At = { readonly x: number; readonly y: number; readonly side: PeekSide; readonly host: HTMLElement };

/** The sides tried, in order, from the one wanted: the other side across, then above (or, from above, right then left). */
const ORDER: Readonly<Record<PeekSide, readonly PeekSide[]>> = { right: ["right", "left", "above"], left: ["left", "right", "above"], above: ["above", "right", "left"] };

/** A box in the app box's design px. */
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where a peek of `w` by `h` stands by a card at `card` (each in the box's design px) inside a box of `box`, clear of
 * every box in `avoid` (the page's controls and its other cards: a peek over the Work button hid it, G2 integrator,
 * 2026-12-12): the first side of `ORDER` from `want` where it stands whole inside the box and clear; else the place
 * nearest the card, beside or above it, that is, slid along an edge of the card or of a thing in its way; else the
 * first side inside the box, else `want`, its top or left kept inside the box.
 */
export function peekAt(card: Box, size: { readonly w: number; readonly h: number }, box: { readonly w: number; readonly h: number }, want: PeekSide, avoid: readonly Box[] = []): { readonly x: number; readonly y: number; readonly side: PeekSide } {
  const place = (s: PeekSide) => (s === "right" ? { x: card.x + card.w + PEEK_GAP, y: card.y } : s === "left" ? { x: card.x - PEEK_GAP - size.w, y: card.y } : { x: card.x, y: card.y - PEEK_GAP - size.h });
  const inside = (p: { readonly x: number; readonly y: number }) => p.x >= 0 && p.y >= 0 && p.x + size.w <= box.w && p.y + size.h <= box.h;
  const fits = (p: { readonly x: number; readonly y: number }) => inside(p) && !meets({ ...p, ...size }, card) && avoid.every((o) => !meets({ ...p, ...size }, o));
  const plain = ORDER[want].find((s) => fits(place(s)));
  if (plain !== undefined) return { ...place(plain), side: plain };
  if (avoid.length > 0) {
    const edges = [card, ...avoid];
    const xs = new Set(edges.flatMap((o) => [o.x, o.x - PEEK_GAP - size.w, o.x + o.w + PEEK_GAP]));
    const ys = new Set(edges.flatMap((o) => [o.y, o.y - PEEK_GAP - size.h, o.y + o.h + PEEK_GAP]));
    let best: { readonly x: number; readonly y: number; readonly d: number } | null = null;
    for (const x of xs)
      for (const y of ys) {
        // Beside the card or above it: a peek under its card would stand over the hand or off the page's foot.
        if (y + size.h > card.y && x < card.x + card.w && x + size.w > card.x) continue;
        if (!fits({ x, y })) continue;
        const d = Math.hypot(x + size.w / 2 - (card.x + card.w / 2), y + size.h / 2 - (card.y + card.h / 2));
        if (best === null || d < best.d) best = { x, y, d };
      }
    if (best !== null) return { x: best.x, y: best.y, side: best.y + size.h <= card.y ? "above" : best.x >= card.x + card.w ? "right" : "left" };
  }
  const side = ORDER[want].find((s) => inside(place(s))) ?? want;
  const p = place(side);
  return { x: Math.max(0, Math.min(box.w - size.w, p.x)), y: Math.max(0, Math.min(box.h - size.h, p.y)), side };
}

/** What a peek stands clear of: a control, a card, and anything that takes a press. */
const IN_THE_WAY = '[data-move-on], [data-control], [data-action-key], [data-card-uid], button, a[href], [role="button"]';

/**
 * The boxes a peek of the card in `el` stands clear of, in `host`'s design px (`k` its scale): the controls and cards
 * of the layer the card is drawn in (a drawer, else the page), never the card itself, what holds it, or a peek.
 */
function inTheWay(el: HTMLElement, host: HTMLElement, k: number): readonly Box[] {
  const b = host.getBoundingClientRect();
  const layer = el.closest<HTMLElement>('[data-region^="drawer-"]') ?? host;
  const out: Box[] = [];
  for (const e of layer.querySelectorAll<HTMLElement>(IN_THE_WAY)) {
    if (el.contains(e) || e.contains(el) || e.closest('[data-region="peek"]') !== null) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || e.checkVisibility?.({ visibilityProperty: true }) === false) continue;
    out.push({ x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k });
  }
  return out;
}

/**
 * The raised face: the card one tier up, in its new metal's frame, with its words a tooltip; the peek's mark in the gap
 * toward the card. A picture, never a control: a press on it goes no further, so it never reaches a control the card is
 * drawn in (React carries a portal's events to its parents: a trader's card is its buy button), and a right-click on it
 * closes it (`close`).
 */
function RaisedFace(props: { readonly faced: Faced; readonly uid: number; readonly tier: number; readonly w: number; readonly h: number; readonly side: PeekSide; readonly style: CSSProperties; readonly box: (el: HTMLDivElement | null) => void; readonly close: () => void }) {
  const names = useSnap().shell.settings.labels;
  const tip = useTip(props.faced.said);
  const mark: CSSProperties =
    props.side === "right" ? { left: -PEEK_GAP, top: 0, bottom: 0, width: PEEK_GAP } : props.side === "left" ? { right: -PEEK_GAP, top: 0, bottom: 0, width: PEEK_GAP } : { left: 0, right: 0, bottom: -PEEK_GAP, height: PEEK_GAP };
  return (
    <div
      ref={props.box}
      {...tip}
      role="group"
      aria-label={props.faced.said.title}
      data-region="peek"
      data-peek-of={String(props.uid)}
      data-peek-tier={String(props.tier)}
      data-peek-side={props.side}
      onPointerDown={(e) => {
        tip.onPointerDown(e);
        e.stopPropagation();
      }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        props.close();
      }}
      style={{ position: "absolute", width: props.w, height: props.h, zIndex: "calc(var(--z-dialog) + 1)", borderRadius: "var(--radius-card)", boxShadow: "var(--shadow-hard)", ...cardFrame(props.tier), ...props.style }}
    >
      <Card face={faceFor(props.faced.face, names)} w={props.w} h={props.h} zone="peek" tips kindWord={false} />
      <span aria-hidden="true" style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", ...mark }}>
        <Glyph name="peek" size={14} />
      </span>
    </div>
  );
}

/**
 * A card drawn with its peek: `children` is the card as the page draws it, `w` and `h` its size, `card` and `uid` what
 * it is (the uid the page draws it under: `Local.peek` names it), `o` the observation its face is read against. `side`:
 * where the peek stands, by the page's room (default right, or left where the card is in the window's right half); a
 * side that leaves the window gives way to the next (`peekAt`). The wrapper is a box of `w` by `h` that draws its card;
 * `face` sizes the raised face where the page draws the card as no card (default `w` by `h`). The card it holds is drawn
 * in its metal (LN121: the skin's `card.frame` is the game's, and `cardFrame` sets the frame's ink to the tier's metal;
 * left undone by the units, every card's frame was the keyline's ink; G2 integrator, 2026-12-12), but where `frame` is
 * false: a card laid in its block, whose frame is the block's own (course.tsx `LAID_WINDOW`).
 *
 * In a page drawn in the app's box (a browser) the open peek is drawn over the whole box, beside where the card stands;
 * drawn alone (a test's markup), it stands beside the card in the wrapper.
 */
export function Peekable(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation; readonly w: number; readonly h: number; readonly side?: "left" | "right" | "above"; readonly face?: { readonly w: number; readonly h: number }; readonly frame?: boolean; readonly children: ReactNode }): ReactNode {
  const store = useStore();
  // The raised face's size: the card's own, or a card's where the page draws the card as no card (a forge's tile, 150 by
  // 60: its raised face drawn in the tile's box cut its words 30 px past it with Names on; G2 integrator, 2026-12-12).
  const size = props.face ?? { w: props.w, h: props.h };
  const snap = useSnap();
  const model = snap.model as unknown as Model;
  const open = (model.peek ?? null) === props.uid;
  const faced = open ? nextFace(props.card, props.uid, props.o) : null;
  const wrap = useRef<HTMLSpanElement | null>(null);
  const peek = useRef<HTMLDivElement | null>(null);
  const [at, setAt] = useState<At | null>(null);
  const send = (card: number | null): void => {
    store.send({ kind: "local", msg: { t: "peek", card } satisfies Msg });
  };
  const sendRef = useRef(send);
  sendRef.current = send;

  // A long press with a finger or a pen opens it (a mouse's right press opens it by its menu); its release clicks nothing.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const from = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const pressed = useRef(false);
  const stop = (): void => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  // Open: Escape closes it first (before a drawer it stands in); a press off the card and its peek closes it, and the
  // press goes on to do what it does (a gesture is one press). The card leaving the page closes it.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      sendRef.current(null);
    };
    const press = (e: globalThis.PointerEvent) => {
      const t = e.target;
      if (t instanceof Node && (wrap.current?.contains(t) === true || peek.current?.contains(t) === true)) return;
      sendRef.current(null);
    };
    window.addEventListener("keydown", key, { capture: true });
    window.addEventListener("pointerdown", press, { capture: true });
    return () => {
      window.removeEventListener("keydown", key, { capture: true });
      window.removeEventListener("pointerdown", press, { capture: true });
    };
  }, [open]);
  useEffect(
    () => () => {
      const m = store.getSnapshot().model as unknown as Model;
      if ((m.peek ?? null) === props.uid) sendRef.current(null);
    },
    [store, props.uid],
  );

  // Where it stands, over the app's box: measured before the page is painted, so it never shows in a wrong place.
  useLayoutEffect(() => {
    const el = open && faced !== null ? wrap.current : null;
    const host = el?.closest<HTMLElement>(APP) ?? null;
    if (el === null || host === null) {
      if (at !== null) setAt(null);
      return;
    }
    const b = host.getBoundingClientRect();
    const k = host.offsetWidth === 0 ? 1 : b.width / host.offsetWidth;
    const r = el.getBoundingClientRect();
    const card = { x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k };
    const box = { w: host.offsetWidth, h: host.offsetHeight };
    const want: PeekSide = props.side ?? (card.x + card.w / 2 > box.w / 2 ? "left" : "right");
    const p = peekAt(card, size, box, want, inTheWay(el, host, k));
    if (at === null || at.host !== host || Math.abs(at.x - p.x) > 0.5 || Math.abs(at.y - p.y) > 0.5 || at.side !== p.side) setAt({ ...p, host });
  });

  const onContextMenu = (e: MouseEvent<HTMLElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    // A long press that opened it already: the menu a finger's hold also fires adds nothing.
    if (pressed.current) return;
    send(open ? null : props.uid);
  };
  const onPointerDown = (e: PointerEvent<HTMLElement>): void => {
    stop();
    pressed.current = false;
    if (e.pointerType === "mouse" || e.button !== 0) return;
    from.current = { x: e.clientX, y: e.clientY };
    timer.current = setTimeout(() => {
      timer.current = null;
      pressed.current = true;
      // The card's own tooltip, timed by the same press, gives way to the peek (Tip.tsx `takePress`).
      tips.clear();
      tips.takePress();
      sendRef.current(props.uid);
    }, TIP_PRESS_MS);
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>): void => {
    const f = from.current;
    if (timer.current !== null && f !== null && Math.hypot(e.clientX - f.x, e.clientY - f.y) > PRESS_SLOP) stop();
  };
  const onClickCapture = (e: MouseEvent<HTMLElement>): void => {
    if (!pressed.current) return;
    pressed.current = false;
    e.stopPropagation();
    e.preventDefault();
  };

  // While a drawer is open, a card of the page under it draws no peek over the drawer.
  const under = snap.shell.drawer !== null && wrap.current !== null && wrap.current.closest('[data-region^="drawer-"]') === null;
  const tier = props.card.tier + 1;
  const face =
    faced === null || under ? null : at !== null ? (
      createPortal(<RaisedFace faced={faced} uid={props.uid} tier={tier} w={size.w} h={size.h} side={at.side} style={{ left: at.x, top: at.y }} box={(el) => (peek.current = el)} close={() => send(null)} />, at.host)
    ) : (
      <RaisedFace faced={faced} uid={props.uid} tier={tier} w={size.w} h={size.h} side={props.side ?? "right"} style={inline(props.side ?? "right", props.w, size)} box={(el) => (peek.current = el)} close={() => send(null)} />
    );
  return (
    <span
      ref={wrap}
      data-peekable={String(props.uid)}
      data-peek-open={open ? "true" : undefined}
      onContextMenu={onContextMenu}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onClickCapture={onClickCapture}
      style={{ position: "relative", display: "block", width: props.w, height: props.h, flex: "none", ...(props.frame === false ? {} : cardFrame(props.card.tier)) }}
    >
      {props.children}
      {face}
    </span>
  );
}

/** A peek of `face`'s size drawn in its card's wrapper, `w` wide (no app box to stand in): beside the card on `side`. */
function inline(side: PeekSide, w: number, face: { readonly w: number; readonly h: number }): CSSProperties {
  return side === "right" ? { left: w + PEEK_GAP, top: 0 } : side === "left" ? { left: -(face.w + PEEK_GAP), top: 0 } : { left: 0, top: -(face.h + PEEK_GAP) };
}
