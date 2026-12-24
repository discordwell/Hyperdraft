// A foe takes a trick of hers with the blow that meets her (the line's `seized`, mechanics/line/foes.ts): it leaves her in
// what he has shut on her, goes home with him in it, and is a sign of his once he is there (beats.tsx).

import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { TakenCard } from "./lifted.tsx";
import { FIG, type FightLayout, type Taken } from "./shape.tsx";
import { clamp01, useSince } from "./sum.tsx";

/** How long it takes to come out of her, ms at Normal; and how high it is, a share of the height of who carries it. */
const OUT = 70, HIGH = 0.23;

export function CarriedCard(props: { readonly taken: Taken | null; readonly layout: Pick<FightLayout, "foes" | "stage"> }) {
  const { taken, layout } = props, store = useStore(), t = useSince(taken), still = levelOf(useSnap().shell.settings.motion) === "off";
  const his = taken === null || still || t === null || t < 0 ? undefined : layout.foes.find((f) => f.uid === taken.foe), who = his === undefined ? null : FIG.foe(his.uid);
  const place = useRef<HTMLDivElement>(null);
  // It is moved with each picture of him, once that is drawn, and nowhere to be seen before the first. He has it where he had it last, once what he struck with is at his side again.
  // Regression (filmed, 2026-12-24): laid by the page, it was a picture behind his claw, and trailed him home.
  useLayoutEffect(() => {
    const api = store.stageApi;
    return who === null ? undefined : api?.drawn?.(() => {
      const at = api.endOf?.(who) ?? null;
      if (at !== null && place.current !== null) place.current.style.transform = `translate(${at.x}px, ${at.y}px)`;
    });
  }, [store, who]);
  return his === undefined || t === null ? null : (
    <div aria-hidden="true" ref={place} style={{ position: "absolute", left: layout.stage.x, top: layout.stage.y, pointerEvents: "none", transform: "scale(0)", zIndex: "calc(var(--z-live) + 3)" }}>
      <TakenCard x={0} y={0} h={his.height * HIGH} turn={-22 + 7 * Math.sin(t / 90)} scale={0.5 + 0.5 * clamp01(t / OUT)} />
    </div>
  );
}
