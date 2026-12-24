import { useLayoutEffect, useRef } from "react";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { run } from "../door.tsx";
import { THUMB_AT } from "../last-door.ts";
import { ease, swell, trip } from "./foe-pose.ts";
import type { CagedScene } from "./theatre.tsx";

// The room's lamps as the door that wins the fight slams (../last-door.ts; 2026-12-23, as asked): they go out with it, catch
// once, and stay down round the cage while it is still; on a boss they go further down. Then they come up again one after
// another, from his side of the room to the far end.

/** How dark the room is: as the door hits, and while it is still. */
const DARK = { dim: { hits: 0.62, still: 0.42 }, low: { hits: 0.86, still: 0.6 } } as const;
/** From the slam, in ms: out, back for a moment, out again, and then as they stay. */
const SETTLES = 560;
const down = (ms: number, { hits, still }: { readonly hits: number; readonly still: number }): number => still * ease(ms, 0, 40) + (hits - still) * trip(ms, 0, 40, 260, SETTLES) - 0.8 * still * trip(ms, 90, 120, 150, 190);
/** The lamps: how many, how long after one the next comes up, how long each takes, and how far it flares as it catches. */
const LAMPS = { n: 5, every: 110, ms: 130, flares: 0.3 } as const;
/** When the lamp over the middle of the room comes up again, from the end of the stillness, and how long it takes. */
export const MIDDLE_LAMP = { after: THUMB_AT + 2 * LAMPS.every, ms: LAMPS.ms } as const;
const UP_BY = THUMB_AT + (LAMPS.n - 1) * LAMPS.every + 3 * LAMPS.ms;

/** Colour `rgb` across the room, as strong under each lamp as `at` says. */
const across = (rgb: string, at: (lamp: number) => number): string =>
  `linear-gradient(90deg, ${Array.from({ length: LAMPS.n }, (_, i) => `rgb(${rgb} / ${at(i).toFixed(3)}) ${((100 * (i + 0.5)) / LAMPS.n).toFixed(1)}%`).join(", ")})`;

export function LastLights(props: Pick<StageProps, "scene" | "clock" | "motion" | "replay">) {
  const { scene, clock } = props;
  const { lights, cage, rect } = scene as CagedScene;
  const now = lights === undefined || levelOf(props.motion()) === "off" ? null : lights;
  const shade = useRef<HTMLDivElement>(null), light = useRef<HTMLDivElement>(null);
  /** How dark it is, kept for the lamps to come up from. */
  const dark = useRef(0);
  useLayoutEffect(() => {
    if (now === null && dark.current === 0) return;
    const was = dark.current, p = props.replay.progress(), pace = p === null ? 1 : Math.max(0.05, p.factor / (p.rate ?? 1));
    return run(clock, (on) => {
      const ms = on / pace;
      const comes = (lamp: number): number => ms - THUMB_AT - lamp * LAMPS.every;
      if (now !== null) dark.current = down(ms, DARK[now]);
      else if (ms >= UP_BY) dark.current = 0;
      shade.current!.style.background = across("0 0 0", (i) => (now !== null ? dark.current : was * (1 - ease(comes(i), 0, LAMPS.ms))));
      light.current!.style.background = now !== null ? "none" : across("205 240 255", (i) => LAMPS.flares * swell(comes(i), 0, LAMPS.ms, 3 * LAMPS.ms));
      return ms < (now !== null ? SETTLES : UP_BY);
    });
  }, [now, clock]);
  // What light there is falls on the cage.
  const [x, w] = cage === undefined ? [rect.w / 2, rect.w / 5] : [cage.x + cage.w / 2, cage.w];
  const mask = `radial-gradient(${(1.7 * w).toFixed(0)}px ${(0.75 * rect.h).toFixed(0)}px at ${x.toFixed(0)}px ${(0.62 * rect.h).toFixed(0)}px, transparent 30%, #000)`;
  const over = { position: "absolute", inset: 0, pointerEvents: "none" } as const;
  return (
    <div data-last-lights="" aria-hidden="true" style={over}>
      <div ref={shade} style={{ ...over, maskImage: mask, WebkitMaskImage: mask }} />
      <div ref={light} style={{ ...over, mixBlendMode: "screen", maskImage: "linear-gradient(#000, transparent 85%)", WebkitMaskImage: "linear-gradient(#000, transparent 85%)" }} />
    </div>
  );
}
