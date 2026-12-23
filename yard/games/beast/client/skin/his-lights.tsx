import { useLayoutEffect, useRef } from "react";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { laysDark } from "../all-along.ts";
import { run } from "../door.tsx";
import { LAYS } from "./room-acts.ts";
import type { CagedScene } from "./theatre.tsx";

// The lamps of the block as the Grey Man has them (2026-12-23, asked for so): out for his first blow, on with his palm on the
// Beast's face, and out once more while he is put back (`lays`). The dark lies over the room and everybody in it, and under
// the signs, so what he reads stays lit. Where he stands is his own move (room-acts.ts); his coming in has its own (../lamps.tsx).
export type HisLamps = "lays";

export function HisLights(props: Pick<StageProps, "scene" | "clock" | "motion" | "replay">) {
  const { scene, clock } = props;
  const now = levelOf(props.motion()) === "off" ? null : ((scene as CagedScene).his ?? null);
  const dark = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const show = (k: number): void => void (dark.current !== null && (dark.current.style.opacity = String(k)));
    if (now === null) return show(0);
    const p = props.replay.progress(), pace = p === null ? 1 : Math.max(0.05, p.factor / (p.rate ?? 1));
    return run(clock, (on) => {
      show(laysDark(on / pace));
      return on / pace < LAYS.ends;
    });
  }, [now, clock]);
  return <div ref={dark} data-his-lights={now ?? ""} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0, background: "#01040a" }} />;
}
