// The end of a fight on its page: as the last blow lands, his or hers, all she plays with goes off by the bottom edge, so
// what is left to see is the two of them; and as she goes down the light goes in to her. With motion off nothing moves and
// the page stands as it is until it turns.

import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Point } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { CURVE, PACE } from "./pace.ts";
import type { Model } from "./shape.tsx";

/** How far anything of hers is from the bottom edge at most, px of the page. */
const OFF = 420;
/** The light goes in to her over this long, ms at Normal. */
const GOES_IN = 600;

/** What goes: the hand's band and every plate, and whatever bears `data-goes`; what stands over a head (`data-goes="out"`) is too far up to leave by the edge, and goes out where it is. */
const GOING = ':is([data-region="band"], .plate, [data-goes=""])';

export function FightEnds(props: { readonly ends: Model["ends"]; readonly hero: { readonly feet: Point; readonly height: number } }) {
  const { speed, motion } = useSnap().shell.settings;
  const { ends, hero } = props;
  if (ends == null || levelOf(motion) === "off") return null;
  const k = speedFactor[speed], h = hero.height;
  return (
    <>
      <style>{`@keyframes skate-goes { to { translate: 0 ${OFF}px; } }
@keyframes skate-goes-out { to { opacity: 0; } }
@keyframes skate-light-in { from { transform: scale(7); opacity: 0; } to { transform: none; opacity: 1; } }
[data-region="fight"] ${GOING} { animation: skate-goes ${PACE.flip * k}ms ${CURVE.fall} forwards; pointer-events: none; }
[data-region="fight"] [data-goes="out"] { animation: skate-goes-out ${PACE.flip * k}ms ${CURVE.fall} forwards; pointer-events: none; }`}</style>
      {ends === "lost" && (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: hero.feet.x - h * 0.75, top: hero.feet.y - h * 0.85, width: h * 1.5, height: h * 1.1, borderRadius: "50%", boxShadow: `0 0 ${h * 0.5}px 2400px rgb(4 5 12 / .82), inset 0 0 ${h * 0.4}px ${h * 0.12}px rgb(4 5 12 / .82)`, animation: `skate-light-in ${GOES_IN * k}ms ${CURVE.ride} both` }} />
        </div>
      )}
    </>
  );
}
