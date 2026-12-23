// The box a figure of the scene stands in, by its feet, its height and, for one much longer than tall, its width.

import type { FigureId, Rect, StageFigure, StageScene } from "../game.ts";

/** In design px inside the stage's rect. */
export function boxOf(f: Pick<StageFigure, "feet" | "height" | "width">): Rect {
  const w = f.width ?? f.height * 0.62;
  return { x: f.feet.x - w / 2, y: f.feet.y - f.height, w, h: f.height };
}

/** Where a figure stands on the page, in design px; null where no stage is seen or it stands none by that id. */
export function figureAt(scene: StageScene | null, who: FigureId): Rect | null {
  const f = scene === null || scene.hidden === true ? undefined : scene.figures.find((x) => x.id === who);
  if (scene === null || f === undefined) return null;
  const b = boxOf(f);
  return { ...b, x: scene.rect.x + b.x, y: scene.rect.y + b.y };
}
