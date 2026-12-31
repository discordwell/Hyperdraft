// A foe that gets back up, and one kept down (the line's `gotUp` and `staysDown`, mechanics/line/habits.ts), said where he
// fell: his health fills from nothing as he rises, and the rule's few words stand over him, so the answer is learned by
// giving it. The stage has him go over, lie and heave himself up (the shell's `defeat` down and `arrive` from the floor).

import type { CSSProperties, ComponentProps } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { GETS_UP_MS } from "../../../packages/shell/src/stage/timing.ts";
import { UP_SAYS } from "../mechanics/line/habits.ts";
import type { SpotTrickView } from "../mechanics/types.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { HOLD, PAID } from "./beats.tsx";
import { Deed, DeedSign } from "./cost.tsx";
import { StonePlate } from "./kerb-fight.tsx";
import { thingGlyph } from "./place-marks.ts";
import type { Fallen, Said } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { INK_EDGE, clamp01, slam, useSince } from "./sum.tsx";

/** Whether a foe has been paid and is on his way out: what he meant to do is over with it, and his plate goes as he does. */
export const walksOff = (said: Said | null | undefined, uid: number): boolean => said?.ev === "letGo" && said.foe === uid;

/** His plate is let go of under the line, and is gone as he turns his back. */
const PLATE_GOES: CSSProperties = { animation: `skate-plate-goes var(--way) linear calc(var(--way) * ${(PAID.after - 220) / 200}) both` };

/** A foe's plate; while he gets up its health runs up to what he rises with. `rising`: he has a second part, so an empty bar is not the end of him. `leaves`: he has been paid (`walksOff`). */
export function FoePlate(props: ComponentProps<typeof StonePlate> & { readonly fallen: Fallen | null; readonly rising: boolean; readonly leaves: boolean }) {
  const { fallen, rising, leaves, ...rest } = props;
  const rises = fallen !== null && fallen.up !== null && rest.plate.figure === FIG.foe(fallen.uid) ? fallen : null;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(rises);
  const hp = rises === null || t === null || still ? rest.plate.hp : Math.min(rest.plate.hp, Math.round(rises.up! * clamp01(t / (rises.ms ?? GETS_UP_MS))));
  return <StonePlate {...rest} {...(leaves && !still ? { style: { ...rest.style, ...PLATE_GOES } } : {})} plate={hp === rest.plate.hp ? rest.plate : { ...rest.plate, hp }} over={rest.plate.hp <= 0 && !rising} />;
}

const GOES_MS = 160;
/** What the words keep clear of the page's edges. */
const EDGE = 8;

/** Why he gets up again, where the place says (spots.ts `fallsShort`): its own sign, as in its corner, and how far she was of how far it takes. */
export type Short = { readonly glyph: string; readonly says: string };
/** `trick`: the place's as the step began, for that is where she landed from. */
export function shortOf(trick: SpotTrickView | null): Short | null {
  const row = trick === null ? null : rowOf(trick.key), says = row?.fallsShort?.(trick!.n) ?? null;
  return row === null || says === null ? null : { glyph: thingGlyph(row.thing), says };
}

/** The words over the foe that falls: `at` their middle, `size` their letters, kept inside a page `wide`; and `short` beside them, where he gets up. */
export function FallenWords(props: { /** What fell is only a body he sends. */ readonly sends?: boolean; readonly fallen: Fallen | null; readonly short: Short | null; /** Their middle, or with `ends` where they end. */ readonly at: { readonly x: number; readonly y: number; readonly ends?: true } | null; readonly size: number; readonly wide: number }) {
  const { fallen, at, size, wide } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(fallen);
  if (fallen === null || at === null || t === null) return null;
  const rises = fallen.up !== null;
  const stands = rises ? Math.max(fallen.ms ?? 0, GETS_UP_MS + HOLD.up) : HOLD.forGood;
  if (t < 0 || t >= stands + GOES_MS) return null;
  const words = !rises ? UP_SAYS.down : props.sends === true ? UP_SAYS.another : UP_SAYS.up, short = rises ? props.short : null;
  // Over him, or as near as their own width lets them stand.
  const across = `clamp(${EDGE - at.x}px, ${at.ends === true ? -100 : -50}%, calc(${wide - EDGE - at.x}px - 100%))`;
  return (
    <div data-fallen={rises ? "up" : "down"} aria-hidden="true" className="display" style={{ position: "absolute", left: at.x, top: at.y, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: INK_EDGE, zIndex: "var(--z-live)", pointerEvents: "none", opacity: 1 - clamp01((t - stands) / GOES_MS), transform: `translate(${across}, -50%) scale(${still ? 1 : slam(t, 1.7)})` }}>
      {short === null ? words : (
        <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3, ["--u" as string]: "1px" }}>
          {words}
          <Deed h={size * 1.2} attrs={{ "data-fallen-short": short.says }} style={{ textShadow: "none" }}><DeedSign name={short.glyph} />{short.says}</Deed>
        </span>
      )}
    </div>
  );
}
