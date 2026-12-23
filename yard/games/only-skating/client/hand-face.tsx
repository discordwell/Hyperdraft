// A card in the desk's hand. It is read without being pointed at, so its words are as large as their room holds, and that
// is the same on every card of the hand: its name, its cost and its points stand at one height along the row whatever else
// it says (stickers.ts `oneLine`). Its picture has what is over them.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardProps } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { scuffed } from "./scuffed.tsx";
import type { OneLine } from "./stickers.ts";
import { askew, lineFor, oneLine, tallBy } from "./stickers.ts";
import { HAND_TALLEST, SLOT_MOST } from "./table.tsx";

/** How much larger than the shell's face lays them out her words are drawn (stickers.ts `--words-grow`): its largest, 16 px, is 20 here. */
const GROWN = 1.25;
/** No card is read at under this without the pointer on it (sheet: `data-small-words`). */
const READ = 16;
/** Where the names of a hand of cards `w` wide lie: the narrower they stand the smaller the longest rules are, for the sake of their pictures. */
export const handLine = (w: number): OneLine => lineFor(w, 14.5 - (1.5 * (SLOT_MOST.w - Math.min(w, SLOT_MOST.w))) / 66, 33);
/** How far a sticker's face stands inside its edge, over its picture and under its words together, as a share of its width (stickers.ts `FACE`). */
export const EDGES = 0.04;
/** How high the picture of a card of that cost is over its name. */
export const pictureOf = (w: number, h: number, cost: CardProps["face"]["cost"]): number => standsAt(h, cost) - EDGES * w - handLine(w).strip - handLine(w).words;
/** A card leans in the hand by this share of what a sticker leans elsewhere: its two ends stay within a pixel of the row's line. */
const LEANS = 0.4;

/**
 * How high a card of that cost stands in a place `h` high. `up`: it is looked at, and grows from its foot, so a dear one is
 * no taller there than the rest: grown, it would stand behind the landing signs (line.tsx `landRect`).
 */
export const standsAt = (h: number, cost: CardProps["face"]["cost"], up = false): number => Math.min(up ? h : HAND_TALLEST, Math.round(h * tallBy(cost)));

/** Where its top is in that place: it stands on the place's foot. */
export const cardTop = (h: number, cost: CardProps["face"]["cost"], up = false): number => h - standsAt(h, cost, up);

/** Where a stamp on it lies: on the left of its picture, under the cut of its edge, clear of the wheel its cost stands in. */
export const stampTop = (h: number, cost: CardProps["face"]["cost"], up = false): number => cardTop(h, cost, up) + Math.round(h * 0.08);

/** `upright`: it is looked at, and lies straight. `counts`: how much of itself it counts for, where that is less than the whole (scuffed.tsx). */
export function HandFace({ upright, counts, ...given }: CardProps & { readonly upright?: boolean; readonly counts?: number | undefined }) {
  // The dearer it is the taller, standing on the same line as its neighbours.
  const h = standsAt(given.h, given.face.cost, upright), props = { ...given, h };
  // Its button lays it out in a column, which would make one taller than its place as low as that (2026-12-23: every card
  // of cost 2 or more hung a finger's width over the others' foot).
  const lies = { flex: "none", top: cardTop(given.h, given.face.cost, upright), "--askew": upright === true ? "0deg" : `${askew(given.face.uid) * LEANS}deg` } as CSSProperties;
  const box = useRef<HTMLDivElement>(null);
  // The card fits its words as it is laid out; this comes after each of its steps.
  useLayoutEffect(() => {
    queueMicrotask(() => {
      const words = box.current?.querySelector<HTMLElement>(".card-text");
      if (words != null) box.current!.toggleAttribute("data-small-words", Number.parseFloat(words.style.fontSize) * GROWN < READ);
    });
  });
  // A title is set tight here, a long single word tighter: a word too wide for its line is broken at a syllable
  // ("HURRI-CANE") and a second line of title is a line off the picture.
  const scuffs = scuffed(counts, props.face.uid);
  const track = props.face.title.length >= 9 && !props.face.title.includes(" ") ? "-0.04em" : "0em";
  return (
    <div ref={box} {...scuffs} {...oneLine(handLine(props.w), { display: "contents", ...scuffs.style, "--track-display": track, "--words-grow": GROWN } as CSSProperties)}>
      <Card {...props} style={{ ...lies, ...props.style }} />
    </div>
  );
}
