import { useMemo } from "react";
import { paintedWall } from "./world.ts";

/** How large the wall is painted for a tape that runs, how many of it are laid over one another, and how far apart, in its px: a lamp that goes by so fast is a streak. */
const SHARE = 1 / 3, STREAKS = 10, STREAK = 3;
/** Where the floor begins, down the picture, as the stage's camera sees it. */
const FLOOR = 0.65;

const painted = new Map<string, string>();
/** A place's wall over its floor, streaked along the way the tape runs, as a picture that is laid side by side. */
function streaked(place: string): string {
  const has = painted.get(place);
  if (has !== undefined) return has;
  const wall = paintedWall(place, "none", SHARE);
  const canvas = document.createElement("canvas");
  const { width, height } = Object.assign(canvas, { width: wall.width, height: wall.height });
  const paint = canvas.getContext("2d")!, line = Math.round(height * FLOOR);
  for (let i = 0; i < STREAKS; i++) {
    paint.globalAlpha = 1 / (i + 1);
    for (const lap of [-width, 0, width]) paint.drawImage(wall, lap + (i - STREAKS / 2) * STREAK, 0);
  }
  paint.globalAlpha = 1;
  paint.save();
  paint.beginPath();
  paint.rect(0, line, width, height - line);
  paint.clip();
  paint.translate(0, 2 * line);
  paint.scale(1, -1);
  paint.drawImage(canvas, 0, 0);
  paint.restore();
  const shade = paint.createLinearGradient(0, line, 0, height);
  shade.addColorStop(0, "#04091466");
  shade.addColorStop(1, "#040914d0");
  paint.fillStyle = shade;
  paint.fillRect(0, line, width, height - line);
  // The stage has lights of its own over this wall; here the wall is all there is.
  paint.globalCompositeOperation = "lighter";
  paint.globalAlpha = 0.7;
  paint.drawImage(canvas, 0, 0);
  const url = canvas.toDataURL("image/jpeg", 0.85);
  painted.set(place, url);
  return url;
}

/** The hall of a place as the tape runs through it (rewind.tsx), as long as it is told. */
export function TapeGround(props: { readonly place: string; readonly w: number; readonly h: number }) {
  const url = useMemo(() => streaked(props.place), [props.place]);
  return <div style={{ width: props.w, height: props.h, background: `url(${url}) 0 0 / auto 100% repeat-x` }} />;
}
