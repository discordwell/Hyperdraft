// An `<img>`'s frame while its picture is on its way: the picture's stand-in, the drawing made in code, fills it. On the
// owner's line a hand's five paintings take many seconds (2026-12-22), and a frame is never empty.

import type { CSSProperties, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { again } from "./again.ts";
import type { Painted } from "./coming.ts";
import { NOTHING, drawnEarly, hasCome, hasGone, hasLanded, keep, letGo, onceHere, paintedStill, stillOf } from "./coming.ts";
import { hasSmall, onSmall, smallAddress, smallTurn } from "./small.ts";

/** What an `<img>` wears and is given while its picture comes, and what tells it the picture is here or did not come. */
export type Coming = {
  readonly coming: boolean;
  /** What the `<img>` says of itself, as `data-art-coming`: nothing once its picture is here, "lost" while it is asked for again. */
  readonly mark: "" | "lost" | undefined;
  readonly ref: RefObject<HTMLImageElement | null>;
  /** The `<img>`'s address: the picture's, or one with nothing in it while the picture is asked for again. */
  readonly src: string;
  readonly onLoad: () => void;
  readonly onError: () => void;
  /**
   * A picture already here is decoded within the frame that first draws it. Regression (filmed, 2026-12-23): left to the
   * browser it was decoded after that frame, and the five cards of a new run's first hand stood a frame with none.
   */
  readonly decoding: "sync" | undefined;
  readonly style: CSSProperties;
};

/** How a picture lies in its frame: how wide the frame is, in design px, and the `<img>`'s own fit and place. */
export type Lies = { readonly across: number; readonly fit: "cover" | "contain" | "fill"; readonly at?: string };

/**
 * An `<img>`'s stand-in until its picture is here: its own small copy where the page was opened with one (coming.ts
 * `stillOf`; `lies`) or the game has one (small.ts; nothing at all until that is here), else `drawing` (an address), fills its
 * box from the first frame, and the picture is kept out of the box, half come, until it is whole and decoded; then it
 * takes the stand-in's place in one frame. A picture already here
 * is drawn at once. One that does not come is asked for again (again.ts), and its stand-in stands until it has.
 */
export function useComing(url: string, drawing: () => string, lies: Lies | null = null): Coming {
  const ref = useRef<HTMLImageElement>(null);
  const [, draw] = useState(0);
  /** The address whose picture did not come, while it is asked for again. */
  const [gone, setGone] = useState<string | null>(null);
  const coming = !hasCome(url);
  const lost = coming && gone === url;
  useSyncExternalStore(onSmall, smallTurn, smallTurn);
  const still = coming ? ((lies === null ? null : stillOf(url, lies.across)) ?? smallAddress(url)) : null;
  const fit = lies?.fit ?? "fill";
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
  // A page that is left gives the line to the next. Regression (a run gone on with from the title at 80 KB a second,
  // 2026-12-23): the title's moon and its Devil, 200 KB, came before the painting of the stop he had gone to.
  useEffect(() => letGo, []);
  useEffect(() => (lost ? again(url, () => setGone(null)) : undefined), [url, lost]);
  useEffect(() => (coming ? undefined : keep(url)), [url, coming]);
  return {
    coming,
    mark: lost ? "lost" : coming ? "" : undefined,
    ref,
    src: lost ? NOTHING : url,
    onLoad: () => {
      const img = ref.current;
      if (img === null || !coming || img.src === NOTHING) return;
      void img.decode().then(here, here);
    },
    onError: () => {
      // Now, not with the page's next drawing: a frame between the two would show the browser's torn picture.
      if (ref.current !== null) ref.current.src = NOTHING;
      hasGone(url);
      setGone(url);
      // It may have come since it was lost, to another part of the page, and be lost again: the state is the same then.
      draw((n) => n + 1);
    },
    decoding: coming ? undefined : "sync",
    style: !coming
      ? {}
      : still !== null
        ? { backgroundImage: `url("${still}")`, backgroundSize: fit === "fill" ? "100% 100%" : fit, backgroundPosition: lies?.at ?? "50% 50%", backgroundRepeat: "no-repeat", objectPosition: "-200vw 0" }
        : hasSmall(url)
          ? { objectPosition: "-200vw 0" }
          : { backgroundImage: `url("${drawing()}")`, backgroundSize: "100% 100%", backgroundRepeat: "no-repeat", objectPosition: "-200vw 0" },
  };
}

/**
 * Whether these pictures are all here; drawn again as the last of them comes. It asks for none: for a page that draws
 * something of the next one unseen, and is to do so only once that has come (`art/ahead.ts` fetches it), so that what he looks at has the line alone.
 */
export function useHere(urls: readonly string[]): boolean {
  const [, draw] = useState(0);
  const missing = urls.find((url) => !hasCome(url));
  useEffect(() => {
    if (missing === undefined) return;
    let on = true;
    onceHere(missing, () => on && draw((n) => n + 1));
    return () => {
      on = false;
    };
  }, [missing]);
  return missing === undefined;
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
