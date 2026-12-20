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

import type { CSSProperties, ComponentType, MouseEvent, PointerEvent, ReactNode } from "react";
import { createContext, createElement, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TIP_PRESS_MS, tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { tierName } from "../mechanics/course/words.ts";
import type { SheetNote } from "./phone/sheet.tsx";
import { PhoneSheet, SheetRoom } from "./phone/sheet.tsx";
import type { Model, Msg } from "./shape.tsx";
import { cardFrame } from "./skin.tsx";
import type { Faced } from "./table.tsx";
import { faceFor, faceOf, raisesTo } from "./table.tsx";

/**
 * The card one tier up as `faceOf` draws it, or null for a card with no next tier: junk, and a card at the game's top
 * tier (core `CardFaceView.upgrade`, its words at this tier and the next, null for both). Its tooltip's title says the
 * metal it would be raised to; its line is the raised card's words.
 */
export function nextFace(c: CardFaceView, uid: number, o: Observation): Faced | null {
  if (c.upgrade === null || !raisesTo(c)) return null;
  const tier = c.tier + 1;
  const up: CardFaceView = { ...c, tier, upgraded: true, cost: c.upgrade.to.cost, text: c.upgrade.to.text, tierMark: { word: c.tierMark.word === null ? null : tierName(tier), plus: c.tierMark.plus + 1 }, upgrade: null };
  // The card the forge would make, without the tiers it keeps in this fight (A4 r2 fixer, 2026-12-19).
  const f = faceOf(up, uid, o, undefined, undefined, undefined, null, undefined, false);
  return { face: f.face, said: { title: `${c.name}, raised to ${tierName(tier)}`, line: f.said.line } };
}

/** Where a peek stands by its card. */
export type PeekSide = "left" | "right" | "above";

/** The room between a card and its peek, in design px, where the peek's mark stands. */
export const PEEK_GAP = 16;

/**
 * How far a peek beside its card stands raised over the card's top, as a share of the peek's height, where the room
 * allows. Regression (G2 r1 p1, looker-screen 3): a reward card's peek stood in the reward's row at the cards' height, a
 * card's size, and the row read as four cards offered; raised, it stands out of the row.
 */
export const PEEK_LIFT = 0.25;

/** The size of the chip over a raised face's top edge that marks it as the card raised, in design px. */
export const PEEK_BADGE = 28;

/** A press held still this far, in px, is a long press; one that moves further is a drag. */
const PRESS_SLOP = 8;

/** The design box the page is drawn in (packages/shell/src/app/App.tsx `App`): a peek is drawn over it, in its px. */
const APP = '[data-region="app"]';

/** The layers of the app's box a sheet over all of it leaves live: the words a hold opens, and what is read aloud. */
export const KEPT_LIVE = "[role=tooltip], [aria-live], [role=status], [role=log]";

/** What `inertBeside` reads and writes of a layer. */
export type Layer = { hasAttribute(k: string): boolean; setAttribute(k: string, v: string): void; removeAttribute(k: string): void; matches(sel: string): boolean };

/**
 * Makes inert every layer of the app's box beside a sheet over all of it but those kept live (`KEPT_LIVE`) and those
 * inert already; what it gives back makes them live again, and only them.
 */
export function inertBeside(layers: readonly Layer[], sheet: Layer): () => void {
  const made = layers.filter((el) => el !== sheet && !el.hasAttribute("inert") && !el.matches(KEPT_LIVE));
  for (const el of made) el.setAttribute("inert", "");
  return () => made.forEach((el) => el.removeAttribute("inert"));
}

/** What befalls a card's hold: the hold opens its peek, a press starts on the card or anywhere else, or a click comes. */
export type HoldEvent = "held" | "down-on-card" | "down-elsewhere" | "click";

/**
 * The hold's release, which clicks nothing: `held`, a hold opened the peek and its release has not clicked; `takes`, this
 * click is that release, and is taken. On a phone a press anywhere after the hold ends it, so only the lift's own click is
 * taken, wherever it lands: the sheet the hold opens may cover the card, and where the lift clicked nothing (a laid card
 * on the fight, under its words) the sheet's close took the next tap for the release (delve-merge, 2026-12-20: in
 * Chromium and WebKit at 844 by 390 the close shut the sheet only at its second tap; and a ware's sheet, over the card,
 * shut at the lift once only a click on the card was taken). The desk's is as the lane has it.
 */
export function holdStep(held: boolean, ev: HoldEvent, phone: boolean): { readonly held: boolean; readonly takes: boolean } {
  switch (ev) {
    case "held":
      return { held: true, takes: false };
    case "down-on-card":
      return { held: false, takes: false };
    case "down-elsewhere":
      return { held: held && !phone, takes: false };
    case "click":
      return { held: false, takes: held };
  }
}

/** Where an open peek stands, in the app box's design px; `side` is the side it took, `rel` where it stood from its card. */
type At = { readonly x: number; readonly y: number; readonly side: PeekSide; readonly host: HTMLElement; readonly rel: Rel };

/** Where a peek stands from its card's top left, in design px. */
export type Rel = { readonly dx: number; readonly dy: number };

/** The sides tried, in order, from the one wanted: the other side across, then above (or, from above, right then left). */
const ORDER: Readonly<Record<PeekSide, readonly PeekSide[]>> = { right: ["right", "left", "above"], left: ["left", "right", "above"], above: ["above", "right", "left"] };

/** A box in the app box's design px. */
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where a peek of `w` by `h` stands by a card at `card` (each in the box's design px) inside a box of `box`, clear of
 * every box in `avoid` (the page's controls and its other cards: a peek over the Work button hid it, G2 integrator,
 * 2026-12-12): where it stood from the card before (`keep`), while that still stands whole inside the box and clear, so an
 * open peek never hops to another side as the window is resized (G2 r1 p1, looker-screen 6: fight-peek went from up and
 * left of its card to straight above it between windows 32 px apart); else the first side of `ORDER` from `want` where
 * it stands whole inside the box and clear, beside the card raised by `PEEK_LIFT` where it can be, else level; else the
 * place nearest the card, beside or above it, that is, slid along an edge of the card or of a thing in its way; else the
 * first side inside the box, else `want`, its top or left kept inside the box. Asked to stand above (a card in the
 * hand), it stands wholly above the card wherever any clear place there is, and beside it only where none is: beside a
 * card of the hand it stood in the hand's row, a card's size, and read as a card of the hand (G2 fixer, 2026-12-12).
 */
export function peekAt(card: Box, size: { readonly w: number; readonly h: number }, box: { readonly w: number; readonly h: number }, want: PeekSide, avoid: readonly Box[] = [], keep: Rel | null = null): { readonly x: number; readonly y: number; readonly side: PeekSide } {
  type At = { readonly x: number; readonly y: number };
  const lift = Math.round(size.h * PEEK_LIFT);
  const place = (s: PeekSide, raised = false) => (s === "right" ? { x: card.x + card.w + PEEK_GAP, y: card.y - (raised ? lift : 0) } : s === "left" ? { x: card.x - PEEK_GAP - size.w, y: card.y - (raised ? lift : 0) } : { x: card.x, y: card.y - PEEK_GAP - size.h });
  const inside = (p: At) => p.x >= 0 && p.y >= 0 && p.x + size.w <= box.w && p.y + size.h <= box.h;
  const fits = (p: At) => inside(p) && !meets({ ...p, ...size }, card) && avoid.every((o) => !meets({ ...p, ...size }, o));
  const sideOf = (p: At): PeekSide => (p.y + size.h <= card.y ? "above" : p.x >= card.x + card.w ? "right" : "left");
  const kept = keep === null ? null : { x: card.x + keep.dx, y: card.y + keep.dy };
  if (kept !== null && fits(kept)) return { ...kept, side: sideOf(kept) };
  const nearest = (ok: (p: At) => boolean): { readonly x: number; readonly y: number; readonly side: PeekSide } | null => {
    // Where it stood no longer fits: the place nearest to it, so it moves as little as it can (G2 r2, looker-screen 6:
    // asked afresh at each size, fight-peek stood up and left of its card, then straight above it, then up and left
    // again as the window was swept from 1280 to 1568 px).
    if (kept !== null) {
      const sides = ORDER[want].flatMap((s) => (s === "above" ? [place(s)] : [place(s, true), place(s)]));
      const edges = [card, ...avoid];
      const xs = [...new Set([kept.x, ...edges.flatMap((o) => [o.x, o.x - PEEK_GAP - size.w, o.x + o.w + PEEK_GAP])])];
      const ys = [...new Set([kept.y, ...edges.flatMap((o) => [o.y, o.y - PEEK_GAP - size.h, o.y + o.h + PEEK_GAP])])];
      const all = [...sides, ...xs.flatMap((x) => ys.map((y) => ({ x, y })))].filter((p) => !(p.y + size.h > card.y && p.x < card.x + card.w && p.x + size.w > card.x) && ok(p) && fits(p));
      const best = all.reduce<At | null>((a, p) => (a === null || Math.hypot(p.x - kept.x, p.y - kept.y) < Math.hypot(a.x - kept.x, a.y - kept.y) ? p : a), null);
      if (best !== null) return { ...best, side: sideOf(best) };
    }
    for (const s of ORDER[want])
      for (const p of s === "above" ? [place(s)] : [place(s, true), place(s)]) if (ok(p) && fits(p)) return { ...p, side: s };
    if (avoid.length === 0) return null;
    const edges = [card, ...avoid];
    const xs = new Set(edges.flatMap((o) => [o.x, o.x - PEEK_GAP - size.w, o.x + o.w + PEEK_GAP]));
    const ys = new Set(edges.flatMap((o) => [o.y, o.y - PEEK_GAP - size.h, o.y + o.h + PEEK_GAP]));
    let best: { readonly x: number; readonly y: number; readonly d: number } | null = null;
    for (const x of xs)
      for (const y of ys) {
        // Beside the card or above it: a peek under its card would stand over the hand or off the page's foot.
        if (y + size.h > card.y && x < card.x + card.w && x + size.w > card.x) continue;
        if (!ok({ x, y }) || !fits({ x, y })) continue;
        const d = Math.hypot(x + size.w / 2 - (card.x + card.w / 2), y + size.h / 2 - (card.y + card.h / 2));
        if (best === null || d < best.d) best = { x, y, d };
      }
    return best === null ? null : { x: best.x, y: best.y, side: sideOf(best) };
  };
  const found = (want === "above" ? nearest((p) => p.y + size.h <= card.y) : null) ?? nearest(() => true);
  if (found !== null) return found;
  const side = ORDER[want].find((s) => inside(place(s))) ?? want;
  const p = place(side);
  return { x: Math.max(0, Math.min(box.w - size.w, p.x)), y: Math.max(0, Math.min(box.h - size.h, p.y)), side };
}

/**
 * What a peek stands clear of: a control, a card, anything that takes a press, what the course shows to read (a block
 * that holds the seam's face, a thing built or frost, and the face's ore; course.tsx `Block`), a first-time hint
 * (hints.tsx `HintMark`), which stands clear of them too, and what a fight's turn is read by: each plate, its marks, and
 * each foe's intent over its head (G2 r2, looker-screen 7: a hand card's peek stood over the front wolf's health and
 * statuses). An empty block is none.
 */
export const IN_THE_WAY = '[data-move-on], [data-control], [data-action-key], [data-card-uid], button, a[href], [role="button"], [data-block-shows], [data-seam-row], [data-hint], [data-plate-of], [data-marks-of], [data-head-of]';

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

/** What an open peek listens on for what closes it: the page's window, or a test's stand-in. */
export type Listens = Pick<Window, "addEventListener" | "removeEventListener">;

/**
 * Listens on `on`, while a peek is open, for what closes it (`close`), and returns the stop. Escape is heard first, at
 * capture on the window, and goes no further, so a drawer the peek stands in stays open (the shell's keys listen on
 * the window after it, App.tsx). A press off everything `holds` gives (the card's wrapper and its raised face) closes
 * it, and the press goes on to do what it does: a gesture is one press.
 */
export function closesOn(on: Listens, holds: () => readonly (Node | null)[], close: () => void): () => void {
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    close();
  };
  const press = (e: globalThis.PointerEvent) => {
    const t = e.target;
    const node = t !== null && typeof (t as Partial<Node>).nodeType === "number" ? (t as Node) : null;
    if (node !== null && holds().some((h) => h?.contains(node) === true)) return;
    close();
  };
  on.addEventListener("keydown", key, { capture: true });
  on.addEventListener("pointerdown", press, { capture: true });
  return () => {
    on.removeEventListener("keydown", key, { capture: true });
    on.removeEventListener("pointerdown", press, { capture: true });
  };
}

/** Whether a card is drawn in a drawer (each drawer's view is drawn under `inDrawer`), or on the page. */
const InDrawer = createContext(false);

/** A drawer's view (views.tsx `drawers`), every card it draws marked as drawn in the drawer. */
export function inDrawer<P extends object>(V: ComponentType<P>): ComponentType<P> {
  const Drawn = (p: P) => createElement(InDrawer.Provider, { value: true }, createElement(V, p));
  Drawn.displayName = `InDrawer(${V.displayName ?? V.name})`;
  return Drawn;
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
      style={{ position: "absolute", width: props.w, height: props.h, zIndex: "calc(var(--z-dialog) + 1)", borderRadius: "var(--radius-card)", boxShadow: "var(--shadow-hard)", outline: "var(--stroke) solid var(--focus)", outlineOffset: 3, ...cardFrame(props.tier), ...props.style }}
    >
      <Card face={faceFor(props.faced.face, names)} w={props.w} h={props.h} zone="peek" tips kindWord={false} />
      <span aria-hidden="true" style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", ...mark }}>
        <Glyph name="peek" size={14} />
      </span>
      {/* What it is, at rest: the next tier's mark on a chip over its top edge, in a ring of the focus ink (G2 r1 p1,
          looker-screen 3, looker-first-timer F8: beside a reward's row it read as a fourth card offered, and over an empty
          block of the course as a card laid there; only its tooltip said it was the card raised). */}
      <span aria-hidden="true" data-peek-badge="" style={{ position: "absolute", left: "50%", top: -PEEK_BADGE / 2, width: PEEK_BADGE, height: PEEK_BADGE, transform: "translateX(-50%)", display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--paper)", border: "var(--stroke) solid var(--focus)", pointerEvents: "none" }}>
        <Glyph name="peek" size={PEEK_BADGE - 8} />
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
 * drawn alone (a test's markup), it stands beside the card in the wrapper. `note`: the words of the thing the card is
 * drawn as where it is more than the card (a forge's tile: the raise's price and what the card will read), which the
 * desk gives as the thing's tooltip and a phone's sheet shows, since the hold that opens the sheet is the tooltip's.
 */
export function Peekable(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation; readonly w: number; readonly h: number; readonly side?: "left" | "right" | "above"; readonly face?: { readonly w: number; readonly h: number }; readonly frame?: boolean; readonly note?: SheetNote; readonly children: ReactNode }): ReactNode {
  const store = useStore();
  // The raised face's size: the card's own, or a card's where the page draws the card as no card (a forge's tile, 150 by
  // 60: its raised face drawn in the tile's box cut its words 30 px past it with Names on; G2 integrator, 2026-12-12).
  const size = props.face ?? { w: props.w, h: props.h };
  const snap = useSnap();
  const drawn = useContext(InDrawer);
  // On a phone a held card opens its sheet (phone/sheet.tsx): its face, its words and its raised face, in the page's room.
  const phone = useForm() === "phone";
  const room = useContext(SheetRoom);
  const box = useDesignBox();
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

  // Open: Escape closes it first, a press off the card and its peek closes it (`closesOn`). The card leaving the page
  // closes it.
  useEffect(() => (open ? closesOn(window, () => [wrap.current, peek.current], () => sendRef.current(null)) : undefined), [open]);
  useEffect(
    () => () => {
      const m = store.getSnapshot().model as unknown as Model;
      if ((m.peek ?? null) === props.uid) sendRef.current(null);
    },
    [store, props.uid],
  );

  // Where it stands, over the app's box: measured before the page is painted, so it never shows in a wrong place.
  useLayoutEffect(() => {
    const el = open && (faced !== null || phone) ? wrap.current : null;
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
    const p = peekAt(card, size, box, want, inTheWay(el, host, k), at === null || at.host !== host ? null : at.rel);
    if (at === null || at.host !== host || Math.abs(at.x - p.x) > 0.5 || Math.abs(at.y - p.y) > 0.5 || at.side !== p.side) setAt({ ...p, host, rel: { dx: p.x - card.x, dy: p.y - card.y } });
  });

  // On a phone the held thing's own words open with its sheet, pinned beside it and clear of its face (Tip.tsx `takePress`
  // keep): what a hold on a ware, a laid card or a reward's card does is read by no other way there (delve-merge,
  // 2026-12-20: the phone checks' finger held each and no words opened).
  useEffect(() => {
    if (phone && open && pressed.current) tips.takePress({ keep: true });
  }, [phone, open, at]);
  // A sheet over the whole box (any page but the fight's, whose room leaves the course and the hand live) is the one live
  // part of the box while it is open: every layer under it is inert, so no finger and no key reaches what it covers. The
  // words a hold opens and the lines read aloud stay as they are.
  useEffect(() => {
    const sheet = peek.current;
    if (!phone || !open || room !== null || at === null || sheet === null) return undefined;
    return inertBeside(Array.from(at.host.children), sheet);
  }, [phone, open, room, at]);

  const onContextMenu = (e: MouseEvent<HTMLElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    // A long press that opened it already: the menu a finger's hold also fires adds nothing.
    if (pressed.current) return;
    send(open ? null : props.uid);
  };
  const step = (ev: HoldEvent): boolean => {
    const s = holdStep(pressed.current, ev, phone);
    pressed.current = s.held;
    return s.takes;
  };
  const onPointerDown = (e: PointerEvent<HTMLElement>): void => {
    stop();
    step("down-on-card");
    if (e.pointerType === "mouse" || e.button !== 0) return;
    from.current = { x: e.clientX, y: e.clientY };
    timer.current = setTimeout(() => {
      timer.current = null;
      step("held");
      if (phone) window.addEventListener("pointerdown", () => step("down-elsewhere"), { capture: true, once: true });
      // The card's own tooltip, timed by the same press, gives way to the peek (Tip.tsx `takePress`). On a phone it opens
      // with the sheet instead (`keep`, below).
      if (!phone) {
        tips.clear();
        tips.takePress();
      }
      sendRef.current(props.uid);
    }, TIP_PRESS_MS);
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>): void => {
    const f = from.current;
    if (timer.current !== null && f !== null && Math.hypot(e.clientX - f.x, e.clientY - f.y) > PRESS_SLOP) stop();
  };
  const onClickCapture = (e: MouseEvent<HTMLElement>): void => {
    if (!step("click")) return;
    e.stopPropagation();
    e.preventDefault();
  };

  // While a drawer is open, a card of the page under it draws no peek over the drawer. Where the card is drawn is read
  // from the view that draws it (`inDrawer`), which every render knows, not from its element, which the first lacks.
  const under = snap.shell.drawer !== null && !drawn;
  const tier = props.card.tier + 1;
  // Drawn alone (a test's markup), the sheet stands in the wrapper, in the room of the box the page is drawn in.
  const sheet = (r: Rect) => <PhoneSheet room={r} uid={props.uid} tier={props.card.tier} faced={faceOf(props.card, props.uid, props.o)} raised={faced} close={() => send(null)} box={(el) => (peek.current = el)} {...(props.note === undefined ? {} : { note: props.note })} />;
  const face = phone ? (
    !open || under ? null : at !== null ? (
      createPortal(sheet(room ?? { x: 0, y: 0, w: at.host.offsetWidth, h: at.host.offsetHeight }), at.host)
    ) : (
      sheet(room ?? { x: 0, y: 0, w: box?.size.w ?? 0, h: box?.size.h ?? 0 })
    )
  ) : faced === null || under ? null : at !== null ? (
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
