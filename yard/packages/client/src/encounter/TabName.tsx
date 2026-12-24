// A card's name where there is no room for the card: on a phone's tabs of the hand, and on what a man holds of yours. It
// wraps between words and after a hyphen, and is set smaller until it fits. Where the least size still leaves a word too
// long for its line, that word is cut and the + stands: behind it, on the line under it, or over the end of the last line
// there is. The card, raised, says its name whole.

import type { CSSProperties } from "react";
import type { CardFaceView } from "@yard/core";
import { useLayoutEffect, useRef, useState } from "react";
import { NameLines, Plus, bareName } from "../shared/ui/card/Name.tsx";
import { cardName, plusOf } from "../shared/ui/card/words.ts";
import { useTextPx } from "../shared/theme/text.ts";
import { useFontsIn } from "../shared/ui/fonts.ts";

/** The least a name is set at, in px: under it nobody reads it on a phone. */
const LEAST = 10;
const LINE = 1.05;

/** How a name too long for its box at the least size stands: its `lines`, and whether they leave the + no place but over the end of the last. */
type Cut = { readonly lines: number; readonly over: boolean };

/** The end of the last line taken away under the +, whatever the name stands on. */
const UNDER_PLUS: CSSProperties = { maskImage: "linear-gradient(var(--ink) 0 0), linear-gradient(var(--ink) 0 0)", maskSize: `100% calc(100% - ${LINE}em), calc(100% - 11px) ${LINE}em`, maskPosition: "0 0, 0 100%", maskRepeat: "no-repeat" };

/** `size`: what it is set at where it fits, at the normal size of the words (Settings' TEXT). `room` is whatever its box gives it, so the box has a height of its own or stretches in one. */
export function TabName(props: { readonly face: CardFaceView; readonly size: number; readonly room: string; readonly style?: CSSProperties; readonly data?: Readonly<Record<string, string>> }) {
  const { face } = props;
  const size = useTextPx()(props.size);
  const el = useRef<HTMLSpanElement>(null);
  const said = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  const key = `${cardName(face)}|${size}|${props.room}|${fonts}`;
  const [fit, setFit] = useState<{ readonly key: string; readonly px: number; readonly cut: Cut | null }>({ key, px: size, cut: null });
  const { px, cut } = fit.key === key ? fit : { px: size, cut: null };
  useLayoutEffect(() => {
    const e = el.current;
    if (e === null || cut?.over === true) return;
    if (cut !== null) {
      if ((said.current?.offsetHeight ?? 0) > cut.lines * px * LINE + 1) setFit({ key, px, cut: { ...cut, over: true } });
      return;
    }
    const over = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
    if (over) setFit(px > LEAST ? { key, px: Math.max(LEAST, px - 0.5), cut } : { key, px, cut: { lines: Math.max(1, Math.floor((e.clientHeight + 1) / (px * LINE))), over: false } });
    else if (fit.key !== key) setFit({ key, px, cut });
  }, [key, px, cut]);
  return (
    <span ref={el} {...props.data} data-cut={cut === null ? undefined : "true"} className="display" style={{ minWidth: 0, minHeight: 0, overflow: "hidden", lineHeight: LINE, fontSize: px, ...props.style }}>
      {cut === null ? (
        <NameLines face={face} />
      ) : (
        <span style={{ display: "block", position: "relative" }}>
          <span ref={said} style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", ...(cut.over ? { maxHeight: `${cut.lines * LINE}em`, ...(plusOf(face) === "" ? {} : UNDER_PLUS) } : {}) }}>
            {bareName(face)}
            {!cut.over && (
              <>
                <wbr />
                <Plus face={face} />
              </>
            )}
          </span>
          {cut.over && (
            <span style={{ position: "absolute", right: 0, bottom: 0, height: `${LINE}em`, display: "flex", alignItems: "center" }}>
              <Plus face={face} />
            </span>
          )}
        </span>
      )}
    </span>
  );
}
