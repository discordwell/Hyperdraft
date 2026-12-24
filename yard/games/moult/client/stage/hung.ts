// What hangs on somebody on the stage and is a part of the page: it steps, leans and sinks with him, frame by frame (Theatre.tsx draws him).

import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Look } from "./company.ts";

/** The page's part that hangs there, on whom, and where the page has his feet as it was laid out: it turns and leans about them. */
export const hung: { on: { readonly el: HTMLElement; readonly who: FigureId } | null } = { on: null };

/** Where the Porter's back is in a pose, from where it is at rest: x and y (up) of his feet in heights of him, by his hooks in both pictures. */
const POSES: Readonly<Record<string, readonly [xx: number, xy: number, x: number, yx: number, yy: number, y: number]>> = {
  "foe/porter/nips": [1.015, -0.006, 0.016, 0.04, 1.038, -0.143],
  "foe/porter/sets": [0.816, -0.085, 0.065, 0.051, 0.764, -0.01],
};

/** As flat.ts stands a figure up, without the front that only it stretches. `places`: where each stands when nothing moves it. */
export function goesWith(looks: readonly Look[], places: readonly StageFigure[]): void {
  if (hung.on === null) return;
  const { el, who } = hung.on, l = looks.find((x) => x.who === who), place = places.find((p) => p.id === who);
  if (l === undefined || place === undefined) return;
  const s = l.s, n = (x: number): string => x.toFixed(4), pose = POSES[l.pic];
  const back = pose === undefined ? "" : ((h) => ` matrix(${n(pose[0])}, ${n(-pose[3])}, ${n(-pose[1])}, ${n(pose[4])}, ${n(pose[2] * h)}, ${n(-pose[5] * h)})`)(l.tall);
  el.style.transform = `translate(${n(l.x - place.feet.x + s.x * l.face * l.tall)}px, ${n(l.y - place.feet.y + (s.sink - s.y) * l.tall)}px) rotate(${n(s.rot * l.face)}rad) matrix(1, 0, ${n(-(s.lean + s.bend * 0.3) * l.face)}, 1, 0, 0) scale(${n(s.sx)}, ${n(s.sy + s.breath * 0.6)})${back}`;
}
