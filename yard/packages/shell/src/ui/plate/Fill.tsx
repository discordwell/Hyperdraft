// What a bar on a plate is filled to. A blow is seen on its bar in two parts: as it lands the part it took goes pale and
// stands there, and then it runs out. What fills a bar up goes the other way round: the part it gained stands pale, and
// the ink runs into it. A bar that only shows what a card held would do moves at once.

import type { CSSProperties } from "react";
import { useRef } from "react";
import { useSnap } from "../../app/context.tsx";
import { speedFactor } from "../../stage/timing.ts";

/** How long the pale part stands as the blow lands, and how long it runs, in ms at Normal. */
export const RUN = { stands: 220, runs: 300 } as const;
/** The same for what takes the last of a fighter's health (`ends`): it runs out at once, before he is gone. */
const ENDS = { stands: 0, runs: 120 } as const;

/** What a bar is filled to: what is so, as a share of the whole, and how much of that the page draws as sure (the rest is what the turn takes). */
export type FillAt = { readonly share: number; readonly sure: number; readonly runs: "down" | "up" | null };

/** The bar's next stand: a change of what is so runs, a change of what is only shown does not, and no change leaves a run under way. Pure. */
export function fillTo(was: FillAt | null, share: number, sure: number): FillAt {
  if (was === null) return { share, sure, runs: null };
  if (was.share !== share) return { share, sure, runs: share < was.share ? "down" : "up" };
  return was.sure === sure ? was : { share, sure, runs: null };
}

/** `ink`: any CSS colour. */
export function Fill(props: { readonly share: number; readonly sure?: number; readonly ink: string; /** Empty, it is a fighter's end. */ readonly ends?: true }) {
  const at = useRef<FillAt | null>(null);
  const k = speedFactor[useSnap().shell.settings.speed];
  at.current = fillTo(at.current, props.share, props.sure ?? props.share);
  const { share, sure, runs } = at.current;
  const run = props.ends === true && share === 0 ? ENDS : RUN;
  const part = (of: number, moves: boolean): CSSProperties => ({ position: "absolute", left: 0, top: 0, bottom: 0, width: `${100 * of}%`, background: props.ink, transition: moves ? `width ${run.runs * k}ms ease-in ${run.stands * k}ms` : "none" });
  // The pale part stands as far as what was so, seen or not: a blow whose toll the page had said beforehand (`sure`) runs
  // out from there too. It went in one frame, since the pale part had stood at what was sure (filmed 2026-12-23).
  return (
    <>
      <span data-fill-runs={runs ?? undefined} style={{ ...part(share, runs === "down"), opacity: runs === null ? 0 : 0.45 }} />
      <span style={part(sure, runs === "up")} />
    </>
  );
}
