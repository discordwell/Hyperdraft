// The picture of an Unknown over the slope's page, answering the way that ended it (answers.ts), and then gone away to her
// stop there. A press on what stands round the page goes through at once; one on the picture only sends it away, for what
// lies under it was not seen.

import { useEffect, useRef, useState } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Answers } from "./answers.ts";
import { answers, useHeard } from "./answers.ts";
import type { Model, PgObs, Took } from "./shape.tsx";
import { MetHere, Water, metOf, underHer } from "./stops.tsx";

/** How long the picture takes to go away to her stop, in ms, once it has answered. */
const GOES = 300;
const LOOK = `
@keyframes pelagic-answered{55%,to{opacity:0}to{opacity:0;transform:scale(.16)}}
[data-region="deed"]{transform-origin:var(--her-x,50%) var(--her-y,50%);animation:pelagic-answered ${GOES}ms var(--answers) cubic-bezier(.3,.3,.3,1) both}
[data-region="run"]:has(~ [data-region="deed"]){transform-origin:var(--her-in-x,50%) var(--her-in-y,50%);animation:pelagic-stands-back ${GOES + 100}ms var(--answers) cubic-bezier(.2,.7,.2,1) backwards}
@keyframes pelagic-sent-away{to{opacity:0;transform:scale(.4)}}
[data-region="deed"][data-goes]{animation:pelagic-sent-away 160ms cubic-bezier(.3,.3,.3,1) both}
[data-region="deed"][data-goes="let"]{pointer-events:none}
`;

/** The ways answered here already: the slope drawn anew, as he comes back from a drawer, does not say one again. */
const done = new WeakSet<Took>();
/** Whether the picture of the way she took stands over the slope now, and what ends it. */
export function useAnswer(m: Model): { readonly now: Answers | null; readonly end: () => void } {
  const [, again] = useState<Took | null>(null);
  const now = answers(m);
  return { now: now === null || done.has(now.took) ? null : now, end: () => now !== null && (done.add(now.took), again(now.took)) };
}

/** The picture of the Unknown she stands at over the slope's page, as it answers the way she took. */
export function Answer(props: { readonly m: Model; readonly o: PgObs; readonly box: DesignBox; readonly now: Answers; readonly end: () => void }) {
  const { m, o, box, now, end } = props;
  // Pressed away, it lies under the finger until that is up: a press that began on it is not the slope's, and the next one is.
  const [goes, go] = useState<"" | "held" | "let">("");
  const out = useRef(false);
  useHeard(now);
  useEffect(() => {
    const down = (): void => go((was) => (was === "let" ? was : "held"));
    const up = (): void => void setTimeout(() => (out.current ? end() : go((was) => (was === "held" ? "let" : was))));
    const key = (): void => go((was) => was || "let");
    window.addEventListener("pointerdown", down, { capture: true, passive: true });
    window.addEventListener("pointerup", up, { capture: true, passive: true });
    window.addEventListener("pointercancel", up, { capture: true, passive: true });
    window.addEventListener("keydown", key, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", down, { capture: true });
      window.removeEventListener("pointerup", up, { capture: true });
      window.removeEventListener("pointercancel", up, { capture: true });
      window.removeEventListener("keydown", key, { capture: true });
    };
  });
  const { w, h } = box.size;
  return (
    <div aria-hidden="true" data-region="deed" {...(goes === "" ? {} : { "data-goes": goes })} onAnimationEnd={(e) => e.target === e.currentTarget && (goes === "held" ? (out.current = true) : end())} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", background: "var(--ink)", ["--answers" as string]: `${now.ms}ms` }}>
      <style>{LOOK}</style>
      <Water m={m} o={o} box={box} behind={undefined} />
      <MetHere m={m} met={metOf(box, now.took.piece)} took={now} />
    </div>
  );
}
/** Where her health stands while it does. */
export const herThen = (box: DesignBox, piece: string) => underHer(piece, metOf(box, piece).picture);
