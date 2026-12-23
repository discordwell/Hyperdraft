// The deals a run won on Hard lays out, on its last page: a round mark each beside Again, so that nothing lies over the
// ferry or Pip (2026-12-23: three cards did). The one pointed at opens over its mark, and a press on the mark starts a run
// with it; under a finger a tap opens it, and its card is what starts the run.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { Deal, Send } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Shape } from "../engine.tsx";
import { DEALS_DRESS } from "../skin/deals.tsx";

/** A mark's width, and the open card's size, on a desk and on a phone. */
const DESK = { mark: 62, w: 264, h: 318, gap: 14, phone: false }, PHONE = { mark: 44, w: 200, h: 190, gap: 8, phone: true };

export function DealMarks(props: { readonly send: Send<Shape>; readonly phone?: boolean }) {
  const store = useStore(), deals = store.dealsNow(), touch = useInputKind() === "touch" || props.phone === true;
  const [open, setOpen] = useState<string | null>(null), root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!touch || open === null) return;
    const away = (e: PointerEvent): void => { if (!(e.target instanceof Node && root.current?.contains(e.target))) setOpen(null); };
    window.addEventListener("pointerdown", away, true);
    return () => window.removeEventListener("pointerdown", away, true);
  }, [touch, open]);
  if (deals === null) return null;
  const { Card, Mark } = DEALS_DRESS, { mark, w, h, gap, phone } = props.phone === true ? PHONE : DESK;
  const starts = (deal: Deal) => ({ "data-control": `deal-${deal.id}`, "data-deal": deal.id, "data-words": "rules", "data-move-on": "new-run", onClick: () => props.send({ kind: "newRun", difficulty: "hard", variant: deal.tuning ?? store.withoutDeal(), again: true }) }) as const;
  const over = (n: number): CSSProperties => ({ position: "absolute", bottom: mark + gap, left: Math.min(mark / 2 - w / 2, (deals.offered.length - 1 - n) * (mark + gap) + mark - w * 0.8), width: w, height: h, zIndex: 3 });
  return (
    <span ref={root} data-region="deals" className="deal-marks" style={{ gap }}>
      <span className="deal-marks-with">Again with</span>
      {deals.offered.map((deal, n) => {
        const won = deals.wall.find((m) => m.deal.id === deal.id)?.won ?? 0, name = `${deal.name}: ${deal.face}`, shown = open === deal.id;
        // Laid out, it is met, and never dimmed as one still to be tried: it can be pressed.
        const face = <Mark mark={{ deal, won, tried: true, seen: true }} size={mark} />, card = <Card deal={deal} held won={won} phone={phone} />;
        return (
          <span key={deal.id} style={{ position: "relative" }} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(deal.id); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(null); }}>
            {touch
              ? <button type="button" className="deal-mark" data-opens={`deal-${deal.id}`} aria-expanded={shown} aria-label={name} onClick={() => setOpen(shown ? null : deal.id)}>{face}</button>
              : <button type="button" className="deal-mark" aria-label={name} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOpen(deal.id); }} onBlur={() => setOpen(null)} {...starts(deal)}>{face}</button>}
            {shown && (touch ? <button type="button" className="deal-open" aria-label={name} style={over(n)} {...starts(deal)}>{card}</button> : <span className="deal-open" aria-hidden="true" style={over(n)}>{card}</span>)}
          </span>
        );
      })}
    </span>
  );
}
