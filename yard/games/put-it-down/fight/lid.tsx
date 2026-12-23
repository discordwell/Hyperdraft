// What people gave them to take up, as it stands on the lid: in the middle, behind everybody, each as large as it is beside them. It is
// drawn inside the piano's own picture (board.tsx `Grand`), so that it leans and is lifted with it.

import { painted, shapeOf, whole } from "../client/art.tsx";
import { INK } from "../client/skin.tsx";

/** In px beside people of 150 to 190, from left to right as they stand. */
const SIZES: Readonly<Record<string, readonly [w: number, h: number]>> = { gloves: [34, 32], webbing: [40, 34], cage: [62, 96], rice: [84, 66], oil: [30, 42], watch: [24, 26] };
const ORDER = Object.keys(SIZES);
/** How far behind the front of the lid their feet are. */
const BACK = 13;

export function Things({ lid, long }: { readonly lid: readonly string[]; readonly long: number }) {
  const all = ORDER.filter((id) => lid.includes(id)).map((id) => ((p) => ({ id, url: whole(`relic.${id}`), w: p?.w ?? SIZES[id]![0], h: p?.h ?? SIZES[id]![1] }))(painted(`relic.${id}`)));
  let x = long / 2 - all.reduce((n, { w }) => n + w + 6, -6) / 2;
  return (
    <>
      {all.map(({ id, url, w, h }) => {
        const left = x;
        x += w + 6;
        return (
          <g key={id} data-thing={id} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <ellipse cx={left + w / 2} cy={-BACK - 1} rx={w * 0.52} ry={5} fill={INK.lacquer} opacity={0.35} />
            {url !== null ? <image href={url} x={left} y={-BACK - h} width={w} height={h} /> : <svg x={left} y={-BACK - h} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: shapeOf(`relic/${id}`) }} />}
          </g>
        );
      })}
    </>
  );
}
