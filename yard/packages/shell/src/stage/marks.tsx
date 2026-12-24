// Brackets round each figure a foe's intent names (StageScene.marked; ask last-train T6-train-stage: "brackets round a
// carriage an intent names"), drawn in the page over whichever stage draws the fight, its fallback and a game's own
// stage alike, at the figure's place in the scene: four corners round the box its feet and height give.

import type { StageScene } from "../game.ts";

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
        .map((f) => {
          const w = f.width ?? f.height * 0.62;
          const box = { x: f.feet.x - w / 2, y: f.feet.y - f.height, w, h: f.height };
          const arm = Math.round(f.height * ARM);
          const corner = (x: number, y: number, dx: number, dy: number) => `M${x + dx * arm} ${y}H${x}V${y + dy * arm}`;
          const d = [corner(0, 0, 1, 1), corner(box.w, 0, -1, 1), corner(0, box.h, 1, -1), corner(box.w, box.h, -1, -1)].join("");
          return (
            <svg key={f.id} data-marked-figure={f.id} aria-hidden="true" width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} overflow="visible" style={{ position: "absolute", left: box.x, top: box.y, pointerEvents: "none" }}>
              <path d={d} fill="none" stroke="var(--hot)" strokeWidth={STROKE} strokeLinecap="square" />
            </svg>
          );
        })}
    </div>
  );
}
