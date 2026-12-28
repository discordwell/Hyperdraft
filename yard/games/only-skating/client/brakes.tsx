// No Brakes on the page (docs/yard/only-skating/round.md, "What one sees"): the worn wheel that has never stopped turning.
// It lies at the left end of her line, as high as a card there. Bare and still until her first trick of the turn; then it
// has that kind's colour and signs on its band, turns, and says in its hub how often the next one of the kind counts, and
// each of them pushes it on faster. A card of that kind in her hand has a small one of it, with the same number.
//
// The wheel is drawn here from a few shapes, one side worn flat, so that it is seen to turn. Only the turning part moves,
// as a layer of its own: nothing of the page is drawn again for it.

import type { CSSProperties, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { wheelSays } from "../mechanics/line/wheel.ts";
import type { LineView } from "../mechanics/types.ts";
import { PACE, comesDown, pageRate, paceOf } from "./pace.ts";
import { ROUNDS } from "./rounds.ts";
import { wideOf } from "./piece.tsx";
import type { Kind, Rounded } from "./shape.tsx";
import { useWheelStands } from "./sum.tsx";
import { heardNow } from "./touches.ts";
import { icons } from "./skin/flat.ts";
import { PALETTE } from "./skin/inks.ts";
import { KIND_INK } from "./skin.tsx";
import { picture, word } from "./sprayed.tsx";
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
export function useTurns<E extends Element = SVGSVGElement>(rate: number): RefObject<E | null> {
  const face = useRef<E>(null), spin = useRef<Animation | null>(null), had = useRef(rate);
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

/** How often a second it turns by itself where it is found, on its bolt between her and the next fight. */
const FOUND = { turns: 0.5, wide: 0.93 } as const;
/**
 * The part where it is offered: everything on the page stands, and it turns. It is heard once a turn, for as long as it does. A
 * pointer over it or a finger on it is its brake, for as long as it is there; so is a page with motion off.
 */
export function WheelFound(props: { readonly d: number }) {
  const [held, holds] = useState(false), d = props.d * FOUND.wide, snap = useSnap(), pace = paceOf(snap.shell.settings);
  const face = useTurns<HTMLSpanElement>(held ? 0 : FOUND.turns), still = held || pace === 0;
  useEffect(() => {
    if (still) return;
    const says = (): void => heardNow([{ sound: "wheel.on", rate: 0.7, gain: -9 }]);
    const each = setInterval(says, 1000 / FOUND.turns);
    return () => clearInterval(each);
  }, [still]);
  return (
    <span data-wheel-found={held ? "held" : ""} onPointerEnter={() => holds(true)} onPointerDown={() => holds(true)} onPointerUp={(e) => e.pointerType !== "mouse" && holds(false)} onPointerCancel={() => holds(false)} onPointerLeave={() => holds(false)} style={{ position: "absolute", left: (props.d - d) / 2, top: (props.d - d) / 2, width: d, height: d, borderRadius: "50%", filter: "drop-shadow(0 6px 6px #000a)" }}>
      <span ref={face} style={{ display: "block", width: d, height: d }}><Art artKey={WHEEL_ART} w={d} h={d} fit="contain" style={WARM} /></span>
    </span>
  );
}
/** The wall's light is cold; the wheel is cream in it. */
const WARM: CSSProperties = { filter: "sepia(.5) saturate(1.5) brightness(1.22)" };
/** It alone and from its side, all of it round its own middle. */
export const WHEEL_ART = "thing/wheel";

/** The number in its hub: as large as the hub holds, in shares of the wheel's size. */
const hubPx = (says: string): number => Math.min(0.42, 0.46 / wideOf(says));

/** The wheel at the left end of her line, `size` high in px of the page as drawn. */
export function WheelInLine(props: { readonly wheel: Rolls; readonly size: number; readonly counted: Parameters<typeof useWheelStands>[0]; readonly style: CSSProperties }) {
  const { wheel: w, size } = props, says = `×${w.next}`, turns = w.kind !== null, stands = useWheelStands(props.counted);
  const tip = useTip({ title: "No Brakes", line: wheelSays(w) }, { focusable: false, page: "r:no_brakes" }), face = useTurns(turns && !stands ? turnsAt(w.next) : 0), hub = useRef<HTMLSpanElement>(null), had = useRef(w.next);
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

// ---- the first round of a fight ------------------------------------------------------------------------------------------------

/** What it is called, out of her can, over the stage: once a fight, as she comes past. */
const SPRAYED = { w: 1080, h: 230 } as const;
const NO_BRAKES = picture(SPRAYED.w, SPRAYED.h, 2.2, 13, [[21, word("NO BRAKES", 34, 32, 158, 0.17)], [5, "M212 176v40M664 180v34M948 172v46"]], PALETTE.spray);
/** Ms at Normal, from when she sets out: she is past the first of them, how long the can takes, how long it stands, and how long it takes to go. */
const SKY = { waits: 180, comes: 420, stands: 700, goes: 240 } as const;
const paced = (ms: number): string => `calc(var(--short, 0ms) * ${ms / PACE.short})`;
const SHUT = "inset(-20% 104% -20% -4%)", OPEN = "inset(-20% -4% -20% -4%)";
const FRAMES = `@keyframes skate-no-brakes { from { clip-path: ${SHUT} } to { clip-path: ${OPEN} } }
@keyframes skate-no-brakes-goes { to { opacity: 0 } }`;

/** The words over `stage`, `top` of its height down and `wide` of its width. Her next step takes them away (slice.tsx `onStep`). */
export function NoBrakes(props: { readonly round: Rounded | null | undefined; readonly stage: Rect; readonly wide: number; readonly top: number }) {
  const { round: r, stage } = props, on = r?.first === true ? `${r.replay} ${r.at}` : null, [gone, goes] = useState<string | null>(null);
  // Whatever she presses or picks up meanwhile has the stage to itself.
  useEffect(() => {
    if (on === null) return;
    const ends = (): void => goes(on);
    window.addEventListener("pointerdown", ends, true);
    window.addEventListener("keydown", ends, true);
    return () => (window.removeEventListener("pointerdown", ends, true), window.removeEventListener("keydown", ends, true));
  }, [on]);
  if (r == null || on === null || gone === on) return null;
  const w = Math.round(stage.w * props.wide), h = Math.round((w * SPRAYED.h) / SPRAYED.w), from = ROUNDS.breath + SKY.waits;
  return (
    <>
      <style>{FRAMES}</style>
      <img key={on} data-no-brakes="" src={NO_BRAKES} alt="" draggable={false} style={{ position: "absolute", left: Math.round(stage.x + (stage.w - w) / 2), top: Math.round(stage.y + stage.h * props.top), width: w, height: h, maxWidth: "none", transform: "rotate(-3deg)", pointerEvents: "none", zIndex: "var(--z-live)", animation: `skate-no-brakes ${paced(SKY.comes)} linear ${paced(from)} both, skate-no-brakes-goes ${paced(SKY.goes)} ease-in ${paced(from + SKY.comes + SKY.stands)} forwards` }} />
    </>
  );
}
