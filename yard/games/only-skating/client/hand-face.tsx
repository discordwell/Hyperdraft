// A card in the desk's hand. It is read without being pointed at, so its words are drawn large; but a wordy card then cut
// its own picture to a strip (Hair Trigger's was 17 px high, 2026-12-22), and a strip is no picture. So the words of a card
// whose picture falls under `PICTURE_LEAST` go down a step at a time until it does not.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { CardProps } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { askew, tallBy } from "./stickers.ts";
import { HAND_WORDS, HAND_WORDS_LEAST, PICTURE_LEAST } from "./table.tsx";

export function HandFace(given: CardProps) {
  // The dearer it is the taller, standing on the same line as its neighbours.
  const h = Math.round(given.h * tallBy(given.face.cost)), props = { ...given, h };
  const lies = { top: given.h - h, "--askew": given.zone === "peek" ? "0deg" : `${askew(given.face.uid)}deg` } as CSSProperties;
  const id = `${props.face.title}|${props.face.upgraded}|${props.w}|${props.h}`;
  const [fit, setFit] = useState({ id, words: HAND_WORDS });
  const words = fit.id === id ? fit.words : HAND_WORDS;
  const box = useRef<HTMLDivElement>(null);
  const fonts = useFontsIn();
  useLayoutEffect(() => {
    const picture = box.current?.querySelector<HTMLElement>(".card-window");
    if (picture == null || props.spine === true || words <= HAND_WORDS_LEAST) return;
    let here = true;
    // The card fits itself as it is laid out: this comes right after that, before the page is painted, so nobody sees a step.
    queueMicrotask(() => {
      if (here && picture.offsetHeight > 0 && picture.offsetHeight < PICTURE_LEAST) flushSync(() => setFit({ id, words: words - 1 }));
    });
    return () => void (here = false);
  }, [id, words, fonts, props.face.text, props.spine]);
  // A title is set tight here, a long single word tighter: a word too wide for its line is broken at a syllable
  // ("HURRI-CANE") and a second line of title is a line off the picture.
  const track = props.face.title.length >= 9 && !props.face.title.includes(" ") ? "-0.04em" : "0em";
  return (
    <div ref={box} style={{ display: "contents", ["--track-display" as string]: track }}>
      <Card {...props} textLeast={words} style={{ ...lies, ...props.style }} />
    </div>
  );
}
