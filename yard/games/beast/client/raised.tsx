// A card's raised face, anywhere a card is drawn (the G2 architect, 2026-12-17; harness/stages/G2.md, standing
// affordances: "Any card anywhere shows its upgraded face"; screens.json "Card reward": "the raised face shows wherever
// a card is inspected (L118)", "Deck view": "its raised face on a toggle"). The owner, 2026-12-06 (core observe.ts
// `CardFaceView.upgrade`): "when I right-click on a card, I should be able to see the upgraded version or what it would
// look like upgraded". delve's G2 peek (games/delve/client/peek.tsx) is the worked example, and its placing is carried
// here as it passed delve's gate.
//
// The face is the observation's own (`CardFaceView.upgrade.to`: its words one tier up), drawn by `faceOf` as every face
// is, so its Loud number is the card definition's at that tier and no number here is the client's. Opening it is no
// action: it takes nothing, moves no card a page has staged (L143) and closes on Escape, a press elsewhere or a step.
//
// Which card's raised face is open is the page's own and no slice's: a right-click or a long press opens it, and a
// frame opens it with `openRaised` (the frames' `raised:<uid>` tag, shape.tsx `RAISED_TAG`). It stays open on the page
// and the step it was opened on (the shell's session and revision), and for the layer it was opened in (the page, or a
// drawer over it), so a step, a new run or a drawer opening shuts it.
//
// The fight unit writes it (G2, 2026-12-17). Every page that draws a card wraps it here.

import type { CSSProperties, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Card } from "./pictured.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TIP_PRESS_MS, tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { whenHeld } from "../../../packages/shell/src/ui/hold.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { LoudOver } from "./fight.tsx";
import type { BeastFace } from "./table.tsx";
import { faceOf, loudNumber, readAgainst } from "./table.tsx";

/** A card's face one tier up as `faceOf` draws it, and what its tooltip says beside the face it has now. */
export type Raised = { readonly face: BeastFace; readonly said: { readonly title: string; readonly line: string } };

/**
 * What a card's own tooltip adds, where it has a raised face to show: how to open it. A page that draws a card in
 * `RaisedFace` ends the card's tooltip line with it (`raiseLine`).
 */
export const RAISE_LINE = "Right-click it, or hold it, to see it made better.";

/** A card's tooltip line with how to open its raised face after it, where it has one; else the line as it is. */
export const raiseLine = (line: string, raised: Raised | null): string => (raised === null ? line : line === "" ? RAISE_LINE : `${line} ${RAISE_LINE}`);

/**
 * The card one tier up, or null where it has none to show: junk, a card at its top tier (core `CardFaceView.upgrade`
 * null), or a raise that changes neither its words nor its Loud number.
 */
export function raisedOf(c: CardFaceView, uid: number, o: Pick<Observation, "run"> | null): Raised | null {
  const u = c.upgrade;
  if (u === null || c.type === "junk") return null;
  const tier = c.tier + 1;
  if (u.from.text === u.to.text && u.from.cost === u.to.cost && loudNumber(o, c) === loudNumber(o, { card: c.card, tier })) return null;
  const up: CardFaceView = { ...c, tier, upgraded: true, cost: u.to.cost, text: u.to.text, tierMark: c.tierMark.word === null ? { word: null, plus: c.tierMark.plus + 1 } : c.tierMark, upgrade: null };
  const face = readAgainst(faceOf(up, uid, o), faceOf({ ...c, text: u.from.text }, uid, o));
  return { face, said: { title: `${c.name}, made better`, line: face.text } };
}

// ---- which card is open -------------------------------------------------------------------------------------------------

/** The card whose raised face is open, and the page it was opened on (null until a face first draws it). */
type Open = { readonly uid: number; at: string | null };
let open: Open | null = null;
const listeners = new Set<() => void>();
const tell = (): void => {
  for (const l of listeners) l();
};
const subscribe = (l: () => void): (() => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const current = (): Open | null => open;

/**
 * Opens the raised face of the card drawn under `uid` on the page now (null: shuts it). A frame's `raised:<uid>` tag
 * opens it here (facts.tsx `frames.place`); a right-click or a long press on the card does the same.
 */
export function openRaised(uid: number | null): void {
  open = uid === null ? null : { uid, at: null };
  tell();
}

/**
 * The card open on the page `stamp` names (the shell's session and revision), or null: a face opened on another page or
 * before a step is shut. A face just opened belongs to the first page that reads it.
 */
function useOpen(stamp: string): number | null {
  const o = useSyncExternalStore(subscribe, current, current);
  if (o === null) return null;
  if (o.at === null) o.at = stamp;
  return o.at === stamp ? o.uid : null;
}

/** A long press that opened a face: its release clicks nothing. The hand's own click capture asks first (`tookPress`). */
let pressOpened = false;

/** Whether the click now is the release of a long press that opened a raised face; asking takes it. */
export function tookPress(): boolean {
  const was = pressOpened;
  pressOpened = false;
  return was;
}

// ---- where it stands ----------------------------------------------------------------------------------------------------

/** Where a raised face stands by its card. */
export type RaisedSide = "left" | "right" | "above";

/** The room between a card and its raised face, in design px, where the face's mark stands. */
export const RAISED_GAP = 16;

/** How far a face beside its card stands raised over the card's top, as a share of its height, where the room allows. */
export const RAISED_LIFT = 0.25;

/** The chip over a raised face's top edge that marks it as the card made better, in design px. */
export const RAISED_BADGE = 28;

/** A press held still this far, in px, is a long press; one that moves further is a drag. */
const PRESS_SLOP = 8;

/** The design box the page is drawn in (packages/shell/src/app/App.tsx `App`): a raised face is drawn over it, in its px. */
const APP = '[data-region="app"]';

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Where a face stands from its card's top left, in design px. */
export type Rel = { readonly dx: number; readonly dy: number };

const ORDER: Readonly<Record<RaisedSide, readonly RaisedSide[]>> = { right: ["right", "left", "above"], left: ["left", "right", "above"], above: ["above", "right", "left"] };

const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where a face of `size` stands by a card at `card` inside a box of `box`, clear of every box in `avoid` (the page's
 * controls, its cards, the plates, the lines and the intents): where it stood from the card before (`keep`) while that
 * still stands whole and clear, so it never hops sides as the window is resized; else the first side of `ORDER` from
 * `want` where it stands whole inside the box and clear, beside the card raised by `RAISED_LIFT` where it can be; else
 * the clear place nearest the card, beside or above it; else the first side inside the box. Asked to stand above (a
 * card of the hand), it stands wholly above the card wherever any clear place there is: beside a card of the hand it
 * would stand in the hand's row and read as a card of it. delve's `peekAt` (G2, 2026-12-12), as it passed delve's gate.
 */
export function raisedAt(card: Box, size: { readonly w: number; readonly h: number }, box: { readonly w: number; readonly h: number }, want: RaisedSide, avoid: readonly Box[] = [], keep: Rel | null = null): { readonly x: number; readonly y: number; readonly side: RaisedSide } {
  type At = { readonly x: number; readonly y: number };
  const lift = Math.round(size.h * RAISED_LIFT);
  const place = (s: RaisedSide, raised = false): At => (s === "right" ? { x: card.x + card.w + RAISED_GAP, y: card.y - (raised ? lift : 0) } : s === "left" ? { x: card.x - RAISED_GAP - size.w, y: card.y - (raised ? lift : 0) } : { x: card.x, y: card.y - RAISED_GAP - size.h });
  const inside = (p: At): boolean => p.x >= 0 && p.y >= 0 && p.x + size.w <= box.w && p.y + size.h <= box.h;
  const fits = (p: At): boolean => inside(p) && !meets({ ...p, ...size }, card) && avoid.every((o) => !meets({ ...p, ...size }, o));
  const sideOf = (p: At): RaisedSide => (p.y + size.h <= card.y ? "above" : p.x >= card.x + card.w ? "right" : "left");
  // Never under its card: there it would stand over the hand or off the page's foot.
  const notUnder = (p: At): boolean => !(p.y + size.h > card.y && p.x < card.x + card.w && p.x + size.w > card.x);
  const kept = keep === null ? null : { x: card.x + keep.dx, y: card.y + keep.dy };
  if (kept !== null && fits(kept)) return { ...kept, side: sideOf(kept) };
  const edges = [card, ...avoid];
  const grid = (from: At | null): At[] => {
    const xs = [...new Set([...(from === null ? [] : [from.x]), ...edges.flatMap((o) => [o.x, o.x - RAISED_GAP - size.w, o.x + o.w + RAISED_GAP])])];
    const ys = [...new Set([...(from === null ? [] : [from.y]), ...edges.flatMap((o) => [o.y, o.y - RAISED_GAP - size.h, o.y + o.h + RAISED_GAP])])];
    return xs.flatMap((x) => ys.map((y) => ({ x, y })));
  };
  const nearest = (ok: (p: At) => boolean): { readonly x: number; readonly y: number; readonly side: RaisedSide } | null => {
    if (kept !== null) {
      const sides = ORDER[want].flatMap((s) => (s === "above" ? [place(s)] : [place(s, true), place(s)]));
      const all = [...sides, ...grid(kept)].filter((p) => notUnder(p) && ok(p) && fits(p));
      const best = all.reduce<At | null>((a, p) => (a === null || Math.hypot(p.x - kept.x, p.y - kept.y) < Math.hypot(a.x - kept.x, a.y - kept.y) ? p : a), null);
      if (best !== null) return { ...best, side: sideOf(best) };
    }
    for (const s of ORDER[want]) for (const p of s === "above" ? [place(s)] : [place(s, true), place(s)]) if (ok(p) && fits(p)) return { ...p, side: s };
    if (avoid.length === 0) return null;
    let best: { readonly x: number; readonly y: number; readonly d: number } | null = null;
    for (const p of grid(null)) {
      if (!notUnder(p) || !ok(p) || !fits(p)) continue;
      const d = Math.hypot(p.x + size.w / 2 - (card.x + card.w / 2), p.y + size.h / 2 - (card.y + card.h / 2));
      if (best === null || d < best.d) best = { ...p, d };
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
 * What a raised face stands clear of: a control, a card, anything that takes a press, and what a fight's turn is read
 * by: his plate and every thing's line under its home, each intent over a head, the cage's plate, the counts by his
 * plate and his dares (cage.tsx).
 */
export const IN_THE_WAY = '[data-move-on], [data-control], [data-action-key], [data-card-uid], button, a[href], [role="button"], [data-plate-of], [data-thing-line], [data-intent-of], [data-region="cage"], [data-region="cage-counts"], [data-region="dares"]';

/** The boxes a raised face of the card in `el` stands clear of, in `host`'s design px (`k` its scale): its layer's controls and cards, never the card itself, what holds it, or the face. */
function inTheWay(el: HTMLElement, host: HTMLElement, k: number): readonly Box[] {
  const b = host.getBoundingClientRect();
  // In a drawer or a deck opened over the page, that layer's own: what lies under it is in no one's way.
  const layer = el.closest<HTMLElement>('[data-region^="drawer-"], [data-region="take-out"]') ?? host;
  const out: Box[] = [];
  for (const e of layer.querySelectorAll<HTMLElement>(IN_THE_WAY)) {
    if (el.contains(e) || e.contains(el) || e.closest('[data-region="raised"]') !== null) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || e.checkVisibility?.({ visibilityProperty: true }) === false) continue;
    out.push({ x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k });
  }
  return out;
}

/** What an open face listens on for what closes it: the page's window, or a test's stand-in. */
export type Listens = Pick<Window, "addEventListener" | "removeEventListener">;

/**
 * Listens on `on`, while a face is open, for what shuts it (`close`), and returns the stop. Escape is heard first, at
 * capture on the window, and goes no further, so a card picked to aim stays picked and a drawer the face stands in stays
 * open (the shell's keys listen on the window after it). A press off everything `holds` gives (the card's wrapper and
 * its raised face) shuts it, and the press goes on to do what it does: a gesture is one press.
 */
export function closesOn(on: Listens, holds: () => readonly (Node | null)[], close: () => void): () => void {
  const key = (e: KeyboardEvent): void => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    close();
  };
  const press = (e: globalThis.PointerEvent): void => {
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

// ---- the face -------------------------------------------------------------------------------------------------------------

/** The raised face as `faceOf` draws a card: its Loud chip off the title where the title leaves it no room (fight.tsx `LoudOver`). */
function FaceDrawn(props: { readonly face: BeastFace; readonly w: number; readonly h: number; readonly zone: string }) {
  const f = props.face;
  return (
    <LoudOver face={f} w={props.w} h={props.h}>
      <Card face={f} w={props.w} h={props.h} zone={props.zone} kindWord={false} />
    </LoudOver>
  );
}

/**
 * The face drawn beside its card: the card made better, with its words a tooltip, a ring of the focus ink and the
 * raised mark on a chip that stands on its top edge, off its name (a first-time player, 2026-12-22), so it never reads as one more card offered or of the hand. A picture, never a
 * control: a press on it goes no further (React carries a portal's events to its parents: an offered card is its take
 * button), and a right-click on it shuts it.
 */
function FaceBeside(props: { readonly raised: Raised; readonly uid: number; readonly w: number; readonly h: number; readonly side: RaisedSide; readonly style: CSSProperties; readonly box: (el: HTMLDivElement | null) => void; readonly close: () => void }) {
  const tip = useTip(props.raised.said);
  const mark: CSSProperties = props.side === "right" ? { left: -RAISED_GAP, top: 0, bottom: 0, width: RAISED_GAP } : props.side === "left" ? { right: -RAISED_GAP, top: 0, bottom: 0, width: RAISED_GAP } : { left: 0, right: 0, bottom: -RAISED_GAP, height: RAISED_GAP };
  return (
    <div
      ref={props.box}
      {...tip}
      role="group"
      aria-label={props.raised.said.title}
      data-region="raised"
      data-tip-clear=""
      data-raised-of={String(props.uid)}
      data-raised-side={props.side}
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
      style={{ position: "absolute", width: props.w, height: props.h, zIndex: "calc(var(--z-dialog) + 1)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-hard)", outline: "var(--stroke) solid var(--focus)", outlineOffset: 3, ...props.style }}
    >
      <FaceDrawn face={props.raised.face} w={props.w} h={props.h} zone="raised" />
      <span aria-hidden="true" style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", ...mark }}>
        <Glyph name="raised" size={14} />
      </span>
      <span aria-hidden="true" data-raised-badge="" style={{ position: "absolute", left: "50%", bottom: "calc(100% - 4px)", width: RAISED_BADGE, height: RAISED_BADGE, transform: "translateX(-50%)", display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--focus)", pointerEvents: "none" }}>
        <Glyph name="raised" size={RAISED_BADGE - 8} />
      </span>
    </div>
  );
}

/** Where an open face stands, in the app box's design px; `side` the side it took, `rel` where it stood from its card. */
type At = { readonly x: number; readonly y: number; readonly side: RaisedSide; readonly host: HTMLElement; readonly rel: Rel };

/**
 * A card drawn as its page draws it (`children`), whose raised face opens beside it on a right-click or a long press,
 * or on a frame's `raised:<uid>` tag (`openRaised`), inside the window and never over the hand's cards or a control;
 * with `shown`, the raised face stands in the card's place (the deck drawer's toggle), in `zone`. The card's tooltip
 * says how to open it (`raiseLine`). A card with no raised face (`raisedOf` null) is drawn as it is. `side`: where the
 * face stands (default right, or left in the window's right half; "above" for a card of the hand).
 *
 * In a page drawn in the app's box (a browser) the open face is drawn over the whole box, beside where the card stands;
 * drawn alone (a test's markup), beside the card in the wrapper.
 */
export function RaisedFace(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Pick<Observation, "run"> | null; readonly w: number; readonly h: number; readonly shown?: boolean; readonly zone?: string; readonly side?: RaisedSide; readonly face?: { readonly w: number; readonly h: number }; readonly children: ReactNode }) {
  // The face's size: the card's own, or a card's where the page draws the card smaller (a card out this turn, by its spine).
  const size = props.face ?? { w: props.w, h: props.h };
  const snap = useSnap();
  const openUid = useOpen(`${snap.shell.session}:${snap.shell.revision}`);
  const raised = raisedOf(props.card, props.uid, props.o);
  const wrap = useRef<HTMLSpanElement | null>(null);
  const face = useRef<HTMLDivElement | null>(null);
  // The layer the card is drawn in: a drawer's card opens over the drawer, and a page's card under an open drawer opens
  // nothing over it (read from the element once drawn: the deck drawer and the hand draw the same uid).
  const [inDrawer, setInDrawer] = useState(false);
  useLayoutEffect(() => {
    const d = wrap.current?.closest('[data-region^="drawer-"]') != null;
    if (d !== inDrawer) setInDrawer(d);
  });
  const isOpen = raised !== null && props.shown !== true && openUid === props.uid && (snap.shell.drawer !== null) === inDrawer;
  const [at, setAt] = useState<At | null>(null);
  /** A long press opened the face: the words it opened are laid out again clear of the face once it is drawn. */
  const keepWords = useRef(false);
  useLayoutEffect(() => {
    if (!keepWords.current || !isOpen || at === null) return;
    keepWords.current = false;
    tips.takePress({ keep: true });
  }, [isOpen, at]);

  // A long press with a finger or a pen opens it (a mouse's right press opens it by its menu); its release clicks nothing.
  const unheld = useRef<(() => void) | null>(null);
  const from = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const stop = (): void => {
    unheld.current?.();
    unheld.current = null;
  };
  useEffect(() => stop, []);

  // Open: Escape shuts it first, a press off the card and its face shuts it. The card leaving the page shuts it.
  useEffect(() => (isOpen ? closesOn(window, () => [wrap.current, face.current], () => openRaised(null)) : undefined), [isOpen]);
  useEffect(
    () => () => {
      if (current()?.uid === props.uid) openRaised(null);
    },
    [props.uid],
  );

  // Where it stands, over the app's box: measured before the page is painted, so it never shows in a wrong place.
  useLayoutEffect(() => {
    const el = isOpen ? wrap.current : null;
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
    const want: RaisedSide = props.side ?? (card.x + card.w / 2 > box.w / 2 ? "left" : "right");
    const p = raisedAt(card, size, box, want, inTheWay(el, host, k), at === null || at.host !== host ? null : at.rel);
    if (at === null || at.host !== host || Math.abs(at.x - p.x) > 0.5 || Math.abs(at.y - p.y) > 0.5 || at.side !== p.side) setAt({ ...p, host, rel: { dx: p.x - card.x, dy: p.y - card.y } });
  });

  if (raised === null) return <>{props.children}</>;
  if (props.shown === true)
    return (
      <span data-raisable={String(props.uid)} data-raised-shown="" style={{ position: "relative", display: "block", width: props.w, height: props.h, flex: "none" }}>
        <FaceDrawn face={raised.face} w={props.w} h={props.h} zone={props.zone ?? "raised"} />
      </span>
    );

  const onContextMenu = (e: MouseEvent<HTMLElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    // A long press that opened it already: the menu a finger's hold also fires adds nothing.
    if (pressOpened) return;
    openRaised(isOpen ? null : props.uid);
  };
  const onPointerDown = (e: PointerEvent<HTMLElement>): void => {
    stop();
    pressOpened = false;
    if (e.pointerType === "mouse" || e.button !== 0) return;
    from.current = { x: e.clientX, y: e.clientY };
    unheld.current = whenHeld(e.timeStamp, TIP_PRESS_MS, () => {
      unheld.current = null;
      // A finger that lifted the card into a drag and rests opens nothing over it (drag.ts lifts it at 6 design px, under
      // this press's slop).
      if (drags.get() !== null) return;
      pressOpened = true;
      // The words the same press opened (the innermost anchor's: a word on the card, or the card's own) stay, laid out
      // again clear of the face once it is drawn (Tip.tsx `takePress`, the layout effect below). Regression (the kit's
      // shell-touch verifier, 2026-12-19; gfx/input/tip.touch.spec.ts "the innermost anchor"): the face closed them.
      keepWords.current = true;
      openRaised(props.uid);
    });
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>): void => {
    const f = from.current;
    if (unheld.current !== null && f !== null && Math.hypot(e.clientX - f.x, e.clientY - f.y) > PRESS_SLOP) stop();
  };
  const onClickCapture = (e: MouseEvent<HTMLElement>): void => {
    if (!tookPress()) return;
    e.stopPropagation();
    e.preventDefault();
  };
  const close = (): void => openRaised(null);
  const side = props.side ?? "right";
  const drawn = !isOpen ? null : at !== null ? (
    createPortal(<FaceBeside raised={raised} uid={props.uid} w={size.w} h={size.h} side={at.side} style={{ left: at.x, top: at.y }} box={(el) => (face.current = el)} close={close} />, at.host)
  ) : (
    <FaceBeside raised={raised} uid={props.uid} w={size.w} h={size.h} side={side} style={inline(side, props.w, size)} box={(el) => (face.current = el)} close={close} />
  );
  return (
    <span
      ref={wrap}
      data-raisable={String(props.uid)}
      data-raised-open={isOpen ? "true" : undefined}
      onContextMenu={onContextMenu}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onClickCapture={onClickCapture}
      style={{ position: "relative", display: "block", width: props.w, height: props.h, flex: "none" }}
    >
      {props.children}
      {drawn}
    </span>
  );
}

/** A face of `face`'s size drawn in its card's wrapper, `w` wide (no app box to stand in): beside the card on `side`. */
function inline(side: RaisedSide, w: number, face: { readonly w: number; readonly h: number }): CSSProperties {
  return side === "right" ? { left: w + RAISED_GAP, top: 0 } : side === "left" ? { left: -(face.w + RAISED_GAP), top: 0 } : { left: 0, top: -(face.h + RAISED_GAP) };
}
