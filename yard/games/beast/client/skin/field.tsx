import { useLayoutEffect, useRef, useState } from "react";
import type { StageProps, StageScene } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { run } from "../door.tsx";
import { ZONE } from "../shape.tsx";
import { unstanced } from "./foe-acts.ts";
import { ease } from "./foe-pose.ts";
import { SMUDGE } from "./names.ts";

// SCP-3125's field (2026-12-23, as asked): while its part stands, loose or in the open cage, the room round it is drained
// of its colour and five-sided rings go out from it over the floor, and the card it takes from his hand goes into it
// (`ZONE.field`). As the door shuts on it the rings are drawn in for a moment, and then the field bursts: they fly out to
// the walls and the colour comes back behind them. Seen and not heard: the slam is the last sound before Ruth's steps.

/** Its middle in the scene's own px, and how tall it stands. */
type Spot = { readonly x: number; readonly y: number; readonly h: number };
/** Where the field comes from, or null with none in the room. */
export function fieldOf(scene: Pick<StageScene, "figures">): Spot | null {
  const part = scene.figures.find((f) => f.kind === "fighter" && unstanced(f.art)[0] === SMUDGE);
  return part === undefined ? null : { x: part.feet.x, y: part.feet.y - 0.52 * part.height, h: part.height };
}

/** The sleeping computer's tube, the one thing in the room that keeps its colours (2026-12-25): its little window has another at each edge, and one sees it. */
function tubeOf(scene: Pick<StageScene, "figures">): Spot | null {
  const desk = scene.figures.find((f) => f.art.startsWith("enemy/beast_a3_terminal"));
  return desk === undefined ? null : { x: desk.feet.x - 0.093 * desk.height, y: desk.feet.y - 0.615 * desk.height, h: 0.2 * desk.height };
}
/** Its rings: how many, how long each is on its way, and how far it gets, in the part's heights. */
const RINGS = { n: 5, ms: 5200, from: 0.42, to: 2.1 } as const;
/** From the slam: the rings are drawn in, then all of it is thrown out to the walls. */
const BURSTS = { drawn: 170, out: 620 } as const;
/** How much of the room's colour it takes, and of its light. */
const DRAINS = { colour: 0.86, light: 0.2 } as const;
const FIVE = Array.from({ length: 5 }, (_, k) => `${Math.sin((k * 2 * Math.PI) / 5).toFixed(4)},${(-Math.cos((k * 2 * Math.PI) / 5)).toFixed(4)}`).join(" ");
const over = { position: "absolute", inset: 0 } as const;

export function Field(props: Pick<StageProps, "scene" | "clock" | "motion" | "frozen" | "replay">) {
  const { scene, clock, frozen, replay } = props;
  const now = fieldOf(scene), stands = now !== null, tube = tubeOf(scene);
  const off = levelOf(props.motion()) === "off";
  const last = useRef<Spot | null>(null);
  const [burst, setBurst] = useState<Spot | null>(null);
  // A frozen page holds its idles at rest, and what a step does is still seen on it.
  const still = off || (frozen && burst === null);
  if (now !== null) last.current = now;
  useLayoutEffect(() => {
    if (stands) return setBurst(null);
    // It bursts in the step that shuts the part in: a page opened somewhere else (a run left, a save) has no field to end.
    setBurst(off || replay.progress() === null ? null : last.current);
    last.current = null;
  }, [stands]);
  const colour = useRef<HTMLDivElement>(null), light = useRef<HTMLDivElement>(null), rings = useRef<SVGSVGElement>(null);
  const shown = stands || burst !== null;
  useLayoutEffect(() => {
    if (!shown) return;
    const far = Math.hypot(scene.rect.w, scene.rect.h);
    let at = burst ?? last.current!, before = 0;
    return run(clock, (ms) => {
      // It goes with the part as that runs into the cage.
      const to = burst ?? last.current ?? at, k = still ? 1 : 1 - Math.exp((before - ms) / 160);
      before = ms;
      at = { x: at.x + (to.x - at.x) * k, y: at.y + (to.y - at.y) * k, h: at.h + (to.h - at.h) * k };
      const out = burst === null ? 0 : ease(ms, BURSTS.drawn, BURSTS.out), drawn = burst === null ? 0 : ease(ms, 0, BURSTS.drawn);
      const hole = at.h * (0.5 - 0.22 * drawn) * (1 - out) + far * out;
      const mask = `radial-gradient(circle at ${at.x.toFixed(1)}px ${at.y.toFixed(1)}px, transparent ${hole.toFixed(1)}px, #000 ${(hole * 1.35 + 1).toFixed(1)}px)`;
      const comes = burst === null && !still ? ease(ms, 0, 700) : 1;
      for (const [el, most] of [[colour.current!, DRAINS.colour], [light.current!, DRAINS.light]] as const) {
        el.style.maskImage = tube === null ? mask : `${mask}, radial-gradient(ellipse ${(1.25 * tube.h).toFixed(1)}px ${tube.h.toFixed(1)}px at ${tube.x.toFixed(1)}px ${tube.y.toFixed(1)}px, transparent 72%, #000 100%)`;
        el.style.maskComposite = "intersect";
        el.style.opacity = String(most * comes);
      }
      for (const [i, ring] of [...rings.current!.children].entries()) {
        const u = ((still ? 0 : ms) / RINGS.ms + i / RINGS.n) % 1;
        const rests = at.h * (RINGS.from + (RINGS.to - RINGS.from) * u);
        const r = burst === null ? rests : at.h * (0.55 - 0.3 * drawn) * (1 - out) + far * out * (1 - 0.11 * i);
        ring.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${(i * 14 + 26 * u + 50 * out).toFixed(1)}) scale(${r.toFixed(1)})`);
        ring.setAttribute("opacity", (burst === null ? comes * 0.5 * Math.sin(Math.PI * u) : (0.35 + 0.6 * drawn) * (1 - out) ** 1.5).toFixed(3));
      }
      if (burst === null) return !still;
      if (ms >= BURSTS.out) setBurst(null);
      return ms < BURSTS.out;
    });
  }, [shown, burst, still, clock]);
  if (!shown) return null;
  const { rect } = scene, spot = now ?? burst!;
  return (
    <div data-region="field" data-field={stands ? "stands" : "bursts"} aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden", pointerEvents: "none" }}>
      <div ref={colour} style={{ ...over, background: "#808080", mixBlendMode: "saturation" }} />
      <div ref={light} style={{ ...over, background: "#0b0a1c" }} />
      <svg ref={rings} width={rect.w} height={rect.h} style={{ ...over, display: "block" }}>
        {Array.from({ length: RINGS.n }, (_, i) => <polygon key={i} points={FIVE} fill="none" stroke="#d9d0ff" strokeWidth={2.4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <span data-zone={ZONE.field} style={{ position: "absolute", left: spot.x - 24, top: spot.y - 32, width: 48, height: 64 }} />
    </div>
  );
}
