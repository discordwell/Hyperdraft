// After the run (the coordinator, 2026-12-23): "door after door lights up with whom he shut in, a chalk stroke each, tones
// climbing; the line on the wall in the title's letters" (wall-line.tsx). A won run's whole block does (back_in.tsx), and a lost one's on
// its card (grid.tsx `BlockCard`). Nobody waits for it: what stands on the page works from the first moment, and one press
// anywhere has all of it lit.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { run, useMoves } from "./door.tsx";
import { PALETTE } from "./skin.tsx";

/** When each comes, in ms from the page: the first lamp, each after it, all of them by `most` however many they are; the line, so long after the last. */
const LIGHTS = { first: 300, each: 240, most: 1700, line: 320 } as const;
/** How dark a cell is before its lamp comes on. */
const DARK = 0.94;

/** When the `i`th of `of` cells lights up; the one past the last is the line's time, where it is on the same page. */
export const lightsAt = (i: number, of: number): number => LIGHTS.first + Math.min(i, of - 1) * Math.min(LIGHTS.each, LIGHTS.most / Math.max(1, of - 1)) + (i < of ? 0 : LIGHTS.line);

/** How far it has come: how many cells are lit, whether the line is, and whether each is seen to come on. */
export type Lit = { readonly n: number; readonly line: boolean; readonly moves: boolean };

/**
 * Lights `of` cells one after another from the page that first shows them (`on`), and on the ending's `last` page the line
 * once they are all lit. A press goes to the end of what is still to come on its page. With motion off and on a held clock
 * all of it is lit.
 */
export function useLights(of: number, on: boolean, last: boolean): Lit {
  const store = useStore();
  const moves = useMoves() && !store.clock.frozen();
  // Null: nothing is coming on, and all of it stands.
  const [cells, setCells] = useState<number | null>(null);
  const [line, setLine] = useState<boolean | null>(null);
  // Whether a press on the last page had the cells lit at once: the line comes with them then.
  const pressed = useRef(false);
  const onLast = useRef(last);
  onLast.current = last;
  const n = on ? Math.min(cells ?? of, of) : of;
  const hear = (what: "counts" | "chalks" | "lamps", step?: number): void => void store.send({ kind: "local", msg: { t: "heard", what, ...(step === undefined ? {} : { step }) } });
  useLayoutEffect(() => {
    pressed.current = false;
    if (!on || !moves || of === 0) return;
    let now = 0;
    setCells(0);
    const stop = run(store.clock, (ms) => {
      const was = now;
      while (now < of && ms >= lightsAt(now, of)) now++;
      if (now !== was) {
        setCells(now);
        // An octave at most from the first tone to the last (audio.ts), so many cells climb by less.
        hear("counts", ((now - 1) * 6) / Math.max(6, of - 1));
        hear("chalks");
      }
      return now < of;
    });
    const ends = onPress(() => (stop(), (pressed.current = onLast.current && now < of), setCells(of)));
    return () => (stop(), ends(), setCells(null));
  }, [store, of, on, moves]);
  useLayoutEffect(() => {
    if (!last || !moves) return;
    setLine(false);
    if (n < of) return;
    if (pressed.current) return setLine(true);
    const stop = run(store.clock, (ms) => {
      if (ms < LIGHTS.line) return true;
      setLine(true);
      hear("lamps");
      return false;
    });
    const ends = onPress(() => (stop(), setLine(true)));
    return () => (stop(), ends());
  }, [store, last, moves, n < of]);
  return { n, line: last && n >= of && line !== false, moves: moves && (cells !== null || line !== null) };
}

/** Calls `fn` on his next press anywhere, by hand or by key, until what it gives back is called. */
function onPress(fn: () => void): () => void {
  for (const e of ["pointerdown", "keydown"] as const) window.addEventListener(e, fn, true);
  return () => {
    for (const e of ["pointerdown", "keydown"] as const) window.removeEventListener(e, fn, true);
  };
}

/** A strip light's own light, at its lamp and as it reaches the floor. */
export const LAMP = { near: "#fff0c4f0", far: "#ffd98a40" } as const;

/** The lamps' own moves: a strip light catches, a light falls into the cell, his letters come on. */
export const LAMPS_CSS = `@keyframes beast-lamp-on { 0% { opacity: ${DARK}; } 16% { opacity: .12; } 34% { opacity: .7; } 52%, 100% { opacity: 0; } } @keyframes beast-lamp-falls { 0% { opacity: 0; } 18% { opacity: .75; } 34% { opacity: .2; } 56% { opacity: .7; } 100% { opacity: 0; } } @keyframes beast-letters { 0% { opacity: 0; } 14% { opacity: .85; } 30% { opacity: .25; } 52%, 100% { opacity: 1; } }`;

/** The dark over a cell: gone as its lamp catches. */
export const darkOver = (lit: boolean, moves: boolean): CSSProperties => ({ pointerEvents: "none", opacity: lit ? 0 : DARK, ...(lit && moves ? { animation: "beast-lamp-on 340ms linear" } : {}) });
/** The light that falls into it then. */
export const lightIn = (lit: boolean, moves: boolean): CSSProperties => ({ pointerEvents: "none", opacity: 0, ...(lit && moves ? { animation: "beast-lamp-falls 760ms ease-out" } : {}) });
/** What he chalks on a door as it lights up: it comes from its left, as a hand draws it. */
export const chalked = (lit: boolean, moves: boolean): CSSProperties => ({ clipPath: lit ? "inset(-4px -4px -4px -4px)" : "inset(-4px 100% -4px -4px)", ...(moves ? { transition: "clip-path 200ms ease-out 140ms" } : {}) });

/** One stroke of his chalk, `h` high. */
export function Stroke(props: { readonly h: number }) {
  return (
    <svg aria-hidden="true" width={props.h * 0.5} height={props.h} viewBox="0 0 10 20" style={{ flex: "none", overflow: "visible" }}>
      <path d="M1.6 18.6C3.4 13.4 5.6 7.2 8.6 1.4" fill="none" stroke={PALETTE.chalkLight} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
