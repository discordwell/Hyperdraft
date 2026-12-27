// The wiki as it lies open over the page (`over.tsx`).

import { counts, fighting } from "../bar.ts";
import { type Heard, SoundSign } from "../mute.tsx";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { OfRun } from "../../wiki/hers.ts";
import { hersOf } from "../../wiki/hers.ts";
import { begin } from "../lesson/when.ts";
import { Book } from "./book.tsx";
import { type OnPage, Signs } from "./signs.tsx";
import { LOOK_BOOK_CSS } from "../../look/book-css.ts";
import { BOOK_CSS } from "./css.ts";
import { turn, way } from "./way.ts";
import { cloth } from "../ink/cloth.ts";
import { INK_SHEET } from "../ink/sheet.ts";

/** The "?" itself opens the signs of the page under it, and the wiki lies one press behind them (asked for so, 2026-12-23). */
export function Open({ run, over, heard }: { readonly heard: Heard; readonly run: (OfRun & OnPage) | null; readonly over: "her" | "map" | null }) {
  const hers = useMemo(() => (run === null ? null : hersOf(run)), [run]), is = run === null ? null : fighting(run, counts.now()), on: OnPage | null = is === null || over === null ? is : { ...is, page: { at: over === "map" ? "chart" : over } };
  const [at = null] = way.slice(-1);
  // Its close stands where the sign that opened it stood, so that the same press takes it away again (asked for so by the owner, 2026-12-24).
  // And so does the sound's: it lies over the one in the corner, and is pressed there as before (2026-12-27).
  const inCorner = (of: string): DOMRect | null => document.querySelector(`[data-region="corner"] [data-control="${of}"]`)?.getBoundingClientRect() ?? null, [sign] = useState(() => inCorner("rules")), [ear] = useState(() => inCorner("sound"));
  const sound = <SoundSign {...heard} size={22} className="hb-sound" />;
  const close = useCallback(() => turn([]), []);
  const go = useCallback((page: string | null) => turn([...way, page]), []);
  useLayoutEffect(() => {
    const root = document.getElementById("root");
    if (root !== null) root.inert = true;
    return () => {
      if (root !== null) root.inert = false;
      wiki.focusBack();
    };
  }, []);
  // The keys are the handbook's while it is open: none of them reaches the run.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      e.stopPropagation();
      if (e.key === "Escape" && e.type === "keydown") close();
    };
    for (const type of ["keydown", "keyup"] as const) document.body.addEventListener(type, onKey);
    return () => { for (const type of ["keydown", "keyup"] as const) document.body.removeEventListener(type, onKey); };
  }, [close]);
  return createPortal(
    <div data-region="handbook" role="dialog" aria-modal="true" data-same={sign === null ? undefined : ""} style={{ position: "fixed", inset: 0, zIndex: 1000, ...(sign === null ? {} : { "--same-x": `${sign.left}px`, "--same-w": `${sign.width}px`, "--same-h": `${sign.height}px`, "--same-r": `${innerWidth - Math.min(sign.left, ear?.left ?? innerWidth)}px`, "--ear-x": `${(ear ?? sign).left}px`, "--ear-w": `${(ear ?? sign).width}px` }) } as CSSProperties}>
      <style>{cloth(BOOK_CSS + LOOK_BOOK_CSS) + (INK_SHEET ?? "")}</style>
      {on !== null && way.length === 1 && at === null ? <Signs on={on} go={go} close={close} sound={sound} /> : <Book at={at} go={go} back={way.length > 1 ? () => turn(way.slice(0, -1)) : undefined} close={close} sound={sound} tutorial={() => { close(); begin(); }} hers={hers} />}
    </div>,
    document.body,
  );
}
