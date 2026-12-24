// The hand row (SPEC §5.5, §6.1): core order, a numbered slot per card (the
// number is its key), side by side and narrower as the hand grows, with room for the one
// that stands up (layout/encounter.ts `handRow`).
// A staged card leaves an empty dashed place (its tooltip says where it went),
// so no card moves when another is staged; and while the pointer rests on a card, cards
// come and go round it (hand-places.ts).
// While something of yours goes by it (pairs.ts), two cards that drew as a pair hang on one chain across the gap, which says
// what they have in common and whose business it is.
// While a scry is placing a card the hand stays drawn under an ink veil that dims it and takes its presses (the
// owner's first game, 2026-12-06: the scry tray hid the hand, and the turn read as over).

import type { MouseEvent as ReactMouseEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { fxOf } from "./fx/fx.ts";
import { askedOf, reachedBy } from "./asked.ts";
import { controlsBeside, handPlaces } from "./hand-places.ts";
import { pairLine, tiedToNext } from "./pairs.ts";
import { playersNow } from "./showing.tsx";
import { designPoint, dragOf } from "./drag.ts";
import { HandCard } from "./HandCard.tsx";
import { handTags } from "./Holds.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { tips, useTip } from "../shared/ui/Tip.tsx";
import { pageOfCase } from "../shared/wiki/pages.ts";
import { useVeil } from "./veil.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/**
 * What hangs between two cards says under the pointer what it is, and takes no press: that is the card's it hangs over,
 * and lifts it.
 * Regression (played, 2026-12-23): a press on the left edge of a card's foot was the chain's, and the card stayed down.
 */
function under(e: ReactMouseEvent<HTMLElement>): void {
  e.stopPropagation();
  const link = e.currentTarget;
  const card = document.elementsFromPoint(e.clientX, e.clientY).find((el) => !link.contains(el));
  (card?.closest("[data-select]") ?? card)?.dispatchEvent(e.type === "click" ? new MouseEvent("click", e.nativeEvent) : new PointerEvent(e.type, e.nativeEvent));
}

/** A cuff's side, over the gap between two cards. */
const LINK = 30;
/** And where along the cards' height it hangs: under the picture. */
const HANGS = 0.62;

/** The cards that pull the next one along as they are played, in a fight you are cuffed in. */
export function pullsOf(m: EncounterModel): readonly CardUid[] {
  const view = m.enc.mech?.["case"] as { readonly now?: { readonly pulls?: readonly CardUid[] | null } } | null | undefined;
  return view?.now?.pulls ?? [];
}

/**
 * Cuffed to somebody (mechanics case/rooms/act1/cuffed.ts): a pair of cuffs from each card to the one it pulls along as it
 * is played. They say the fight's rule all along, and in words under the pointer.
 */
export function Cuffs(props: { readonly m: EncounterModel; readonly rectOf: (uid: CardUid, i: number) => Rect | undefined; readonly side?: number; readonly hangs?: number }) {
  const { m, rectOf, side = LINK, hangs = HANGS } = props;
  const says = (m.enc.mech?.["case"] as { readonly says?: { readonly line: string } | null } | null | undefined)?.says;
  const tip = useTip({ page: pageOfCase(m.enc.case.id), title: "The odd rule here", line: says?.line ?? "" }, { focusable: false });
  const pulls = new Set(m.live ? pullsOf(m) : []);
  return m.hand.map((h, i) => {
    const next = m.hand[i + 1];
    const [a, b] = [rectOf(h.uid, i), next === undefined ? undefined : rectOf(next.uid, i + 1)];
    if (!pulls.has(h.uid) || a === undefined || b === undefined) return null;
    const x = (Math.min(a.x + a.w, b.x) + Math.max(a.x + a.w, b.x)) / 2;
    return (
      <span key={h.uid} {...tip} onPointerDown={under} onClick={under} data-cuff-link="true" className="enc-cuff-link" aria-hidden="true" style={at({ x: 0, y: 0, w: side, h: side }, { zIndex: 14, transform: `translate(${x - side / 2}px, ${a.y + a.h * hangs - side / 2}px)` })}>
        <Sym name="cuff" size={side * 0.72} />
      </span>
    );
  });
}

/**
 * From the card he holds out to each card beside it that it would have him spend (The Old One-Two): the same link as a pair
 * of cuffs, with the sign of a spend on it, there while he holds it.
 */
export function Reach(props: { readonly m: EncounterModel; readonly from: number | null; readonly to: ReadonlySet<number>; readonly rectOf: (uid: CardUid, i: number) => Rect | undefined; readonly side?: number; readonly hangs?: number }) {
  const { m, from, to, rectOf, side = LINK * 1.3, hangs = 0.36 } = props;
  const at0 = m.hand.findIndex((h) => h.uid === from);
  if (at0 === -1) return null;
  return m.hand.map((h, i) => {
    const b = to.has(h.uid) ? rectOf(h.uid, i) : undefined;
    if (b === undefined) return null;
    const x = i > at0 ? b.x : b.x + b.w;
    return (
      <span key={h.uid} data-reach={h.uid} className="enc-cuff-link enc-reach" aria-hidden="true" style={at({ x: 0, y: 0, w: side, h: side }, { zIndex: "var(--z-inspect)", transform: `translate(${x - side / 2}px, ${b.y + b.h * hangs - side / 2}px)` })}>
        <Sym name="spend" size={side * 0.68} />
      </span>
    );
  });
}

/** The chain between two cards: how big, how far over their feet, and how far it leans where one stands higher. */
const TIE = { w: 34, h: 26, up: 26, lean: 24 } as const;

function Chain(props: { readonly x: number; readonly y: number; readonly lean: number; readonly line: string; /** One of the two is up, and it hangs from that one's side. */ readonly up: boolean }) {
  const tip = useTip({ page: "t:paired", title: "Paired", line: props.line }, { focusable: false });
  return (
    <span {...tip} onPointerDown={under} onClick={under} data-pair-tie="true" className="enc-pair-tie" role="img" aria-label={`Paired. ${props.line}`} style={at({ x: 0, y: 0, w: TIE.w, h: TIE.h }, { zIndex: props.up ? "var(--z-inspect)" : 14, transform: `translate(${props.x - TIE.w / 2}px, ${props.y - TIE.h / 2}px) rotate(${props.lean}deg)` })}>
      <Sym name="link" size={TIE.h} />
    </span>
  );
}

/** What the profile keeps once a player has seen a chain light with whoever goes by it. */
const CHAIN_SEEN = "chain-seen";
const LIGHTS = 1500;

/** The first chain a player ever has, once whoever goes by it is in sight too, in the hand, in play or on the sill, lights together with them. */
function useFirstChain(m: EncounterModel, drawn: boolean): void {
  const store = useStore();
  const snap = useSnap();
  const seen = m.pairReaders.filter((r) => r.on.some((on) => !on.startsWith("[data-pile")));
  const now = drawn && seen.length > 0 && !snap.profile.taught.includes(CHAIN_SEEN) && playersNow(snap, m) && m.enc.pending === null;
  useEffect(() => {
    if (!now) return;
    fxOf(store).lightTogether([["[data-pair-tie]"], ...seen.slice(0, 3).map((r) => r.on)], LIGHTS);
    store.markTaught(CHAIN_SEEN);
  }, [now]);
}

/**
 * One that is back by UNDO has no way to come and stands in its place at once, so the others stand in theirs at once too.
 * Regression (played, 2026-12-24): while they slid aside for it, it lay over half of the card beside it in a hand of six,
 * and took the press that was meant for that one.
 */
function useAtOnce(m: EncounterModel, comes: (uid: CardUid) => boolean): void {
  const had = useRef<ReadonlySet<CardUid> | null>(null);
  useLayoutEffect(() => {
    const was = had.current;
    had.current = new Set(m.hand.map((h) => h.uid));
    if (was === null || m.hand.every((h) => was.has(h.uid) || comes(h.uid))) return;
    for (const card of document.querySelectorAll("[data-hand-uid]")) for (const a of card.getAnimations()) if ("transitionProperty" in a) a.finish();
  });
}

export function Hand(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const fx = fxOf(store);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const spendable = store.spendable();
  const { m } = props;
  const places = handPlaces(store);
  useSyncExternalStore(places.subscribe, places.isOver, places.isOver);
  // Over the hand: the row and the 60 px above it, where a lifted card and what it can do stand. Read from
  // the pointer itself, since a card that unmounts under the pointer never sends its leave.
  const area = m.layout.hand;
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const p = designPoint(e.clientX, e.clientY);
      // Only what lies open to the pointer: a tray or a sheet over the hand keeps it from the cards under it. Between
      // two cards it is on the stage's canvas.
      const on = e.target instanceof Element ? e.target : null;
      const free = e.pointerType === "mouse" && on !== null && (on.closest("[data-hand-uid], [data-pair-tie], [data-cuff-link]") !== null || on.tagName === "CANVAS" || on.matches("[data-region=encounter]"));
      const controls = on?.closest<HTMLElement>("[data-card-controls]")?.dataset["cardControls"];
      places.move(p.x >= area.x && p.x <= area.x + area.w && p.y >= area.y - 60 && p.y <= area.y + area.h, free ? p : null, controls === undefined ? null : (Number(controls) as CardUid));
    };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, [places, area.x, area.y, area.w, area.h]);
  useSyncExternalStore(places.subscribe, places.slides, places.slides);
  const rects = places.of(m);
  useAtOnce(m, (uid) => fx.arrival(uid) !== null);
  const pointed = useSyncExternalStore(places.subscribe, places.pointed, places.pointed);
  // The card that stands up: the one under the pointer, else the one selected; none while a card is carried.
  const carried = dragOf(store).get() !== null;
  const chosen = useSnap().selected;
  // Chosen by a key, a card stands up though the pointer rests on another.
  useEffect(() => {
    const yields = chosen !== null && chosen !== places.pointed();
    places.yields(yields);
    // What the pointed one says would lie on the chosen one's cost and name (played, 2026-12-24).
    if (yields && tips.get()?.pinned !== true) tips.clear();
  }, [chosen]);
  const lifted = m.hand.find((h) => h.uid === (pointed ?? chosen));
  const up = carried || lifted === undefined || lifted.staged ? null : lifted.uid;
  const boxes = places.drawn(up);
  const box = up === null || up !== chosen ? undefined : boxes.get(up);
  const controls = box === undefined ? null : controlsBeside(m.layout, box);
  places.holds(up, box ?? null, controls);
  const tied = tiedToNext(m.hand, m.faceOf);
  // What hangs between two cards goes aside with them.
  const ties = m.hand.flatMap((h, i) => {
    const next = m.hand[i + 1];
    const [a, b] = [boxes.get(h.uid), next === undefined ? undefined : boxes.get(next.uid)];
    if (!tied.has(h.uid) || next === undefined || a === undefined || b === undefined) return [];
    const x = (Math.min(a.x + a.w, b.x) + Math.max(a.x + a.w, b.x)) / 2;
    return [{ uid: h.uid, x, y: (a.y + a.h + b.y + b.h) / 2 - TIE.up, lean: Math.max(-1, Math.min(1, (b.y - a.y) / 40)) * TIE.lean, up: up === h.uid || up === next.uid }];
  });
  useFirstChain(m, ties.length > 0);
  const tags = handTags(m);
  // The cards beside the one he holds out that it would have him spend, or those an open choice asks for.
  const source = dragOf(store).get()?.uid ?? up ?? chosen;
  const would = reachedBy(store.currentSession(), m, source);
  const asked = new Set(askedOf(m).map((c) => c.card as number));
  const pulls = new Set(m.live ? pullsOf(m) : []);
  const veiled = m.live && m.enc.pending?.choice === "scryPlace";
  // The veil covers every card's rect too: a card and its cost disc stand a little above the hand's row.
  const top = Math.min(area.y, ...m.layout.handCards.map((r) => r.y)) - 8;
  const veil = { x: area.x, y: top, w: area.w, h: area.y + area.h - top };
  const veilHold = useVeil(m, m.hand.map((h) => rects.get(h.uid)));
  return (
    <>
      <div data-region="hand" style={at(m.layout.hand, { pointerEvents: "none" })} />
      {veiled && <div {...veilHold} data-hand-veil="true" aria-hidden="true" style={at(veil, { zIndex: 20, background: "var(--ink)", opacity: 0.6 })} />}
      {m.hand.map((h, i) => {
        const r = rects.get(h.uid);
        if (r === undefined) return null;
        return <HandCard key={h.uid} up={up === h.uid} controls={up === h.uid ? controls : null} m={m} slot={h} index={i} rect={r} box={boxes.get(h.uid) ?? r} tied={tied.has(h.uid) || (m.hand[i - 1] !== undefined && tied.has(m.hand[i - 1]!.uid))} spendable={spendable.has(h.uid)} pulls={pulls.has(h.uid)} asked={asked.has(h.uid) ? "now" : would.has(h.uid) ? "would" : undefined} {...(tags.has(h.uid) ? { tag: tags.get(h.uid)! } : {})} />;
      })}
      <Cuffs m={m} rectOf={(uid) => boxes.get(uid)} />
      <Reach m={m} from={source} to={would} rectOf={(uid) => boxes.get(uid)} />
      {ties.map((t) => (
        <Chain key={t.uid} x={t.x} y={t.y} lean={t.lean} up={t.up} line={pairLine(m.pairReaders)} />
      ))}
    </>
  );
}
