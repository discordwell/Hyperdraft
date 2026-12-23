// The lesson (game.ts `GameClient.lesson`; as asked, 2026-12-23): over the game's own fight page, one sentence under the
// bar with a mark for each step, SKIP at every moment, and a ring round what to touch now. It draws nothing of the board and takes no press but SKIP's: the store opens
// the boards and reads what each try came to (app/store.ts `openLesson`).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape, LessonNow, LessonStep } from "../game.ts";
import { LESSON_TRIES } from "../game.ts";
import { levelOf } from "../stage/level.ts";
import { drawn } from "../wiki/Tutorial.tsx";
import type { Box } from "../wiki/Tutorial.tsx";
import { useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";
import { useInputKind } from "./input.ts";

/** What the lesson says beside its steps' own sentences. */
export const LESSON_SAYS = { skip: "Skip", again: "Again." } as const;

/** `covered`: a drawer, a panel or the wiki is over the page: the lesson waits under it. */
export function LessonLayer(props: { readonly covered: boolean }) {
  const store = useStore();
  const now = useSnap().shell.lesson ?? null;
  const step = now === null ? undefined : store.game.lesson?.[now.at];
  return now === null || step === undefined || props.covered ? null : <Step now={now} step={step as LessonStep<GameShape>} />;
}

const GLOW = "@keyframes yard-lesson-glow { 50% { box-shadow: 0 0 0 6px var(--focus); opacity: 0.55; } }";
const LAYER = "calc(var(--z-flight) + 5)";

function Step({ now, step }: { readonly now: LessonNow; readonly step: LessonStep<GameShape> }) {
  const store = useStore();
  const snap = useSnap();
  const input = useInputKind();
  const phone = useForm() === "phone";
  const moves = levelOf(snap.shell.settings.motion) !== "off";
  // Nothing is asked for while a try plays.
  const at = snap.shell.busy ? [] : step.at({ model: snap.model, obs: snap.obs, input, shown: now.wrong >= LESSON_TRIES });
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ readonly top: number; readonly rings: readonly Box[] }>({ top: 0, rings: [] });
  const measure = () => {
    const box = ref.current?.offsetParent as HTMLElement | null | undefined;
    if (box === null || box === undefined) return;
    const scale = box.offsetWidth === 0 ? 1 : box.getBoundingClientRect().width / box.offsetWidth;
    const bar = drawn(box, scale, "[data-region=run-bar]")[0];
    const next = { top: (bar === undefined ? 0 : bar.y + bar.h) + (phone ? 4 : 12), rings: at.flatMap((what) => drawn(box, scale, what).slice(0, 1)) };
    setPlace((p) => (JSON.stringify(p) === JSON.stringify(next) ? p : next));
  };
  useLayoutEffect(measure);
  // What it rings moves (a card dealt, a window resized): the ring follows.
  useEffect(() => {
    const timer = setInterval(measure, 250);
    return () => clearInterval(timer);
  }, [at.join("|")]);
  return (
    <>
      <style>{GLOW}</style>
      {place.rings.map((r, i) => (
        <div key={i} data-lesson-ring={at[i]} aria-hidden="true" style={{ position: "absolute", left: r.x - 4, top: r.y - 4, width: r.w + 8, height: r.h + 8, border: "var(--stroke-heavy) solid var(--focus)", borderRadius: "var(--radius)", zIndex: LAYER, pointerEvents: "none", animation: moves ? "yard-lesson-glow 1.2s ease-in-out infinite" : undefined }} />
      ))}
      <div ref={ref} data-region="lesson" data-lesson-step={now.at} style={{ position: "absolute", top: place.top, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: LAYER, pointerEvents: "none" }}>
        <div className="tip" style={{ display: "flex", alignItems: "center", gap: phone ? 10 : 16, padding: phone ? "0 0 0 12px" : "6px 8px 6px 18px", border: "var(--stroke) solid var(--line)", boxShadow: "var(--shadow-hard)" }}>
          <span role="img" aria-label={`Step ${now.at + 1} of ${now.of}`} style={{ display: "flex", gap: phone ? 4 : 6 }}>
            {Array.from({ length: now.of }, (_, i) => (
              <i key={i} data-pip={i < now.at ? "done" : i === now.at ? "now" : ""} style={{ width: phone ? 7 : 10, height: phone ? 7 : 10, borderRadius: "50%", border: "1.5px solid currentColor", background: i < now.at ? "currentColor" : i === now.at ? "var(--focus)" : "transparent" }} />
            ))}
          </span>
          <span role="status" data-lesson-says="" style={{ fontSize: phone ? 15 : "var(--fs-xl)", lineHeight: 1.2, whiteSpace: "nowrap" }}>
            {now.wrong > 0 && <b>{LESSON_SAYS.again} </b>}
            {step.says(input)}
          </span>
          <button type="button" data-control="lesson-skip" onClick={() => store.send({ kind: "lesson", open: false })} style={{ pointerEvents: "auto", flex: "none", minHeight: phone ? 44 : 32, minWidth: phone ? 52 : 0, padding: "0 12px" }}>
            {LESSON_SAYS.skip.toUpperCase()}
          </button>
        </div>
      </div>
    </>
  );
}
