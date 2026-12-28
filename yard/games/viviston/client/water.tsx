// What lies behind her: the sky of the act, drifting very slowly, deep as water, and over it the light of the place she has
// come to, what stands far off in it, and thin fog (asked for so, 2026-12-23).

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { painted } from "./art.ts";
import { skyComes } from "./first/first.tsx";
import { calm, useSea } from "./her-layer.tsx";
import { dealt } from "./shapes.ts";
import { wanted } from "../look/wanted.ts";
import { Wreckage } from "./wreckage.tsx";

/** The places that have a sky of their own; any other is the open sky of the act. */
const PLACES = ["title", "her", "wrecks", "port", "quiet", "graveyard", "signal", "lifeboat", "aboard", "seam", "end", "arrived", "dark"] as const;
type Place = (typeof PLACES)[number] | "open";

/** What stands far off, in a window of 1600 by 900. */
function Far({ place, act }: { readonly place: Place; readonly act: number }): ReactNode {
  return useMemo(() => {
    const r = dealt(`${place}${act}`);
    const some = <T,>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i));
    if (place === "quiet") return some(230, (i) => { const slow = 4 + r() * 7; return <circle key={i} cx={r() * 1600} cy={r() * 900} r={0.5 + r() ** 4 * 2.3} className="star" style={{ opacity: 0.3 + r() * 0.7, animationDuration: `${slow}s`, animationDelay: `${-slow * r()}s` }} />; });
    if (place === "signal") return <g><defs><radialGradient id="hf-halo"><stop offset="0" stopColor="var(--game-chalk)" stopOpacity=".55" /><stop offset=".2" stopColor="var(--game-cold)" stopOpacity=".16" /><stop offset="1" stopColor="var(--game-cold)" stopOpacity="0" /></radialGradient></defs><circle cx="1290" cy="168" r="46" className="halo call" /><circle cx="1290" cy="168" r="2.4" className="lamp call" /></g>;
    return null;
  }, [place, act]);
}

/** The sky behind the page: `place` is the page's name. */
export function Water({ place, act = 1 }: { readonly place: string; readonly act?: number }): ReactNode {
  const { water } = useSea().under();
  const at: Place = (PLACES as readonly string[]).includes(place) ? (place as Place) : "open";
  const of = at === "title" ? "title" : `act${at === "arrived" || at === "dark" ? 3 : act}`;
  const url = painted(`sky/${of}`);
  const sky = useRef<HTMLElement>(null);
  useLayoutEffect(() => { Object.assign(water.dataset, { place: at, act: String(act) }); }, [at, act, water]);
  useLayoutEffect(() => {
    // The new look shows no sky on its first page, and its picture stood in her way (measured 2026-12-24).
    if (!wanted && url !== null && sky.current !== null) skyComes(sky.current, url, calm());
  }, [water]);
  return createPortal(
    <>
      {url !== null && <i ref={sky} key={`sky:${of}`} className="hf-sky" data-of={of} style={{ backgroundImage: `url("${url}")` }} />}
      <div key={at} className="hf-place" data-live="true"><i className="hf-light" /><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Far place={at} act={act} /></svg>{at === "graveyard" && <Wreckage act={act} />}<i className="hf-fog" /><i className="hf-fog" data-near="true" /></div>
    </>, water);
}
