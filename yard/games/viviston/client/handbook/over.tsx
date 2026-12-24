// The wiki inside the game. `<Handbook />` stands once on every page: when anything opens the shell's Rules panel (the
// "?" on the bar, a word, a card or a souvenir pointed at), the handbook opens in its place, at the same page. The run
// under it does not move.

import type { CSSProperties } from "react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { Hers, OfRun } from "../../wiki/hers.ts";
import { hersOf } from "../../wiki/hers.ts";
import { begin } from "../lesson/when.ts";
import { Book } from "./book.tsx";
import { type OnPage, Signs } from "./signs.tsx";
import { LOOK_BOOK_CSS } from "../../look/book-css.ts";
import { BOOK_CSS } from "./css.ts";

type Way = readonly (string | null)[];
let way: Way = [];
const hears = new Set<() => void>();
function turn(to: Way): void {
  way = to;
  for (const h of [...hears]) h();
}
const hear = (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h));

/** What opens the shell's panel opens the handbook, before the panel is drawn. */
wiki.subscribe(() => {
  const asked = wiki.get();
  if (asked === null) return;
  const page = asked.stack.at(-1) ?? null;
  wiki.close();
  turn([...way, page]);
});

/** The "?" itself opens the signs of the page under it, and the wiki lies one press behind them (asked for so, 2026-12-23). */
function Open({ hers, on }: { readonly hers: Hers | null; readonly on: OnPage | null }) {
  const [at = null] = way.slice(-1);
  // Its close stands where the sign that opened it stood, so that the same press takes it away again (asked for so by the owner, 2026-12-24).
  const [sign] = useState(() => document.querySelector('[data-region="corner"] [data-control="rules"]')?.getBoundingClientRect() ?? null);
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
    <div data-region="handbook" role="dialog" aria-modal="true" data-same={sign === null ? undefined : ""} style={{ position: "fixed", inset: 0, zIndex: 1000, ...(sign === null ? {} : { "--same-x": `${sign.left}px`, "--same-w": `${sign.width}px`, "--same-h": `${sign.height}px`, "--same-r": `${innerWidth - sign.left}px` }) } as CSSProperties}>
      <style>{BOOK_CSS + LOOK_BOOK_CSS}</style>
      {on !== null && way.length === 1 && at === null ? <Signs on={on} go={go} close={close} /> : <Book at={at} go={go} back={way.length > 1 ? () => turn(way.slice(0, -1)) : undefined} close={close} tutorial={() => { close(); begin(); }} hers={hers} />}
    </div>,
    document.body,
  );
}

/** `run`: the run it is opened in, so that what she has is marked and can be sifted by; none on the title page. */
export function Handbook({ run = null, over = null }: { readonly run?: (OfRun & OnPage) | null; /** What lies open over the page: its signs are asked for then. */ readonly over?: "her" | "map" | null }) {
  const open = useSyncExternalStore(hear, () => way).length > 0;
  const hers = useMemo(() => (open && run !== null ? hersOf(run) : null), [open, run]);
  return open ? <Open hers={hers} on={run === null || over === null ? run : { ...run, page: { at: over === "map" ? "chart" : over } }} /> : null;
}
