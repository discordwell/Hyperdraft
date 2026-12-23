// The chart's strokes (sheet/Sheet.tsx): a line of points, a way's three layers, the player's pencil.

import type { ReactNode } from "react";
import { Fragment, memo } from "react";
import type { Pt, Way } from "./layout.ts";
import { numbers } from "./layout.ts";
import { INK } from "../skin.tsx";
import type { LandInks } from "./skin.ts";

/** An ink's red, green and blue, 0 to 255. */
const parts = (h: string): readonly number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** One ink taken `t` of the way to another. */
export const mix = (a: string, b: string, t: number): string => `#${parts(a).map((x, i) => Math.round(x + (parts(b)[i]! - x) * t).toString(16).padStart(2, "0")).join("")}`;
/** How light an ink is, 0 to 1. */
export const light = (h: string): number => {
  const [r, g, b] = parts(h);
  return (0.3 * r! + 0.59 * g! + 0.11 * b!) / 255;
};

export const n1 = (x: number): number => Math.round(x * 10) / 10;
export const n2 = (x: number): number => Math.round(x * 100) / 100;

/** A line of points as a path's data. */
export const pathOf = (pts: readonly Pt[]): string => `M${pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L")}`;

/** The same line `off` px to its side. */
const beside = (pts: readonly Pt[], off: number): readonly Pt[] =>
  pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(pts.length - 1, i + 1)]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - ((b[1] - a[1]) / l) * off, p[1] + ((b[0] - a[0]) / l) * off];
  });

export function Line(props: { readonly pts: readonly Pt[]; readonly ink: string; readonly w: number; readonly dash?: string; readonly round?: boolean; readonly path?: string }) {
  return <path d={pathOf(props.pts)} fill="none" stroke={props.ink} strokeWidth={n1(props.w)} strokeLinejoin="round" strokeDasharray={props.dash} strokeLinecap={props.round === true ? "round" : undefined} data-path={props.path} />;
}

export type Layer = "bed" | "ties" | "rails";
/** traced: a way lit back to her from the stop pointed at. */
export type TrackState = Way["state"] | "traced";

/**
 * One layer of a way, drawn layer by layer over the whole sheet so that rails run through a switch as they do. ahead:
 * rails on sleepers. open: rails on a lit road. taken: a dark road with the rails worn into it. shut: the rails are
 * lifted and only the sleepers lie there.
 */
export const Track = memo(function Track(props: { readonly pts: readonly Pt[]; readonly state: TrackState; readonly u: number; readonly land: LandInks; readonly layer: Layer; readonly path?: string }): ReactNode {
  const { pts, state, u, land, layer } = props;
  if (layer === "bed") {
    if (state === "taken") return <Line pts={pts} ink={INK.plumDeep} w={19 * u} />;
    if (state === "ahead") return <Line pts={pts} ink={land.mark} w={19 * u} />;
    if (state !== "open") return null;
    return (
      <>
        <Line pts={pts} ink={INK.plum} w={25 * u} round />
        <Line pts={pts} ink={INK.lemon} w={20 * u} round />
      </>
    );
  }
  if (layer === "ties") {
    const [ink, w] = {
      shut: [mix(land.ground[2]!, land.mark, 0.62), 12] as const,
      taken: [INK.plumLight, 13] as const,
      open: [mix(INK.lemon, INK.plum, 0.45), 15] as const,
      traced: [INK.plumLight, 15] as const,
      ahead: [mix(INK.boneDim, land.mark, 0.35), 16] as const,
    }[state];
    return <Line pts={pts} ink={ink} w={w * u} dash={`${n1(3.4 * u)} ${n1(6.2 * u)}`} {...(props.path === undefined ? {} : { path: props.path })} />;
  }
  if (state === "shut") return null;
  const ink = state === "taken" ? INK.steel : state === "ahead" ? INK.bone : INK.plum;
  const w = Math.max(1.25, 2.1 * u);
  return (
    <>
      <Line pts={beside(pts, 4.8 * u)} ink={ink} w={w} />
      <Line pts={beside(pts, -4.8 * u)} ink={ink} w={w} />
    </>
  );
});

/** The player's pencil: a white line drawn by hand along the way, twice over, and never quite on it; broken where the way is not settled yet (`guess`). */
export function Pencil(props: { readonly pts: readonly Pt[]; readonly u: number; readonly seed: number; readonly guess: boolean }) {
  const { pts, u } = props;
  const r = numbers(props.seed);
  const a = r() * 9;
  const b = r() * 9;
  let s = 0;
  const hand = (k: number, amp: number): readonly Pt[] =>
    pts.map((p, i) => {
      if (i > 0) s += Math.hypot(p[0] - pts[i - 1]![0], p[1] - pts[i - 1]![1]);
      const t = s / (26 * u) + k;
      return [p[0] + Math.cos(t * 0.9 + b) * amp * u, p[1] + (Math.sin(t + a) + 0.6 * Math.sin(t * 2.3 + b)) * amp * u];
    });
  const one = hand(0, 1.6);
  if (props.guess) {
    const dash = `${n1(9 * u)} ${n1(21 * u)}`;
    return (
      <>
        <Line pts={one} ink={INK.plum} w={13 * u} dash={dash} round />
        <Line pts={one} ink={INK.white} w={8.5 * u} dash={dash} round />
      </>
    );
  }
  const two = hand(4, 2.6);
  return (
    <Fragment>
      <Line pts={one} ink={INK.plum} w={14 * u} round />
      <Line pts={two} ink={INK.plum} w={11.5 * u} round />
      <Line pts={one} ink={INK.white} w={10 * u} round />
      <Line pts={two} ink={INK.white} w={7.5 * u} round />
    </Fragment>
  );
}

/** A ring drawn by hand round a stop marked, a little more than once about; `wide` and `tall`: of a larger thing than a stop, how many times as wide and as tall. */
export function Ring(props: { readonly u: number; readonly seed: number; readonly wide?: number; readonly tall?: number }) {
  const { u, wide = 1, tall = 1 } = props;
  const r = numbers(props.seed);
  const from = -2.2 + r() * 0.5;
  const pts = Array.from({ length: 61 }, (_, i): Pt => {
    const t = i / 60;
    const a = from + t * 7.1;
    const k = 1.06 - 0.1 * t + 0.02 * Math.sin(a * 2 + r() * 0.1);
    return [Math.cos(a) * 50 * u * k * wide, -29 * u + Math.sin(a) * 47 * u * k * tall];
  });
  return (
    <g data-ring="">
      <Line pts={pts} ink={INK.plum} w={7.6 * u} round />
      <Line pts={pts} ink={INK.white} w={4.4 * u} round />
    </g>
  );
}
