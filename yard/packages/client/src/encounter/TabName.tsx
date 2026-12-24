// A card's name where there is no room for the card: on a phone's tabs of the hand, and on what a man holds of yours. It
// is there whole: it wraps between words, and is set smaller until it fits.

import type { CSSProperties } from "react";
import type { CardFaceView } from "@yard/core";
import { useLayoutEffect, useRef, useState } from "react";
import { NameLines, Plus, bareName } from "../shared/ui/card/Name.tsx";
import { cardName } from "../shared/ui/card/words.ts";
import { useFontsIn } from "../shared/ui/fonts.ts";

/** The least a name is set at before a word of it may break. */
const LEAST = 8;

/** `size`: what it is set at where it fits. `room` is whatever its box gives it, so the box has a height of its own or stretches in one. */
export function TabName(props: { readonly face: CardFaceView; readonly size: number; readonly room: string; readonly style?: CSSProperties; readonly data?: Readonly<Record<string, string>> }) {
  const { face, size } = props;
  const el = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  const key = `${cardName(face)}|${size}|${props.room}|${fonts}`;
  const [fit, setFit] = useState({ key, px: size });
  const px = fit.key === key ? fit.px : size;
  useLayoutEffect(() => {
    const e = el.current;
    if (e === null) return;
    const cut = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
    if (cut && px > LEAST) setFit({ key, px: px - 0.5 });
    else if (fit.key !== key) setFit({ key, px });
  }, [key, px]);
  return (
    <span ref={el} {...props.data} className="display" style={{ minWidth: 0, minHeight: 0, overflow: "hidden", lineHeight: 1.05, fontSize: px, ...props.style, ...(px > LEAST ? {} : { display: "flex", alignItems: "flex-start" }) }}>
      {px > LEAST ? (
        <NameLines face={face} />
      ) : (
        <>
          <span style={{ minWidth: 0, overflow: "hidden", overflowWrap: "anywhere" }}>{bareName(face)}</span>
          <Plus face={face} />
        </>
      )}
    </span>
  );
}
