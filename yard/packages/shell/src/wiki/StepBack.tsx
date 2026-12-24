// The page under the wiki steps back when the wiki opens and comes forward when it shuts (wiki/room.ts says where to). It is
// the page itself that is drawn there, moved as a whole and held still, never a picture of it: so it is never out of date,
// and going back is only letting it go. It takes no press meanwhile (it is inert): what is pressed there are the frame's
// own places over it (wiki/frame/Table.tsx).
//
// The owner's Mac, 2026-12-24: "one presses the book, the fight steps back, the light goes down …. Deeper in, the fight is a
// small framed picture on the shelf of tabs, and pressing it puts one back."

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useStore } from "../app/context.tsx";
import { holdPage } from "../app/held.ts";
import type { DesignBox } from "../game.ts";
import { stoodBack } from "./room.ts";
import { wiki } from "./store.ts";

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

/**
 * All of the page but its corner. At home it is a plain box with no place of its own among the layers, so everything on the
 * page lies over everything else as it always did. `motion`: whether it is seen going.
 */
export function StepBack(props: { readonly box: DesignBox; readonly motion: boolean; readonly children: ReactNode }) {
  const { clock } = useStore();
  const el = useRef<HTMLDivElement>(null);
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  const how = state === null ? "home" : state.stack.at(-1) === null ? "table" : "rail";
  const { size } = props.box, form = props.box.form ?? "desk";
  const letGo = useRef<(() => void) | null>(null);
  const home = useRef<ReturnType<typeof setTimeout> | null>(null);
  useLayoutEffect(() => {
    const at = el.current!, s = at.style;
    const goes = props.motion && !clock.frozen();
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
  }, [how, size.w, size.h, form, props.motion, clock]);
  // The page may go with the wiki open (a test, a build that took its place): nothing is left held.
  useLayoutEffect(
    () => () => {
      if (home.current !== null) clearTimeout(home.current);
      letGo.current?.();
      letGo.current = null;
    },
    [],
  );
  return (
    <div ref={el} data-region="under" inert={how !== "home"} style={{ position: "absolute", inset: 0 }}>
      {props.children}
    </div>
  );
}
