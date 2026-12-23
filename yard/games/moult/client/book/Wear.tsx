// Near death the field of her page wears through (wear.ts): how far, by her health. It is a layer of its own over the
// field and its light, and under the ground painted on it, so nothing that is painted is touched.

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Clock, Rect, StageFigure } from "../../../../packages/shell/src/game.ts";
import { SHARP } from "../../../../packages/shell/src/stage/resolution.ts";
import type { FieldOf } from "./Field.tsx";
import type { Spared, Wearer } from "./wear.ts";
import { WHOLE, wearer } from "./wear.ts";

/** It begins where the music thins (audio/beds.ts `hurt`); and from here down everything for it is made ready. */
const BEGINS = 0.22, READY = 0.5;
/** How long it wears on after a hit, or closes after a healing, ms. */
const WEARS_MS = 800, LONG_AGO = Number.NEGATIVE_INFINITY;
/** How far she is from where it begins to her death, and the height it is worn down to: at 14 of 70 it has begun, at 6 a quarter of the gold is gone, at 1 a little more than a third. */
const DOWN = [[0, WHOLE], [0.04, 1.85], [0.09, 1.5], [0.61, 0.82], [0.935, 0.5], [1, 0.45]] as const;
/** Paint holds better than leaf. */
const HOLDS: Readonly<Record<FieldOf, number>> = { gold: 1, blue: 0.7, dark: 0.7 };
/** The most pixels it is painted in, and the most for one of the page's. */
const PIXELS_MOST = 3_200_000, PER_MOST = 2;

const downTo = (far: number): number => {
  const i = Math.max(1, DOWN.findIndex(([x]) => far <= x)), [x0, y0] = DOWN[i - 1]!, [x1, y1] = DOWN[i]!;
  return y0 + ((y1 - y0) * (far - x0)) / (x1 - x0);
};

/** Whoever stands there, and the sign over each, on the field `at`: there it stays whole. */
export function sparedBy(figures: readonly StageFigure[], at: Rect, phone: boolean): ReadonlyMap<string, Spared> {
  const on = new Map<string, Spared>();
  for (const f of figures) {
    const { before = f.height * 0.36, behind = f.height * 0.36, signX, signY } = f.mood ?? {}, x = f.feet.x - at.x, y = f.feet.y - at.y;
    on.set(f.id, [x + (behind - before) / 2, y - f.height / 2, (before + behind) / 2, f.height * 0.56]);
    // A foe that becomes another has its sign elsewhere.
    if (signX !== undefined && signY !== undefined) on.set(`${f.id} ${Math.round(signX / 24)} ${Math.round(signY / 24)}`, [signX - at.x, signY - at.y - (phone ? 13 : 22), phone ? 56 : 104, phone ? 28 : 50]);
  }
  return on;
}

export function Wear(props: { readonly of: FieldOf; /** Her health, of 1. */ readonly health: number; readonly w: number; readonly h: number; readonly spared: ReadonlyMap<string, Spared>; readonly scale: number; readonly phone: boolean; readonly clock: Clock; readonly still: () => boolean }) {
  const room = useRef<HTMLDivElement>(null), wear = useRef<Wearer | null>(null), latest = useRef(props);
  latest.current = props;
  const far = Math.max(0, Math.min(1, (BEGINS - props.health) / BEGINS)) * HOLDS[props.of], size = `${props.w} ${props.h}`;
  /** From where to where it wears, since when; and since when each place on it has been spared: it stays so for the fight, whoever falls. */
  const is = useRef({ from: far, to: far, since: LONG_AGO, runs: false, size, spared: new Map<string, { readonly at: Spared; readonly since: number }>() });
  const worn = (k: number): number => is.current.from + (is.current.to - is.current.from) * (1 - (1 - k) ** 2);
  const update = useRef((): void => {
    const s = is.current, frame = (): boolean => {
      const p = latest.current, now = p.clock.now(), after = (t: number): number => (p.still() ? 1 : Math.min(1, (now - t) / WEARS_MS)), k = after(s.since);
      if (wear.current === null) return (s.runs = false);
      const dpr = typeof devicePixelRatio === "number" ? devicePixelRatio : 1, per = SHARP * Math.min(PER_MOST, dpr * p.scale, Math.sqrt(PIXELS_MOST / (p.w * p.h)));
      const spared = [...s.spared.values()].map(({ at: [x, y, rx, ry], since }): Spared => { const n = after(since); return [x, y, rx * n, ry * n]; });
      wear.current.draw(p.of, p.w, p.h, per, p.phone ? 0.5 : 1, spared, downTo(worn(k)));
      return (s.runs = k < 1 || [...s.spared.values()].some((x) => after(x.since) < 1));
    };
    if (!s.runs && frame()) latest.current.clock.loop(frame);
  });
  useLayoutEffect(() => {
    const s = is.current, now = props.clock.now();
    if (size !== s.size) { s.size = size; s.spared.clear(); }
    const comes = s.to > 0 && s.spared.size > 0 ? now : LONG_AGO;
    for (const [id, at] of props.spared) if (!s.spared.has(id)) s.spared.set(id, { at, since: comes });
    if (far !== s.to) Object.assign(s, { from: worn(Math.min(1, (now - s.since) / WEARS_MS)), to: far, since: now });
    if (wear.current === null && props.health <= READY && (wear.current = wearer()) !== null) {
      room.current!.append(wear.current.canvas);
      wear.current.again = update.current;
    }
    update.current();
  }, [far, props.health <= READY, props.of, size, props.scale, [...props.spared.keys()].join()]);
  // The canvas is the page's, and the next fight takes it from here.
  useEffect(() => () => { wear.current = null; }, []);
  return <div ref={room} className="b-wear" />;
}
