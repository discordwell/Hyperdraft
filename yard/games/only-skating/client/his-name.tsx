// The name of one of the gods' daemons as he comes in at his own stop, sprayed across the sky by somebody who was here before her
// and has met him: once, for as long as one reads it. In Act 1 they stand there as the fight begins; later his people come
// first, and the name is his when he steps in himself. A picture, never a control.

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { useStore, useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { DaemonKey } from "../mechanics/debt/daemons.ts";
import { NAMES, SIZES } from "../mechanics/debt/daemons.ts";
import type { FightMech } from "./shape.tsx";
import { PALETTE } from "./skin/inks.ts";
import { measured, picture, word } from "./sprayed.tsx";

/** In a drawing of its own: how high the letters are, what is between two of them, how wide the can is, and the edge round it. */
const LETTER = { high: 150, gap: 0.19, can: 23, edge: 46 } as const;
/** How long it takes to be written, how long it stands, and how long it takes to go, ms. */
const WRITES = 620, STANDS = 1900, GOES = 420;

/** A name as a picture, and its size. */
function sprayedName(name: string): { readonly url: string; readonly w: number; readonly h: number } {
  const { high, gap, can, edge } = LETTER, text = name.toUpperCase().replace(/’/g, "'"), { wide } = measured(text, 0, high, gap), w = wide + 2 * edge, h = high + 2 * edge;
  return { url: picture(w, h, 3, 13, [[can, word(text, edge, edge, high, gap)]], PALETTE.bone), w, h };
}

/** Who of a fight at his own stop is the one it is named for, and his uid: the biggest who stands there; null elsewhere, and while his people are there alone. */
export function himself(mech: Pick<FightMech, "debt"> | null, act: number): { readonly key: DaemonKey; readonly uid: number } | null {
  if (mech?.debt.here?.is !== "him") return null;
  const size = SIZES[Math.min(SIZES.length, Math.max(1, act)) - 1], him = mech.debt.daemons.find((d) => d.size === size);
  return him === undefined ? null : { key: him.key as DaemonKey, uid: him.uid };
}

/** Over the stage, `at` and no wider than that; written from left to right. */
export function HisName(props: { readonly who: ReturnType<typeof himself>; readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } }) {
  const { who, at } = props, clock = useStore().clock, still = levelOf(useSnap().shell.settings.motion) === "off" || clock.frozen();
  // Said once: who of several alike is the first of them changes as one goes.
  const [said, setSaid] = useState<DaemonKey | null>(null), now = who === null || said === who.key ? null : who;
  useEffect(() => {
    if (now === null) return;
    const t = setTimeout(() => setSaid(now.key), WRITES + STANDS + GOES);
    return () => clearTimeout(t);
  }, [now?.key]);
  const it = useMemo(() => (now === null ? null : sprayedName(NAMES[now.key].many)), [now?.key]);
  if (it === null) return null;
  const k = Math.min(at.w / it.w, at.h / it.h), w = it.w * k, h = it.h * k, style: CSSProperties = { position: "absolute", left: at.x + (at.w - w) / 2, top: at.y + (at.h - h) / 2, width: w, height: h, transform: "rotate(-2.4deg)", pointerEvents: "none", background: `url("${it.url}") 0 0 / 100% 100% no-repeat` };
  return (
    <>
      {!still && <style>{MOVES}</style>}
      <span aria-hidden="true" data-his-name={now!.key} style={{ ...style, ...(still ? {} : { animation: `only-skating-name ${WRITES}ms linear both, only-skating-name-goes ${GOES}ms ease-in ${WRITES + STANDS}ms forwards` }) }} />
    </>
  );
}
const MOVES = "@keyframes only-skating-name { from { clip-path: inset(-10% 100% -10% -4%) } to { clip-path: inset(-10% -4% -10% -4%) } } @keyframes only-skating-name-goes { to { opacity: 0 } }";
