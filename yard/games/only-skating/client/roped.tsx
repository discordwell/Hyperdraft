// What she has skated is taken from behind her: on the map Lord Alabaster's rope stands across every stop she has ridden,
// his card on it, and one stop behind her an Attendant with his broom has just done that one. So the page says where she
// has been, that he takes the city after her, and why she can't go back. Under the street it is no work of his: there the
// undercity bars a stop behind her with its own No (`old_no`). Pictures, never a control; a stop's words stay on its ring.

import type { ReactNode } from "react";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { cutOut } from "./art.tsx";
import { SIGN_RED } from "./skin/palette.ts";
import { StopFigure } from "./stop-figure.tsx";

/** His rope between two posts with his card on it (skin/hideshots.ts `ROPED`). */
export const ROPED = "thing/hang_roped";
/** Who sweeps up after her, by the act: that act's own Attendant (content/act1.ts `sweeper`). */
const SWEEPER: Readonly<Record<number, string>> = { 1: "attendant", 2: "crater_attendant" };
export const sweeperOf = (act: number): string => SWEEPER[act] ?? "deep_attendant";

const below = (s: MapStopFacts): boolean => (s as { readonly detour?: unknown }).detour === true;

/** The street's stop he has got to: the last she has left, and as she rides off (`leaves`) the one she leaves now. While she is under the street he waits at the last one over it. Null where she has left none. */
export function sweptOf(map: MapFacts, leaves: boolean): string | null {
  const street = new Map(map.stops.filter((s) => s.been === "taken" && !below(s)).map((s) => [s.id, s]));
  if (map.at == null) return null;
  if (leaves && street.has(map.at)) return map.at;
  // Back along the ways she rode, past every stop under the street.
  const rode = new Set(map.stops.filter((s) => s.been === "taken").map((s) => s.id)), seen = new Set([map.at]);
  for (let at: string | undefined = map.at; at !== undefined; ) {
    const to: string = at;
    at = map.paths.filter(([a, b]) => b === to && rode.has(a) && !seen.has(a)).map(([a]) => a).at(-1);
    if (at === undefined) return null;
    if (street.has(at)) return at;
    seen.add(at);
  }
  return null;
}

/** The undercity's No over a stop so large: its red ring with the bar across, as Old No wears it. */
export function NoWayBack(props: { readonly size: number }) {
  return (
    <svg data-no-way="" aria-hidden="true" viewBox="-12 -12 24 24" style={{ position: "absolute", inset: -props.size * 0.04, width: props.size * 1.08, height: props.size * 1.08, pointerEvents: "none", overflow: "visible" }}>
      {["var(--game-night, var(--ink))", `color-mix(in srgb, ${SIGN_RED} 62%, var(--game-night, #000))`].map((ink, i) => (
        <path key={i} d="M 0 -9.8 A 9.8 9.8 0 1 1 -.01 -9.8 M -6.9 -6.9 L 6.9 6.9" fill="none" stroke={ink} strokeWidth={i === 0 ? 4 : 2.6} />
      ))}
    </svg>
  );
}

/** Where he stands at the stop he has just roped off, in the most room a figure has there: by its far post, looking back at his card. */
const BY_THE_POST = 0.36;
/** The Attendant at the stop with its foot at a point; the page's ride takes him along one stop behind her (turns.ts `data-sweeps`). */
export function Sweeps(props: { readonly act: number; readonly x: number; readonly foot: number; readonly most: { readonly tall: number; readonly broad: number } }): ReactNode {
  return (
    <span data-sweeps="" aria-hidden="true" style={{ position: "absolute", left: props.x + props.most.broad * BY_THE_POST, top: props.foot, width: 0, height: 0, pointerEvents: "none" }}>
      <StopFigure who={{ art: cutOut(sweeperOf(props.act)) }} most={props.most} />
    </span>
  );
}
