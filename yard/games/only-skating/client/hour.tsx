// The Gatehouse Clock's hour once it has left the dial (skin/clock.ts), a number in a ring: over the square to her as it
// strikes (spot-board.tsx `Struck`), and into the sum of her landing (sum.tsx `LandingCount`).

import type { Point } from "../../../packages/shell/src/game.ts";
import { foe } from "../content/keys.ts";
import type { FightLayout } from "./shape.tsx";

/** Where the dial stands off the clock's feet, in shares of its height (skin/clock.ts `DIAL`). */
const DIAL_AT = { x: 0.035, y: 0.7 } as const;
export const dialOf = (f: { readonly feet: Point; readonly height: number }): Point => ({ x: f.feet.x + f.height * DIAL_AT.x, y: f.feet.y - f.height * DIAL_AT.y });

/** The same on the page as it stands: null where no clock does. */
export function dialIn(l: Pick<FightLayout, "foes">, enemies: readonly { readonly uid: number; readonly enemy: string }[]): Point | null {
  const uid = enemies.find((e) => e.enemy === foe("town_clock"))?.uid, at = l.foes.find((f) => f.uid === uid);
  return at === undefined ? null : dialOf(at);
}

/** The ring `far` of its way from one point to another, 0 to 1, in an arc: quicker and larger as it comes. `size`: how large it is, px. */
export function HourFlies(props: { readonly says: string; readonly from: Point; readonly to: Point; readonly far: number; readonly size: number; readonly ink?: string }) {
  const { from, to, far, size } = props, goes = far ** 1.7;
  return (
    <span aria-hidden="true" className="display" style={{ position: "absolute", left: from.x + (to.x - from.x) * goes, top: from.y + (to.y - from.y) * goes - Math.sin(far * Math.PI) * size * 0.8, width: size, height: size, transform: `translate(-50%, -50%) scale(${0.7 + 0.5 * far})`, display: "grid", placeItems: "center", borderRadius: "50%", border: "3px solid currentColor", boxShadow: "0 0 0 6px rgb(240 226 190 / 0.25), 0 0 28px 6px rgb(255 206 140 / 0.45)", background: "rgb(13 14 18 / 0.82)", color: props.ink ?? "var(--paper)", fontSize: size * 0.52, lineHeight: 1, zIndex: "calc(var(--z-live) + 3)", pointerEvents: "none" }}>
      {props.says}
    </span>
  );
}
