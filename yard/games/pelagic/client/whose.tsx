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
import { PLATE } from "./board/skin-paint.ts";
import { boxesAt } from "./hand.tsx";
import { givePlace, inkOf, placesAsked } from "./play.ts";
import type { InkCard } from "./shape.tsx";
import { CONTROL } from "./shape.tsx";

export function Whose(props: { readonly fall: FallView; readonly board: Board; readonly u: Measure; readonly stage: Rect; readonly arms: readonly InkCard[]; readonly onPick: (arms: readonly InkCard[]) => void }) {
  const { fall, board, u, stage, arms } = props;
  const { given, more } = placesAsked(fall, arms);
  const [over, setOver] = useState<number | null>(null);
  const key = more === 0 || over === null || given.includes(over) ? null : inkOf(fall, givePlace(arms, over));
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
        const lit = taken || over === f.id;
        return [
          <span key={f.id} onPointerEnter={() => setOver(f.id)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(f.id)} onBlur={() => setOver(null)} style={{ position: "absolute", left: stage.x + r.x, top: stage.y + r.y, width: r.w, height: r.h, zIndex: 7 }}>
            <UiButton control={CONTROL.whose(f.id)} label={`The ghost takes the place of ${f.name}, who sinks.`} disabled={taken} onClick={() => { setOver(null); props.onPick(givePlace(arms, f.id)); }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, minWidth: 0, minHeight: 0, background: "none", borderRadius: "46%", boxShadow: lit ? PLATE.landing.boxShadow : "none", border: lit ? `5px solid ${PLATE.marked}` : `2px dashed ${PLATE.open}` }}>{null}</UiButton>
          </span>,
        ];
      })}
    </>
  );
}
