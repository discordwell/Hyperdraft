// A ghost of the ink on a full floor needs a place like any follower, and she says whose (the lead, 2026-12-24, of a
// stranger who gave a card for a second ghost and never knew why it did not stay): the card stands in Maren's arm, her six
// places light up (board/skin-places.ts), and a press on one of hers gives its place away. Pointed at, the water shows it.

import { useLayoutEffect, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { FallView } from "../mechanics/fall/observe.ts";
import type { Board } from "./board/board.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { letter } from "./board/measure.ts";
import { LOSS, PLATE } from "./board/skin-paint.ts";
import { boxesAt, isOut, joined, seatOf } from "./hand.tsx";
import { givePlace, inkOf, placesAsked } from "./play.ts";
import type { InkCard } from "./shape.tsx";
import { CONTROL } from "./shape.tsx";

export function Whose(props: { readonly fall: FallView; readonly board: Board; readonly u: Measure; readonly stage: Rect; readonly arms: readonly InkCard[]; readonly onPick: (arms: readonly InkCard[]) => void }) {
  const { fall, board, u, stage, arms } = props;
  const { given, more } = placesAsked(fall, arms);
  const [over, setOver] = useState<{ readonly id: number; readonly i: number } | null>(null);
  const key = more === 0 || over === null || given.includes(over.id) ? null : inkOf(fall, givePlace(arms, over.id));
  useLayoutEffect(() => {
    if (key === null) return;
    live.hold({ t: "key", key });
    return () => live.hold(null);
  }, [key]);
  if (more === 0) return null;
  const boxes = boxesAt(board, u, true);
  return (
    <>
      {board.fish.flatMap((f) => {
        const r = boxes.get(f.fig);
        if (r === undefined) return [];
        const taken = given.includes(f.id);
        const seat = seatOf(board, u, f.id);
        return (seat === null ? [r] : isOut(f) ? [r, seat] : [joined([r, seat])]).map((q, i) => {
          const lit = taken || over?.id === f.id && over.i === i;
          const on = (is: boolean) => () => setOver(is ? { id: f.id, i } : null);
          return (
            <span key={`${f.id}:${i}`} onPointerEnter={on(true)} onPointerLeave={on(false)} onFocus={on(true)} onBlur={on(false)} style={{ position: "absolute", left: stage.x + q.x, top: stage.y + q.y, width: q.w, height: q.h, zIndex: 7 }}>
              <UiButton control={i === 0 ? CONTROL.whose(f.id) : `${CONTROL.whose(f.id)}:seat`} label={`The ghost takes the place of ${f.name}, who sinks.`} disabled={taken} onClick={() => { setOver(null); props.onPick(givePlace(arms, f.id)); }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, minWidth: 0, minHeight: 0, background: "none", borderRadius: "46%", boxShadow: lit ? PLATE.landing.boxShadow : "none", border: lit ? `5px solid ${PLATE.marked}` : "none" }}>{null}</UiButton>
            </span>
          );
        });
      })}
    </>
  );
}

/**
 * What it costs her that a guard gives its place away, large on Maren before she lets go: the strike it held comes through
 * (the lead, 2026-12-24, of a stranger: "one of my guarding ghosts was gone without a word, 25 health became 21").
 * `plan`: the health her orders leave her with, that guard among them.
 */
export function GuardGone(props: { readonly board: Board; readonly plan: number | null; readonly u: Measure; readonly stage: Rect; readonly still: boolean }) {
  const { board: b, plan, u, stage } = props;
  const costs = plan === null ? 0 : plan - b.maren.after;
  if (costs <= 0 || !b.fish.some((f) => f.dies === "now" && f.room && f.order.kind === "g")) return null;
  const size = letter(u, 76, 44);
  return (
    <div role="status" data-guard-gone={costs} className="display" style={{ position: "absolute", left: stage.x + (u.maren.x - 40) * u.k, top: stage.y + (u.maren.y - 26) * u.k, transform: "translate(-50%, -50%)", zIndex: 6, pointerEvents: "none", color: LOSS, fontSize: size, fontWeight: 900, lineHeight: 1, WebkitTextStroke: `${Math.round(size * 0.2)}px var(--ink)`, paintOrder: "stroke fill", fontVariantNumeric: "tabular-nums" }}>
      {!props.still && <style>{"@keyframes pg-guard-gone { from { scale: 1.7; opacity: 0; } }"}</style>}
      <span style={{ display: "inline-block", ...(props.still ? {} : { animation: "pg-guard-gone .2s cubic-bezier(.2, 0, .3, 1)" }) }}>−{costs}</span>
    </div>
  );
}
