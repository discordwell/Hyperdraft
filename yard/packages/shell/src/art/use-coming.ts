// An `<img>`'s frame while its picture is on its way: the picture's stand-in, the drawing made in code, fills it. On the
// owner's line a hand's five paintings take many seconds (2026-12-22), and a frame is never empty.

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { drawnEarly, hasCome, hasLanded } from "./coming.ts";

/** What an `<img>` wears while its picture comes, and what tells it the picture is here. */
export type Coming = { readonly coming: boolean; readonly ref: RefObject<HTMLImageElement | null>; readonly onLoad: () => void; readonly style: CSSProperties };

/**
 * An `<img>`'s stand-in until its picture is here: `drawing` (an address) fills its box from the first frame, and the
 * picture is kept out of the box, half come, until it is whole and decoded; then it takes the drawing's place in one
 * frame. A picture already here is drawn at once.
 */
export function useComing(url: string, drawing: () => string): Coming {
  const ref = useRef<HTMLImageElement>(null);
  const [, draw] = useState(0);
  const coming = !hasCome(url);
  const here = () => {
    hasLanded(url);
    draw((n) => n + 1);
  };
  // One the browser kept is whole as soon as it is asked for: no frame of the drawing.
  useLayoutEffect(() => {
    const img = ref.current;
    if (!coming || img === null) return;
    if (img.complete && img.naturalWidth > 0) here();
    else drawnEarly(img);
  }, [url]);
  return {
    coming,
    ref,
    onLoad: () => {
      const img = ref.current;
      if (img === null || !coming) return;
      void img.decode().then(here, here);
    },
    style: coming ? { backgroundImage: `url("${drawing()}")`, backgroundSize: "100% 100%", backgroundRepeat: "no-repeat", objectPosition: "-200vw 0" } : {},
  };
}
