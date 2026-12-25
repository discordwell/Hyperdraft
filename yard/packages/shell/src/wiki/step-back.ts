// The page under the wiki steps back when the wiki opens and comes forward when it shuts (wiki/room.ts says where to). It is
// the page itself that is drawn there, moved as a whole and held still, never a picture of it: so it is never out of date,
// and going back is only letting it go. It takes no press meanwhile (it is inert): what is pressed there are the frame's
// own places over it (wiki/frame/Table.tsx).
//
// The owner's Mac, 2026-12-24: "one presses the book, the fight steps back, the light goes down …. Deeper in, the fight is a
// small framed picture on the shelf of tabs, and pressing it puts one back."
//
// It takes nothing of the shell's stores: a client of its own hands in its own box and its own clock (StepBack.tsx is the
// shell's, and packages/client has one of its own).

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { holdPage } from "../app/held.ts";
import type { Form, Size } from "../layout/screens.ts";
import { railOf, stoodBack } from "./room.ts";

/** How long the page is on its way back or forward, ms. */
export const STEP_MS = 190;
const EASE = "cubic-bezier(.3, .9, .3, 1)";

/** Over the frame's ground, under its light; and over its rail, where it is the picture on the way back. */
export const Z = { ground: "calc(var(--z-dialog) + 5)", table: "calc(var(--z-dialog) + 6)", frame: "calc(var(--z-dialog) + 7)", rail: "calc(var(--z-dialog) + 8)", corner: "calc(var(--z-dialog) + 9)" } as const;

/** What moves by itself on the page that steps back: all of it is held with the page's clock, but not its own way. */
const movingIn = (page: Element): readonly Animation[] =>
  document.getAnimations().filter((a) => {
    const e = a.effect as KeyframeEffect | null;
    const on = e?.target ?? null;
    return a.playState === "running" && e?.pseudoElement?.startsWith("::view-transition") !== true && on !== page && page.contains(on);
  });

/** The page's own box while the wiki is open, for the light over it (wiki/frame/Table.tsx). */
export const pageAway = (): HTMLElement | null => (typeof document === "undefined" ? null : document.querySelector<HTMLElement>("[data-away]"));

/** Where the page stands: as it is, a step back with its things lit, or as the small picture over the tabs. */
export type Away = "home" | "table" | "rail";
export const awayOf = (stack: readonly (string | null)[] | null): Away => (stack === null ? "home" : stack.at(-1) === null ? "table" : "rail");

/** Moves the page's own box `el` to where it stands, inert and held with the page's `clock` until it is home again. `motion`: whether it is seen going. */
export function useStepBack(el: RefObject<HTMLElement | null>, how: Away, box: { readonly size: Size; readonly form: Form }, motion: boolean, clock: Parameters<typeof holdPage>[0]): void {
  const { size, form } = box, rail = railOf(form);
  const letGo = useRef<(() => void) | null>(null);
  const home = useRef<ReturnType<typeof setTimeout> | null>(null);
  useLayoutEffect(() => {
    const at = el.current!, s = at.style;
    const goes = motion && !clock.frozen();
    if (how === "home") {
      if (letGo.current === null) return;
      const there = (): void => {
        home.current = null;
        s.transform = s.transition = s.clipPath = s.willChange = "";
        letGo.current?.();
        letGo.current = null;
      };
      delete at.dataset["away"];
      s.zIndex = "";
      if (!goes) return there();
      s.transition = `transform ${STEP_MS}ms ${EASE}`;
      s.transform = "none";
      home.current = setTimeout(there, STEP_MS + 20);
      return;
    }
    if (home.current !== null) clearTimeout(home.current);
    home.current = null;
    letGo.current ??= holdPage(clock, at, movingIn);
    const to = stoodBack(how, size, form);
    at.dataset["away"] = how;
    s.transformOrigin = "0 0";
    s.transition = goes ? `transform ${STEP_MS}ms ${EASE}` : "none";
    s.transform = `translate(${to.x}px, ${to.y}px) scale(${to.k})`;
    // The corners of the picture are as round as a card's, however small it is drawn.
    s.clipPath = `inset(0 round ${(how === "rail" ? 4 : 10) / to.k}px)`;
    s.zIndex = Z[how];
  }, [how, size.w, size.h, form, rail, motion, clock]);
  // The page may go with the wiki open (a test, a build that took its place): nothing is left held.
  useLayoutEffect(
    () => () => {
      if (home.current !== null) clearTimeout(home.current);
      letGo.current?.();
      letGo.current = null;
    },
    [],
  );
}
