// The night is lost (under.md, "How it ends"): the dawn, white and flat, over roofs without a light. He sits on a rock with the present nobody got,
// Krampus goes home with the basket, and the windows that were lit tonight are at the right, each with its name.

import type { Developer } from "../content/developers.ts";
import type { Size } from "./ink.tsx";
import { PICTURES } from "./painted.ts";
import { Scene, over } from "./places.tsx";
import { Tag } from "./presents.tsx";

/** On 1440 by 810: the windows, between the paper with the words (dawn.tsx) and the edge, under Krampus on the ridge; closer on a phone, whose paper is wider against the picture. */
const AT = { desk: { x: 1130, y: 398, w: 74, dx: 100 }, phone: { x: 1192, y: 384, w: 60, dx: 82 } } as const, ACROSS = 3, HIGH = 84;
/** The tag on the present beside him: the one with a name on it, which nobody else could have had. */
const TAG = { x: 478, y: 612, w: 40 } as const;

export function LostScene({ size, phone, gave }: { readonly size: Size; readonly phone: boolean; readonly gave: readonly Developer[] }) {
  const a = phone ? AT.phone : AT.desk, foot = (size.h - over(size).at(0, 0).top) / over(size).k, dy = Math.min(HIGH, (foot - a.y) / Math.max(1, Math.ceil(gave.length / ACROSS))), k = Math.min(1, dy / 80);
  return (
    <>
      <img src={PICTURES["lost"]!.url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <span aria-hidden="true" style={{ position: "absolute", ...over(size).at(TAG.x, TAG.y), transform: "scaleX(-1)" }}><Tag w={TAG.w * over(size).k} /></span>
      <Scene size={size}>
        {gave.map((d, i) => (
          <g key={d.id} transform={`translate(${a.x + (i % ACROSS) * a.dx} ${a.y + Math.floor(i / ACROSS) * dy}) scale(${k})`}>
            <path d={`M0 0H${a.w}V48H0Z`} fill="var(--glow)" stroke="var(--k)" strokeWidth="5" /><path d={`M2 46V20L${a.w * 0.7} 46Z`} fill="var(--glow-pale)" /><path d={`M${a.w / 2} 0V48M0 19H${a.w}`} stroke="var(--k)" strokeWidth="4" />
            <text x={a.w / 2} y={69} textAnchor="middle" fontSize="21" fontWeight="800" fill="var(--letters)" stroke="#dbe4f3" strokeWidth="5" paintOrder="stroke" style={{ fontFamily: "var(--font-body)" }}>{d.name}</text>
          </g>
        ))}
      </Scene>
    </>
  );
}
