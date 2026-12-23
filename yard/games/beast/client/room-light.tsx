// The light of SCP-3125's room as he goes in (2026-12-23, asked for so): it grows out of the open door over the whole
// picture while he goes into it (table.tsx `sceneWith`), is full while the yard behind it becomes the room, and falls as what
// is in there unfolds (skin/scp_3125.ts). Drawn over the stage and every sign on it.

import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { BOSSES_LATER } from "./acts.ts";
import { run, useMoves } from "./door.tsx";
import { INTO_THE_LIGHT, LIGHT_FALLS } from "./room-door.ts";
import type { Model } from "./shape.tsx";
import { thingFigure } from "./shape.tsx";
import { ease } from "./skin/foe-pose.ts";
import type { FightLayout } from "./table.tsx";
import { standing } from "./table.tsx";

/** Late in his walk, so it meets him before the door and does not cover him halfway up the yard. */
const FROM = 560;

export function RoomLight(props: { readonly m: Pick<Model, "obs" | "shown" | "view" | "told">; readonly l: Pick<FightLayout, "stage" | "stands"> }) {
  const el = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  const pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const { m, l } = props;
  const gate = m.told?.gate;
  const door = standing(m).find((e) => e.enemy === BOSSES_LATER.enemies.door);
  // Where the door's opening is on the stage, kept for the light that falls once it is gone.
  const mouth = useRef({ x: l.stage.w * 0.9, y: l.stage.h * 0.4 });
  const s = door === undefined ? undefined : l.stands.get(thingFigure(door.uid as unknown as number));
  if (s !== undefined) mouth.current = { x: s.feet.x - l.stage.x, y: s.feet.y - l.stage.y - 0.5 * s.height };
  const part = gate === "goes" ? "grows" : gate === "in" ? "full" : "falls";
  const was = useRef<typeof part>("falls");
  useLayoutEffect(() => {
    const before = was.current;
    was.current = part;
    const node = el.current;
    if (node === null) return;
    const show = (grown: number, seen: number): void => {
      const { x, y } = mouth.current;
      const far = Math.hypot(l.stage.w, l.stage.h) * grown;
      node.style.opacity = String(seen);
      node.style.background = grown >= 1 ? "#effffc" : `radial-gradient(circle at ${x}px ${y}px, #f6ffff 0, #e4fffb ${0.55 * far}px, rgba(190, 255, 246, 0.5) ${0.8 * far}px, rgba(190, 255, 246, 0) ${far}px)`;
    };
    if (!moves || (part === "falls" && before === "falls")) return show(0, 0);
    if (part === "full") return show(1, 1);
    return run(store.clock, (now) => {
      const ms = now / pace;
      if (part === "grows") show(1.3 * ease(ms, FROM, INTO_THE_LIGHT - 40) ** 2, 1);
      else show(1, 1 - ease(ms, 0, 0.8 * LIGHT_FALLS));
      return ms < (part === "grows" ? INTO_THE_LIGHT : LIGHT_FALLS);
    });
  }, [store, moves, part]);
  return <div ref={el} data-room-light={part} aria-hidden="true" style={{ position: "absolute", left: l.stage.x, top: l.stage.y, width: l.stage.w, height: l.stage.h, opacity: 0, zIndex: "var(--z-live)", pointerEvents: "none" }} />;
}
