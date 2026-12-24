// The deals a run won on Hard lays out, on its last page: a round mark each beside Again, so that nothing lies over the
// ferry or Pip (2026-12-23: three cards did). Pointing at any of them opens all of them beside each other, to be compared,
// the one pointed at lit (2026-12-23). A press on a mark or on its card starts a run with it; under a
// finger a tap on a mark opens them, and a card is what starts the run.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Deal, Send } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import { ChooseButton } from "../../../../packages/shell/src/ui/Again.tsx";
import type { Shape } from "../engine.tsx";
import { DEALS_DRESS } from "../skin/deals.tsx";

/** The least there is left of the first card, in px. */
const EDGE = 16;
/** A mark's width, an open card's size and what lies between them, on a desk and on a phone. */
const DESK = { mark: 62, w: 264, h: 318, gap: 14, phone: false }, PHONE = { mark: 44, w: 200, h: 190, gap: 8, phone: true };

/** The way from a lost run's last page to the deals, for somebody who is offered more than the one it brought. Regular, Hard and the rest are on the title. */
export function OtherDeals(props: { readonly send: Send<Shape>; readonly className: string }) {
  const deals = useStore().dealsNow();
  return deals?.offered.some((d) => d.id !== deals.fresh?.id) === true ? <ChooseButton<Shape> send={props.send} className={props.className} /> : null;
}

export function DealMarks(props: { readonly send: Send<Shape>; readonly phone?: boolean }) {
  const store = useStore(), deals = store.dealsNow(), touch = useInputKind() === "touch" || props.phone === true;
  const [open, setOpen] = useState<string | null>(null), root = useRef<HTMLSpanElement>(null), row = useRef<HTMLSpanElement>(null), lies = open !== null;
  // It ends over the last mark, or as far to the right of it as keeps its first card on a narrow page.
  useLayoutEffect(() => {
    const el = row.current;
    if (el === null || el.offsetWidth === 0) return;
    el.style.translate = "none";
    const { left, width } = el.getBoundingClientRect();
    el.style.translate = `${Math.max(0, EDGE - (left * el.offsetWidth) / width)}px 0`;
  }, [lies]);
  useEffect(() => {
    if (!touch || open === null) return;
    const away = (e: PointerEvent): void => { if (!(e.target instanceof Node && root.current?.contains(e.target))) setOpen(null); };
    window.addEventListener("pointerdown", away, true);
    return () => window.removeEventListener("pointerdown", away, true);
  }, [touch, open]);
  if (deals === null) return null;
  const { Card, Mark } = DEALS_DRESS, { mark, w, h, gap, phone } = props.phone === true ? PHONE : DESK;
  const starts = (deal: Deal) => ({ "data-control": `deal-${deal.id}`, "data-deal": deal.id, "data-words": "rules", "data-move-on": "new-run", onClick: () => props.send({ kind: "newRun", difficulty: "hard", variant: deal.tuning ?? store.withoutDeal(), again: true }) }) as const;
  const wonWith = (deal: Deal): number => deals.wall.find((m) => m.deal.id === deal.id)?.won ?? 0, nameOf = (deal: Deal): string => `${deal.name}: ${deal.face}`;
  const points = (deal: Deal) => ({ onPointerEnter: (e: { readonly pointerType: string }) => { if (e.pointerType === "mouse") setOpen(deal.id); } });
  return (
    <span ref={root} data-region="deals" className="deal-marks" style={{ gap, position: "relative" }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(null); }}>
      <span className="deal-marks-with">Again with</span>
      {deals.offered.map((deal) => {
        // Laid out, it is met, and never dimmed as one still to be tried: it can be pressed.
        const face = <Mark mark={{ deal, won: wonWith(deal), tried: true, seen: true }} size={mark} />;
        return touch
          ? <button key={deal.id} type="button" className="deal-mark" data-opens={`deal-${deal.id}`} aria-expanded={open !== null} data-lit={open === deal.id ? "" : undefined} aria-label={nameOf(deal)} onClick={() => setOpen(open === deal.id ? null : deal.id)}>{face}</button>
          : <button key={deal.id} type="button" className="deal-mark" data-lit={open === deal.id ? "" : undefined} aria-label={nameOf(deal)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOpen(deal.id); }} onBlur={() => setOpen(null)} {...points(deal)} {...starts(deal)}>{face}</button>;
      })}
      {/* It reaches down to the marks, so that a pointer on its way up to a card does not lose them. */}
      {open !== null && (
        <span ref={row} className="deal-row" style={{ position: "absolute", right: 0, bottom: mark, paddingBottom: gap, display: "flex", gap, zIndex: 3 }}>
          {deals.offered.map((deal) => {
            const card = <Card deal={deal} held={open === deal.id} won={wonWith(deal)} phone={phone} />, style: CSSProperties = { width: w, height: h };
            return touch
              ? <button key={deal.id} type="button" className="deal-open" aria-label={nameOf(deal)} style={style} {...starts(deal)}>{card}</button>
              : <span key={deal.id} className="deal-open" aria-hidden="true" style={style} {...points(deal)} onClick={starts(deal).onClick}>{card}</span>;
          })}
        </span>
      )}
    </span>
  );
}
