// A card in the desk's hand. It is read without being pointed at, so its words are drawn as large as leave it a picture
// worth the name (`HAND_WORDS`, `pictureLeast`): a card of few words has them large, and a wordy one goes down a step
// at a time. Regression (2026-12-22): Hair Trigger's words cut its picture to a strip of 17 px.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { CardProps } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { scuffed } from "./scuffed.tsx";
import { askew, tallBy } from "./stickers.ts";
import { HAND_TALLEST, HAND_WORDS, pictureLeast } from "./table.tsx";

/** The largest size the shell's face lays words out at (Card.tsx `TEXT_SIZES`); larger ones are that grown (stickers.ts `--words-grow`), and the face, asked for a hair less, fits itself again. */
const FACE_WORDS = 16;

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
  const lies = { flex: "none", top: cardTop(given.h, given.face.cost, upright), "--askew": upright === true ? "0deg" : `${askew(given.face.uid)}deg` } as CSSProperties;
  const id = `${props.face.title}|${props.face.upgraded}|${props.w}|${props.h}`;
  const [fit, setFit] = useState({ id, words: HAND_WORDS[0] as number });
  const words = fit.id === id ? fit.words : HAND_WORDS[0];
  const box = useRef<HTMLDivElement>(null);
  const fonts = useFontsIn();
  useLayoutEffect(() => {
    const picture = box.current?.querySelector<HTMLElement>(".card-window");
    if (picture == null || props.spine === true || words <= HAND_WORDS.at(-1)!) return;
    let here = true;
    // The card fits itself as it is laid out: this comes right after that, before the page is painted, so nobody sees a step.
    queueMicrotask(() => {
      if (here && picture.offsetHeight > 0 && picture.offsetHeight < pictureLeast(words, h)) flushSync(() => setFit({ id, words: HAND_WORDS.find((n) => n < words)! }));
    });
    return () => void (here = false);
  }, [id, words, fonts, props.face.text, props.spine]);
  // A title is set tight here, a long single word tighter: a word too wide for its line is broken at a syllable
  // ("HURRI-CANE") and a second line of title is a line off the picture.
  const scuffs = scuffed(counts, props.face.uid);
  const track = props.face.title.length >= 9 && !props.face.title.includes(" ") ? "-0.04em" : "0em";
  return (
    <div ref={box} {...(words < FACE_WORDS ? { "data-small-words": "" } : {})} {...scuffs} style={{ display: "contents", ...scuffs.style, "--track-display": track, "--words-grow": Math.max(1, words / FACE_WORDS) } as CSSProperties}>
      <Card {...props} textLeast={words > FACE_WORDS ? FACE_WORDS - words / 100 : words} style={{ ...lies, ...props.style }} />
    </div>
  );
}
