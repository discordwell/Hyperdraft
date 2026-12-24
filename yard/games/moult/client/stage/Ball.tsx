// The Dor's ball, on the ground between her and it (mechanics/beasts/wood.ts `ball`): it stands where the fight has rolled it, what
// whoever it reaches will get is written on it, and while a card is held a ring shows where that card would leave it.

import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { BeastsView } from "../../mechanics/beasts.ts";
import { INK } from "../inks.ts";
import type { Placed } from "../table.tsx";
import { LEAVES } from "./leaves.ts";

/** Its half width against her height, and what each point of its weight adds; how far before her feet it lies when it has got to her. */
const HALF = 0.12, EACH = 0.0014, HERS = 0.3;
const ROLLS_MS = 620;

export function Ball(props: { readonly ball: NonNullable<BeastsView["ball"]>; /** Where the held card would leave it. */ readonly then: number | null; readonly her: Placed; readonly foe: Placed; /** Its owner, as he is called in a sentence. */ readonly who: string; readonly floor: number; readonly held: boolean; /** Their turn is being told: it is on its way. */ readonly rolls: boolean }) {
  const { ball, then, her, foe, floor, held, rolls } = props, r = (HALF + EACH * ball.weight) * her.height;
  const from = her.feet.x + HERS * her.height + r, to = Math.max(from, foe.feet.x - foe.before - r * 0.5);
  const at = (n: number): number => to - (to - from) * Math.min(1, n / ball.far);
  const reaches = ball.n + ball.back >= ball.far, x = at(rolls ? Math.min(ball.far, ball.n + ball.back) : ball.n);
  const tip = useTip({ title: "The ball", line: `${ball.n === 0 ? `It is at ${props.who}` : `${ball.n} more damage rolls it over ${props.who} for ${ball.weight}`}. As the turn ends it ${reaches ? `rolls over you for ${ball.weight}` : `comes ${ball.back} toward you`}.` }, { focusable: true });
  return (
    <>
      {then !== null && then !== ball.n && <span data-region="ball-then" aria-hidden="true" style={{ position: "absolute", left: at(then) - r, top: floor - 2 * r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `3px dashed ${INK.iron}`, outline: `2px solid ${INK.flake}`, boxSizing: "border-box", pointerEvents: "none" }} />}
      <span {...tip} data-region="ball" role="img" aria-label={`The ball, ${ball.weight}`} style={{ position: "absolute", left: 0, top: floor - 2 * r, width: 2 * r, height: 2 * r, transform: `translateX(${x - r}px)`, transition: `transform ${ROLLS_MS}ms cubic-bezier(.3,0,.3,1)`, pointerEvents: held ? "none" : "auto" }}>
        <img src={LEAVES["cast/dor-ball"]!.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: 2 * r, height: 2 * r, maxWidth: "none", transform: `rotate(${(x / r) * 57.3}deg)`, transition: `transform ${ROLLS_MS}ms cubic-bezier(.3,0,.3,1)` }} />
        <span className="display" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: r * 0.95, lineHeight: 1, color: "#f4ead2", textShadow: "0 0 4px #20282b, 0 0 4px #20282b, 0 2px 3px #20282b" }}>{ball.weight}</span>
      </span>
    </>
  );
}
