// A card in the desk's hand. It is read without being pointed at, so its words are as large as the most room they may have
// holds, and that is the same on every card of the hand. Its picture has all that its own words then leave: by whole lines
// of them, so that the names of a hand stand at as few heights as what its cards say (stickers.ts `ownWords`).

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import type { CardProps } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { Card, roomier } from "./card.tsx";
import { scuffed } from "./scuffed.tsx";
import type { OneLine } from "./stickers.ts";
import { placeSigns } from "./signs.tsx";
import { askew, lineFor, ownWords, tallBy } from "./stickers.ts";
import { HAND_TALLEST, SLOT_MOST } from "./table.tsx";

/** How much larger than the shell's face lays them out her words are drawn (stickers.ts `--words-grow`): its largest, 16 px, is 20 here. */
const GROWN = 1.25;
/** No card is read at under this without the pointer on it (sheet: `data-small-words`). */
const READ = 16;
/** Where the names of a hand of cards `w` wide lie: the narrower they stand the smaller the longest rules are, for the sake of their pictures. */
export const handLine = (w: number): OneLine => lineFor(w, 14.5 - (1.5 * (SLOT_MOST.w - Math.min(w, SLOT_MOST.w))) / 66);
/** How far a sticker's face stands inside its edge, over its picture and under its words together, as a share of its width (stickers.ts `FACE`). */
export const EDGES = 0.04;
/** A line of words at their largest, and what is kept round all of them, in px. */
const LINE = 16 * GROWN * 1.22, ROUND = 6;
/** The fewest lines a card that says anything has room for: one line and two are drawn with their names at one height (the owner's sheet, 2026-12-24). */
const FEWEST = 2;
/** The room words `tall` px high take of the `most` there is: so many whole lines of it, `k` times as high as at the normal TEXT. A line with a sign in it is a little higher than one without, and is one line. */
export const wordsRoom = (tall: number, most: number, k = 1): number => Math.min(most, Math.round(ROUND + LINE * k * Math.max(FEWEST, Math.ceil(tall / (LINE * k) - 0.15))));
/** How high the picture of a card of that cost is over its name at the least, on one with the longest words there are. */
export const pictureOf = (w: number, h: number, cost: CardProps["face"]["cost"]): number => standsAt(h, cost) - EDGES * w - handLine(w).strip - handLine(w).words;
/** A card leans in the hand by this share of what a sticker leans elsewhere: its two ends stay within a pixel of the row's line. */
const LEANS = 0.4;

/**
 * How high a card of that cost stands in a place `h` high. `up`: it is looked at, and grows from its foot, so a dear one is
 * no taller there than the rest: grown, it would stand behind the landing signs (land.tsx).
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
  const box = useRef<HTMLDivElement>(null), line = roomier(handLine(props.w), h, useTextFactor());
  useFontsIn();
  // The card fits its words as it is laid out, in all the room they may have; this comes after each of its steps.
  useLayoutEffect(() => {
    queueMicrotask(() => {
      const el = box.current, card = el?.querySelector<HTMLElement>(".card"), words = card?.querySelector<HTMLElement>(".card-text");
      if (el == null || card == null || words == null) return;
      const grown = Number.parseFloat(card.style.getPropertyValue("--words-grow"));
      el.toggleAttribute("data-small-words", Number.parseFloat(words.style.fontSize) * grown < READ);
      const tall = (words.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
      if (tall > 0) el.style.setProperty("--own", `${wordsRoom(tall, line.words, grown / GROWN)}px`);
      placeSigns(card);
    });
  });
  // A title is set tight here, a long single word tighter: a word too wide for its line is broken at a syllable
  // ("HURRI-CANE") and a second line of title is a line off the picture.
  const scuffs = scuffed(counts, props.face.uid);
  const track = props.face.title.length >= 9 && !props.face.title.includes(" ") ? "-0.04em" : "0em";
  return (
    <div ref={box} {...scuffs} {...ownWords(line, { display: "contents", ...scuffs.style, "--track-display": track } as CSSProperties)}>
      <Card {...props} grown={GROWN} style={{ ...lies, ...props.style }} />
    </div>
  );
}
