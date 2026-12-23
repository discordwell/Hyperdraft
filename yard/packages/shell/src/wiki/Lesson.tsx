// The lesson (game.ts `Lesson`): what one step asks, in one sentence at the top of the picture, a ring round what it speaks
// of, and SKIP, which is there at every moment and ends all of it. A step is done by doing it on the fight page itself; one that
// can no longer be done goes back to where it began, and a puzzle that went wrong twice shows its move. The store holds
// where the lesson is and the run that waits (app/store.ts `openLesson`).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape, LessonStep, PageKind, TutorialSeen } from "../game.ts";
import { LESSON_TRIES } from "../game.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { useInputKind } from "../app/input.ts";
import type { WindowAt } from "../ui/Frame.tsx";
import type { Box } from "./Tutorial.tsx";
import { GUIDE_WORDS, Ring, placeIn, safe, targetOf } from "./Tutorial.tsx";

/** How long what went wrong stays on the page before the step begins again, in ms. */
const LOOK = 900;

/** `covered`: a drawer or the wiki is over the page. `frame`: the window the page's picture stands in, or null for the whole box. */
export function LessonLayer(props: { readonly page: PageKind; readonly covered: boolean; readonly frame: WindowAt | null }) {
  const store = useStore();
  const snap = useSnap();
  const input = useInputKind();
  const phone = useForm() === "phone";
  const now = snap.shell.lesson;
  const steps = (store.game.lesson?.steps ?? []) as readonly LessonStep<GameShape>[];
  const step = now === null ? undefined : steps[now.at];
  const seen: TutorialSeen<GameShape> = { model: snap.model, obs: snap.obs, page: props.page, step: store.lastStep(), input, again: false };
  // In the layout's turn, so the page after the last step is never drawn.
  useLayoutEffect(() => {
    const from = store.lessonFrom();
    if (now === null || step === undefined || from === null || snap.shell.busy) return;
    if (safe(() => step.done(seen, from))) return store.lessonNext(safe(() => steps[now.at + 1]?.serves?.(seen) ?? true));
    if (!safe(() => step.missed(seen, from))) return;
    const back = setTimeout(() => store.lessonBack(), LOOK);
    return () => clearTimeout(back);
  }, [now?.at, now?.wrong, snap.shell.busy, snap.shell.revision, snap.shell.session]);
  if (now === null || step === undefined || props.covered) return null;
  const at = props.frame?.rect ?? null;
  const points = !snap.shell.busy && (step.puzzle !== true || now.wrong >= LESSON_TRIES);
  return (
    <>
      {points && <Pointer at={safeWords(() => targetOf(step, seen))} />}
      <div data-region="guide" data-lesson-step={step.id} style={{ position: "absolute", left: at?.x ?? 0, width: at?.w ?? "100%", top: (at?.y ?? 0) + (phone ? 4 : 14), display: "flex", justifyContent: "center", zIndex: "calc(var(--z-flight) + 5)", pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: phone ? 10 : 18, padding: phone ? "0 0 0 12px" : "6px 6px 6px 20px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))" }}>
          <span role="status" data-words="line" style={{ fontSize: phone ? 17 : 27, lineHeight: 1.2 }}>
            {safeWords(() => step.says(seen))}
          </span>
          <button type="button" data-control="lesson-skip" onClick={() => store.endLesson()} style={{ pointerEvents: "auto", flex: "none", minHeight: 44, minWidth: 44, padding: phone ? "0 10px" : "0 16px" }}>
            {GUIDE_WORDS.skip.toUpperCase()}
          </button>
        </div>
      </div>
    </>
  );
}

const safeWords = (f: () => string): string => {
  try {
    return f();
  } catch {
    return "";
  }
};

/** The ring round what `at` names, where it stands now; none while it is not drawn. */
function Pointer(props: { readonly at: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<Box | null>(null);
  const measure = () => {
    const box = ref.current?.offsetParent as HTMLElement | null | undefined;
    const el = props.at === "" ? null : (box?.querySelector<HTMLElement>(props.at) ?? null);
    const to = box == null || el === null ? null : placeIn(box, el);
    setPlace((p) => (p === to || (p !== null && to !== null && p.x === to.x && p.y === to.y && p.w === to.w && p.h === to.h) ? p : to));
  };
  useLayoutEffect(measure);
  // What it points at moves (a card dealt, a window resized): it follows.
  useEffect(() => {
    const timer = setInterval(measure, 250);
    return () => clearInterval(timer);
  }, [props.at]);
  return (
    <>
      <span ref={ref} aria-hidden="true" style={{ position: "absolute" }} />
      {place !== null && <Ring at={place} />}
    </>
  );
}
