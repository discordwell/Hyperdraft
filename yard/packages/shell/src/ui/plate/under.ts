// The second row of a plate, under its bar (Plate.tsx): there while there is something in it. The plate grows round the first
// thing that comes and closes as the last has gone. The bar and its numbers stay where they are, and so does what is
// in the row: it stands in its place at once, and only the plate's foot moves.

import type { RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { PlateModel } from "../../game.ts";
import { useSnap } from "../../app/context.tsx";
import { levelOf } from "../../stage/level.ts";
import { speedFactor } from "../../stage/timing.ts";
import { RUN } from "./Fill.tsx";

/** How long the plate takes to open and to close, in ms at Normal. */
const UNDER_MS = 160;

/** Whether the row makes its plate higher: in a game that draws it over the bar, or a plate as high as its place, it does not. */
function adds(row: HTMLElement): boolean {
  const plate = row.closest<HTMLElement>(".plate"), was = row.style.display;
  if (plate === null) return false;
  const high = plate.offsetHeight;
  row.style.display = "none";
  const low = plate.offsetHeight;
  row.style.display = was;
  return high > low;
}

/**
 * `n`: how many things stand in the row. `gap`: the room between it and the bar. What it gives: the row's own ref, and
 * whether the row is drawn, which it is until the plate has closed. While a blow runs out on the bar the plate's foot waits.
 */
export function useUnder(n: number, p: Pick<PlateModel, "hp" | "block">, gap: number): { readonly row: RefObject<HTMLSpanElement | null>; readonly stands: boolean } {
  const there = n > 0;
  const { motion, speed, labels } = useSnap().shell.settings;
  const k = levelOf(motion) === "off" ? 0 : speedFactor[speed];
  const row = useRef<HTMLSpanElement | null>(null), tall = useRef(0), had = useRef(there);
  const blow = useRef({ hp: p.hp, block: p.block, at: -Infinity });
  if (p.hp !== blow.current.hp || p.block !== blow.current.block) blow.current = { hp: p.hp, block: p.block, at: p.hp < blow.current.hp || p.block < blow.current.block ? performance.now() : blow.current.at };
  const [at, set] = useState({ there, closes: false });
  const now = at.there === there ? at : { there, closes: !there && k > 0 };
  if (now !== at) set(now);
  // As high as it stands now, a second line of signs and the names under them too: it closes from there.
  useLayoutEffect(() => {
    if (there && row.current !== null) tall.current = row.current.offsetHeight;
  }, [n, labels]);
  useLayoutEffect(() => {
    const el = row.current, opens = there && !had.current, closes = !there && now.closes;
    had.current = there;
    if (el === null || !(opens || closes)) return;
    const moves = k > 0 && typeof el.animate === "function" && adds(el);
    if (!moves) return closes ? set({ there, closes: false }) : undefined;
    const open = { height: `${tall.current}px`, minHeight: `${tall.current}px`, marginBottom: "0px" }, shut = { height: "0px", minHeight: "0px", marginBottom: `${-gap}px` };
    const waits = Math.max(0, (RUN.stands + RUN.runs) * k - (performance.now() - blow.current.at));
    const run = el.animate(opens ? [shut, open] : [open, shut], { duration: UNDER_MS * k, delay: waits, easing: "ease-out", fill: opens ? "backwards" : "both" });
    if (closes) run.onfinish = () => set({ there: false, closes: false });
    return () => run.cancel();
  }, [there]);
  return { row, stands: there || now.closes };
}
