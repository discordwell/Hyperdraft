// The end of a fight on its page. Once the last blow has been held, or the trick that ended it seen, all she plays with
// goes: her hand, the line and the foes' plates off by the bottom edge, the place's board up on its chains, what is chalked
// on the place fades. The kerb with what is hers on it comes down to the page's foot, where the next page has it, and the
// picture after it (`StageScene.travels`), so what is left to see is the two of them. As she goes down herself it goes on
// the blow, and the light goes in to her. With motion off nothing moves and the page stands as it is until it turns.

import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Point } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { CURVE, PACE } from "./pace.ts";
import type { Ends } from "./shape.tsx";

/** How far anything of hers is from the bottom edge at most, px of the page; and the place's sign from the top one. */
const OFF = { down: 420, up: -200 } as const;
/** The light goes in to her over this long, ms at Normal. */
const GOES_IN = 600;

/** What goes, and how: the board her hand lies on and every plate, and whatever bears `data-goes` (all that lies on that board does); what stands over a head (`out`), or on the place (`all-out`, whatever is in it), is too far up to leave by an edge, and goes out where it is. */
const GOING = { foot: '[data-region="kerb"]', down: ':is([data-region="band"], .plate, [data-goes=""])', up: '[data-region="place-sign"]', out: ':is([data-goes="out"], [data-goes="all-out"] > *)' } as const;

export function FightEnds(props: { readonly ends: Ends | null; /** Where she fell (table.tsx `herPlaceAtTheEnd`): she lies on her back behind it. */ readonly hero: { readonly feet: Point; readonly height: number }; /** How far the kerb comes down (kerb.tsx `kerbFalls`). */ readonly falls: number }) {
  const { speed, motion } = useSnap().shell.settings;
  const { ends, hero, falls } = props;
  if (ends === null || levelOf(motion) === "off") return null;
  const k = speedFactor[speed], h = hero.height;
  const goes = (how: keyof typeof GOING): string => `[data-region="fight"] ${GOING[how]} { animation: skate-goes-${how} ${PACE.flip * k}ms ${CURVE.fall} ${ends.after * k}ms forwards; pointer-events: none; }`;
  return (
    <>
      <style>{`@keyframes skate-goes-foot { to { translate: 0 ${falls}px; } }
@keyframes skate-goes-down { to { translate: 0 ${OFF.down}px; } }
@keyframes skate-goes-up { to { translate: 0 ${OFF.up}px; } }
@keyframes skate-goes-out { to { opacity: 0; } }
@keyframes skate-light-in { from { transform: scale(7); opacity: 0; } to { transform: none; opacity: 1; } }
${(["foot", "down", "up", "out"] as const).map(goes).join("\n")}`}</style>
      {ends.how === "lost" && (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: hero.feet.x - h * 0.95, top: hero.feet.y - h * 0.67, width: h * 1.5, height: h * 1.1, borderRadius: "50%", boxShadow: `0 0 ${h * 0.5}px 2400px rgb(4 5 12 / .82), inset 0 0 ${h * 0.4}px ${h * 0.12}px rgb(4 5 12 / .82)`, animation: `skate-light-in ${GOES_IN * k}ms ${CURVE.ride} both` }} />
        </div>
      )}
    </>
  );
}
