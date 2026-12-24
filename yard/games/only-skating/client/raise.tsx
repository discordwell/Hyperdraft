// What a finger takes for nothing on a phone, the cards and the parts a fight pays: its first tap raises one to be read, with
// TAKE on it and the others back in the dark, and the second takes it, as in the hand (the owner, 2026-12-12, BRIEF 5.99: a
// tap never spends a card). A tap on another raises that one, a tap beside them puts it down. Regression (played by thumb at
// 844 by 390, 2026-12-24): one tap, meant to read it, took a card for good.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BARE } from "./closer.tsx";
import { CLOSER } from "./closer-names.ts";

/** On each of them, the act that takes it: what is taken flies from there, and the others drop (takings.tsx). */
export const RAISES = "data-raises";
/** What says TAKE on the one raised, which stays behind when that flies. */
export const TAB = "data-take-tab";

/** Which of the things on this page is raised, by the act that takes it; the next page has none. */
export type Raised = { readonly up: string | null; readonly raise: (key: string) => void };
export function useRaised(): Raised {
  const { shown } = useSnap();
  const [at, setAt] = useState<{ readonly key: string; readonly shown: typeof shown } | null>(null);
  const up = at !== null && at.shown === shown ? at.key : null;
  useEffect(() => {
    if (up === null) return;
    const beside = (e: MouseEvent): void => {
      if (e.detail !== 0 && e.target instanceof Element && e.target.closest(`[${RAISES}], button, [data-action-key]`) === null) setAt(null);
    };
    window.addEventListener("click", beside);
    return () => window.removeEventListener("click", beside);
  }, [up]);
  return { up, raise: (key) => setAt({ key, shown }) };
}

/** How far TAKE hangs out under what is raised, in px. */
const TAB_OUT = 13;
/**
 * How much a thing `tall` px high grows when it is raised, `most` where the page has the room under it (`free`, px), and
 * how far TAKE hangs out there. More than that and the page began to scroll under the finger: at 712 by 300 the first tap
 * on a card brought up the way down over the words it was tapped for (2026-12-24).
 */
export function raisedIn(free: number, tall: number, most: number): { readonly grows: number; readonly out: number } {
  const grows = Math.max(1, Math.min(most, (free + tall) / (tall + TAB_OUT)));
  return { grows, out: Math.max(0, Math.min(TAB_OUT, free / grows)) };
}

/** One of them. `grows`: how much larger it is once it is raised, from where it stands (`about`). `out`: how far TAKE hangs out under it. */
export function Raise(props: { readonly k: ActionKey | null; readonly raised: Raised; readonly name: string; readonly line: string; readonly page?: string; readonly grows: number; readonly out?: number; readonly about?: string; readonly moveOn?: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { k, raised } = props;
  const store = useStore(), { offered } = useSnap();
  const legal = k !== null && offered.some((l) => l.key === k), up = legal && raised.up === k;
  const tip = useTip({ title: props.name, line: `${props.line} ${up ? "Tap it again to take it." : "The first tap only raises it."}` }, props.page === undefined ? {} : { page: props.page });
  return (
    <span {...{ [RAISES]: k ?? "" }} {...(up ? { "data-raised": "" } : {})} style={{ position: "relative", display: "flex", zIndex: up ? 2 : 0, transformOrigin: props.about ?? "50% 50%", scale: String(up ? props.grows : 1), transition: "scale 140ms ease-out, filter 120ms", ...(raised.up !== null && !up ? { filter: "brightness(0.5)" } : {}) }}>
      <UiButton
        control={CLOSER.at(k ?? props.name)}
        label={up ? store.nameOf(k) ?? props.name : props.name}
        disabled={!legal}
        tip={tip}
        attrs={{ [TAP_WHOLE]: "", ...(up ? { "data-action-key": k, "data-action-name": store.nameOf(k) ?? props.name, ...(props.moveOn === undefined ? {} : { "data-move-on": props.moveOn }) } : { "data-tip-through": "" }) }}
        onClick={() => (k === null ? undefined : up ? store.send({ kind: "act", key: k }) : raised.raise(k))}
        style={{ ...BARE, minHeight: 0, minWidth: 0, textTransform: "none", ...props.style }}
      >
        {props.children}
        {up && (
          <span className="display" aria-hidden="true" {...{ [TAB]: "" }} style={{ position: "absolute", left: "50%", bottom: -(props.out ?? TAB_OUT), transform: `translateX(-50%) scale(${1 / props.grows})`, transformOrigin: "50% 100%", padding: "5px 22px 6px", borderRadius: "var(--radius)", background: "var(--hot)", color: "var(--on-hot)", border: "2px solid var(--ink)", fontSize: "var(--fs-lg)", lineHeight: 1, whiteSpace: "nowrap", textTransform: "uppercase" }}>
            Take
          </span>
        )}
      </UiButton>
    </span>
  );
}
