// What she has skated is taken from behind her: on the map Lord Alabaster's rope stands across every stop she has ridden,
// his card on it, and one stop behind her an Attendant with his blade has just done that one. So the page says where she
// has been, that he takes the city after her, and why she can't go back. Under the street it is no work of his: there the
// undercity bars a stop behind her with its own No (`old_no`). Pointed at, held or come to by the keys, a stop behind her
// says it is over (`behindWords`), and the Attendant who he is.

import type { ReactNode } from "react";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { stopLine } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { castName } from "../content/act2.ts";
import { game } from "../content/index.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { payOf } from "../mechanics/line/spot-verbs.ts";
import { cutOut } from "./art.tsx";
import { SIGN_RED } from "./skin/palette.ts";
import { StopFigure } from "./stop-figure.tsx";

/** His rope between two posts with his card on it (skin/hideshots.ts `ROPED`). */
export const ROPED = "thing/hang_roped";
/** Who sweeps up after her, by the act: that act's own Attendant (content/act1.ts `sweeper`). */
const SWEEPER: Readonly<Record<number, string>> = { 1: "attendant", 2: "crater_attendant" };
const sweeperOf = (act: number): string => SWEEPER[act] ?? "deep_attendant";

const below = (s: MapStopFacts): boolean => (s as { readonly detour?: unknown }).detour === true;

/** What a place's own trick paid her, where it pays one thing; else that she did it. */
function paidThere(trick: string): string {
  const pays = rowOf(trick)?.pays ?? [], one = pays.length === 1 ? pays[0]! : null;
  return one === null || (one.pays === "coin" && one.each !== undefined) ? "You did its trick: the gold ring is for that." : `Its trick paid ${payOf(one).words}.`;
}

/**
 * What a stop behind her says: one she has skated that it is shut and who has it now, with what its trick paid her (`trick`,
 * where hers came off); one she went past, that. Regression (played by somebody new, 2026-12-24): the rope, the hand and the
 * grey man all answered with the fight that had stood there, coin and card and all, as if it could still be fought.
 */
export function behindWords(s: MapStopFacts, word: string, trick: string | null): { readonly title: string; readonly line: string; readonly page: string | null } {
  if (s.been === "passed") {
    const { name: _, ...unnamed } = s;
    return { title: word, line: stopLine(unnamed), page: null };
  }
  const shut = below(s) ? "There's no way back in the undercity." : `${castName("boss-3")} has this place now.`;
  return { title: "Shut", line: [shut, ...(trick === null ? [] : [paidThere(trick)])].join(" "), page: below(s) ? "u:undercity" : "u:alabaster" };
}

/** What the stop she stands on says once its fight is won. */
export const wonWords = (s: MapStopFacts, word: string, trick: string | null): ReturnType<typeof behindWords> => ({ title: s.name ?? word, line: ["You won here.", ...(trick === null ? [] : [paidThere(trick)])].join(" "), page: null });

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

/** The undercity's No over a stop so large: its red ring with the bar across, as The Great No wears it. */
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
/** How broad he is to a pointer or a finger, of how tall he stands: his body, and not the room beside it. */
const HIS_BODY = 0.5;
/** The Attendant at the stop with its foot at a point, who says who he is; the page's ride takes him along one stop behind her (turns.ts `data-sweeps`). */
export function Sweeps(props: { readonly act: number; readonly x: number; readonly foot: number; readonly most: { readonly tall: number; readonly broad: number } }): ReactNode {
  const { most } = props, foe = sweeperOf(props.act), name = `${castName("boss-3")}'s ${game.content.enemies[foe as keyof typeof game.content.enemies]!.name}`, broad = Math.min(most.broad, most.tall * HIS_BODY);
  const tip = useTip({ title: name, line: "He comes behind you and ropes off what you've skated." }, { page: `e:${foe}` });
  return (
    <span data-sweeps="" style={{ position: "absolute", left: props.x + most.broad * BY_THE_POST, top: props.foot, width: 0, height: 0, pointerEvents: "none" }}>
      <StopFigure who={{ art: cutOut(foe) }} most={most} />
      <span {...tip} role="img" aria-label={name} style={{ position: "absolute", left: -broad / 2, top: -most.tall, width: broad, height: most.tall, pointerEvents: "auto" }} />
    </span>
  );
}
