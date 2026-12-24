// MATH, and a fish in the hand, show the working on the water: what each strike lands, what it is made of, what each
// takes. Those numbers come out of their places and go back into them.

import { useEffect, useState } from "react";
import type { Settings } from "../../../packages/shell/src/game.ts";
import { goesMs } from "./offered.tsx";
import { paceOf } from "./pace.ts";

/** Marks a number of the working (board/water.tsx `Tag`). */
export const WORKING = { "data-working": "" } as const;

/** Whether the working is to be drawn: while MATH is on, and for as long after as its numbers take to go. */
export function useWorking(on: boolean, settings: Pick<Settings, "motion" | "speed">): { readonly math: boolean; readonly goes: boolean } {
  const ms = goesMs(paceOf(settings)) * 0.7;
  const [was, setWas] = useState(on);
  const [goes, setGoes] = useState(false);
  if (was !== on) {
    setWas(on);
    setGoes(!on && ms > 0);
  }
  useEffect(() => {
    if (!goes) return;
    const timer = setTimeout(() => setGoes(false), ms);
    return () => clearTimeout(timer);
  }, [goes, ms]);
  return { math: on || goes, goes: goes && !on };
}

/** How they come and go; nothing with motion off. */
export function WorkingLook(props: { readonly goes: boolean; readonly settings: Pick<Settings, "motion" | "speed"> }) {
  const ms = goesMs(paceOf(props.settings));
  if (ms === 0) return null;
  return <style>{`@keyframes pg-works{from{opacity:0;scale:.55}70%{opacity:1;scale:1.08}}@keyframes pg-worked{to{opacity:0;scale:.55}}[data-working]{animation:${props.goes ? `pg-worked ${ms * 0.7}ms ease-in both` : `pg-works ${ms}ms ease-out`}}`}</style>;
}
