// No Brakes on the page (docs/yard/only-skating/round.md, "What one sees"): the worn wheel that has never stopped turning.
// It lies at the left end of her line, as high as a card there. Bare and still until her first trick of the turn; then it
// has that kind's colour and signs on its band, turns, and says in its hub how often the next one of the kind counts, and
// each of them pushes it on faster. A card of that kind in her hand has a small one of it, with the same number.
//
// The wheel is drawn here from a few shapes, one side worn flat, so that it is seen to turn. Only the turning part moves,
// as a layer of its own: nothing of the page is drawn again for it.

import type { CSSProperties, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { wheelSays } from "../mechanics/line/wheel.ts";
import type { LineView } from "../mechanics/types.ts";
import { comesDown, pageRate } from "./pace.ts";
import { wideOf } from "./piece.tsx";
import type { Kind } from "./shape.tsx";
import { icons } from "./skin/flat.ts";
import { KIND_INK } from "./skin.tsx";
import { u } from "./unit.ts";

/** How the wheel stands this turn. */
export type Rolls = NonNullable<LineView["wheel"]>;

// ---- the wheel ---------------------------------------------------------------------------------------------------------------

/** Cream, and where it has rubbed on the street. */
const CREAM = "#e6dabb", RUBBED = "#b9aa86", DARK = "#1b1d24", STEEL = "#aeb4bd", SHADE = "#6d737e";
const at = (r: number, deg: number): string => `${(r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
/** Its tread: round, but for the side it was slid on, which is flat, and two nicks in its edge. */
const TREAD = `M${Array.from({ length: 72 }, (_, i) => {
  const deg = i * 5, flat = Math.abs(deg - 70), nick = deg === 205 || deg === 310;
  return at(flat <= 25 ? Math.min(49, 45.4 / Math.cos((flat * Math.PI) / 180)) : nick ? 47.6 : 49, deg);
}).join("L")}Z`;
/** Scratches along the rim, as the kerb left them. */
const SCRATCHES = [[46.4, 40, 66], [45.6, 72, 104], [46.6, 150, 162], [46.2, 238, 262], [46.6, 330, 342]].map(([r, a, b]) => `M${at(r!, a!)}A${r} ${r} 0 0 1 ${at(r!, b!)}`).join("");
/** So many of the kind's signs stand round its band, and how large each is, of the drawing's 28. */
const SIGNS = 3, SIGN = 0.64;
const BAND = { out: 44, in: 24.5 } as const;

/** The part that turns: the tread, the band in its kind's colour, and the bearing while no number stands in it. */
export function WheelDrawn(props: { readonly kind: Kind | null; readonly face?: RefObject<SVGSVGElement | null> }) {
  const { kind } = props, mid = (BAND.out + BAND.in) / 2;
  return (
    <svg ref={props.face} viewBox="-50 -50 100 100" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", willChange: "rotate" }}>
      <path d={TREAD} fill={CREAM} stroke={DARK} strokeWidth="2" strokeLinejoin="round" />
      <path d={SCRATCHES} fill="none" stroke={RUBBED} strokeWidth="1.6" strokeLinecap="round" />
      <circle r={BAND.out} fill={kind === null ? "#d8caa5" : KIND_INK[kind]} />
      {kind === null
        // What was printed on it has gone, but for a shadow of it.
        ? <path d={[[33, 20, 58], [33, 128, 170], [33, 214, 236], [33, 288, 322]].map(([r, a, b]) => `M${at(r!, a!)}A${r} ${r} 0 0 1 ${at(r!, b!)}`).join("")} fill="none" stroke={RUBBED} strokeOpacity=".55" strokeWidth="9" />
        : Array.from({ length: SIGNS }, (_, i) => <path key={i} fillRule="evenodd" transform={`rotate(${(i * 360) / SIGNS}) translate(0 ${-mid}) scale(${SIGN})`} d={icons[kind]} fill={DARK} />)}
      <circle r={BAND.in} fill={DARK} stroke={STEEL} strokeWidth="1.6" />
      {kind === null && <Bearing />}
    </svg>
  );
}
/** Its bearing: the ring, seven balls, and the end of the axle. */
const Bearing = () => (
  <>
    <circle r="22" fill="none" stroke={STEEL} strokeWidth="3.6" />
    {Array.from({ length: 7 }, (_, i) => <circle key={i} r="3.7" transform={`rotate(${(i * 360) / 7}) translate(0 -14.6)`} fill={i === 2 ? SHADE : STEEL} />)}
    <circle r="7" fill="none" stroke={SHADE} strokeWidth="2.6" />
    <path d="M-4.6 0L-2.3 -4H2.3L4.6 0L2.3 4H-2.3Z" fill={STEEL} />
  </>
);

/** How many times a second it turns when the next one counts `next` times: faster with each, and slow enough at first that its signs are read. */
export const turnsAt = (next: number): number => Math.min(3.6, 0.2 + 0.24 * next);
/** A trick gives it a push: so much faster for so long, ms at Normal. */
const PUSH = { by: 3.2, ms: 320 } as const;

/** Turns what it is given, `rate` times a second, with a push as often as `rate` goes up. With motion off it stands. */
export function useTurns(rate: number): RefObject<SVGSVGElement | null> {
  const face = useRef<SVGSVGElement>(null), spin = useRef<Animation | null>(null), had = useRef(rate);
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  useLayoutEffect(() => {
    const el = face.current, k = pageRate(), pushed = rate > had.current;
    had.current = rate;
    if (el === null || typeof el.animate !== "function") return;
    if (still || k === 0 || rate === 0) return void spin.current?.pause();
    spin.current ??= el.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 1000, iterations: Infinity });
    const on = spin.current;
    on.playbackRate = pushed ? rate * PUSH.by : rate;
    on.play();
    if (!pushed) return;
    const ends = setTimeout(() => (on.playbackRate = rate), PUSH.ms * k);
    return () => clearTimeout(ends);
  }, [rate, still]);
  useEffect(() => () => spin.current?.cancel(), []);
  return face;
}

/** The number in its hub: as large as the hub holds, in shares of the wheel's size. */
const hubPx = (says: string): number => Math.min(0.42, 0.46 / wideOf(says));

/** The wheel at the left end of her line, `size` high in px of the page as drawn. */
export function WheelInLine(props: { readonly wheel: Rolls; readonly size: number; readonly style: CSSProperties }) {
  const { wheel: w, size } = props, says = `×${w.next}`, turns = w.kind !== null;
  const tip = useTip({ title: "No Brakes", line: wheelSays(w) }, { focusable: false, page: "r:no_brakes" }), face = useTurns(turns ? turnsAt(w.next) : 0), hub = useRef<HTMLSpanElement>(null), had = useRef(w.next);
  useLayoutEffect(() => {
    if (w.next > had.current) comesDown(hub.current, 1.7);
    had.current = w.next;
  }, [w.next]);
  return (
    <span {...tip} role="img" aria-label={wheelSays(w)} data-wheel={w.kind ?? ""} data-wheel-next={w.next} style={{ ...props.style, width: u(size), height: u(size), borderRadius: "50%", boxShadow: "0 3px 3px rgba(9,11,16,.6)" }}>
      <WheelDrawn kind={w.kind} face={face} />
      {turns && (
        <span ref={hub} className="display" aria-hidden="true" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "var(--game-bone)", fontSize: u(size * hubPx(says)), lineHeight: 1, letterSpacing: 0 }}>{says}</span>
      )}
    </span>
  );
}
