// What lies behind her: the sky of the act, drifting very slowly, deep as water, and over it the light of the place she has
// come to, what stands far off in it, and thin fog (asked for so, 2026-12-23).

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { painted } from "./art.ts";
import { craftOf } from "./craft.tsx";
import { placeGoes, skyComes } from "./first/first.tsx";
import { calm, under } from "./her-layer.tsx";
import { dealt } from "./shapes.ts";

/** The kinds that drift broken where there was a fight. */
const DEAD = ["greaser", "duellist", "loft", "wrecker", "cutter", "monitor", "bailiff"] as const;

/** The places that have a sky of their own; any other is the open sky of the act. */
const PLACES = ["title", "her", "wrecks", "port", "quiet", "graveyard", "signal", "lifeboat", "aboard", "seam", "end", "arrived", "dark"] as const;
type Place = (typeof PLACES)[number] | "open";

/** What stands far off, in a window of 1600 by 900. */
function Far({ place, act }: { readonly place: Place; readonly act: number }): ReactNode {
  return useMemo(() => {
    const r = dealt(`${place}${act}`);
    const some = <T,>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i));
    if (place === "quiet") return some(230, (i) => { const slow = 4 + r() * 7; return <circle key={i} cx={r() * 1600} cy={r() * 900} r={0.5 + r() ** 4 * 2.3} className="star" style={{ opacity: 0.3 + r() * 0.7, animationDuration: `${slow}s`, animationDelay: `${-slow * r()}s` }} />; });
    if (place === "graveyard") {
      const dead = 11;
      return some(dead, (i) => {
        const near = i / dead;
        const w = 90 + near ** 2 * 420 + r() * 80;
        const [x, y] = [((i * 0.618 + 0.1) % 1) * 1700 - 50 - w / 2, 60 + r() * 620 - w * 0.1];
        return <image key={i} href={craftOf(DEAD[(i * 5 + act) % DEAD.length] as string) ?? undefined} width={w} height={w * 0.6} transform={`translate(${x} ${y}) rotate(${(r() - 0.5) * 300} ${w / 2} ${w * 0.4})`} className="hulk" style={{ opacity: 0.35 + near * 0.4 }} />;
      });
    }
    if (place === "signal") return <g><defs><radialGradient id="hf-halo"><stop offset="0" stopColor="var(--game-chalk)" stopOpacity=".55" /><stop offset=".2" stopColor="var(--game-cold)" stopOpacity=".16" /><stop offset="1" stopColor="var(--game-cold)" stopOpacity="0" /></radialGradient></defs><circle cx="1290" cy="168" r="46" className="halo call" /><circle cx="1290" cy="168" r="2.4" className="lamp call" /></g>;
    return null;
  }, [place, act]);
}

/** The sky behind the page: `place` is the page's name. */
export function Water({ place, act = 1 }: { readonly place: string; readonly act?: number }): ReactNode {
  const { water } = under();
  const at: Place = (PLACES as readonly string[]).includes(place) ? (place as Place) : "open";
  const of = at === "title" ? "title" : at === "arrived" || at === "dark" ? "viviston-far" : `act${act}`;
  const url = painted(`sky/${of}`);
  const sky = useRef<HTMLElement>(null), lies = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { Object.assign(water.dataset, { place: at, act: String(act) }); }, [at, act, water]);
  useLayoutEffect(() => {
    if (placeGoes(water) && lies.current !== null) lies.current.style.animation = "none";
    if (url !== null && sky.current !== null) skyComes(sky.current, url, calm());
  }, [water]);
  return createPortal(
    <>
      {url !== null && <i ref={sky} key={`sky:${of}`} className="hf-sky" data-of={of} style={{ backgroundImage: `url("${url}")` }} />}
      <div ref={lies} key={at} className="hf-place" data-live="true"><i className="hf-light" /><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Far place={at} act={act} /></svg><i className="hf-fog" /><i className="hf-fog" data-near="true" /></div>
    </>, water);
}
