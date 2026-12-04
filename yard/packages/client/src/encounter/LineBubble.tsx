// A line of story over the one who says it (rule 175; ui-v2 D16; encounter
// v2 2.6): the case's opening line, or the line of a beat as it opens, in
// italic serif on paper, at most 12 words (lint 20). It is never a turn: it
// shows until the next action, play goes on under it, and the log keeps it.
// Its tail points at the speaker's head: Augie, a bystander, an enemy on the
// board or one still waiting; a voice with no figure speaks from the picture's
// left edge. Where intent chips stand over the speaker's head, the bubble
// stands beside the head on Augie's side instead, so it covers no chip.

import type { StageView } from "@yard/core";
import { useLayoutEffect, useRef, useState } from "react";
import { useSnap } from "../shared/app/context.tsx";
import { CHIP_H } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";

type Line = NonNullable<StageView["line"]>;

/** The widest a bubble is at u = 1, and the gap over the head. */
const MAX_W = 330;
const GAP = 10;

/** Where the speaker's head is: x, the top of the head and the speaker's height, or null for a voice with no figure in the picture. */
export function speakerHead(m: EncounterModel, line: Line): { readonly x: number; readonly top: number; readonly h: number } | null {
  const l = m.layout;
  const w = line.who;
  if (w.by === "augie") return { x: l.augie.feet.x, top: l.augie.feet.y - l.augie.height, h: l.augie.height };
  if (w.by === "person") {
    const p = m.extras.find((e) => e.kind === "person" && e.id === w.person);
    return p === undefined ? null : { x: p.feet.x, top: p.box.y, h: p.box.h };
  }
  const i = m.pv.enemies.findIndex((e) => m.kindOf(e.uid) === w.enemy);
  if (i >= 0) return { x: l.enemyFeet[i]!.x, top: l.floor - l.enemyHeights[i]!, h: l.enemyHeights[i]! };
  const waiting = m.extras.find((e) => e.kind === "waiting" && e.id === w.enemy);
  return waiting === undefined ? null : { x: waiting.feet.x, top: waiting.box.y, h: waiting.box.h };
}

const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Where a bubble `w` by `h` stands: its corner, which side its tail is on, and where along that side the tail is. */
export type BubblePlace = { readonly x: number; readonly y: number; readonly tail: "down" | "right" | "none"; readonly tailX: number; readonly tailY: number };

/**
 * Over the speaker's head, under the case band, centred on the head unless that covers a chip or a face; then slid
 * along or lifted so it does not, its tail still over the head; else beside the head on Augie's side, level with the
 * face; else wherever it covers least. A voice with no figure speaks from the left edge.
 */
export function bubblePlace(m: EncounterModel, line: Line, w: number, h: number, sceneChips: boolean): BubblePlace {
  const l = m.layout;
  const u = l.u;
  const head = speakerHead(m, line);
  const floor = l.band.y + l.band.h + 6 * u;
  if (head === null) return { x: 12 * u, y: floor, tail: "none", tailX: 0, tailY: 0 };
  // What it keeps clear of: every enemy's chips, the Scene's when it shows any, and every face.
  const face = (x: number, top: number, fh: number): Rect => ({ x: x - 0.16 * fh, y: top, w: 0.32 * fh, h: 0.2 * fh });
  const speaker = line.who.by === "person" ? line.who.person : line.who.by === "enemy" ? line.who.enemy : "augie";
  const keep: Rect[] = [
    ...l.chips.map((c) => ({ x: c.over - CHIP_HALF * u, y: c.foot - CHIP_H * u, w: 2 * CHIP_HALF * u, h: CHIP_H * u })),
    ...(sceneChips ? [l.scene] : []),
    ...(speaker === "augie" ? [] : [face(l.augie.feet.x, l.augie.feet.y - l.augie.height, l.augie.height)]),
    ...m.pv.enemies.flatMap((e, i) => (m.kindOf(e.uid) === speaker ? [] : [face(l.enemyFeet[i]!.x, l.floor - l.enemyHeights[i]!, l.enemyHeights[i]!)])),
    ...m.extras.filter((e) => e.id !== speaker).map((e) => face(e.feet.x, e.box.y, e.box.h)),
    // The speaker's own face too: where the band leaves no room over the head, the bubble goes beside it.
    { x: head.x - 0.1 * head.h, y: head.top, w: 0.2 * head.h, h: 0.15 * head.h },
  ];
  const clampX = (x: number) => Math.max(8, Math.min(l.backdrop.w - 8 - w, x));
  const covered = (r: Rect) => keep.reduce((a, c) => a + (overlaps(r, c) ? Math.min(r.x + r.w, c.x + c.w) - Math.max(r.x, c.x) : 0), 0);
  // Over the head: centred, else slid along past whatever it would cover, its tail still over the head; and when
  // something taller stands beside the speaker (Augie beside Bridget, who stands upstage), lifted over it too.
  const y0 = Math.max(floor, head.top - GAP * u - h);
  const ys = [y0, ...keep.map((c) => c.y - 4 * u - h)].filter((y) => y >= floor && y <= y0).sort((a, b) => b - a);
  const centred = clampX(head.x - w / 2);
  const xs = [centred, ...keep.flatMap((c) => [clampX(c.x - 6 * u - w), clampX(c.x + c.w + 6 * u)])]
    .filter((x) => x <= head.x - TAIL && x + w >= head.x + TAIL)
    .sort((a, b) => Math.abs(a - centred) - Math.abs(b - centred));
  const over = ys.flatMap((y) => xs.map((x): BubblePlace => ({ x, y, tail: "down", tailX: head.x - x, tailY: h })));
  // Beside the head on Augie's side: level with the face, else a little higher, else lower down the body; its tail at
  // the face.
  const face0 = head.top + 0.1 * head.h;
  const bx = Math.max(8, head.x - 0.12 * l.figureH - w);
  const beside = [0, -0.05, -0.1, -0.15, 0.1, 0.2, 0.3]
    .map((k) => face0 - h / 2 + k * l.figureH)
    .filter((y) => y >= floor)
    .map((y): BubblePlace => ({ x: bx, y, tail: "right", tailX: w, tailY: Math.max(12 * u, Math.min(h - 12 * u, face0 - y)) }));
  const all = [...over, ...beside];
  const clear = all.find((p) => covered({ x: p.x, y: p.y, w, h }) === 0);
  return clear ?? all.reduce((best, p) => (covered({ x: p.x, y: p.y, w, h }) < covered({ x: best.x, y: best.y, w, h }) ? p : best));
}

/** A chip row's half width at u = 1, as the bubble keeps clear of it, and how far the tail stays from the bubble's ends. */
const CHIP_HALF = 58;
const TAIL = 18;

export function LineBubble(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const { m } = props;
  const line = snap.stage !== null ? snap.stage.line : m.enc.stage.line;
  const el = useRef<HTMLDivElement>(null);
  const u = m.layout.u;
  const key = `${line?.says ?? ""}@${u}`;
  const [size, setSize] = useState<{ readonly key: string; readonly w: number; readonly h: number } | null>(null);
  useLayoutEffect(() => {
    const e = el.current;
    if (e === null) return;
    if (size === null || size.key !== key || Math.abs(size.w - e.offsetWidth) > 0.5 || Math.abs(size.h - e.offsetHeight) > 0.5) setSize({ key, w: e.offsetWidth, h: e.offsetHeight });
  });
  if (line === null) return null;
  const measured = size !== null && size.key === key;
  const scene = snap.intents.has("scene") ? snap.intents.get("scene")! : m.enc.scene.intent;
  const p = bubblePlace(m, line, measured ? size.w : MAX_W * u, measured ? size.h : 64 * u, scene !== null);
  return (
    <div
      ref={el}
      data-line="true"
      data-words="line"
      data-speaker={line.who.by === "augie" ? "augie" : line.who.by === "person" ? line.who.person : line.who.enemy}
      className={`enc-say enc-say-${p.tail}`}
      role="note"
      aria-label={`${line.name}: ${line.says}`}
      style={{ position: "absolute", left: p.x, top: p.y, width: "max-content", maxWidth: Math.min(MAX_W * u, m.layout.backdrop.w - 16), fontSize: 18 * u, zIndex: "var(--z-live)", pointerEvents: "none", visibility: measured ? "visible" : "hidden" }}
    >
      {line.says}
      {p.tail !== "none" && <span className="enc-say-tail" aria-hidden="true" style={p.tail === "down" ? { left: p.tailX } : { marginLeft: 0, top: p.tailY, marginTop: "-0.4em" }} />}
    </div>
  );
}
