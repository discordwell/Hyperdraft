// A foe that gets back up, and one kept down (the line's `gotUp` and `staysDown`, mechanics/line/habits.ts), said where he
// fell: his health fills from nothing as he rises, and the rule's few words stand over him, so the answer is learned by
// giving it. The stage has him go over, lie and heave himself up (the shell's `defeat` down and `arrive` from the floor).

import type { CSSProperties, ComponentProps } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { GETS_UP_MS } from "../../../packages/shell/src/stage/timing.ts";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { UP_SAYS } from "../mechanics/line/habits.ts";
import { HOLD, PAID } from "./beats.tsx";
import type { Fallen, Said } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { INK_EDGE, clamp01, slam, useSince } from "./sum.tsx";

/** Whether a foe has been paid and is on his way out: what he meant to do is over with it, and his plate goes as he does. */
export const walksOff = (said: Said | null | undefined, uid: number): boolean => said?.ev === "letGo" && said.foe === uid;

/** His plate is let go of once his back is turned, and is gone before he is. */
const PLATE_GOES: CSSProperties = { animation: `skate-plate-goes calc(var(--way) * 2.5) linear calc(var(--way) * ${(PAID.after + PAID.ms * 0.16) / 200}) both` };

/** A foe's plate; while he gets up its health runs up to what he rises with. `rising`: he has a second part, so an empty bar is not the end of him. `leaves`: he has been paid (`walksOff`). */
export function FoePlate(props: ComponentProps<typeof Plate> & { readonly fallen: Fallen | null; readonly rising: boolean; readonly leaves: boolean }) {
  const { fallen, rising, leaves, ...rest } = props;
  const rises = fallen !== null && fallen.up !== null && rest.plate.figure === FIG.foe(fallen.uid) ? fallen : null;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(rises);
  const hp = rises === null || t === null || still ? rest.plate.hp : Math.min(rest.plate.hp, Math.round(rises.up! * clamp01(t / GETS_UP_MS)));
  return <Plate {...rest} {...(leaves && !still ? { style: { ...rest.style, ...PLATE_GOES } } : {})} plate={hp === rest.plate.hp ? rest.plate : { ...rest.plate, hp }} over={rest.plate.hp <= 0 && !rising} />;
}

const GOES_MS = 160;
/** What the words keep clear of the page's edges. */
const EDGE = 8;

/** The words over the foe that falls: `at` their middle, `size` their letters, kept inside a page `wide`. */
export function FallenWords(props: { readonly fallen: Fallen | null; readonly at: { readonly x: number; readonly y: number }; readonly size: number; readonly wide: number }) {
  const { fallen, at, size, wide } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(fallen);
  if (fallen === null || t === null) return null;
  const rises = fallen.up !== null;
  const stands = rises ? GETS_UP_MS + HOLD.up : HOLD.forGood;
  if (t < 0 || t >= stands + GOES_MS) return null;
  const words = rises ? UP_SAYS.up : UP_SAYS.down;
  // Over him, or as near as their own width lets them stand.
  const across = `clamp(${EDGE - at.x}px, -50%, calc(${wide - EDGE - at.x}px - 100%))`;
  return (
    <div data-fallen={rises ? "up" : "down"} aria-hidden="true" className="display" style={{ position: "absolute", left: at.x, top: at.y, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: INK_EDGE, zIndex: "var(--z-live)", pointerEvents: "none", opacity: 1 - clamp01((t - stands) / GOES_MS), transform: `translate(${across}, -50%) scale(${still ? 1 : slam(t, 1.7)})` }}>
      {words}
    </div>
  );
}
