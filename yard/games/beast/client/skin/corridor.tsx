import { useLayoutEffect, useRef } from "react";
import { keepPainted } from "../../../../packages/shell/src/stage/graphics.ts";
import { paintedWall } from "./world.ts";

/** How large the wall is painted for a picture that is dimmed and out of focus: a third of the stage's. */
const SHARE = 1 / 3;
/** Where the floor begins, down the picture, as the stage's camera sees it. */
const FLOOR = 0.65;

/** The place's wall over a floor that shines a little of it back, filling the box from its middle. */
export function Corridor(props: { readonly place: string; readonly w: number; readonly h: number }) {
  const el = useRef<HTMLCanvasElement>(null);
  const { place } = props;
  useLayoutEffect(() => {
    if (el.current === null) return;
    return keepPainted(el.current, (paint) => {
      // No sign over its door: a page's words stand there.
      const wall = paintedWall(place, "none", SHARE);
      const { width, height } = paint.canvas;
      const line = Math.round(height * FLOOR);
      paint.drawImage(wall, 0, 0);
      paint.save();
      paint.beginPath();
      paint.rect(0, line, width, height - line);
      paint.clip();
      paint.translate(0, 2 * line);
      paint.scale(1, -1);
      paint.drawImage(wall, 0, 0);
      paint.restore();
      const shade = paint.createLinearGradient(0, line, 0, height);
      shade.addColorStop(0, "#04091499");
      shade.addColorStop(1, "#040914f2");
      paint.fillStyle = shade;
      paint.fillRect(0, line, width, height - line);
      // Its lamps up: the fight's stage has lights of its own over this wall, and here the wall is all there is. For this
      // one drawing: the next place painted here lay over the last one's light, burnt out (seen between acts, 2026-12-23).
      paint.save();
      paint.globalCompositeOperation = "lighter";
      paint.drawImage(paint.canvas, 0, 0);
      paint.restore();
    });
  }, [place]);
  return <canvas ref={el} width={3840 * SHARE} height={1080 * SHARE} aria-hidden="true" style={{ display: "block", width: props.w, height: props.h, objectFit: "cover" }} />;
}
