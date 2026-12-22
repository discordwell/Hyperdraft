// The water and the light of each place, behind her: a sky, what stands far off in it, and fog that drifts. A painting
// takes its place where there is one (`client/art/sky/<place>.webp`).

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { painted } from "./art.ts";
import { under } from "./her-layer.tsx";
import { hull } from "./marks.tsx";
import { dealt } from "./shapes.ts";

/** The places that have a look of their own; any other is open water, by the act. */
const PLACES = ["title", "her", "wrecks", "port", "quiet", "graveyard", "signal", "lifeboat", "aboard", "seam", "end"] as const;
export type Place = (typeof PLACES)[number];

/** Where the far things stand: 1600 by 900, the water's edge at 560. */
const EDGE = 560;
function Far({ place, act }: { readonly place: Place | "open"; readonly act: number }): ReactNode {
  return useMemo(() => {
    const r = dealt(`${place}${act}`);
    const some = <T,>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i));
    if (place === "quiet") {
      const stars = some(170, () => ({ x: r() * 1600, y: r() ** 1.3 * (EDGE - 16), s: 0.5 + r() ** 3 * 2.1, o: 0.35 + r() * 0.65, slow: 4 + r() * 7 }));
      return (
        <>
          {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} className="star" style={{ opacity: s.o, animationDuration: `${s.slow}s`, animationDelay: `${-s.slow * r()}s` }} />)}
          {/* The water is so still that it holds the brightest of them. */}
          {stars.filter((s) => s.s > 0.9).map((s, i) => <ellipse key={i} cx={s.x} cy={2 * EDGE - s.y * 0.62 - EDGE * 0.38} rx={s.s * 1.5} ry={s.s * 0.6} className="star" style={{ opacity: s.o * 0.42 }} />)}
          <rect x="0" y={EDGE} width="1600" height="1" className="edge" />
        </>
      );
    }
    if (place === "port") {
      const lamps = some(26, (i) => ({ x: 20 + i * 62 + (r() - 0.5) * 44, y: EDGE - 16 - r() * 74, s: 1.7 + r() * 2.6 }));
      const roofs = `M0 ${EDGE}${some(40, (i) => { const y = EDGE - 14 - r() * 52; return `L${i * 40 + 3} ${y}L${i * 40 + 34} ${y}`; }).join("")}L1600 ${EDGE}Z`;
      return (
        <>
          <path d={roofs} className="quay" />
          {some(5, (i) => { const x = 130 + i * 330 + r() * 90; const y = EDGE - 168 - r() * 50; return <path key={i} d={`M${x} ${EDGE}L${x + 16} ${y}L${x + 32} ${EDGE}M${x - 78} ${y + 16}L${x + 16} ${y}L${x + 66} ${y + 20}M${x - 62} ${y + 14}V${y + 70}`} className="crane" />; })}
          {lamps.map((l, i) => <g key={i}><circle cx={l.x} cy={l.y} r={l.s * 7} className="halo" /><circle cx={l.x} cy={l.y} r={l.s} className="lamp" /><path d={`M${l.x} ${EDGE + 5}V${EDGE + 70 + r() * 150}`} className="trail" style={{ strokeWidth: l.s * 2.4, animationDelay: `${-r() * 5}s` }} /></g>)}
        </>
      );
    }
    if (place === "graveyard" || place === "wrecks") {
      const dead = place === "graveyard" ? 9 : 3;
      return (
        <>
          {some(dead, (i) => {
            const near = i / dead;
            const w = 240 + near * 420 + r() * 120;
            const x = (i * 0.618 * 1600 + r() * 160) % 1600 - w * 0.4;
            const y = EDGE - w * 0.2 + near * 60;
            const lean = (r() - 0.5) * 46;
            return <path key={i} d={hull(`dead ${place}${act}${i}`)} transform={`translate(${x} ${y}) rotate(${lean} ${w / 2} ${w * 0.2}) scale(${w / 100} ${(w / 100) * (r() < 0.3 ? -1.25 : 1.25)})`} className="hulk" style={{ opacity: 0.16 + near * 0.34 }} />;
          })}
        </>
      );
    }
    if (place === "signal") {
      const x = 300 + r() * 160;
      return <g><circle cx={x} cy={EDGE - 58} r="190" className="halo call" /><circle cx={x} cy={EDGE - 58} r="7" className="lamp call" /><path d={`M${x} ${EDGE - 50}V${EDGE + 6}`} className="crane" /><path d={`M${x} ${EDGE + 8}V${EDGE + 150}`} className="trail call" style={{ strokeWidth: 13 }} /></g>;
    }
    if (place === "lifeboat") return <g transform={`translate(1280 ${EDGE - 6})`}><circle cx="0" cy="-34" r="80" className="halo" /><path d="M-54 0Q-40 26 0 26T54 0Z" className="hulk" style={{ opacity: 0.9 }} /><path d="M-26 0V-16M-4 0V-22M20 0V-15M0 -20V-42" className="crane" /><circle cx="0" cy="-42" r="3.2" className="lamp" /></g>;
    if (place === "seam" || place === "end") return <>{some(38, (i) => <circle key={i} cx={1040 + r() * 460} cy={EDGE - 4 - r() ** 2 * 52} r={1 + r() * 1.5} className="lamp" style={{ opacity: 0.4 + r() * 0.6 }} />)}</>;
    return null;
  }, [place, act]);
}

/** The water behind the page. `tone`: `act1` to `act3`, or a place's name. */
export function Water({ place, act = 1 }: { readonly place: string; readonly act?: number }): ReactNode {
  const { water } = under();
  const at = (PLACES as readonly string[]).includes(place) ? (place as Place) : "open";
  const url = painted(`sky/${at}${act}`) ?? painted(`sky/${at}`);
  useLayoutEffect(() => { Object.assign(water.dataset, { place: at, act: String(act) }); }, [at, act, water]);
  return createPortal(
    <div key={at} className="hf-place" style={url === null ? undefined : { backgroundImage: `url("${url}")` }}>
      {url === null && <><i className="hf-glow" /><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Far place={at} act={act} /></svg><i className="hf-fog" /><i className="hf-fog" data-near="true" /></>}
    </div>, water);
}
