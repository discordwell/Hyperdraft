// What is given for nothing and one of which she takes, the cards and the parts a fight pays and Wheels's first three: a
// press chooses one, and takes none (the owner, 2026-12-12, BRIEF 5.99: a click never spends a card; his sheet, 2026-12-24).
// The one chosen is lifted, the others go back into the dark, and the tail says TAKE IT (`TakeIt`): that takes it, and so
// does a second press on it. A press on another chooses that one; a press beside them, or Escape, puts it down again.
// Regression (played by thumb at 844 by 390, 2026-12-24): one tap, meant to read it, took a card for good.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { TAP_WHOLE, TIP_ON, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CLOSER } from "./closer-names.ts";
import { useEscape } from "./escape.ts";
import { useGoneOn } from "./gone-on.ts";
import { OnTail, Tail } from "./way-on.tsx";

/** On each of them, the act that takes it: what is taken flies from there, and the others drop (takings.tsx). */
export const RAISES = "data-raises";

/** Which of the things on this page is chosen, by the act that takes it; the next page has none. */
export type Raised = { readonly up: string | null; readonly raise: (key: string) => void };
export function useRaised(): Raised {
  const { shown } = useSnap();
  const [at, setAt] = useState<{ readonly key: string; readonly shown: typeof shown } | null>(null);
  const down = useCallback(() => setAt(null), []), past = useGoneOn(at === null ? null : at.shown, down), up = at === null || past ? null : at.key;
  useEscape(up !== null, down);
  useEffect(() => {
    if (up === null) return;
    const beside = (e: MouseEvent): void => {
      if (e.detail !== 0 && e.target instanceof Element && e.target.closest(`[${RAISES}], button, [data-action-key]`) === null) down();
    };
    window.addEventListener("click", beside);
    return () => window.removeEventListener("click", beside);
  }, [down, up]);
  return { up, raise: (key) => setAt({ key, shown }) };
}

/** One of them: how it is lifted and how the others go dark is the page's rule for it (sheet.ts). `line`: what taking it does. */
export function Raise(props: { readonly k: ActionKey | null; readonly raised: Raised; readonly name: string; readonly line: string; readonly page?: string; readonly moveOn?: string; /** Taking one takes them all: none of them goes dark. */ readonly all?: boolean; /** Where it stands. */ readonly at?: CSSProperties; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { k, raised } = props, phone = useForm() === "phone", press = phone ? "Tap" : "Click";
  const store = useStore(), { offered } = useSnap();
  const legal = k !== null && offered.some((l) => l.key === k), up = legal && raised.up === k;
  const tip = useTip({ title: props.name, line: `${props.line} ${up ? `${press} it again to take ${props.all === true ? "them" : "it"}.` : `${press} it to choose it.`}` }, props.page === undefined ? {} : { page: props.page });
  return (
    <span {...{ [RAISES]: k ?? "", ...(phone ? { [TIP_ON]: "" } : {}) }} {...(up ? { "data-raised": "" } : raised.up !== null && props.all !== true ? { "data-not": "" } : {})} style={{ position: "relative", display: "flex", ...props.at }}>
      <UiButton
        control={CLOSER.at(k ?? props.name)}
        label={up ? store.nameOf(k) ?? props.name : props.name}
        disabled={!legal}
        selected={up}
        tip={tip}
        attrs={{ [TAP_WHOLE]: "", ...(up ? { "data-action-key": k, "data-action-name": store.nameOf(k) ?? props.name, ...(props.moveOn === undefined ? {} : { "data-move-on": props.moveOn }) } : { "data-tip-through": "" }) }}
        onClick={() => {
          if (k === null) return;
          if (up) store.send({ kind: "act", key: k });
          else raised.raise(k);
        }}
        style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", ...props.style }}
      >
        {props.children}
      </UiButton>
    </span>
  );
}

/** The page's way on: with one of them chosen, what takes it; before that, `children`, which takes none. `all`: one press takes them all. */
export function TakeIt(props: { readonly raised: Raised; readonly all?: boolean; readonly children: ReactNode }) {
  const { up } = props.raised;
  if (up === null) return <>{props.children}</>;
  return (
    <Tail>
      <ActionButton actionKey={up} control="take-it" moveOn="take">
        <OnTail word={props.all === true ? "Take all" : "Take it"} />
      </ActionButton>
    </Tail>
  );
}
