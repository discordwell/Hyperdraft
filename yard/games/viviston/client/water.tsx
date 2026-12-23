// What lies behind her: the sky of the act, all but still, darker where words are written on it, and what stands far off
// at the place she has come to.

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { painted } from "./art.ts";
import { under } from "./her-layer.tsx";
import { dealt } from "./shapes.ts";

/** The kinds that drift broken where there was a fight. */
const DEAD = ["greaser", "wrecker", "bumboat", "tagalong", "limpet", "bailiff", "fireship"] as const;

/** The places that have a sky of their own; any other is the open sky of the act. */
const PLACES = ["title", "her", "wrecks", "port", "quiet", "graveyard", "signal", "lifeboat", "aboard", "seam", "end", "arrived", "dark"] as const;
type Place = (typeof PLACES)[number] | "open";

/** What stands far off, in a window of 1600 by 900. */
function Far({ place, act }: { readonly place: Place; readonly act: number }): ReactNode {
  return useMemo(() => {
    const r = dealt(`${place}${act}`);
    const some = <T,>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i));
    // In the drift nothing is lit but the stars: there are more of them.
    if (place === "quiet") return some(420, (i) => <circle key={i} cx={r() * 1600} cy={r() * 900} r={0.35 + r() ** 5 * 1.3} className="star" style={{ opacity: 0.2 + r() * 0.7 }} />);
    if (place === "graveyard" || place === "wrecks") {
      const dead = place === "graveyard" ? 11 : 4;
      return some(dead, (i) => {
        const near = i / dead;
        const w = 90 + near ** 2 * 420 + r() * 80;
        const [x, y] = [((i * 0.618 + 0.1) % 1) * 1700 - 50 - w / 2, 60 + r() * 620 - w * 0.1];
        const url = painted(`foe/${DEAD[(i * 5 + act) % DEAD.length] as string}`);
        return url === null ? null : <image key={i} href={url} width={100} height={84} transform={`translate(${x} ${y}) rotate(${(r() - 0.5) * 300} ${w / 2} ${w * 0.4}) scale(${w / 100})`} className="hulk" style={{ opacity: 0.35 + near * 0.4 }} />;
      });
    }
    if (place === "signal") return <g><defs><radialGradient id="hf-halo"><stop offset="0" stopColor="var(--game-chalk)" stopOpacity=".55" /><stop offset=".2" stopColor="var(--game-cold)" stopOpacity=".16" /><stop offset="1" stopColor="var(--game-cold)" stopOpacity="0" /></radialGradient></defs><circle cx="1290" cy="168" r="46" className="halo call" /><circle cx="1290" cy="168" r="1.9" className="call" /></g>;
    return null;
  }, [place, act]);
}

/** The sky behind the page: `place` is the page's name. */
export function Water({ place, act = 1 }: { readonly place: string; readonly act?: number }): ReactNode {
  const { water } = under();
  const at: Place = (PLACES as readonly string[]).includes(place) ? (place as Place) : "open";
  const of = at === "title" ? "title" : at === "arrived" ? "viviston" : at === "dark" ? "dark" : `act${act}`;
  const url = painted(`sky/${of}`);
  useLayoutEffect(() => { Object.assign(water.dataset, { place: at, act: String(act) }); }, [at, act, water]);
  return createPortal(
    <>
      {url !== null && <i className="hf-sky" data-of={of} style={{ backgroundImage: `url("${url}")` }} />}
      <div key={at} className="hf-place"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Far place={at} act={act} /></svg><i className="hf-shade" /></div>
    </>, water);
}
