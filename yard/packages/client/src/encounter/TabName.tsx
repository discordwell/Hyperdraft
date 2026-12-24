// A card's name where there is no room for the card: on a phone's tabs of the hand, and on what a man holds of yours. It
// wraps between words and after a hyphen, and is set smaller until it fits; where the least size still leaves a word too
// long, the name is cut and its + stands: the card, raised, says it whole.

import type { CSSProperties } from "react";
import type { CardFaceView } from "@yard/core";
import { useLayoutEffect, useRef, useState } from "react";
import { NameLines, Plus, bareName } from "../shared/ui/card/Name.tsx";
import { cardName } from "../shared/ui/card/words.ts";
import { useFontsIn } from "../shared/ui/fonts.ts";

/** The least a name is set at, in px: under it nobody reads it on a phone. */
const LEAST = 10;
const LINE = 1.05;

/** `size`: what it is set at where it fits. `room` is whatever its box gives it, so the box has a height of its own or stretches in one. */
export function TabName(props: { readonly face: CardFaceView; readonly size: number; readonly room: string; readonly style?: CSSProperties; readonly data?: Readonly<Record<string, string>> }) {
  const { face, size } = props;
  const el = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  const key = `${cardName(face)}|${size}|${props.room}|${fonts}`;
  /** `lines`: how many of the least size the box holds, once the name is cut to them. */
  const [fit, setFit] = useState<{ readonly key: string; readonly px: number; readonly lines: number | null }>({ key, px: size, lines: null });
  const { px, lines } = fit.key === key ? fit : { px: size, lines: null };
  useLayoutEffect(() => {
    const e = el.current;
    if (e === null || lines !== null) return;
    const over = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
    if (over) setFit(px > LEAST ? { key, px: Math.max(LEAST, px - 0.5), lines: null } : { key, px, lines: Math.max(1, Math.floor((e.clientHeight + 1) / (px * LINE))) });
    else if (fit.key !== key) setFit({ key, px, lines: null });
  }, [key, px, lines]);
  return (
    <span ref={el} {...props.data} data-cut={lines === null ? undefined : "true"} className="display" style={{ minWidth: 0, minHeight: 0, overflow: "hidden", lineHeight: LINE, fontSize: px, ...props.style, ...(lines === null ? {} : { display: "flex", alignItems: "flex-start" }) }}>
      {lines === null ? (
        <NameLines face={face} />
      ) : (
        <>
          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines }}>{bareName(face)}</span>
          <Plus face={face} />
        </>
      )}
    </span>
  );
}
