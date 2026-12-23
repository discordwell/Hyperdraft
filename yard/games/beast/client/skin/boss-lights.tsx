import { useLayoutEffect, useRef } from "react";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { run } from "../door.tsx";
import { ease, trip } from "./foe-pose.ts";
import type { CagedScene } from "./theatre.tsx";

// The room's lights as a boss's last door slams (../boss-door.ts; 2026-12-23, as asked): they go out with it, catch once,
// and stay low round the cage he is shut in for as long as nothing is heard. They come up again as his cell is carried off.

/** How dark the room is: as the door hits, and while it is quiet. */
const DARK = { hits: 0.86, quiet: 0.6 } as const;
/** From the slam, in ms: out, back for a moment, out again, and then as low as they stay. And how long they take to come up. */
const SETTLES = 560, COMES_UP = 420;
const dark = (ms: number): number => DARK.quiet * ease(ms, 0, 40) + (DARK.hits - DARK.quiet) * trip(ms, 0, 40, 260, SETTLES) - 0.5 * trip(ms, 90, 120, 150, 190);

export function BossLights(props: Pick<StageProps, "scene" | "clock" | "motion">) {
  const { scene, clock } = props;
  const { lights, cage, rect } = scene as CagedScene;
  const low = lights === "low" && levelOf(props.motion()) !== "off";
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const at = el.current!, was = Number(at.style.opacity);
    if (!low && was === 0) return;
    return run(clock, (ms) => {
      at.style.opacity = (low ? dark(ms) : was * (1 - ease(ms, 0, COMES_UP))).toFixed(3);
      return ms < (low ? SETTLES : COMES_UP);
    });
  }, [low, clock]);
  // What light there is falls on the cage.
  const [x, w] = cage === undefined ? [rect.w / 2, rect.w / 5] : [cage.x + cage.w / 2, cage.w];
  return <div ref={el} data-boss-lights="" aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0, pointerEvents: "none", background: `radial-gradient(${(1.7 * w).toFixed(0)}px ${(0.75 * rect.h).toFixed(0)}px at ${x.toFixed(0)}px ${(0.62 * rect.h).toFixed(0)}px, transparent 30%, #000)` }} />;
}
