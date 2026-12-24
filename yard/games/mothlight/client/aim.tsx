// A card in the air, on the desk and on a phone: what it says of the place it is held over (skin/aim.ts), and that it goes
// home, seen and heard, wherever it is let go and is not played. The shell flies home what nothing took (ui/drag.ts); what
// is left to this is a card that stays chosen, let go over open water with several foes to choose from
// (packages/shell/src/ui/hand/plays.ts `dropCard`), which stood in the hand again in one frame, and one let go on Pip,
// which stayed chosen as if it had been.

import { useLayoutEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { DragState } from "../../../packages/shell/src/ui/drag.ts";
import { BACK_MS, drags } from "../../../packages/shell/src/ui/drag.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { refusals } from "../../../packages/shell/src/ui/refused.ts";
import type { Model } from "./engine.tsx";

export type Aimed = "right" | "wrong" | "none";

/** `goes`: the places a card can be played at; one alone takes it anywhere on the water. `over`: what it is held over, null for the hand and all that is no part of the fight. */
export const aimedAt = (goes: readonly string[], over: string | null, onPip: boolean): Aimed =>
  over === null ? "none" : goes.includes(TABLE) || goes.includes(over) || (over === TABLE && goes.length === 1) ? "right" : onPip || over !== TABLE ? "wrong" : "none";

const holds = (r: Rect, { x, y }: DragState): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

type AimProps = { readonly goes: (uid: number) => readonly string[]; /** Where Pip stands, plate and all. */ readonly pip: Rect; readonly drop: () => void };

/** Draws nothing: the fight's page carries the mark. */
export function Aim(props: AimProps) {
  const at = useRef<HTMLSpanElement>(null), now = useRef(props), store = useStore();
  useLayoutEffect(() => { now.current = props; });
  useLayoutEffect(() => {
    const page = at.current!.closest<HTMLElement>('[data-region="fight"]')!;
    let held: DragState | null = null, aimed: Aimed = "none";
    /** Once the drop has done all it does and the hand is drawn as that leaves it. */
    const then = (go: () => void): void => queueMicrotask(() => queueMicrotask(go));
    const home = (s: DragState): void => void drags.comesHome(s.uid, { x: s.x - s.grab.x, y: s.y - s.grab.y, w: s.w, h: s.h }, BACK_MS);
    const landed = (s: DragState, wrong: boolean): void => {
      if (drags.getBack()?.uid === s.uid || (store.getSnapshot().model as Model).aim !== s.uid) return;
      if (!wrong) return home(s);
      refusals.clear();
      now.current.drop();
      then(() => home(s));
    };
    const look = (): void => {
      const s = drags.get();
      if (s !== null && s.from === "hand") {
        if (held === null) for (const x of ["x", "y"] as const) page.style.setProperty(`--grab-${x}`, `${s.grab[x]}px`);
        held = s;
        aimed = aimedAt(now.current.goes(s.uid), s.over, holds(now.current.pip, s));
        if (page.dataset["aim"] !== aimed) page.dataset["aim"] = aimed;
      } else if (held !== null) {
        const [was, wrong] = [held, aimed === "wrong"];
        held = null;
        delete page.dataset["aim"];
        then(() => landed(was, wrong));
      }
    };
    return drags.subscribe(look);
  }, [store]);
  return <span ref={at} hidden />;
}
