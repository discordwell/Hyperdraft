// How something that she holds is put somewhere (asked for so, 2026-12-23): it is pulled there; or a press lifts it and a press on the place puts it there; and the keys do as presses do.
// One press alone never spends anything, and what is let go of over nothing is back in her hand.

import type { FocusEvent, MouseEvent as Clicked, PointerEvent as Pointed } from "react";
import { useEffect, useRef, useState } from "react";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Spot } from "../client/fight/arms-types.ts";
import { sound } from "../client/sound/mouth.ts";
import { shut } from "../client/steps/open.ts";

/** What is up now, and the place it is over. `by`: pulled along by whatever presses it; lifted, and then with the pointer, or, by a finger or a key, where it is told to be. */
export type Carried<G extends string> = { readonly id: string; readonly goal: G | null; readonly by: "pull" | "mouse" | "finger" | "keys" };
/** Its own words stand over it: with the pointer it goes everywhere but up into those (asked for so, 2026-12-23). */
const under = <G extends string>(places: Places<G>, id: string, { clientX: x, clientY: y }: { readonly clientX: number; readonly clientY: number }): Spot => ({ x, y: Math.max(y, places.roof ?? places.lifts(id).y) });
/** All spots on the screen. */
export type Places<G extends string> = {
  readonly busy: boolean;
  /** The place at this spot where this thing can go. */
  over(id: string, p: Spot): G | null;
  /** Where a thing is while it is only lifted, and where it is when it is held to a place. */
  lifts(id: string): Spot;
  /** So far up it goes along where no words are over it. */
  readonly roof?: number;
  held(goal: G, id: string): Spot | null;
  /** It is let go of there. */
  put(id: string, goal: G): void;
};
/** The buttons that are the places: `.hf-put`, of which those that can take what is lifted are seen. */
const PUT = ".hf-put:not(:disabled)";

export function useCarry<G extends string>(places: Places<G>) {
  const [carried, carry] = useState<Carried<G> | null>(null), at = useRef<Spot>({ x: 0, y: 0 }), root = useRef<HTMLDivElement>(null), finger = useRef(false), from = useRef<HTMLElement | null>(null);
  const now = useRef({ carried, places });
  now.current = { carried, places };
  const back = (): void => { if (now.current.carried?.by === "keys") from.current?.focus(); sound.skin(); carry(null); };
  const lifted = carried !== null && carried.by !== "pull";
  useEffect(() => { if (carried !== null) sound.arm({ gain: -11 }); }, [carried?.id]);
  // With the mouse it goes along until it is put somewhere; by keys the first place that can take it is asked first.
  useEffect(() => {
    if (carried === null || !lifted) return;
    const { id, by } = carried;
    const puts = (): HTMLElement[] => [...(root.current?.querySelectorAll<HTMLElement>(PUT) ?? [])].filter((e) => e.checkVisibility({ visibilityProperty: true }));
    const move = (e: PointerEvent): void => {
      if (by !== "mouse" || e.pointerType === "touch") return;
      at.current = under(now.current.places, id, e);
      const goal = now.current.places.over(id, { x: e.clientX, y: e.clientY });
      if (goal !== now.current.carried?.goal) carry({ id, goal, by });
    };
    const key = (e: KeyboardEvent): void => {
      // Something is open over the page: its keys are its own, and what is carried stays so.
      if (document.querySelector("[role=dialog]") !== null) return;
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (e.key === "Escape") back();
      else if (step !== 0) { const all = puts(), n = all.indexOf(document.activeElement as HTMLElement); all[(n + step + all.length) % all.length]?.focus(); }
      else return;
      e.preventDefault(); e.stopPropagation();
    };
    addEventListener("pointermove", move);
    addEventListener("keydown", key, true);
    if (by === "keys") puts()[0]?.focus();
    return () => { removeEventListener("pointermove", move); removeEventListener("keydown", key, true); };
  }, [carried?.id, carried?.by]);

  const onPointerDown = (id: string) => (e: Pointed<HTMLElement>): void => {
    finger.current = e.pointerType === "touch";
    if (e.button !== 0 || places.busy) return;
    const el = e.currentTarget, pointer = e.pointerId, begins = { x: e.clientX, y: e.clientY };
    let goal: G | null = null, up = false;
    const move = (m: PointerEvent): void => {
      if (m.pointerId !== pointer) return;
      if (!up && Math.hypot(m.clientX - begins.x, m.clientY - begins.y) < 9) return;
      at.current = under(now.current.places, id, m);
      const next = now.current.places.over(id, { x: m.clientX, y: m.clientY });
      if (up && next === goal) return;
      // What a finger that lay still has opened closes, and nothing opens over what is pulled.
      if (!up) { el.setPointerCapture(pointer); tips.lifted(pointer); shut(); }
      up = true; goal = next;
      carry({ id, goal, by: "pull" });
    };
    const end = (m: PointerEvent): void => {
      if (m.pointerId !== pointer) return;
      for (const [name, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) removeEventListener(name, f);
      if (!up) return;
      // The press that ends a pull is none of its own.
      addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", stop, true));
      if (goal !== null && m.type === "pointerup") now.current.places.put(id, goal); else sound.skin();
      carry(null);
    };
    for (const [name, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) addEventListener(name, f);
  };
  return {
    carried, at, root, back,
    /** It is put, and nothing is held any more. */
    rests: (): void => carry(null),
    /** For what she holds: a button. */
    thing: (id: string) => ({
      onPointerDown: onPointerDown(id),
      onClick: (e: Clicked<HTMLElement>): void => {
        e.stopPropagation();
        if (places.busy) return;
        const by = e.detail === 0 ? "keys" : finger.current ? "finger" : "mouse";
        at.current = by === "mouse" ? under(places, id, e) : places.lifts(id);
        from.current = e.currentTarget;
        shut();
        carry({ id, goal: null, by });
      },
    }),
    /** For a place: a key that comes to it holds the thing there. */
    place: (goal: G) => ({
      onFocus: (e: FocusEvent<HTMLElement>): void => {
        const { carried, places } = now.current, spot = carried === null ? null : places.held(goal, carried.id);
        if (carried?.by !== "keys" || spot === null || !e.target.matches(PUT)) return;
        at.current = spot;
        carry({ ...carried, goal });
      },
      onClick: (e: Clicked<HTMLElement>): void => { if (e.target instanceof Element && e.target.closest(PUT) !== null) { e.stopPropagation(); carry(null); } },
    }),
    /** For the page round both. */
    page: {
      /** The second press of a double one would fall on what comes next. */
      onClickCapture: (e: Clicked<HTMLElement>): void => { if (e.detail > 1) { e.preventDefault(); e.stopPropagation(); } },
      onClick: (): void => { if (now.current.carried !== null) back(); },
    },
  };
}
const stop = (e: Event): void => { e.stopPropagation(); e.preventDefault(); };
