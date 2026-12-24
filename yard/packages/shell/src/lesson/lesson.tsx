// The box of the Tutorial that is a lesson, over the game's own fight page (play.ts): the one thing to do, in one sentence.

import { useEffect, useRef } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { levelOf } from "../stage/level.ts";
import { focusQuietly } from "../ui/Tip.tsx";

/** `covered`: the page is covered and inert (the run's introduction, a panel, a drawer, the wiki): the lesson waits. */
export function LessonLayer(props: { readonly covered: boolean }) {
  const store = useStore();
  const level = levelOf(useSnap().shell.settings.motion);
  const phone = useForm() === "phone";
  const on = useRef<HTMLButtonElement>(null);
  const said = store.lesson();
  // What goes on is under the keys as soon as it is there.
  useEffect(() => {
    if (on.current !== null) focusQuietly(on.current);
  }, [said?.good, said?.at, props.covered]);
  if (said === null || props.covered) return null;
  // Every explanation keeps clear of its words: it asks for a thing to be read, and what that thing says lay over the asking (2026-12-24).
  return (
    // No explanation lies over what it asks (2026-12-24: a sign's words covered the sentence that sent her to the sign).
    <>
      {/* A step laid anew has others on the stage: it goes dark and opens on them, as a cut does. They changed from one frame to the next, and it was not seen (2026-12-24). */}
      {said.at > 0 && level !== "off" && <div key={said.at} data-lesson-cut="" aria-hidden="true" />}
      <aside data-region="lesson" data-tip-clear="" data-waits={said.waits ?? undefined} data-good={said.good ?? undefined} data-low={said.low} data-shown={said.shown} data-form={phone ? "phone" : "desk"} aria-live="polite">
        <span>
          <small>{`${said.at + 1} of ${said.of}`}</small>
          <b className="display">{said.over}</b>
        </span>
        <p>{said.text}</p>
        <span>
          {said.buttons.map(({ word, is, go }) => (
            <button key={word} ref={is === "on" ? on : undefined} type="button" data-is={is} data-control={`lesson-${word.toLowerCase()}`} onClick={go}>
              {word}
            </button>
          ))}
        </span>
      </aside>
    </>
  );
}
