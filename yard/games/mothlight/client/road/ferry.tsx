// The ferry comes in on the last page of a run won (2026-12-23: she lay there from the first frame, and three cards lay
// over her, Pip and the beacons). She is a layer of her own over the picture, and her lamp another over her, so that she
// can glide and it can wait to be lit (arrive.ts `sails`). Nothing stands over her or Pip.

import type { CSSProperties } from "react";
import { FERRY, HERS, HER_LAMP, PICTURE, PIPS_LAMP, TOWERS, lampOf } from "./home.ts";
import { Painted, pictureOf } from "./place.tsx";

const share = HERS[2] / PICTURE.w;
/** Her two layers, each painted as fine as the picture under them, and like it ahead of the last fight (chart.tsx). */
export const HER_LAYERS = [{ ...pictureOf("ferry", 3), share }, { ...pictureOf("ferryLamp", 3), share }] as const;
const at = ([left, top, width, height]: readonly [number, number, number, number]): CSSProperties => ({ position: "absolute", left, top, width, height });

/** A light of the picture as it flares, `r` px about its lamp. */
const Flare = ({ of, x, y, r }: { readonly of: string; readonly x: number; readonly y: number; readonly r: number }) => <i className="road-flare" data-flare={of} style={at([x - r, y - r, 2 * r, 2 * r])} />;

/** How large the picture is in a room it covers, and how far down it begins: from the left, and cut above and below alike. */
function covers(wide: number, high: number): { readonly k: number; readonly top: number } {
  const k = Math.max(wide / PICTURE.w, high / PICTURE.h);
  return { k, top: (high - PICTURE.h * k) / 2 };
}
/** How far down such a room her hull meets the water. */
export const footOf = (wide: number, high: number): number => { const { k, top } = covers(wide, high); return top + (FERRY.y + 8) * k; };

/** Over the picture, in a room `wide` by `high` that it covers. */
export function FerryIn({ wide, high }: { readonly wide: number; readonly high: number }) {
  const { k, top } = covers(wide, high);
  return (
    <div className="ferry-in" aria-hidden="true" style={{ ...at([0, top, PICTURE.w, PICTURE.h]), transform: `scale(${k})`, transformOrigin: "0 0", pointerEvents: "none" }}>
      <div className="ferry" style={at(HERS)}>
        <div className="ferry-rides" style={{ position: "absolute", inset: 0, transformOrigin: `${FERRY.x - HERS[0]}px ${FERRY.y - HERS[1]}px` }}>
          <Painted of={HER_LAYERS[0]} />
          <div className="ferry-lamp" style={{ position: "absolute", inset: 0 }}><Painted of={HER_LAYERS[1]} /></div>
        </div>
      </div>
      {TOWERS.map(([x, y, h]) => <Flare key={x} of="beacon" x={x} y={lampOf(y, h)} r={h * 0.72} />)}
      <Flare of="pip" {...PIPS_LAMP} r={120} />
      <Flare of="ferry" {...HER_LAMP} r={150} />
    </div>
  );
}
