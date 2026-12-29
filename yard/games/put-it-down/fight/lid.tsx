// What people gave them to take up, as it stands on the lid: in the middle, behind everybody, each as large as it is beside them. It is
// drawn inside the piano's own picture (board.tsx `Grand`), so that it leans and is lifted with it.

import { painted, shapeOf, whole } from "../client/art.tsx";
import { INK } from "../client/skin.tsx";
import { type End, PLACES } from "./beam.ts";

/** In px beside people of 150 to 190, from left to right as they stand. */
const SIZES: Readonly<Record<string, readonly [w: number, h: number]>> = { gloves: [34, 32], webbing: [40, 34], cage: [62, 96], cake: [84, 116], bowl: [62, 54], rice: [84, 66], oil: [30, 42], thermos: [26, 92], ladder: [62, 78], sewing: [84, 66], truck: [48, 84], chair: [82, 84], stand: [50, 98], watch: [24, 26] };
const ORDER = Object.keys(SIZES);
/** How far behind the front of the lid their feet are. */
export const BACK = 13;

/** The skateboard: how large it is, and how far from its end its middle lies, where the last two on it stand. */
const BOARD = [92, 24] as const;
export const boardAt = (e: End, long: number): number => (e === 0 ? 1 : PLACES - 1) * (long / PLACES);

/** It lies at the front of the lid, under their feet. ../client/moving.ts rolls it (`data-skate`). */
export function Skateboard({ at, long }: { readonly at: End; readonly long: number }) {
  const url = whole("relic.skate"), [w, h] = ((p) => (p === null ? BOARD : [p.w, p.h] as const))(painted("relic.skate"));
  return (
    <g data-skate={at} style={{ transform: `translate(${boardAt(at, long)}px, 0px)` }}>
      <ellipse cx={0} cy={0} rx={w * 0.5} ry={4} fill={INK.lacquer} opacity={0.4} />
      {url !== null ? <image href={url} x={-w / 2} y={-h + 1} width={w} height={h} /> : (
        <g transform={`translate(${-w / 2} ${-h + 1})`}>
          <path d={`M2 5q5 7 14 7H${w - 16}q9 0 14 -7l-3 -3q-5 5 -12 5H17q-8 0 -12 -5Z`} fill={INK.rust} stroke={INK.lacquer} strokeWidth={2} strokeLinejoin="round" />
          {[21, w - 21].map((x) => <g key={x}><path d={`M${x - 6} 12h12l-3 5h-6Z`} fill={INK.slate} /><circle cx={x} cy={h - 5} r={4.5} fill={INK.ivory} stroke={INK.lacquer} strokeWidth={2} /></g>)}
        </g>
      )}
    </g>
  );
}

/** The cushion lies on the middle seat, at the front of the lid, for whoever comes out of his door. ../client/moving.ts dents it. */
function Cushion({ long }: { readonly long: number }) {
  const url = whole("relic.cushion"), [w, h] = ((p) => (p === null ? [78, 24] : [p.w, p.h]) as readonly [number, number])(painted("relic.cushion"));
  return (
    <g data-thing="r:cushion" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
      <ellipse cx={long / 2} cy={0} rx={w * 0.5} ry={4} fill={INK.lacquer} opacity={0.4} />
      {url !== null ? <image href={url} x={(long - w) / 2} y={3 - h} width={w} height={h} /> : <svg x={(long - w) / 2} y={3 - h} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: shapeOf("relic/cushion") }} />}
    </g>
  );
}

/** The bowl: its water stands level, however the piano leans. ../client/moving.ts turns it (`data-water`) as the piano goes. Painted, its water is a picture of its own (../art/bowl.py) behind the glass's edge. */
const PaintedBowl = ({ glass, water, leans, ...at }: { readonly glass: string; readonly water: string; readonly leans: number; readonly x: number; readonly y: number; readonly width: number; readonly height: number }) => (
  <svg {...at} viewBox="0 0 150 136" preserveAspectRatio="none">
    <clipPath id="pid-glass"><path d="M35 14H115A69 69 0 0 1 112 122Q75 126 38 122A69 69 0 0 1 35 14Z" /></clipPath>
    <image href={glass} width={150} height={136} />
    <g clipPath="url(#pid-glass)"><g data-water="" style={{ transformOrigin: "75px 70px", transform: `rotate(${-leans}deg)` }}><image href={water} width={150} height={136} /></g></g>
  </svg>
);
const Bowl = ({ leans }: { readonly leans: number }) => (
  <g>
    <clipPath id="pid-bowl"><path d="M22 14Q2 34 4 58Q8 92 50 98Q92 92 96 58Q98 34 78 14Z" /></clipPath>
    <g clipPath="url(#pid-bowl)">
      <rect width={100} height={100} fill={INK.ivory} opacity={0.55} />
      <g data-water="" style={{ transformOrigin: "50px 42px", transform: `rotate(${-leans}deg)` }}>
        <rect x={-60} y={42} width={220} height={120} fill={INK.sky} />
        <path d="M-60 42H160" stroke={INK.ivory} strokeWidth={5} />
        <path d="M34 68q12-13 28-1l11-9q-3 10 1 20l-12-8q-15 12-28-2Z" fill={INK.rust} />
        <circle cx={42} cy={66} r={2.4} fill={INK.lacquer} />
      </g>
    </g>
    <path d="M22 14Q2 34 4 58Q8 92 50 98Q92 92 96 58Q98 34 78 14" fill="none" stroke={INK.lacquer} strokeWidth={4} />
    <ellipse cx={50} cy={14} rx={28} ry={5} fill="none" stroke={INK.lacquer} strokeWidth={4} />
  </g>
);

/** Where each stands: how far its left edge is from his end, and how large it is. */
export function standing(lid: readonly string[], long: number): readonly { readonly id: string; readonly url: string | null; readonly left: number; readonly w: number; readonly h: number }[] {
  const all = ORDER.filter((id) => lid.includes(id)).map((id) => ((p) => ({ id, url: whole(`relic.${id}`), w: p?.w ?? SIZES[id]![0], h: p?.h ?? SIZES[id]![1] }))(painted(`relic.${id}`)));
  let x = long / 2 - all.reduce((n, { w }) => n + w + 6, -6) / 2;
  return all.map((one) => ({ ...one, left: (x += one.w + 6) - one.w - 6 }));
}
/** The cake at a slope: at 3 it leans, at 4 it has moved, and more than that it does not bear. `k`: above 0 it slopes down to him. */
const bears = (k: number): string => ((n, s) => (n < 3 ? "none" : `translateX(${s * (n > 3 ? 26 : 5)}px) rotate(${s * (n > 3 ? 11 : 5)}deg)`))(Math.abs(k), k > 0 ? -1 : 1);

/** `falls`: the cake slides off, by what is held now or when the turn ends. */
export function Things({ lid, long, leans, k, falls }: { readonly lid: readonly string[]; readonly long: number; readonly leans: number; readonly k: number; readonly falls: boolean }) {
  const water = whole("relic.bowl.water");
  return (
    <>
      {lid.includes("cushion") && <Cushion long={long} />}
      {standing(lid, long).map(({ id, url, left, w, h }) => {
        return (
          <g key={id} data-thing={`r:${id}`} style={{ transformBox: "fill-box", transformOrigin: "50% 100%", ...(id === "cake" ? { transform: bears(k), transition: "transform 160ms ease-out" } : {}) }}>
            <ellipse cx={left + w / 2} cy={-BACK - 1} rx={w * 0.52} ry={5} fill={INK.lacquer} opacity={0.35} />
            {url !== null && id !== "bowl" ? <image href={url} x={left} y={-BACK - h} width={w} height={h} /> : id === "bowl" && url !== null && water !== null ? <PaintedBowl glass={url} water={water} leans={leans} x={left} y={-BACK - h} width={w} height={h} /> : id === "bowl" ? <svg x={left} y={-BACK - h} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none"><Bowl leans={leans} /></svg> : <svg x={left} y={-BACK - h} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: shapeOf(`relic/${id}`) }} />}
            {id === "cake" && falls && <g data-cake-falls="" transform={`translate(${left + w / 2} ${-BACK - h - 44})`}><rect x={-24} width={48} height={38} rx={8} fill="var(--hot)" /><path transform="translate(-13 6) scale(1.1)" d="M12 2v13M6 10l6 6 6-6M3 21h18" fill="none" stroke={INK.ivory} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></g>}
          </g>
        );
      })}
    </>
  );
}
