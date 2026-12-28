// A Dazzle on the hunter lies on one of its strikes, and she says on which (the lead, 2026-12-24: "She moves it to another
// strike by the same gestures the page has already for strikes"): it is picked up at the number of the strike it lies on and
// let go on another, or that other is pressed. While it is over a strike, or the pointer on one, the turn is shown as it
// would be with it there (turn.tsx `ahead`); a change is a change of the draft, free, and UNDO takes it back.

import type { CSSProperties, PointerEvent as ReactPointer, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import type { ActionKey, Send, Touched } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { swallowReleaseClick } from "../../../../packages/shell/src/ui/click.ts";
import { untilTakenAway } from "../../../../packages/shell/src/ui/taken-away.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { TipProps } from "../../../../packages/shell/src/ui/Tip.tsx";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { StrikeRef } from "../../mechanics/types.ts";
import { pointing } from "../pointing.ts";
import type { Shape, TurnView } from "../shape.tsx";
import { CONTROL, DROP } from "../shape.tsx";
import { lightKey } from "../turn.tsx";
import { MOVED, besides, onWater } from "./hands.ts";
import { live, placed } from "./live.ts";
import type { Measure, Pt } from "./measure.ts";
import { nearWay } from "./measure.ts";
import type { LaneWay } from "./stand.ts";

/** What her hand may do at a strike's number: pick up the Dazzle that lies on it, or press it to bring one there. */
export type LightAt = { readonly t: "lies"; readonly grab: (e: ReactPointer<HTMLElement>) => void } | { readonly t: "comes"; readonly key: ActionKey };
/** A Dazzle as it is seen on a strike and in her hand: one round thing, there to be taken hold of. */
const BEAD: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none", borderRadius: 99, color: "var(--ink)", background: "var(--game-glow)" };
/** Where one lay that is gone with this change: the one that comes with it, on another strike, comes from there. */
let left: DOMRect | null = null;
/** Whether her hand has one now, and puts it where it is let go. */
let inHand = false;
/**
 * It on a strike's number, `size` the letter of that: over the near end of it. Where another comes to lie on its own
 * account (its strike misses now), it is seen to go there.
 */
export function Bead(props: { readonly size: number }) {
  const at = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = at.current, from = left;
    if (el === null) return;
    const pace = Number(getComputedStyle(el).getPropertyValue("--pace") || 1);
    if (from !== null && !inHand && pace > 0) {
      const to = el.getBoundingClientRect(), k = to.width / (el.offsetWidth || 1) || 1;
      el.animate?.([{ translate: `${(from.x - to.x) / k}px ${(from.y - to.y) / k}px` }, { translate: "0 0" }], { duration: 420 * pace, easing: "cubic-bezier(.3, 0, .2, 1)" });
    }
    return () => {
      left = el.getBoundingClientRect();
      queueMicrotask(() => (left = null));
    };
  }, []);
  const wide = Math.round(props.size * WIDE);
  return <span ref={at} data-bead="" style={{ ...BEAD, ...over(props.size), boxShadow: "0 0 0 2px var(--ink), 0 0 10px 3px var(--game-lit)" }}><Glyph name="dazzled" size={Math.round(wide * 0.74)} /></span>;
}
const WIDE = 1.62;
const over = (size: number): CSSProperties => ({ width: Math.round(size * WIDE), height: Math.round(size * WIDE), margin: `0 1px 0 ${-Math.round(size * 0.86)}px` });
/**
 * Where it may lie as well: its empty place on another strike's number, dotted as whatever is not there yet. Played, 2026-12-28: it lies
 * where it saves her most at that moment and not on the largest strike, "it never asks which", and nothing showed that she may move it.
 */
export const BeadPlace = (props: { readonly size: number }) => <span data-bead-place="" style={{ ...BEAD, ...over(props.size), boxSizing: "border-box", color: "var(--game-glow)", background: "var(--ink)", border: "2px dashed var(--game-glow)" }}><Glyph name="dazzled" size={Math.round(props.size * 0.86)} style={{ opacity: 0.55 }} /></span>;
/** While she holds it over no strike it is in her hand, and on the strike it left is a shade of it. */
const LEFT = `[data-light-left] [data-bead] { opacity: .3; }`;
/** How far from a strike a Dazzle may be let go and still lie on it, in units. */
const REACH = 70;
/**
 * How far before a finger the Dazzle rides, in CSS px: on the strike that finger is on, where it is seen. The strikes lie
 * less than a finger apart, and over the finger it lay on the one above.
 */
const BEFORE_FINGER = 42;

type Sea = { readonly water: RefObject<HTMLElement | null>; readonly turn: TurnView | null; readonly planning: boolean; readonly u: Measure; readonly ways: readonly LaneWay[]; /** A strike that comes down no way, by where its number stands. */ readonly rings: readonly (Pt & { readonly ref: StrikeRef })[]; readonly send: Send<Shape> };

/** The Dazzles on the hunter as her hand has them: what may be done at each strike, and the one she holds, to be drawn. */
export function useLights(sea: Sea): { readonly at: (ref: StrikeRef) => LightAt | null; readonly held: ReactNode } {
  const latest = useRef(sea);
  latest.current = sea;
  const orb = useRef<HTMLSpanElement>(null);
  const drop = useRef<(() => void) | null>(null);
  useEffect(() => () => drop.current?.(), []);

  const grab = (from: StrikeRef) => (e: ReactPointer<HTMLElement>): void => {
    if (e.button !== 0 || !e.isPrimary || latest.current.turn?.lights.may.length === 0) return;
    const touch = e.pointerType !== "mouse";
    const it: Touched = { kind: "control", id: CONTROL.light(from) };
    const start = { x: e.clientX, y: e.clientY };
    const lay = e.currentTarget;
    let moved = false;
    let over: ActionKey | null = null;
    const carry = (ev: PointerEvent): void => {
      const { water, turn, u, ways, rings } = latest.current;
      const q = onWater(water.current, ev, u);
      const p = { x: q.x - (touch ? BEFORE_FINGER / u.k : 0), y: q.y };
      if (orb.current !== null) Object.assign(orb.current.style, { opacity: "1", transform: placed(p, u.k) });
      const lights = turn?.lights ?? { lit: [], may: [] };
      const near = [...ways.map((w) => ({ ref: w.lane.ref, d: nearWay(w.way, p) })), ...rings.map((r) => ({ ref: r.ref, d: Math.hypot(r.x - q.x, r.y - q.y) }))]
        .filter((x) => x.d < REACH && (lights.may.includes(x.ref) || lights.lit.includes(x.ref)))
        .sort((a, b) => a.d - b.d)[0];
      over = near === undefined ? null : lightKey({ lights }, near.ref, from);
      live.hold(over === null ? null : { t: "key", key: over });
      lay.toggleAttribute("data-light-left", over === null);
    };
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId || (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < MOVED)) return;
      if (!moved) {
        tips.lifted(e.pointerId);
        sayTouch("lift", it);
      }
      moved = inHand = true;
      carry(ev);
    };
    const stop = (): void => {
      drop.current = null;
      kept();
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      if (moved) live.hold(null);
      if (orb.current !== null) orb.current.style.opacity = "0";
      lay.removeAttribute("data-light-left");
    };
    const up = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      if (moved) {
        carry(ev);
        swallowReleaseClick();
      }
      const key = moved ? over : null;
      stop();
      if (key !== null) latest.current.send({ kind: "act", key });
      else if (moved) sayTouch("back", it);
      inHand = false;
    };
    const lost = (): void => {
      stop();
      inHand = false;
      if (moved) sayTouch("back", it);
    };
    drop.current = stop;
    const kept = untilTakenAway({ pointerId: e.pointerId, held: () => moved, lost });
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
  };

  const { turn, planning, u } = sea;
  const size = Math.round((u.phone ? 74 : 46) * u.k);
  return {
    at: (ref) => {
      if (turn === null || !planning || turn.lights.may.length === 0) return null;
      if (turn.lights.lit.includes(ref)) return { t: "lies", grab: grab(ref) };
      const key = lightKey(turn, ref);
      return key === null ? null : { t: "comes", key };
    },
    held: turn === null || turn.lights.lit.length === 0 ? null : (
      <span ref={orb} data-region="light" aria-hidden="true" style={{ ...BEAD, position: "absolute", left: 0, top: 0, opacity: 0, pointerEvents: "none", zIndex: 9, width: size, height: size, boxShadow: "0 0 0 2px var(--ink), 0 0 22px 8px var(--game-lit)" }}>
        <style>{LEFT}</style>
        <Glyph name="dazzled" size={Math.round(size * 0.74)} />
      </span>
    ),
  };
}

/** The same in words, for whoever points at that number. */
export const aimSaid = (light: LightAt | null): string | null => (light === null ? null : light.t === "lies" ? "It is halved: drag the star to another strike." : "Press to halve this strike instead.");

/** A strike's number, for a hand that has a Dazzle to put: `reach` is how far round it a press still finds it, in px. */
export function Aimed(props: { readonly of: StrikeRef; readonly light: LightAt | null; readonly tip: TipProps; readonly reach: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const { of, light, tip, attrs } = props;
  const wide = light === null ? null : <span aria-hidden="true" style={{ position: "absolute", inset: -props.reach }} />;
  if (light?.t === "comes") return <Comes {...props} light={light} wide={wide} />;
  return (
    <span {...(light === null ? tip : besides(tip, { onPointerDown: light.grab }))} {...attrs} {...(light === null ? {} : { "data-control": CONTROL.light(of) })} style={{ position: "relative", display: "inline-flex", ...props.style, ...(light === null ? {} : { cursor: "grab", touchAction: "none" }) }}>
      {props.children}
      {wide}
    </span>
  );
}

function Comes(props: { readonly of: StrikeRef; readonly light: Extract<LightAt, { readonly t: "comes" }>; readonly tip: TipProps; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly wide: ReactNode; readonly children: ReactNode }) {
  const { key } = props.light;
  const mine = useRef(false);
  const show = (on: boolean): void => {
    if (on ? live.held() !== null : !mine.current) return;
    mine.current = on;
    live.hold(on ? { t: "key", key } : null);
  };
  useEffect(() => () => show(false), []);
  const tip = besides(props.tip, pointing(show));
  return (
    <ActionButton actionKey={key} tip={tip} onPressed={() => show(false)} attrs={{ ...props.attrs, "data-drop": DROP.light(props.of) }} style={{ display: "inline-flex", minWidth: 0, minHeight: 0, padding: 0, margin: 0, background: "transparent", border: "none", font: "inherit", color: "inherit", position: "relative", ...props.style, cursor: "pointer" }}>
      {props.children}
      {props.wide}
    </ActionButton>
  );
}
