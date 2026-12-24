// An `<img>`'s frame while its picture is on its way: the picture's stand-in, the drawing made in code, fills it. On the
// owner's line a hand's five paintings take many seconds (2026-12-22), and a frame is never empty.

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { Painted } from "./coming.ts";
import { drawnEarly, hasCome, hasLanded, paintedStill, stillOf } from "./coming.ts";

/** What an `<img>` wears while its picture comes, and what tells it the picture is here. */
export type Coming = { readonly coming: boolean; readonly ref: RefObject<HTMLImageElement | null>; readonly onLoad: () => void; readonly style: CSSProperties };

/** How a picture lies in its frame: how wide the frame is, in design px, and the `<img>`'s own fit and place. */
export type Lies = { readonly across: number; readonly fit: "cover" | "contain" | "fill"; readonly at?: string };

/**
 * An `<img>`'s stand-in until its picture is here: its own small copy where the page was opened with one (coming.ts
 * `stillOf`; `lies`), else `drawing` (an address), fills its box from the first frame, and the picture is kept out of the
 * box, half come, until it is whole and decoded; then it takes the stand-in's place in one frame. A picture already here
 * is drawn at once.
 */
export function useComing(url: string, drawing: () => string, lies: Lies | null = null): Coming {
  const ref = useRef<HTMLImageElement>(null);
  const [, draw] = useState(0);
  const coming = !hasCome(url);
  const still = coming && lies !== null ? stillOf(url, lies.across) : null;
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
    style: !coming
      ? {}
      : still !== null
        ? { backgroundImage: `url("${still}")`, backgroundSize: lies!.fit === "fill" ? "100% 100%" : lies!.fit, backgroundPosition: lies!.at ?? "50% 50%", backgroundRepeat: "no-repeat", objectPosition: "-200vw 0" }
        : { backgroundImage: `url("${drawing()}")`, backgroundSize: "100% 100%", backgroundRepeat: "no-repeat", objectPosition: "-200vw 0" },
  };
}

/** The shape (width over height) of a painted scene's small copy: an iPhone's window in Safari held on its side, as wide as any but a few. */
const STILL_SHAPE = 750 / 340;

/**
 * What a canvas painted in code wears in the title that stands before the script (app/early.ts), where nothing paints
 * it: `paint` gives the scene's pixels at a shape, for the build to write into the page. A narrower window shows it cut
 * at its sides, its point `at` (as shares of both sides) where it lies in the window. Nothing on a page with its script,
 * which paints the canvas itself.
 */
export function useEarlyPainting(name: string, paint: (shape: number) => Painted, at: { readonly x: number; readonly y: number } = { x: 0.5, y: 0.5 }): CSSProperties {
  const still = paintedStill(name, () => paint(STILL_SHAPE));
  return still === null ? {} : { backgroundImage: `url("${still}")`, backgroundSize: "cover", backgroundPosition: `${100 * at.x}% ${100 * at.y}%` };
}
