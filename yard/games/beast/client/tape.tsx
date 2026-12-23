// The boss's name comes up over the door as the tape stops (quiet.ts): the page's clock says when. Draws nothing.
//
// A press in the quiet is over it at once and is never lost (asked for so, 2026-12-23). One on nothing the shell ends
// itself, and the boss comes in as ever (the hold's `press`, beats.tsx). One on a thing, or a key, is meant for the fight:
// the fight stands there at once, and the press goes on to what it was made on.

import { useEffect, useLayoutEffect } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { run, useMoves } from "./door.tsx";
import { quietOf } from "./quiet.ts";
import type { Model } from "./shape.tsx";

/** What a press is made on, and what is read or opened over a replay and ends none (the shell's own list). */
const THING = "button, [data-action-key], [data-control], [data-card-uid], [data-tip], [data-thing]";
const OVER = "[data-tip-open], [data-region=wiki], [data-region=guide], [data-region=boards], [data-control=rules]";
/** How far a mouse goes, in the window's px, before a press of it is made on where it is, and not a second one of the stop he chose. */
const CAME = 24;

export function Tape(props: { readonly m: Pick<Model, "told">; readonly kase: string }) {
  const store = useStore();
  const moves = useMoves();
  const pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const on = props.m.told?.quiet !== undefined, ends = quietOf(props.kase)?.tape ?? 0;
  useLayoutEffect(() => {
    if (!on || !moves) return;
    return run(store.clock, (now) => {
      if (now / pace < ends) return true;
      store.send({ kind: "local", msg: { t: "named" } });
      return false;
    });
  }, [store, moves, on]);
  useEffect(() => {
    if (!on) return;
    let from: { readonly x: number; readonly y: number } | null = null, came = false;
    const over = () => (store.skipToEnd(), store.goOn());
    const move = (e: PointerEvent) => {
      from ??= { x: e.clientX, y: e.clientY };
      came ||= Math.hypot(e.clientX - from.x, e.clientY - from.y) > CAME;
    };
    const press = (e: PointerEvent) => {
      const at = e.target as Element | null;
      if (e.button === 0 && (came || e.pointerType !== "mouse") && at?.closest?.(THING) != null && at.closest(OVER) === null) over();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key.length === 1 && e.key !== " " && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target instanceof HTMLInputElement)) over();
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [store, on]);
  return null;
}
