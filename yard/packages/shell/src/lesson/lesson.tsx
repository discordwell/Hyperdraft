// The first lesson's box, over the game's own fight page (play.ts): the one thing to do, in one sentence. The lesson comes
// by itself once, before the first fight of a browser that has neither finished nor skipped it; a page under test hooks
// has it only when asked.

import { useEffect, useLayoutEffect, useRef } from "react";
import type { GameShape, PageKind } from "../game.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { Store } from "../app/store.ts";
import { focusQuietly } from "../ui/Tip.tsx";
import { readGuide } from "../wiki/Tutorial.tsx";
import { lessonLeft, playLesson } from "./play.ts";

/** Whether somebody has played here: a run is behind him, or the guide beside a fight was left. The lesson is not laid before him unasked. */
export const hasPlayed = (store: Store<GameShape>): boolean => store.past.last.length > 0 || readGuide(store.deviceStore(), store.game.ns) === "done";

/** `covered`: the page is covered and inert (the run's introduction, a panel, a drawer, the wiki): the lesson waits. */
export function LessonLayer(props: { readonly page: PageKind; readonly covered: boolean }) {
  const store = useStore();
  const { obs, shell } = useSnap();
  const phone = useForm() === "phone";
  const on = useRef<HTMLButtonElement>(null);
  const { lesson } = store.game;
  const due = lesson !== undefined && !props.covered && props.page === "fight" && shell.mode === "run" && !shell.busy && obs !== null && !("__yard" in globalThis) && !lessonLeft(store) && !hasPlayed(store) && (lesson.at(obs)?.turn ?? 2) <= 1;
  // Before the page is painted: the run's own board is not seen under it.
  useLayoutEffect(() => {
    if (due) playLesson(store);
  }, [due, store]);
  const said = store.lesson();
  // What goes on is under the keys as soon as it is there.
  useEffect(() => {
    if (on.current !== null) focusQuietly(on.current);
  }, [said?.good, said?.at, props.covered]);
  if (said === null || props.covered) return null;
  return (
    <aside data-region="lesson" data-waits={said.waits ?? undefined} data-good={said.good ?? undefined} data-low={said.low} data-form={phone ? "phone" : "desk"} aria-live="polite">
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
  );
}
