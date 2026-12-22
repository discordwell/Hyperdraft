// What lies behind her: the act's sky, drifting very slowly, and over it the light of the place she has come to, what
// stands far off in it, and fog.

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { painted } from "./art.ts";
import { under } from "./her-layer.tsx";
import { hull } from "./marks.tsx";
import { dealt } from "./shapes.ts";

/** The kinds that drift broken where there was a fight. */
const DEAD = ["greaser", "wrecker", "bumboat", "tagalong", "limpet", "bailiff", "fireship"] as const;

/** The places that have a light of their own; any other is the open sky of the act. */
const PLACES = ["title", "her", "wrecks", "port", "quiet", "graveyard", "signal", "lifeboat", "aboard", "seam", "end", "arrived", "dark"] as const;
type Place = (typeof PLACES)[number] | "open";

const HALO = <defs><radialGradient id="hf-halo"><stop offset="0" stopColor="var(--game-lamp)" stopOpacity=".5" /><stop offset=".25" stopColor="var(--game-lamp)" stopOpacity=".2" /><stop offset="1" stopColor="var(--game-lamp)" stopOpacity="0" /></radialGradient></defs>;

/** What stands far off, in a window of 1600 by 900. */
function Far({ place, act }: { readonly place: Place; readonly act: number }): ReactNode {
  return useMemo(() => {
    const r = dealt(`${place}${act}`);
    const some = <T,>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i));
    if (place === "quiet") return some(230, (i) => { const slow = 4 + r() * 7; return <circle key={i} cx={r() * 1600} cy={r() * 900} r={0.5 + r() ** 4 * 2.3} className="star" style={{ opacity: 0.3 + r() * 0.7, animationDuration: `${slow}s`, animationDelay: `${-slow * r()}s` }} />; });
    if (place === "port") {
      // A quay on both sides of her, its lamps over the water's edge of the page.
      const base = 262;
      const roofs = `M0 900V${base}${some(40, (i) => { const y = base - 6 - r() * 58 * (0.35 + Math.abs(i - 20) / 20); return `L${i * 40 + 3} ${y}L${i * 40 + 34} ${y}`; }).join("")}L1600 ${base}V900Z`;
      return (
        <>
          {HALO}
          <path d={roofs} className="quay" />
          {some(6, (i) => { const x = [40, 190, 330, 1230, 1370, 1500][i]! + r() * 40; const y = base - 150 - r() * 70; return <path key={i} d={`M${x} ${base}L${x + 16} ${y}L${x + 32} ${base}M${x - 78} ${y + 16}L${x + 16} ${y}L${x + 66} ${y + 20}M${x - 62} ${y + 14}V${y + 70}`} className="crane" />; })}
          {some(44, (i) => { const [x, y, s] = [12 + i * 36.5 + (r() - 0.5) * 30, base + 26 - r() * 92, 1.4 + r() ** 2 * 3]; return <g key={i}><circle cx={x} cy={y} r={s * 7} className="halo" /><circle cx={x} cy={y} r={s} className="lamp" /></g>; })}
        </>
      );
    }
    if (place === "graveyard" || place === "wrecks") {
      const dead = place === "graveyard" ? 11 : 4;
      return some(dead, (i) => {
        const near = i / dead;
        const w = 180 + near ** 2 * 560 + r() * 110;
        const [x, y] = [((i * 0.618 + 0.1) % 1) * 1700 - 50 - w / 2, 90 + r() * 560 - w * 0.1];
        const at = { transform: `translate(${x} ${y}) rotate(${(r() - 0.5) * 120} ${w / 2} ${w * 0.2}) scale(${w / 100})`, className: "hulk", style: { opacity: 0.2 + near * 0.38 } };
        const kind = DEAD[(i * 5 + act) % DEAD.length] as string;
        const url = painted(`foe/${kind}`);
        return url === null ? <path key={i} d={hull(kind)} {...at} /> : <image key={i} href={url} width={100} height={84} {...at} />;
      });
    }
    if (place === "signal") return <g>{HALO}<circle cx="905" cy="250" r="210" className="halo call" /><circle cx="905" cy="250" r="5.5" className="lamp call" /></g>;
    if (place === "lifeboat") return <g transform="translate(1190 690) rotate(-7) scale(1.7)">{HALO}<circle cx="0" cy="-34" r="74" className="halo" /><path d="M-54 0Q-40 26 0 26T54 0Z" className="hulk" /><path d="M-26 0V-16M-4 0V-22M20 0V-15M0 -20V-42" className="crane" /><circle cx="0" cy="-42" r="3.2" className="lamp" /></g>;
    return null;
  }, [place, act]);
}

/** The sky behind the page: `place` is the page's name. */
export function Water({ place, act = 1 }: { readonly place: string; readonly act?: number }): ReactNode {
  const { water } = under();
  const at: Place = (PLACES as readonly string[]).includes(place) ? (place as Place) : "open";
  const url = painted(at === "title" ? "sky/title" : at === "arrived" || at === "dark" ? "sky/viviston" : `sky/act${act}`);
  useLayoutEffect(() => { Object.assign(water.dataset, { place: at, act: String(act) }); }, [at, act, water]);
  return createPortal(
    <>
      {url !== null && <i className="hf-sky" style={{ backgroundImage: `url("${url}")` }} />}
      <div key={at} className="hf-place"><i className="hf-light" /><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Far place={at} act={act} /></svg><i className="hf-fog" /><i className="hf-fog" data-near="true" /></div>
    </>, water);
}
