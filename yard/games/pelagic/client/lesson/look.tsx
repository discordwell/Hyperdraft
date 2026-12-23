// What a water of the lesson (waters.ts) has on the page beside its sentence, which the shell draws (packages/shell/src/
// lesson/lesson.tsx) and this file dresses: the move, shown in the water, and the way from one water to the next.

import { useLayoutEffect, useRef, useState } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { Said } from "../../../../packages/shell/src/lesson/lead.ts";
import { designRect } from "../../../../packages/shell/src/ui/drag.ts";
import { live } from "../board/live.ts";
import { dives } from "../turns.ts";

const FISH = '[data-figure-of="f1"]';
const CARD = '[data-hand-card]:not([data-cant])';
/** What is taken hold of in each water, and where it goes. */
const MOVES: Readonly<Record<string, { readonly take: string; readonly to: string }>> = {
  Strike: { take: FISH, to: '[data-drop="place:s"]' },
  Guard: { take: FISH, to: '[data-drop^="place:g"]' },
  Cards: { take: CARD, to: '[data-region="water"]' },
  Ink: { take: CARD, to: '[data-region="ink"]' },
};

/** Goes on by itself: to the next water, with everyone coming in as they do in a hunt; or, after a wrong move, back to how this one stood. */
function useTide(said: Said | null): void {
  useLayoutEffect(() => {
    const on = said?.buttons.find((b) => b.is === "on");
    if (said === null || said.good === null || on === undefined) return;
    if (said.good) dives();
    live.anew();
    on.go();
  }, [said]);
}

export function LessonLook(props: { /** Nothing is in her hand, and nothing plays. */ readonly free: boolean }) {
  const said = useStore().lesson();
  useTide(said);
  const [at, setAt] = useState<{ readonly take: Rect; readonly to: Rect } | null>(null);
  const move = said === null || said.waits !== "order" || !props.free ? null : (MOVES[said.over] ?? null);
  useLayoutEffect(() => {
    if (move === null) return setAt(null);
    const look = (): void => {
      const [take, to] = [document.querySelector(move.take), document.querySelector(move.to)];
      setAt(take === null || to === null ? null : { take: designRect(take), to: designRect(to) });
    };
    look();
    const t = setInterval(look, 250);
    return () => clearInterval(t);
  }, [move, said]);
  if (said === null) return null;
  return at === null ? null : <div data-region="lesson-move" aria-hidden="true" style={{ position: "absolute", left: at.to.x, top: at.to.y, width: at.to.w, height: at.to.h, border: "3px solid var(--game-glow)", borderRadius: "40%", boxSizing: "border-box", pointerEvents: "none", zIndex: 12 }} />;
}
