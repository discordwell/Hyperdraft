// The ways out of the tutorial (2026-12-24, the owner: "as well as a tutorial that you can click on"). It is one fight with
// its lesson (lesson.ts), which the shell lays over whatever stands and takes away again (its app/store.ts
// `openTutorial`): BACK on the bar at every moment, SKIP on the lesson's ticket and Escape leave it. It ends by itself
// once its fight is won or lost, or its last lesson is taught and that turn has played out: come to from the title, it
// ends on the title, which then says he is ready, or offers it once more (title.tsx).

import { useEffect } from "react";
import type { Send } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { taughtAll } from "./lesson.ts";
import type { Model, Ready, Shape } from "./shape.tsx";
import { encounterOf } from "./table.tsx";
import { LEAVE_TUTORIAL } from "./words.tsx";

/** How long the board it ends on stays, ms. */
const LAST_LOOK_MS = 1200;

/** How the tutorial on the page has ended; null while it goes on, and outside it. */
export function endOf(m: Pick<Model, "view" | "lesson" | "before" | "obs">, over: boolean): Ready | null {
  if (over) return (m.view?.inner.hp ?? 1) > 0 ? "won" : "lost";
  const [was, now] = [encounterOf(m.before ?? null), encounterOf(m.obs)];
  return taughtAll(m.lesson, was !== null && now !== null && was.turn !== now.turn) ? "won" : null;
}

/** Leaves the tutorial once it has ended. */
export function useTutorialEnds(m: Model, send: Send<Shape>): void {
  const store = useStore();
  const { shell } = useSnap();
  const inIt = store.inTutorial() !== null;
  const how = !inIt || shell.busy ? null : endOf(m, store.guidedOver());
  useEffect(() => {
    if (how === null) return;
    const goes = setTimeout(() => {
      store.leaveTutorial();
      if (store.getSnapshot().shell.screen === "title") send({ kind: "local", msg: { t: "ready", how } });
    }, LAST_LOOK_MS);
    return () => clearTimeout(goes);
  }, [how, send, store]);
}

/** The way out of the tutorial on the fight's bar, there at every moment; nothing in a run. */
export function LeaveTutorial() {
  const store = useStore();
  const phone = useForm() === "phone";
  if (store.inTutorial() === null) return null;
  return (
    <TipButton words={LEAVE_TUTORIAL.tip} data-control="lesson-skip" onClick={() => store.leaveTutorial()} style={{ minWidth: PHONE.tap, minHeight: phone ? PHONE.tap : 0, padding: phone ? "0 4px" : "4px 10px", fontSize: phone ? 16 : 18 }}>
      {LEAVE_TUTORIAL.word}
    </TipButton>
  );
}
