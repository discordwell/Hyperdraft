// A status gained goes to its own sign on the plate (2026-12-23, as asked: "0 to 160 ms he draws himself up, 160 to 420 the
// fist flies from his chest to its own sign on the plate, which jumps as it takes the new number"). A pale fist faded in at
// a foe's feet, sank over his health and hid it, and he did not stir. He draws himself up in rail/bearing.ts, the sign
// flies behind the plate's face in rail/signs.ts, and what the plate shows of it waits here till it is there.

import { useEffect, useRef, useState } from "react";
import type { StampDrawn, StampLook } from "../../../packages/shell/src/stage/fx/numbers.ts";
import { COAL_MS, CoalThrown } from "./coal.tsx";

/** When the sign leaves his chest and when it is at its place, how long that jumps, ms at Normal. */
export const GAIN_MS = { leaves: 160, lands: 420, jumps: 170 } as const;
/** How far up the sign on the plate jumps, as a share of its size. */
const JUMP = 0.55;

/** How long each sign was kept at its owner's chest because he was still on his way home from a blow (rail/signs.ts), ms at Normal. */
const kept = new Map<string, number>();
export const keeps = (who: string, glyph: string, ms: number): void => void (ms === 0 ? kept.delete(`${who} ${glyph}`) : kept.set(`${who} ${glyph}`, ms));

/** The mark a status is on a figure's plate, by selector. */
export const signOf = (who: string, glyph: string): string => `[data-status-of="${CSS.escape(who)}"][data-status="${CSS.escape(glyph)}"]`;
const COUNT = ' [style] > span:last-child';

/** A count as it stood before `delta` more came: "+3" after 1 more was "+2"; null where the sign was not there. */
export function countBefore(now: string, delta: number): string | null {
  const m = /^(\+?)(\d+)$/.exec(now.trim());
  if (m === null) return null;
  const was = Number(m[2]) - delta;
  return was <= 0 ? null : `${m[1]}${was}`;
}

/** The plate's own sign while more of it is under way: as it was till that lands, then a jump with the new number. */
function Sign(props: StampDrawn) {
  const { who, glyph, delta } = props;
  const age = props.age - (kept.get(`${who} ${glyph}`) ?? 0);
  const sign = signOf(who, glyph);
  // What it said before, as soon as the plate has the new count.
  const [was, setWas] = useState<string | null>(null);
  const read = useRef(false);
  useEffect(() => {
    if (read.current) return;
    const count = document.querySelector(`${sign}${COUNT}`);
    if (count === null) return;
    read.current = true;
    setWas(countBefore(count.textContent ?? "", delta));
  });
  if (age < GAIN_MS.lands) {
    const before = was === null ? `${sign}{visibility:hidden}` : `${sign}${COUNT}{visibility:hidden;position:relative}${sign}${COUNT}::after{content:"${was}";visibility:visible;position:absolute;right:0;top:0}`;
    return <style>{before}</style>;
  }
  const u = Math.min(1, (age - GAIN_MS.lands) / GAIN_MS.jumps);
  return u >= 1 ? null : <style>{`${sign}{position:relative;z-index:1;scale:${(1 + JUMP * (1 - u) ** 2).toFixed(3)}}`}</style>;
}

/** Coal is thrown, and lands on the draw pile (coal.tsx); any other status goes to its sign. */
const Draw = (props: StampDrawn) => (props.glyph === "cinder" ? <CoalThrown delta={props.delta} age={props.age} /> : <Sign {...props} />);

export const stamps: StampLook = { stands: Math.max(GAIN_MS.lands + GAIN_MS.jumps, COAL_MS.flies + 5 * COAL_MS.each + COAL_MS.gives), Draw };
