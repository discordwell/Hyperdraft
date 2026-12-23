// Brackets round each figure a foe's intent names (StageScene.marked; ask last-train T6-train-stage: "brackets round a
// carriage an intent names"), drawn in the page over whichever stage draws the fight, its fallback and a game's own
// stage alike, at the figure's place in the scene: four corners round the box its feet and height give, once it stands there.

import type { StageFigure, StageScene } from "../game.ts";
import { arrivedStyle, useArrived } from "../ui/presence.ts";
import { boxOf } from "./figure-box.ts";

/** A bracket's arm, as a share of the figure's height, and its stroke in design px. */
const ARM = 0.16;
const STROKE = 3;

export function StageMarks(props: { readonly scene: StageScene }) {
  const marked = props.scene.marked ?? [];
  if (marked.length === 0) return null;
  const { rect } = props.scene;
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, pointerEvents: "none" }}>
      {props.scene.figures
        .filter((f) => marked.includes(f.id))
        .map((f) => (
          <Brackets key={f.id} f={f} />
        ))}
    </div>
  );
}

/** Regression (a player's look, 2026-12-23): while the train still rolled in, they stood round the place a carriage was yet to come to, over the tender. */
function Brackets({ f }: { readonly f: StageFigure }) {
  const box = boxOf(f);
  const arm = Math.round(f.height * ARM);
  const corner = (x: number, y: number, dx: number, dy: number) => `M${x + dx * arm} ${y}H${x}V${y + dy * arm}`;
  const d = [corner(0, 0, 1, 1), corner(box.w, 0, -1, 1), corner(0, box.h, 1, -1), corner(box.w, box.h, -1, -1)].join("");
  return (
    <svg data-marked-figure={f.id} aria-hidden="true" width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} overflow="visible" style={{ position: "absolute", left: box.x, top: box.y, pointerEvents: "none", ...arrivedStyle(useArrived(f.id)) }}>
      <path d={d} fill="none" stroke="var(--hot)" strokeWidth={STROKE} strokeLinecap="square" />
    </svg>
  );
}
