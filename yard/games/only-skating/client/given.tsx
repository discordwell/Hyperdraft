// What the gods whose blessings she holds have made of her, over a picture of the story she is in. The bible has it once
// (story.ts `gods[].change`): a god's change is on her body in every picture for as long as she holds one of its blessings.
// The fights draw it on her figure (`heroArt`); a picture is painted once for every run, so each god's change lies over it as
// a clear picture of the same size, `given.<the picture>.<the god>.webp`, and only those of this run are laid on.
// Regression (somebody new to it, 2026-12-27): marked in every fight and on YOU WON, she was unmarked on each page of the
// story between them, the one before YOU WON included. What the pose hides has no file; a4-free is painted with all four.

import type { Kind } from "./shape.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { art, sceneMiddle } from "./art.tsx";

/** The pictures that lie over `picture`, by their art keys, for the gods she pays (table.tsx `godsHeld`). */
export const givenOver = (picture: string | null, gods: readonly Kind[]): readonly string[] =>
  picture === null ? [] : gods.map((god) => `given/${picture.replace("/", "-")}/${god}`).filter((key) => art.picture(key) !== null);

/** Them, laid as the picture itself is: `w` by `h`, cut (`cover`) or filled as it is. */
export function Given(props: { readonly picture: string | null; readonly gods: readonly Kind[]; readonly w: number; readonly h: number; readonly fit?: "cover" | "fill" }) {
  const { picture, w, h, fit = "cover" } = props;
  if (picture === null) return null;
  const at = sceneMiddle(picture).map((share) => `${share * 100}%`).join(" ");
  return givenOver(picture, props.gods).map((key) => (
    <span key={key} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <Art artKey={key} w={w} h={h} fit={fit} style={{ objectPosition: at }} />
    </span>
  ));
}
