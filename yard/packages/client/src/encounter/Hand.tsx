// The hand row (SPEC §5.5, §6.1): core order, a numbered slot per card (the
// number is its key), side by side and narrower as the hand grows, so every
// card's words read (layout/encounter.ts `handCardRects`).
// A staged card leaves an empty dashed place (its tooltip says where it went),
// so no card moves when another is staged; and while the pointer is over the hand, cards
// keep their places after a play, so the next card never slides under it.
// While something of yours goes by it (pairs.ts), two cards that drew as a pair hang on one chain across the gap, which says
// what they have in common and whose business it is.
// While a scry is placing a card the hand stays drawn under an ink veil that dims it and takes its presses (the
// owner's first game, 2026-12-06: the scry tray hid the hand, and the turn read as over).

import { useEffect, useSyncExternalStore } from "react";
import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { fxOf } from "./fx/fx.ts";
import { asideOf, handPlaces } from "./hand-places.ts";
import { pairLine, tiedToNext } from "./pairs.ts";
import { playersNow } from "./showing.tsx";
import { designPoint, dragOf } from "./drag.ts";
import { HandCard } from "./HandCard.tsx";
import { handTags } from "./Holds.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useVeil } from "./veil.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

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
  const tip = useTip({ page: "t:odd-rule", title: "The odd rule here", line: says?.line ?? "" }, { focusable: false });
  const pulls = new Set(m.live ? pullsOf(m) : []);
  return m.hand.map((h, i) => {
    const next = m.hand[i + 1];
    const [a, b] = [rectOf(h.uid, i), next === undefined ? undefined : rectOf(next.uid, i + 1)];
    if (!pulls.has(h.uid) || a === undefined || b === undefined) return null;
    const x = (Math.min(a.x + a.w, b.x) + Math.max(a.x + a.w, b.x)) / 2;
    return (
      <span key={h.uid} {...tip} data-cuff-link="true" className="enc-cuff-link" aria-hidden="true" style={at({ x: x - side / 2, y: a.y + a.h * hangs - side / 2, w: side, h: side }, { zIndex: 14 })}>
        <Sym name="cuff" size={side * 0.72} />
      </span>
    );
  });
}

/** The chain between two cards: how big, how far over their feet, and how far it leans where one stands higher. */
const TIE = { w: 34, h: 26, up: 26, lean: 24 } as const;

function Chain(props: { readonly x: number; readonly y: number; readonly lean: number; readonly line: string }) {
  const tip = useTip({ page: "t:paired", title: "Paired", line: props.line }, { focusable: false });
  return (
    <span {...tip} data-pair-tie="true" className="enc-pair-tie" role="img" aria-label={`Paired. ${props.line}`} style={at({ x: props.x - TIE.w / 2, y: props.y - TIE.h / 2, w: TIE.w, h: TIE.h }, { zIndex: 14, transform: `rotate(${props.lean}deg)` })}>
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

export function Hand(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const fx = fxOf(store);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const spendable = store.spendable();
  const { m } = props;
  const places = handPlaces(store);
  useSyncExternalStore(places.subscribe, places.isOver, places.isOver);
  const pointed = useSyncExternalStore(places.subscribe, places.pointed, places.pointed);
  // Over the hand: the row and the 60 px above it, where a lifted card and its buttons stand. Read from
  // the pointer itself, since a card that unmounts under the pointer never sends its leave.
  const area = m.layout.hand;
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const p = designPoint(e.clientX, e.clientY);
      // Only what lies open to the pointer: a tray or a sheet over the hand keeps it from the cards under it. Between
      // two cards it is on the stage's canvas.
      const on = e.target instanceof Element ? e.target : null;
      const free = e.pointerType === "mouse" && on !== null && (on.closest("[data-hand-uid]") !== null || on.tagName === "CANVAS" || on.matches("[data-region=encounter]"));
      places.move(p.x >= area.x && p.x <= area.x + area.w && p.y >= area.y - 60 && p.y <= area.y + area.h, free ? p : null);
    };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, [places, area.x, area.y, area.w, area.h]);
  const rects = places.of(m);
  // The card that stands up: the one under the pointer, else the one selected; none while a card is carried.
  const carried = dragOf(store).get() !== null;
  const chosen = useSnap().selected;
  const up = carried ? null : (pointed ?? chosen);
  const aside = asideOf([...rects], up);
  const tied = tiedToNext(m.hand, m.faceOf);
  const ties = m.hand.flatMap((h, i) => {
    const next = m.hand[i + 1];
    const [a, b] = [rects.get(h.uid), next === undefined ? undefined : rects.get(next.uid)];
    if (!tied.has(h.uid) || next === undefined || a === undefined || b === undefined) return [];
    const x = (Math.min(a.x + a.w, b.x) + Math.max(a.x + a.w, b.x)) / 2;
    return [{ uid: h.uid, x, y: (a.y + a.h + b.y + b.h) / 2 - TIE.up, lean: Math.max(-1, Math.min(1, (b.y - a.y) / 40)) * TIE.lean, under: up === h.uid || up === next.uid }];
  });
  useFirstChain(m, ties.length > 0);
  const tags = handTags(m);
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
        // The width the next card leaves showing: a full hand overlaps its cards (the look, 2026-12-12: in a ten-card hand
        // Tip-Off's ON TOP buttons overlapped, and a press on one's middle landed on the next card's).
        const next = m.hand[i + 1] === undefined ? undefined : rects.get(m.hand[i + 1]!.uid);
        const shown = next === undefined || next.x <= r.x ? r.w : Math.min(r.w, next.x - r.x);
        return <HandCard key={h.uid} up={up === h.uid} aside={aside.get(h.uid) ?? 0} m={m} slot={h} index={i} rect={r} tied={tied.has(h.uid) || (m.hand[i - 1] !== undefined && tied.has(m.hand[i - 1]!.uid))} shownW={shown} spendable={spendable.has(h.uid)} pulls={pulls.has(h.uid)} {...(tags.has(h.uid) ? { tag: tags.get(h.uid)! } : {})} />;
      })}
      <Cuffs m={m} rectOf={(uid) => rects.get(uid)} />
      {ties.map((t) => (t.under ? null : <Chain key={t.uid} x={t.x} y={t.y} lean={t.lean} line={pairLine(m.pairReaders)} />))}
    </>
  );
}
