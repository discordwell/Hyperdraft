// The small + of a card that is fixed.
//
// 2026-12-24, the owner, for every game: "cards should show if they have an upgrade or not. Little + next to the card
// title!" An exact wish: it stays through later changes. So wherever a card stands or is spoken of, a fixed one bears it:
//   its name in a sentence, a tooltip or a label: core's `cardLabel`, or `faceTitle` for a face the shell draws;
//   its name on a card: the shell's own frame, outside the part of the title that shrinks;
//   its name in a phone's one row of Styles in play, which cuts it at its end: `CutPlus`, behind what is left of it;
//   its picture with no name on it: `CardPicture`, the + in the corner where its title would end.
// Nothing else reads a card's bare name or its bare picture (test/card-plus.test.tsx draws every page with a deck of
// fixed cards and looks for one).

import type { CSSProperties } from "react";
import { useLayoutEffect } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { look } from "./art.tsx";

/** A face's name as it is said (`faceOf` in table.tsx leaves the last + of it to the frame that draws it). */
export const faceTitle = (f: Pick<CardFace, "title" | "upgraded">): string => `${f.title}${f.upgraded ? "+" : ""}`;

/** A card where only its picture stands. */
export type SmallCard = { readonly art: string; readonly fixed: boolean };

/** The picture of a card of hers, or null where none is painted. */
export function smallCard(c: Pick<CardFaceView, "card" | "tierMark"> | undefined): SmallCard | null {
  const art = c === undefined ? null : look.cardArt(c.card as string);
  return art === null ? null : { art, fixed: c!.tierMark.plus > 0 };
}

/** The + by itself, on the black a card's name stands on, over a picture `h` px high whose box is its own frame of reference. */
export function PicturePlus(props: { readonly h: number; readonly style?: CSSProperties }) {
  const px = Math.max(11, Math.min(20, Math.round(props.h * 0.38)));
  return (
    <svg data-plus="true" aria-hidden="true" width={px} height={px} viewBox="0 0 12 12" style={{ position: "absolute", right: 0, top: 0, display: "block", ...props.style }}>
      <path d="M0 0H12V12H3.5A3.5 3.5 0 0 1 0 8.5Z" fill="var(--ink)" />
      <path d="M6 2.3V9.7M2.3 6H9.7" stroke="var(--paper)" strokeWidth={2.3} />
    </svg>
  );
}

/** The narrowest picture that is a card one can tell, and bears its +: on a phone the deck's sign has three of 9 px, and a + would be all there is of them. */
const TOLD = 16;
/** A card's picture alone, `w` by `h` px, filling the positioned box it is put in; `plus`: where its + lies, if not in the corner. */
export function CardPicture(props: { readonly of: SmallCard; readonly w: number; readonly h: number; readonly plus?: CSSProperties }) {
  return (
    <>
      <Art artKey={props.of.art} w={props.w} h={props.h} fit="cover" />
      {props.of.fixed && props.w >= TOLD && <PicturePlus h={props.h} {...(props.plus === undefined ? {} : { style: props.plus })} />}
    </>
  );
}

/**
 * The + of the Styles in play whose names a phone's row cuts short. The shell's plaque (ui/InPlay.tsx) writes the + at the
 * end of the name, inside the part that is cut; here it comes again behind what is left. `on`: what the row shows and how
 * wide it is, for it is measured anew when that changes.
 */
export function CutPlus(props: { readonly on: string }) {
  useLayoutEffect(() => {
    for (const plaque of document.querySelectorAll<HTMLElement>("[data-in-play]")) {
      const name = plaque.querySelector<HTMLElement>(".display > span"), words = name?.firstChild, at = words?.textContent?.indexOf("+") ?? -1;
      plaque.removeAttribute("data-cut-plus");
      name?.style.removeProperty("max-width");
      if (name == null || words == null || at < 0) continue;
      const plus = document.createRange();
      plus.setStart(words, at);
      plus.setEnd(words, at + 1);
      const its = plus.getBoundingClientRect(), whole = name.getBoundingClientRect();
      if (its.right <= whole.right + 0.5) continue;
      plaque.setAttribute("data-cut-plus", "");
      // Not a sliver of the one that is cut before the one that stands.
      name.style.maxWidth = `${its.left - whole.left}px`;
    }
  }, [props.on]);
  return <style>{'[data-cut-plus] > .display { gap: 2px !important; } [data-cut-plus] > .display::after { content: "+"; flex: none; }'}</style>;
}
