// On the map she rides to the stop pressed: a push, then the dotted way at one speed with her line drawn solid behind her,
// and a dead stop in the ring, out of which the next page opens (turns.ts). The step stands still for just so long (ways.ts,
// turns.ts `HOLDS`), a press ends it, and its sound is laid on it (heard.ts `map.ride`). The movements are the sheet's (turns.ts).

import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Img } from "../../../packages/shell/src/ui/Img.tsx";
import { FIG } from "./shape.tsx";

type At = { readonly x: number; readonly y: number };

/** Her picture is so high to a stop's size, and so wide to its height; the middle of her wheels in it, as shares (final/vigil/char.player.grind). */
const TALL = 2.9, WIDE = 1040 / 1200, WHEELS = { x: 0.46, y: 0.942 } as const;

/** Her on her way over the map's own page. `size`: a stop's. `ink`: her line's. */
export function Ride(props: { readonly from: At; readonly to: At; readonly size: number; readonly line: number; readonly ink: string; /** What her line is drawn in on paper: a broader one under it. */ readonly cased: { readonly line: number; readonly ink: string } }) {
  const { from, to } = props;
  const store = useStore();
  const h = Math.round(props.size * TALL), w = Math.round(h * WIDE);
  const url = store.game.art.figure(FIG.hero, "grind") ?? store.game.art.figure(FIG.hero, "idle");
  const slope = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        {[props.cased, props].map((l, i) => (
          <line key={i} data-rides-line="" x1={from.x} y1={from.y} x2={to.x} y2={to.y} pathLength={1} strokeDasharray={1} stroke={l.ink} strokeWidth={l.line} strokeLinecap="round" />
        ))}
      </svg>
      <div data-rides="" style={{ position: "absolute", left: from.x, top: from.y, width: 0, height: 0, ["--dx" as string]: `${to.x - from.x}px`, ["--dy" as string]: `${to.y - from.y}px` }}>
        {url !== null && <Img src={url} style={{ position: "absolute", left: -w * WHEELS.x, top: -h * WHEELS.y, width: w, height: h, maxWidth: "none", transformOrigin: `${WHEELS.x * 100}% ${WHEELS.y * 100}%`, rotate: `${slope}deg` }} />}
      </div>
    </div>
  );
}
