// How a card of her hand answers (docs/yard/only-skating/polish.md, "Fight" 5): pointed at it grows from its foot and the
// ones beside it stand aside; picked up it stands higher and leans; carried it is under the pointer and nowhere else, and
// leans into its speed; and what it can go on answers it, her own light where it is for nobody. Which card is pointed at is
// told by the row and not by where the cards stand (hand-on.ts), so nothing a card does ever takes it from under the
// pointer. How a card goes from where it stood to where it stands is the shell's (ui/hand/moves.ts).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { Point } from "../../../packages/shell/src/game.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import type { SkateObs } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import type { HandLies } from "./hand-on.ts";
import type { HandPlace, HandRules } from "./hand-row.ts";
import { wordless } from "./hand-row.ts";
import type { LineView } from "./shape.tsx";
import { pageRate } from "./pace.ts";

/** How far a card picked up for its foe stands raised over the hand (packet section 6: "held, stands raised"). */
export const RAISED = 14;
/** How large one picked up is beside one only pointed at: a little less, as it stands higher. */
const HELD_AT = 0.92;
/** How far under the others' feet one pointed at stands: it is upright, so the hand's foot has the room, and its head stays under the landing signs (line.tsx `landRect`). */
const LOWER = 6;
/** The lean of a card picked up, in degrees, and the most one leans into its speed. */
const UP = 3;
const LEAN = 8;

/** A card looked at stands over its neighbours. */
export const OVER_THE_ROW = 60;

/** How wide a card is laid out to be looked at: as in its place, or, where that shows no words, as wide as has them whole. */
export const laidW = (p: HandPlace, r: HandRules): number => (wordless(p) ? Math.round(r.large / r.grows) : p.w);

/**
 * Where the hand's `i`th card stands and how large, in the row's own px: in its place, aside for the one looked at, or
 * that one, whole and grown from its foot. `up`: it is picked up. How it gets there is the shell's (ui/hand/moves.ts).
 */
export function stands(props: { readonly lies: Pick<HandLies, "row" | "at" | "way">; readonly i: number; readonly h: number; readonly up: boolean; readonly away: boolean }): CSSProperties {
  const { lies: { row, at, way }, i, h, up } = props;
  const p = row.spots[i]!, large = i === at && way !== null, w = large ? laidW(p, row.rules) : p.w;
  const move = [up ? `translateY(${-RAISED}px) rotate(${UP}deg)` : large ? `translateY(${LOWER}px)` : "", large ? `scale(${+((way.w / w) * (up ? HELD_AT : 1)).toFixed(4)})` : ""].filter((x) => x !== "").join(" ");
  return {
    position: "absolute",
    left: large ? way.x + (way.w - w) / 2 : p.x + (way?.by[i] ?? 0),
    top: 0,
    width: w,
    height: h,
    zIndex: large ? OVER_THE_ROW : i + 1,
    transformOrigin: "50% 100%",
    transform: move === "" ? "none" : move,
    ...(up ? { filter: "drop-shadow(0 12px 10px var(--shadow))" } : {}),
    ...(props.away ? { opacity: 0 } : {}),
  };
}

/** The hand's card in the air: under the pointer, or on its way home, let go where nothing took it. */
export function inTheAir(): number | null {
  const d = drags.get();
  if (d !== null) return d.from === ZONE.hand ? d.uid : null;
  const back = drags.getBack();
  return back !== null && back.from === ZONE.hand && back.home !== null ? back.uid : null;
}

/** A card as it is carried (ui/DragLayer.tsx `draw`): drawn as it stands in the hand and scaled, and leaning into its speed, upright soon after it stops. */
export function Carried(props: { readonly w: number; readonly h: number; readonly own: { readonly w: number; readonly h: number }; readonly children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    // On its way home the layer moves it.
    if (el === null || drags.get() === null) return;
    const moves = pageRate() > 0;
    let raf = 0, x = drags.get()!.x, was = performance.now(), lean = 0;
    const step = (now: number): void => {
      const dt = now - was;
      const at = drags.get()?.x ?? x;
      if (dt > 0) {
        const to = moves ? Math.max(-LEAN, Math.min(LEAN, ((at - x) / dt) * LEANS)) : 0;
        lean += (to - lean) * (1 - Math.exp(-dt / SETTLES_MS));
        [x, was] = [at, now];
      }
      // Its layer tilts what it carries.
      el.style.rotate = `${LAYER_TILT + lean}deg`;
      raf = requestAnimationFrame(step);
    };
    step(was);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={box} style={{ width: props.w, height: props.h, filter: "drop-shadow(0 14px 12px var(--shadow))" }}>
      <div style={{ width: props.own.w, height: props.own.h, transform: `scale(${props.w / props.own.w})`, transformOrigin: "0 0" }}>{props.children}</div>
    </div>
  );
}
/** Degrees of lean for each px a ms. */
const LEANS = 7;
/** Two thirds of the way upright in this long: all of it in 120. */
const SETTLES_MS = 40;
const LAYER_TILT = 3;

/** Her own light, a third stronger while a card is held that is for nobody of theirs: it is she who takes it. */
export function HerLight(props: { readonly on: boolean; readonly hero: { readonly feet: Point; readonly height: number } }) {
  const { feet, height: h } = props.hero;
  return <div aria-hidden="true" data-her-light={props.on} style={{ position: "absolute", left: feet.x - h * 0.8, top: feet.y - h * 1.2, width: h * 1.6, height: h * 1.5, borderRadius: "50%", background: "radial-gradient(closest-side, rgb(190 235 255 / .34), rgb(150 215 255 / .16) 55%, transparent)", mixBlendMode: "screen", opacity: props.on ? 1 : 0, transition: "opacity var(--short) ease-out", pointerEvents: "none" }} />;
}

/** Whether her cards still say how one is played: in a run's first fight, till she has played one. */
export const teaches = (o: Pick<SkateObs, "run">, turn: number, line: Pick<LineView, "cards"> | null): boolean => o.run.act === 1 && o.run.day === 1 && turn <= 1 && (line === null || line.cards.length === 0);
