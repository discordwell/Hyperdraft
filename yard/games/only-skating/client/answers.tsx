// The sign over a foe's head answers as he draws back for the blow it promised, so that one sees whose blow is coming and
// how hard it is before it lands.

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Draws } from "./shape.tsx";
import { FIG } from "./shape.tsx";

/** How long it takes over it, ms at Normal, and how far up it goes. */
const ANSWERS = { ms: 260, up: 7 } as const;

/** What stands over him goes out as he sets off, once it has answered: it would be left hanging where he stood. */
export const goesOut = (draws: Draws | null | undefined, uid: number): CSSProperties => (draws?.struck.includes(uid) === true ? { opacity: 0, pointerEvents: "none", transition: `opacity ${ANSWERS.ms / 2}ms ease-out ${ANSWERS.ms / 2}ms` } : {});

export function SignAnswers(props: { readonly draws: Draws | null }) {
  const { draws } = props;
  const store = useStore();
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const here = useRef<HTMLSpanElement>(null);
  const foe = draws?.foe ?? null, when = draws === null ? null : `${draws.replay}:${draws.at}`;
  useEffect(() => {
    if (foe === null || when === null || still) return;
    const sign = here.current?.closest('[data-region="fight"]')?.querySelector(`[data-intent-of="${FIG.foe(foe)}"]`);
    const goes = sign?.animate?.([{ translate: "0 0", filter: "none" }, { translate: `0 ${-ANSWERS.up}px`, filter: "brightness(1.7)", offset: 0.4 }, { translate: "0 0", filter: "none" }], { duration: ANSWERS.ms * (store.replayer.progress()?.factor ?? 1), easing: "ease-out" });
    return () => goes?.cancel();
  }, [store, foe, when, still]);
  return <span ref={here} hidden />;
}
