// The forty lights of the city in the strip over the last battle, in place of its small picture: ten by four, ruled squares, each one
// lit, dark or black, and what this turn makes of it. So the lights are said once, and nothing lies on the wall (asked for so, 2026-12-26).

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { WHOLE } from "../../rules/siege.ts";
import { hears, type Said, saidNow, tells } from "./said.ts";

/** One of the forty, in the order in which they go out, and what it will be when the turn has ended. */
export const square = (nth: number, now: number, then: number): { readonly is: "lit" | "black" | "dark"; readonly will: "on" | "out" | "black" | null } => {
  const longer = WHOLE - 1 - nth, is = (n: number): "lit" | "black" | "dark" => (longer < n ? "lit" : longer < -n ? "black" : "dark"), [a, b] = [is(now), is(then)];
  return { is: a, will: a === b ? null : b === "lit" ? "on" : b === "black" ? "black" : "out" };
};
export const useSaid = (): Said | null => useSyncExternalStore(hears, saidNow, () => null);
/** Where the slip of the Swarmers lies in the strip: the strip says so as it is drawn, and whoever draws the slip hears it. */
let slip: HTMLElement | null = null;
export const slipIn = (el: HTMLElement | null): void => { if (el === slip) return; slip = el; tells(); };
export const useSlip = (): HTMLElement | null => useSyncExternalStore(hears, () => slip, () => null);
const count = (n: number): ReactNode => (n < 0 ? <>{-n}<small>black</small></> : n);
export function Forty({ now, then }: { readonly now: number; readonly then: number }): ReactNode {
  return (
    <>
      <span className="hf-forty" aria-hidden="true">{Array.from({ length: WHOLE }, (_, i) => { const { is, will } = square(i, now, then); return <i key={i} data-is={is} data-will={will ?? undefined} />; })}</span>
      <b className="hf-turns" data-turns={then === now ? undefined : then > now ? "good" : "bad"}>{count(now)}{then !== now && <><i>→</i><u>{then < 0 && now < 0 ? -then : count(then)}</u></>}</b>
    </>
  );
}
