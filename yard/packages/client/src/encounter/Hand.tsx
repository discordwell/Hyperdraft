// The hand row (SPEC §5.5, §6.1): core order, a numbered slot per card (the
// number is its key), side by side and narrower as the hand grows, so every
// card's words read (layout/encounter.ts `handCardRects`).
// A staged card leaves an empty dashed place (its tooltip says where it went),
// so no card moves when another is staged; and while the pointer is over the hand, cards
// keep their places after a play, so the next card never slides under it.
// Cards that drew as a pair are tied by a short link across the gap.
// While a scry is placing a card the hand stays drawn under an ink veil that dims it and takes its presses (the
// owner's first game, 2026-12-06: the scry tray hid the hand, and the turn read as over).

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CardUid } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { designPoint } from "./drag.ts";
import { fxOf } from "./fx/fx.ts";
import { HandCard } from "./HandCard.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { usePeekPress } from "../shared/ui/Peek.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** A cuff's side, over the gap between two cards. */
const LINK = 30;

/** The cards that pull the next one along as they are played, in a fight you are cuffed in. */
export function pullsOf(m: EncounterModel): readonly CardUid[] {
  const view = m.enc.mech?.["case"] as { readonly now?: { readonly pulls?: readonly CardUid[] | null } } | null | undefined;
  return view?.now?.pulls ?? [];
}

export function Hand(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const fx = fxOf(store);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const spendable = store.spendable();
  const { m } = props;
  const held = useRef(new Map<CardUid, Rect>());
  const [hover, setHover] = useState(false);
  // Over the hand: the row and the 60 px above it, where a lifted card and its buttons stand. Read from
  // the pointer itself, since a card that unmounts under the pointer never sends its leave.
  const area = m.layout.hand;
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const p = designPoint(e.clientX, e.clientY);
      setHover(p.x >= area.x && p.x <= area.x + area.w && p.y >= area.y - 60 && p.y <= area.y + area.h);
    };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, [area.x, area.y, area.w, area.h]);
  const laid = new Map<CardUid, Rect>();
  m.hand.forEach((h, i) => {
    const r = m.layout.handCards[i];
    if (r !== undefined) laid.set(h.uid, r);
  });
  // Hold places only while cards leave; a card arriving releases the hold so nothing overlaps.
  const hold = hover && m.hand.every((h) => held.current.has(h.uid));
  const rects = hold ? new Map(m.hand.map((h) => [h.uid, held.current.get(h.uid)!] as const)) : laid;
  if (!hold) held.current = new Map(laid);
  const ties: Rect[] = [];
  for (let i = 0; i + 1 < m.hand.length; i++) {
    const a = m.hand[i]!;
    const b = m.hand[i + 1]!;
    if (!a.paired || !b.paired || a.staged || b.staged) continue;
    if (!fx.seen.pairs.has(`${Math.min(a.uid, b.uid)}-${Math.max(a.uid, b.uid)}`)) continue;
    const ra = rects.get(a.uid);
    const rb = rects.get(b.uid);
    if (ra === undefined || rb === undefined) continue;
    const x0 = Math.min(ra.x + ra.w, rb.x) - 10;
    const x1 = Math.max(ra.x + ra.w, rb.x) + 10;
    ties.push({ x: x0, y: ra.y + ra.h - 44, w: x1 - x0, h: 10 });
  }
  // Cuffed to somebody (mechanics case/rooms/act1/cuffed.ts): a link from each card to the one it pulls along as it is played.
  const pulls = new Set(m.live ? pullsOf(m) : []);
  const links = m.hand.flatMap((h, i): { readonly x: number; readonly y: number }[] => {
    const ra = rects.get(h.uid);
    const rb = m.hand[i + 1] === undefined ? undefined : rects.get(m.hand[i + 1]!.uid);
    return !pulls.has(h.uid) || ra === undefined || rb === undefined ? [] : [{ x: (Math.min(ra.x + ra.w, rb.x) + Math.max(ra.x + ra.w, rb.x)) / 2, y: ra.y + ra.h * 0.62 }];
  });
  const veiled = m.live && m.enc.pending?.choice === "scryPlace";
  // The veil covers every card's rect too: a card and its cost disc stand a little above the hand's row.
  const top = Math.min(area.y, ...m.layout.handCards.map((r) => r.y)) - 8;
  const veil = { x: area.x, y: top, w: area.w, h: area.y + area.h - top };
  // The veil takes the hand's presses but not its peek (the owner, 2026-12-06: "when I right-click on a card, I should
  // be able to see the upgraded version"): a right-click, a long-press or U over it reads the card under it, the top one
  // where cards overlap. Regression (peek look, defect 4): during a scry no hand card could be peeked.
  const veilPeek = usePeekPress((x, y) => {
    const p = designPoint(x, y);
    for (let i = m.hand.length - 1; i >= 0; i--) {
      const r = rects.get(m.hand[i]!.uid);
      if (r !== undefined && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return m.faceOf(m.hand[i]!.uid);
    }
    return null;
  });
  return (
    <>
      <div data-region="hand" style={at(m.layout.hand, { pointerEvents: "none" })} />
      {veiled && <div {...veilPeek} data-hand-veil="true" aria-hidden="true" style={at(veil, { zIndex: 20, background: "var(--ink)", opacity: 0.6 })} />}
      {m.hand.map((h, i) => {
        const r = rects.get(h.uid);
        if (r === undefined) return null;
        // The width the next card leaves showing: a full hand overlaps its cards (the look, 2026-12-12: in a ten-card hand
        // Tip-Off's ON TOP buttons overlapped, and a press on one's middle landed on the next card's).
        const next = m.hand[i + 1] === undefined ? undefined : rects.get(m.hand[i + 1]!.uid);
        const shown = next === undefined || next.x <= r.x ? r.w : Math.min(r.w, next.x - r.x);
        return <HandCard key={h.uid} m={m} slot={h} index={i} rect={r} shownW={shown} spendable={spendable.has(h.uid)} pulls={pulls.has(h.uid)} />;
      })}
      {links.map((l, i) => (
        <span key={i} data-cuff-link="true" className="enc-cuff-link" aria-hidden="true" style={at({ x: l.x - LINK / 2, y: l.y - LINK / 2, w: LINK, h: LINK }, { zIndex: 14 })}>
          <Sym name="cuff" size={LINK * 0.72} />
        </span>
      ))}
      {ties.map((t, i) => (
        <svg key={i} data-pair-tie="true" width={t.w} height={t.h} style={{ ...at(t), zIndex: 3, pointerEvents: "none", overflow: "visible" }} aria-hidden="true">
          <path d={`M4 ${t.h / 2}H${t.w - 4}`} style={{ stroke: "var(--paper)", strokeWidth: 3 }} />
          <circle cx={4} cy={t.h / 2} r={4} style={{ fill: "var(--paper)", stroke: "var(--ink)", strokeWidth: 1.5 }} />
          <circle cx={t.w - 4} cy={t.h / 2} r={4} style={{ fill: "var(--paper)", stroke: "var(--ink)", strokeWidth: 1.5 }} />
        </svg>
      ))}
    </>
  );
}
