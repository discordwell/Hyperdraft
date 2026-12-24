// The room as a place for a card that names nobody: a dashed frame round the stage in the red of what is played on
// somebody, a second one inside it where the play fells one of them, whole once the card is over it. It is broken wherever
// something stands that one reads. Regression (played on a desk, 2026-12-24): it ran through the men's signs and boxes,
// and the word at its top lay on them.

import { useLayoutEffect, useState } from "react";
import type { Rect } from "../shared/layout/screens.ts";
import { SIGNS } from "../run/hub/note-place.ts";
import { drawnAt } from "./LineBubble.tsx";
import type { EncounterModel } from "./model.ts";

/** One straight piece of the frame. */
export type Run = { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number };

/** What stays clear on every side of a thing one reads, and the shortest piece still drawn between two of them, at u = 1. */
const CLEAR = 9;
const SHORT = 44;

/** What is left of a frame's four sides beside `boxes`. */
export function runsOf(frame: Rect, boxes: readonly Rect[], u: number): Run[] {
  const clear = CLEAR * u, right = frame.x + frame.w, foot = frame.y + frame.h;
  /** The pieces of one side, which runs from `a` to `b` at `at`, with `along` and `across` saying where a box lies to it. */
  const side = (a: number, b: number, at: number, along: (r: Rect) => readonly [number, number], across: (r: Rect) => readonly [number, number]): [number, number][] => {
    const out: [number, number][] = [];
    let from = a;
    const cuts = boxes.filter((r) => across(r)[0] - clear < at && across(r)[1] + clear > at).map((r) => [along(r)[0] - clear, along(r)[1] + clear] as const).sort((x, y) => x[0] - y[0]);
    for (const [x, y] of [...cuts, [b, b] as const]) {
      if (Math.min(x, b) - from >= SHORT * u) out.push([from, Math.min(x, b)]);
      from = Math.max(from, y);
    }
    return out;
  };
  const xs = (r: Rect) => [r.x, r.x + r.w] as const, ys = (r: Rect) => [r.y, r.y + r.h] as const;
  return [
    ...[frame.y, foot].flatMap((y) => side(frame.x, right, y, xs, ys).map(([x1, x2]) => ({ x1, y1: y, x2, y2: y }))),
    ...[frame.x, right].flatMap((x) => side(frame.y, foot, x, ys, xs).map(([y1, y2]) => ({ x1: x, y1, x2: x, y2 }))),
  ];
}

/** What one reads on the stage: every sign, box and bar on it, and what hangs into it from its edges. */
const READ = "[data-enemy-uid], [data-lying-uid], [data-region=player-plate], [data-region=his-health], [data-band], [data-band] .enc-tab, [data-region=in-play] > *, [data-region=says], [data-region=rule-sign], [data-region=pays], [data-region=favors] > *, [data-face-up] > *";
const readable = (): Rect[] => [...drawnAt(SIGNS, true), ...drawnAt(READ)].map((r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) })).filter((r) => r.w > 0 && r.h > 0);

export function RoomFrame(props: { readonly m: EncounterModel; /** The card is over it. */ readonly hot: boolean; readonly strong: boolean }) {
  const { u, stage, backdrop } = props.m.layout;
  const [boxes, setBoxes] = useState<readonly Rect[]>([]);
  useLayoutEffect(() => {
    const now = readable();
    if (JSON.stringify(now) !== JSON.stringify(boxes)) setBoxes(now);
  });
  const frame = (inset: number): Rect => ({ x: stage.x + inset, y: stage.y + inset, w: stage.w - 2 * inset, h: stage.h - 2 * inset });
  const dash = props.hot ? undefined : `${14 * u} ${10 * u}`;
  const lines = (inset: number, stroke: string, width: number, dashed: string | undefined) => runsOf(frame(inset), boxes, u).map((r) => <line key={`${inset}${stroke}${r.x1},${r.y1},${r.x2}`} data-room-run="true" {...r} style={{ stroke, strokeWidth: width * u, strokeDasharray: dashed, strokeLinecap: dashed === undefined ? "square" : "butt" }} />);
  return (
    <div className="enc-room" data-zone="play" data-hot={props.hot ? "true" : undefined} data-strong={props.strong ? "true" : undefined}>
      <svg aria-hidden="true" width={backdrop.w} height={backdrop.h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {lines(10, "var(--aim-halo)", 9, dash)}
        {lines(10, "var(--aim-ring)", 5, dash)}
        {props.strong && lines(21, "var(--aim-halo)", 7, undefined)}
        {props.strong && lines(21, "var(--aim-ring)", 4, undefined)}
      </svg>
    </div>
  );
}
