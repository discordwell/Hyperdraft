// What an Unknown's picture answers when she has taken a way (skin/unknowns/deeds.ts): she does it, there where she stands, and
// the light stays on. Where the way asks for a card to take, the picture answers beside the cards; where it asks for one of
// hers, it answers first and they come after it; and where the way was all, it answers over the slope (answer.tsx). Nothing
// waits for it: a press ends what it holds up.

import { useEffect, useState } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { HOMING, PLACE } from "../audio/touch.ts";
import { deeds } from "../skin/unknowns/deeds.ts";
import { paceOf } from "./pace.ts";
import type { Model, Took } from "./shape.tsx";

const frozen = (): boolean => typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
/** The way whose picture answers, how fast and for how long. */
export type Answers = { readonly took: Took; readonly pace: number; readonly ms: number };
/** The one she took to come here, or null: none, it has no answer of its own, he has gone back to here, or nothing moves. */
export function answers(m: Pick<Model, "local" | "shell">): Answers | null {
  const took = m.local.took ?? null, told = took === null ? undefined : deeds[took.piece]?.[took.way], pace = paceOf(m.shell.settings);
  return took === null || told === undefined || pace === 0 || m.shell.back === true || frozen() ? null : { took, pace, ms: told.ms * pace };
}

const heard = new WeakSet<Took>();
/** What is heard of an answer, once, each sound as it is seen. */
export function useHeard(now: Answers | null): void {
  const took = now?.took ?? null, pace = now?.pace ?? 1;
  useEffect(() => {
    if (took === null || heard.has(took)) return;
    heard.add(took);
    for (const [at, sound] of deeds[took.piece]?.[took.way]?.heard ?? []) setTimeout(() => sayTouch("back", { kind: "control", id: `${sound.startsWith("place.") ? PLACE : HOMING}${sound}` }), at * pace);
  }, [took, pace]);
}

/** Whether what comes after an answer waits for it still: until it is over, or he presses anything. */
export function useWaits(now: Answers | null): boolean {
  const [over, end] = useState<Took | null>(null);
  const took = now?.took ?? null, ms = now?.ms ?? 0, waits = took !== null && over !== took;
  useEffect(() => {
    if (!waits) return;
    const done = (): void => end(took), t = setTimeout(done, ms);
    window.addEventListener("pointerdown", done, { capture: true, passive: true });
    window.addEventListener("keydown", done, { capture: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", done, { capture: true });
      window.removeEventListener("keydown", done, { capture: true });
    };
  }, [waits, took, ms]);
  return waits;
}
