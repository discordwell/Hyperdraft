// A card with its picture (skin/stills.ts draws it): the shell's card, asking for the picture as it is first shown and
// drawn again when it is there. Until then, and for good where the page draws no 3D, it wears its sign.

import type { ComponentProps } from "react";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { Card as Plain } from "../../../packages/shell/src/ui/card/Card.tsx";
import { keyOf } from "./skin/acts.ts";
import { drawnPicture, pictureOf } from "./skin/pictures.ts";
import { shots } from "./skin/site.tsx";

/** The name of a card's picture in the art table once it is drawn, for a face; null until then. */
export const cardPicture = (card: string): string | null => (drawnPicture(pictureOf(card)) === null ? null : pictureOf(card));

// The window's one row is as tall as the window, so a low one (a card with many words) shows the picture's middle,
// where his face is, and not its top. Regression (seen on the pages, 2026-12-22): it showed the top of his head.
const CSS = '.card-window:has(> img[data-art^="act/"]) { grid-template-rows: 100%; } .card-window > img[data-art^="act/"] { object-position: 50% 38%; }';
if (typeof document !== "undefined") document.head.appendChild(Object.assign(document.createElement("style"), { id: "beast-pictured", textContent: CSS }));

/** The narrowest card with a picture (px): the phone's shop stands seven in a row, and their words leave no window for one. */
const LEAST_W = 90;

export function Card(props: ComponentProps<typeof Plain>) {
  const { face, w } = props;
  const id = w < LEAST_W || props.faceDown === true ? undefined : face.id;
  useStill(shots, id === undefined ? null : keyOf(id));
  return <Plain {...props} face={{ ...face, art: id === undefined ? null : cardPicture(id) }} />;
}
