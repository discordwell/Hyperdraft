// The shell's page under its wiki (step-back.ts): all of it but its corner, in the shell's box and on the shell's clock.

import type { ReactNode } from "react";
import { useRef, useSyncExternalStore } from "react";
import { useStore } from "../app/context.tsx";
import type { DesignBox } from "../game.ts";
import { awayOf, useStepBack } from "./step-back.ts";
import { wiki } from "./store.ts";

export { STEP_MS, Z, pageAway } from "./step-back.ts";

/**
 * All of the page but its corner. At home it is a plain box with no place of its own among the layers, so everything on the
 * page lies over everything else as it always did. `motion`: whether it is seen going.
 */
export function StepBack(props: { readonly box: DesignBox; readonly motion: boolean; readonly children: ReactNode }) {
  const { clock } = useStore();
  const el = useRef<HTMLDivElement>(null);
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  const how = awayOf(state?.stack ?? null);
  useStepBack(el, how, { size: props.box.size, form: props.box.form ?? "desk" }, props.motion, clock);
  return (
    <div ref={el} data-region="under" inert={how !== "home"} style={{ position: "absolute", inset: 0 }}>
      {props.children}
    </div>
  );
}
