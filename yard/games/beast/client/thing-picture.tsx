// One of the things as a page shows it, small and standing still. By itself, so that what stands on every page (finder.tsx)
// can show one without bringing the past videos and the book along.

import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { look } from "./art.tsx";
import { pictureOr } from "./skin/outline.ts";
import { dressedAs } from "./skin/prisoners.ts";
import { stills } from "./skin/site.tsx";

/**
 * A thing's picture: the 3D figure its fight draws (cinema/still.ts), its outline until that is here (skin/outline.ts).
 * Regression (seen on the pages, 2026-12-22): the Site's book showed a plain shape with two eyes for every thing but the
 * few with a painted picture.
 */
export function ThingPicture(props: { readonly enemy: string; readonly size: number; /** Which of several of its kind that look different (skin/prisoners.ts), from 0. */ readonly who?: number }) {
  const figure = look.figureArt(props.enemy);
  const still = useStill(stills, dressedAs(figure, props.who ?? 0));
  return <img alt="" draggable={false} {...(typeof still === "object" ? { "data-still": figure } : { "data-outline": figure })} src={pictureOr(still, figure)} style={{ width: props.size, height: props.size, flex: "none", display: "block", objectFit: "contain" }} />;
}
