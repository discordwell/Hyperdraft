// A foe takes a trick of hers with the blow that meets her (the line's `seized`, mechanics/line/foes.ts): it leaves her in
// what he has shut on her, goes home with him in it, and is a sign of his once he is there (beats.tsx).

import { useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Point } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { TakenCard } from "./lifted.tsx";
import { FIG, type Taken } from "./shape.tsx";
import { clamp01, useSince } from "./sum.tsx";
import type { FightLayout } from "./table.tsx";

/** How long it takes to come out of her, ms at Normal; and how high it is, a share of the height of who carries it. */
const OUT = 70, HIGH = 0.23;

export function CarriedCard(props: { readonly taken: Taken | null; readonly layout: Pick<FightLayout, "foes" | "stage"> }) {
  const { taken, layout } = props, store = useStore(), t = useSince(taken), still = levelOf(useSnap().shell.settings.motion) === "off";
  const last = useRef<Point | null>(null);
  const his = taken === null ? undefined : layout.foes.find((f) => f.uid === taken.foe);
  if (his === undefined || still || t === null || t < 0) {
    last.current = null;
    return null;
  }
  // He has it where he had it last, once what he struck with is at his side again.
  const at = (last.current = store.stageApi?.endOf?.(FIG.foe(his.uid)) ?? last.current);
  if (at === null) return null;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      <TakenCard x={layout.stage.x + at.x} y={layout.stage.y + at.y} h={his.height * HIGH} turn={-22 + 7 * Math.sin(t / 90)} scale={0.5 + 0.5 * clamp01(t / OUT)} />
    </div>
  );
}
