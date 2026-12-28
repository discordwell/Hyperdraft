// The press under Pip's lantern in a beacon's fight (on trial, 2026-12-28: light-trial.ts): it says what all the lights in
// it are worth now and what they cost, and one press spends them. They fly from the lantern to the lights of the energy.

import { useLayoutEffect, useRef } from "react";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import type { Sum } from "../mechanics/road.ts";
import type { Spend, WickView } from "../mechanics/wick.ts";
import { spendRule } from "../mechanics/wick.ts";
import type { MothObs, Shape } from "./engine.tsx";
import type { Line } from "./line.ts";
import { Sums } from "./token.tsx";

/** The press that spends them, where it can be made now. */
const spendKey = (legal: readonly Legal<Shape>[]): ActionKey | null => legal.find((l) => l.action.t === "mech" && l.action.payload === "spend")?.key ?? null;

/** What it gives and what it takes: the last beacon ends the run, so no lantern is missed after it. */
export const spendSums = ({ energy, cards, last }: Spend): readonly Sum[] => [["energy", `+${energy}`], ["draw", `+${cards}`], ...(last ? [] : [["dark"] as const])];

/** The run as the string has it: once they are spent its lantern is dark. */
export const dimmed = (o: MothObs, spends: number): MothObs => (spends > 0 ? { ...o, lantern: { ...o.lantern, lit: 0 } } : o);

/** How long a light is on its way, and how much later each sets out than the one before, in ms at the plain speed. */
const FLIES_MS = 520;
export const APART_MS = 90;
/** How long the first of them has before the energy begins to grow. */
export const LEAD_MS = 440;

type At = { readonly x: number; readonly y: number };

/** `spends`: the lights this step has spent, so far. `line`: the string the lantern hangs on. `x`: where the press stands under it. `to`: where the energy floats. */
export function SpendLights({ wick, spends, legal, line, x, to, pace, small = false }: { readonly wick: WickView | null; readonly spends: number; readonly x: number; readonly legal: readonly Legal<Shape>[]; readonly line: Line; readonly to: At; readonly pace: number; readonly small?: boolean }) {
  const spend = spends > 0 ? null : wick?.spend ?? null, was = useRef(spends), layer = useRef<HTMLDivElement>(null);
  const from = { x: line.low.x, y: line.low.y + line.pip * 0.6 };
  const tip = useTip({ title: spend === null ? "" : spend.lights === 1 ? "Spend your light" : `Spend all ${spend.lights} lights`, line: spend === null ? "" : spendRule(spend) });
  useLayoutEffect(() => {
    const flies = was.current === 0 ? spends : 0, host = layer.current;
    was.current = spends;
    if (flies === 0 || pace === 0 || host === null) return;
    for (let i = 0; i < Math.min(9, flies); i++) {
      const el = document.createElement("i");
      el.className = "spent-light";
      Object.assign(el.style, { left: `${from.x}px`, top: `${from.y}px` });
      host.append(el);
      if (typeof el.animate !== "function") { el.remove(); continue; }
      const x = to.x - from.x, y = to.y - from.y, wide = (i - (flies - 1) / 2) * (small ? 14 : 34);
      el.animate([0, 0.2, 0.4, 0.6, 0.8, 1].map((u): Keyframe => ({ translate: `${x * u + wide * 4 * u * (1 - u)}px ${y * u * u + (small ? 10 : 24) * 4 * u * (1 - u)}px`, scale: small ? 0.9 : 1.7 - 0.4 * u, opacity: u === 1 ? 0.3 : 1 })), { duration: FLIES_MS * pace, delay: i * APART_MS * pace, easing: "cubic-bezier(0.5, 0, 0.7, 0.9)", fill: "both" }).onfinish = () => el.remove();
    }
  }, [spends]);
  return (
    <>
      {spend !== null && (
        <span className={small ? "spend-at ph-spend" : "spend-at"} style={{ left: x, top: line.foot + (small ? 3 : 8) }}>
          <ActionButton actionKey={spendKey(legal)} control="spend-lights" tip={tip} className="spend display">
            <b>{spend.lights === 1 ? "Spend your light" : `Spend ${spend.lights} lights`}</b>
            <small><Sums of={spendSums(spend)} size={small ? 14 : 20} /></small>
          </ActionButton>
        </span>
      )}
      <div ref={layer} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }} />
    </>
  );
}
